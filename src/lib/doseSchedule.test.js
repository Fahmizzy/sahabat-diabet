// src/lib/doseSchedule.test.js
// Unit test untuk helper jadwal obat dan fixture konsistensi dengan view SQL v_patient_overview
import { describe, it, expect } from 'vitest'
import {
  buildDueAtUtcIso,
  calculateAdherenceSummary,
  countMissedDoses72h,
  generateDailyDoses,
  getJakartaDateString,
  getNextDose,
  summarizeDailyDoses,
} from './doseSchedule'

describe('doseSchedule — konversi zona waktu Asia/Jakarta', () => {
  it('mengonversi 07:00 WIB menjadi 00:00:00.000Z UTC', () => {
    expect(buildDueAtUtcIso('2026-12-18', '07:00')).toBe('2026-12-18T00:00:00.000Z')
  })

  it('menangani jam batas 00:00 dan 23:59 WIB dengan benar', () => {
    expect(buildDueAtUtcIso('2026-12-18', '00:00')).toBe('2026-12-17T17:00:00.000Z')
    expect(buildDueAtUtcIso('2026-12-18', '23:59')).toBe('2026-12-18T16:59:00.000Z')
    expect(getJakartaDateString('2026-12-17T17:00:00.000Z')).toBe('2026-12-18')
    expect(getJakartaDateString('2026-12-17T16:59:00.000Z')).toBe('2026-12-17')
  })
})

describe('doseSchedule — rentang tanggal start/end, created_at, dan stopped_at', () => {
  const baseSchedule = {
    id: 'sched-1',
    patient_id: 'pat-1',
    drug_name: 'Metformin',
    dose: '500 mg',
    times: ['08:00', '20:00'],
    start_date: '2026-12-15',
    end_date: '2026-12-18',
    created_at: '2026-12-15T00:00:00.000Z', // 07:00 WIB pada 15 Des
    stopped_at: null,
  }

  it('mematuhi batas start_date dan end_date secara inklusif', () => {
    const now = new Date('2026-12-18T02:00:00.000Z') // 09:00 WIB

    expect(generateDailyDoses([baseSchedule], [], '2026-12-14', now)).toHaveLength(0)
    expect(generateDailyDoses([baseSchedule], [], '2026-12-15', now)).toHaveLength(2)
    expect(generateDailyDoses([baseSchedule], [], '2026-12-18', now)).toHaveLength(2)
    expect(generateDailyDoses([baseSchedule], [], '2026-12-19', now)).toHaveLength(0)
  })

  it('mengabaikan dosis dengan due_at <= created_at (jadwal baru tidak langsung terlewat)', () => {
    const newlyCreated = {
      ...baseSchedule,
      // Dibuat pukul 10:00 WIB pada 15 Des -> dosis 08:00 WIB di hari yang sama harus diabaikan
      created_at: '2026-12-15T03:00:00.000Z',
    }
    const now = new Date('2026-12-15T05:00:00.000Z') // 12:00 WIB
    const doses = generateDailyDoses([newlyCreated], [], '2026-12-15', now)

    expect(doses).toHaveLength(1)
    expect(doses[0].time).toBe('20:00')
  })

  it('mengabaikan dosis dengan due_at >= stopped_at', () => {
    const stoppedSchedule = {
      ...baseSchedule,
      // Dihentikan pukul 15:00 WIB pada 17 Des -> dosis 08:00 tetap ada, 20:00 diabaikan
      stopped_at: '2026-12-17T08:00:00.000Z',
    }
    const now = new Date('2026-12-17T14:00:00.000Z') // 21:00 WIB
    const doses = generateDailyDoses([stoppedSchedule], [], '2026-12-17', now)

    expect(doses).toHaveLength(1)
    expect(doses[0].time).toBe('08:00')
  })
})

describe('doseSchedule — transisi status EARLY_MINUTES, GRACE_MINUTES, dan dicatat terlambat', () => {
  const sched = {
    id: 'sched-2',
    patient_id: 'pat-1',
    drug_name: 'Glimepiride',
    dose: '2 mg',
    times: ['08:00'],
    start_date: '2026-12-10',
    end_date: null,
    created_at: '2026-12-10T00:00:00.000Z',
    stopped_at: null,
  }
  // 08:00 WIB pada 18 Des = 01:00:00 UTC

  it('bertransisi dari upcoming -> due -> late sesuai jendela 60 menit', () => {
    // 06:59 WIB (61 menit sebelum) -> upcoming, tombol nonaktif
    const tUpcoming = generateDailyDoses([sched], [], '2026-12-18', '2026-12-17T23:59:00.000Z')
    expect(tUpcoming[0].status).toBe('upcoming')
    expect(tUpcoming[0].canMarkDone).toBe(false)

    // 07:00 WIB (60 menit sebelum) -> due, tombol aktif
    const tEarlyExact = generateDailyDoses([sched], [], '2026-12-18', '2026-12-18T00:00:00.000Z')
    expect(tEarlyExact[0].status).toBe('due')
    expect(tEarlyExact[0].canMarkDone).toBe(true)

    // 09:00 WIB (tepat +60 menit) -> masih due (belum melewati GRACE)
    const tGraceExact = generateDailyDoses([sched], [], '2026-12-18', '2026-12-18T02:00:00.000Z')
    expect(tGraceExact[0].status).toBe('due')

    // 09:01 WIB (+61 menit) -> late, tombol tetap aktif untuk pencatatan susulan
    const tLate = generateDailyDoses([sched], [], '2026-12-18', '2026-12-18T02:01:00.000Z')
    expect(tLate[0].status).toBe('late')
    expect(tLate[0].canMarkDone).toBe(true)
  })

  it('menandai done dengan isLateDone=true jika done_at > due_at + GRACE_MINUTES', () => {
    const dueIso = buildDueAtUtcIso('2026-12-18', '08:00')
    const logs = [
      {
        id: 'log-1',
        schedule_id: 'sched-2',
        due_at: dueIso,
        done_at: '2026-12-18T02:05:00.000Z', // 09:05 WIB (+65 menit)
        status: 'done',
      },
    ]

    const doses = generateDailyDoses([sched], logs, '2026-12-18', '2026-12-18T03:00:00.000Z')
    expect(doses[0].status).toBe('done')
    expect(doses[0].isLateDone).toBe(true)
    expect(doses[0].canMarkDone).toBe(false)
  })

  it('mendukung dosis ganda di hari yang sama secara independen', () => {
    const multiSched = { ...sched, times: ['08:00', '13:00', '20:00'] }
    const logs = [
      {
        id: 'log-pagi',
        schedule_id: 'sched-2',
        due_at: buildDueAtUtcIso('2026-12-18', '08:00'),
        done_at: '2026-12-18T01:10:00.000Z',
        status: 'done',
      },
    ]

    const doses = generateDailyDoses([multiSched], logs, '2026-12-18', '2026-12-18T07:30:00.000Z') // 14:30 WIB
    expect(doses.map((d) => [d.time, d.status])).toEqual([
      ['08:00', 'done'],
      ['13:00', 'late'],
      ['20:00', 'upcoming'],
    ])

    const summary = summarizeDailyDoses(doses)
    expect(summary).toEqual({
      total: 3,
      doneCount: 1,
      lateCount: 1,
      dueCount: 0,
      upcomingCount: 1,
    })
  })
})

describe('doseSchedule — getNextDose melewati tengah malam ke besok', () => {
  it('mengembalikan dosis pertama besok dengan isTomorrow=true bila hari ini sudah selesai', () => {
    const sched = {
      id: 'sched-3',
      patient_id: 'pat-1',
      drug_name: 'Metformin',
      dose: '500 mg',
      times: ['08:00', '20:00'],
      start_date: '2026-12-15',
      end_date: '2026-12-20',
      created_at: '2026-12-15T00:00:00.000Z',
      stopped_at: null,
    }
    const logs = [
      {
        id: 'l1',
        schedule_id: 'sched-3',
        due_at: buildDueAtUtcIso('2026-12-18', '08:00'),
        done_at: '2026-12-18T01:00:00.000Z',
        status: 'done',
      },
      {
        id: 'l2',
        schedule_id: 'sched-3',
        due_at: buildDueAtUtcIso('2026-12-18', '20:00'),
        done_at: '2026-12-18T13:05:00.000Z',
        status: 'done',
      },
    ]

    // Sekarang 21:00 WIB pada 18 Des
    const next = getNextDose([sched], logs, '2026-12-18T14:00:00.000Z')
    expect(next).not.toBeNull()
    expect(next.date).toBe('2026-12-19')
    expect(next.time).toBe('08:00')
    expect(next.isTomorrow).toBe(true)
  })
})

describe('FIXTURE BERSAMA KONSISTENSI HELPER JS vs VIEW SQL (v_patient_overview)', () => {
  // Fixture ini juga digunakan sebagai kasus verifikasi manual di supabase/04_rls_test.md.
  // Waktu evaluasi: 2026-12-18 12:00:00 WIB (2026-12-18T05:00:00.000Z)
  // Jendela 72 jam: 2026-12-15 12:00 WIB s.d. 2026-12-18 11:00 WIB (karena GRACE = 60 menit)
  const fixtureNow = '2026-12-18T05:00:00.000Z'
  const fixtureSchedules = [
    {
      id: 'fix-sched-1',
      patient_id: 'fix-pat-1',
      drug_name: 'Metformin',
      dose: '500 mg',
      times: ['08:00', '20:00'],
      start_date: '2026-12-15',
      end_date: '2026-12-20',
      // Dibuat 15 Des 10:00 WIB -> dosis 15 Des 08:00 DIABAIKAN (<= created_at)
      created_at: '2026-12-15T03:00:00.000Z',
      // Dihentikan 18 Des 07:30 WIB -> dosis 18 Des 08:00 & 20:00 DIABAIKAN (>= stopped_at)
      stopped_at: '2026-12-18T00:30:00.000Z',
    },
  ]
  // Dosis valid dalam jendela 72 jam (15 Des 12:00 WIB .. 18 Des 11:00 WIB):
  // 1. 15 Des 20:00 WIB -> dicatat done tepat waktu
  // 2. 16 Des 08:00 WIB -> TIDAK ada log -> TERLEWAT (1)
  // 3. 16 Des 20:00 WIB -> dicatat done terlambat (21:30 WIB) -> tetap status 'done'
  // 4. 17 Des 08:00 WIB -> TIDAK ada log -> TERLEWAT (2)
  // 5. 17 Des 20:00 WIB -> TIDAK ada log -> TERLEWAT (3)
  const fixtureLogs = [
    {
      id: 'fix-log-1',
      schedule_id: 'fix-sched-1',
      due_at: buildDueAtUtcIso('2026-12-15', '20:00'),
      done_at: '2026-12-15T13:05:00.000Z',
      status: 'done',
    },
    {
      id: 'fix-log-2',
      schedule_id: 'fix-sched-1',
      due_at: buildDueAtUtcIso('2026-12-16', '20:00'),
      done_at: '2026-12-16T14:30:00.000Z', // 21:30 WIB (+90 menit -> done terlambat)
      status: 'done',
    },
  ]

  it('menghasilkan missed_dose_count_3d = 3 dan ringkasan kepatuhan 7 hari yang presisi', () => {
    expect(countMissedDoses72h(fixtureSchedules, fixtureLogs, fixtureNow)).toBe(3)

    const summary = calculateAdherenceSummary(fixtureSchedules, fixtureLogs, 7, fixtureNow)
    expect(summary).toEqual({
      days: 7,
      totalScheduled: 5,
      totalDone: 2,
      doneOnTime: 1,
      doneLate: 1,
      missed: 3,
      pendingGrace: 0,
      percentage: 40,
    })
  })
})

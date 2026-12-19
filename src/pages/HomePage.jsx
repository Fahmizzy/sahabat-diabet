// src/pages/HomePage.jsx
// Halaman Beranda Pasien (rute '/') — memakai AppShell dan komponen UI bersama
import { useMemo } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useGlucose, formatDateTimeIndonesian } from '../hooks/useGlucose'
import { usePatientNurseNotes } from '../hooks/useNurseNotes'
import { useMedicationSchedules } from '../hooks/useMedicationSchedules'
import {
  generateDailyDoses,
  getJakartaDateString,
  getNextDose,
  summarizeDailyDoses,
} from '../lib/doseSchedule'
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import StatusChip from '../components/ui/StatusChip'
import Section from '../components/ui/Section'

function HomePage() {
  const { profile, user } = useAuth()
  const { logs, lastLog, loadingLogs, getCategoryMeta } = useGlucose()

  // Ambil catatan dari perawat untuk tampilan beranda (maksimal 3 terbaru)
  const { notes: nurseNotes, loading: loadingNotes } = usePatientNurseNotes(user?.id)

  // Ambil jadwal obat pasien untuk kartu ringkasan "Obat berikutnya"
  const { schedules, logs: medLogs, loading: loadingMeds } = useMedicationSchedules()
  const now = new Date()
  const todayWib = getJakartaDateString(now)
  const todayDoses = generateDailyDoses(schedules, medLogs, todayWib, now)
  const dailySummary = summarizeDailyDoses(todayDoses)
  const nextDose = getNextDose(schedules, medLogs, now)

  // Hitung jumlah pengukuran dalam 7 hari terakhir dari data log yang sudah ada
  const measurements7Days = useMemo(() => {
    const cutoffMs = Date.now() - 7 * 24 * 60 * 60 * 1000
    return logs.filter((item) => new Date(item.measured_at).getTime() >= cutoffMs).length
  }, [logs])

  const patientName = profile?.full_name?.trim() || 'Pasien'
  const lastLogMeta = lastLog ? getCategoryMeta(lastLog.test_type, lastLog.category) : null

  return (
    <AppShell role="patient">
      <div className="space-y-6">
        {/* Banner Sapaan */}
        <PageHeader
          badge="Pemantauan Mandiri"
          title={`Halo, ${patientName}`}
          subtitle="Selamat datang di SahabatDiabet. Pantau gula darah Anda secara rutin."
          action={
            <Button
              to="/gula-darah"
              variant="secondary"
              pill
              className="border-white/40 bg-white text-blue-800 hover:bg-blue-50 shadow-sm"
            >
              + Catat Gula Darah
            </Button>
          }
        />

        {/* Aksi Cepat Besar di Mobile (<768px) */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          <Button to="/gula-darah" variant="primary" pill fullWidth>
            + Catat Gula Darah Sekarang
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button to="/jadwal" variant="soft" fullWidth>
              Jadwal Obat
            </Button>
            <Button to="/darurat" variant="danger" fullWidth>
              Kontak Darurat
            </Button>
          </div>
        </div>

        {/* 3 Kartu Ringkasan Utama */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Gula Darah Terakhir"
            value={loadingLogs ? '...' : lastLog ? lastLog.value_mgdl : '—'}
            unit={lastLog ? 'mg/dL' : undefined}
            accent="blue"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
            footer={
              lastLog ? (
                <StatusChip status={lastLog.category} label={lastLogMeta?.label} />
              ) : (
                <span className="text-base text-slate-700">Belum ada catatan</span>
              )
            }
          />

          <StatCard
            title="Dosis Hari Ini"
            value={loadingMeds ? '...' : `${dailySummary.doneCount}/${dailySummary.total}`}
            unit="dosis"
            accent="blue"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            footer={
              dailySummary.lateCount > 0 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-base font-semibold bg-rose-100 text-rose-900 border border-rose-300">
                  {dailySummary.lateCount} terlambat
                </span>
              ) : (
                <span className="text-base text-slate-700">
                  {dailySummary.total > 0
                    ? `${dailySummary.doneCount} dari ${dailySummary.total} selesai`
                    : 'Belum ada jadwal aktif'}
                </span>
              )
            }
          />

          <StatCard
            title="Pengukuran 7 Hari"
            value={loadingLogs ? '...' : measurements7Days}
            unit="kali"
            accent="blue"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
            footer={
              <span className="text-base text-slate-700">
                Dalam 7 hari terakhir
              </span>
            }
          />
        </div>

        {/* Grid Utama: Kiri (Obat Berikutnya + Detail Gula Darah) | Kanan (Catatan Perawat + Darurat) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri */}
          <div className="lg:col-span-8 space-y-6">
            {/* Obat Berikutnya */}
            <Section title="Obat Berikutnya" actionLabel="Lihat Jadwal →" actionTo="/jadwal">
              <Card>
                {loadingMeds ? (
                  <p className="py-4 text-base text-slate-700 text-center">
                    Memeriksa jadwal obat...
                  </p>
                ) : (
                  <div className="space-y-4">
                    {nextDose ? (
                      <div className="p-4 sm:p-5 bg-blue-50 border border-blue-200 rounded-2xl space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-base font-bold text-blue-900">
                            Pukul {nextDose.time} WIB {nextDose.isTomorrow ? '(besok)' : ''}
                          </span>
                          {nextDose.status === 'late' && (
                            <span className="px-3 py-1 rounded-full text-base font-semibold bg-rose-100 text-rose-900 border border-rose-300">
                              Terlambat
                            </span>
                          )}
                        </div>
                        <p className="text-xl font-bold text-slate-900 break-words">
                          {nextDose.drug_name}
                        </p>
                        <p className="text-base text-slate-800 break-words">
                          {nextDose.dose}
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-base text-slate-800 text-center">
                        {dailySummary.total > 0
                          ? 'Seluruh dosis obat hari ini sudah ditandai selesai.'
                          : 'Belum ada jadwal minum obat aktif.'}
                      </div>
                    )}

                    <Button to="/jadwal" variant="primary" pill fullWidth>
                      Buka Jadwal Minum Obat
                    </Button>
                  </div>
                )}
              </Card>
            </Section>

            {/* Detail Gula Darah Terakhir */}
            <Section title="Detail Gula Darah Terakhir" actionLabel="Lihat Riwayat & Grafik →" actionTo="/gula-darah">
              <Card>
                {loadingLogs ? (
                  <p className="py-4 text-base text-slate-700 text-center">
                    Memeriksa catatan terakhir...
                  </p>
                ) : lastLog ? (
                  <div className="space-y-4">
                    <div className="p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-base font-semibold text-slate-800">
                          {lastLog.test_type === 'preprandial'
                            ? 'Sebelum makan / puasa'
                            : '1–2 jam setelah makan'}
                        </span>
                        <StatusChip status={lastLog.category} label={lastLogMeta?.label} />
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold text-slate-900">
                          {lastLog.value_mgdl}
                        </span>
                        <span className="text-lg font-semibold text-slate-700">mg/dL</span>
                      </div>

                      <p className="text-base text-slate-700">
                        Waktu pemeriksaan: {formatDateTimeIndonesian(lastLog.measured_at)}
                      </p>

                      {/* Kalimat Wajib Batasan Medis */}
                      <p className="text-base text-slate-800 font-medium pt-3 border-t border-slate-200">
                        Hasil ini bukan diagnosis. Konsultasikan dengan perawat atau dokter.
                      </p>
                    </div>

                    <Button to="/gula-darah" variant="primary" pill fullWidth>
                      + Catat Gula Darah Baru
                    </Button>
                  </div>
                ) : (
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-4">
                    <p className="text-base text-slate-800">
                      Belum ada catatan gula darah mandiri yang tersimpan.
                    </p>
                    <p className="text-base text-slate-700">
                      Hasil ini bukan diagnosis. Konsultasikan dengan perawat atau dokter.
                    </p>
                    <Button to="/gula-darah" variant="primary" pill fullWidth>
                      Catat Gula Darah Sekarang
                    </Button>
                  </div>
                )}
              </Card>
            </Section>
          </div>

          {/* Kolom Kanan: Kontak Darurat & Catatan dari Perawat */}
          <div className="lg:col-span-4 space-y-6">
            {/* Kartu Darurat Selalu Terlihat */}
            <Card className="bg-rose-50/70 border-rose-200">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-rose-800">
                  <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <h2 className="text-xl font-bold">Kontak Darurat</h2>
                </div>
                <p className="text-base text-slate-800 leading-relaxed">
                  Jika gula darah rendah atau muncul keluhan mendesak, segera hubungi perawat, rumah sakit, atau ambulans.
                </p>
                <Button to="/darurat" variant="danger" pill fullWidth>
                  Buka Kontak Darurat
                </Button>
              </div>
            </Card>

            {/* Catatan dari Perawat */}
            <Section title="Catatan dari Perawat">
              <Card>
                {loadingNotes ? (
                  <p className="py-4 text-base text-slate-700 text-center">
                    Memuat catatan...
                  </p>
                ) : nurseNotes.length === 0 ? (
                  <div className="py-4 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl px-4 text-base text-slate-700">
                    Belum ada catatan tindak lanjut dari perawat Anda.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {nurseNotes.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-base">
                          <span className="font-bold text-slate-900">Perawat</span>
                          <span className="text-slate-700">
                            {formatDateTimeIndonesian(item.created_at)}
                          </span>
                        </div>
                        <p className="text-base text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                          {item.note}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </Section>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export default HomePage

// src/lib/contactLinks.js
// Helper sanitasi dan pembentukan tautan kontak darurat (telepon dan WhatsApp)

/**
 * Membersihkan dan memvalidasi nomor telepon untuk tautan tel:
 * Karakter yang diizinkan hanya digit, spasi, tanda hubung, kurung, dan awalan +.
 * Jumlah digit murni harus antara 3 sampai 15 digit.
 * @param {string} rawPhone
 * @returns {string|null} string nomor bersih atau null jika tidak valid
 */
export function sanitizePhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return null
  }

  const trimmed = rawPhone.trim()

  // Tolak jika ada karakter di luar digit, spasi, -, (, ), dan awalan +
  const allowedFormat = /^\+?[0-9\s\-()]+$/
  if (!allowedFormat.test(trimmed)) {
    return null
  }

  // Hitung jumlah digit murni
  const digits = trimmed.replace(/\D/g, '')
  if (digits.length < 3 || digits.length > 15) {
    return null
  }

  // Hapus spasi dan tanda kurung untuk URL tel:
  return trimmed.replace(/[\s()\-]/g, '')
}

/**
 * Menghasilkan tautan tel: yang aman
 * @param {string} rawPhone
 * @returns {string|null} contoh: "tel:+628123456789" atau null
 */
export function buildTelLink(rawPhone) {
  const sanitized = sanitizePhone(rawPhone)
  if (!sanitized) {
    return null
  }
  return `tel:${sanitized}`
}

/**
 * Membersihkan dan memvalidasi nomor WhatsApp untuk tautan https://wa.me/
 * Format internasional tanpa tanda +, awalan 0 diubah menjadi 62.
 * Panjang digit murni harus antara 8 sampai 15 digit.
 * @param {string} rawWa
 * @returns {string|null} contoh: "https://wa.me/628123456789" atau null
 */
export function buildWaLink(rawWa) {
  if (!rawWa || typeof rawWa !== 'string') {
    return null
  }

  const trimmed = rawWa.trim()

  // Tolak jika ada karakter di luar digit, spasi, -, (, ), dan awalan +
  if (!/^\+?[0-9\s\-()]+$/.test(trimmed)) {
    return null
  }

  let cleaned = trimmed

  // Jika ada awalan +, buang tanda +
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.slice(1)
  }

  // Bersihkan semua karakter selain digit
  cleaned = cleaned.replace(/\D/g, '')

  // Jika diawali 0 (format nasional), ubah menjadi 62 (Indonesia)
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  }

  // Validasi panjang digit internasional: 8 sampai 15 digit
  if (cleaned.length < 8 || cleaned.length > 15) {
    return null
  }

  return `https://wa.me/${cleaned}`
}

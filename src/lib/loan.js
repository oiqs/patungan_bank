export const BUNGA_PINJAMAN_PER_BULAN = 0.015 // 1,5% per bulan

export function hitungSimulasiPinjaman(nominal, tenorBulan, bungaPerBulan = BUNGA_PINJAMAN_PER_BULAN) {
  const pokok = Math.max(0, Number(nominal) || 0)
  const tenor = Math.max(1, parseInt(tenorBulan, 10) || 6)
  const totalBunga = Math.round(pokok * bungaPerBulan * tenor)
  const totalBayar = pokok + totalBunga
  const cicilanPerBulan = Math.round(totalBayar / tenor)

  return {
    pokok,
    tenor,
    bungaPersenPerBulan: Number((bungaPerBulan * 100).toFixed(2)),
    totalBunga,
    totalBayar,
    cicilanPerBulan,
  }
}

export function ekstrakNominalDariTeks(text, fallback = 1000000) {
  if (!text || typeof text !== 'string') return fallback
  const lower = text.toLowerCase()

  // Contoh: "1,5 juta", "1.5 jt", "2 juta"
  const jutaMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:juta|jt)\b/)
  if (jutaMatch) {
    const val = parseFloat(jutaMatch[1].replace(',', '.'))
    if (Number.isFinite(val) && val > 0) return Math.round(val * 1000000)
  }

  // Contoh: "500 ribu", "750 rb"
  const ribuMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:ribu|rb)\b/)
  if (ribuMatch) {
    const val = parseFloat(ribuMatch[1].replace(',', '.'))
    if (Number.isFinite(val) && val > 0) return Math.round(val * 1000)
  }

  // Contoh: "Rp 1.000.000" atau "1,000,000" atau "1000000"
  const rpMatch = lower.match(/(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{5,9})/)
  if (rpMatch) {
    const cleaned = rpMatch[1].replace(/[.,]/g, '')
    const val = parseInt(cleaned, 10)
    if (Number.isFinite(val) && val >= 100000) return val
  }

  return fallback
}

export function ekstrakTenorDariTeks(text, fallback = 6) {
  if (!text || typeof text !== 'string') return fallback
  const match = text.toLowerCase().match(/(\d{1,2})\s*(?:bulan|bln|months?|mos?)\b/)
  if (match) {
    const tenor = parseInt(match[1], 10)
    if (tenor >= 1 && tenor <= 24) return tenor
  }
  return fallback
}

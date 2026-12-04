export const rp = (n) =>
  'Rp\u00A0' + Number(n).toLocaleString('id-ID')

export const shortRp = (n, lang) => {
  const activeLang = lang || (typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en' : 'id')
  const millionUnit = activeLang === 'en' ? 'M' : 'jt'
  const thousandUnit = activeLang === 'en' ? 'K' : 'rb'
  if (n >= 1_000_000) return 'Rp\u00A0' + (n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '\u00A0' + millionUnit
  if (n >= 1_000)     return 'Rp\u00A0' + (n / 1_000).toFixed(0) + '\u00A0' + thousandUnit
  return rp(n)
}

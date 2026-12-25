import { rp } from './format.js'
import { hitungSimulasiPinjaman, ekstrakNominalDariTeks, ekstrakTenorDariTeks } from './loan.js'
import { PENGURUS_RESMI } from '../store/useBankStore.js'

const STORAGE_API_KEY = 'patungan-gemini-api-key'
const PREFERRED_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
  'gemini-2.0-flash',
]
let cachedWorkingModel = null
let cachedServerStatus = null // null | { available: boolean, configured: boolean }

export async function checkServerGeminiStatus() {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return { available: false, configured: false }
  }
  if (cachedServerStatus !== null) return cachedServerStatus

  try {
    const res = await fetch('/api/chat', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
    const contentType = res.headers.get('content-type') || ''
    if (!res.ok || !contentType.includes('application/json')) {
      cachedServerStatus = { available: false, configured: false }
      return cachedServerStatus
    }
    const data = await res.json()
    cachedServerStatus = {
      available: Boolean(data?.ok),
      configured: Boolean(data?.configured),
    }
    return cachedServerStatus
  } catch {
    cachedServerStatus = { available: false, configured: false }
    return cachedServerStatus
  }
}

async function fetchViaServerProxy({ systemInstruction, contents, signal }) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    signal,
    body: JSON.stringify({ systemInstruction, contents }),
  })

  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    const err = new Error('Proxy /api/chat tidak tersedia di lingkungan lokal.')
    err.isMissingProxy = true
    throw err
  }

  const data = await res.json()
  if (!res.ok) {
    const err = new Error(data?.error || `HTTP ${res.status}`)
    err.status = res.status
    err.code = data?.code
    throw err
  }

  if (!data?.text) {
    throw new Error('Respons server AI kosong.')
  }
  return { text: data.text, model: data.model || 'gemini' }
}

export function getSavedGeminiApiKey() {
  if (typeof window !== 'undefined') {
    const localKey = window.localStorage?.getItem(STORAGE_API_KEY)?.trim()
    if (localKey) return localKey
  }
  const envKey = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_GEMINI_API_KEY : ''
  return String(envKey || '').trim()
}

export function saveGeminiApiKey(key) {
  cachedWorkingModel = null
  if (typeof window === 'undefined') return
  const clean = String(key || '').trim()
  if (clean) {
    window.localStorage?.setItem(STORAGE_API_KEY, clean)
  } else {
    window.localStorage?.removeItem(STORAGE_API_KEY)
  }
}

export function getGeminiModel() {
  const envModel = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_GEMINI_MODEL : ''
  return String(envModel || cachedWorkingModel || PREFERRED_MODELS[0]).trim()
}

export function hasGeminiApiKey() {
  return Boolean(getSavedGeminiApiKey())
}

function buildSystemInstruction(storeState, isEn) {
  const {
    currentUser,
    dompetSaldo,
    kasSaldo,
    kasBulanIniMasuk,
    kasBulanIniKeluar,
    tagihanIuran = [],
    kasTransaksi = [],
    arisan,
    pinjamanList = [],
    riwayatPengajuanPinjaman = [],
  } = storeState

  const belumLunas = tagihanIuran.filter((t) => t.status !== 'lunas')
  const lunasArisan = arisan?.peserta?.filter((p) => p.lunas).length || 0
  const totalPesertaArisan = arisan?.peserta?.length || 0
  const pinjamanSaya = pinjamanList.filter(
    (p) => !p.userId || p.userId === currentUser?.id || p.pemilikNama === currentUser?.nama,
  )
  const pengajuanSaya = riwayatPengajuanPinjaman.filter(
    (r) => r.userId === currentUser?.id || r.nama === currentUser?.nama,
  )

  const recentKas = kasTransaksi
    .slice(0, 6)
    .map((k) => `- ${k.tgl} | ${k.jenis.toUpperCase()} | ${k.judul} (${k.kategori}) | ${rp(k.nominal)}`)
    .join('\n')

  const tagihanSummary = belumLunas.length > 0
    ? belumLunas.map((t) => `- ${t.judul}: ${rp(t.nominal)} (status: ${t.status}, jatuh tempo: ${t.jatuhTempo})`).join('\n')
    : '- Semua iuran wajib sudah lunas.'

  const pinjamanSummary = pinjamanSaya.length > 0
    ? pinjamanSaya.map((p) => `- ${p.judul}: pokok ${rp(p.nominal)}, cicilan ${rp(p.cicilanPerBulan)}/bln, sisa ${rp(p.sisaPokok)}, status ${p.status}`).join('\n')
    : '- Tidak ada pinjaman aktif.'

  const pengajuanSummary = pengajuanSaya.length > 0
    ? pengajuanSaya.slice(0, 3).map((r) => `- ${r.jenis} ${rp(r.nominal)} (${r.tenor}) - status: ${r.status} (${r.tgl})`).join('\n')
    : '- Belum ada riwayat pengajuan.'

  return [
    isEn
      ? 'You are patuAI, the friendly, concise, and accurate AI assistant for Patungan Bank Tarunesha RT 05 / RW 02 (a transparent community cooperative finance app). Respond in clear English.'
      : 'Kamu adalah patuAI, asisten AI yang ramah, ringkas, cerdas, dan akurat untuk aplikasi Patungan Bank Komunitas Tarunesha RT 05 / RW 02. Jawab dalam Bahasa Indonesia yang natural dan sopan.',
    '',
    'ATURAN PENTING:',
    '- Untuk pertanyaan tentang Patungan Bank Tarunesha (iuran, kas RT, dompet, arisan, pinjaman, pengurus), jawab akurat berdasarkan data aplikasi terkini di bawah ini dan jangan mengarang angka/transaksi yang tidak ada.',
    '- Kamu juga BOLEH dan BISA menjawab pertanyaan pengetahuan umum di luar fitur aplikasi (misalnya sejarah, tokoh, sains, edukasi, tips sehari-hari, dll.) secara ramah, benar, dan ringkas seperti asisten Gemini.',
    '- Untuk simulasi pinjaman, selalu gunakan bunga jasa gotong royong 1,5% per bulan: Total Bayar = Pokok + (Pokok * 1.5% * Tenor), Cicilan/bulan = Math.round(Total Bayar / Tenor).',
    '- Gunakan format Rupiah yang rapi (contoh: Rp 1.000.000).',
    '- Jaga jawaban tetap ringkas (maksimal 2-3 paragraf pendek atau bullet list rapi) agar nyaman dibaca di layar ponsel.',
    '- Patungan Bank bukan bank komersial / OJK, melainkan pengelolaan kas gotong royong internal warga RT 05.',
    '',
    'DATA AKUN & APLIKASI SAAT INI:',
    `- Tanggal: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    `- Pengguna aktif: ${currentUser?.nama} (Peran: ${currentUser?.peran}, Skor kelayakan: ${currentUser?.skor}/100, Plafon pinjaman: ${rp(currentUser?.plafonTersedia || 0)})`,
    `- Saldo Dompet Tarunesha Pay pengguna: ${rp(dompetSaldo || 0)}`,
    `- Saldo Kas RT 05: ${rp(kasSaldo || 0)} (Pemasukan bulan ini: ${rp(kasBulanIniMasuk || 0)}, Pengeluaran bulan ini: ${rp(kasBulanIniKeluar || 0)})`,
    `- Pengurus resmi RT 05: Ketua ${PENGURUS_RESMI.ketua.nama} (${PENGURUS_RESMI.ketua.telepon}), Bendahara ${PENGURUS_RESMI.bendahara.nama} (${PENGURUS_RESMI.bendahara.telepon}), Sekretaris ${PENGURUS_RESMI.sekretaris.nama} (${PENGURUS_RESMI.sekretaris.telepon})`,
    `- Arisan: ${arisan?.judul} periode ${arisan?.periode}, setoran ${rp(arisan?.nominalSetoran || 50000)}/orang, ${lunasArisan}/${totalPesertaArisan} peserta sudah setor, pot terkumpul saat ini ${rp(arisan?.pot || 0)} (target penuh ${rp(totalPesertaArisan * (arisan?.nominalSetoran || 50000))}), status undian periode ini: ${arisan?.sudahDiundiPeriodeIni ? `sudah diundi (pemenang: ${arisan?.pemenangPeriodeIni})` : 'belum diundi'}. Pemenang terakhir: ${arisan?.riwayatPemenang?.[0]?.nama || '-'} (${arisan?.riwayatPemenang?.[0]?.bulan || '-'}).`,
    '',
    'TAGIHAN IURAN BELUM LUNAS PENGGUNA:',
    tagihanSummary,
    '',
    'PINJAMAN AKTIF PENGGUNA:',
    pinjamanSummary,
    '',
    'RIWAYAT PENGAJUAN PINJAMAN PENGGUNA:',
    pengajuanSummary,
    '',
    'TRANSAKSI KAS TERBARU:',
    recentKas || '- Belum ada transaksi.',
  ].join('\n')
}

export function inferQuickAction(query, storeState, isEn) {
  const lower = String(query || '').toLowerCase()
  const { tagihanIuran = [] } = storeState

  if (
    lower.includes('iuran') ||
    lower.includes('tagihan') ||
    lower.includes('bayar') ||
    lower.includes('dues') ||
    lower.includes('bill') ||
    lower.includes('pay')
  ) {
    const belum = tagihanIuran.find((item) => item.status === 'belum')
    if (belum) {
      return {
        type: 'bayar_iuran',
        tagihanId: belum.id,
        judul: belum.judul,
        nominal: belum.nominal,
        label: isEn ? 'Pay Now via Wallet Balance' : 'Bayar Sekarang via Saldo Dompet',
      }
    }
  }

  if (
    lower.includes('kas') ||
    lower.includes('saldo rt') ||
    lower.includes('laporan') ||
    lower.includes('pdf') ||
    lower.includes('treasury') ||
    lower.includes('report')
  ) {
    return {
      type: 'link',
      url: '/kas/laporan',
      label: isEn ? 'View Chart Report & Download PDF' : 'Lihat Laporan Grafik & Unduh PDF',
    }
  }

  if (
    lower.includes('pinjam') ||
    lower.includes('modal') ||
    lower.includes('cicilan') ||
    lower.includes('plafon') ||
    lower.includes('loan') ||
    lower.includes('financing')
  ) {
    return {
      type: 'link',
      url: '/layanan/ajukan-pinjaman',
      label: isEn ? 'Open Financing Form' : 'Buka Form Pengajuan Pembiayaan',
    }
  }

  if (lower.includes('arisan') || lower.includes('pot') || lower.includes('kocok') || lower.includes('undian')) {
    return {
      type: 'link',
      url: '/layanan/arisan',
      label: isEn ? 'Open Arisan Draw Screen' : 'Buka Layar Kocokan Arisan',
    }
  }

  return null
}

export function buildLocalFallbackReply(query, storeState, isEn, trText = (s) => s) {
  const lower = String(query || '').toLowerCase()
  const {
    currentUser,
    tagihanIuran = [],
    kasSaldo,
    kasBulanIniMasuk,
    kasBulanIniKeluar,
    dompetSaldo,
    arisan,
  } = storeState

  const action = inferQuickAction(query, storeState, isEn)

  if (lower.includes('iuran') || lower.includes('tagihan') || lower.includes('bayar') || lower.includes('dues') || lower.includes('bill') || lower.includes('pay')) {
    const belum = tagihanIuran.find((item) => item.status === 'belum')
    if (belum) {
      return {
        text: isEn
          ? `Ledger found an unpaid bill: **${trText(belum.judul)}** of **${rp(belum.nominal)}** (Due: ${belum.jatuhTempo}).\n\nYour wallet balance: **${rp(dompetSaldo)}**.`
          : `Data pembukuan menemukan tagihan: **${belum.judul}** sebesar **${rp(belum.nominal)}** (Jatuh tempo: ${belum.jatuhTempo}).\n\nSaldo dompet Anda: **${rp(dompetSaldo)}**.`,
        action,
      }
    }
    return {
      text: isEn
        ? 'All of your mandatory dues have been **Paid**.'
        : 'Seluruh tagihan iuran wajib Anda telah **Lunas**.',
      action: null,
    }
  }

  if (lower.includes('kas') || lower.includes('saldo rt') || lower.includes('keuangan') || lower.includes('cash') || lower.includes('treasury') || lower.includes('balance')) {
    return {
      text: isEn
        ? `Tarunesha RT 05 cash summary:\n• **Net Cash Balance:** ${rp(kasSaldo)}\n• **Monthly Income:** +${rp(kasBulanIniMasuk)}\n• **Receipted Expenses:** -${rp(kasBulanIniKeluar)}`
        : `Ringkasan kas Tarunesha RT 05:\n• **Saldo Kas Bersih:** ${rp(kasSaldo)}\n• **Kas Masuk Bulan Ini:** +${rp(kasBulanIniMasuk)}\n• **Kas Keluar Nota:** -${rp(kasBulanIniKeluar)}`,
      action,
    }
  }

  if (lower.includes('pinjam') || lower.includes('modal') || lower.includes('tani') || lower.includes('cicilan') || lower.includes('loan') || lower.includes('installment') || lower.includes('financing')) {
    const nominalSim = ekstrakNominalDariTeks(query, 1000000)
    const tenorSim = ekstrakTenorDariTeks(query, 6)
    const sim = hitungSimulasiPinjaman(nominalSim, tenorSim)
    return {
      text: isEn
        ? `Your reputation score is **${currentUser.skor}/100** (Limit: ${rp(currentUser.plafonTersedia)}).\n\nLoan simulation for **${rp(sim.pokok)}** over **${sim.tenor} months**:\n• Mutual cash service fee: ${sim.bungaPersenPerBulan}%/month\n• Total repayment: **${rp(sim.totalBayar)}**\n• Estimated installment: **${rp(sim.cicilanPerBulan)} / month**.`
        : `Skor reputasi Anda adalah **${currentUser.skor}/100** (Plafon: ${rp(currentUser.plafonTersedia)}).\n\nSimulasi Pinjaman Modal **${rp(sim.pokok)}** tenor **${sim.tenor} bulan**:\n• Bunga jasa gotong royong: ${sim.bungaPersenPerBulan}%/bulan\n• Total pengembalian: **${rp(sim.totalBayar)}**\n• Estimasi cicilan: **${rp(sim.cicilanPerBulan)} / bulan**.`,
      action,
    }
  }

  if (lower.includes('arisan') || lower.includes('pot') || lower.includes('kocok') || lower.includes('draw') || lower.includes('pool')) {
    return {
      text: isEn
        ? `**${trText(arisan.judul)}** Info:\n• Period: ${trText(arisan.periode)}\n• Total Pool: **${rp(arisan.pot)}**\n• Previous winner: ${arisan.riwayatPemenang[0]?.nama || 'Dewi Lestari'}`
        : `Informasi **${arisan.judul}**:\n• Periode: ${arisan.periode}\n• Total Pot Terkumpul: **${rp(arisan.pot)}**\n• Pemenang sebelumnya: ${arisan.riwayatPemenang[0]?.nama || 'Dewi Lestari'}`,
      action,
    }
  }

  return {
    text: isEn
      ? `I understood your question about "${query}". Connect a Gemini API key via the key icon above to unlock full free-form AI answers, or ask me about **dues**, **RT cash**, **loan simulations**, and **arisan**.`
      : `Saya menangkap pertanyaan Anda seputar "${query}". Untuk menjawab pertanyaan bebas secara penuh seperti Gemini, masukkan Gemini API Key lewat ikon kunci di kanan atas, atau tanyakan langsung soal **iuran**, **kas RT**, **simulasi pinjaman**, dan **arisan**.`,
    action: null,
  }
}

async function fetchGeminiStream({ apiKey, model, systemInstruction, contents, onChunk, signal }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.65,
        maxOutputTokens: 700,
      },
    }),
  })

  if (!response.ok) {
    let errDetail = `HTTP ${response.status}`
    try {
      const errJson = await response.json()
      errDetail = errJson?.error?.message || errDetail
    } catch {
      // ignore json parse failure
    }
    const err = new Error(errDetail)
    err.status = response.status
    throw err
  }

  if (!response.body) {
    throw new Error('Response stream tidak tersedia.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line.startsWith('data:')) continue
      const payload = line.slice(5).trim()
      if (!payload || payload === '[DONE]') continue

      try {
        const parsed = JSON.parse(payload)
        const parts = parsed?.candidates?.[0]?.content?.parts || []
        const delta = parts.map((p) => p.text || '').join('')
        if (delta) {
          fullText += delta
          onChunk?.(fullText)
        }
      } catch {
        // ignore partial SSE chunk
      }
    }
  }

  return fullText.trim()
}

async function discoverAvailableModels(apiKey, signal) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  const res = await fetch(url, { method: 'GET', signal })
  if (!res.ok) return []

  const data = await res.json()
  const list = Array.isArray(data?.models) ? data.models : []

  const eligible = list
    .filter((m) => {
      const methods = m?.supportedGenerationMethods || []
      const name = String(m?.name || '').toLowerCase()
      if (!methods.includes('generateContent')) return false
      if (!name.includes('gemini')) return false
      // Hindari model khusus media/embedding/tts/robotics
      if (/(embedding|imagen|veo|tts|audio|live|robotics|computer-use|image-generation)/.test(name)) {
        return false
      }
      return true
    })
    .map((m) => String(m.name).replace(/^models\//, ''))

  const scoreModel = (id) => {
    const low = id.toLowerCase()
    let score = 0
    if (low.includes('flash')) score += 100
    if (low.includes('lite')) score += 10
    if (low.includes('3.')) score += 60
    if (low.includes('2.5')) score += 50
    if (low.includes('2.0')) score += 30
    if (low.includes('latest')) score += 25
    if (low.includes('preview') || low.includes('exp')) score -= 5
    return score
  }

  return eligible.sort((a, b) => scoreModel(b) - scoreModel(a))
}

async function fetchGeminiNonStream({ apiKey, model, systemInstruction, contents, signal }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.65,
        maxOutputTokens: 700,
      },
    }),
  })

  if (!response.ok) {
    let errDetail = `HTTP ${response.status}`
    try {
      const errJson = await response.json()
      errDetail = errJson?.error?.message || errDetail
    } catch {
      // ignore json parse failure
    }
    const err = new Error(errDetail)
    err.status = response.status
    throw err
  }

  const parsed = await response.json()
  const parts = parsed?.candidates?.[0]?.content?.parts || []
  return parts.map((p) => p.text || '').join('').trim()
}

export async function askPatuAI({
  query,
  history = [],
  storeState,
  isEn = false,
  trText,
  onChunk,
  signal,
}) {
  const apiKey = getSavedGeminiApiKey()
  const action = inferQuickAction(query, storeState, isEn)

  const systemInstruction = buildSystemInstruction(storeState, isEn)
  const recentHistory = history
    .filter((m) => m.id !== 'm1' && m.text)
    .slice(-10)
    .map((m) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }))

  const contents = [
    ...recentHistory,
    { role: 'user', parts: [{ text: query }] },
  ]

  // 1) Prioritaskan Vercel Serverless Proxy (/api/chat) jika tersedia & terkonfigurasi
  const serverStatus = await checkServerGeminiStatus()
  if (serverStatus.configured) {
    try {
      const proxyRes = await fetchViaServerProxy({ systemInstruction, contents, signal })
      onChunk?.(proxyRes.text)
      return {
        text: proxyRes.text,
        action,
        source: 'gemini',
        via: 'server',
        model: proxyRes.model,
      }
    } catch (proxyErr) {
      if (proxyErr?.name === 'AbortError') throw proxyErr
      // Jika user juga punya local key, lanjut coba lewat client key; jika tidak, fallback lokal
      if (!apiKey) {
        const fallback = buildLocalFallbackReply(query, storeState, isEn, trText)
        return {
          text: fallback.text,
          action: fallback.action,
          source: 'fallback',
          error: proxyErr?.message || 'Gagal menghubungi server AI.',
        }
      }
    }
  }

  if (!apiKey) {
    const fallback = buildLocalFallbackReply(query, storeState, isEn, trText)
    return {
      text: fallback.text,
      action: fallback.action,
      source: 'local',
    }
  }

  const envModel = typeof import.meta !== 'undefined' ? String(import.meta.env?.VITE_GEMINI_MODEL || '').trim() : ''
  const initialCandidates = [
    ...(cachedWorkingModel ? [cachedWorkingModel] : []),
    ...(envModel ? [envModel] : []),
    ...PREFERRED_MODELS,
  ].filter((m, idx, arr) => m && arr.indexOf(m) === idx)

  const tryModel = async (model) => {
    try {
      const text = await fetchGeminiStream({
        apiKey,
        model,
        systemInstruction,
        contents,
        onChunk,
        signal,
      })
      if (text) return text
    } catch (streamErr) {
      if (streamErr?.name === 'AbortError') throw streamErr
      // Jika error bukan 401/403/404/429, coba sekali non-stream
      if (![400, 401, 403, 404, 429].includes(streamErr?.status)) {
        const text = await fetchGeminiNonStream({
          apiKey,
          model,
          systemInstruction,
          contents,
          signal,
        })
        if (text) {
          onChunk?.(text)
          return text
        }
      }
      throw streamErr
    }
    throw new Error('Respons Gemini kosong.')
  }

  let lastError = null
  const tried = new Set()

  // 1. Coba model yang sudah di-cache / daftar prioritas
  for (const model of initialCandidates.slice(0, 2)) {
    tried.add(model)
    try {
      const text = await tryModel(model)
      cachedWorkingModel = model
      return { text, action, source: 'gemini', model }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      lastError = err
      // Jika API key tidak valid (401/403), tidak perlu coba model lain
      if (err?.status === 401 || err?.status === 403) break
    }
  }

  // 2. Auto-discover model yang benar-benar tersedia di akun API key user
  if (lastError && lastError?.status !== 401 && lastError?.status !== 403) {
    try {
      const discovered = await discoverAvailableModels(apiKey, signal)
      for (const model of discovered) {
        if (tried.has(model)) continue
        tried.add(model)
        try {
          const text = await tryModel(model)
          cachedWorkingModel = model
          return { text, action, source: 'gemini', model }
        } catch (err) {
          if (err?.name === 'AbortError') throw err
          lastError = err
          if (err?.status === 401 || err?.status === 403) break
        }
      }
    } catch (discErr) {
      if (discErr?.name === 'AbortError') throw discErr
    }
  }

  const fallback = buildLocalFallbackReply(query, storeState, isEn, trText)
  return {
    text: fallback.text,
    action: fallback.action,
    source: 'fallback',
    error: lastError?.message || 'Gagal menghubungi Gemini API',
  }
}

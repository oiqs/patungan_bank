const PREFERRED_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
  'gemini-2.0-flash',
]

let cachedModel = null

async function discoverModels(apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  const res = await fetch(url, { method: 'GET' })
  if (!res.ok) return []

  const data = await res.json()
  const list = Array.isArray(data?.models) ? data.models : []

  const eligible = list
    .filter((m) => {
      const methods = m?.supportedGenerationMethods || []
      const name = String(m?.name || '').toLowerCase()
      if (!methods.includes('generateContent')) return false
      if (!name.includes('gemini')) return false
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

async function callGemini({ apiKey, model, systemInstruction, contents }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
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
  const text = parts.map((p) => p.text || '').join('').trim()
  if (!text) {
    throw new Error('Respons Gemini kosong.')
  }
  return text
}

export default async function handler(req, res) {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim()

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      configured: Boolean(apiKey),
    })
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY belum diatur di Environment Variables Vercel.',
      code: 'MISSING_SERVER_KEY',
    })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
    const systemInstruction = String(body.systemInstruction || '').slice(0, 8000)
    const rawContents = Array.isArray(body.contents) ? body.contents : []

    if (rawContents.length === 0) {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong.' })
    }

    // Batasi ukuran payload agar aman dari spam
    const contents = rawContents.slice(-12).map((item) => ({
      role: item?.role === 'model' ? 'model' : 'user',
      parts: [
        {
          text: String(item?.parts?.[0]?.text || '').slice(0, 2000),
        },
      ],
    }))

    const envModel = String(process.env.GEMINI_MODEL || '').trim()
    const initialCandidates = [
      ...(cachedModel ? [cachedModel] : []),
      ...(envModel ? [envModel] : []),
      ...PREFERRED_MODELS,
    ].filter((m, idx, arr) => m && arr.indexOf(m) === idx)

    let lastError = null
    const tried = new Set()

    for (const model of initialCandidates.slice(0, 2)) {
      tried.add(model)
      try {
        const text = await callGemini({ apiKey, model, systemInstruction, contents })
        cachedModel = model
        return res.status(200).json({ text, model })
      } catch (err) {
        lastError = err
        if (err?.status === 401 || err?.status === 403) break
      }
    }

    if (lastError && lastError?.status !== 401 && lastError?.status !== 403) {
      const discovered = await discoverModels(apiKey)
      for (const model of discovered) {
        if (tried.has(model)) continue
        tried.add(model)
        try {
          const text = await callGemini({ apiKey, model, systemInstruction, contents })
          cachedModel = model
          return res.status(200).json({ text, model })
        } catch (err) {
          lastError = err
          if (err?.status === 401 || err?.status === 403) break
        }
      }
    }

    return res.status(lastError?.status || 502).json({
      error: lastError?.message || 'Gagal menghubungi Gemini API.',
    })
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Terjadi kesalahan pada server AI.',
    })
  }
}

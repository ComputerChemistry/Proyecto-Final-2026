/**
 * Vercel Serverless Function (/api/upload) + Middleware local para Vite.
 * Recibe el archivo binario optimizado desde el navegador y lo sube servidor-a-servidor
 * (sin cabeceras Origin/Referer externas que provocan HTTP 412 en Catbox) con doble
 * proveedor redundante (Catbox.moe + Freeimage.host / iili.io CDN).
 */

export const config = {
  api: {
    bodyParser: false,
  },
}

const MAX_BYTES = 4.4 * 1024 * 1024 // Límite seguro para funciones serverless en Vercel (4.5 MB)
const FREEIMAGE_PUBLIC_KEY = '6d207e02198a847aa98d0a2a901485a5'

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload))
}

async function readRawBody(req) {
  if (Buffer.isBuffer(req.body)) {
    return req.body
  }
  if (req.body instanceof Uint8Array) {
    return Buffer.from(req.body)
  }
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buf.length
    if (total > MAX_BYTES) {
      const err = new Error('El archivo comprimido supera el límite de 4.4 MB.')
      err.statusCode = 413
      throw err
    }
    chunks.push(buf)
  }
  return Buffer.concat(chunks)
}

async function uploadViaCatbox(buffer, contentType, filename) {
  const blob = new Blob([buffer], { type: contentType })
  const form = new FormData()
  form.append('reqtype', 'fileupload')
  form.append('fileToUpload', blob, filename)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 9000)

  try {
    const response = await fetch('https://catbox.moe/user/api.php', {
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LCCChanUploader/1.0)',
      },
      body: form,
      signal: controller.signal,
    })

    const text = (await response.text()).trim()
    if (!response.ok || !/^https?:\/\//i.test(text)) {
      throw new Error(`Catbox HTTP ${response.status}: ${text.slice(0, 120)}`)
    }
    return text
  } finally {
    clearTimeout(timer)
  }
}

async function uploadViaFreeimage(buffer, contentType, filename) {
  const blob = new Blob([buffer], { type: contentType })
  const form = new FormData()
  form.append('source', blob, filename)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 9000)

  try {
    const response = await fetch(
      `https://freeimage.host/api/1/upload?key=${FREEIMAGE_PUBLIC_KEY}`,
      {
        method: 'POST',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; LCCChanUploader/1.0)',
        },
        body: form,
        signal: controller.signal,
      },
    )

    const data = await response.json()
    const url = data?.image?.url || data?.image?.display_url
    if (!response.ok || !url || !/^https?:\/\//i.test(url)) {
      throw new Error(`Freeimage HTTP ${response.status}`)
    }
    return url
  } finally {
    clearTimeout(timer)
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Método no permitido. Usa POST.' })
    return
  }

  try {
    const contentType =
      (req.headers['content-type'] || 'image/jpeg').split(';')[0].trim() ||
      'image/jpeg'
    const rawName = req.headers['x-filename']
      ? decodeURIComponent(String(req.headers['x-filename']))
      : 'imagen.jpg'
    const safeFilename = rawName.replace(/[^a-zA-Z0-9._-]/g, '_') || 'imagen.jpg'

    const buffer = await readRawBody(req)
    if (!buffer || buffer.length === 0) {
      sendJson(res, 400, { error: 'No se recibió contenido de imagen.' })
      return
    }

    const errors = []

    // Proveedor 1: Freeimage.host (Cloudflare CDN iili.io — rápido y sin bloqueos en redes universitarias)
    try {
      const url = await uploadViaFreeimage(buffer, contentType, safeFilename)
      sendJson(res, 200, { url, provider: 'freeimage' })
      return
    } catch (err1) {
      errors.push(err1.message || 'freeimage failed')
    }

    // Proveedor 2: Catbox.moe servidor-a-servidor (sin cabecera Origin externa)
    try {
      const url = await uploadViaCatbox(buffer, contentType, safeFilename)
      sendJson(res, 200, { url, provider: 'catbox' })
      return
    } catch (err2) {
      errors.push(err2.message || 'catbox failed')
    }

    sendJson(res, 502, {
      error: 'No se pudo subir la imagen a los proveedores multimedia.',
      details: errors,
    })
  } catch (err) {
    sendJson(res, err.statusCode || 500, {
      error: err.message || 'Error interno al procesar la imagen.',
    })
  }
}

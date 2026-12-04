/**
 * Servicio de subida automática de archivos multimedia arrastrados (Drag & Drop),
 * pegados (Ctrl+V) o seleccionados desde cámara/galería.
 *
 * Optimiza imágenes pesadas en el navegador (<canvas>) para que nunca excedan
 * el límite de transporte serverless y las sube vía /api/upload (Vercel Serverless
 * Function en producción + middleware local en Vite) con doble proveedor redundante.
 */

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/avif',
  'image/bmp',
]

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024 // 15 MB para fotos (se comprimen en cliente)
const MAX_SERVERLESS_BYTES = 4.3 * 1024 * 1024 // Límite seguro de envío binario (< 4.5 MB Vercel)

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No se seleccionó ningún archivo.' }
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type) && !file.type.startsWith('image/')) {
    return {
      valid: false,
      error: 'Formato no soportado. Selecciona una imagen (PNG, JPG, WEBP, GIF o SVG).',
    }
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'La imagen supera el límite máximo de 15 MB.',
    }
  }
  if (file.type === 'image/gif' && file.size > MAX_SERVERLESS_BYTES) {
    return {
      valid: false,
      error: 'Los GIFs animados deben pesar menos de 4.3 MB.',
    }
  }
  return { valid: true }
}

function renderCompressedPass(img, maxDim, outType, quality, originalName) {
  return new Promise((resolve) => {
    let { width, height } = img
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height)
      width = Math.max(1, Math.round(width * ratio))
      height = Math.max(1, Math.round(height * ratio))
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      resolve(null)
      return
    }
    ctx.drawImage(img, 0, 0, width, height)

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null)
          return
        }
        const ext = outType === 'image/webp' ? 'webp' : 'jpg'
        const baseName = (originalName || 'imagen').replace(/\.[^.]+$/, '')
        resolve(
          new File([blob], `${baseName}.${ext}`, {
            type: outType,
          }),
        )
      },
      outType,
      quality,
    )
  })
}

/**
 * Optimiza imágenes grandes (por ejemplo fotos tomadas desde la cámara de un celular)
 * redimensionando a máx. 1600px y asegurando que queden por debajo de 4.3 MB.
 */
async function optimizeImageIfNeeded(file) {
  if (
    !file ||
    file.type === 'image/gif' ||
    file.type === 'image/svg+xml'
  ) {
    return file
  }

  if (file.size < 420 * 1024) {
    return file
  }

  return new Promise((resolve) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = async () => {
      URL.revokeObjectURL(objectUrl)
      const outType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg'

      const pass1 = await renderCompressedPass(img, 1600, outType, 0.84, file.name)
      if (pass1 && pass1.size <= MAX_SERVERLESS_BYTES) {
        resolve(pass1.size < file.size ? pass1 : file)
        return
      }

      const pass2 = await renderCompressedPass(img, 1280, 'image/jpeg', 0.72, file.name)
      if (pass2 && pass2.size <= MAX_SERVERLESS_BYTES) {
        resolve(pass2)
        return
      }

      resolve(pass1 || file)
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }

    img.src = objectUrl
  })
}

/**
 * Sube un archivo local mediante /api/upload y devuelve la URL pública `https://...` resultante.
 */
export async function uploadImageFileToCloud(rawFile) {
  const check = validateImageFile(rawFile)
  if (!check.valid) {
    throw new Error(check.error)
  }

  const file = await optimizeImageIfNeeded(rawFile)

  if (file.size > MAX_SERVERLESS_BYTES) {
    throw new Error('El archivo es demasiado pesado para subirse (máx. 4.3 MB comprimido).')
  }

  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'image/jpeg',
      'X-Filename': encodeURIComponent(file.name || 'imagen.jpg'),
    },
    body: file,
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok || !payload?.url || !/^https?:\/\//i.test(payload.url)) {
    throw new Error(
      payload?.error || 'No se pudo subir la imagen al servidor multimedia.',
    )
  }

  return payload.url.trim()
}

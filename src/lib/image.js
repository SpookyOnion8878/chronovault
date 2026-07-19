/**
 * image.js — Read & downscale an image file into a compressed data URL.
 * Keeps capsule storage small (localStorage has a ~5MB budget) and lets the
 * photo be encrypted alongside the message.
 */

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5MB source limit
const MAX_DIMENSION = 1280 // longest edge after downscale
const JPEG_QUALITY = 0.82

/** Read a File into a data URL string. */
export function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the image file.'))
    reader.readAsDataURL(file)
  })
}

/** Load a data URL into an HTMLImageElement. */
function loadImage(dataURL) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not decode the image.'))
    img.src = dataURL
  })
}

/**
 * Take an image File, downscale it to at most MAX_DIMENSION on the longest edge,
 * and return a compressed JPEG data URL. Falls back to the raw data URL if the
 * canvas pipeline is unavailable (e.g. during tests without a DOM).
 */
export async function processImageFile(file) {
  if (!file) throw new Error('No file provided.')
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (PNG, JPG, WebP, GIF).')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image is too large. Please choose one under 5MB.')
  }

  const dataURL = await fileToDataURL(file)

  // In non-DOM environments just return the raw data URL.
  if (typeof document === 'undefined' || !document.createElement) {
    return dataURL
  }

  try {
    const img = await loadImage(dataURL)
    let { width, height } = img
    if (width > height && width > MAX_DIMENSION) {
      height = Math.round((height * MAX_DIMENSION) / width)
      width = MAX_DIMENSION
    } else if (height >= width && height > MAX_DIMENSION) {
      width = Math.round((width * MAX_DIMENSION) / height)
      height = MAX_DIMENSION
    }
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', JPEG_QUALITY)
  } catch {
    // If anything fails, keep the original data URL rather than losing the photo.
    return dataURL
  }
}

/** Rough byte size of a data URL (base64 payload). */
export function dataURLBytes(dataURL) {
  if (!dataURL) return 0
  const comma = dataURL.indexOf(',')
  const b64 = comma >= 0 ? dataURL.slice(comma + 1) : dataURL
  return Math.floor((b64.length * 3) / 4)
}

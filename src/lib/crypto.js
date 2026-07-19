/**
 * crypto.js — Passphrase-based encryption for capsule contents.
 *
 * Uses the Web Crypto API (SubtleCrypto) with:
 *   - PBKDF2 (SHA-256, 150k iterations) to derive an AES key from a passphrase
 *   - AES-GCM 256-bit for authenticated encryption
 *
 * Everything is serialized to base64 so it can live safely in localStorage.
 *
 * NOTE: This is client-side encryption meant for a personal, offline-first
 * time-capsule app. If you lose the passphrase, the capsule is unrecoverable
 * by design — that is the whole point of a sealed vault.
 */

const enc = new TextEncoder()
const dec = new TextDecoder()

const PBKDF2_ITERATIONS = 150_000

/** Convert an ArrayBuffer / typed array to a base64 string. */
export function bufToBase64(buf) {
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

/** Convert a base64 string back to a Uint8Array. */
export function base64ToBuf(b64) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

/** Derive an AES-GCM key from a passphrase + salt using PBKDF2. */
async function deriveKey(passphrase, salt) {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

/**
 * Encrypt a plaintext string with a passphrase.
 * Returns an object { salt, iv, ciphertext } — all base64 strings.
 */
export async function encryptText(plaintext, passphrase) {
  if (!passphrase) throw new Error('A passphrase is required to seal a capsule.')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(passphrase, salt)
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plaintext),
  )
  return {
    salt: bufToBase64(salt),
    iv: bufToBase64(iv),
    ciphertext: bufToBase64(cipher),
  }
}

/**
 * Decrypt a { salt, iv, ciphertext } payload with a passphrase.
 * Throws if the passphrase is wrong (AES-GCM auth tag fails).
 */
export async function decryptText(payload, passphrase) {
  if (!payload) throw new Error('Nothing to decrypt.')
  const salt = base64ToBuf(payload.salt)
  const iv = base64ToBuf(payload.iv)
  const cipher = base64ToBuf(payload.ciphertext)
  const key = await deriveKey(passphrase, salt)
  try {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipher,
    )
    return dec.decode(plain)
  } catch {
    throw new Error('Wrong passphrase — the vault would not open.')
  }
}

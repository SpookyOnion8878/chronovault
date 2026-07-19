import { describe, it, expect } from 'vitest'
import { encryptText, decryptText, bufToBase64, base64ToBuf } from '../crypto.js'

describe('crypto', () => {
  it('base64 round-trips bytes', () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 255])
    const b64 = bufToBase64(bytes)
    const back = base64ToBuf(b64)
    expect(Array.from(back)).toEqual([0, 1, 2, 250, 255])
  })

  it('encrypts then decrypts with the correct passphrase', async () => {
    const secret = 'Dear future me, remember to rest. 🌙'
    const sealed = await encryptText(secret, 'hunter2')
    expect(sealed).toHaveProperty('salt')
    expect(sealed).toHaveProperty('iv')
    expect(sealed).toHaveProperty('ciphertext')
    expect(sealed.ciphertext).not.toContain('Dear future me')

    const opened = await decryptText(sealed, 'hunter2')
    expect(opened).toBe(secret)
  })

  it('fails to decrypt with a wrong passphrase', async () => {
    const sealed = await encryptText('top secret', 'correct')
    await expect(decryptText(sealed, 'wrong')).rejects.toThrow(/passphrase/i)
  })

  it('requires a passphrase to encrypt', async () => {
    await expect(encryptText('x', '')).rejects.toThrow(/passphrase/i)
  })
})

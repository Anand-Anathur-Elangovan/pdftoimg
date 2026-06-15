type PdfEncryptionEndpoint = '/api/pdf/protect' | '/api/pdf/unlock'

async function postPdfEncryption(
  endpoint: PdfEncryptionEndpoint,
  file: File,
  password: string,
  ownerPassword?: string,
): Promise<Blob> {
  const form = new FormData()
  form.append('file', file)
  form.append('password', password)
  if (ownerPassword) form.append('ownerPassword', ownerPassword)

  const res = await fetch(endpoint, { method: 'POST', body: form })
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(data?.error || `Request failed (${res.status})`)
  }
  return res.blob()
}

export function protectPdfOnServer(
  file: File,
  password: string,
  ownerPassword?: string,
): Promise<Blob> {
  return postPdfEncryption('/api/pdf/protect', file, password, ownerPassword)
}

export function unlockPdfOnServer(file: File, password: string): Promise<Blob> {
  return postPdfEncryption('/api/pdf/unlock', file, password)
}

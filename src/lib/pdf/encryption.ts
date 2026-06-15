import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { readFile, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { decryptPDF, encryptPDF } from 'cryptpdf'

export const PDF_MAX_BYTES = 50 * 1024 * 1024

function qpdfBin(): string {
  return process.env.QPDF_PATH || 'qpdf'
}

async function qpdfAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    const proc = spawn(qpdfBin(), ['--version'])
    proc.on('error', () => resolve(false))
    proc.on('close', (code) => resolve(code === 0))
  })
}

async function withTempFiles<T>(
  input: Buffer,
  fn: (inputPath: string, outputPath: string) => Promise<T>,
): Promise<T> {
  const id = randomBytes(8).toString('hex')
  const inputPath = join(tmpdir(), 'pdftoimg-' + id + '-in.pdf')
  const outputPath = join(tmpdir(), 'pdftoimg-' + id + '-out.pdf')
  await writeFile(inputPath, input)
  try {
    return await fn(inputPath, outputPath)
  } finally {
    await unlink(inputPath).catch(() => {})
    await unlink(outputPath).catch(() => {})
  }
}

function runQpdf(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(qpdfBin(), args)
    let stderr = ''
    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString()
    })
    proc.on('error', (err) => reject(err))
    proc.on('close', (code) => {
      if (code === 0) resolve()
      else reject(new Error(stderr.trim() || 'qpdf command failed'))
    })
  })
}

async function qpdfEncrypt(
  input: Buffer,
  userPassword: string,
  ownerPassword: string,
): Promise<Buffer> {
  return withTempFiles(input, async (inputPath, outputPath) => {
    await runQpdf([
      '--encrypt',
      userPassword,
      ownerPassword,
      '256',
      '--use-aes=y',
      '--',
      inputPath,
      outputPath,
    ])
    return readFile(outputPath)
  })
}

async function qpdfDecrypt(input: Buffer, password: string): Promise<Buffer> {
  return withTempFiles(input, async (inputPath, outputPath) => {
    await runQpdf(['--decrypt', '--password=' + password, inputPath, outputPath])
    return readFile(outputPath)
  })
}

function assertSize(pdfBytes: Buffer): void {
  if (pdfBytes.length > PDF_MAX_BYTES) {
    throw new Error('File exceeds 50 MB limit')
  }
}

function normalizeDecryptError(err: unknown): Error {
  const message = err instanceof Error ? err.message : String(err)
  if (/password|invalid|denied|incorrect/i.test(message)) {
    return new Error('Incorrect password or unsupported encryption')
  }
  return err instanceof Error ? err : new Error(message)
}

/** AES-256 encrypt (qpdf when installed, otherwise cryptpdf Rev 5). */
export async function encryptPdfBuffer(
  pdfBytes: Buffer,
  userPassword: string,
  ownerPassword?: string,
): Promise<Buffer> {
  assertSize(pdfBytes)
  if (!userPassword.trim()) throw new Error('Password required')

  const owner = ownerPassword?.trim() || userPassword

  if (await qpdfAvailable()) {
    try {
      return await qpdfEncrypt(pdfBytes, userPassword, owner)
    } catch {
      // Fall back to pure-Node encryption on Vercel or when qpdf fails.
    }
  }

  const encrypted = await encryptPDF(
    new Uint8Array(pdfBytes),
    userPassword,
    owner,
  )
  return Buffer.from(encrypted)
}

/** Decrypt: cryptpdf Rev 5 first, then qpdf for third-party PDFs. */
export async function decryptPdfBuffer(pdfBytes: Buffer, password: string): Promise<Buffer> {
  assertSize(pdfBytes)
  if (!password.trim()) throw new Error('Password required')

  try {
    const decrypted = await decryptPDF(new Uint8Array(pdfBytes), password)
    return Buffer.from(decrypted)
  } catch {
    // Not Rev 5 / not our cryptpdf output — try qpdf.
  }

  if (!(await qpdfAvailable())) {
    throw new Error(
      'Could not decrypt this PDF. Install qpdf locally or set QPDF_PATH for third-party encrypted files.',
    )
  }

  try {
    return await qpdfDecrypt(pdfBytes, password)
  } catch (err) {
    throw normalizeDecryptError(err)
  }
}

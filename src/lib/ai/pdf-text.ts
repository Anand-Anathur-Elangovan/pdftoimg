import { PDFParse } from 'pdf-parse'

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer })
  try {
    const result = await parser.getText()
    return result.text
  } finally {
    await parser.destroy()
  }
}

export async function extractPdfTexts(files: File[]): Promise<string[]> {
  const texts: string[] = []
  for (const file of files) {
    const buf = Buffer.from(await file.arrayBuffer())
    texts.push(await extractPdfText(buf))
  }
  return texts
}

export function chunkText(text: string, maxChars = 8000): string {
  return text.slice(0, maxChars)
}

export function detectPii(text: string): { type: string; value: string }[] {
  const patterns: { type: string; regex: RegExp }[] = [
    { type: 'email', regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
    { type: 'phone', regex: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g },
    { type: 'ssn', regex: /\b\d{3}-\d{2}-\d{4}\b/g },
  ]
  const found: { type: string; value: string }[] = []
  for (const { type, regex } of patterns) {
    const matches = text.match(regex)
    if (matches) matches.forEach((m) => found.push({ type, value: m }))
  }
  return found
}

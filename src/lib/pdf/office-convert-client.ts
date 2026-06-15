type OfficeConvertEndpoint = '/api/pdf/to-word' | '/api/pdf/to-excel' | '/api/pdf/to-pptx'

export async function convertPdfToOffice(
  endpoint: OfficeConvertEndpoint,
  file: File,
): Promise<Blob> {
  const form = new FormData()
  form.append('file', file)

  const res = await fetch(endpoint, { method: 'POST', body: form })
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(data?.error || 'Request failed (' + res.status + ')')
  }
  return res.blob()
}

export function pdfToWordOnServer(file: File): Promise<Blob> {
  return convertPdfToOffice('/api/pdf/to-word', file)
}

export function pdfToExcelOnServer(file: File): Promise<Blob> {
  return convertPdfToOffice('/api/pdf/to-excel', file)
}

export function pdfToPptxOnServer(file: File): Promise<Blob> {
  return convertPdfToOffice('/api/pdf/to-pptx', file)
}

// Minimal client-side CSV builder + download trigger — no library needed
// for a simple flat sheet. Values are quoted and internal quotes escaped
// per RFC 4180 so names/notes with commas don't break columns in Excel.
export function toCSV(columns: string[], rows: (string | number)[][]): string {
  const escape = (v: string | number) => {
    const s = String(v ?? '')
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [columns.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))]
  return lines.join('\n')
}

export function downloadCSV(filename: string, csv: string) {
  // Leading BOM so Excel opens UTF-8 CSVs without mangling accented names.
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

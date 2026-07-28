'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Employee, DTREntry, Station } from '@/types/database'
import { toCSV, downloadCSV } from '@/lib/csv-export'
import { fetchOpsOuttakeRange, matchOpsAttendance, OPS_STATION_CODE } from '@/lib/ops-outtake'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function datesBetween(start: string, end: string): string[] {
  const dates: string[] = []
  const cur = new Date(start + 'T00:00:00')
  const endDate = new Date(end + 'T00:00:00')
  while (cur <= endDate) {
    const y = cur.getFullYear()
    const m = String(cur.getMonth() + 1).padStart(2, '0')
    const d = String(cur.getDate()).padStart(2, '0')
    dates.push(`${y}-${m}-${d}`)
    cur.setDate(cur.getDate() + 1)
  }
  return dates
}

export default function DTRExportButton({
  employees,
  stations,
  entries,
  cutoffStart,
  cutoffEnd,
  orgName,
}: {
  employees: Pick<Employee, 'id' | 'full_name' | 'station_id'>[]
  stations: Pick<Station, 'id' | 'name'>[]
  entries: DTREntry[]
  cutoffStart: string
  cutoffEnd: string
  orgName?: string
}) {
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      const dates = datesBetween(cutoffStart, cutoffEnd)
      const stationName = new Map(stations.map(s => [s.id, s.name]))
      const entryByEmployeeDate = new Map(entries.map(e => [`${e.employee_id}|${e.work_date}`, e]))

      // One Ops Outtake fetch per station (not per employee/day) — read-only
      // reference, same source DTR's live suggestion chip uses. Stations
      // without a known fuel-ops code (e.g. Admin Office) are skipped.
      const outtakeByStation = new Map<string, Record<string, import('@/lib/ops-outtake').OpsAttendanceEntry[]>>()
      for (const s of stations) {
        const code = OPS_STATION_CODE[s.name]
        if (!code) continue
        outtakeByStation.set(s.id, await fetchOpsOuttakeRange(code, cutoffStart, cutoffEnd))
      }

      const columns = [
        'Employee', 'Station', 'Date', 'Day', 'Time In', 'Time Out',
        'Reg Hrs', 'OT Hrs', 'NSD Hrs', 'Late (min)',
        'Ops Time In', 'Ops Time Out',
      ]

      const rows = employees.flatMap(emp => {
        const sName = stationName.get(emp.station_id ?? '') ?? ''
        const byDate = outtakeByStation.get(emp.station_id ?? '')
        return dates.map(date => {
          const entry = entryByEmployeeDate.get(`${emp.id}|${date}`)
          const d = new Date(date + 'T00:00:00')
          const opsEntries = byDate?.[date] ?? []
          const opsMatch = matchOpsAttendance(emp.full_name, opsEntries)
          return [
            emp.full_name,
            sName,
            date,
            DAYS[d.getDay()],
            entry?.time_in ?? '',
            entry?.time_out ?? '',
            entry?.regular_hours ?? '',
            entry?.overtime_hours ?? '',
            entry?.night_shift_hours ?? '',
            entry?.late_minutes ?? '',
            opsMatch?.time_in ?? '',
            opsMatch?.time_out ?? '',
          ]
        })
      })

      const csv = toCSV(columns, rows)
      const org = (orgName ?? 'StaffVerified').replace(/\s+/g, '')
      downloadCSV(`DTR_${org}_${cutoffStart}_to_${cutoffEnd}.csv`, csv)
    } finally {
      setExporting(false)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-lg transition-colors disabled:opacity-50"
      title="Download this cutoff's attendance for every employee as a spreadsheet, including any matched Ops Outtake reference times"
    >
      {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
      {exporting ? 'Exporting…' : 'Export CSV'}
    </button>
  )
}

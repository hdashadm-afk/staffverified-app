import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import DTRView from '@/components/dtr/DTRView'
import DailyAttendance from '@/components/dtr/DailyAttendance'
import DTRExportButton from '@/components/dtr/DTRExportButton'
import { currentCutoff, payday } from '@/lib/cutoff'
import { canAccess, landingFor } from '@/lib/access'
import { effectiveRole } from '@/lib/view-as'

export default async function DTRPage() {
  const supabase = await createClient()
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id, role, id, station_id, is_qa_tester')
    .eq('id', user!.id)
    .single()

  const role = await effectiveRole(profile?.role, profile?.is_qa_tester)
  if (!canAccess('/dtr', role)) redirect(landingFor(role))

  const { data: employees } = await supabase
    .from('employees')
    .select('id, full_name, daily_rate, has_sil, station_id, regular_hours_per_day')
    .eq('org_id', profile!.org_id)
    .eq('is_active', true)
    .order('full_name')

  const { data: stations } = await supabase
    .from('stations')
    .select('id, name')
    .eq('org_id', profile!.org_id)

  // Weekly cutoff: Thursday -> Wednesday, payday Friday
  const { start: cutoffStart, end: cutoffEnd } = currentCutoff()
  const cutoffPayday = payday(cutoffEnd)

  const { data: dtrEntries } = await supabase
    .from('dtr_entries')
    .select('*')
    .eq('org_id', profile!.org_id)
    .gte('work_date', cutoffStart)
    .lte('work_date', cutoffEnd)

  const { data: schedules } = await supabase
    .from('schedules')
    .select('employee_id, work_date, shift_start, shift_end')
    .eq('org_id', profile!.org_id)
    .gte('work_date', cutoffStart)
    .lte('work_date', cutoffEnd)

  const { data: org } = await supabase
    .from('organizations')
    .select('name, ot_multiplier, nsd_rate, holiday_regular_multiplier, holiday_special_multiplier, ops_integration_enabled, ops_integration_enabled_by, ops_integration_enabled_at')
    .eq('id', profile!.org_id)
    .single()

  let opsIntegrationEnabledByName: string | null = null
  if (org?.ops_integration_enabled_by) {
    const { data: enabler } = await supabase
      .from('user_profiles')
      .select('full_name')
      .eq('id', org.ops_integration_enabled_by)
      .maybeSingle()
    opsIntegrationEnabledByName = enabler?.full_name ?? null
  }

  // Station-scoped attendance marking (mark who worked, floating pool) — TL only.
  const isStationScoped = role === 'tl'
  const tlStation = (stations ?? []).find(s => s.id === profile!.station_id)

  return (
    <div>
      <div className="mb-6 flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {isStationScoped ? 'Daily Attendance' : 'Daily Time Record'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isStationScoped
              ? `Mark who worked at ${tlStation?.name ?? 'your station'} today — attendants float, so add whoever showed up`
              : 'Enter attendance for the current cutoff period'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Cutoff (Thu–Wed): <span className="font-medium text-gray-600">{cutoffStart} → {cutoffEnd}</span>
            {' · '}Payday (Fri): <span className="font-medium text-gray-600">{cutoffPayday}</span>
          </p>
        </div>
        {!isStationScoped && (
          <DTRExportButton
            employees={employees ?? []}
            stations={stations ?? []}
            entries={dtrEntries ?? []}
            cutoffStart={cutoffStart}
            cutoffEnd={cutoffEnd}
            orgName={org?.name}
          />
        )}
      </div>

      {isStationScoped ? (
        <DailyAttendance
          employees={employees ?? []}
          entries={dtrEntries ?? []}
          schedules={schedules ?? []}
          orgId={profile!.org_id}
          userId={profile!.id}
          stationId={profile!.station_id}
          stationName={tlStation?.name ?? null}
        />
      ) : (
        <DTRView
          employees={employees ?? []}
          stations={stations ?? []}
          orgRates={org ?? undefined}
          orgId={profile!.org_id}
          userId={profile!.id}
          role={role}
          opsIntegrationEnabled={org?.ops_integration_enabled ?? false}
          opsIntegrationEnabledBy={opsIntegrationEnabledByName}
          opsIntegrationEnabledAt={org?.ops_integration_enabled_at ?? null}
        />
      )}
    </div>
  )
}

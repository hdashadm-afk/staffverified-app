import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { canAccess, landingFor } from '@/lib/access'
import { effectiveRole } from '@/lib/view-as'
import { redirect } from 'next/navigation'
import HoursBudgetDashboard from '@/components/hours/HoursBudgetDashboard'
import { cutoffStart as weekStart, cutoffEnd as weekEnd } from '@/lib/cutoff'

export default async function HoursPage() {
  const supabase = await createClient()
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id, role, is_qa_tester')
    .eq('id', user!.id)
    .single()

  const role = await effectiveRole(profile?.role, profile?.is_qa_tester)
  if (!canAccess('/hours', role)) redirect(landingFor(role))

  const { data: stations } = await supabase
    .from('stations')
    .select('id, name, weekly_hours_budget, budget_warning_pct')
    .eq('org_id', profile!.org_id)
    .order('name')

  // Current week
  const ws = weekStart(new Date())
  const we = weekEnd(ws)

  // DTR entries for this week across all stations
  const { data: dtrEntries } = await supabase
    .from('dtr_entries')
    .select('station_id, regular_hours, overtime_hours')
    .eq('org_id', profile!.org_id)
    .gte('work_date', ws)
    .lte('work_date', we)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Hours Budget</h1>
        <p className="text-sm text-gray-500 mt-0.5">Weekly labor hours — budget vs. actual per station</p>
      </div>
      <HoursBudgetDashboard
        stations={(stations ?? []) as any}
        dtrEntries={dtrEntries ?? []}
        weekStart={ws}
        weekEnd={we}
        isOwner={role === 'owner' || role === 'ceo'}
        orgId={profile!.org_id}
      />
    </div>
  )
}

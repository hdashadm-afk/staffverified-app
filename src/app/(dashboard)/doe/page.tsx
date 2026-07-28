import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { canAccess, landingFor } from '@/lib/access'
import { effectiveRole } from '@/lib/view-as'
import { redirect } from 'next/navigation'
import DOEPumpPriceForm from '@/components/doe/DOEPumpPriceForm'

export default async function DOEPage() {
  const supabase = await createClient()
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id, role, is_qa_tester')
    .eq('id', user!.id)
    .single()

  const role = await effectiveRole(profile?.role, profile?.is_qa_tester)
  if (!canAccess('/doe', role)) redirect(landingFor(role))

  const { data: stations } = await supabase
    .from('stations')
    .select('id, name')
    .eq('org_id', profile!.org_id)

  const { data: org } = await supabase
    .from('organizations')
    .select('name')
    .eq('id', profile!.org_id)
    .single()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">DOE Pump Price Report</h1>
        <p className="text-sm text-gray-500 mt-0.5">Weekly Tuesday submission — product × station price grid</p>
      </div>
      <DOEPumpPriceForm
        stations={stations ?? []}
        orgName={org?.name ?? ''}
        orgId={profile!.org_id}
      />
    </div>
  )
}

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { canAccess, landingFor } from '@/lib/access'
import { effectiveRole } from '@/lib/view-as'
import { redirect } from 'next/navigation'
import FeedbackList from '@/components/feedback/FeedbackList'
import { FeedbackReport } from '@/types/database'

export default async function FeedbackPage() {
  const supabase = await createClient()
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id, role, is_qa_tester')
    .eq('id', user.id)
    .single()

  const role = await effectiveRole(profile?.role, profile?.is_qa_tester)
  if (!canAccess('/feedback', role)) redirect(landingFor(role))

  const { data: reports } = await supabase
    .from('feedback_reports')
    .select('*')
    .eq('org_id', profile!.org_id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Feedback &amp; Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Issues and suggestions submitted by your team from inside the app.
        </p>
      </div>

      <FeedbackList reports={(reports ?? []) as FeedbackReport[]} />
    </div>
  )
}

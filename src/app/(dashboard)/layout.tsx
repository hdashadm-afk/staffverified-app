import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import FeedbackWidget from '@/components/FeedbackWidget'
import { effectiveRole } from '@/lib/view-as'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('id, org_id, full_name, email, role, is_qa_tester')
    .eq('id', user.id)
    .single()

  // Fetched separately from profile, not as an embedded `organizations(name)`
  // join — this codebase's custom fetch-injected Supabase client (see
  // lib/supabase/server.ts) has proven unreliable with embedded resources
  // specifically; every other query in the app uses a flat select for the
  // same reason. A failed embed here silently nulled out the whole profile
  // object (blanking the Sidebar's nav and user info) while sibling flat
  // queries on the same page kept working.
  const { data: org } = profile
    ? await supabase.from('organizations').select('name').eq('id', profile.org_id).maybeSingle()
    : { data: null }

  const role = await effectiveRole(profile?.role, profile?.is_qa_tester)

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      <Sidebar
        profile={profile && { ...profile, role, organizations: org }}
        isQaTester={!!profile?.is_qa_tester}
        realRole={profile?.role ?? null}
        viewingAs={role !== profile?.role ? role : null}
      />
      <main className="flex-1 p-4 md:p-6 overflow-auto min-w-0">
        {children}
      </main>
      {profile && (
        <FeedbackWidget
          userId={profile.id}
          userName={profile.full_name}
          userEmail={profile.email}
          orgId={profile.org_id}
        />
      )}
    </div>
  )
}

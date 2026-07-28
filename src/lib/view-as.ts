import { cookies } from 'next/headers'

// QA testers (user_profiles.is_qa_tester = true) can temporarily view
// StaffVerified as a different role, to check every role's screens/nav
// without a separate login per role. Purely a UI/routing overlay set
// via the sv-view-as-role cookie (see /api/view-as) — the account's
// real `role` in the DB never changes, and Supabase RLS always enforces
// the real role, so this can't grant data access the account wouldn't
// already have.
export const VIEW_AS_COOKIE = 'sv-view-as-role'

export async function effectiveRole(
  realRole: string | null | undefined,
  isQaTester: boolean | null | undefined
): Promise<string | null | undefined> {
  if (!isQaTester) return realRole
  const cookieStore = await cookies()
  const viewAs = cookieStore.get(VIEW_AS_COOKIE)?.value
  return viewAs || realRole
}

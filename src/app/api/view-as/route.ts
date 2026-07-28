import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { VIEW_AS_COOKIE } from '@/lib/view-as'

// Only an account flagged is_qa_tester can set this — verified against
// the DB on every call, never trusted from the request body, since this
// cookie changes what nav/routes render.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_qa_tester')
    .eq('id', user.id)
    .single()

  if (!profile?.is_qa_tester) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }

  const { role } = await req.json().catch(() => ({ role: null }))
  const res = NextResponse.json({ ok: true })

  if (!role || role === '__real__') {
    res.cookies.delete(VIEW_AS_COOKIE)
  } else {
    res.cookies.set(VIEW_AS_COOKIE, role, { httpOnly: true, sameSite: 'lax', path: '/' })
  }
  return res
}

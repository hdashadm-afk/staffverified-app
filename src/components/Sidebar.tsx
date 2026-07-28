'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { canAccess, roleLabel, Role } from '@/lib/access'
import Logo from '@/components/Logo'
import {
  Users,
  Building2,
  CalendarDays,
  Banknote,
  FileCheck,
  FileWarning,
  Fuel,
  RefreshCw,
  Clock,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ShieldAlert,
  CalendarClock,
  Menu,
  X,
} from 'lucide-react'

const NAV_META = [
  { href: '/dashboard',     label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/hours',         label: 'Hours Budget', icon: Clock },
  { href: '/permits',       label: 'Compliance',   icon: FileCheck },
  { href: '/dtr',           label: 'DTR',          icon: CalendarDays },
  { href: '/schedule',   label: 'Schedule',     icon: CalendarClock },
  { href: '/employees',  label: 'Employees',    icon: Users },
  { href: '/payroll',    label: 'Payroll',      icon: Banknote },
  { href: '/remittance', label: 'Remittance',   icon: RefreshCw },
  { href: '/nte',           label: 'NTE',                icon: FileWarning },
  { href: '/disciplinary',  label: 'Disciplinary',       icon: ShieldAlert },
  { href: '/doe',           label: 'DOE Report',         icon: Fuel },
  { href: '/feedback',      label: 'Feedback',           icon: MessageSquare },
]

// Every role a QA tester can "view as" — UI/routing overlay only, never
// changes the account's real role or what Supabase RLS allows it to do.
const ALL_ROLES: Role[] = ['ceo', 'cfo', 'ops_officer', 'owner', 'assistant', 'tl', 'station_ops', 'ops_officer_delivery']

export default function Sidebar({
  profile,
  isQaTester = false,
  realRole = null,
  viewingAs = null,
}: {
  profile: any
  isQaTester?: boolean
  realRole?: string | null
  viewingAs?: string | null
}) {
  const role: string = profile?.role ?? ''
  const NAV = NAV_META.filter(item => canAccess(item.href, role))
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [switching, setSwitching] = useState(false)

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  async function handleViewAsChange(next: string) {
    setSwitching(true)
    await fetch('/api/view-as', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: next === '__real__' ? null : next }),
    })
    setSwitching(false)
    router.refresh()
  }

  const navContent = (
    <>
      {/* Brand — StaffVerified (platform) + client org */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <Logo size={34} />
          <div className="leading-tight">
            <div className="text-[10px] font-medium text-gray-400 tracking-wide">Dipstify</div>
            <div className="font-bold text-gray-900 text-[15px] tracking-tight -mt-0.5">
              Staff<span className="text-brand-blue-600">Verified</span>
            </div>
          </div>
        </div>
        {profile?.organizations?.name && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-brand-blue-50 border border-brand-blue-100 px-2.5 py-1.5">
            <Building2 className="w-4 h-4 text-brand-blue-600 flex-shrink-0" />
            <span className="text-xs font-semibold text-brand-blue-700 truncate">{profile.organizations.name}</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-blue-50 text-brand-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User + Sign out */}
      <div className="px-3 py-4 border-t border-gray-100">
        {profile && (
          <div className="px-3 mb-2">
            <div className="text-xs font-medium text-gray-700 truncate">{profile.full_name}</div>
            <div className="text-xs text-gray-400 truncate">{roleLabel(profile.role)}</div>
          </div>
        )}
        {isQaTester && (
          <div className="px-3 mb-3">
            <label className="block text-[10px] font-medium text-amber-700 uppercase tracking-wide mb-1">
              QA — Viewing as
            </label>
            <select
              value={viewingAs ?? '__real__'}
              onChange={e => handleViewAsChange(e.target.value)}
              disabled={switching}
              className="w-full border border-amber-200 bg-amber-50 rounded-lg px-2 py-1.5 text-xs text-amber-900 focus:outline-none focus:ring-1 focus:ring-amber-400 disabled:opacity-50"
            >
              <option value="__real__">My real role ({roleLabel(realRole)})</option>
              {ALL_ROLES.map(r => (
                <option key={r} value={r}>{roleLabel(r)}</option>
              ))}
            </select>
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile top bar — visible below md, replaces the always-on desktop sidebar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <Logo size={28} />
          <div className="font-bold text-gray-900 text-sm tracking-tight">
            Staff<span className="text-brand-blue-600">Verified</span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="p-2 -mr-2 text-gray-600 hover:bg-gray-50 rounded-lg"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile drawer + backdrop */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white flex flex-col h-full shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute top-3 right-3 p-2 text-gray-400 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop sidebar — hidden below md */}
      <aside className="hidden md:flex w-56 bg-white border-r border-gray-100 flex-col min-h-screen">
        {navContent}
      </aside>
    </>
  )
}

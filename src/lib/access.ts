// Single source of truth for per-role module access.
// Used by the Sidebar (nav visibility) and each page (server-side guard).

// 'station_ops' (Cashier/GA) and 'ops_officer_delivery' (Delivery
// Supervisor) are real role values already in production (live accounts
// predate any StaffVerified code recognizing them). They have no
// StaffVerified module of their own — deliveries/transfers/shift logs
// are fuel-ops (OpsVerified)'s domain, not HR/Payroll's. See
// landingFor() below: they land on /pending-access, not a dead route.
export type Role = 'ceo' | 'cfo' | 'ops_officer' | 'owner' | 'assistant' | 'tl' | 'station_ops' | 'ops_officer_delivery'

export function roleLabel(role: string | null | undefined): string {
  if (role === 'station_ops') return 'Cashier'
  if (role === 'tl') return 'Team Lead'
  if (role === 'ops_officer') return 'Ops Officer'
  if (role === 'ops_officer_delivery') return 'Delivery Supervisor'
  return role ? role.replace(/_/g, ' ') : ''
}

export const MODULE_ACCESS: Record<string, Role[]> = {
  '/dashboard':  ['ceo', 'cfo', 'ops_officer', 'owner', 'assistant'],
  '/hours':      ['ceo', 'cfo', 'ops_officer', 'owner', 'assistant'],
  '/permits':    ['ceo', 'ops_officer', 'owner', 'assistant'],
  '/dtr':        ['ceo', 'ops_officer', 'owner', 'assistant', 'tl'],
  '/schedule':   ['ceo', 'ops_officer', 'owner', 'assistant'],
  '/employees':  ['ceo', 'ops_officer', 'owner', 'assistant'],
  '/payroll':    ['ceo', 'cfo', 'ops_officer', 'owner', 'assistant'],
  '/remittance': ['ceo', 'cfo', 'owner'],
  '/nte':           ['ceo', 'ops_officer', 'owner', 'assistant'],
  '/doe':           ['ceo', 'ops_officer', 'owner', 'assistant'],
  '/disciplinary':  ['ceo', 'ops_officer', 'owner', 'assistant'],
  '/feedback':      ['owner', 'ceo'],
}

export function canAccess(path: string, role: string | null | undefined): boolean {
  if (!role) return false
  const allowed = MODULE_ACCESS[path]
  return allowed ? allowed.includes(role as Role) : false
}

// Where a role lands after login / when hitting a page they can't access.
export function landingFor(role: string | null | undefined): string {
  if (role === 'tl') return '/dtr'
  if (role === 'station_ops') return '/pending-access'
  if (role === 'ops_officer_delivery') return '/pending-access'
  if (role === 'cfo') return '/dashboard'
  return '/dashboard'
}

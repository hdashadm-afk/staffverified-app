<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# ⛔ Founder approval required — merges, deploys, DB/production changes

Confirmed by the founder 2026-07-28, and this **overrides every other
standing instruction in this file that implies autonomous action** —
including "Branch Triage Standard" bucket 3 ("need now and safe → merge
immediately") and any Founder's Lens/session-start behavior that reads as
license to act without asking first.

**No session may, without the founder explicitly approving that specific
change in that specific conversation:**
- Merge a pull request, or push a commit directly to `main`.
- Deploy, or trigger a deploy, to production.
- Apply a migration or otherwise write to the production Supabase
  project, or change RLS/access-control policy.
- Add scope outside this repo's Phase 2 (HR & Payroll) remit — e.g.
  Ops/StationVerified features like deliveries, shift logs, dipstick
  readings, cash pickups. Phase 2 has no build dependency on Phase 3;
  building Phase 3 work into this repo is out of scope regardless of how
  "safe" it looks.
- Rebrand, restyle, or otherwise change product identity (name, palette,
  logo) without being asked for that specifically.

Branches and PRs can still be prepared freely — write the code, open the
PR, report what it does and why. Stop there. "Safe" or "low-risk" is not
a substitute for approval; this rule exists because prior sessions merged
real, working changes that the founder still didn't want live yet.

If a past session's notes elsewhere in this file (or in a sibling repo's
AGENTS.md/MASTER_DIRECTION.md) read as pre-authorizing a merge/deploy —
they don't. This rule is the standing override.

# Branding & design system

All UI, branding, and product design work in this repo follows the Dipstify
design system. `docs/design-system.md` in this repo is the up-to-date,
rewritten reference (PR #28, 2026-07-21) — use it directly as the source of
truth; it mirrors `katiwala-owner-os-`'s `docs/DIPSTIFY_BRAND_GUIDE.md`.

**2026-07-21 rebrand:** the app's actual live palette was blue (`--color-
brand-blue-*` in `src/app/globals.css`), not red as an earlier note here
claimed — that was inaccurate. Repointed the same CSS variables to
Dipstify's near-black/steel-gray ink scale (`#141414` family) and added
`--color-brand-yellow` (`#F5C400`) as the accent, so every component using
`bg-brand-blue-600` etc. re-skinned without touching 24 files individually.
Also swapped the logo (`Logo.tsx` now points at `/brand/dipstify-app-icon.
png`) and the "Katiwala AI App" text label on the login page and sidebar to
"Dipstify". Verified via Playwright screenshot of `/login` — clean,
readable, good contrast. Not touched: `docs/design-system.md` itself
(still says Katiwala, needs a full rewrite, not just a note) and any
authenticated screens (dashboard, payroll, etc.) — no test credentials
available this session to screenshot those; spot-check them once real
Dipstify styling is in front of you.

# Master direction

This repo is **Phase 2 (HR & Payroll)** of the Katiwala AI / KOS product,
per the locked master direction (Notion: "🧭 Master Direction — Target
Industry & Positioning", locked 2026-07-15; canonical doc now lives in the
`hdashadm-afk/Fuel-ops` repo, not here). Gas stations are the target
industry — StaffVerified is being built for a gas station's HR/payroll/
compliance needs first, connected into CEO's Space (Phase 1) as the
daily-decision layer above it. Phase 2 has no build dependency on Phase 3
(StationVerified/Ops) — don't block work here on that phase.

**Rebrand note (2026-07-21, superseded same day — see the "2026-07-21
rebrand" note above):** originally flagged the palette/logo as not yet
updated for Dipstify. That's now done (see above) — this note is kept
only so the "umbrella brand is Dipstify, confirmed in
`katiwala-owner-os-`'s `docs/DIPSTIFY_BRAND_GUIDE.md`/
`docs/KATIWALA_PRODUCT_FAMILY.md`" context isn't lost. `docs/design-
system.md` itself was rewritten the same day (PR #28) — no longer a gap.

**Read `katiwala-owner-os-`'s `docs/FOUNDER_PROFILE.md` at the start of
every session (2026-07-31 addition).** Single reference for who the
founder is (solo, no dev team, mobile-heavy, terse phrasing) and
consolidates every standing preference below plus working-style lessons
from direct feedback not captured anywhere else.

# Where the standing rules live (restructured 2026-12-05)

The rest of this file moved word for word into `.claude/rules/`. No file has a `paths:` line, so all of them load every session, the same as this file.

1. `.claude/rules/founder-communication.md` — Founder's Lens · Standard Instruction Form · Closing brief · Always itemize
2. `.claude/rules/workflow.md` — Branch Triage Standard
3. `.claude/rules/session-status.md` — Session status line: Working / Blocked / Waiting / Done, line 1 of every reply

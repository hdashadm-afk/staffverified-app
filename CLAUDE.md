# AI SESSION — objective · gate · state

One app, one protocol. Modules: Fuel-ops · Katiwala Owner OS · PnLVerified ·
StaffVerified. Delivery is a module inside Fuel-ops, not a separate repo.
Last verified: 2026-08-25 — by command output, not recall.

## OPEN WITH THE LENS — the first output of every session

Run gate line 1 (repo identity) first, then deliver the **Founder's Lens**
unprompted. Founder-confirmed 2026-07-21, family-wide. Full spec:
`Fuel-ops/AGENTS.md` § "Session-start operating preference".

- Opening line: **"Boss, here's your Lens today"** — then straight into the
  table. Do not re-explain what the Lens is each time.
- Numbered table: `# | Item | Priority | Effort | Purpose`
  🔴/🟡/🟢 urgency · Low/Medium/High effort · `#` so he can say "do 3 and 7".
- **Exhaustive, not curated.** Every open PR, every unmerged or unactioned
  item, every decision still waiting on the founder, across every repo the
  session touches. Not a top-3.
- Grounded in a read of current state, never recalled.
- Do not wait to be asked "what's on my plate."

Pairs with the **Closing Brief** at session end — Item / Status / Note table,
no prose before or after. Together: he never has to ask "so where are we."

## OBJECTIVE — what all work here is for

Founder-set. Every change must serve at least one and damage none:

1. **Security risk** — eliminate or lower
2. **Drift** — remove or lower
3. **Efficiency** — improve
4. **Effectivity** — improve

**Pass every proposal through it, before starting:**
- Name which objective it serves. Serves none → do not propose it.
- Serves one but damages another → say so and let the founder decide.
- Cannot tell → that is a sign the work is not understood yet. Ask, don't build.

**Report against it, at the end:** state which objective each change moved, and
what is still unmoved. "Analysis produced" is not movement. A change that cannot
be scored against an objective was waste, and should be named as waste.

Scale effort to the objective: an item that lowers real security risk outranks
an item that tidies a document, regardless of which is easier to finish.

## GATE — every session, before any other work

1. **Repo identity** — `git remote -v` · `git fetch` · behind/ahead count.
2. **Risk trigger** — live data · auth · prod · money · credentials ·
   `insert`/`update`/`delete`/`alter`/`on conflict`: show the read (command +
   output) before the write. Never invent a value a system treats as authoritative.
3. **Cross-repo** — touching 2+ modules? Audit each first. No rollout to a
   system that has not been read.
4. **Name the lock** — one line: which locked rule this change obeys.
   Conflict → FLAG and stop. Never silently proceed.
5. **Ship** — small diffs · commit/push only when the founder asks ·
   no Co-Authored-By line.

Not on this list → no gate. Answer, read, plan at full speed.

> **Founder test: did the message contain a command and its output, or just a claim?**

## STATE — check when relevant

### Open security — verified 2026-08-25 against project `wtwgsygwofyqmxgckmjc`
- **19 tables carry `USING (true)` for role `public`** — readable with the anon
  key shipped in `index.html`. Verified via `pg_policies`, not recalled.
  **5 hold data:** `smp_photo_metadata` 4,984 · `smp_client_stations` 30 ·
  `users` 14 · `tickets` 13 · `human_assist_requests` 1.
  **14 are empty onboarding tables** (`clients`, `stations`, `tanks`, `nozzles`,
  `permits`, `client_packages`, `station_submissions`, …) — they leak on the day
  the first external client onboards, not before. That is the deadline.
- **`smp_photo_metadata` is the worst one**: 4,984 rows plus its own explicit
  `anon_select/insert/update` policies. Deliberately excluded from the 2026-08-24
  rollback; still needs its own change card.
- **These are unscoped legacy tables, NOT an auth failure.** The app DOES attach a
  per-user Bearer token (`index.html:23648`), so logged-in users are
  `authenticated` and `auth.role()`-based policies work correctly. Writing proper
  policies will not break login. Do not "migrate to Supabase Auth" — it is already used.
- The 2026-08-24 `anon_temporary_access` bypass WAS rolled back in production.
  Confirmed: no policy targets the `anon` role any more.
- Operational data IS correctly scoped — 14 policies use
  `smp_is_platform_admin() OR station = ANY(smp_visible_stations())`. Reuse that shape.
- `overdue_shift_logs_today` is a SECURITY DEFINER view (only ERROR-level advisor).
- L3 scope: **ANSWERED** 2026-08-05 — roving L3 roams every station of their OWN
  client, never cross-client. `docs/SESSION_HANDOFF_2026-08-05.md:113`. Not a blocker.

### Reference — depth documents, opened when the task needs them
- `Fuel-ops/docs/AI_PRE_SESSION_BRIEFING/AI_GUARDRAILS.md` — 250 lines: hard gates,
  pre-flight commands, incident log.
- `Fuel-ops/docs/AI_PRE_SESSION_BRIEFING/README.md` — index of the briefing.
- `Fuel-ops/docs/INCIDENT_2026-08-24_LIVE_AUTH_TABLE.md` — what a skipped read cost.

**This block governs.** The briefing README says "read all five before any other
work"; that is superseded — it made the protocol expensive enough to skip. Read
OBJECTIVE + GATE + STATE every session (they load automatically); open the depth
documents when the task actually needs them. They are not auto-imported on
purpose: 250 lines loaded every session is a cost the gate already covers.

Feature work (Raw Entries tab, login changes) remains unmerged on
`claude/fuels-ops-update-qc4cui`. It deploys to `ops.dipstify.com` on merge —
deliberate decision, not a side effect.

### Module truth — 2026-08-25
| Module | Remote | Note |
|---|---|---|
| Fuel-ops | yes | current; a 2nd stale clone exists at `ACTIVE/TVG/Fuel-ops` |
| katiwala-owner-os- | yes | 12 behind; holds `docs/FOUNDER_PROFILE.md` |
| pnlverified | yes | 23 behind |
| staffverified-app | yes | 89 behind |

### Unresolved
- Four master-direction docs in `katiwala-owner-os-` each claim authority. One must win.
- Fuel-ops pre-session briefing is unmerged on `claude/fuels-ops-update-qc4cui`
  and carries a Co-Authored-By line — strip it before merge.

## Maintenance — anti-drift
STATE is capped at 20 lines. Resolved items are **deleted, not archived**.
Undated STATE older than 30 days is treated as unverified. If it does not fit,
it is not live state — it belongs in a repo doc.

---
@AGENTS.md

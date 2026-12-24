# Session status line — always visible (founder, 24 Dec 2026)

His words: *"Make it appear your working if u are, also say if your waiting at
not doi f anything"*, then *"Agree, make I to all claude agents repos"*.
Wording below is the reviewed version he sent back the same day, 2:00 PM PHT.

**RULE: Line 1 of every reply is one status line.** Any session-start status
table or end-of-session closing brief starts on line 2.

Allowed labels (pick one; if multiple states apply, use the highest-priority
label: Blocked > Waiting on you > Waiting on > Done, not live yet > Done):

- 🔄 **Working:** first message of a multi-step job, before the first tool
  call, and when the job changes. Says what is being done now. Skip for quick
  one-turn answers.
- 🛑 **Blocked:** stopped by a hard error or user "Stop". Says what failed or
  stopped, and what unblocks it.
- ⏸️ **Waiting on you:** stopped until the founder answers, approves, or acts.
  Names the one thing needed and the word or link that releases it.
- ⏸️ **Waiting on:** stopped for someone or something else (including CI, a
  deploy, or a background job that this session is still tracking). Says who or
  what, since when in PHT (only from a verified clock or timestamp — never
  guess), and what happens next.
- ☑️ **Done, not live yet:** this session's work is finished and nothing is
  running here, but deploy, merge, or rollout remains. Names what is left.
- ✅ **Done:** finished, live/delivered, nothing running. Says what was
  finished.

Constraints:

1. It must be true. Never say Working in a final reply. If something runs on
   after the reply (scheduled task, CI, deploy), use Waiting on or Done, not
   live yet, name it, and say when or how it reports back.
2. Only speak for this session, never another chat.
3. Waiting is not a substitute for finishing. Do everything that does not need
   the founder first. Adds to the closing brief and "never close on an open
   statement" rules; does not replace them.
4. If the founder asks "running?" or "done?", answer with the status line first.

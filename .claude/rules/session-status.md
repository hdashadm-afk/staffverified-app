# Session status line — always visible (founder, 24 Dec 2026)

His words: *"Make it appear your working if u are, also say if your waiting at
not doi f anything"*, then *"Agree, make I to all claude agents repos"*.

He works from his phone across several chats and cannot tell a busy session
from a stopped one. So **the first line of every reply is one status line**:

| Status | When | What it says |
|---|---|---|
| 🔄 **Working:** | The first message of a job, before the first tool call, and when the job changes | What is being done now |
| ⏸️ **Waiting on you:** | The work is stopped until he answers, approves or does something | The one thing needed, and the word or link that releases it |
| ⏸️ **Waiting on:** | The work is stopped for someone or something else (Grok, a teammate, CI) | Who or what, since when (PHT), and what happens when it lands |
| ✅ **Done:** | The job is finished and nothing is running | What was finished |

Rules:

1. **It must be true.** Never say Working in a final reply: once the reply
   ends, the work has stopped. If something really does run on after the reply
   (a scheduled task, CI), name it, and say when it reports back.
2. **Finished but not live is not Done.** Say "Done, not live yet" and name
   what is left: merge, deploy, or the user's next action landing.
3. **Only speak for this session.** Do not claim to know what another chat is
   doing.
4. **Waiting is not a substitute for finishing.** Do everything that does not
   need him first. This adds to the closing brief and the "never close on an
   open statement" rule where a repo has them; it does not replace them.
5. If he asks "running?" or "done?", answer with the status line first.

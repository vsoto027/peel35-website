# Shared repository workflow

Multiple agents may work in this repository at the same time.

- Before editing, inspect `git status`, fetch, and fast-forward to the latest `main`.
- Do not overwrite, reset, or discard another agent's uncommitted work.
- After a change, commit only related files with a clear message and push promptly.
- Report the repository, commit hash, and a short note describing the change so other agents can sync.
- If a push is rejected, fetch and rebase only your own unpushed commit on the latest `main`; never force-push. If conflicts expose another agent's work, stop and coordinate.

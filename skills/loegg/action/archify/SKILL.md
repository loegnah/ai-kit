# Archify

Create a source-grounded, reproducible diagram for design, review, or sharing. `/loegg archify [topic]` takes this path even for a small topic; `show-me` and other workflows can use the same procedure when warranted. If no topic is given, use the active topic or change.

## Prepare

1. Use the bundled Archify at [`vendor/`](./vendor/) next to this file (upstream `archify` 3.3.5 @ `9045d283`, copied unmodified; `vendor/bin/archify.mjs` is the CLI). Read [`vendor/SKILL.md`](./vendor/SKILL.md) for type selection, authoring, and repair; this action sets the permissions and path rules. Never resolve Archify from `skill://archify`, `~/.agents`, `~/.claude`, or any other global or project install; never install or update it automatically. Refresh the bundle only on explicit request.
2. Reuse Node.js 18+ and Chrome/Chromium (`ARCHIFY_CHROME` can point to an installed executable). If a prerequisite is missing, or the requested scope is read-only, report the blocker. In an automatic invocation the caller can still give an inline explanation; do not call it an Archify result.

## Run and report

- Choose the diagram type from the question. Ground repository-backed diagrams in Archify's required evidence at a pinned revision. If the requested view depends on uncommitted changes, stop and explain the evidence limit rather than diagramming an older revision.
- Write only to the output folder chosen below, `.loegg/archify/`, and the temporary scratch directory. Before the first write, apply Step 1 of `../repo-setup/SKILL.md` so git ignores it.
- **Default output**: a fresh `.loegg/archify/<type>-<slug>-<timestamp>/` at the target project's worktree root for `candidate.json`, the standalone HTML, and verification receipts. Never write `.archify/` into the target project.
- **Docs output**: only when the user asks to keep the diagram in the project's docs or names a path there. Do not choose it on your own. Resolve the target with [`../doc/SKILL.md`](../doc/SKILL.md) (project guidelines and existing `docs/` layout first), and state the chosen path in the report:
  - `architecture`, `class`, `erd`, `tree`, `dataflow`, `sequence`, `workflow`, `lifecycle` -> `design`; `timeline`, `waterfall`, PR review -> the matching existing `story/YYMMDD-<title>/` (default output when none matches); `explainer` -> `note` for a diagnosis or troubleshooting, else `design`. Never save Code Analysis to docs.
  - Put `candidate.json`, `<slug>.html`, its `.delivery.json` sidecar, and an optional exported `<slug>.svg` in `<target-dir>/diagrams/<slug>/`. Write or update `<target-dir>/<slug>.md` with the doc template, linking the HTML (embed the SVG when present) and stating the pinned commit, and upsert its `docs/INDEX.md` row.
  - Keep the slug stable and re-deliver in place on later runs; never add a timestamp folder under `docs/`. Send finalize receipts to a fresh `.loegg/archify/` run folder with `--out-dir`.
  - To save an earlier default-output result, re-run `finalize` from its candidate to the docs path; do not copy the HTML, because the delivery sidecar binds the absolute output path.
- Set `TMPDIR`, `TMP`, and `TEMP` to a fresh `mktemp -d` directory for the child process; on macOS also set `MAC_CHROMIUM_TMPDIR` there. Keep this one out of `.loegg/`: Chrome's socket path has a limit of about 100 characters, and a deep worktree path exceeds it. Set `ARCHIFY_UPDATE_CHECK_DISABLED=1` to prevent the update lookup and cache. If the browser cannot run within the allowed write scope, report it as blocked. Remove only the scratch directory created for the run.
- Run the bundled `vendor/bin/archify.mjs` with Node from the target project using `finalize` and the selected quality profile. Pass `--repo-root` for repository-backed diagrams. Keep the candidate, HTML, and receipts for reproduction. Link them on success and distinguish automated browser checks from visual inspection. If a gate fails after Archify's focused repair steps, report the failed gate; do not present partial HTML as a verified result.

# Versioned Drafts (CDN-safe)

Problem: question content can change on the CDN while a user still has a local draft for the same `id`. Loading the old draft into the new question can cause confusing failures (tests/starter mismatch) and can overwrite the user’s work.

FrontendAtlas treats a draft as **(baseKey + contentVersion)**:
- When `contentVersion` changes, the app creates a **fresh draft from the new starter**.
- Any older drafts are **kept** and surfaced via UI. Nothing is deleted or overwritten automatically.

## Storage model

- Draft key: `makeDraftKey(baseKey, contentVersion)` → `${baseKey}@${contentVersion}`
- Draft index (localStorage): `fa:draftIndex:${baseKey}` stores:
  - `latestVersion`
  - `versions[]` entries like `{ version, updatedAt, lang? }`
- Banner dismissal (localStorage): `fa:draftUpdateDismissed:${baseKey}:${currentVersion}`

Implementation helpers:
- `frontend/src/app/core/utils/versioned-drafts.util.ts`
- `frontend/src/app/core/services/code-storage.service.ts`

## Migration (legacy unversioned drafts)

If a legacy (unversioned) draft exists at `baseKey`, on next open:
- It is **archived** to `${baseKey}@legacy` and added to the index.
- A new draft is created at `${baseKey}@${currentVersion}` from the latest starter.
- The UI shows a “question updated” banner so the user can open/copy the older draft explicitly.

## `contentVersion` computation

If a question JSON provides an explicit `contentVersion`, it is used as-is. Otherwise a deterministic hash is computed from the “breaking surface” (fields that change the expected runtime contract).

Hashing is implemented in `frontend/src/app/core/utils/content-version.util.ts`:
- JS coding questions: `starterCode`, `starterCodeTs`, plus test code (`tests`/`testsJs` and `testsTs`).
- Web questions: starter HTML/CSS plus DOM tests.
- Framework workspaces: SDK `files` (path + content), `entryFile`, and `dependencies` (sorted).

## Code under a loaded solution

“Load into editor” puts a solution over the code in the editor. What it replaces is kept beside the draft, so “Revert to your code” still works after the solution was edited and after a reload.

- HTML/CSS and React/Angular/Vue keep it in the draft's own IndexedDB record (`beforeSolution`), in the same write as the code that replaces it. A React/Angular/Vue solution becomes the draft with its first edit; until then the draft is still the own code.
- JavaScript/TypeScript keeps it in localStorage: `fa:solutionDraft:${draftKey}`.
- At most two are kept (`keepBeforeSolution`), in JavaScript/TypeScript for each language: the first own code, and the last edited solution that another one was loaded over. The banner goes back one at a time.
- A solution nobody edited is not own code, also after a reload. HTML/CSS and JavaScript/TypeScript store it as it was loaded (`loadedSolution`, `loaded`) to tell the two apart; React/Angular/Vue does not have it in the draft yet.
- Closing the banner drops nothing. A reset, and copying an older draft into the latest, do.

## A task open in several tabs

A draft is one record that holds both languages, both panes or all files. A save reads the stored record first and changes only its own part, so a tab does not take back what another one saved in the rest. When two tabs edit the same language, pane or file, the last save wins.

Two exceptions, where a save starts from the tab's own copy instead:

- JavaScript or TypeScript typed in the last 200 ms before the tab closes. A read may come too late then, so the other language is written back as this tab knew it.
- An edit that found no room in storage, until it is written or another tab has saved since.

## UI behavior

When an older draft exists for the same question `id`:
- The app starts a new draft for the latest version.
- A non-blocking banner offers:
  - “Open older draft”
  - “Copy older draft into latest” (explicit action; old draft remains intact)
  - “Dismiss”

Banner component: `frontend/src/app/shared/components/draft-update-banner/`.


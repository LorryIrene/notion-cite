# v0.5.5 — Parenthetical and narrative citation buttons

- Add direct APA parenthetical, narrative and raw URL copy buttons to search and recent results; preferred mode highlights the common action.
- New narrative link marker recognized by bibliography scanning and citation refresh. English narrative converts ampersand to and for standard author-year labels; unsupported formats are rejected.
- Keep multi-paper clusters parenthetical and prevent merging narrative citations into clusters. Upgrade all devices before using the new marker.
- Add five core tests and a stored narrative preference assertion. No new permissions. Browser clipboard integration remains unverified.

# v0.5.4 — Recently added papers

- Automatically show up to eight recently added papers within the current Zotero collection scope, ordered by dateAdded; refresh on scope changes, manual refresh and eligible panel focus/reopen.
- Reuse citation copy and cross-list selection; collapse the recent list during keyword search.
- Bounded newest-first read-only requests independent of the fuzzy index; deduplicate, exclude non-citable records, warn on incomplete coverage.
- Six mocked recent-list tests. No new permissions; live browser/API validation remains pending.

# v0.5.3 — Zotero collection-scoped search

- Load personal-library collections with hierarchical paths, optionally include descendants, remember last scope and refresh folders.
- Fetch metadata directly from selected collection endpoints before ranking; deduplicate shared items. Retain up to three temporary scope indexes and restrict fallback searches to unfinished selected folders.
- Preserve cross-folder citation selection and page-wide bibliography management. Missing folders require explicit reselection.
- Add nine mocked collection tests; no new permissions. Live account performance remains unverified.

# v0.5.2 — Fuzzy literature search

- Rank exact DOI, author/title/year matches, partial terms and spelling approximations; support mixed queries, accents, case and Chinese substrings.
- Cache a bounded metadata index in side-panel memory for five minutes; supplement large libraries with server queries. Display up to 40 ranked hits, then retrieve APA citations only for these hits.
- Manual index refresh; preserve multi-selection and existing citation/bibliography workflows. No new permissions or third-party service.
- Add 11 search logic tests; live library performance and browser integration remain unverified.

# v0.5.1 — Merge selected citations

- Select two or more complete citations in one Notion editor block, then preview and confirm a selection-only merge. Existing complete groups can be included; adjacent unselected links stay unchanged.
- Reject partial links, ambiguous repeated text, ordinary prose, cross-block selections and stale API contents. Refresh the Notion tab after upgrading.
- Add a Notion-only content script to read the selection, without network or persistent storage. Live DOM compatibility remains unverified.

# v0.5.0 — Citation groups

- Select papers across searches; copy a combined APA citation with independent links.
- Preview and merge adjacent marked URLs or unchanged APA links within a block; deselect paragraphs before confirming.
- Upgrade all devices before using the new cluster marker; old individual links remain supported.
- Full CSL disambiguation, locators and cross-block merging are not supported.

# Changelog

## 0.4.0 — guided setup (release candidate)
- First-run setup: Zotero key → automatic user ID and library validation → Notion token validation → test page authorization → first-citation guide.
- New installs / unset mode default to APA author–year hyperlinks. Explicit URL preference remains available and unchanged.
- Separate actionable auth errors; read-only verification, no automatic setup-time Notion writes.
- Chinese UI, English and Chinese installation documentation, security notes, issue templates, CI, and additional mocked tests.
- Keep existing side panel, reference identity, bibliography management and local credential storage.

## 0.3.0
- Automatic managed References; URL mode by default; 30-second checks while following the current page.

## 0.2.0
- Persistent browser side panel and automatic current page recognition.

## 0.1.0
- Zotero search, trackable citation copy, bibliography preview and citation refresh.

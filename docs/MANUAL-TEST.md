# Manual acceptance checklist (not yet executed for v0.4)

Use a blank Notion page, disposable dedicated credentials and a synced Zotero library. Do not test first on important research notes.

- [ ] Fresh install: wizard opens, normal controls are hidden until dismissal, no keys prefilled.
- [ ] Incorrect Zotero key: actionable 401/403 message; no invalid configuration saved. Read-only key: detects user ID; empty cloud library shows a warning. Write-enabled key: asks for a read-only replacement.
- [ ] Skip Notion: Zotero search and copy work; reopen setup and continue.
- [ ] Incorrect Notion token: error in step 2. Valid token but unconnected page: step 3 gives authorization instructions. Add connection and retry. Read access verified without writing anything.
- [ ] Paste an APA link and a duplicate plus another paper. Preview reports 3 citations and 2 unique items. Verify text, hyperlink and bibliography format against Zotero.
- [ ] Create managed References; test update/insert privileges; remove the last occurrence of a citation and wait through the next automatic check. Existing manual references and unrelated blocks remain unchanged.
- [ ] Close/reopen panel, switch pages, manually pin a page, and re-enable follow. Confirm no stale-page writes.
- [ ] Upgrade in place from v0.3: credentials remain; unset mode becomes APA; explicit URL stays URL; old APA/URL links and managed toggle are recognized.
- [ ] Test Chrome on Mac and Windows; separately test Edge if claiming compatibility. Test Notion native apps for viewing synchronized content only.
- [ ] Review security and licensing before publishing. No real key should appear in source, archive, screenshots or issue reports.

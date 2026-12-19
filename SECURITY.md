# Security and privacy

- Requests go to `api.zotero.org` and `api.notion.com`. The extension uses read-only Zotero requests; Notion writes are limited to explicitly confirmed citation refreshes/merges and its managed bibliography toggle. No server, analytics or remote scripts are included.
- API tokens remain in `chrome.storage.local` on each browser. This storage is not an encrypted credential vault. Do not save on public/shared computers. Do not put tokens into URLs, issues, screenshots, code, Git history or Notion content. Revoke exposed keys and generate new ones.
- Zotero verification uses `/keys/current`, detects the numerical user ID, rejects write-enabled keys and tests read access. Notion verification uses `/v1/users/me` plus page and block-child GET requests. It does not verify write access until a write is explicitly attempted.
- Citation hyperlinks contain the Zotero user ID and item key (not credentials). Anyone with access to a shared Notion page can see those identifiers and bibliography text. The Zotero web link is still subject to Zotero permissions.
- Use a dedicated Notion connection and grant only pages that need citation management. Use a blank page first. Concurrent edits may cause partial writes; the extension uses best-effort rechecks rather than atomic transactions.
- Before making this repository public, configure a private security contact or GitHub private vulnerability reporting. Never disclose secrets in public reports. A formal third-party security audit has not been performed.

- The Notion-only isolated content script keeps a short-lived text selection in tab memory; no credential access, persistent storage, analytics, network calls or DOM writes. Selection is retrieved only when the user clicks merge; the extension verifies the exact selected API text before previewing a write. Notion DOM compatibility is experimental.

- Fuzzy search reads Zotero metadata (titles, creators, tags, DOI and available abstracts) into a bounded five-minute side-panel memory cache. No persistent library index, PDF download, third-party search service or new permissions. Supplemental queries are sent only to Zotero's official API.

- Collection scope uses read-only official Zotero collection endpoints. Only the last selected collection key, account identifier and descendants preference are saved locally; collection names and metadata stay in side-panel memory (up to three temporary indexes, five-minute freshness). No additional permissions or third-party services.

- Recently added papers use bounded read-only official Zotero requests in the current search scope; list contents remain in side-panel memory, with no additional persistent metadata or permissions.

- Narrative citations use the same Zotero item identifier and official read-only API; only the URL fragment differs. No new permissions or data collection.

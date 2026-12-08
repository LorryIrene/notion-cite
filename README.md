<div align="center">

<img src="docs/banner.svg" alt="Notion Cite — Write in Notion. Cite with Zotero." width="100%">

# Notion Cite

**在 Notion 中写作，用 Zotero 管理引用。**  
**Write in Notion. Cite with Zotero.**

![Version 0.4.0](https://img.shields.io/badge/version-0.4.0-236550)
![Chrome 116+](https://img.shields.io/badge/Chrome-116%2B-4285F4)
![APA 7](https://img.shields.io/badge/citations-APA%207-163e3a)
![Status experimental](https://img.shields.io/badge/status-experimental-orange)

[**下载 / Download ZIP**](https://github.com/LorryIrene/notion-cite/archive/refs/heads/main.zip) · [中文完整教程](docs/README.zh-CN.md) · [English guide](#english-guide) · [反馈 / Issues](https://github.com/LorryIrene/notion-cite/issues)

</div>

---

## 为什么做 Notion Cite？

喜欢用 Notion 整理科研笔记、写文献综述，却不得不在 Zotero 与 Notion 之间反复切换？Notion Cite 希望把熟悉的文献引用工作流带入 Notion 网页端：**搜索 → 复制引用 → 粘贴 → 自动维护参考文献**。

无需自建服务器，无需 Better BibTeX。引用保存在 Notion 页面中，随正文跨设备同步。

## 核心功能 · Features

| | 功能 | Feature |
| :---: | :--- | :--- |
| 📚 | 常驻侧边栏检索 Zotero 云端个人文献库 | Persistent side panel & library search |
| 🔗 | 默认 APA 7 作者—年份超链接，可选 Zotero URL | Trackable APA 7 links or Zotero URLs |
| 📝 | 一键预览、生成、去重并排序参考文献 | Preview, generate and deduplicate references |
| ↻ | 打开侧边栏时约每 30 秒维护已有 References | Periodic bibliography maintenance |
| ✨ | 分步配置向导，自动识别 Zotero User ID | Guided setup & automatic user ID detection |
| 🔒 | 密钥保存在本机浏览器，不经过第三方服务器 | Local credentials; no third-party backend |

## 快速开始

> 当前为 v0.4.0 实验版（Chrome 116+），尚未上架 Chrome Web Store。建议先用空白 Notion 页面测试。

1. [下载 ZIP](https://github.com/LorryIrene/notion-cite/archive/refs/heads/main.zip) 并解压。
2. 打开 Chrome 地址栏的 `chrome://extensions/`，开启开发者模式，选择「加载已解压的扩展程序」，选择包含 `manifest.json` 的文件夹。
3. 打开 Notion 网页端，点击 Notion Cite 图标，按配置向导连接 Zotero 和 Notion。
4. 在侧边栏搜索文献，复制 APA 引用，在 Notion 正文正常粘贴（保留超链接）。
5. 点击「预览参考文献」确认识别，再点击「创建 / 更新自动 References」。保持侧边栏打开并启用自动跟随、自动维护。

### 首次配置只需要三步

| 步骤 | 操作 |
| :--- | :--- |
| 01 · Zotero | [创建只读 API Key](https://www.zotero.org/settings/keys/new)，粘贴密钥；自动获取 User ID。先同步 Zotero 云端文献库。 |
| 02 · Notion | [创建内部集成](https://app.notion.com/developers/connections)，启用 Read、Update、Insert content，粘贴 Token。仅复制引文可跳过。 |
| 03 · 页面授权 | 在测试页右上角 ··· → Connections → 添加集成，返回侧边栏验证当前页面。 |

详见 [中文安装、配置及排错教程](docs/README.zh-CN.md)。

## 工作原理

引用链接携带 Zotero 文献身份标识，而不仅是作者与年份文本。插件通过 Notion API 扫描正文，再由 Zotero 的格式化服务生成 APA 引文和参考文献。自动维护仅针对插件自己创建的 References 折叠区块；刷新正文引用需要单独预览和确认。旧手写 References 不会自动删除。

## English guide

Notion Cite is an experimental Manifest V3 browser extension that connects your personal Zotero cloud library with Notion's web editor. Search papers, paste trackable citations and maintain a bibliography using the official Zotero and Notion APIs. Linked citations and references sync as ordinary Notion content.

### Installation & first citation

1. [Download the ZIP](https://github.com/LorryIrene/notion-cite/archive/refs/heads/main.zip), unzip, then open `chrome://extensions/` in Chrome 116+. Enable Developer mode and select **Load unpacked**. Choose the folder containing `manifest.json`.
2. Open a blank Notion web page and click the extension toolbar icon. The guided setup currently uses Chinese UI; these instructions explain each step in English.
3. Create a [read-only Zotero key](https://www.zotero.org/settings/keys/new), enable personal library reading and leave write permissions off. Paste the key; the wizard discovers your numeric user ID. Sync your Zotero library first.
4. To manage references, create an internal connection in the [Notion developer portal](https://app.notion.com/developers/connections) for your workspace. Enable Read, Update and Insert content. Paste its token. Skip this step if you only need citation copying.
5. On the blank test page, select **··· → Connections → Add connection** and authorize that integration. Verify the page from the wizard. This verifies reading, not write access.
6. Search a paper, click **复制可追踪引用** (copy citation), click the Notion editor and paste normally. Click **预览参考文献** (preview references), then **创建 / 更新自动 References** (create/update managed references). Keep the side panel open with automatic page following and maintenance enabled.

### Update an existing installation

Keep your original unpacked extension directory. Copy the new files over the old files, then reload at `chrome://extensions/`. Existing extension ID and local credentials normally remain unchanged. Fresh installations default to APA; previously saved URL preferences remain available.

## 使用限制与隐私 · Limitations & privacy

- 当前为浏览器扩展，不是 Notion 原生插件。正文引用需要手动富文本粘贴；手机与 Notion 原生客户端可以同步正文，但不能运行扩展。/ Browser extension only; rich-text paste is required. Native clients can view synced content but cannot run the extension.
- 当前仅支持个人 Zotero 文献库，每页最多 50 篇不同文献、1,000 个区块；不遍历子页面、数据库及 synced blocks。尚未支持多篇联合引文、页码、全篇同作者同年消歧。/ Personal libraries only; up to 50 unique items and 1,000 blocks per page. No child-page, database or synced-block traversal, citation clusters, locators or full-document same-author/year disambiguation.
- 密钥保存在浏览器本地扩展存储（非加密保险库）；引用链接本身包含 Zotero 用户 ID 和文献 key，不含密钥。请勿公开私人页面、密钥或截图。/ Credentials remain in local extension storage, not an encrypted vault. Citation links contain item and user identifiers, not secrets.
- 自动维护需要侧边栏打开，且启用自动跟随；请不要在插件托管区块内手写内容。并发编辑仍可能导致部分写入。/ Maintenance requires an open panel and page following. Avoid editing managed blocks manually; concurrent writes can race.
- v0.4 已通过 31 项本地逻辑及模拟 API 测试，真实账号端到端测试、Edge 兼容性与浏览器剪贴板仍待验证。投稿前请独立核对引用。/ 31 local and mocked tests passed; live end-to-end, Edge and clipboard compatibility remain unverified. Check citations before submission.

[隐私与安全 / Security](SECURITY.md) · [手动测试清单 / Manual testing](docs/MANUAL-TEST.md) · [更新记录 / Changelog](CHANGELOG.md)

## Development

No build or package manager required. Node.js 20+:

```sh
node test.cjs
node onboarding.test.cjs
node --check popup.js
node --check onboarding.js
node --check background.js
```

See [test results](TEST-RESULTS.txt). Feedback and reproducible bug reports are welcome in [Issues](https://github.com/LorryIrene/notion-cite/issues). Never include credentials or private page links.

## License & affiliation

License not yet selected. Public source availability does not grant additional reuse rights. Notion Cite is an independent experimental project, not affiliated with Zotero or Notion.

<div align="center">

**Less formatting. More research.**  
把时间留给研究，而不是整理引用。

</div>

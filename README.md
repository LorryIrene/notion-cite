<div align="center">

<img src="docs/banner.svg" alt="Notion Cite — Write in Notion. Cite with Zotero." width="100%">

# Notion Cite

**在 Notion 中写作，用 Zotero 管理引用。**  
Write in Notion. Cite with Zotero.

![Version](https://img.shields.io/badge/version-0.5.5-236550)
![Chrome](https://img.shields.io/badge/Chrome-116%2B-4285F4)
![APA](https://img.shields.io/badge/citation-APA%207-163e3a)
[![Tests](https://github.com/LorryIrene/notion-cite/actions/workflows/test.yml/badge.svg)](https://github.com/LorryIrene/notion-cite/actions/workflows/test.yml)

**[下载插件 · Download ZIP](https://github.com/LorryIrene/notion-cite/archive/refs/heads/main.zip)**  
[中文安装教程](docs/README.zh-CN.md) · [English guide](#english-guide) · [常见问题](#faq) · [更新记录](CHANGELOG.md) · [反馈问题](https://github.com/LorryIrene/notion-cite/issues)

</div>

---

## 为什么做 Notion Cite？

如果你习惯在 Notion 里整理科研笔记、写文献综述，可能也遇到过这个问题：Zotero 能在 Word 中管理引文，但在 Notion 里却要反复切换软件、手动整理参考文献。

Notion Cite 是一个独立的浏览器扩展，尝试把这套工作流带到 Notion 网页端。不需要自建服务器，也不需要 Better BibTeX。

> [!NOTE]
> 当前版本为 **v0.5.5 实验版**。支持 Chrome 116+ 的手动安装，尚未上架 Chrome Web Store。建议先在空白 Notion 页面测试；投稿前请独立核对文献格式。

## 一眼看懂 · How it works

<table>
<tr>
<td width="33%" valign="top"><b>01 · 搜索 Search</b><br>打开常驻侧边栏，检索 Zotero 云端个人文献库。</td>
<td width="33%" valign="top"><b>02 · 引用 Cite</b><br>复制 APA 7 作者—年份超链接，粘贴至 Notion 正文。</td>
<td width="33%" valign="top"><b>03 · 整理 Manage</b><br>创建 References；保持侧边栏打开，自动维护列表。</td>
</tr>
</table>

示例（虚构作者，仅展示引用形式）：

> 正文：睡眠可能影响记忆加工（Author et al., 2025）。
>
> References：由插件从正文中识别文献身份，再向 Zotero 获取格式化参考文献。

## 核心功能 · Features

| 功能 | 说明 |
| :--- | :--- |
| 最近添加 / Recently added | 自动展示当前范围最近入库的 8 篇，一键复制或多选 |
| 分类筛选 / Collection scope | 直接限定 Zotero 文件夹及可选子分类，减少索引范围 |
| 常驻侧边栏 / Side panel | 连续检索文献，无需反复打开插件 |
| 可追踪 APA 7 / Trackable citations | 一键复制括号式、叙述式或 Zotero URL；刷新保留格式 |
| 多篇联合引用 / Citation groups | 跨搜索勾选文献，复制一个 APA 组合；每篇保留独立链接 |
| 合并选中引用 / Merge selection | 拖选指定 URL、APA 或完整联合引文，仅预览并替换选区；亦可扫描相邻引用 |
| 自动参考文献 / Bibliography | 预览、生成、去重、排序；约每 30 秒检查变化 |
| 首次配置向导 / Guided setup | 自动获取 Zotero User ID，分步验证密钥和页面授权 |
| 跨设备 / Cross-device | 引用和 References 随 Notion 正文同步 |
| 本地配置 / Local credentials | 不使用第三方后端；密钥存储在本机浏览器 |

## 快速开始 · Quick start

### 1. 安装插件

1. [下载 ZIP](https://github.com/LorryIrene/notion-cite/archive/refs/heads/main.zip)，解压文件。
2. 在 Chrome 地址栏输入 `chrome://extensions/`，开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择**直接包含 `manifest.json` 的文件夹**。
4. 打开 Notion 网页端，点击工具栏的 Notion Cite 图标。建议固定到工具栏。

默认快捷键为 Mac 的 Cmd + Shift + Y / Windows 的 Ctrl + Shift + Y；若与其他扩展冲突，可在 `chrome://extensions/shortcuts` 修改。

### 2. 完成连接向导

| 配置 | 操作 |
| :--- | :--- |
| **Zotero** | 先同步云端文献库。[创建只读 API Key](https://www.zotero.org/settings/keys/new)，开启个人文献库读取权限，不授予写入权限。粘贴密钥并验证，User ID 自动识别。 |
| **Notion** | 在[开发者门户](https://app.notion.com/developers/connections)创建对应工作区的内部集成，开启 Read、Update、Insert content，复制 Token 至向导。仅复制引用可跳过。 |
| **页面授权** | 打开测试页面，右上角 ··· → Connections（连接）→ 添加集成。回到向导，检查页面访问权限。该检查只验证读取权限。 |

**请只在插件中填写密钥，不要发到 GitHub、社交媒体或问题反馈中。**

### 3. 插入第一条引用

搜索文献 → 点击复制引用 → 回到 Notion 正文按 Cmd/Ctrl + V（保留超链接） → 点击「预览参考文献」 → 确认后点击「创建 / 更新自动 References」。

首次创建后，保持侧边栏打开，并启用「自动跟随当前 Notion 页面」与「自动维护已有 References」。插件只维护自己创建的折叠区块；不要在该区块中手写内容。旧的手动 References 不会被删除。

### 多篇联合引用与合并（v0.5）

- 跨搜索勾选至少两篇文献，点击「复制联合 APA 引用」，正常粘贴。例如 `(Able, 2020; Zed, 2025)`。每篇保留独立链接。
- 将带 Notion Cite 标记的独立 URL 或未修改的独立 APA 引用放在同一段落，中间仅用空格、逗号或分号。点击「合并相邻引用 / URL」，预览、取消不需要的段落，再确认。
- 不跨正文、换行、不同区块、书签、已有联合引文或复杂富文本合并。旧 v0.4 无法识别新联合引文标记，请同步升级各电脑。完整 CSL 消歧、页码、同作者压缩尚未支持。相同作者—年份的不同文献拒绝合并。

### 选中指定引用再合并（v0.5.2）

在 Notion 网页正文中拖选同一段落内的两个或多个完整引用（URL、APA 或完整联合引文），保持选区，点击侧边栏「合并选中引用 / URL」，核对预览，再确认更新。仅替换选中的文字，不合并未选中的相邻引用。已有联合引文须连同完整括号选中。不能跨区块、包含普通正文、切断链接或处理无法唯一匹配的选区。升级后先刷新 Notion 网页。选区读取依赖 Notion 编辑器 DOM，尚未完成真实浏览器端到端验证。

### 模糊搜索与相关性排序（v0.5.2）

可输入不完整的标题、作者、年份、关键词或 DOI，例如 `Kolla 2020 sleep`、`alcohol craving`，无需完整标题或固定词序。支持英文拼写近似、大小写与重音归一化、中文子串匹配。标题、作者、年份权重较高，期刊、标签及摘要辅助匹配；全部关键词匹配优先于部分匹配，精确 DOI 优先显示。每次最多显示前 40 条。

首次搜索分页读取个人 Zotero 云端库元数据，在当前侧边栏内存中缓存 5 分钟，之后本地匹配；超过 3,000 条顶层记录时，索引最近修改的 3,000 条，并补充原始关键词及最多三个拆分词的云端检索，可能遗漏较早的文献。可点击「刷新文献索引」更新同步后的文献。无第三方后端，无持久化文献索引；不检索 PDF 全文。真实大型文献库性能及 API 兼容性尚待验证。

### 按 Zotero 分类缩小搜索范围（v0.5.3）

在「搜索范围 · Zotero 分类」下拉框选择现有 Collection，分类以完整层级路径显示；勾选「包含子分类」则同时搜索其全部下级分类，取消勾选仅查当前分类。选择「全部文献库」恢复全库搜索。插件在索引前通过 Zotero 分类接口限定范围，不会先下载全库再过滤。分类内仍使用模糊匹配、相关性排序及跨分类多选，重复文献按 item key 去重。

分类列表自动加载，可点击「刷新分类」获取新同步的文件夹。记住当前账号上次选择的分类与子分类偏好；分类被删除时要求重新选择，不自动扩大范围。最多缓存三个范围各五分钟，每个范围读取最多 3,000 条记录，超限时仅在未完整读取的所选分类内补充至多 12 次云端关键词查询，仍可能遗漏文献。搜索结果最多显示 40 条；参考文献维护仍识别整页，不受检索分类影响。真实账户速度尚待验证。

### 最近添加的文献（v0.5.4）

打开已连接 Zotero 的侧边栏时，「最近添加的文献」默认展开，自动读取当前搜索范围内最近入库的最多 8 篇文献（按 Zotero dateAdded 降序，而非发表或修改日期）。切换分类或子分类时更新；点击「刷新」可读取刚同步的文献，重新展开或侧边栏重新获得焦点且距离上次成功刷新超过一分钟时也会尝试更新。可直接复制可追踪引用，或跨最近列表和搜索结果勾选联合引用。主动搜索会折叠最近列表，避免占用搜索结果空间。

最近列表独立于全库模糊索引；只读取所选范围的最新分页、去重后获取对应 APA 引文。最多访问 16 个分类、每个分类最多 3 页（每页 32 条记录）；超过限制时明确提示可能不完整，不扩大至全库。附件、笔记和批注不作为文献显示。仅显示 Zotero 云端已同步条目，不自动写入正文。真实账户/API 与浏览器体验尚未验证。

### 句首与句末引用（v0.5.5）

每篇搜索结果及最近添加文献均有三个按钮：句末（括号式，如 `(Miller et al., 2024)`）、句首（叙述式，如 `Miller et al. (2024)`）和 URL。句首亦可用于句中。英文 APA 双作者括号式使用 &，叙述式使用 and；中文论文可按期刊要求人工检查连接词。常用方式设置只控制按钮高亮，三种均可直接复制。正常富文本粘贴，链接覆盖整条引文。

叙述式使用新标记 `#notion-cite-v1-narrative`，参考文献扫描会识别，刷新引文预览保留其叙述式格式。旧版无法识别该新标记，使用前请升级所有设备，尤其是运行自动 References 的设备。多篇联合引用仍采用括号式；叙述式不会被自动合并，防止破坏句子主语。由 Zotero 返回的单条 APA 引文转换，支持常见年份、年份后缀和无日期格式；复杂作者/日期或含嵌套括号等格式可能无法转换，请人工核查。不改变原始引用身份或文献库数据。

[查看完整中文配置步骤与排错说明](docs/README.zh-CN.md)

<a id="faq"></a>

## 常见问题 · FAQ

<details>
<summary><b>能搜索文献，但生成参考文献时提示 404？</b></summary>

打开目标 Notion 页面，而非开发者设置页，检查右上角 Connections 是否已添加内部集成；确认工作区一致。必要时手动复制完整页面链接再验证。自动维护需要重新启用自动跟随。

</details>

<details>
<summary><b>已经粘贴 APA 引用，但插件识别不到？</b></summary>

请确认粘贴后的文字仍有 Zotero 超链接，链接带有 <code>#notion-cite-v1</code> 标记。不要使用纯文本粘贴或书签预览。普通作者—年份文本无法识别文献身份。

</details>

<details>
<summary><b>关闭侧边栏后还会自动更新 References 吗？</b></summary>

不会。侧边栏打开且自动跟随、自动维护开启时才定期检查。已有正文引用和 References 仍会随 Notion 同步。

</details>

<details>
<summary><b>如何更新旧版而不重新配置密钥？</b></summary>

不要卸载旧插件。将新版文件覆盖到原安装目录，再到 <code>chrome://extensions/</code> 刷新扩展。通常可保留本地配置。此前明确选择 URL 模式的用户可在下拉框切换回 APA。

</details>

<details>
<summary><b>可以在 iPad 或手机上直接插入引用吗？</b></summary>

目前不支持移动端或 Notion 原生客户端运行扩展；已经插入的引用及 References 可以随 Notion 正文跨设备同步、阅读和编辑。

</details>

## English guide

Notion Cite is an experimental Manifest V3 browser extension for research writing in Notion. Search your personal Zotero cloud library in a persistent side panel, paste trackable APA 7 citations, and maintain a bibliography through the official Zotero and Notion APIs.

**Install:** [Download ZIP](https://github.com/LorryIrene/notion-cite/archive/refs/heads/main.zip), unzip, open `chrome://extensions/` in Chrome 116+, enable Developer mode, and select Load unpacked. Choose the folder containing `manifest.json`.

**Connect:** The setup wizard currently uses Chinese UI. Sync your Zotero library, create a [read-only Zotero key](https://www.zotero.org/settings/keys/new), and paste it into the wizard. Your numeric user ID is detected automatically. To manage references, create an internal connection in the [Notion developer portal](https://app.notion.com/developers/connections), grant Read, Update and Insert content, paste the token, then authorize a blank test page via its ··· → Connections menu. Page verification checks read access, not write access. Notion setup is optional for citation copying alone.

**Cite:** Search a paper, copy the citation, then paste into Notion normally (not as plain text). Click **预览参考文献** (Preview references), then **创建 / 更新自动 References** (Create/update managed references). Keep the panel open and enable page following and automatic maintenance.

**Multiple citations:** Select papers across searches and click 复制联合 APA 引用 (Copy combined APA citation). Click 合并相邻引用 / URL (Merge adjacent citations) to preview and merge adjacent marked URLs or unchanged individual APA links within one rich-text block. Upgrade all computers before using the new cluster marker.

**Merge selection (v0.5.2):** Refresh the Notion tab after upgrading. Select two or more complete linked citations within one editable block (include the parentheses of existing citation groups), click 合并选中引用 / URL, review and confirm. Only the exact selected range is replaced. Ambiguous or partial selections are rejected. Live editor compatibility is experimental.

**Fuzzy search:** Enter partial titles, authors, years, keywords or DOI. Up to 40 hits are ranked by relevance. A five-minute, in-memory metadata index covers up to 3,000 recently modified top-level records, with supplemental Zotero queries for larger libraries. Click 刷新文献索引 to refresh. No PDF full-text search or external search service.

**Collection scope:** Select a Zotero collection (full hierarchical path) before searching; optionally include descendants. The extension fetches metadata from those collection endpoints only, deduplicates items, ranks fuzzy matches and remembers the last scope for the current account. Bibliography scans remain page-wide. Click 刷新分类 to refresh the collection list.

**Recently added:** The side panel shows up to eight recently added, synced papers within the chosen collection scope, ordered by Zotero dateAdded. Copy or select citations directly; refresh manually after syncing. The list uses bounded newest-first queries, separate from the fuzzy index.

**Narrative citations:** Copy parenthetical `(Author, 2024)` or narrative `Author (2024)` citations directly from each result, including recent papers. English APA narrative uses `and` instead of `&`. The new narrative marker preserves formatting during citation refresh; upgrade all devices before use. Combined citations remain parenthetical. Complex CSL labels may require manual review.

**Upgrade:** Keep the original unpacked extension directory, replace its files and reload in Chrome. Local settings normally remain intact.

## 使用限制与隐私 · Limitations & privacy

- 仅支持个人 Zotero 文献库，每页最多 50 篇不同文献、1,000 个区块；不遍历子页面、数据库和 synced blocks。/ Personal libraries only; up to 50 unique items and 1,000 blocks per page.
- 已支持独立链接的联合引文；尚不支持页码、完整 CSL 消歧及同作者压缩。/ Citation groups supported; no locators or full CSL disambiguation yet.
- 文内引用需手动富文本粘贴，不是 Word 式原生编辑器插件。/ Rich-text paste is required; no native editor integration.
- 密钥保存在本地扩展存储，并非加密保险库。引用链接含 Zotero 用户 ID 和文献标识，不含密钥。公开共享页面前请注意这些标识。/ Local extension storage is not an encrypted vault. Citation links contain user and item identifiers, not secrets.
- 自动维护仅更新插件托管区块；并发编辑仍可能产生部分写入。/ Managed blocks only; concurrent writes can race.
- 真实账户端到端测试、Edge 与剪贴板兼容性尚未全面验证。/ Live end-to-end, Edge and clipboard compatibility are not fully verified.

详见 [Security](SECURITY.md) · [Manual tests](docs/MANUAL-TEST.md).

## 开发与反馈 · Development & feedback

无需构建或安装依赖。Node.js 20+：

```sh
node test.cjs
node onboarding.test.cjs
node --check popup.js
node --check onboarding.js
node --check background.js
```

[本地测试记录](TEST-RESULTS.txt) · [GitHub Actions](https://github.com/LorryIrene/notion-cite/actions) · [Changelog](CHANGELOG.md)

欢迎在 [Issues](https://github.com/LorryIrene/notion-cite/issues) 提交 Bug 或功能建议。请注明插件版本、浏览器、操作步骤及脱敏报错。不要上传密钥、私人页面链接或文献库标识。

### Roadmap · 后续方向

- 更简单的账号授权流程（OAuth 可行性评估）
- 完善中英文界面
- 完整 CSL 联合引文规则与 APA 同作者同年消歧
- 减少手动粘贴步骤

以上为计划方向，不代表当前版本已实现。

## License & affiliation

License not yet selected. Public source availability does not grant additional reuse rights. Notion Cite is an independent experimental project, not affiliated with Zotero or Notion.

<div align="center">

**Less formatting. More research.**  
把时间留给研究，而不是整理引用。

</div>

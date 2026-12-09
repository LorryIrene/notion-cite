# Notion Cite · 快速开始

[English README](../README.md)

Notion Cite 是面向 Notion 网页端的 Zotero 引用浏览器扩展：在常驻侧边栏搜索文献、粘贴可追踪 APA 7 引用、自动维护文末 References。无需自建服务器，也不要求 Better BibTeX。

## 安装（首次）

1. 解压 ZIP，进入 Chrome 的 `chrome://extensions/`（推荐 Chrome 最新版，最低 116）。
2. 开启开发者模式 → 加载已解压的扩展程序，选择含 `manifest.json` 的文件夹。点击工具栏拼图，固定 Notion Cite。快捷键默认 Cmd+Shift+Y / Ctrl+Shift+Y，如与 Ibis 冲突，可去 `chrome://extensions/shortcuts` 修改。
3. 打开一张空白 Notion 测试页，点击扩展图标。首次会显示配置向导。

## 配置向导

**1. Zotero**：从向导打开 [创建密钥页](https://www.zotero.org/settings/keys/new)，命名 Notion Cite，勾选个人文献库读取权限（Allow library access），不要授予写入权限。仅复制密钥到扩展并点击验证，User ID 自动识别。请先同步桌面 Zotero 到云端。

**2. Notion**：打开 [开发者门户](https://app.notion.com/developers/connections)，创建对应工作区的内部集成，允许 Read、Update、Insert content，复制 Internal integration secret / token，回到向导验证。若仅需要复制引文，可跳过 Notion。

**3. 测试页面**：在 Notion 空白页右上角 ··· → Connections / 连接 → 添加集成。回侧边栏，点击使用当前 Notion 页面或手动粘贴链接，再验证页面权限。成功代表能读取页面，不代表写权限已验证。可在「连接设置 → 配置向导」重新打开。

## 第一条引用

搜索一篇云端已同步的文献，点击复制引用，点回 Notion 正文并按 Cmd+V / Ctrl+V（不要纯文本粘贴）。默认是带超链接的 APA 7 作者—年份引用，可在下拉框切换 URL 模式。点击「预览参考文献」，确认识别到文献后，再点击「创建 / 更新自动 References」。

生成后的 References · Notion Cite（自动维护）折叠区块由插件管理，勿加入手写内容。保持侧边栏打开、勾选自动跟随和自动维护，约每 30 秒检查正文引用，新增、删除后会更新列表。关闭侧边栏后暂停维护。旧手写 References 不会被删除，请手动处理重复列表。

### 多篇联合引用与合并（v0.5）

- 跨搜索勾选至少两篇文献，点击「复制联合 APA 引用」，正常粘贴。例如 `(Able, 2020; Zed, 2025)`。每篇保留独立链接。
- 将带 Notion Cite 标记的独立 URL 或未修改的独立 APA 引用放在同一段落，中间仅用空格、逗号或分号。点击「合并相邻引用 / URL」，预览、取消不需要的段落，再确认。
- 不跨正文、换行、不同区块、书签、已有联合引文或复杂富文本合并。旧 v0.4 无法识别新联合引文标记，请同步升级各电脑。完整 CSL 消歧、页码、同作者压缩尚未支持。相同作者—年份的不同文献拒绝合并。

## 升级旧版本

不要卸载。将新版文件覆盖到原来的扩展目录，保持原目录路径不变，再到 `chrome://extensions/` 点击刷新，确认 0.5.0。原来的本地密钥、页面授权及引用链接通常可保留。V0.3 未显式选择模式的用户会自动改为 APA；显式选择 URL 的用户保留设置，可以在下拉框切换一次。已完成 Zotero 与 Notion 配置的用户不会被迫重新走向导。

## 常见问题

- Zotero 401：密钥无效或被撤销；重新复制。无写入权限的专用只读密钥最安全。
- Zotero 空库：请先同步文献到云端。
- Notion 401：集成密钥错误；403：检查功能权限；404：核对工作区、测试页链接和页面 Connections。
- 无法自动识别页面：请复制完整的 Notion 页面链接，不是开发者设置页或数据库视图 ID。手动指定页面会关闭自动跟随；打开目标页后重新勾选即可启用定时维护。
- 未识别引用：检查粘贴后的 Zotero 超链接是否仍含 `#notion-cite-v1`。普通 APA 文本不含文献身份。
- 无法自动创建：需启用 Notion Insert / Update 权限。先测试空白页。插件只维护自己的折叠区块；同时在其他设备编辑仍存在并发写入风险。

详见 [English README](../README.md)、[隐私与安全](../SECURITY.md)、[手动测试清单](MANUAL-TEST.md)。当前只提供桌面浏览器扩展，手机端同步阅读、编辑正文，但不能直接调用扩展。V0.5 尚未验证真实账号端到端操作；完整 CSL 消歧、同作者压缩及页码尚不支持，投稿前需要检查。

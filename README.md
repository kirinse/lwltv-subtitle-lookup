# lwlTV 一键查中文字幕（豆瓣 / IMDb / TMDB / Rotten Tomatoes）

> **简体中文** | [繁體中文](#繁體中文說明) | [English](#english)
>
> 📖 **双语使用指南（GitHub Pages）**：[简体中文指南](https://kirinse.github.io/lwltv-subtitle-lookup/)｜[繁體中文指南](https://kirinse.github.io/lwltv-subtitle-lookup/zh-hant/)

在 **豆瓣电影 / IMDb / TMDB / 烂番茄（Rotten Tomatoes）** 影视条目页标题旁注入一个极简按钮，点击即可按精确 ID 直达 [lwlTV 字幕网](https://www.lwltv.com)（繁中浏览器自动跳转 [big5.lwltv.com](https://big5.lwltv.com)）检索中文字幕与中英双语字幕。

## 为什么做这个脚本？

- **精确 ID 匹配，不受译名差异影响**：
  - 豆瓣电影（`movie.douban.com/subject/<id>`）→ 传递豆瓣数字 ID
  - IMDb（`www.imdb.com/title/tt<id>` / `m.imdb.com`）→ 传递规范 `tt` ID
  - TMDB（`themoviedb.org/movie/<id>` & `/tv/<id>`）→ 传递规范 TMDB URL
  - Rotten Tomatoes（`rottentomatoes.com/m/*` & `/tv/*`）→ 按片名检索
- **简繁双域自动适配**：繁体中文浏览器（`zh-TW` / `zh-HK` / `zh-MO` / `zh-Hant`）自动前往 `https://big5.lwltv.com`，其余自动前往 `https://www.lwltv.com`。
- **零权限、零追踪**：`@grant none`，纯前端本地 DOM 注入，不读取 Cookie/存储、不发起任何后台网络请求。
- **配合免下载预览与修字幕工作流**：lwlTV 支持免登录在线预览压缩包内容；若旧字幕出现乱码或错轴，可搭配纯浏览器本地工具 [SrtPad](https://srtpad.com)（文件不上传）秒修。

## 一键安装

1. 安装浏览器扩展：[Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)。
2. 从 **[Greasy Fork（推荐）](https://greasyfork.org/zh-CN/scripts/610815)** 安装，或直接点击 **[Raw 安装直链](https://raw.githubusercontent.com/kirinse/lwltv-subtitle-lookup/main/lwltv-subtitle-lookup.user.js)**。

## 本地测试

```bash
bun test lwltv-subtitle-lookup.spec.mjs
```

---

## 繁體中文說明

> 📖 **完整圖文指南**：[繁體中文指南頁](https://kirinse.github.io/lwltv-subtitle-lookup/zh-hant/)

在 **豆瓣電影 / IMDb / TMDB / Rotten Tomatoes** 條目頁標題旁加入一個輕量按鈕，點擊即可帶入精確 ID 前往 [big5.lwltv.com](https://big5.lwltv.com)（繁體中文介面，免登入、無彈窗、支援壓縮檔線上預覽）查詢繁體中文字幕與雙語字幕。

- `@grant none` 零權限、零追蹤、不發送任何背景請求；
- 偵測瀏覽器語言為 `zh-TW` / `zh-HK` / `zh-MO` / `zh-Hant` 時自動切換繁體域 `big5.lwltv.com`；
- 下載後的字幕若有簡轉繁（台灣慣用詞）、亂碼修復或時間軸偏移需求，可搭配純瀏覽器本機處理的 [SrtPad 繁體版](https://srtpad.com/zh-Hant)。
- **[Greasy Fork 安裝頁](https://greasyfork.org/zh-TW/scripts/610815)** ｜ **[一鍵安裝腳本 (Raw)](https://raw.githubusercontent.com/kirinse/lwltv-subtitle-lookup/main/lwltv-subtitle-lookup.user.js)**

---

## English

A minimal (`~150 lines`, `@grant none`, zero background requests) MIT-licensed Tampermonkey / Violentmonkey userscript that adds a lookup pill next to movie and TV show titles on **Douban**, **IMDb**, **TMDB**, and **Rotten Tomatoes** to search Chinese & bilingual (EN/ZH) subtitles on [lwlTV](https://www.lwltv.com).

- **Exact ID resolution**: extracts canonical Douban numeric IDs, lowercase IMDb `tt` IDs, or canonical TMDB URLs instead of relying on fuzzy translated titles.
- **Locale-aware routing**: routes `zh-TW`, `zh-HK`, `zh-MO`, and `zh-Hant` browsers to [`https://big5.lwltv.com`](https://big5.lwltv.com) and others to [`https://www.lwltv.com`](https://www.lwltv.com).
- **Direct install**: **[Greasy Fork](https://greasyfork.org/en/scripts/610815)** or **[Install via Raw GitHub](https://raw.githubusercontent.com/kirinse/lwltv-subtitle-lookup/main/lwltv-subtitle-lookup.user.js)**. Need to fix encoding or timing locally? Pair with browser-local subtitle tools at [SrtPad](https://srtpad.com).

## License

[MIT](LICENSE)

# Topos

「Topos」個人品牌官網，主題聚焦於**植物養護**與**生活思考**（繁體中文），以 [Astro](https://astro.build/) 靜態網站架構打造，並透過 GitHub Actions 自動部署至 GitHub Pages：

- 線上網址：`https://tzujyu-ui.github.io/Topos/`
- RSS Feed：`https://tzujyu-ui.github.io/Topos/rss.xml`
- Sitemap：`https://tzujyu-ui.github.io/Topos/sitemap-index.xml`

---

## 專案架構

```text
Topos/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages 自動建置與部署工作流程
├── public/
│   ├── favicon.svg             # 網站圖示（深綠 #2F4A3A × 米白 #F7F4EC）
│   └── robots.txt              # 搜尋引擎索引與 Sitemap 宣告
├── src/
│   ├── consts.ts               # 全站標題、簡介、文章分類與查詢函式
│   ├── content.config.ts       # Astro Content Layer 文章集合與 Schema 定義
│   ├── content/
│   │   └── posts/
│   │       ├── _template.md    # 新文章範本（底線開頭，不會被發布）
│   │       └── *.md            # 正式文章 Markdown 檔案
│   ├── data/
│   │   └── site-copy.ts        # 全站文案與資源／選物清單資料
│   ├── pages/
│   │   ├── index.astro         # 首頁
│   │   └── rss.xml.js          # RSS 2.0 訂閱端點
│   └── utils/
│       └── url.ts              # 統一處理 /Topos 子路徑與結尾斜線的工具函式
├── astro.config.mjs            # Astro 設定（site、base: '/Topos'、sitemap）
├── package.json
└── tsconfig.json
```

> **子路徑提醒**：本專案部署在 `/Topos` 子路徑下，所有站內連結與 `public/` 靜態資源路徑請一律透過 `src/utils/url.ts` 提供的 `url()` 產生，避免路徑缺少 `/Topos` 或出現雙斜線。

---

## 如何新增文章

1. 複製文章範本 `src/content/posts/_template.md`，重新命名為英文小寫連字號檔名，例如：
   ```text
   src/content/posts/monstera-winter-care.md
   ```
   檔名（不含 `.md`）即為文章的 `id` 與網址路徑：`/Topos/posts/monstera-winter-care/`。
   （凡是以底線 `_` 開頭的檔案皆會被內容集合自動忽略。）

2. 填寫 frontmatter 欄位：

   | 欄位 | 必填 | 型別／說明 |
   | --- | --- | --- |
   | `title` | 是 | 文章標題（字串） |
   | `description` | 是 | 文章摘要，顯示於文章列表與 RSS（字串） |
   | `pubDate` | 是 | 發布日期，建議 `YYYY-MM-DD` |
   | `updatedDate` | 否 | 修訂日期 |
   | `category` | 是 | 僅限 `'植物養護'`、`'生活隨筆'` 或 `'旅遊札記'` |
   | `tags` | 否 | 標籤陣列，預設 `[]` |
   | `featured` | 否 | 是否設為首頁精選，預設 `false` |
   | `cover` | 否 | 封面圖相對路徑（例如 `../../assets/posts/<slug>/cover.jpg`） |
   | `coverAlt` | 否 | 封面圖替代文字（無障礙與 SEO 說明） |
   | `draft` | 否 | 草稿開關，設為 `true` 時不會發布至網站與 RSS，預設 `false` |

3. 插入圖片建議：
   - 封面圖（`cover`）與文內圖片建議存放於 `src/assets/posts/<文章slug>/`，並以**相對路徑**引用，讓 Astro 在建置階段自動最佳化圖片並正確加上 `/Topos/` 路徑前綴。
4. 完成後將 `draft: true` 改為 `draft: false`（或移除該行），執行 `npm run build` 確認 Schema 驗證無誤。

---

## 本地開發與預覽指令

環境需求：Node.js `>= 22.23.4`（或 Node 24 LTS）與 npm。

```bash
# 1. 安裝相依套件
npm install

# 2. 啟動本地開發伺服器（預設網址：http://localhost:4321/Topos/）
npm run dev

# 3. 執行正式靜態建置（輸出至 dist/）
npm run build

# 4. 本地預覽正式建置結果（確認 /Topos/ 子路徑與 RSS / Sitemap）
npm run preview
```

---

## GitHub Actions 自動部署流程

本專案已內建 `.github/workflows/deploy.yml`：

- **觸發時機**：每次推送（`push`）至 `main` 分支，或在 GitHub Actions 頁面手動點擊 **Run workflow**（`workflow_dispatch`）。
- **流程說明**：
  1. `build` 工作使用 `actions/checkout@v4` 簽出程式碼，並以 `withastro/action@v6` 自動安裝相依套件、執行 `npm run build` 與上傳 GitHub Pages 建置產物。
  2. `deploy` 工作使用 `actions/deploy-pages@v4` 將靜態檔案部署至 `github-pages` 環境。

### 首次啟用 GitHub Pages 設定步驟

將程式碼推送至 `https://github.com/tzujyu-ui/Topos` 的 `main` 分支前（或推送後），請在 GitHub 儲存庫完成以下一次性的設定：

1. 開啟儲存庫頁面，進入上方選單 **Settings**。
2. 在左側欄點選 **Pages**。
3. 於 **Build and deployment → Source** 下拉選單中選擇 **GitHub Actions**（不要選擇 Deploy from a branch）。
4. 之後每次推送到 `main` 分支，GitHub Actions 便會自動建置並更新 `https://tzujyu-ui.github.io/Topos/`。

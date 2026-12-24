---
name: publish-post
description: >-
  Topos 個人品牌官網固定發文工作流（支援 /publish-post 或 /run-workflow publish-post 呼叫）。
  從 Google Drive 收件匣（1CseuYHn3_kV_353eoeypbRTDp8XER2o0）讀取最新文字筆記與照片，以自然無翻譯腔的繁體中文潤飾並補齊
  frontmatter，將圖片壓縮至寬度 1200px 以內後寫入 Astro 文章，啟動本地預覽驗證，並在「人工確認煞車」停下等待使用者回覆「確認發佈」；
  確認後才推送 GitHub 上線並將已處理素材移至同層的 done 資料夾歸檔。
---

# Topos 固定發文工作流（`publish-post`）

凡是使用者以 `/publish-post`、`/run-workflow publish-post` 或要求執行 `publish-post` 工作流時，必須嚴格按照以下 6 個步驟依序執行。

## 固定常數與專案定位

- **Google Drive 收件匣（`Inbox`）**：
  - URL：`https://drive.google.com/drive/folders/1CseuYHn3_kV_353eoeypbRTDp8XER2o0`
  - Folder ID：`1CseuYHn3_kV_353eoeypbRTDp8XER2o0`
  - 同層父資料夾（`TOPOS/`，用來放置同層 `done` 資料夾）：`1BIEAkOXaPovf5Ec9Hi93llUldVe5tl7i`（執行步驟 6 時仍以 `gdrive readonly info --json` 讀取實際 `parents[0]` 為準）。
- **本機專案路徑定位（`<repo_root>`）**：
  - 依序檢查當前工作目錄、`/home/antigravity/Topos`、`/home/antigravity/tzujyu-ui/Topos`，選擇包含 `astro.config.mjs`（且設定 `base: '/Topos'`）的目錄作為 `<repo_root>`。
  - 開始修改檔案前，先檢查 `git status` 確認工作樹乾淨，並執行 `git pull --ff-only origin main` 取得最新進度。
- **既有架構規範**：
  - 合法分類（`src/content.config.ts`）：僅限 `'植物養護'`、`'生活隨筆'`、`'旅遊札記'` 三者之一。
  - 不可修改 `_template.md`、`astro.config.mjs` 的 `site`/`base` 設定，也不可將原始下載檔或 Playwright 寫入專案。

---

## 步驟 1：讀取外部素材（Google Drive 收件匣）

1. 先確認 `gdrive` 登入狀態：
   ```bash
   gdrive auth status
   ```
   若未登入或憑證失效，依 `gdrive` skill 指示提示使用者重新連線後停止。
2. 列出收件匣內容：
   ```bash
   gdrive readonly ls 1CseuYHn3_kV_353eoeypbRTDp8XER2o0 --json
   ```
3. 挑選出最新的一批素材：
   - **文字筆記**：優先尋找 `.txt`、`.md` 檔案；若收件匣中放置的是原生 Google Docs（`application/vnd.google-apps.document`），以 `gdrive readonly export <FILE_ID> <tmp_dir>/<name>.md --format md` 匯出。
   - **照片**：所有 `image/*` 檔案（含 `.jpg`、`.jpeg`、`.png`、`.webp`、`.heic`、`.heif` 等）。
   - **子資料夾相容**：若收件匣頂層沒有文字筆記，但有子資料夾（排除名稱為 `done` 者），則依 `modifiedTime` 選取最新的一個子資料夾並讀取其中的筆記與照片（歸檔時則移動該子資料夾本身）。
   - **空收件匣處理**：若收件匣內沒有任何待處理的文字筆記與照片，直接告知使用者收件匣目前為空並結束流程。
4. 建立專案外的暫存目錄（例如 `/tmp/topos-inbox-<YYYYMMDD-HHMMSS>/raw/`），用 `gdrive readonly download <FILE_ID> --out <path>`（或 `export`）下載本次所有素材；**絕不可**把原始素材放進 Git repository。
5. **確實記錄本次處理的所有 Drive `fileId` 與檔名清單**（若來自子資料夾則記錄該子資料夾 ID），供步驟 6 歸檔使用，避免誤移之後才新增的檔案。

---

## 步驟 2：編輯潤飾

1. 完整閱讀文字筆記，並以 `view_file` 親自檢視下載的照片（若為 HEIC，可於步驟 3 壓縮成 JPG 後再以 `view_file` 檢視並微調對應段落與圖說）。
2. 以**自然、真誠、沒有 AI 翻譯腔與說教感**的台灣繁體中文潤飾為完整文章：
   - 忠於原筆記的觀察、經驗與事實，**不杜撰**原稿與照片沒有佐證的品種名、地名、價格或細節。
   - 保留 Topos 溫潤克制的語氣與感官細節（光影、氣味、觸感、節奏）。
   - **禁用生硬句式**：避免「讓我們」「你應該」「進行一個」「被…所…」「在…的過程中」「不僅如此」「總而言之」或說教式大道理結尾。
3. 規劃文章資訊與 Frontmatter（完全符合 `src/content.config.ts`）：
   - **`slug`**：簡短語意化英文小寫連字號檔名（例如 `winter-fern-humidity`），將決定網址 `/Topos/posts/<slug>/`。
   - **`title`**：自然貼切，**嚴禁出現驚嘆號**（不可包含 `!` 或 `！`）。
   - **`description`**：45～90 字簡短摘要（亦避免驚嘆號），用於文章列表卡片、SEO 與 RSS。
   - **`pubDate`**：`YYYY-MM-DD`（依筆記記錄日期或當日日期）。
   - **`category`**：從 `'植物養護'`、`'生活隨筆'`、`'旅遊札記'` 中擇一。
   - **`tags`**：2～5 個自然的繁體中文 SEO 關鍵詞標籤。
   - **`featured`**：預設 `false`（除非使用者明確指定精選）。
   - **`cover` / `coverAlt`**：若有照片，挑選最具代表性的一張作為封面相對路徑 `../../assets/posts/<slug>/01-xxx.jpg`，並撰寫自然簡潔的 `coverAlt`（注意：`src/pages/posts/[id].astro` 會自動把 `cover` 與 `coverAlt` 渲染於文章頁頂端及圖說）。
   - **`draft`**：`false`。

---

## 步驟 3：圖片壓縮與 Astro 排版

1. 若本次素材含照片，執行本工作流內建腳本將照片壓縮並縮放至 **寬度 `1200px` 以內**（自動轉正 EXIF 方向、轉 sRGB、移除 GPS 等隱私中繼資料，並自動處理 `.HEIC`/`.HEIF`）：
   ```bash
   node <repo_root>/.agents/skills/publish-post/scripts/process-images.mjs \
     --in /tmp/topos-inbox-<YYYYMMDD-HHMMSS>/raw \
     --out <repo_root>/src/assets/posts/<slug> \
     --max-width 1200 \
     --quality 82
   ```
   - 檢查腳本回傳的 JSON 清單，確認每張圖的 `width <= 1200`。
   - 以 `view_file` 檢視輸出後的 JPG，確認方向、色彩與畫質皆無異常；可視需要將檔名重新命名為更清楚的語意化小寫連字號名稱（如 `01-cover.jpg`、`02-leaf-texture.jpg`）。
2. 將潤飾後的文章存成 `<repo_root>/src/content/posts/<slug>.md`（若有雙欄圖組或寬幅版面需求，亦可使用 `.mdx` 並引入 `src/components/media/Figure.astro`、`PhotoGrid.astro`）：
   - 正文僅使用 `##`、`###` 標題層級（`#` 保留給頁面主標題）。
   - **文內圖片一律使用相對路徑**，讓 Astro 自動最佳化並加上 `/Topos/` 子路徑前綴：
     ```markdown
     ![窗邊散射光下的龜背芋新葉](../../assets/posts/<slug>/02-leaf-light.jpg)
     ```
     **嚴禁**使用 `/images/...` 等根路徑寫法，避免 `/Topos/` 子路徑部署斷圖。
   - **避免封面圖重複**：已設為 frontmatter `cover` 的圖片，正文內不要再重複放置。

---

## 步驟 4：本地建置與預覽驗證

1. 在 `<repo_root>` 執行正式建置，確認零報錯（exit code `0`）：
   ```bash
   npm run build
   ```
2. 靜態檢查產出結果 `dist/posts/<slug>/index.html`：
   - 確認文章 `title` 不含 `!` 或 `！`。
   - 確認頁內所有 root-relative 連結與圖片 `src` / `srcset` 皆以 `/Topos/` 開頭，且每個目標檔案都實際存在於 `dist/`。
   - 確認新文章已正確出現在 `dist/posts/index.html` 與對應分類頁（`plant-care` / `life-notes` / `travel-notes`）。
3. 確認本地預覽伺服器（port `4321`）：
   - 先檢測既有伺服器是否已運作：
     ```bash
     curl -s -o /dev/null -w '%{http_code}\n' http://localhost:4321/Topos/posts/<slug>/
     ```
   - 若回傳非 `200`（伺服器尚未啟動），以 `run_command` 搭配 `IsDaemon: true` 啟動預覽伺服器（若已在執行中則**切勿**重複啟動以免埠號衝突）：
     ```bash
     npm run preview -- --host 0.0.0.0 --port 4321
     ```
   - 再次以 `curl` 確認 `http://localhost:4321/Topos/posts/<slug>/` 與文內圖片 URL 均回傳 `HTTP 200`。
4. 建立或更新 `Topos 本地預覽.url.json` Artifact（設 `UserFacing: true`），將 `url` 指向 `http://localhost:4321/Topos/posts/<slug>/`，供使用者直接點擊預覽。

---

## 步驟 5：人工確認煞車（強制停頓點）

> [!IMPORTANT]
> **此步驟為硬性煞車點。** 完成步驟 4 後必須立即停下來向使用者回報並等待回覆；**嚴禁**在收到「確認發佈」前執行任何 `git add`、`git commit`、`git push` 或 Google Drive `mutate`（建立資料夾／移動檔案）指令。

回覆使用者時請條列以下項目：
1. **已處理的 Drive 素材清單**（文字檔名、照片張數與原檔名）。
2. **文章資訊摘要**：標題（確認無驚嘆號）、摘要、分類、標籤、檔名（`<slug>.md`）。
3. **圖片處理結果**：壓縮後張數、每張寬高（皆 ≤ `1200px`）與檔案大小，以及本地檔案連結。
4. **本地預覽確認**：說明本地建置與 `HTTP 200` 驗證通過，引導使用者透過 **Topos 本地預覽** 書籤卡片檢視文章與圖片（不要說伺服器跑在使用者本機）。
5. **明確發佈確認提示**：告知使用者「如需調整文字或圖片順序請直接跟我說；確認沒問題請回覆 **『確認發佈』**，我才會推送至 GitHub 上線並將收件匣素材歸檔至 `done`。」

若使用者提出修改需求，完成修改後重新執行步驟 4，並**再次停在步驟 5** 等待「確認發佈」。

---

## 步驟 6：推送上線與歸檔收尾（僅限收到「確認發佈」後執行）

當且僅當使用者明確回覆 **「確認發佈」** 時，依序執行：

1. **Git 提交與推送上線**：
   - 執行 `git status` 確認沒有多餘的暫存或未追蹤檔案。
   - 僅加入本次文章與圖片資產並提交推送（**不可 force-push**）：
     ```bash
     git add src/content/posts/<slug>.* src/assets/posts/<slug>/
     git commit -m "Publish post: <slug>"
     git push origin main
     ```
   - 追蹤 GitHub Actions 自動部署直到成功：
     ```bash
     SHA=$(git rev-parse HEAD)
     sleep 5
     RUN_ID=$(gh run list --repo tzujyu-ui/Topos --commit "$SHA" --json databaseId --jq '.[0].databaseId')
     gh run watch "$RUN_ID" --repo tzujyu-ui/Topos --exit-status --compact
     ```
   - 以 `curl` 驗證正式上線頁面回傳 `HTTP 200`：
     ```bash
     curl -s -o /dev/null -w '%{http_code}\n' "https://tzujyu-ui.github.io/Topos/posts/<slug>/?v=$RANDOM"
     ```
   - **保護機制**：若 `git push` 或部署失敗，**立刻中止**，不可移動 Google Drive 收件匣素材，並向使用者回報錯誤。
2. **歸檔收尾至 Google Drive 同層 `done` 資料夾**：
   - 查詢收件匣的父資料夾 ID（確保 `done` 建立在與 `Inbox` 同層的位置）：
     ```bash
     PARENT_ID=$(gdrive readonly info --json 1CseuYHn3_kV_353eoeypbRTDp8XER2o0 | jq -r '.parents[0]')
     ```
   - 檢查同層是否已有 `done` 資料夾：
     ```bash
     gdrive readonly ls "$PARENT_ID" --json
     ```
     尋找 `mimeType == "application/vnd.google-apps.folder"` 且名稱（不分大小寫）為 `done` 的項目；若不存在，自動建立：
     ```bash
     gdrive mutate mkdir "done" --parent "$PARENT_ID" --json
     ```
     取得 `<DONE_FOLDER_ID>`。
   - 將步驟 1 記錄的本次已處理素材（檔案或子資料夾）逐一移入 `done`（**嚴禁刪除或丟入垃圾桶**，亦不可動到未參與本次發佈的新檔案）：
     ```bash
     gdrive mutate mv <FILE_ID> <DONE_FOLDER_ID>
     ```
   - 以 `gdrive readonly ls 1CseuYHn3_kV_353eoeypbRTDp8XER2o0` 與 `gdrive readonly ls <DONE_FOLDER_ID>` 驗證所有已處理素材皆已移至 `done`。
3. **清理與最終回報**：
   - 刪除本機暫存目錄 `/tmp/topos-inbox-*`。
   - 回報使用者：正式文章連結 `https://tzujyu-ui.github.io/Topos/posts/<slug>/`、commit SHA，以及已歸檔至 `done` 資料夾的素材清單。

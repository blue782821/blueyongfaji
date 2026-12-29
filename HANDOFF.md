# Blue的AI用法集 網站交接文件（HANDOFF）

> **2026-12-25 架構已改（見 `docs/adr/0001-static-export-on-cloudflare.md`）：** 網站現在建置成純靜態檔（`out/`），放在 Cloudflare。唯一的伺服器程式是 `worker/` 裡的訂閱表單（`/api/newsletter`），名單存在 Cloudflare D1 資料庫 `yongfa-ji-subscribers`，不在 repo 裡、也沒有匯出的網址。`src/app/api/`、`src/lib/db.ts`、`src/lib/guard.ts`、`scripts/migrate.mjs`、`migrations/` 已移除（舊版在 git 歷史的 `checks` 分支）。下面提到 PostgreSQL、`DATABASE_URL`、資料表、`/api/*` 的段落描述的是舊站，留作搬資料時參考。訂閱表單要等另一支小程式上線（設定 `NEXT_PUBLIC_NEWSLETTER_ENDPOINT`）才會開。

- 網站名稱：Blue的AI用法集
- 目前正式網址：https://blueyongfaji.com（舊網址 https://yongfa-ji.apps.grok.bot 會自動跳轉過來）
- 目前的 repo：`blue782821/blueyongfaji`，內容更新送到這裡，不要再送到舊的 `yongfa-ji`
- 本文件對應的原始碼版本：Origin 儲存庫 `blue782821/yongfa-ji` 的分支 `cursor/yongfa-ji-site-f00c`，commit `73dd7fb1a844d3a1274063f0eb2ba80d5ac01180`（2026-12-25 09:05 台北時間，"Add two L1 productivity cases and restore newsletter A/B copy"）。已確認線上網站包含這個 commit 新增的兩篇案例與兩篇做法頁。
- 交接日期：2026-12-25

---

## 1. 框架與版本

| 項目 | 內容 |
| --- | --- |
| 框架 | Next.js（App Router，程式在 `src/app/`） |
| 語言 | TypeScript + React |
| 套件管理 | npm（有 `package-lock.json`） |
| 資料庫 | PostgreSQL（正式環境，由 `cursor-app.json` 宣告 `"database": "postgres"`）；本機開發沒有 `DATABASE_URL` 時改用內嵌的 PGlite |

`package.json` 宣告的版本（括號內為 `package-lock.json` 實際鎖定版本）：

- 正式依賴
  - `next`: `^15.5.31`（鎖定 15.5.31）
  - `react`: `^19.3.1`（鎖定 19.3.1）
  - `react-dom`: `^19.3.1`（鎖定 19.3.1）
  - `pg`: `^8.23.1`（鎖定 8.23.1）
  - `@electric-sql/pglite`: `^0.6.4`（鎖定 0.6.4）
- 開發依賴
  - `typescript`: `^5.8.3`（鎖定 5.8.3）
  - `@types/node`: `^26.6.12`
  - `@types/pg`: `^8.23.1`
  - `@types/react`: `^19.3.4`
  - `@types/react-dom`: `^19.3.0`

指令：

```bash
npm install
npm run dev        # 本機開發
npm run build      # 先跑內容檢查（scripts/content-check.mjs），再 next build（輸出到 out/）；舊版接著跑 node scripts/migrate.mjs 套用 migrations/
# （舊版的 npm start 已移除：現在是靜態檔，建置後的成品在 out/）
npm run typecheck  # tsc --noEmit
```

環境變數（只列名稱，值不在 repo 內，請在新主機自行設定）：

| 名稱 | 用途 |
| --- | --- |
| `DATABASE_URL` | 正式環境 PostgreSQL 連線字串。沒設定時本機用 PGlite（`.pglite/`）。 |
| `DATABASE_URL_UNPOOLED` | 選用。`scripts/migrate.mjs` 做資料庫遷移時優先使用的直連字串。 |
| `SITE_URL` | 選用。覆寫 canonical、sitemap、RSS 使用的網址。沒設定時預設 `https://blueyongfaji.com`（見 `src/lib/site.ts`）。 |
| `CURSOR_APP_ID` | 原本 Grok 託管平台注入的識別。有值且沒有 `DATABASE_URL` 時，正式執行會直接報錯，避免資料寫進暫時的本機資料庫。 |

---

## 2. 資料存放位置與資料庫結構

### 2.1 網站內容：全部是 repo 內的 JSON 檔（`data/`）

內容不存在資料庫，全部以 JSON 檔放在 repo，改內容就是改這些檔案再重新部署。

| 檔案 | 內容 | 交接時數量 |
| --- | --- | --- |
| `data/cases.json` | 案例文章（`/cases/<id>`） | 25 篇（L1 15、L2 6、L3 4） |
| `data/howtos.json` | 做法／常見問題問答頁（`/how-to/<slug>`，首頁稱「常見問題做法」） | 18 篇（L1 13、L2 4、L3 1） |
| `data/guides.json` | L1 入門章節（`/guides/why-use-ai`、`/guides/choose-first-ai`），內含 FAQ 區塊 | 2 篇（皆 L1） |
| `data/start-path.json` | `/start` 新手路徑 | 1 份 |
| `data/tools.json` | 工具目錄（`/tools/<slug>`） | 10 個 |
| `data/starter-pack.json` | NT$590「L1 新手 AI 實戰入門數位包」預告區塊文案與 Portaly 連結（目前 `portalyUrl: null`、`status: "coming-soon"`） | 1 份 |

型別定義在 `src/lib/content.ts`；上線前的內容檢查在 `scripts/content-check.mjs`（`npm run check:content`），允許的分類、等級、難度、來源平台定義在 `src/lib/site.ts`。

### 2.2 圖片

- `public/blue-avatar.jpg`：Blue 個人頭像（插畫：扛著 L2 廣播攝影機，2026-12-26 Blue 選定）
- `public/blue-logo-b.png`：小攝影機圖示（手機加到主畫面時用）
- `public/favicon-b.png`、`public/favicon.svg`：favicon
- `public/og.jpg`：社群分享圖（1200x630）；換圖時把 `src/app/layout.tsx` 裡的 `?v=` 加一，社群平台才會抓新圖
- `src/app/icon.png`、`src/app/apple-icon.png`：Next.js 自動產生的分頁圖示與 Apple 圖示

文章本身沒有內嵌圖片，案例以文字為主。

### 2.3 執行期資料：PostgreSQL

資料庫結構由 `migrations/` 依序建立，`scripts/migrate.mjs` 在 `npm run build` 時套用，並用 `schema_migrations` 表記錄已套用的檔案。

| 表 | 建立於 | 存什麼 |
| --- | --- | --- |
| `subscribers` | `001_init.sql` | 電子報訂閱者：`id`、`email`（唯一）、`source`（訂閱來源頁）、`created_at`（訂閱時間）。重複信箱不會再寫入。 |
| `analytics_events` | `001_init.sql` | （舊站遺留，程式已不使用）站內匿名事件：`event_type`（如 `page_view`、`newsletter_signup`）、`path`、`referrer`、`utm_source/medium/campaign/content/term`、`device`、`visitor_id`、`target_url`、`case_id`、`tool_slug`、`experiment_id`、`variant`、`created_at`。 |
| `ab_events` | `001_init.sql` | （舊站遺留，程式已不使用）A/B 測試事件：`experiment_id`、`variant`、`event_kind`（impression／conversion）、`visitor_id`、`created_at`。 |
| `ab_event_keys` | `002_ab_event_keys.sql` | （舊站遺留，程式已不使用）A/B 事件去重鍵：同一訪客在同一實驗的同一種事件只算一次（主鍵 `experiment_id, visitor_id, event_kind`）。 |
| `app_secrets` | `003_analytics_signing.sql` | （舊站遺留，程式已不使用）網站自己產生的內部簽章密鑰（`name`、`value`）。**這是機密資料，搬遷或備份資料庫時不要外流。** |
| `rate_limits` | `004_shared_rate_limits.sql` | 共用流量限制計數：`bucket_key`、`count`、`reset_at`。 |
| `schema_migrations` | `scripts/migrate.mjs` | 已套用的 migration 檔名。 |

相關 API：

- `POST /api/newsletter`：寫入 `subscribers`。

**重要：電子報訂閱名單與流量數據只存在正式環境的託管 PostgreSQL 裡，不在原始碼中。** 網站沒有匯出訂閱名單的 API 或頁面。搬主機時，除了程式碼，還要另外從原本的託管資料庫匯出資料（例如 `pg_dump`，或直接查 `subscribers` 表），否則訂閱名單與歷史流量會留在舊主機。

---

## 3. 目前運作中的排程與自動更新

### 3.1 網站本身

網站程式碼內**沒有**任何 cron、排程或自動更新工作。sitemap、RSS（`/feed.xml`）、`llms.txt` 都是在請求時依 `data/` 內容即時產生，新增文章後重新部署就會自動納入。

### 3.2 由 AI 機器人執行的排程（Grok Bot 例行任務，時間皆為台北時間）

| 負責機器人 | 排程名稱 | 頻率 | 備註 |
| --- | --- | --- | --- |
| 小生意站長藍 | Blue的AI用法集 每日自動經營 | 每天 09:00 左右 | 健康檢查、找題材、新增案例與做法頁、SEO／內部連結優化 |
| 小生意站長藍 | Blue的AI用法集 每週選題交辦 | 每週一、四 10:00 左右 | 把網站內容交辦成影片題目 |
| 小生意站長藍 | Blue的AI用法集 每週一週報 | 每週一 10:30 左右 | 使用者正考慮暫停，併入 CEO 整合週報 |
| Grok 藍CEO | Blue的AI用法集 每週一 CEO 變現與進度總檢 | 每週一 10:00 左右 | 已調整為單一整合週報 |
| AI 社群經營藍 | Blue的AI用法集每週三平台數據統計（週一 09:30） | 每週一 09:30 左右 | 使用者正考慮暫停，併入 CEO 整合週報 |

過去每日經營是把修改交給雲端代理，提交到 Origin 分支 `cursor/yongfa-ji-site-f00c` 後自動發布。搬到自己的網域後，改成把修改送到 GitHub 的 `yongfa-ji` repo，部署方式依新主機設定。

---

## 4. 平常新增一篇文章的步驟與格式

### 4.1 新增案例（`/cases/<id>`）

1. 在 `data/cases.json` 陣列新增一筆物件。`id` 用英文 kebab-case，會成為網址 `/cases/<id>`。
2. `category` 只能是：`工作效率`、`程式開發`、`內容創作`、`自動化流程`、`學習與研究`、`生活應用`。
3. `level` 只能是 `"L1"`、`"L2"`、`"L3"`（見第 5 節）。
4. `difficulty` 只能是 `"入門"`、`"進階"`、`"高手"`（這是舊的難度標籤，和 L1–L3 分開判斷）。
5. 必填來源欄位：`sourcePlatform`（`"X"` 或 `"Reddit"`）、`sourceAuthor`、`sourceUrl`。
6. `tools` 內的工具名稱要能對應到工具頁，對照表在 `src/lib/content.ts` 的 `TOOL_ALIASES`（例如 `"Claude Code"` 對應 `claude`）。
7. 若有對應的做法頁，把案例 `id` 加進 `data/howtos.json` 該做法的 `caseIds`。
8. 驗證後提交並部署。sitemap、RSS、`llms.txt` 會自動納入新案例。

案例欄位（型別 `UseCase`）：`id`、`title`、`summary`、`category`、`tools`、`difficulty`、`level`、`timeSaved`（字串或 `null`）、`problem`、`steps`（字串陣列）、`promptExample`（選填）、`tips`（字串陣列）、`sourcePlatform`、`sourceAuthor`、`sourceUrl`、`sourceDate`（選填，`YYYY-MM-DD`）、`publishedDate`（`YYYY-MM-DD`）、`tags`（字串陣列）。

最小範例（取自站上實際案例，內容已縮短）：

```json
{
  "id": "chatgpt-5-step-resume-tailoring-prompt",
  "level": "L1",
  "title": "用 ChatGPT 五步驟拆解職缺需求、改寫客製化履歷：從找出落差到精修表達",
  "summary": "整理自 Reddit r/ChatGPT 的五步驟提示詞流程……",
  "category": "工作效率",
  "tools": ["ChatGPT"],
  "difficulty": "入門",
  "timeSaved": null,
  "problem": "海投同一份履歷很難打中不同職缺的重點……",
  "steps": ["準備現有履歷與目標職缺說明……", "第一步（拆解職缺）……"],
  "promptExample": "我準備應徵一個職缺……",
  "tips": ["絕對不要照單全收 AI 幫你補進去的經歷……"],
  "sourcePlatform": "Reddit",
  "sourceAuthor": "r/ChatGPT",
  "sourceUrl": "https://www.reddit.com/r/ChatGPT/comments/1rig39o/resume_optimization_for_job_applications_prompt/",
  "sourceDate": "2026-02-01",
  "publishedDate": "2026-12-25",
  "tags": ["ChatGPT", "履歷優化", "求職", "提示詞", "工作效率"]
}
```

### 4.2 新增做法／常見問題頁（`/how-to/<slug>`）

在 `data/howtos.json` 新增一筆。欄位（型別 `HowTo`）：`slug`、`level`、`question`、`summary`、`intro`、`caseIds`（對應案例 id 陣列，必須存在）、`steps`（字串陣列）。

```json
{
  "slug": "chatgpt-tailor-resume-to-job",
  "level": "L1",
  "question": "如何用 ChatGPT 針對不同職缺客製化改寫履歷，又不怕被亂編經歷？",
  "summary": "先拆解職缺、盤點現有履歷、找出落差，再只用真實經歷改寫……",
  "intro": "只叫 AI「幫我優化履歷」，容易被寫進沒做過的經歷。……",
  "caseIds": ["chatgpt-5-step-resume-tailoring-prompt"],
  "steps": ["準備現有履歷和目標職缺說明……", "……"]
}
```

舊網址 `/howto`、`/howtos` 已在 `next.config.ts` 轉到 `/how-to`。

### 4.3 入門章節（`/guides/<slug>`）

在 `data/guides.json` 編輯。欄位（型別 `Guide`）：`slug`、`type`、`level`、`order`、`title`、`seoTitle`、`description`、`audience`、`readingTimeMinutes`、`publishedDate`、`summary`、`sections`（每段有 `id`、`heading`、`blocks`）、`sources`。

`blocks` 可用的 `type`：`paragraph`、`list`、`table`、`faq`（`items` 為 `question`／`answer`，會輸出 FAQPage 結構化資料）、`prompt`、`caseLinks`、`internalLinks`、`sourceLink`、`newsletterCta`。

### 4.4 工具目錄（`/tools/<slug>`）

編輯 `data/tools.json`。欄位（型別 `Tool`）：`slug`、`name`、`officialUrl`、`description`、`pricing`、`pricingCheckedDate`、`pricingSource`、`category`、`isAffiliate`、`affiliateUrl`。`isAffiliate` 預設 `false`；只有改成 `true` 且填了 `affiliateUrl`，頁面才會改用聯盟連結並顯示揭露文字。新增工具名稱時，也要在 `TOOL_ALIASES` 加上對應。

### 4.5 圖片

文章不需要配圖。若要換品牌圖片，替換 `public/` 與 `src/app/icon.png`、`src/app/apple-icon.png` 的同名檔案。

### 4.6 驗證

```bash
node -e 'JSON.parse(require("fs").readFileSync("data/cases.json","utf8")); JSON.parse(require("fs").readFileSync("data/howtos.json","utf8")); console.log("json ok")'
npm install
npm run typecheck
npm run build
# 成品在 out/，推到 main 後由 Cloudflare 發布
```

`npm run build` 的第一步是內容檢查：缺必填欄位、分類或等級寫錯、來源連結不是 `https://`、日期不存在、id 重複、指到不存在的案例，都會讓建置停下並列出檔名、哪一筆、哪個欄位。改完資料可以先跑 `npm run check:content`。需要 Node 22.18 以上。啟動後仍請實際打開新頁面確認顯示正常，並檢查 `/sitemap.xml` 是否已包含新網址。

---

## 5. 文章等級 L1、L2、L3 的分級標準

分級依「操作門檻與寫法切角」判斷，不沿用舊的難度標籤 `difficulty`（入門／進階／高手）。程式中的欄位值就是字串 `"L1"`、`"L2"`、`"L3"`，定義在 `src/lib/content.ts` 的 `LEVELS`，`/llms.txt` 也公開列出同樣標準。

| 等級 | 站上名稱 | 篩選器文字 | 分級標準 |
| --- | --- | --- | --- |
| `L1` | 入門新手 | L1 入門新手（推薦先看） | 完全不懂 AI、還在挑工具。打開網頁對話、貼上文字或檔案就能完成，不需要寫程式或終端機。站上說明：「第一次用 AI？從這裡開始，打開網頁就能用。」 |
| `L2` | 進階 Vibe Coding | L2 進階 Vibe Coding | 用過 AI 對話，開始用 Vibe Coding 工具（如 Claude Code、Cursor、Codex）讓 AI 動手做東西，或把一件重複的事做成單一自動化工作流（如 n8n）。 |
| `L3` | 老手多 AI 協作 | L3 老手多 AI 協作 | 已經熟悉 AI，讓多個 AI 或代理分工協作、多步驟自主排程、定時自動工作，並搭配人工審核佇列。 |

`level` 欄位同時用在案例（`cases.json`）、做法頁（`howtos.json`）、入門章節（`guides.json`）與新手路徑（`start-path.json`）。

交接時數量：案例 25 篇（L1 15、L2 6、L3 4）；做法頁 18 篇（L1 13、L2 4、L3 1）；入門章節 2 篇（皆 L1）。

---

## 6. 目前 SEO 數據查看來源

- **Google Search Console：沒有接上。** 程式碼中沒有 Google 驗證 meta 標籤或驗證檔，線上首頁也沒有驗證標記，經營紀錄中也沒有任何 Search Console 數據。
- **其他第三方分析（Google Analytics、Plausible 等）：沒有接上。** 頁面沒有載入外部分析腳本。
- **站內自製的流量統計（`/stats`、`/api/events`、`/api/ab`）和電子報文案 A/B 測試已在 2026-12-25 移除**，搬到 Cloudflare 後改看 Cloudflare Web Analytics（不用 cookie、不記錄個人）。舊站那套從來沒人讀得到數字（經營機器人沒有權杖，每日紀錄都是 401）。資料表 `analytics_events`、`ab_events`、`ab_event_keys`、`app_secrets` 是舊站留下來的，只存在舊站的資料庫；這個 repo 已經沒有 `migrations/`，也不再建這些表。
- **SEO 本身靠站內設定：** 每頁 canonical 與 Open Graph（`src/lib/seo.ts`）、`/sitemap.xml`（`src/app/sitemap.ts`）、`/robots.txt`（`src/app/robots.ts`）、RSS `/feed.xml`、給 AI 搜尋用的 `/llms.txt`、JSON-LD 結構化資料（WebSite、Organization、BreadcrumbList、FAQPage 等）。
- 建議搬到自己的網域後，在 Google Search Console 新增新網域資源並提交 `/sitemap.xml`，之後 SEO 數據（曝光、點擊、查詢字詞、收錄狀態）以 Search Console 為準，站內流量以 Cloudflare Web Analytics 為準。

---

## 7. 部署注意事項（搬到自己的網域時）

1. 準備一個 PostgreSQL 資料庫，設定 `DATABASE_URL`，執行 `npm run build`（會自動套用 `migrations/`）。
2. 設定 `SITE_URL`（新網域）。
3. 從舊的託管資料庫匯出 `subscribers` 等資料並匯入新資料庫，否則訂閱名單會遺失。
4. 新站上線後，再把舊網址 `https://yongfa-ji.apps.grok.bot` 的每一頁設定自動跳轉到新網域對應頁面（依使用者指示，這一步之後才做）。
5. 本 repo 不含任何 `.env` 檔、金鑰或密碼。

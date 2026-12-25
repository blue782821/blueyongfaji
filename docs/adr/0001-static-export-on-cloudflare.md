# 0001 網站輸出成純靜態檔，放在 Cloudflare

日期：2026-12-25　狀態：採用

## 背景

網站原本是 Next.js 伺服器程式加 PostgreSQL，架在 Grok 的託管平台。要搬到 Cloudflare 免費方案（每次運算 CPU 上限 10 毫秒、每天 10 萬次請求；靜態檔不經過程式、不吃運算額度）。

盤點後，87 個路由裡只有 8 個需要伺服器：自製統計和 A/B 測試 4 個（工單 06 拿掉）、搜尋／RSS／llms.txt 3 個（工單 05 改成建置時產生或在瀏覽器裡做）、訂閱表單 1 個。

## 決定

`next.config.ts` 設 `output: "export"`，建置結果是 `out/` 裡的靜態檔，用 Cloudflare Workers 的靜態檔功能提供（`wrangler.jsonc` 的 `assets`）。唯一的伺服器程式是 `worker/` 裡的訂閱表單，只有 `/api/*` 會經過它。Cloudflare 連 GitHub repo，推上去就自動建置發布。

- 舊網址轉址：`public/_redirects`
- workers.dev 網址不給收錄：`public/_headers`
- 訂閱表單：同一個 Worker 裡的小程式 `worker/`（`/api/newsletter`，只收 POST、只寫不讀）加 Cloudflare D1 資料庫 `yongfa-ji-subscribers`（工單 04）。表單送到同網域，不用另外設定網址

## 沒選的路

- **vinext**（Cloudflare 主推）：官方標示 beta，內容網站用不到它的功能。
- **OpenNext**：官方已降為「已經在用的人」的路；整站跑在程式裡，會吃 10 毫秒的運算上限。
- **從本機用指令工具發布**：要在本機存發布金鑰。改由 Cloudflare 直接讀 GitHub，本機不放金鑰。

## 代價

- 不能再有伺服器端功能（登入、學習進度等）。之後要做，另外寫小程式或重新評估。
- 搜尋結果要靠瀏覽器的 JavaScript 才出現。
- 轉址由 Cloudflare 處理，本機 `next dev` 不會轉。
- 內容更新要重新建置才會上線（推到 GitHub 後自動進行）。
- 推到 `main` 就會自動發布。`npm run build` 本身就是關卡（內容檢查 → 測試 → 產生靜態檔 → 整站檢查），任何一步沒過建置就失敗、不發布。但關卡寫在 repo 裡，能推 `main` 的人也改得掉它；保護區檔案（見 `ZONES.md`）要靠 GitHub 的分支保護才擋得住（工單 07）。
- 發布用的 wrangler 沒有鎖版本，每次建置抓當下最新版（之後裝進 devDependencies 再鎖）。
- 正式網域接上後，workers.dev 網址仍然開著（只是不給收錄）。在設定 `SITE_URL` 之前，canonical 和 sitemap 都還指向舊站網址。
- `SITE_URL` 是在建置時寫進靜態檔的，要設在 Cloudflare 的 **Build variables**（Settings → Build），設成執行期變數不會生效；改了之後要重新建置。
- 資料表不會自動建立：`worker/schema.sql` 要手動貼到 Cloudflare 後台 D1 的 Console 執行（2026-12-25 已建）。改表結構時要記得兩邊一起改。
- 非正式分支的預覽版和正式版共用同一個名單資料庫（`wrangler.jsonc` 只有一組綁定）。能推任何分支的人，就能讓連得到名單的程式跑起來；保護名單要連預覽建置一起管（工單 07）。
- 防灌水的計數用來源 IP 的 SHA-256 當鍵，沒有加密鑰，理論上可以窮舉還原 IPv4；靠「最多留到下一次有人送表單」降低風險。要更嚴謹得在 Cloudflare 放一把密鑰。
- 本機 `npm run dev` 沒有 `/api/newsletter`，訂閱只能看測試或在預覽站試。

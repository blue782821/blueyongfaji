# Blue的AI用法集

繁體中文 AI 用法收集站。內容放在 `data/`，新增案例不必改頁面程式。

原始碼在公開 repo `blue782821/blueyongfaji`。推到 `main` 後 Cloudflare 會自動建置發布；`main` 有保護規則，保護區的改動要 Blue 核可（見 `ZONES.md` 和 `.github/CODEOWNERS`）。

改任何東西之前先看 `ZONES.md`：哪些可以自由改、哪些要過檢查、哪些不能碰。

## 新增案例

1. 在 `data/cases.json` 新增一筆物件。`id` 使用英文 kebab-case，會成為網址 `/cases/<id>`。
2. `category` 必須是：工作效率、程式開發、內容創作、自動化流程、學習與研究、生活應用。
3. 必填來源欄位：`sourcePlatform`、`sourceAuthor`、`sourceUrl`。
4. 若案例對應某個問題頁，把案例 `id` 加進 `data/howtos.json` 的 `caseIds`。
5. 重新部署網站。sitemap、RSS、`llms.txt` 會自動納入新案例。

## 新增或更新工具

編輯 `data/tools.json`。`isAffiliate` 預設 `false`。只有改成 `true` 且填了 `affiliateUrl` 時，頁面才會改用聯盟連結並顯示揭露文字。

## 本機執行

```bash
npm install
npm run dev
```

`npm run build` 會把整站輸出成靜態檔到 `out/`，推到 GitHub 後由 Cloudflare 自動建置發布（做法和原因見 `docs/adr/0001-static-export-on-cloudflare.md`）。正式網址是 `https://blueyongfaji.com`（舊網址 `https://yongfa-ji.apps.grok.bot` 會自動跳轉過來）。

## 訂閱表單

- 程式在 `worker/`：`/api/newsletter` 只收 POST，把信箱寫進 Cloudflare D1 資料庫 `yongfa-ji-subscribers`，並寄出確認信。讀者打開信裡的連結（`/api/newsletter/confirm`）後，才會加進 Resend 的電子報名單，並收到歡迎信。沒有讀出名單的網址，要看名單只能進 Cloudflare 或 Resend 後台。
- 確認信和歡迎信的內容在 `worker/emails.mjs`。每週的電子報在 Resend 後台用 Broadcasts 寄，退訂由 Resend 處理。
- 寄件人設在 `wrangler.jsonc`。`RESEND_API_KEY`（要 Full access，因為要新增聯絡人）和 `RESEND_SEGMENT_ID` 在 Cloudflare 後台設成 Secret，不進 repo。少了任何一個，信箱會存下來，但讀者會看到「目前無法寄出確認信」。
- 有人確認訂閱時，會寄一封通知到 `wrangler.jsonc` 的 `NEWSLETTER_NOTIFY_TO`，只寫累計人數，不寫讀者的信箱。一天最多 10 封（台北時間）。程式在 `worker/notify.mjs`。
- Resend 免費方案每天能寄 100 封單封信（確認信、歡迎信和站長通知），也就是一天約 45 位新訂閱者；群發不算在內。
- 資料表結構在 `worker/schema.sql`。它不會自動套用：改了之後要把 SQL 貼到 Cloudflare 後台 → D1 → `yongfa-ji-subscribers` → Console 執行。
- 本機 `npm run dev` 沒有這支程式，表單送出會失敗。行為看 `test/newsletter.test.mjs`（用記憶體資料庫，不碰正式名單）。
- `worker/`、`wrangler.jsonc` 是保護區：改動會直接影響訂閱者的信箱。

## 上線前檢查

- `npm run check:content`：內容檢查（`npm run build` 的第一步也會跑）
- `npm run check:site -- <網址>`：整站檢查，對 2026-12-25 的基準比對每一頁；`<網址>` 也可以給建置輸出的資料夾 `out`
- `npm test`

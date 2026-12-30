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

## 每天的最新消息

只改 `data/news.json`，每天加一筆，首頁「AI 快報」顯示最新一天，`/news` 依日期由新到舊列出全部。超過 3 天沒有新的一筆，首頁那一區會自動收起來，`/news` 照常顯示

```json
{
  "date": "2026-12-30",
  "headline": {
    "id": "claude-desktop-fraud-test-removed",
    "company": "Anthropic",
    "art": "垃圾桶",
    "title": "26 個字以內",
    "body": ["每一句放一項，最多 4 句", "每句 45 個字以內"],
    "why": "跟你有什麼關係，40 個字以內",
    "sourceName": "Claude 說明中心",
    "sourceUrl": "https://原文網址",
    "sourceDate": "2026-12-29"
  },
  "briefs": [
    {
      "id": "chatgpt-sound-generation",
      "company": "OpenAI",
      "kind": "馬上可以試",
      "art": "喇叭",
      "title": "26 個字以內",
      "why": "跟你有什麼關係，40 個字以內",
      "sourceName": "OpenAI 更新紀錄",
      "sourceUrl": "https://原文網址",
      "sourceDate": "2026-12-23"
    }
  ]
}
```

- 每天 1 則頭條，快訊 3 到 5 則，沒有夠好的就少放，不要硬湊
- 快訊的 `kind` 只能填：`馬上可以試`（讀者今天就能用）、`跟錢有關`（價格、額度、方案）、`先知道就好`（其他），頭條不用填
- `art` 是這一則的配圖，從下面的圖庫挑最接近的一張，同一天每一則要不一樣，不用自己畫圖或找照片
- `id` 用英文小寫加連字號，不能跟以前用過的重複
- `title` 要看得出是哪個產品，首頁不會另外標公司名稱
- 快訊照檔案裡的順序由上往下排，最多人用得到的放第一則
- 字數：中文一個字算 1，英文、數字、空格算半個
- `date` 是台北時間的今天，`sourceDate` 是原文的日期，不能早於 7 天前
- 文字用繁體中文，不用句號和分號，中文跟英文、數字之間空一格
- 同一頁更新紀錄裡有兩個不同的消息時，`sourceUrl` 各自加上那一段的 `#錨點`，不然會被當成重複
- 只能用這裡列的欄位，多寫或打錯名稱都會被擋
- 選填 `caseIds`：站上相關案例的 `id` 清單，會在 `/news` 變成「相關用法」連結
- 寫錯了不要偷偷改掉，改正內容之後加上 `"correction": { "date": "2026-12-31", "text": "原本寫成 12/14，正確是 12/15" }`

配圖圖庫：

| 名稱 | 什麼消息用 |
|---|---|
| `喇叭` | 音效、音樂 |
| `麥克風` | 語音模式、錄音、聽打 |
| `相框` | 產生圖片、修圖 |
| `場記板` | 產生影片、剪片 |
| `文件` | 寫作、摘要、試算表、簡報 |
| `對話框` | 聊天功能、記憶、客服 |
| `放大鏡` | 搜尋、深度研究、查證 |
| `機器人` | 代理人、自動幫你做事 |
| `火箭` | 新模型、新產品推出 |
| `寶箱` | 多了新功能或新工具可以用 |
| `禮物` | 免費、贈送、限時開放 |
| `錢幣` | 價格、方案、額度 |
| `手機` | 手機 App |
| `電腦` | 桌面版、瀏覽器 |
| `月曆` | 期限、排程、日期有關 |
| `鎖頭` | 隱私、安全、帳號保護 |
| `警示燈` | 當機、詐騙、要小心的事 |
| `垃圾桶` | 停用、下架、刪除 |

挑選標準：一般人用得到的優先，例如新功能、免費或付費的變化、隱私和安全。募資、論文、模型跑分，只有真的影響一般人才放。每一則都要自己打開原文看過，優先用官方原文，沒有官方原文才用新聞報導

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

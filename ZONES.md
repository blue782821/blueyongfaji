# 這個 repo 分三區

給所有會改這個 repo 的人和 AI（Grok、Claude）看。改之前先看你要動的檔案在哪一區。

推到 `main` 之後，Cloudflare 會跑 `npm run build`：內容檢查 → 測試 → 產生靜態檔 → 整站檢查。任何一步沒過，這次就不會發布，線上維持上一版。

## 內容區：可以自由改

| 路徑 | 內容 |
|---|---|
| `data/cases.json` | 案例 |
| `data/howtos.json` | 做法 |
| `data/guides.json` | 指南 |
| `data/tools.json` | 工具 |
| `data/start-path.json` | 新手路徑 |
| `data/news.json` | 最新消息，每天一筆，格式看 `README.md` |
| `public/` 裡的圖片 | 配圖 |

規則在 `README.md`。欄位缺漏、網址重複、連到不存在的項目，內容檢查會擋下來並告訴你哪一筆。

### 最新消息可以自己合併

只改 `data/news.json` 一個檔案的 PR，`npm run build` 全過之後 Grok 可以自己合併上線（Blue 2026-12-30 同意）

- PR 裡多了任何其他檔案，就照其他 PR 的規則等 Blue
- 政治、醫療、法律、投資題材，檢查會擋下來，先拿掉那一則，其他的照常更新，再把那一則貼到布告欄等 Blue 看
- 檢查沒有認出來、但你覺得屬於這四類的，一樣要先問

## 版面與 SEO 區：要 Blue 核可，而且要過整站檢查

| 路徑 | 內容 |
|---|---|
| `src/app/`、`src/components/`、`src/lib/` | 頁面、元件、樣式 |
| `src/app/sitemap.ts`、`robots.ts`、`feed.xml/`、`llms.txt/` | 給搜尋引擎和 AI 看的檔案 |

整站檢查會拿建置結果跟基準（`test/baseline/`）比：既有頁面不能消失，標題、內文、外部連結不能無故變動。真的要改既有頁面的文字，要在 `test/baseline/*.accepted.json` 寫明改了什麼、為什麼。

## 保護區：不要改，要改請找 Blue

| 路徑 | 為什麼 |
|---|---|
| `worker/` | 訂閱表單的後端，碰得到訂閱者的信箱 |
| `wrangler.jsonc` | 發布設定和資料庫連線 |
| `public/_headers`、`public/_redirects` | 全站的回應標頭和轉址 |
| `scripts/`、`test/` | 自動檢查本身 |
| `package.json`、`package-lock.json`、`.node-version`、`next.config.ts` | 建置指令和套件 |
| `ZONES.md`、`docs/adr/`、`.github/` | 這份規則、決策紀錄、GitHub 的核可設定 |
| `data/news-approved.json` | Blue 看過、同意上線的敏感題材消息，寫檢查訊息裡的核可碼，只有 Blue 可以加，內容改過就要重新核可 |
| `data/starter-pack.json` | 新手包的售價、購買連結、上架狀態。改了就等於開賣或改價 |

這一區的改動要 Blue 本人核可才能進 `main`。需要改的時候，把想改的內容和理由寫給 Blue，不要自己推。

## 絕對不要做的事

- 不要加任何讀出訂閱名單的程式或網址。
- 不要把金鑰、權杖、訂閱者的信箱寫進 repo。
- 不要為了讓檢查通過而改掉或關掉檢查。

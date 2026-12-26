// 確認信和歡迎信的內容。每封都有純文字版和 HTML 版，兩邊的字要一致。
const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const layout = (body) =>
  `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>` +
  `<body style="margin:0;background:#f6f6f3"><div style="max-width:560px;margin:0 auto;padding:32px 24px;background:#ffffff;color:#222222;font:16px/1.8 'PingFang TC','Microsoft JhengHei',sans-serif">${body}</div></body></html>`;

const p = (html) => `<p style="margin:0 0 18px">${html}</p>`;
const heading = (text) => `<p style="margin:28px 0 8px"><strong>${text}</strong></p>`;
const link = (url, text) => `<a href="${escapeHtml(url)}" style="color:#1f5c46">${text}</a>`;

export function confirmationEmail({ confirmUrl }) {
  return {
    subject: "請確認訂閱：Blue的AI用法集電子報",
    text: `你好，

有人用這個信箱訂閱了「Blue的AI用法集」電子報。如果是你，請打開下面的連結完成訂閱：

${confirmUrl}

確認後，你每週會收到一封信，內容是新手也能照著做的 AI 用法。每封信都可以一鍵退訂。

連結 7 天內有效。如果不是你訂閱的，不用理會這封信。沒有按確認，就不會收到電子報。

Blue
Blue的AI用法集
`,
    html: layout(
      p("你好，") +
        p("有人用這個信箱訂閱了「Blue的AI用法集」電子報。如果是你，請按下面的按鈕完成訂閱：") +
        `<p style="margin:0 0 24px"><a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:12px 28px;border-radius:6px;background:#1f5c46;color:#ffffff;text-decoration:none">確認訂閱</a></p>` +
        p("確認後，你每週會收到一封信，內容是新手也能照著做的 AI 用法。每封信都可以一鍵退訂。") +
        p("連結 7 天內有效。如果不是你訂閱的，不用理會這封信。沒有按確認，就不會收到電子報。") +
        p("Blue<br>Blue的AI用法集"),
    ),
  };
}

export function welcomeEmail({ siteOrigin, unsubscribeUrl }) {
  const page = (path) => `${siteOrigin}${path}?utm_source=newsletter&utm_medium=email&utm_campaign=welcome`;
  const why = page("/guides/why-use-ai");
  const choose = page("/guides/choose-first-ai");
  const tryIt = page("/cases/meeting-notes-to-action-items-prompt");
  return {
    subject: "訂閱成功，先從這 3 個步驟開始",
    // 讓 Gmail 等信箱在寄件人旁邊顯示「取消訂閱」，按一下就退訂。
    headers: { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    text: `你好，我是 Blue。

你已經訂閱成功了，謝謝你。

我的本業是轉播攝影師，不是工程師。這個網站把大家公開分享的 AI 用法整理成繁體中文步驟，附上可以直接複製的提示詞和原始出處，讓你不用自己翻。

【接下來你會收到什麼】
每週一封信，挑 1–2 個新手就能上手的用法。我會寫清楚為什麼選它、適合誰、要不要付費。

【如果你剛開始用 AI，可以照這個順序】
1. 先看「為什麼要使用 AI」，知道它能幫你做什麼。
${why}
2. 再看「第一個 AI 要選哪一個」，選一個就好。
${choose}
3. 最後試做「把會議紀錄變成待辦清單」，貼上文字就能看到結果。
${tryIt}

【想請你回我一句話】
你最想用 AI 解決哪件事？直接回這封信告訴我，我會拿來挑之後的題目。

Blue
${siteOrigin}

不想再收到信，可以隨時退訂：
${unsubscribeUrl}
`,
    html: layout(
      p("你好，我是 Blue。") +
        p("你已經訂閱成功了，謝謝你。") +
        p("我的本業是轉播攝影師，不是工程師。這個網站把大家公開分享的 AI 用法整理成繁體中文步驟，附上可以直接複製的提示詞和原始出處，讓你不用自己翻。") +
        heading("接下來你會收到什麼") +
        p("每週一封信，挑 1–2 個新手就能上手的用法。我會寫清楚為什麼選它、適合誰、要不要付費。") +
        heading("如果你剛開始用 AI，可以照這個順序") +
        `<ol style="margin:0 0 18px;padding-left:24px"><li>先看${link(why, "為什麼要使用 AI")}，知道它能幫你做什麼。</li><li>再看${link(choose, "第一個 AI 要選哪一個")}，選一個就好。</li><li>最後試做${link(tryIt, "把會議紀錄變成待辦清單")}，貼上文字就能看到結果。</li></ol>` +
        heading("想請你回我一句話") +
        p("你最想用 AI 解決哪件事？直接回這封信告訴我，我會拿來挑之後的題目。") +
        p(`Blue<br>${link(page("/"), "blueyongfaji.com")}`) +
        `<p style="margin:32px 0 0;color:#666666;font-size:14px">不想再收到信，可以隨時${link(unsubscribeUrl, "退訂")}。</p>`,
    ),
  };
}

// 確認信、歡迎信和站長通知的內容。每封都有純文字版和 HTML 版，兩邊的字要一致。
const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FONT = "font-family:'PingFang TC','Microsoft JhengHei',sans-serif";
const FOREST = "#0e3b36";
const CORAL = "#b8402b";
const MUTED = "#56615d";

const table = (rows, attrs = 'width="100%"') =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" ${attrs}>${rows}</table>`;

// 用表格排版，樣式寫在每個標籤上，也不放圖片：Outlook 和 Gmail 會忽略較新的寫法，很多信箱預設會擋圖。
const layout = (body, footer) => {
  const logo = table(
    `<tr><td width="40" height="40" align="center" bgcolor="#e2553d" style="width:40px;height:40px;border-radius:8px;background:#e2553d;color:#ffffff;${FONT};font-size:22px;font-weight:bold;line-height:40px">B</td>` +
      `<td style="padding-left:14px;color:#ffffff;${FONT};font-size:19px;font-weight:bold">Blue的AI用法集</td></tr>`,
    "",
  );
  const card = table(
    `<tr><td bgcolor="${FOREST}" style="padding:20px 28px;background:${FOREST};border-bottom:4px solid #e2553d">${logo}</td></tr>` +
      `<tr><td style="padding:32px 28px 16px;color:#17211f;${FONT};font-size:16px;line-height:1.8">${body}</td></tr>` +
      `<tr><td bgcolor="#e3f1ed" style="padding:18px 28px;background:#e3f1ed;color:${MUTED};${FONT};font-size:14px;line-height:1.8">${footer}</td></tr>`,
    'width="600" align="center" bgcolor="#ffffff" style="width:100%;max-width:600px;margin:0 auto;background:#ffffff"',
  );
  return (
    `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>` +
    `<body style="margin:0;padding:0;background:#f6f7f4">${table(`<tr><td align="center" style="padding:20px 12px">${card}</td></tr>`, 'width="100%" bgcolor="#f6f7f4" style="background:#f6f7f4"')}</body></html>`
  );
};

const p = (html, style = "") => `<p style="margin:0 0 24px;${style}">${html}</p>`;
const heading = (text) =>
  `<h2 style="margin:0 0 8px;color:${FOREST};font-size:18px;font-weight:bold;line-height:1.5">${text}</h2>`;
const link = (url, text, style = "color:#1f7a6b") => `<a href="${escapeHtml(url)}" style="${style}">${text}</a>`;
const button = (url, text) =>
  table(
    `<tr><td align="center" bgcolor="${CORAL}" style="border-radius:8px;background:${CORAL}">${link(url, text, `display:inline-block;padding:13px 32px;color:#ffffff;${FONT};font-size:16px;font-weight:bold;text-decoration:none`)}</td></tr>`,
    'style="margin:0 0 24px"',
  );
const steps = (items) =>
  table(
    items
      .map(
        (html, i) =>
          `<tr><td width="44" valign="top" style="width:44px;padding:12px 0;border-top:1px solid #e2e6e1;color:${CORAL};${FONT};font-size:22px;font-weight:bold;line-height:29px">${i + 1}</td>` +
          `<td valign="top" style="padding:12px 0;border-top:1px solid #e2e6e1;color:#17211f;${FONT};font-size:16px;line-height:29px">${html}</td></tr>`,
      )
      .join(""),
    'width="100%" style="margin:0 0 16px"',
  );
const stepLink = (url, text) => link(url, text, "color:#1f7a6b;font-weight:bold");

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
        button(confirmUrl, "確認訂閱") +
        p("確認後，你每週會收到一封信，內容是新手也能照著做的 AI 用法。每封信都可以一鍵退訂。") +
        p("連結 7 天內有效。如果不是你訂閱的，不用理會這封信。沒有按確認，就不會收到電子報。", `color:${MUTED};font-size:15px`),
      "Blue<br>Blue的AI用法集",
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
        `<h1 style="margin:0 0 24px;color:${FOREST};font-size:26px;font-weight:bold;line-height:1.45">你已經訂閱成功了，謝謝你。</h1>` +
        p("我的本業是轉播攝影師，不是工程師。這個網站把大家公開分享的 AI 用法整理成繁體中文步驟，附上可以直接複製的提示詞和原始出處，讓你不用自己翻。") +
        heading("接下來你會收到什麼") +
        p("每週一封信，挑 1–2 個新手就能上手的用法。我會寫清楚為什麼選它、適合誰、要不要付費。") +
        heading("如果你剛開始用 AI，可以照這個順序") +
        steps([
          `先看${stepLink(why, "為什麼要使用 AI")}，知道它能幫你做什麼。`,
          `再看${stepLink(choose, "第一個 AI 要選哪一個")}，選一個就好。`,
          `最後試做${stepLink(tryIt, "把會議紀錄變成待辦清單")}，貼上文字就能看到結果。`,
        ]) +
        heading("想請你回我一句話") +
        p("你最想用 AI 解決哪件事？直接回這封信告訴我，我會拿來挑之後的題目。") +
        p(`Blue<br>${link(page("/"), "blueyongfaji.com")}`),
      `不想再收到信，可以隨時${link(unsubscribeUrl, "退訂", `color:${MUTED}`)}。`,
    ),
  };
}

// 給站長自己看的通知。total 是累計按過確認的人數，之後退訂的也算在內（退訂狀態只有 Resend 知道）。
export function newSubscriberEmail({ total, lastToday }) {
  const count = `電子報有新的人確認訂閱，累計 ${total} 位（包含之後退訂的人）。`;
  const where = "目前實際的名單，請到 Resend 後台的 Audience 看。";
  const limit = "今天的通知已經到上限，今天不再通知。訂閱功能照常運作。";
  const lines = lastToday ? [count, where, limit] : [count, where];
  return {
    subject: `電子報新訂閱：累計 ${total} 位`,
    text: `${lines.join("\n\n")}\n`,
    html: layout(lines.map((line) => p(line)).join(""), "這是網站自動寄給站長的通知。"),
  };
}

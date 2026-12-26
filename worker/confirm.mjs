// 信裡的兩種連結：確認訂閱、退訂。
// 打開連結（GET）只顯示頁面，不改任何資料；送出頁面上的表單（POST）才算數。
// 原因：有些信箱的防毒系統會先自動打開信裡的連結，如果一打開就算，沒人按也會變成訂閱或退訂。
// 確認頁會用 JavaScript 自動送出，讀者不用再按一次；退訂頁一定要讀者自己按。
import { welcomeEmail } from "./emails.mjs";
import { notifyOwner } from "./notify.mjs";
import { resendClient } from "./resend.mjs";
import { sha256Hex, sendingReady } from "./shared.mjs";

const TOKEN_RE = /^[0-9a-f]{64}$/;

function page(status, title, message, { token, button, autoSubmit = false } = {}) {
  const form = token
    ? `<form method="post" action="?token=${token}"><button type="submit">${button}</button></form>` +
      (autoSubmit ? `<script>document.forms[0].submit()</script>` : "")
    : `<p><a href="/">回到 Blue的AI用法集</a></p>`;
  const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}｜Blue的AI用法集</title><style>body{margin:0;background:#f6f6f3;color:#222;font:17px/1.8 "PingFang TC","Microsoft JhengHei",sans-serif}main{max-width:520px;margin:12vh auto;padding:32px 24px}h1{font-size:26px;line-height:1.4}button{padding:12px 28px;border:0;border-radius:6px;background:#1f5c46;color:#fff;font:inherit;cursor:pointer}a{color:#1f5c46}</style></head><body><main><h1>${title}</h1><p>${message}</p>${form}</main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "referrer-policy": "no-referrer", // 網址裡有代碼，不讓它跟著連結傳到別的網站
      "x-robots-tag": "noindex",
    },
  });
}

const badLink = () => page(400, "這個連結不能用了", "連結可能過期，或已經有更新的一封確認信。請回網站重新訂閱一次。");
const tryLater = () => page(503, "現在沒辦法完成", "系統暫時出了問題，請過幾分鐘再打開信裡的連結試一次。");

async function readToken(request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  return TOKEN_RE.test(token) ? { token, hash: await sha256Hex(token) } : null;
}

const notAllowed = () => new Response(null, { status: 405, headers: { allow: "GET, POST" } });

export async function handleConfirm(request, env, { now = Date.now, fetch: fetchApi = fetch } = {}) {
  if (request.method !== "GET" && request.method !== "POST") return notAllowed();
  try {
    const link = await readToken(request);
    if (!link) return badLink();
    if (request.method === "GET") {
      return page(200, "確認訂閱", "按下按鈕，就會開始每週收到一封 AI 用法精選。", { token: link.token, button: "確認訂閱", autoSubmit: true });
    }

    const row = await env.DB.prepare("select email, expires_at, used_at from confirmations where token_hash = ?1").bind(link.hash).first();
    if (!row) return badLink();
    const done = () => page(200, "訂閱成功", "歡迎信正在路上。沒看到的話，請找一下垃圾信匣。");
    if (row.used_at) return done(); // 重複按：不再加一次，也不再寄歡迎信
    if (row.expires_at <= now()) return badLink();
    if (!sendingReady(env)) throw new Error("寄信服務還沒設定");

    const resend = resendClient(env, fetchApi);
    const time = now();
    // 先加進名單再記成已確認：中途失敗的話，讀者再按一次就能接著完成。
    await resend.subscribe(row.email);
    await env.DB
      .prepare("update confirmations set used_at = ?1, confirmed_at = ?1, unsubscribe_hash = token_hash where token_hash = ?2")
      .bind(time, link.hash)
      .run();

    // 歡迎信寄失敗不影響訂閱：名單已經加好了。
    let welcomed = true;
    try {
      const unsubscribeUrl = `${env.SITE_ORIGIN}/api/newsletter/unsubscribe?token=${link.token}`;
      await resend.sendEmail({ to: row.email, ...welcomeEmail({ siteOrigin: env.SITE_ORIGIN, unsubscribeUrl }) }, `welcome/${link.hash}`);
    } catch (error) {
      console.error("newsletter welcome", error);
      welcomed = false;
    }
    await notifyOwner(env, resend, { time, key: link.hash });
    return welcomed ? done() : page(200, "訂閱成功", "之後每週會收到一封 AI 用法精選。");
  } catch (error) {
    console.error("newsletter confirm", error);
    return tryLater();
  }
}

export async function handleUnsubscribe(request, env, { fetch: fetchApi = fetch } = {}) {
  if (request.method !== "GET" && request.method !== "POST") return notAllowed();
  try {
    const link = await readToken(request);
    const row = link && (await env.DB.prepare("select email from confirmations where unsubscribe_hash = ?1").bind(link.hash).first());
    if (!row) return page(400, "這個退訂連結不能用了", "請改用最近一封電子報最下面的退訂連結。");
    if (request.method === "GET") {
      return page(200, "要退訂嗎？", "退訂後就不會再收到 Blue的AI用法集電子報。", { token: link.token, button: "確定退訂" });
    }
    await resendClient(env, fetchApi).unsubscribe(row.email);
    return page(200, "已經退訂", "之後不會再寄電子報給你。想再收到的話，隨時可以回網站訂閱。");
  } catch (error) {
    console.error("newsletter unsubscribe", error);
    return tryLater();
  }
}

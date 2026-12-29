// 訂閱表單的後端：把信箱存進名單，寄出確認信。沒有任何讀出名單的路。
// 讀者按了信裡的確認連結（confirm.mjs），才會加進 Resend 的電子報名單。
import { confirmationEmail } from "./emails.mjs";
import { resendClient } from "./resend.mjs";
import { randomToken, sendingReady, sha256Hex } from "./shared.mjs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 2000;
const MAX_EMAIL_LENGTH = 254;
const MAX_SOURCE_LENGTH = 80;
const MAX_ATTEMPTS_PER_WINDOW = 8; // 同一來源在一個時段內最多送幾次
const WINDOW_MS = 10 * 60 * 1000;
const RESEND_AFTER_MS = 60 * 60 * 1000; // 同一個信箱一小時內最多寄一封確認信，免得有人拿表單灌爆別人的信箱
const LINK_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

// 成功、重複訂閱、機器人都回同一個答案，外人分不出某個信箱有沒有訂過。
const accepted = () => Response.json({ ok: true });
const refused = (status, error) => Response.json({ ok: false, error }, { status });

const trimmedText = (value) => (typeof value === "string" ? value.trim() : "");

// 記下這個來源又送了一次，回傳這個時段內的累計次數。
// 「時段過了就重算」只靠第一句：過期的計數先刪掉，所以留下來的一定還在時段內。
async function recordAttempt(db, ip, now) {
  const key = await sha256Hex(`newsletter:${ip}`);
  await db.prepare("delete from rate_limits where reset_at <= ?1").bind(now).run();
  const row = await db
    .prepare(
      `insert into rate_limits (bucket_key, count, reset_at) values (?1, 1, ?2)
       on conflict (bucket_key) do update set count = rate_limits.count + 1
       returning count`,
    )
    .bind(key, now + WINDOW_MS)
    .first();
  return row.count;
}

// 讀進內容；超過上限回 null。先看標頭宣告的長度，再量實際的位元組數。
async function readLimitedBody(request) {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return null;
  const bytes = await request.arrayBuffer();
  return bytes.byteLength > MAX_BODY_BYTES ? null : new TextDecoder().decode(bytes);
}

// 寄確認信。一小時內寄過就不再寄。寄失敗會把「寄過」的紀錄退掉，讓讀者可以馬上重試。
async function sendConfirmation(env, email, time, fetchApi) {
  const token = randomToken();
  const hash = await sha256Hex(token);
  const claimed = await env.DB
    .prepare(
      `insert into confirmations (email, token_hash, sent_at, expires_at) values (?1, ?2, ?3, ?4)
       on conflict (email) do update
         set token_hash = excluded.token_hash, sent_at = excluded.sent_at, expires_at = excluded.expires_at, used_at = null
         where confirmations.sent_at <= ?5
       returning email`,
    )
    .bind(email, hash, time, time + LINK_LIFETIME_MS, time - RESEND_AFTER_MS)
    .first();
  if (!claimed) return;
  try {
    const confirmUrl = `${env.SITE_ORIGIN}/api/newsletter/confirm?token=${token}`;
    await resendClient(env, fetchApi).sendEmail({ to: email, ...confirmationEmail({ confirmUrl }) }, `confirm/${hash}`);
  } catch (error) {
    await env.DB.prepare("update confirmations set sent_at = 0 where token_hash = ?1").bind(hash).run();
    throw error;
  }
}

export async function handleNewsletter(request, env, { now = Date.now, fetch: fetchApi = fetch } = {}) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { allow: "POST" } });
  }
  // 擋別的網站代送：瀏覽器跨站送 JSON 一定會帶 Origin，對不上就不收；
  // 一般 HTML 表單送不出 JSON，所以也要求內容標明是 JSON。
  // （不帶 Origin 的程式直接呼叫擋不了，那種靠下面的限流。）
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return refused(403, "不接受這個來源的請求。");
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
    return refused(415, "資料格式不正確。");
  }

  try {
    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    const attempts = await recordAttempt(env.DB, ip, now());
    if (attempts > MAX_ATTEMPTS_PER_WINDOW) return refused(429, "送出次數過多，請稍後再試。");

    const raw = await readLimitedBody(request);
    if (raw === null) return refused(413, "內容太長。");
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return refused(400, "資料格式不正確。");
    }
    if (body === null || typeof body !== "object") return refused(400, "資料格式不正確。");

    // 「網站」是藏起來的欄位，真人看不到也不會填；有填就是機器人。
    if (trimmedText(body.website)) return accepted();

    const email = trimmedText(body.email).toLowerCase();
    if (email.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(email)) return refused(400, "請輸入有效的電子郵件。");
    const source = trimmedText(body.source).slice(0, MAX_SOURCE_LENGTH) || null;

    await env.DB.prepare("insert into subscribers (email, source) values (?1, ?2) on conflict (email) do nothing")
      .bind(email, source)
      .run();
    if (!sendingReady(env)) throw new Error("寄信服務還沒設定");
    await sendConfirmation(env, email, now(), fetchApi);
    return accepted();
  } catch (error) {
    console.error("newsletter", error);
    return refused(500, "目前無法寄出確認信，請稍後再試。");
  }
}

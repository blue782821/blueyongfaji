// 訂閱表單的後端：只做一件事，把信箱存進名單。沒有任何讀出名單的路。

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 2000;
const MAX_EMAIL_LENGTH = 254;
const MAX_SOURCE_LENGTH = 80;
const MAX_ATTEMPTS_PER_WINDOW = 8; // 同一來源在一個時段內最多送幾次
const WINDOW_MS = 10 * 60 * 1000;

// 成功、重複訂閱、機器人都回同一個答案，外人分不出某個信箱有沒有訂過。
const accepted = () => Response.json({ ok: true });
const refused = (status, error) => Response.json({ ok: false, error }, { status });

const trimmedText = (value) => (typeof value === "string" ? value.trim() : "");

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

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

export async function handleNewsletter(request, env, { now = Date.now } = {}) {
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
    return accepted();
  } catch (error) {
    console.error("newsletter", error);
    return refused(500, "目前無法保存訂閱，請稍後再試。");
  }
}

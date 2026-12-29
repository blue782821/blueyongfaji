export async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return toHex(new Uint8Array(digest));
}

const toHex = (bytes) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

// 猜不到的一次性代碼（256 位元）
export const randomToken = () => toHex(crypto.getRandomValues(new Uint8Array(32)));

// 兩個密鑰都在 Cloudflare 後台設好，才能寄信。
export const sendingReady = (env) => Boolean(env.RESEND_API_KEY && env.RESEND_SEGMENT_ID);

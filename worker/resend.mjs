// 跟 Resend（寄信服務）溝通的唯一出口。文件：https://resend.com/docs/api-reference
const API = "https://api.resend.com";

export function resendClient(env, fetchApi = fetch) {
  const call = async (method, path, body, headers = {}) => {
    const response = await fetchApi(`${API}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
        "user-agent": "blueyongfaji-newsletter",
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return response;
  };
  // 錯誤訊息只留狀態碼：Resend 的回應可能帶著讀者的信箱，不寫進紀錄。
  const must = async (label, request) => {
    const response = await request;
    if (!response.ok) throw new Error(`Resend ${label} 回應 ${response.status}`);
  };
  const contactPath = (email) => `/contacts/${encodeURIComponent(email)}`;

  return {
    // idempotencyKey：同一把鑰匙 24 小時內只會寄出一次，重試不會變成兩封。
    sendEmail: ({ to, subject, text, html, headers }, idempotencyKey) =>
      must("寄信", call("POST", "/emails", { from: env.NEWSLETTER_FROM, to: [to], subject, text, html, headers }, { "idempotency-key": idempotencyKey })),

    // 加進電子報名單。以前退訂過、現在重新確認的人，聯絡人已經存在，所以建立後一定再把退訂狀態清掉。
    async subscribe(email) {
      const created = await call("POST", "/contacts", { email, unsubscribed: false });
      const updated = await call("PATCH", contactPath(email), { unsubscribed: false });
      if (!updated.ok) throw new Error(`Resend 加入聯絡人 回應 ${created.status}／${updated.status}`);
      await must("加入分眾", call("POST", `${contactPath(email)}/segments/${encodeURIComponent(env.RESEND_SEGMENT_ID)}`));
    },

    unsubscribe: (email) => must("退訂", call("PATCH", contactPath(email), { unsubscribed: true })),
  };
}

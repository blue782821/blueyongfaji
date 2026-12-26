// 有人確認訂閱時，寄一封信通知站長。只說人數，不寫讀者的信箱。
// 收件信箱是 wrangler.jsonc 的 NEWSLETTER_NOTIFY_TO；拿掉那一行就不會再通知。
import { newSubscriberEmail } from "./emails.mjs";

const DAY_MS = 24 * 60 * 60 * 1000;
const TAIPEI_OFFSET_MS = 8 * 60 * 60 * 1000;
// 通知跟確認信、歡迎信共用 Resend 每天 100 封的額度，所以要有上限，留給讀者用。
const MAX_NOTICES_PER_DAY = 10;

const startOfTaipeiDay = (time) => Math.floor((time + TAIPEI_OFFSET_MS) / DAY_MS) * DAY_MS - TAIPEI_OFFSET_MS;

// 要在 confirmed_at 寫進資料庫之後呼叫。不會丟出錯誤：通知失敗不能影響讀者訂閱。
export async function notifyOwner(env, resend, { time, key }) {
  if (!env.NEWSLETTER_NOTIFY_TO) return;
  try {
    const { total, today } = await env.DB
      .prepare("select count(*) as total, count(case when confirmed_at >= ?1 then 1 end) as today from confirmations where confirmed_at is not null")
      .bind(startOfTaipeiDay(time))
      .first();
    if (today > MAX_NOTICES_PER_DAY) return;
    const email = newSubscriberEmail({ total, lastToday: today === MAX_NOTICES_PER_DAY });
    await resend.sendEmail({ to: env.NEWSLETTER_NOTIFY_TO, ...email }, `notify/${key}`);
  } catch (error) {
    console.error("newsletter notify", error);
  }
}

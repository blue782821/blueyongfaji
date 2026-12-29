// Cloudflare 上唯一的伺服器程式。只有 /api/* 會進來這裡，其他網址直接給靜態檔（見 wrangler.jsonc）。
import { handleConfirm, handleUnsubscribe } from "./confirm.mjs";
import { handleNewsletter } from "./newsletter.mjs";

const ROUTES = {
  "/api/newsletter": handleNewsletter,
  "/api/newsletter/confirm": handleConfirm,
  "/api/newsletter/unsubscribe": handleUnsubscribe,
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (Object.hasOwn(ROUTES, pathname)) return ROUTES[pathname](request, env);
    return env.ASSETS.fetch(request);
  },
};

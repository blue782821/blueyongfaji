// Cloudflare 上唯一的伺服器程式。只有 /api/* 會進來這裡，其他網址直接給靜態檔（見 wrangler.jsonc）。
import { handleNewsletter } from "./newsletter.mjs";

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/api/newsletter") return handleNewsletter(request, env);
    return env.ASSETS.fetch(request);
  },
};

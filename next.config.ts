import type { NextConfig } from "next";

// 整站在建置時輸出成靜態檔（out/），放在 Cloudflare 上直接提供，不跑伺服器程式。
// 舊網址轉址在 public/_redirects，回應標頭在 public/_headers。
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;

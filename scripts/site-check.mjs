// 整站檢查：拿一份「基準」（某天整站每頁的標題、主標、內文、外部連結，加上 sitemap、RSS、llms.txt）
// 去對一個正在跑的網站，回報掉了哪些頁面、哪些內容。
// 新網站多出內容不算問題，少了才算；純數字的變動（例如文章總數）也不算。
// 只比 <main> 裡的內文，導覽列和頁尾不比。
// 案例頁最後的「下一步推薦」會隨新文章換成別篇，所以只檢查這一區還在、不是空的，不比推薦了哪一篇。
//
// 用法：
//   產生基準  node scripts/site-check.mjs snapshot <整站備份資料夾> <輸出.json>
//   檢查網站  node scripts/site-check.mjs check <基準.json> <網站網址> [--expect-origin https://新網域]
import { readFile, readdir, writeFile } from "node:fs/promises";
import path, { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
    if (code[0] === "#") {
      const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(point) ? String.fromCodePoint(point) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

const withoutComments = (html) => html.replace(/<!--[\s\S]*?-->/g, "");
const tidy = (text) => decodeEntities(text).replace(/\s+/g, " ").trim();
// 比對用的形式：去掉空白、數字一律當成同一個符號（文章數、天數會變）。
const comparable = (text) => text.replace(/\s+/g, "").replace(/\d+/g, "#");

function mainHtml(html) {
  const main = html.match(/<main\b[\s\S]*<\/main>/i) ?? html.match(/<body\b[\s\S]*<\/body>/i);
  return main ? main[0] : html;
}

// 內文裡看得到的文字，一段一段列出來（script、style、註解不算）。
function contentTexts(html) {
  return withoutComments(mainHtml(html))
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, "\n")
    .replace(/<[^>]+>/g, "\n")
    .split("\n")
    .map(tidy)
    .filter((line) => line !== "");
}

function firstTagText(html, tag) {
  const match = withoutComments(html).match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? tidy(match[1].replace(/<[^>]+>/g, " ")) : "";
}

function canonicalOf(html) {
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    if (!/\srel=["']canonical["']/i.test(tag)) continue;
    const href = tag.match(/\shref=["']([^"']+)["']/i);
    if (href) return decodeEntities(href[1]);
  }
  return null;
}

const linkTargets = (html) => [...html.matchAll(/<a\b[^>]*?\shref=["']([^"']+)["']/gi)].map((m) => decodeEntities(m[1]));

function parseUrl(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

const originOf = (value) => parseUrl(value ?? "")?.origin ?? null;

function externalLinks(html, ownOrigins) {
  const found = new Set();
  for (const href of linkTargets(mainHtml(html))) {
    const url = parseUrl(href);
    if (url && /^https?:$/.test(url.protocol) && !ownOrigins.has(url.origin)) found.add(href);
  }
  return [...found];
}

const cdata = (text) => decodeEntities(text.replace(/^\s*<!\[CDATA\[/, "").replace(/\]\]>\s*$/, "").trim());
const sitemapUrls = (xml) => [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map((m) => cdata(m[1]));
const feedUrls = (xml) =>
  [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].flatMap((item) => {
    const link = item[0].match(/<link>([\s\S]*?)<\/link>/i);
    return link ? [cdata(link[1])] : [];
  });

// 網址只留路徑，結尾的斜線不算差異。
const pathOf = (value) => parseUrl(value)?.pathname.replace(/(.)\/$/, "$1") ?? value;
// llms.txt 這類純文字清單：一行一行比，網址只看路徑（換網域不算差異）。
const urlsIn = (text) => text.match(/https?:\/\/[^\s)]+/g) ?? [];
const withoutOrigins = (line) => line.replace(/https?:\/\/[^\/\s)]+/g, "").trim();
const textLines = (text) => text.split("\n").map(withoutOrigins).filter((line) => line !== "");
const isHtml = (body) => /^\s*<(!doctype html|html)\b/i.test(body);

// files：{ "/網址路徑": "內容" }
export function buildBaseline(files) {
  const htmlPages = Object.entries(files).filter(([, body]) => isHtml(body));
  const ownOrigins = new Set(htmlPages.map(([, html]) => originOf(canonicalOf(html))).filter(Boolean));
  const pages = htmlPages
    .map(([path, html]) => {
      const canonical = canonicalOf(html);
      return {
        path,
        title: firstTagText(html, "title"),
        h1: firstTagText(mainHtml(html), "h1"),
        canonicalPath: canonical ? pathOf(canonical) : null,
        texts: contentTexts(html),
        externalLinks: externalLinks(html, ownOrigins),
      };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
  return {
    pages,
    sitemapPaths: sitemapUrls(files["/sitemap.xml"] ?? "").map(pathOf).sort(),
    feedPaths: feedUrls(files["/feed.xml"] ?? "").map(pathOf).sort(),
    llmsLines: textLines(files["/llms.txt"] ?? ""),
  };
}

const quoteSome = (items, limit = 5) =>
  items.slice(0, limit).map((text) => `「${text.length > 60 ? `${text.slice(0, 60)}…` : text}」`).join("") +
  (items.length > limit ? ` 等 ${items.length} 項` : "");

const RECOMMEND_HEADING = "下一步推薦";

// 案例頁拆成兩段：推薦區標題（含）以前的內文，和推薦區裡的內文。其他頁沒有推薦區。
function splitRecommendations(path, texts) {
  const index = path.startsWith("/cases/") ? texts.lastIndexOf(RECOMMEND_HEADING) : -1;
  return index < 0 ? { fixed: texts, recommended: [] } : { fixed: texts.slice(0, index + 1), recommended: texts.slice(index + 1) };
}

function comparePage(expected, html, expectOrigin, isAccepted) {
  const problems = [];
  const report = (message) => problems.push(`${expected.path} ${message}`);

  const title = firstTagText(html, "title");
  if (title !== expected.title) report(`標題變了：原本「${expected.title}」，現在「${title}」`);

  const h1 = firstTagText(mainHtml(html), "h1");
  if (comparable(h1) !== comparable(expected.h1)) report(`主標變了：原本「${expected.h1}」，現在「${h1}」`);

  const canonical = canonicalOf(html);
  if (expected.canonicalPath !== null) {
    if (!canonical) report("canonical 不見了");
    else if (pathOf(canonical) !== expected.canonicalPath) report(`canonical 指到別頁：${canonical}`);
    else if (expectOrigin && originOf(canonical) !== expectOrigin) report(`canonical 沒有指向 ${expectOrigin}：${canonical}`);
  }

  const before = splitRecommendations(expected.path, expected.texts);
  const now = splitRecommendations(expected.path, contentTexts(html));
  const present = new Set(now.fixed.map(comparable));
  const missing = before.fixed.filter((text) => !present.has(comparable(text)) && !isAccepted(expected.path, text));
  if (missing.length > 0) report(`內文少了 ${missing.length} 段：${quoteSome(missing)}`);
  if (before.recommended.length > 0 && now.recommended.length === 0) report(`「${RECOMMEND_HEADING}」是空的`);

  const links = new Set(linkTargets(html));
  const lostLinks = expected.externalLinks.filter((href) => !links.has(href));
  if (lostLinks.length > 0) report(`外部連結少了 ${lostLinks.length} 個：${quoteSome(lostLinks)}`);

  return problems;
}

// sitemap 或 RSS：基準裡的網址一個都不能少，也不能重複。多出新的不算問題。
function compareListing(name, expectedPaths, urls, expectOrigin) {
  const problems = [];
  const paths = urls.map(pathOf);
  const have = new Set(paths);
  const missing = expectedPaths.filter((path) => !have.has(path));
  if (missing.length > 0) problems.push(`${name} 少了 ${missing.length} 個網址：${missing.slice(0, 10).join("、")}`);
  const repeated = [...new Set(paths.filter((path, index) => paths.indexOf(path) !== index))];
  if (repeated.length > 0) problems.push(`${name} 有 ${repeated.length} 個網址重複：${repeated.slice(0, 10).join("、")}`);
  if (expectOrigin) {
    const wrong = urls.filter((url) => originOf(url) !== expectOrigin);
    if (wrong.length > 0) problems.push(`${name} 有 ${wrong.length} 個網址沒有指向 ${expectOrigin}，例如 ${wrong[0]}`);
  }
  return problems;
}

async function inBatches(items, size, work) {
  const results = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(work))));
  }
  return results;
}

// accepted：刻意改掉、不算問題的文字，[{ path, text, reason }]。
export async function checkSite({ baseline, baseUrl, expectOrigin, accepted = [], fetch: fetchPage = fetch }) {
  const used = new Set();
  const isAccepted = (path, text) => {
    const index = accepted.findIndex((entry) => entry.path === path && comparable(entry.text) === comparable(text));
    if (index >= 0) used.add(index);
    return index >= 0;
  };
  const wantedOrigin = expectOrigin === undefined ? undefined : originOf(expectOrigin);
  if (wantedOrigin === null) throw new Error(`要求的新網域「${expectOrigin}」不是完整網址（要像 https://example.com）`);

  // 抓一個路徑；不是 200 就回報問題。
  const fetchOk = async (path) => {
    let status = "連不上";
    try {
      const response = await fetchPage(new URL(path, baseUrl), { redirect: "follow" });
      if (response.status === 200) return { body: await response.text() };
      status = response.status;
    } catch (error) {
      status = `連不上（${error.message}）`;
    }
    return { problem: `${path} 回應 ${status}，應該是 200` };
  };

  const unreachable = new Set();
  const pageProblems = await inBatches(baseline.pages, 8, async (expected) => {
    const { body, problem } = await fetchOk(expected.path);
    if (problem) unreachable.add(expected.path);
    return problem ? [problem] : comparePage(expected, body, wantedOrigin, isAccepted);
  });
  const problems = pageProblems.flat();

  for (const [name, expectedPaths, readUrls] of [
    ["/sitemap.xml", baseline.sitemapPaths, sitemapUrls],
    ["/feed.xml", baseline.feedPaths, feedUrls],
  ]) {
    if (expectedPaths.length === 0) continue;
    const { body, problem } = await fetchOk(name);
    if (problem) problems.push(problem);
    else problems.push(...compareListing(name, expectedPaths, readUrls(body), wantedOrigin));
  }
  const llmsLines = baseline.llmsLines ?? [];
  if (llmsLines.length > 0) {
    const { body, problem } = await fetchOk("/llms.txt");
    if (problem) problems.push(problem);
    else {
      const have = new Set(textLines(body));
      const missing = llmsLines.filter((line) => !have.has(line));
      if (missing.length > 0) problems.push(`/llms.txt 少了 ${missing.length} 行：${quoteSome(missing)}`);
      const wrong = wantedOrigin ? urlsIn(body).filter((url) => originOf(url) !== wantedOrigin) : [];
      if (wrong.length > 0) problems.push(`/llms.txt 有 ${wrong.length} 個網址沒有指向 ${wantedOrigin}，例如 ${wrong[0]}`);
    }
  }

  accepted.forEach((entry, index) => {
    if (!used.has(index) && !unreachable.has(entry.path)) problems.push(`核可清單裡的「${entry.path}：${entry.text}」沒有用到（那段字還在，或那一頁不在基準裡），請從清單拿掉`);
  });
  return problems;
}

async function readSiteFolder(root) {
  const files = {};
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const full = join(entry.parentPath, entry.name);
    const urlPath = `/${relative(root, full).split(sep).join("/")}`;
    if (urlPath.endsWith(".html")) {
      files[urlPath === "/index.html" ? "/" : urlPath.slice(0, -".html".length)] = await readFile(full, "utf8");
    } else if (["/sitemap.xml", "/feed.xml", "/llms.txt"].includes(urlPath)) {
      files[urlPath] = await readFile(full, "utf8");
    }
  }
  return files;
}

async function readAccepted(baselineFile) {
  if (!baselineFile.endsWith(".json")) return [];
  try {
    return JSON.parse(await readFile(baselineFile.replace(/\.json$/, ".accepted.json"), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return []; // 沒有核可清單是正常的；其他錯誤（例如格式壞掉）要讓人知道
    throw error;
  }
}

// 不開網站、直接讀建置輸出的資料夾（out/）。網址對應方式跟 Cloudflare 的靜態檔一樣：
// /cases/a 對到 cases/a.html，/ 對到 index.html。
export function folderFetch(dir) {
  const root = path.resolve(dir);
  return async (url) => {
    const urlPath = decodeURIComponent(new URL(url).pathname).replace(/\/$/, "");
    const candidates = [urlPath, `${urlPath}.html`, `${urlPath}/index.html`].map((p) => path.join(root, p));
    for (const file of candidates) {
      if (!file.startsWith(root + path.sep)) continue;
      const body = await readFile(file, "utf8").catch(() => null);
      if (body !== null) return new Response(body, { status: 200 });
    }
    return new Response("", { status: 404 });
  };
}

const USAGE =
  "用法：\n  node scripts/site-check.mjs snapshot <整站備份資料夾> <輸出.json>\n  node scripts/site-check.mjs check <基準.json> <網站網址或輸出資料夾> [--expect-origin https://新網域]";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, ...args] = process.argv.slice(2);
  if (mode === "snapshot" && args.length === 2) {
    const [backupDir, outFile] = args;
    const baseline = buildBaseline(await readSiteFolder(backupDir));
    await writeFile(outFile, `${JSON.stringify(baseline, null, 1)}\n`);
    console.log(`基準已寫入 ${outFile}：${baseline.pages.length} 頁、sitemap ${baseline.sitemapPaths.length} 個網址、RSS ${baseline.feedPaths.length} 篇、llms.txt ${baseline.llmsLines.length} 行`);
  } else if (mode === "check" && (args.length === 2 || (args.length === 4 && args[2] === "--expect-origin"))) {
    const [baselineFile, siteUrl, , expectOrigin] = args;
    const baseline = JSON.parse(await readFile(baselineFile, "utf8"));
    // 基準旁邊的 <基準檔名>.accepted.json：刻意改掉的文字和原因
    const accepted = await readAccepted(baselineFile);
    const isUrl = /^https?:\/\//.test(siteUrl);
    if (!isUrl && /^[a-z]+:\/\//i.test(siteUrl)) {
      console.error(`看不懂這個網址：${siteUrl}（要 http:// 或 https:// 開頭，或是給輸出資料夾的路徑）`);
      process.exit(2);
    }
    const problems = await checkSite({
      baseline,
      baseUrl: isUrl ? siteUrl : "http://folder.invalid",
      expectOrigin,
      accepted,
      fetch: isUrl ? fetch : folderFetch(siteUrl),
    });
    if (problems.length > 0) {
      console.error(`整站檢查沒過（${siteUrl}），共 ${problems.length} 個問題：`);
      for (const problem of problems) console.error(`  ✗ ${problem}`);
      process.exit(1);
    }
    console.log(`整站檢查通過（${siteUrl}）：${baseline.pages.length} 頁都在，標題、主標、內文、外部連結、sitemap、RSS、llms.txt 都對得上`);
  } else {
    console.error(USAGE);
    process.exit(2);
  }
}

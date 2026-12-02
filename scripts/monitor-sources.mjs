import { readFile, writeFile, mkdir } from "node:fs/promises";

const OUTPUT = "data/source-radar.json";
const MAX_ITEMS = 80;
const FEEDS = [
  {
    id: "kenya-news-agency",
    name: "Kenya News Agency",
    country: "KE",
    feedUrl: "https://www.kenyanews.go.ke/feed/",
    siteUrl: "https://www.kenyanews.go.ke/",
    sourceType: "Public news feed",
    note: "Public RSS endpoint; matching stories are discovery leads, not confirmed open opportunities."
  }
];

const KEYWORDS = [
  ["government recruitment", /\b(public service|government recruitment|vacan(?:cy|cies)|recruitment|job openings?|jobs?)\b/i],
  ["internships and apprenticeships", /\b(internship|interns|apprenticeship|apprentice)\b/i],
  ["scholarships and education", /\b(scholarship|bursary|fellowship|education grant)\b/i],
  ["tenders and procurement", /\b(tender|procurement|expression of interest|request for proposals?)\b/i],
  ["funding and enterprise", /\b(grant|funding|fund|enterprise support|business support|loan programme)\b/i],
  ["youth and skills", /\b(youth|training|skills development|recognition of prior learning|NYOTA|Hustler Fund)\b/i],
  ["applications and calls", /\b(call for applications|applications open|apply now|application deadline)\b/i]
];

function decodeXml(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function tag(block, name) {
  const match = block.match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + name + ">", "i"));
  return match ? decodeXml(match[1]) : "";
}

function classify(text) {
  return KEYWORDS.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
}

async function readExisting() {
  try {
    return JSON.parse(await readFile(OUTPUT, "utf8"));
  } catch {
    return { schemaVersion: 1, items: [] };
  }
}

async function main() {
  const previous = await readExisting();
  const byUrl = new Map((previous.items || []).map(item => [item.sourceUrl, item]));
  let successfulFeeds = 0;

  for (const source of FEEDS) {
    const response = await fetch(source.feedUrl, {
      headers: { "user-agent": "EAConnectionHub-SourceRadar/1.0 (+https://ea-connection-hub.web.app/sources.html)", accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error(source.id + " returned HTTP " + response.status);
    const xml = await response.text();
    if (!/<(rss|feed)(\s|>)/i.test(xml)) throw new Error(source.id + " did not return an RSS or Atom feed");

    const blocks = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(match => match[1]);
    const atomBlocks = blocks.length ? blocks : [...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(match => match[1]);
    for (const block of atomBlocks) {
      const title = tag(block, "title");
      const description = tag(block, "description") || tag(block, "summary") || tag(block, "content");
      let sourceUrl = tag(block, "link");
      if (!sourceUrl) {
        const href = block.match(/<link\b[^>]*href=["']([^"']+)["']/i);
        sourceUrl = href ? href[1] : "";
      }
      const publishedRaw = tag(block, "pubDate") || tag(block, "published") || tag(block, "updated");
      if (!title || !sourceUrl) continue;
      let parsedUrl;
      try { parsedUrl = new URL(sourceUrl); } catch { continue; }
      if (parsedUrl.protocol !== "https:" || !["www.kenyanews.go.ke", "kenyanews.go.ke"].includes(parsedUrl.hostname)) continue;
      const matchedTopics = classify(title + " " + description);
      if (!matchedTopics.length) continue;
      const publishedAt = Number.isNaN(Date.parse(publishedRaw)) ? null : new Date(publishedRaw).toISOString();
      const id = Buffer.from(sourceUrl).toString("base64url").slice(0, 48);
      byUrl.set(sourceUrl, {
        id, title: title.slice(0, 240), summary: description.slice(0, 700),
        sourceName: source.name, sourceType: source.sourceType, country: source.country,
        sourceUrl, sourceSiteUrl: source.siteUrl, publishedAt,
        topics: matchedTopics, discoveryStatus: "lead-needs-review",
        disclaimer: "A keyword match is not proof that an opportunity is open, genuine or suitable. Check the original source and deadline."
      });
    }
    successfulFeeds += 1;
  }

  const items = [...byUrl.values()]
    .sort((a, b) => (Date.parse(b.publishedAt || "") || 0) - (Date.parse(a.publishedAt || "") || 0))
    .slice(0, MAX_ITEMS);
  await mkdir("data", { recursive: true });
  await writeFile(OUTPUT, JSON.stringify({
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    successfulFeeds,
    feedCount: FEEDS.length,
    monitoringMode: "RSS keyword discovery; human verification required before opportunity publication",
    items
  }, null, 2) + "\n");
  console.log("Monitored " + successfulFeeds + " feed(s); retained " + items.length + " opportunity-related discovery leads.");
}

main().catch(error => {
  console.error("Source monitoring failed:", error);
  process.exitCode = 1;
});

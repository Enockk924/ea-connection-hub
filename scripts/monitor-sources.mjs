import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";

const OUTPUT = "data/source-radar.json";
const MAX_ITEMS = 120;
const countryFeeds = [
  ["KE", "Kenya", "en-KE", "KE"],
  ["UG", "Uganda", "en-UG", "UG"],
  ["TZ", "Tanzania", "en-TZ", "TZ"],
  ["RW", "Rwanda", "en-RW", "RW"],
  ["BI", "Burundi", "fr-BI", "BI"],
  ["SS", "South Sudan", "en-SS", "SS"]
];
const FEEDS = [
  ...countryFeeds.map(([country, label, language, region]) => ({
    id: "google-news-" + country.toLowerCase(),
    name: "Google News keyword radar",
    country,
    feedUrl: "https://news.google.com/rss/search?q=(jobs+OR+internships+OR+scholarships+OR+tenders+OR+grants+OR+training+OR+recruitment+OR+NYOTA+OR+%22Hustler+Fund%22)+ " + encodeURIComponent(label) + "&hl=" + language + "&gl=" + region + "&ceid=" + region + ":" + language.split("-")[0],
    siteUrl: "https://news.google.com/",
    sourceType: "News search feed — independent aggregator",
    allowedHosts: ["news.google.com"],
    note: "Search result lead only. Verify the issuing institution and original notice."
  })),
  {
    id: "kenya-news-agency",
    name: "Kenya News Agency",
    country: "KE",
    feedUrl: "https://www.kenyanews.go.ke/feed/",
    siteUrl: "https://www.kenyanews.go.ke/",
    sourceType: "Public news RSS feed",
    allowedHosts: ["www.kenyanews.go.ke", "kenyanews.go.ke"],
    note: "Public RSS endpoint; matching stories are discovery leads, not confirmed open opportunities."
  },
];

const KEYWORDS = [
  ["government recruitment", /\b(public service|government recruitment|vacan(?:cy|cies)|recruitment|job openings?|jobs?|emploi|recrutement|poste à pourvoir)\b/i],
  ["internships and apprenticeships", /\b(internship|interns|apprenticeship|apprentice|stage|apprentissage)\b/i],
  ["scholarships and education", /\b(scholarship|bursary|fellowship|education grant|bourse|bourses)\b/i],
  ["tenders and procurement", /\b(tender|procurement|expression of interest|request for proposals?|appel d.?offres|marché public)\b/i],
  ["funding and enterprise", /\b(grant|funding|fund|enterprise support|business support|loan programme|subvention|financement)\b/i],
  ["youth and skills", /\b(youth|training|skills development|recognition of prior learning|NYOTA|Hustler Fund|formation|compétences|jeunesse)\b/i],
  ["applications and calls", /\b(call for applications|applications open|apply now|application deadline|appel à candidatures|candidatures)\b/i]
];

function decodeXml(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tag(block, name) {
  const match = block.match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + name + ">", "i"));
  return match ? decodeXml(match[1]) : "";
}

function cleanSummary(value, title, publisherName) {
  let summary = decodeXml(value || "");
  for (const label of [title, publisherName]) {
    if (label) summary = summary.split(label).join(" ");
  }
  return summary.replace(/\s+/g, " ").replace(/^[\s|·–—-]+|[\s|·–—-]+$/g, "").trim().slice(0, 700);
}

const STRONG_OPPORTUNITY_SIGNAL = /\b(vacanc(?:y|ies)|job opening|jobs recruitment|recruitment (?:drive|exercise|advert|notice)|internship|apprenticeship|scholarship|bursar(?:y|ies)|fellowship|tender|procurement|expression of interest|request for proposals?|request for quotations?|call for applications|call for proposals|applications open|apply now|application deadline|registration open|grant opportunity|funding opportunity|consultant opportunit(?:y|ies)|consultancy opportunit(?:y|ies)|appel d.?offres|avis de manifestation d.?intérêt|appel à candidatures|emploi|recrutement (?:campagne|concours|avis)|bourse|avis de vacance)\b/i;

function classify(text) {
  return KEYWORDS.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
}

const MAX_DISCOVERY_AGE_DAYS = 30;

function isFreshLead(item) {
  const deadline = item.deadlineAt ? Date.parse(item.deadlineAt) : NaN;
  if (!Number.isNaN(deadline) && deadline >= Date.now()) return true;
  const published = item.publishedAt ? Date.parse(item.publishedAt) : NaN;
  if (Number.isNaN(published)) return false;
  return Date.now() - published <= MAX_DISCOVERY_AGE_DAYS * 24 * 60 * 60 * 1000;
}

// Only assign a closing deadline when the source explicitly labels one.
// Date-only deadlines remain active through the end of that calendar day.
function extractDeadline(text) {
  const cue = /(?:deadline|closing date|closes? on|applications? close|submit(?:ting)? by|submission deadline|date limite|date de clôture|clôture le)\s*[:：-]?\s*([^.;|]{3,45})/i;
  const match = String(text || "").match(cue);
  if (!match) return null;
  const value = match[1].trim();
  let year, month, day, parsed;
  const iso = value.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);
  const numeric = value.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d{2})\b/);
  if (iso) {
    year = Number(iso[1]); month = Number(iso[2]); day = Number(iso[3]);
  } else if (numeric) {
    day = Number(numeric[1]); month = Number(numeric[2]); year = Number(numeric[3]);
  } else {
    parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) {
      const d = new Date(parsed);
      year = d.getUTCFullYear(); month = d.getUTCMonth() + 1; day = d.getUTCDate();
    }
  }
  if (!year || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day, 23, 59, 59));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) return null;
  return date.toISOString();
}

async function fetchFeed(source) {
  let response;
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      response = await fetch(source.feedUrl, {
        headers: {
          "user-agent": "EAConnectionHub-SourceRadar/1.0 (+https://ea-connection-hub.web.app/sources.html)",
          accept: "application/rss+xml, application/atom+xml, application/xml, text/xml"
        },
        signal: AbortSignal.timeout(25000)
      });
      if (!response.ok) {
        const retryable = [408, 425, 429, 500, 502, 503, 504].includes(response.status);
        if (!retryable || attempt === 2) throw new Error("HTTP " + response.status);
        lastError = new Error("HTTP " + response.status);
      } else {
        break;
      }
    } catch (error) {
      lastError = error;
      if (attempt === 2) throw lastError;
    }
    // Network failures and timeouts are isolated to this feed. Continue
    // retrying this source, then let the caller record its failure and
    // continue monitoring the remaining sources.
    await new Promise(resolve => setTimeout(resolve, 1500 * (attempt + 1)));
  }
  if (!response || !response.ok) throw lastError || new Error("Feed request failed");
  const xml = await response.text();
  if (!/<(rss|feed)(\s|>)/i.test(xml)) throw new Error("Response was not RSS or Atom XML");
  const rss = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(match => match[1]);
  const entries = rss.length ? rss : [...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(match => match[1]);
  return entries.map(block => {
    const title = tag(block, "title");
    const description = tag(block, "description") || tag(block, "summary") || tag(block, "content");
    let sourceUrl = tag(block, "link");
    if (!sourceUrl) {
      const href = block.match(/<link\b[^>]*href=["']([^"']+)["']/i);
      sourceUrl = href ? href[1] : "";
    }
    const publisherName = tag(block, "source");
    // Google News includes the publisher website in its RSS source element.
    const sourceElement = block.match(/<source\b([^>]*)>/i);
    const publisherUrlMatch = sourceElement ? sourceElement[1].match(/\burl=["']([^"']+)["']/i) : null;
    const publisherUrl = publisherUrlMatch ? publisherUrlMatch[1] : "";
    const publishedRaw = tag(block, "pubDate") || tag(block, "published") || tag(block, "updated");
    return { title, description, sourceUrl, publisherName, publisherUrl, publishedRaw };
  });
}

async function readExisting() {
  try { return JSON.parse(await readFile(OUTPUT, "utf8")); }
  catch { return { schemaVersion: 1, items: [] }; }
}

async function main() {
  const previous = await readExisting();
  const byUrl = new Map((previous.items || []).map(item => [item.sourceUrl, item]));
  let successfulFeeds = 0;
  const sourceErrors = [];
  const successfulSources = [];

  for (const source of FEEDS) {
    let entries;
    try {
      entries = await fetchFeed(source);
      successfulFeeds += 1;
      successfulSources.push({ source: source.id, name: source.name, country: source.country });
    } catch (error) {
      sourceErrors.push({ source: source.id, message: String(error.message || error) });
      console.warn("Skipping temporarily unavailable feed " + source.id + ": " + (error.message || error));
      continue;
    }

    const eligibleSourceUrls = new Set();
    for (const entry of entries) {
      const { title, description, sourceUrl, publisherName, publisherUrl, publishedRaw } = entry;
      if (!title || !sourceUrl) continue;
      if (/^(facebook|x|twitter|instagram|tiktok|youtube|threads|reddit)$/i.test(publisherName.trim())) continue;
      let parsedUrl;
      try { parsedUrl = new URL(sourceUrl); } catch { continue; }
      if (parsedUrl.protocol !== "https:" || !source.allowedHosts.includes(parsedUrl.hostname)) continue;
      const searchableText = title + " " + description;
      const matchedTopics = classify(searchableText);
      // The headline itself must carry a clear action signal. This avoids
      // turning general reporting about jobs, training or recruitment into
      // apparent opportunities merely because those words appear in a story.
      if (!matchedTopics.length) continue;
      if (source.requireStrongSignal !== false && !STRONG_OPPORTUNITY_SIGNAL.test(title)) continue;
      if (source.regionPattern && !source.regionPattern.test(searchableText)) continue;
      eligibleSourceUrls.add(sourceUrl);
      const publishedAt = Number.isNaN(Date.parse(publishedRaw)) ? null : new Date(publishedRaw).toISOString();
      const deadlineAt = extractDeadline(searchableText);
      // Remove notices automatically once a clearly stated closing deadline has passed.
      if (deadlineAt && Date.parse(deadlineAt) < Date.now()) {
        byUrl.delete(sourceUrl);
        continue;
      }
      const id = createHash("sha256").update(sourceUrl).digest("hex").slice(0, 24);
      let safePublisherUrl = null;
      try {
        const publisher = new URL(publisherUrl);
        if (publisher.protocol === "https:") safePublisherUrl = publisher.href;
      } catch {}
      const candidate = {
        id, title: title.slice(0, 240), summary: cleanSummary(description, title, publisherName), deadlineAt,
        publisherUrl: safePublisherUrl,
        sourceId: source.id, sourceName: source.name, publisherName: publisherName.slice(0, 120),
        sourceType: source.sourceType, country: source.country,
        sourceUrl, sourceSiteUrl: source.siteUrl, publishedAt,
        topics: matchedTopics, discoveryStatus: "lead-needs-review",
        disclaimer: "A keyword match is not proof that an opportunity is open, genuine or suitable. Check the original source and deadline."
      };
      // Do not keep undated or older-than-30-day discovery leads unless
      // the source explicitly states a future closing deadline.
      if (!isFreshLead(candidate)) {
        byUrl.delete(sourceUrl);
        continue;
      }
      byUrl.set(sourceUrl, {
        ...candidate
      });
    }

    // A successful feed refresh is also a freshness signal: remove this
    // source's old leads once they no longer appear in its current feed.
    // If the feed failed, this pruning is skipped and existing leads survive.
    for (const [url, item] of byUrl) {
      const belongsToSource = item.sourceId === source.id ||
        (!item.sourceId && item.sourceName === source.name && item.country === source.country);
      if (belongsToSource && !eligibleSourceUrls.has(url)) byUrl.delete(url);
    }
  }

  if (successfulFeeds === 0) {
    throw new Error("No source feeds could be reached. Existing public radar data was left unchanged.");
  }

  const items = [...byUrl.values()]
    .filter(isFreshLead)
    .filter(item => !item.deadlineAt || Date.parse(item.deadlineAt) >= Date.now())
    .filter(item => !/^(facebook|x|twitter|instagram|tiktok|youtube|threads|reddit)$/i.test((item.publisherName || "").trim()))
    .map(item => ({ ...item, id: createHash("sha256").update(item.sourceUrl).digest("hex").slice(0, 24) }))
    .sort((a, b) => (Date.parse(b.publishedAt || "") || 0) - (Date.parse(a.publishedAt || "") || 0))
    .slice(0, MAX_ITEMS);
  await mkdir("data", { recursive: true });
  await writeFile(OUTPUT, JSON.stringify({
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    successfulFeeds,
    feedCount: FEEDS.length,
    sourceErrors,
    successfulSources,
    monitoringMode: "Scheduled RSS discovery; explicit expired deadlines are removed automatically; human verification required before opportunity publication",
    items
  }, null, 2) + "\n");
  console.log("Monitored " + successfulFeeds + " of " + FEEDS.length + " feed(s); retained " + items.length + " discovery leads.");
}

main().catch(error => {
  console.error("Source monitoring failed:", error);
  process.exitCode = 1;
});

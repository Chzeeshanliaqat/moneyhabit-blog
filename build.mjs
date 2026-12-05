// MoneyHabit static site generator — GitHub-hosted, no Lovable dependency.
// Input: content/<slug>.json articles + content/pages/*.json static pages.
// Output: site/ pre-built HTML for GitHub Pages branch publishing.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const SITE = { name: "MoneyHabit", url: "https://moneyhabit.blog", tagline: "Small Money Habits. Smarter Financial Future." };
const CATEGORIES = [
  ["budgeting-saving", "Budgeting & Saving"], ["money-habits", "Money Habits"],
  ["debt-credit", "Debt & Credit Education"], ["fintech", "Financial Technology"],
  ["app-reviews", "Apps & Software Reviews"], ["smart-spending", "Smart Spending"],
  ["financial-literacy", "Financial Literacy"], ["money-news", "Money News & Explainers"],
];
const catName = (slug) => (CATEGORIES.find(([s]) => s === slug) || [slug, slug])[1];
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtDate = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const articles = readdirSync(join(root, "content"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(root, "content", f), "utf8")))
  .sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : b.slug.localeCompare(a.slug)));
const pages = readdirSync(join(root, "content", "pages"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(root, "content", "pages", f), "utf8")));

const out = join(root, "site");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const write = (rel, content) => {
  const p = join(out, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
};

function head({ title, description, path, image, type = "website", article }) {
  const url = SITE.url + path;
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="google-site-verification" content="wb2SmfBPLFpQ7Ft8rJgO8nvA0SJqVdXXnfQ8VfTwVyg">
<meta name="google-adsense-account" content="ca-pub-2284200211962300">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="MoneyHabit">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
${image ? `<meta property="og:image" content="${esc(image)}">` : ""}
<meta name="twitter:card" content="summary_large_image">
${article ? `<meta property="article:published_time" content="${article.date}"><meta property="article:modified_time" content="${article.updated}">` : ""}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="MoneyHabit" href="/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,600;1,9..144,700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400;1,6..72,600&family=Public+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>`;
}

function header() {
  return `<header class="site"><div class="wrap">
<div class="bar"><a class="wordmark" href="/">Money<span>Habit</span></a>
<nav class="main"><a href="/articles">Articles</a><a href="/about">About</a><a href="/contact">Contact</a></nav></div>
<nav class="cats">${CATEGORIES.map(([s, n]) => `<a href="/category/${s}">${n}</a>`).join("")}</nav>
</div></header>`;
}

function footer() {
  return `<footer class="site"><div class="wrap"><div class="cols">
<div><div class="wordmark">Money<span>Habit</span></div><p>${SITE.tagline}</p>
<p>MoneyHabit is for education only and is not financial advice. Check figures and terms before acting.</p></div>
<div><h3>Sections</h3><ul>${CATEGORIES.map(([s, n]) => `<li><a href="/category/${s}">${n}</a></li>`).join("")}</ul></div>
<div><h3>Publication</h3><ul>
<li><a href="/about">About</a></li><li><a href="/contact">Contact</a></li>
<li><a href="/legal/editorial-policy">Editorial Policy</a></li>
<li><a href="/legal/corrections-policy">Corrections Policy</a></li>
<li><a href="/legal/privacy-policy">Privacy Policy</a></li>
<li><a href="/legal/terms-of-use">Terms of Use</a></li>
<li><a href="/legal/affiliate-disclosure">Affiliate Disclosure</a></li>
<li><a href="/feed.xml">RSS</a></li><li><a href="/sitemap.xml">Sitemap</a></li>
</ul></div></div>
<div class="copy">© 2026 MoneyHabit.blog</div></div></footer>
</body>
</html>`;
}

const card = (a) => `<article class="card">
${a.image ? `<a href="/article/${a.slug}"><img src="${esc(a.image)}" alt="${esc(a.image_alt || "")}" loading="lazy"></a>` : ""}
<div class="body"><div class="eyebrow">${esc(catName(a.category))} · ${esc(a.type)}</div>
<h3><a href="/article/${a.slug}">${esc(a.title)}</a></h3><p>${esc(a.excerpt)}</p>
<div class="meta">${fmtDate(a.date)} · ${a.read_min} min read</div></div></article>`;

// Homepage
const lead = articles[0];
write("index.html", head({ title: `MoneyHabit — ${SITE.tagline}`, description: "Practical guides to budgeting, saving, credit, spending and the technology in between. Small money habits, explained clearly.", path: "/", image: lead?.image })
  + header()
  + `<main class="wrap"><div class="hero"><div class="eyebrow">MoneyHabit.blog</div>
<h1>Small money habits. Smarter financial future.</h1>
<p class="tagline">Practical guides to budgeting, saving, credit and spending — explained clearly, without hype.</p></div>
${lead ? `<div class="lead"><div><div class="eyebrow">Latest · ${esc(catName(lead.category))}</div>
<h2><a href="/article/${lead.slug}">${esc(lead.title)}</a></h2><p>${esc(lead.excerpt)}</p>
<div class="meta">${fmtDate(lead.date)} · ${lead.read_min} min read</div></div>
${lead.image ? `<a href="/article/${lead.slug}"><img src="${esc(lead.image)}" alt="${esc(lead.image_alt || "")}"></a>` : ""}</div>` : ""}
<section class="rail"><h2>Latest articles</h2><div class="grid">${articles.map(card).join("")}</div></section>
<section class="rail"><h2>Browse by section</h2><div class="grid">
${CATEGORIES.map(([s, n]) => `<article class="card"><div class="body"><h3><a href="/category/${s}">${n}</a></h3><p>${articles.filter((a) => a.category === s).length} article(s)</p></div></article>`).join("")}
</div></section></main>`
  + footer());

// Article pages
for (const a of articles) {
  const related = articles.filter((x) => x.slug !== a.slug && x.category === a.category).slice(0, 3);
  const latest = articles.filter((x) => x.slug !== a.slug && !related.includes(x)).slice(0, 3 - related.length);
  const sources = (a.sources || []).length
    ? `<div class="sources"><h2>Sources</h2><ul>${a.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join("")}</ul></div>` : "";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: a.title,
    description: a.excerpt, datePublished: a.date, dateModified: a.updated,
    author: { "@type": "Organization", name: "MoneyHabit Editorial Team" },
    publisher: { "@type": "Organization", name: "MoneyHabit" },
    mainEntityOfPage: `${SITE.url}/article/${a.slug}`, image: a.image || undefined,
  };
  write(`article/${a.slug}.html`, head({ title: `${a.title} | MoneyHabit`, description: a.excerpt, path: `/article/${a.slug}`, image: a.image, type: "article", article: a })
    + `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    + header()
    + `<main><article class="page">
<div class="eyebrow"><a href="/category/${a.category}">${esc(catName(a.category))}</a> · ${esc(a.type)}</div>
<h1>${esc(a.title)}</h1><p class="standfirst">${esc(a.excerpt)}</p>
<div class="byline"><span>MoneyHabit Editorial Team</span><span>${fmtDate(a.date)}</span><span>${a.read_min} min read</span></div>
${a.image ? `<img class="hero-img" src="${esc(a.image)}" alt="${esc(a.image_alt || "")}">` : ""}
<div class="prose">${a.html}</div>
${sources}
<div class="disclaimer">MoneyHabit is for education only and is not financial, tax, legal or debt advice. Rates, fees and rules change — check current terms with the provider before acting.</div>
</article>
<div class="wrap"><section class="rail"><h2>More to read</h2><div class="grid">${[...related, ...latest].map(card).join("")}</div></section></div>
</main>` + footer());
}

// Category + articles index
for (const [slug, name] of CATEGORIES) {
  const rows = articles.filter((a) => a.category === slug);
  write(`category/${slug}.html`, head({ title: `${name} | MoneyHabit`, description: `${name} guides and explainers from MoneyHabit.`, path: `/category/${slug}` })
    + header()
    + `<main class="wrap"><div class="hero"><div class="eyebrow">Section</div><h1>${name}</h1></div>
<section class="rail"><div class="grid">${rows.map(card).join("") || "<p>New articles are on the way.</p>"}</div></section></main>`
    + footer());
}
write("articles.html", head({ title: "All articles | MoneyHabit", description: "Every MoneyHabit article, newest first.", path: "/articles" })
  + header()
  + `<main class="wrap"><div class="hero"><div class="eyebrow">Archive</div><h1>All articles</h1></div>
<section class="rail"><div class="grid">${articles.map(card).join("")}</div></section></main>`
  + footer());
write("author/editorial-team.html", head({ title: "MoneyHabit Editorial Team | MoneyHabit", description: "Articles by the MoneyHabit Editorial Team.", path: "/author/editorial-team" })
  + header()
  + `<main class="wrap"><div class="hero"><div class="eyebrow">Author</div><h1>MoneyHabit Editorial Team</h1>
<p class="tagline">The MoneyHabit editorial desk researches, writes and reviews every article against our editorial policy.</p></div>
<section class="rail"><div class="grid">${articles.map(card).join("")}</div></section></main>`
  + footer());

// Static pages
for (const p of pages) {
  write(`${p.path}.html`, head({ title: `${p.title} | MoneyHabit`, description: p.title, path: `/${p.path}` })
    + header() + `<main class="page-main">${p.html}</main>` + footer());
}

// 404
write("404.html", head({ title: "Page not found — MoneyHabit", description: "This page could not be found.", path: "/404" })
  + header() + `<main class="page-main"><h1>Page not found</h1><p>The page you are looking for is not here. <a href="/">Go to the homepage</a> or browse <a href="/articles">all articles</a>.</p></main>` + footer());

// Sitemap, feed, robots, ads, CNAME, assets
const newest = articles[0]?.updated;
const urls = [
  ["/", newest], ["/articles", newest], ["/about", "2026-11-06"], ["/contact", "2026-11-06"],
  ["/author/editorial-team", newest],
  ...pages.filter((p) => p.path.startsWith("legal/")).map((p) => [`/${p.path}`, "2026-11-06"]),
  ...CATEGORIES.map(([s]) => [`/category/${s}`, articles.find((a) => a.category === s)?.updated]),
  ...articles.map((a) => [`/article/${a.slug}`, a.updated]),
];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([loc, mod]) => `<url><loc>${SITE.url}${loc}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
write("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>MoneyHabit</title><link>${SITE.url}/</link><description>${SITE.tagline}</description>\n${articles.slice(0, 50).map((a) => `<item><title>${esc(a.title)}</title><link>${SITE.url}/article/${a.slug}</link><guid>${SITE.url}/article/${a.slug}</guid><description>${esc(a.excerpt)}</description><pubDate>${new Date(a.date + "T00:00:00Z").toUTCString()}</pubDate></item>`).join("\n")}\n</channel></rss>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /search\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
write("ads.txt", "google.com, pub-2284200211962300, DIRECT, f08c47fec0942fa0\n");
write("CNAME", "moneyhabit.blog\n");
write(".nojekyll", "");
cpSync(join(root, "assets"), join(out, "assets"), { recursive: true });
if (existsSync(join(root, "raw", "favicon.svg"))) cpSync(join(root, "raw", "favicon.svg"), join(out, "favicon.svg"));

console.log(`Built ${articles.length} articles, ${pages.length} pages -> site/`);

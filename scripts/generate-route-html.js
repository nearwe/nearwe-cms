// Post-build: writes a static HTML file per route with the right <head> SEO tags,
// JSON-LD and a small crawlable content block, so search engines and AI crawlers
// that don't execute JavaScript still see real, route-specific content.
// Source of truth: src/utils/routeMetadata.json + src/utils/seoConfig.json.
const fs = require("fs");
const path = require("path");
const metadataByPath = require("../src/utils/routeMetadata.json");
const seo = require("../src/utils/seoConfig.json");

const buildDirectory = path.resolve(__dirname, "../build");
const templatePath = path.join(buildDirectory, "index.html");

const esc = (value) =>
    String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const absolute = (p) => `${seo.siteUrl}${p === "/" ? "/" : p}`;
// Escape "<" so JSON-LD can never close the script tag early.
const jsonLdTag = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const NAV_LINKS = [
    ["/", "Home"],
    ["/companyservices", "Software development services"],
    ["/products", "Products"],
    ["/nearwe-app", "NearWe app"],
    ["/wayyo", "Wayyo"],
    ["/vestora-ai", "Vestora AI"],
    ["/portfolio", "Portfolio"],
    ["/aboutus", "About"],
    ["/careers", "Careers"],
    ["/contact", "Contact"],
];

function breadcrumb(route, page) {
    if (route === "/") return null;
    const parts = route.split("/").filter(Boolean);
    const items = [{ name: "Home", url: absolute("/") }];
    parts.forEach((_, i) => {
        const sub = "/" + parts.slice(0, i + 1).join("/");
        const meta = metadataByPath[sub];
        const name = sub === route ? page.h1 || page.title : meta ? meta.h1 || meta.title : parts[i];
        items.push({ name, url: absolute(sub) });
    });
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: item.url })),
    };
}

function headTags(route, page) {
    const canonicalUrl = absolute(page.canonical || route);
    const image = absolute(page.image || seo.defaultImage);
    const robots = page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1";
    const metas = [
        ["name", "description", page.description],
        ["name", "robots", robots],
        ["property", "og:type", "website"],
        ["property", "og:site_name", seo.siteName],
        ["property", "og:locale", seo.locale],
        ["property", "og:title", page.title],
        ["property", "og:description", page.description],
        ["property", "og:url", canonicalUrl],
        ["property", "og:image", image],
        ["property", "og:image:alt", page.imageAlt || seo.defaultImageAlt],
        ["name", "twitter:card", "summary_large_image"],
        ["name", "twitter:title", page.title],
        ["name", "twitter:description", page.description],
        ["name", "twitter:image", image],
    ];
    const jsonLd = [...seo.siteJsonLd, ...(page.jsonLd || [])];
    const crumbs = breadcrumb(route, page);
    if (crumbs) jsonLd.push(crumbs);

    return [
        `<title>${esc(page.title)}</title>`,
        // data-rh lets react-helmet-async take these over instead of duplicating them.
        ...metas.map(([attr, key, value]) => `<meta ${attr}="${key}" data-rh="true" content="${esc(value)}">`),
        `<link rel="canonical" data-rh="true" href="${esc(canonicalUrl)}">`,
        ...jsonLd.map(jsonLdTag),
    ].join("");
}

function bodyContent(page) {
    // Replaced by React on first render; gives non-JS crawlers a real heading, summary and links.
    const links = NAV_LINKS.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("");
    return (
        `<div style="font-family:system-ui,sans-serif;max-width:720px;margin:0 auto;padding:48px 16px;color:#0f172a">` +
        `<h1 style="font-size:28px;margin:0 0 12px">${esc(page.h1 || page.title)}</h1>` +
        `<p style="font-size:16px;line-height:1.6;color:#475569">${esc(page.summary || page.description)}</p>` +
        `<nav aria-label="Site"><ul style="list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px 16px;font-size:14px">${links}</ul></nav>` +
        `</div>`
    );
}

function createRouteHtml(template, route, page) {
    let html = template
        .replace(/<title>[^<]*<\/title>/i, "")
        .replace(/<meta[^>]*data-rh="true"[^>]*>/gi, "")
        .replace(/<link[^>]*data-rh="true"[^>]*>/gi, "")
        // Idempotent: drop JSON-LD from a previous run (build/index.html is rewritten in place).
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");
    html = html.replace(/<\/head>/i, `${headTags(route, page)}</head>`);
    html = html.replace(/<div id="root">[\s\S]*?<\/div>/i, `<div id="root">${bodyContent(page)}</div>`);
    return html;
}

if (!fs.existsSync(templatePath)) {
    throw new Error(`Build output not found: ${templatePath}`);
}

const template = fs.readFileSync(templatePath, "utf8");
if (!/<div id="root">[\s\S]*?<\/div>/i.test(template)) {
    throw new Error("Could not find <div id=\"root\"> in build/index.html");
}

for (const [route, page] of Object.entries(metadataByPath)) {
    const outputPath = route === "/" ? templatePath : path.join(buildDirectory, route.slice(1), "index.html");
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, createRouteHtml(template, route, page));
}

console.log(`Generated route-specific HTML for ${Object.keys(metadataByPath).length} routes.`);

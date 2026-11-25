import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

// Single source of truth for per-route SEO. The same JSON is used by
// scripts/generate-route-html.js to pre-render each route's static HTML,
// so crawlers that don't run JavaScript still see the right tags.
type PageMetadata = {
    title: string;
    description: string;
    image?: string;
    imageAlt?: string;
    canonical?: string;
    noindex?: boolean;
    jsonLd?: object[];
};

const metadataByPath = require("../utils/routeMetadata.json") as Record<string, PageMetadata>;
const seo = require("../utils/seoConfig.json") as {
    siteUrl: string;
    siteName: string;
    defaultImage: string;
    defaultImageAlt: string;
    locale: string;
};

const absolute = (path: string) => `${seo.siteUrl}${path === "/" ? "/" : path}`;

export default function RouteMetadata() {
    const { pathname } = useLocation();
    const normalizedPath = pathname.replace(/\/+$/, "") || "/";
    const known = metadataByPath[normalizedPath];
    const page = known ?? metadataByPath["/"];
    // Unknown URLs are served the SPA shell with a 200, so keep them out of the index.
    const noindex = !known || page.noindex;
    const canonicalUrl = absolute(known ? page.canonical ?? normalizedPath : "/");
    const image = absolute(page.image ?? seo.defaultImage);

    return (
        <Helmet>
            <title>{page.title}</title>
            <meta name="description" content={page.description} />
            <meta
                name="robots"
                content={noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1"}
            />
            <link rel="canonical" href={canonicalUrl} />
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content={seo.siteName} />
            <meta property="og:locale" content={seo.locale} />
            <meta property="og:title" content={page.title} />
            <meta property="og:description" content={page.description} />
            <meta property="og:url" content={canonicalUrl} />
            <meta property="og:image" content={image} />
            <meta property="og:image:alt" content={page.imageAlt ?? seo.defaultImageAlt} />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={page.title} />
            <meta name="twitter:description" content={page.description} />
            <meta name="twitter:image" content={image} />
        </Helmet>
    );
}

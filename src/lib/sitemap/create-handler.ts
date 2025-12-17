import { NextResponse } from "next/server";

/* ===========================
   Types
=========================== */

export interface SitemapItem {
  slug: string;
  link: string;
  modified: string;
}

export interface PostTypeConfig<T = SitemapItem> {
  type: string;
  getCount: () => Promise<number>;
  getItems: (page: number, pageSize: number) => Promise<T[]>;
  url: (item: T) => string;
  lastmod?: (item: T) => string | undefined;
}

export interface SitemapConfig {
  siteUrl: string;
  pageSize?: number;
  postTypes: PostTypeConfig[];
  xslPath?: string; // default: /sitemap.xsl
}

/* ===========================
   Factory
=========================== */

export function createSitemapHandler(config: SitemapConfig) {
  const {
    siteUrl,
    postTypes,
    pageSize = 100,
    xslPath = "/sitemap.xsl",
  } = config;

  const BASE_URL = siteUrl.replace(/\/?$/, "/");

  const XML_HEADERS = `<?xml version="1.0" encoding="UTF-8"?>${
    xslPath ? `<?xml-stylesheet type="text/xsl" href="${xslPath}"?>` : ""
  }`;

  function xmlResponse(xml: string) {
    return new NextResponse(xml, {
      headers: { "Content-Type": "application/xml" },
    });
  }

  return async function GET(
    _: Request,
    props: { params: Promise<{ paths?: string[] }> },
  ) {
    const { paths = [] } = await props.params;

    /* ===========================
       /sitemap or /sitemap/index.xml
    =========================== */
    if (paths.length === 0 || paths[0] === "index.xml") {
      return xmlResponse(`${XML_HEADERS}
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${postTypes
  .map(
    (p) => `
  <sitemap>
    <loc>${BASE_URL}sitemap/${p.type}.xml</loc>
  </sitemap>`,
  )
  .join("")}
</sitemapindex>`);
    }

    const first = paths[0].replace(/\.xml$/, "");
    const postType = postTypes.find((p) => p.type === first);

    /* ===========================
       /sitemap/posts.xml
    =========================== */
    if (paths.length === 1 && postType) {
      const total = await postType.getCount();
      const pages = Math.ceil(total / pageSize);

      return xmlResponse(`${XML_HEADERS}
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Array.from({ length: pages })
  .map(
    (_, i) => `
  <sitemap>
    <loc>${BASE_URL}sitemap/${postType.type}/${i + 1}.xml</loc>
  </sitemap>`,
  )
  .join("")}
</sitemapindex>`);
    }

    /* ===========================
       /sitemap/posts/1.xml
    =========================== */
    if (paths.length === 2 && postType) {
      const page = Number(paths[1].replace(/\.xml$/, ""));
      if (Number.isNaN(page)) {
        return new NextResponse("Not found", { status: 404 });
      }

      const items = await postType.getItems(page, pageSize);

      return xmlResponse(`${XML_HEADERS}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items
  .map(
    (item) => `
  <url>
    <loc>${BASE_URL}${postType.url(item)}</loc>
    ${postType.lastmod ? `<lastmod>${postType.lastmod(item)}</lastmod>` : ""}
  </url>`,
  )
  .join("")}
</urlset>`);
    }

    return new NextResponse("Not found", { status: 404 });
  };
}

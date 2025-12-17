import { createSitemapHandler } from "@/lib/sitemap/create-handler";
import { getWpPostCount, getWpPosts } from "@/lib/wp";

const handler = createSitemapHandler({
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL!,
  pageSize: 100,
  postTypes: [
    {
      type: "posts",
      getCount: () => getWpPostCount("posts"),
      getItems: (page, size) => getWpPosts("posts", page, size),
      url: (item) => `/posts/${item.slug}`,
      lastmod: (item) => item.modified,
    },
    {
      type: "pages",
      getCount: () => getWpPostCount("pages"),
      getItems: (page, size) => getWpPosts("pages", page, size),
      url: (item) =>
        item.link.replace(process.env.WP_BASE_URL!, ""),
      lastmod: (item) => item.modified,
    },
  ],
});

export { handler as GET };

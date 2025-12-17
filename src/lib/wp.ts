

export interface WpPost {
  id: number;
  slug: string;
  modified: string;
  link: string;
}
export function untailingslashit(path: string) {
  return path.trim().replace(/\/$/, "");
}

export function trailingslashit(path: string) {
  return `${untailingslashit(path)}/`;
}

const WP_BASE = trailingslashit(process.env.WP_API_BASE!);
// Base URL of your WordPress site
const WP_API_BASE = `${WP_BASE}wp-json`;

export async function getWpPostCount(postType: string): Promise<number> {
  const url = `${WP_API_BASE}/wp/v2/${postType}?per_page=1`;
  const res = await fetch(url, { method: "HEAD" });

  if (!res.ok) {
    console.error("Failed to fetch WP post count", res.status, res.statusText);
    return 0;
  }

  // WordPress sends total posts in headers
  const total = res.headers.get("X-WP-Total");
  return total ? Number(total) : 0;
}

export async function getWpPosts(
  postType: string,
  page: number,
  pageSize: number,
): Promise<WpPost[]> {
  const url = `${WP_API_BASE}/wp/v2/${postType}?per_page=${pageSize}&page=${page}&_fields=id,link,slug,date_gmt,modified_gmt`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error("Failed to fetch WP posts", res.status, res.statusText);
    return [];
  }

  const data = await res.json();

  return data.map((post: Record<string, string | number>) => ({
    id: post.id,
    link: post.link,
    slug: post.slug,
    modified: post.modified_gmt || post.date_gmt,
  } as WpPost));
}

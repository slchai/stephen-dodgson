export type WpCategory = {
  id: number;
  name: string;
  slug: string;
  parent: number;
  count: number;
};

export type WpPost = {
  id: number;
  date: string;
  slug: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  categories: number[];
  featured_media: number;
  acf?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  _embedded?: {
    "wp:featuredmedia"?: Array<{ source_url?: string; alt_text?: string }>;
  };
};

export type WpComposition = Omit<WpPost, "categories" | "acf"> & {
  "composition-categories": number[];
  meta: Record<string, unknown>;
};

export type WpMedia = {
  id: number;
  source_url: string;
  mime_type: string;
  title: { rendered: string };
};

const apiRoot = (process.env.WORDPRESS_API_URL || "").replace(/\/$/, "");

async function wpFetchWithHeaders<T>(path: string): Promise<{ data: T; totalPages: number }> {
  if (!apiRoot) throw new Error("WORDPRESS_API_URL is not configured.");

  const response = await fetch(`${apiRoot}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`WordPress returned ${response.status} for ${path}.`);
  }

  return {
    data: await response.json() as T,
    totalPages: Math.max(1, Number(response.headers.get("X-WP-TotalPages")) || 1),
  };
}

async function wpFetch<T>(path: string): Promise<T> {
  const { data } = await wpFetchWithHeaders<T>(path);
  return data;
}

export async function getCategories(): Promise<WpCategory[]> {
  return wpFetch<WpCategory[]>("/categories?per_page=100&hide_empty=false");
}

export async function getCompositionCategories(): Promise<WpCategory[]> {
  return wpFetch<WpCategory[]>("/composition-categories?per_page=100&hide_empty=false");
}

export async function getPosts(params: {
  categoryId?: number;
  slug?: string;
  search?: string;
  perPage?: number;
  page?: number;
} = {}): Promise<WpPost[]> {
  const query = new URLSearchParams({
    per_page: String(params.perPage ?? 100),
    page: String(params.page ?? 1),
    _embed: "1",
  });
  if (params.categoryId) query.set("categories", String(params.categoryId));
  if (params.slug) query.set("slug", params.slug);
  if (params.search) query.set("search", params.search);

  return wpFetch<WpPost[]>(`/posts?${query.toString()}`);
}

export async function getAllPosts(categoryId: number): Promise<WpPost[]> {
  const posts: WpPost[] = [];
  for (let page = 1; ; page += 1) {
    const batch = await getPosts({ categoryId, page, perPage: 100 });
    posts.push(...batch);
    if (batch.length < 100) return posts;
  }
}

function getCompositionsPath(params: {
  categoryId?: number;
  categoryIds?: number[];
  slug?: string;
  search?: string;
  perPage?: number;
  page?: number;
  embed?: boolean;
} = {}): string {
  const query = new URLSearchParams({
    per_page: String(params.perPage ?? 100),
    page: String(params.page ?? 1),
  });
  if (params.embed) query.set("_embed", "1");
  if (params.categoryId) query.set("composition-categories", String(params.categoryId));
  if (params.categoryIds?.length) query.set("composition-categories", params.categoryIds.join(","));
  if (params.slug) query.set("slug", params.slug);
  if (params.search) query.set("search", params.search);

  return `/compositions?${query.toString()}`;
}

export async function getCompositions(params: {
  categoryId?: number;
  categoryIds?: number[];
  slug?: string;
  search?: string;
  perPage?: number;
  page?: number;
  embed?: boolean;
} = {}): Promise<WpComposition[]> {
  return wpFetch<WpComposition[]>(getCompositionsPath(params));
}

export async function getCompositionsPage(params: {
  categoryId?: number;
  search?: string;
  perPage: number;
  page: number;
}): Promise<{ compositions: WpComposition[]; totalPages: number }> {
  const result = await wpFetchWithHeaders<WpComposition[]>(getCompositionsPath(params));
  return { compositions: result.data, totalPages: result.totalPages };
}

export async function getAllCompositions(categoryId?: number): Promise<WpComposition[]> {
  const compositions: WpComposition[] = [];
  for (let page = 1; ; page += 1) {
    // Smaller, unembedded batches avoid timeouts and proxy limits on large
    // catalogue responses. Catalogue cards use metadata, not featured media.
    const batch = await getCompositions({ categoryId, page, perPage: 20 });
    compositions.push(...batch);
    if (batch.length < 20) return compositions;
  }
}

export async function getCompositionMedia(id: number): Promise<WpMedia | undefined> {
  try {
    return await wpFetch<WpMedia>(`/media/${id}`);
  } catch {
    return undefined;
  }
}

export function getWorkField(post: WpPost, field: string): string {
  const value = post.acf?.[field] ?? post.meta?.[field];
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

export function getCompositionField(composition: WpComposition, field: string): string {
  const value = composition.meta?.[field];
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

export function getCompositionTitle(composition: WpComposition): string {
  return getPlainText(getCompositionField(composition, "work_title")) || getPlainText(composition.title.rendered);
}

export function getFeaturedImage(post: WpPost): string | undefined {
  return post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
}

export function getPlainText(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

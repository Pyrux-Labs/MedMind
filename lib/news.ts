import "server-only";
import { env } from "@/lib/env";

/** Everything read from the news carries this tag: the panel calls `updateTag(NEWS_TAG)` after each change. */
export const NEWS_TAG = "news";
const PAGE_SIZE = 6;

export interface Article {
    slug: string;
    title: string;
    /** Markdown. */
    content: string;
    publishedAt: string;
    cover: { url: string; alt: string } | null;
    author: { name: string; avatarUrl: string | null } | null;
    /** Address of the same note in the other language, when it's published there too. */
    otherSlug: string | null;
}

interface NewsRow {
    slug: string;
    title: string;
    content: string;
    published_at: string;
    cover_path: string | null;
    cover_alt: string;
    author_name: string | null;
    author_avatar_path: string | null;
    other_slug: string | null;
}

export interface NewsIndexRow {
    slug: string;
    published_at: string;
    other_slug: string | null;
}

/** Public address of a photo of the `news` bucket. */
export function mediaUrl(path: string): string {
    return `${env("SUPABASE_URL")}/storage/v1/object/public/news/${path}`;
}

/** Reads the `news` view (published notes only). Throws when the answer isn't good, so the last good copy stays. */
async function readNews<T>(query: Record<string, string>): Promise<T[]> {
    const res = await fetch(
        `${env("SUPABASE_URL")}/rest/v1/news?${new URLSearchParams(query)}`,
        {
            headers: { apikey: env("SUPABASE_PUBLISHABLE_KEY") },
            next: { revalidate: 3600, tags: [NEWS_TAG] },
        },
    );
    if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`News: ${res.status} ${body.slice(0, 200)}`);
    }
    return res.json();
}

function toArticle(row: NewsRow): Article {
    return {
        slug: row.slug,
        title: row.title,
        content: row.content,
        publishedAt: row.published_at,
        cover: row.cover_path
            ? { url: mediaUrl(row.cover_path), alt: row.cover_alt }
            : null,
        author: row.author_name
            ? {
                  name: row.author_name,
                  avatarUrl: row.author_avatar_path
                      ? mediaUrl(row.author_avatar_path)
                      : null,
              }
            : null,
        otherSlug: row.other_slug,
    };
}

/** Address and date of every published note of a language, newest first. */
export function fetchNewsIndex(locale: string): Promise<NewsIndexRow[]> {
    return readNews<NewsIndexRow>({
        select: "slug,published_at,other_slug",
        locale: `eq.${locale}`,
        order: "published_at.desc",
    });
}

/** One page of the list; a page that doesn't exist becomes the nearest one. */
export async function fetchArticles(
    locale: string,
    page: number,
): Promise<{ articles: Article[]; page: number; pageCount: number }> {
    const { length: total } = await fetchNewsIndex(locale);
    const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);
    const rows = await readNews<NewsRow>({
        locale: `eq.${locale}`,
        order: "published_at.desc",
        offset: String((current - 1) * PAGE_SIZE),
        limit: String(PAGE_SIZE),
    });
    return { articles: rows.map(toArticle), page: current, pageCount };
}

/** A published note, or null when there's none with that address. */
export async function fetchArticleBySlug(
    slug: string,
    locale: string,
): Promise<Article | null> {
    if (!/^[a-z0-9-]{1,200}$/.test(slug)) return null;
    const [row] = await readNews<NewsRow>({
        locale: `eq.${locale}`,
        slug: `eq.${slug}`,
        limit: "1",
    });
    return row ? toArticle(row) : null;
}

/** Path of a note in each language; null where it isn't published. */
export function articlePaths(
    locale: string,
    slug: string,
    otherSlug: string | null,
): Record<string, string | null> {
    return {
        [locale]: `/news/${slug}`,
        [locale === "es" ? "en" : "es"]: otherSlug && `/news/${otherSlug}`,
    };
}

/** "17 de marzo de 2026" / "March 17, 2026", in Argentina's time (the server runs in UTC). */
export function formatNewsDate(date: string, locale: string): string {
    return new Date(date).toLocaleDateString(
        locale === "es" ? "es-AR" : "en-US",
        {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "America/Argentina/Buenos_Aires",
        },
    );
}

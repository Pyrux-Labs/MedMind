import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { articlePaths, fetchNewsIndex } from "@/lib/news";
import { pageAlternates, type LocalePaths } from "@/lib/site";

const STATIC_ROUTES = ["", "/about", "/contact", "/news"];

/** Address and languages of a page, both taken from its hreflang. */
function entry(locale: string, path: LocalePaths) {
    const { languages } = pageAlternates(locale, path);
    return { url: languages[locale], alternates: { languages } };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const pages = routing.locales.flatMap((locale) =>
        STATIC_ROUTES.map((route) => ({
            ...entry(locale, route),
            changeFrequency:
                route === "/news" ? ("weekly" as const) : ("monthly" as const),
            priority: route === "" ? 1 : 0.8,
        })),
    );
    const notes = await Promise.all(
        routing.locales.map(async (locale) => {
            // Without the news the sitemap still goes out; the next hour's copy has them.
            const index = await fetchNewsIndex(locale).catch(() => []);
            return index.map((note) => ({
                ...entry(
                    locale,
                    articlePaths(locale, note.slug, note.other_slug),
                ),
                lastModified: note.published_at,
                changeFrequency: "monthly" as const,
                priority: 0.6,
            }));
        }),
    );
    return [...pages, ...notes.flat()];
}

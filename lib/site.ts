import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

export const BASE_URL =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.medmind.com.ar";

export const CONTACT = {
    email: "info@medmindls.com",
    linkedin: "https://www.linkedin.com/company/medmind-linguistic-solutions",
    instagram: "https://www.instagram.com/medmindls",
};

/** The site's sections: address and name (texts in `nav`). */
export const SECTIONS = [
    ["/", "home"],
    ["/news", "news"],
    ["/about", "about"],
    ["/contact", "contact"],
] as const;

/** The same path in every language, or one per language when it changes (a note): null where the page doesn't exist. */
export type LocalePaths = string | Record<string, string | null>;

/** Canonical and hreflang of a page. */
export function pageAlternates(
    locale: string,
    path: LocalePaths,
): { canonical: string; languages: Record<string, string> } {
    const languages: Record<string, string> = {};
    for (const l of routing.locales) {
        const p = typeof path === "string" ? path : path[l];
        if (p !== null && p !== undefined) languages[l] = `${BASE_URL}/${l}${p}`;
    }
    return {
        canonical: languages[locale],
        languages: {
            ...languages,
            "x-default": languages[routing.defaultLocale] ?? languages[locale],
        },
    };
}

/**
 * Metadata of a page, complete: a page's `openGraph` and `twitter` replace the layout's instead of adding to them.
 * `article` = the page is a note.
 */
export function pageMetadata({
    locale,
    path,
    title,
    description,
    article,
}: {
    locale: string;
    path: LocalePaths;
    title: string;
    description: string;
    article?: { publishedAt: string; cover: { url: string; alt: string } | null };
}): Metadata {
    const alternates = pageAlternates(locale, path);
    const images = [
        article?.cover ?? {
            url: "/og-image.png",
            width: 1200,
            height: 630,
            alt: "MedMind — Linguistic Solutions",
        },
    ];
    const openGraph = {
        title,
        description,
        images,
        url: alternates.canonical,
        siteName: "MedMind",
        locale: locale === "es" ? "es_AR" : "en_US",
    };
    return {
        title,
        description,
        alternates,
        openGraph: article
            ? { ...openGraph, type: "article", publishedTime: article.publishedAt }
            : { ...openGraph, type: "website" },
        twitter: { card: "summary_large_image", title, description, images },
    };
}

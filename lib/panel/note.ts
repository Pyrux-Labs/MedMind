import { routing } from "@/i18n/routing";

export const LOCALES = routing.locales;
export type Locale = (typeof LOCALES)[number];
export const LANGUAGE_NAME: Record<Locale, string> = {
    es: "español",
    en: "inglés",
};

export const LIMITS = { title: 200, content: 100_000, coverAlt: 300 };

export interface NoteText {
    title: string;
    content: string;
    coverAlt: string;
}

/** What the editor sends to be saved. */
export interface NoteInput {
    id: number | null;
    /** `updated_at` of the version on screen: if somebody saved in between, nothing is overwritten. */
    seen: string | null;
    authorId: number | null;
    removeCover: boolean;
    texts: Record<Locale, NoteText & { published: boolean }>;
}

export const isEmpty = (t: NoteText) => !t.title.trim() && !t.content.trim();

/** What a text needs before being published, or null when it's ready. */
export function missingIn(t: NoteText, locale: Locale): string | null {
    if (!t.title.trim()) return `Falta el título en ${LANGUAGE_NAME[locale]}.`;
    if (!t.content.trim()) return `Falta el texto en ${LANGUAGE_NAME[locale]}.`;
    return null;
}

const isObject = (v: unknown): v is Record<string, unknown> =>
    typeof v === "object" && v !== null;
const isId = (v: unknown): v is number =>
    typeof v === "number" && Number.isSafeInteger(v) && v > 0;
const isText = (v: unknown, max: number): v is string =>
    typeof v === "string" && v.length <= max;

/** The note as it came from the browser, or null when it isn't one. */
export function parseNote(json: unknown): NoteInput | null {
    let raw: unknown;
    try {
        raw = JSON.parse(String(json));
    } catch {
        return null;
    }
    if (!isObject(raw) || !isObject(raw.texts)) return null;
    const { id, seen, authorId, removeCover } = raw;
    if (id !== null && !isId(id)) return null;
    if (seen !== null && !isText(seen, 40)) return null;
    if (authorId !== null && !isId(authorId)) return null;

    const texts = {} as NoteInput["texts"];
    for (const locale of LOCALES) {
        const t = raw.texts[locale];
        if (
            !isObject(t) ||
            !isText(t.title, LIMITS.title) ||
            !isText(t.content, LIMITS.content) ||
            !isText(t.coverAlt, LIMITS.coverAlt)
        )
            return null;
        texts[locale] = {
            title: t.title,
            content: t.content,
            coverAlt: t.coverAlt,
            published: t.published === true,
        };
    }
    return { id, seen, authorId, removeCover: removeCover === true, texts };
}

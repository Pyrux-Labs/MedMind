"use server";

import { updateTag } from "next/cache";
import { NEWS_TAG, mediaUrl } from "@/lib/news";
import {
    LOCALES,
    isEmpty,
    missingIn,
    parseNote,
    type Locale,
} from "@/lib/panel/note";
import { photoIn, removePhoto, uploadPhoto } from "@/lib/panel/photos";
import {
    NOT_A_PHOTO,
    SESSION_EXPIRED,
    explain,
    type Result,
} from "@/lib/panel/result";
import { getEditor } from "@/lib/panel/session";
import { freeSlug, slugify } from "@/lib/panel/slug";

export type SavedNote = {
    id: number;
    seen: string;
    coverUrl: string | null;
    slugs: Partial<Record<Locale, string>>;
};

const fail = (error: string) => ({ ok: false as const, error });

/** Saves a note in both languages, with its photo. A language is on the site when its `published` is true. */
export async function saveNote(form: FormData): Promise<Result<SavedNote>> {
    const editor = await getEditor();
    if (!editor) return fail(SESSION_EXPIRED);
    const { supabase } = editor;
    const input = parseNote(form.get("note"));
    if (!input)
        return fail("No se pudo leer la nota. Recargá la página y probá de nuevo.");
    if (LOCALES.every((l) => isEmpty(input.texts[l])))
        return fail("Escribí un título o un texto primero.");

    // The photo and the addresses in use are read here, never taken from the browser.
    const current =
        input.id === null
            ? null
            : await supabase
                  .from("notes")
                  .select("cover_path, note_texts(locale, slug, published_at)")
                  .eq("id", input.id)
                  .maybeSingle();
    if (current?.error) return fail(explain(current.error));
    if (current && !current.data)
        return fail("Esta nota ya no existe: alguien la borró.");
    const before = current?.data ?? null;

    const texts = [];
    const slugs: SavedNote["slugs"] = {};
    for (const locale of LOCALES) {
        const text = input.texts[locale];
        const missing = text.published && missingIn(text, locale);
        if (missing) return fail(missing);
        // The description of the photo may come before the text.
        if (isEmpty(text) && !text.coverAlt.trim()) continue;

        // Once published, a note keeps its address even if the title changes: there may be links to it.
        const saved = before?.note_texts.find((t) => t.locale === locale);
        let slug = saved?.slug;
        if (!saved?.published_at) {
            const base = text.title.trim()
                ? slugify(text.title)
                : `borrador-${crypto.randomUUID().slice(0, 8)}`;
            const { data: taken, error } = await supabase
                .from("note_texts")
                .select("slug")
                .eq("locale", locale)
                .like("slug", `${base}%`)
                .neq("note_id", input.id ?? 0);
            if (error) return fail(explain(error));
            slug = freeSlug(
                base,
                taken.map((t) => t.slug),
            );
        }
        slugs[locale] = slug;
        texts.push({
            locale,
            slug,
            title: text.title,
            content: text.content,
            cover_alt: text.coverAlt,
            published: text.published,
        });
    }

    const photo = photoIn(form);
    let uploaded: string | null = null;
    if (photo) {
        try {
            uploaded = await uploadPhoto(supabase, "covers", photo);
        } catch (error) {
            console.error("Panel: photo not uploaded", error);
            return fail("No se pudo subir la foto. Probá de nuevo en un momento.");
        }
        if (!uploaded) return fail(NOT_A_PHOTO);
    }
    const oldCover = before?.cover_path ?? null;
    const cover = uploaded ?? (input.removeCover ? null : oldCover);

    const { data: saved, error } = await supabase
        .rpc("save_note", {
            p_id: input.id ?? undefined,
            p_seen: input.seen ?? undefined,
            p_author_id: input.authorId ?? undefined,
            p_cover_path: cover ?? undefined,
            p_texts: texts,
        })
        .single();
    if (error) {
        // Without a code the answer got lost on the way: the note may be saved and using the photo.
        if (error.code) await removePhoto(supabase, uploaded);
        return fail(explain(error));
    }
    if (oldCover !== cover) await removePhoto(supabase, oldCover);
    updateTag(NEWS_TAG);
    return {
        ok: true,
        id: saved.id,
        seen: saved.updated_at,
        coverUrl: cover && mediaUrl(cover),
        slugs,
    };
}

export async function deleteNote(id: number): Promise<Result> {
    const editor = await getEditor();
    if (!editor) return fail(SESSION_EXPIRED);
    const { data, error } = await editor.supabase
        .from("notes")
        .delete()
        .eq("id", id)
        .select("cover_path");
    if (error) return fail(explain(error));
    for (const note of data) await removePhoto(editor.supabase, note.cover_path);
    updateTag(NEWS_TAG);
    return { ok: true };
}

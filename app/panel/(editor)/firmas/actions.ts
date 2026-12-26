"use server";

import { updateTag } from "next/cache";
import { NEWS_TAG, mediaUrl } from "@/lib/news";
import { photoIn, removePhoto, uploadPhoto } from "@/lib/panel/photos";
import {
    NOT_A_PHOTO,
    SESSION_EXPIRED,
    explain,
    type Result,
} from "@/lib/panel/result";
import { getEditor } from "@/lib/panel/session";

const fail = (error: string) => ({ ok: false as const, error });

/** Adds an author, or changes the one in `id`. */
export async function saveAuthor(
    form: FormData,
): Promise<Result<{ avatarUrl: string | null }>> {
    const editor = await getEditor();
    if (!editor) return fail(SESSION_EXPIRED);
    const { supabase } = editor;
    const id = Number(form.get("id")) || null;
    const name = String(form.get("name") ?? "").trim();
    if (!name) return fail("Falta el nombre.");
    if (name.length > 120) return fail("El nombre es demasiado largo.");

    let oldAvatar: string | null = null;
    if (id) {
        const { data, error } = await supabase
            .from("authors")
            .select("avatar_path")
            .eq("id", id)
            .maybeSingle();
        if (error) return fail(explain(error));
        if (!data) return fail("Esa firma ya no existe. Recargá la página.");
        oldAvatar = data.avatar_path;
    }

    const photo = photoIn(form);
    let uploaded: string | null = null;
    if (photo) {
        try {
            uploaded = await uploadPhoto(supabase, "authors", photo);
        } catch (error) {
            console.error("Panel: photo not uploaded", error);
            return fail("No se pudo subir la foto. Probá de nuevo en un momento.");
        }
        if (!uploaded) return fail(NOT_A_PHOTO);
    }
    const avatar =
        uploaded ?? (form.get("removePhoto") === "1" ? null : oldAvatar);

    const row = { name, avatar_path: avatar };
    const { error } = id
        ? await supabase.from("authors").update(row).eq("id", id)
        : await supabase.from("authors").insert(row);
    if (error) {
        await removePhoto(supabase, uploaded);
        return fail(explain(error));
    }
    if (oldAvatar !== avatar) await removePhoto(supabase, oldAvatar);
    updateTag(NEWS_TAG);
    return { ok: true, avatarUrl: avatar && mediaUrl(avatar) };
}

export async function deleteAuthor(id: number): Promise<Result> {
    const editor = await getEditor();
    if (!editor) return fail(SESSION_EXPIRED);
    const { data, error } = await editor.supabase
        .from("authors")
        .delete()
        .eq("id", id)
        .select("avatar_path");
    if (error)
        return fail(
            error.code === "23503"
                ? "Tiene notas a su nombre: cambiales la firma antes de borrarla."
                : explain(error),
        );
    for (const a of data) await removePhoto(editor.supabase, a.avatar_path);
    updateTag(NEWS_TAG);
    return { ok: true };
}

import "server-only";
import type { createClient } from "@/lib/supabase/server";

export type Supabase = Awaited<ReturnType<typeof createClient>>;

const starts = (bytes: Uint8Array, text: string, from = 0) =>
    [...text].every((c, i) => bytes[from + i] === c.charCodeAt(0));

/** Type by the file's first bytes: name and declared type can say anything. */
export function photoType(bytes: Uint8Array): [type: string, ext: string] | null {
    if (starts(bytes, "\xff\xd8\xff")) return ["image/jpeg", "jpg"];
    if (starts(bytes, "\x89PNG\r\n\x1a\n")) return ["image/png", "png"];
    if (starts(bytes, "RIFF") && starts(bytes, "WEBP", 8))
        return ["image/webp", "webp"];
    return null;
}

/** Uploads the photo of a form. Returns its path, or null when the file isn't a photo. */
export async function uploadPhoto(
    supabase: Supabase,
    folder: "covers" | "authors",
    file: File,
): Promise<string | null> {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = photoType(bytes);
    if (!type) return null;
    const path = `${folder}/${crypto.randomUUID()}.${type[1]}`;
    const { error } = await supabase.storage.from("news").upload(path, bytes, {
        contentType: type[0],
        cacheControl: "31536000",
    });
    if (error) throw error;
    return path;
}

/** Deletes a photo nobody uses any more; if it can't, it only stays taking up room. */
export async function removePhoto(supabase: Supabase, path: string | null) {
    if (!path) return;
    const { error } = await supabase.storage.from("news").remove([path]);
    if (error) console.error("Panel: photo not deleted", path, error.message);
}

/** The photo chosen in a form, if there's one. */
export function photoIn(form: FormData): File | null {
    const photo = form.get("photo");
    return photo instanceof File && photo.size > 0 ? photo : null;
}

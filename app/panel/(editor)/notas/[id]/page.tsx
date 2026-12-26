import type { Metadata } from "next";
import Link from "next/link";
import NoteEditor, { type EditorNote } from "@/components/Panel/NoteEditor";
import { mediaUrl } from "@/lib/news";
import { fetchAuthors } from "@/lib/panel/authors";
import type { Locale } from "@/lib/panel/note";
import { requireEditor } from "@/lib/panel/session";
import { BASE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Editar nota" };

export default async function EditNotePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { supabase } = await requireEditor();
    const id = Number((await params).id);
    const [{ data: note, error }, authors] = await Promise.all([
        supabase
            .from("notes")
            .select("id, updated_at, author_id, cover_path, note_texts(*)")
            .eq("id", Number.isSafeInteger(id) ? id : 0)
            .maybeSingle(),
        fetchAuthors(supabase),
    ]);
    if (error) throw error;
    if (!note)
        return (
            <div className="flex flex-col gap-6">
                <h1 className="main-title">Esta nota no existe</h1>
                <Link href="/panel" className="label underline underline-offset-4">
                    Volver a las notas
                </Link>
            </div>
        );

    const text = (locale: Locale): EditorNote["texts"][Locale] => {
        const t = note.note_texts.find((x) => x.locale === locale);
        return {
            title: t?.title ?? "",
            content: t?.content ?? "",
            coverAlt: t?.cover_alt ?? "",
            published: t?.published ?? false,
            slug: t?.slug ?? null,
        };
    };
    return (
        <>
            <h1 className="main-title mb-8">Editar nota</h1>
            <NoteEditor
                key={note.id}
                note={{
                    id: note.id,
                    seen: note.updated_at,
                    authorId: note.author_id,
                    coverUrl: note.cover_path && mediaUrl(note.cover_path),
                    texts: { es: text("es"), en: text("en") },
                }}
                authors={authors}
                siteUrl={BASE_URL}
            />
        </>
    );
}

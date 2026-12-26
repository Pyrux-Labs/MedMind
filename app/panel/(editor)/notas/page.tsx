import type { Metadata } from "next";
import Link from "next/link";
import NoteEditor, { type EditorNote } from "@/components/Panel/NoteEditor";
import { mediaUrl } from "@/lib/news";
import { fetchAuthors } from "@/lib/panel/authors";
import type { Locale } from "@/lib/panel/note";
import { requireEditor } from "@/lib/panel/session";
import { BASE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Nota" };

const EMPTY = { title: "", content: "", coverAlt: "", published: false, slug: null };
const NEW_NOTE: EditorNote = {
    id: null,
    seen: null,
    authorId: null,
    coverUrl: null,
    texts: { es: EMPTY, en: EMPTY },
};

type Supabase = Awaited<ReturnType<typeof requireEditor>>["supabase"];

async function fetchNote(supabase: Supabase, id: number): Promise<EditorNote | null> {
    const { data: note, error } = await supabase
        .from("notes")
        .select("id, updated_at, author_id, cover_path, note_texts(*)")
        .eq("id", Number.isSafeInteger(id) ? id : 0)
        .maybeSingle();
    if (error) throw error;
    if (!note) return null;
    const text = (locale: Locale): EditorNote["texts"][Locale] => {
        const t = note.note_texts.find((x) => x.locale === locale);
        return t ? { ...t, coverAlt: t.cover_alt } : EMPTY;
    };
    return {
        id: note.id,
        seen: note.updated_at,
        authorId: note.author_id,
        coverUrl: note.cover_path && mediaUrl(note.cover_path),
        texts: { es: text("es"), en: text("en") },
    };
}

/**
 * A new note, or the one in `?id=`. Both live in one address on purpose: the first save only adds the id, and the editor
 * isn't loaded again under the hands of who's still writing.
 */
export default async function NotePage({
    searchParams,
}: {
    searchParams: Promise<{ id?: string }>;
}) {
    const { supabase } = await requireEditor();
    const { id } = await searchParams;
    const [note, authors] = await Promise.all([
        id ? fetchNote(supabase, Number(id)) : NEW_NOTE,
        fetchAuthors(supabase),
    ]);
    if (!note)
        return (
            <div className="flex flex-col gap-6">
                <h1 className="main-title">Esta nota no existe</h1>
                <Link href="/panel" className="label underline underline-offset-4">
                    Volver a las notas
                </Link>
            </div>
        );
    return (
        <>
            <h1 className="main-title mb-8">{id ? "Editar nota" : "Nueva nota"}</h1>
            <NoteEditor note={note} authors={authors} siteUrl={BASE_URL} />
        </>
    );
}

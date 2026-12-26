import type { Metadata } from "next";
import NoteEditor from "@/components/Panel/NoteEditor";
import { fetchAuthors } from "@/lib/panel/authors";
import { requireEditor } from "@/lib/panel/session";
import { BASE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Nueva nota" };

const EMPTY = { title: "", content: "", coverAlt: "", published: false, slug: null };

export default async function NewNotePage() {
    const { supabase } = await requireEditor();
    return (
        <>
            <h1 className="main-title mb-8">Nueva nota</h1>
            <NoteEditor
                note={{
                    id: null,
                    seen: null,
                    authorId: null,
                    coverUrl: null,
                    texts: { es: EMPTY, en: EMPTY },
                }}
                authors={await fetchAuthors(supabase)}
                siteUrl={BASE_URL}
            />
        </>
    );
}

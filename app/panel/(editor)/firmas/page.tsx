import type { Metadata } from "next";
import AuthorForm from "@/components/Panel/AuthorForm";
import { card } from "@/components/Panel/styles";
import { mediaUrl } from "@/lib/news";
import { requireEditor } from "@/lib/panel/session";

export const metadata: Metadata = { title: "Firmas" };

export default async function AuthorsPage() {
    const { supabase } = await requireEditor();
    const { data: authors, error } = await supabase
        .from("authors")
        .select("id, name, avatar_path, notes(count)")
        .order("name");
    if (error) throw error;

    return (
        <div className="flex flex-col gap-8">
            <h1 className="main-title">Firmas</h1>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {authors.map((a) => (
                    <li key={a.id} className={card}>
                        <AuthorForm
                            author={{
                                id: a.id,
                                name: a.name,
                                avatarUrl: a.avatar_path && mediaUrl(a.avatar_path),
                                notes: a.notes[0]?.count ?? 0,
                            }}
                        />
                    </li>
                ))}
                <li className={card}>
                    <h2 className="subtitle mb-4">Agregar firma</h2>
                    <AuthorForm />
                </li>
            </ul>
        </div>
    );
}

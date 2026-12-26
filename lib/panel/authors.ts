import "server-only";
import type { Supabase } from "./photos";

/** Authors by name, for the note's list of signatures. */
export async function fetchAuthors(supabase: Supabase) {
    const { data, error } = await supabase
        .from("authors")
        .select("id, name")
        .order("name");
    if (error) throw error;
    return data;
}

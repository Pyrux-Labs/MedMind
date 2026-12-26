import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** The signed-in account and its connection to Supabase, or null. */
export const getEditor = cache(async () => {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    return data ? { supabase, email: String(data.claims.email ?? "") } : null;
});

/** For the panel's pages: without a session, to the login. */
export async function requireEditor() {
    const editor = await getEditor();
    if (!editor) redirect("/panel/login");
    return editor;
}

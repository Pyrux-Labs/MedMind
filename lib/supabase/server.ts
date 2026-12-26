import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { COOKIE_OPTIONS } from "./cookie";
import type { Database } from "./database.types";

/** Supabase as the signed-in editor: the database's own rules decide what they can do. */
export async function createClient() {
    const store = await cookies();
    return createServerClient<Database>(
        env("SUPABASE_URL"),
        env("SUPABASE_PUBLISHABLE_KEY"),
        {
            cookieOptions: COOKIE_OPTIONS,
            cookies: {
                getAll: () => store.getAll(),
                setAll: (all) => {
                    try {
                        for (const { name, value, options } of all)
                            store.set(name, value, options);
                    } catch {
                        // A page can't write cookies while it renders; the proxy has already renewed the session.
                    }
                },
            },
        },
    );
}

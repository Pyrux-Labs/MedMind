import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import type { Database } from "./database.types";

/** Supabase with the secret key, above every rule: only for the "new password" link. */
export const createAdminClient = () =>
    createClient<Database>(env("SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
        auth: { persistSession: false, autoRefreshToken: false },
    });

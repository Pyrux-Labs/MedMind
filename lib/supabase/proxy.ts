import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { COOKIE_OPTIONS } from "./cookie";

/** Renews the editor's session before the page renders, which can't write cookies. */
export async function refreshSession(request: NextRequest) {
    let response = NextResponse.next({ request });
    const supabase = createServerClient(
        env("SUPABASE_URL"),
        env("SUPABASE_PUBLISHABLE_KEY"),
        {
            cookieOptions: COOKIE_OPTIONS,
            cookies: {
                getAll: () => request.cookies.getAll(),
                setAll: (all, headers) => {
                    for (const { name, value } of all)
                        request.cookies.set(name, value);
                    response = NextResponse.next({ request });
                    for (const { name, value, options } of all)
                        response.cookies.set(name, value, options);
                    for (const [name, value] of Object.entries(headers))
                        response.headers.set(name, value);
                },
            },
        },
    );
    await supabase.auth.getClaims();
    return response;
}

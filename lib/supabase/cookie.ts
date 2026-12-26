import type { CookieOptionsWithName } from "@supabase/ssr";

/** The panel's session: a cookie only the server reads, and only under /panel. */
export const COOKIE_OPTIONS: CookieOptionsWithName = {
    name: "medmind-panel",
    path: "/panel",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
};

import { env } from "@/lib/env";

// Supabase pauses a free project after a week without use, and the site keeps its own copy of the news: once a day
// this asks for real (Vercel cron, see vercel.json).
export async function GET(request: Request) {
    if (
        request.headers.get("authorization") !== `Bearer ${env("CRON_SECRET")}`
    ) {
        return Response.json({ ok: false }, { status: 401 });
    }
    const res = await fetch(
        `${env("SUPABASE_URL")}/rest/v1/news?select=slug&limit=1`,
        {
            headers: { apikey: env("SUPABASE_PUBLISHABLE_KEY") },
            cache: "no-store",
        },
    );
    if (!res.ok) {
        console.error("[keepalive] Supabase answered", res.status);
        return Response.json({ ok: false }, { status: 502 });
    }
    return Response.json({ ok: true });
}

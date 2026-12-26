import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { refreshSession } from "./lib/supabase/proxy";

const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    if (pathname === "/panel" || pathname.startsWith("/panel/"))
        return refreshSession(request);
    // cms.medmind.com.ar is only the panel
    if (request.headers.get("host")?.startsWith("cms."))
        return NextResponse.redirect(new URL("/panel", request.url));
    return intl(request);
}

export const config = {
    matcher: ["/", "/(es|en)/:path*", "/((?!api|_next|_vercel|.*\\..*).*)"],
};

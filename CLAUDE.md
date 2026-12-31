# MedMind
Translation company, health + education, EN↔ES (US + LATAM). This repo = institutional site + news panel. Prod `https://www.medmind.com.ar`. State: `TODO.md` › `## Now`.

## Stack (what isn't obvious)
- Next.js 16 App Router, React Compiler on (no manual memo) · `proxy.ts`, not `middleware.ts` · Tailwind v4 (tokens + utilities in `app/globals.css`) · next-intl, `es` default, prefix always · npm.
- Vercel: push to `main` = production, region gru1. A request takes up to 4.5 MB there → files capped at 4 MB (`lib/contact.ts`, panel photos).
- Server components by default; the browser only gets the texts listed in `app/[locale]/layout.tsx`: a new client component that uses another group → add it there.
- Checks: `~/.claude/bin/check` (typecheck + lint; `check build` too). `next.config.ts` needs `SUPABASE_URL` → no `.env.local`, no build (`vercel env pull .env.local`).
- Pages: `npx playwright test` after a build; `SITE=https://…` runs it on a deployed site. Contact form is intercepted there: never a real send. CI has no database (`e2e/news-stub.mjs`).

## News = Supabase (Strapi is gone)
- Site reads the view `public.news` with the publishable key (`lib/news.ts`, cache tag `news`, 1 h). The panel calls `updateTag` → changes show at once.
- A note = one row + one text per language, each with its own slug and its own published/draft state. First publication date never changes.
- Panel `/panel` (also `cms.medmind.com.ar`), Spanish only, writes AS the signed-in editor: the database rules decide, not the UI. Secret key only for the "new password" link (`lib/supabase/admin.ts`).
- New editor: create the user in Supabase Auth (sign-ups are closed) + its id in `private.editors`.
- Schema change → new file in `supabase/migrations`, apply it, regenerate `lib/supabase/database.types.ts`.
- `/api/cron/keepalive` daily: a free Supabase project pauses after a week idle.

## Brand (manual: don't change)
- Colors: only the tokens in `globals.css`. Fonts: Butler titles, Cooper Hewitt text, Poppins buttons (`--keep-calm`: legacy name, never rename).
- Serene, responsible, human (Caregiver + Sage): _"Esto está en buenas manos."_ Calm professional tone, "usted", nothing urgent or commercial. Audience: health/education institutions, professionals with sensitive documents.
- Soft entrances, once (`Reveal` + `slide-in-*`, `fade-up`, `scale-in`): visible without JS and with reduced motion. Don't add more.

## Rules
- Texts in both `i18n/locales/{es,en}.json`; panel texts inline.
- Repo is PUBLIC: no keys, private mails or client data in code, commits or PRs.
- Clean what comes from outside; never log a message or a file from the contact form.
- SEO first: `pageMetadata` (`lib/site.ts`) on every page, one `h1`, sitemap and hreflang only with published notes.
- Mobile first, no unneeded deps, edit before creating files.

## Env (names)
Everywhere: `SUPABASE_URL` `SUPABASE_PUBLISHABLE_KEY` `SMTP_HOST` `SMTP_PORT` `SMTP_SECURE` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` `SMTP_FROM_NAME` `SMTP_TO` (inbox of the contact form: real one, also from `npm run dev`) · only production: `SUPABASE_SECRET_KEY` `CRON_SECRET` · optional `NEXT_PUBLIC_SITE_URL`

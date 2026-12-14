# MedMind
Translation company, health + education, EN↔ES (US + LATAM). This repo = institutional site. Prod `https://www.medmind.com.ar`

## Stack
Next.js 16 App Router (uses `proxy.ts`, not `middleware.ts`) · TS5 · Tailwind v4 (`@tailwindcss/postcss`) · next-intl v4 (`es` default, `en`, prefix `always`) · Strapi headless CMS `https://cms.medmind.com.ar` (news/articles) · Nodemailer 8 (contact form via SMTP) · react-markdown 10 (CMS articles) · React Compiler on

## Files (path → role)
app/layout.tsx → root layout (no HTML wrapper) · globals.css → fonts, colors, animations, CSS utils · manifest.ts (basic PWA) · sitemap.ts (static routes + CMS articles) · robots.ts
app/[locale]/layout.tsx → HTML wrapper, providers, NavBar+Footer, JSON-LD Organization, generateMetadata · page.tsx landing · about/ · contact/ (form) · news/ (paginated list) · news/[slug]/ (article, JSON-LD Article)
app/api/contact/route.ts → POST w/ honeypot, validation, Nodemailer
components/common/: NavBar, Footer, MainButton, Title, LanguageDropdown, MobileMenu, SocialButton, Toast, ArticleLocaleContext, MarkdownContent
components/Landing/: Top (hero), Content (img+text), Service, Values, Contact (CTA) · AboutUs/: Top, CardsContainer (flip cards), Card, Content (founders), Founder · ContactUs/: Form (i18n countries), Footer (contact info) · News/: Card, Content (markdown), Top, Pagination, Footer (author)
hooks/useScrollReveal.ts → IntersectionObserver, threshold 0.15, trigger once
i18n/: routing, navigation, request, locales/{en,es}.json · lib/: strapi.ts (URLs), api/articles.ts (paginated fetch), markdown.ts (stripMarkdown) · proxy.ts → next-intl middleware

## Fonts
font	use	weight	file
Butler	titles (.main-title)	500	Butler-Medium.woff2
Cooper Hewitt	subtitles, text, labels	500/375	CooperHewitt-Medium/Book.woff2
Nunito Sans	buttons (.button)	600	NunitoSans-SemiBold.woff2
CSS var `--keep-calm` → "Nunito Sans" (legacy name, never rename).

## Palette (DO NOT MODIFY)
var	value	use
--color-main-color	hsl(186, 100%, 13%)	main / text
--color-text-color	hsl(186, 100%, 13%, 80%)	body text
--color-footer-labels	hsl(186, 100%, 13%, 60%)	footer labels
--color-main-bg	hsl(187, 13%, 87%)	main bg
--color-secondary-bg	hsl(47, 18%, 80%)	secondary bg
--color-secondary-color	hsl(167, 24%, 66%)	accents
--color-white	#ffffff	white
--color-red	hsl(359, 100%, 61%)	errors

## Animations (soft, serene brand; IntersectionObserver, once)
`.slide-in-left/.slide-in-right` Content, Service, Values 800ms · `.fade-up` Contact CTA, CardsContainer, Title 700ms · `.scale-in` AboutUs Cards w/ stagger 700ms · `.hero-title/.hero-subtitle/.hero-cta` hero entrance · `.animate-page-in` page transition 400ms · delays `.reveal-delay-1/2/3` 200/400/600ms

## SEO (in place)
`generateMetadata` on all pages (OG, Twitter Cards, keywords, hreflang) · dynamic sitemap w/ CMS articles · `robots.ts` allow all, disallow `/api/` · JSON-LD Organization (layout) + Article (news/[slug]) · unique meta descriptions per page, both langs · manifest.ts · contact form honeypot

## Responsive
Mobile-first; breakpoints `sm:` 640 `md:` 768 `lg:` 1024 `xl:` 1280 `2xl:` 1536px · main wrapper `px-5 md:px-8 lg:mx-[8%] xl:mx-auto xl:max-w-7xl xl:px-6` · type via `clamp()` · `overflow-x-hidden` on body

## Change rules
1 never change colors (brand manual) · 2 never change fonts (Butler, Cooper Hewitt, Nunito Sans official) · 3 no unneeded deps (light bundle) · 4 don't over-animate (brand serenity) · 5 no urgent/commercial language: calm, professional tone · 6 new texts in both `en.json`/`es.json` · 7 sanitize inputs (sensitive info) · 8 SEO first · 9 Tailwind v4 classes, avoid unneeded custom CSS · 10 prefer editing existing files, don't create unneeded ones

## Brand personality
Serene, responsible, human; calm, clear, judicious. Archetype Caregiver + Sage. Feeling: _"Esto esta en buenas manos."_ Audience: health/education institutions, clinics, universities, professionals w/ sensitive docs.

## Env
`SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE, SMTP_FROM_NAME, SMTP_FROM, SMTP_TO, NEXT_PUBLIC_STRAPI_URL` (default https://cms.medmind.com.ar)

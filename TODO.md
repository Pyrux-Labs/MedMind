# TODO — MedMind

## Now (2026-12-26)
- Live: news in Supabase with their panel (#2), `cms.medmind.com.ar` = the panel (the old Strapi server is off).
- This branch: whole site reviewed (phone menu, forms, 404, accessibility, SEO, −23 KB of JavaScript).
- Known, can wait: a session closed from elsewhere sends the editor to the login in the middle of a save (the text is offered again when the note is opened; a photo just chosen isn't) · Supabase counts failed logins by Vercel's address: if somebody abuses it, forward the visitor's.
- Known, how Next works: the 404 page (`notFound()`) is drawn by the browser, so without JavaScript only its status arrives.
- Verify: `~/.claude/bin/check typecheck lint build`; by hand: publish a note with photo in `/panel`, see it in `/es/news`, send the contact form.

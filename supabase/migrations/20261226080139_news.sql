-- News of the site: notes in es/en, authors and photos.
-- The public site reads `public.news` (published only) with the publishable key. The panel (/panel) writes signed in, and only
-- accounts listed in `private.editors` can. Sign-ups are closed in the Auth settings: accounts are added by hand.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table private.editors (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.editors enable row level security;

create function private.is_editor() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.editors e where e.user_id = (select auth.uid())) $$;
revoke all on function private.is_editor() from public, anon;
grant execute on function private.is_editor() to authenticated;

create table public.authors (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  avatar_path text check (char_length(avatar_path) <= 300),
  created_at timestamptz not null default now()
);

create table public.notes (
  id bigint generated always as identity primary key,
  author_id bigint references public.authors (id) on delete restrict,
  cover_path text check (char_length(cover_path) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_author_id_idx on public.notes (author_id);

create table public.note_texts (
  note_id bigint not null references public.notes (id) on delete cascade,
  locale text not null check (locale in ('es', 'en')),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 200),
  title text not null default '' check (char_length(title) <= 200),
  content text not null default '' check (char_length(content) <= 100000),
  cover_alt text not null default '' check (char_length(cover_alt) <= 300),
  published boolean not null default false,
  published_at timestamptz,
  primary key (note_id, locale),
  unique (locale, slug),
  constraint note_texts_published_complete check (not published or (published_at is not null and btrim(title) <> '' and btrim(content) <> ''))
);
create index note_texts_list_idx on public.note_texts (locale, published_at desc) where published;

alter table public.authors enable row level security;
alter table public.notes enable row level security;
alter table public.note_texts enable row level security;

revoke all on public.authors, public.notes, public.note_texts from public, anon, authenticated;
grant select on public.authors, public.notes, public.note_texts to anon, authenticated;
grant insert, update, delete on public.authors, public.notes, public.note_texts to authenticated;

create policy "published texts are public" on public.note_texts for select to anon using (published);
create policy "notes with a published text are public" on public.notes for select to anon
  using (exists (select 1 from public.note_texts t where t.note_id = id and t.published));
create policy "authors of published notes are public" on public.authors for select to anon
  using (exists (select 1 from public.notes n where n.author_id = authors.id));

create policy "editors do everything" on public.note_texts for all to authenticated
  using ((select private.is_editor())) with check ((select private.is_editor()));
create policy "editors do everything" on public.notes for all to authenticated
  using ((select private.is_editor())) with check ((select private.is_editor()));
create policy "editors do everything" on public.authors for all to authenticated
  using ((select private.is_editor())) with check ((select private.is_editor()));

-- What the site reads. `other_slug` = the same note in the other language, when that one is published too.
create view public.news with (security_invoker = true) as
select t.locale, t.slug, t.title, t.content, t.published_at, n.cover_path, t.cover_alt,
       a.name as author_name, a.avatar_path as author_avatar_path, o.slug as other_slug
from public.note_texts t
join public.notes n on n.id = t.note_id
left join public.authors a on a.id = n.author_id
left join public.note_texts o on o.note_id = t.note_id and o.locale <> t.locale and o.published
where t.published;
revoke all on public.news from public, anon, authenticated;
grant select on public.news to anon;

-- Saves a note with its texts in one step. `p_texts` = [{locale, slug, title, content, cover_alt, published}]; a language left without
-- title and text is removed. `p_seen` = the `updated_at` the editor had on screen: if somebody saved in between, nothing is written.
-- The first publication date stays when a note is taken down and published again.
create function public.save_note(p_id bigint, p_seen timestamptz, p_author_id bigint, p_cover_path text, p_texts jsonb)
returns table (id bigint, updated_at timestamptz)
language plpgsql security invoker set search_path = ''
as $$
declare
  v_id bigint;
  v_now timestamptz := clock_timestamp();
begin
  if p_id is null then
    insert into public.notes (author_id, cover_path, updated_at) values (p_author_id, p_cover_path, v_now) returning notes.id into v_id;
  else
    update public.notes n set author_id = p_author_id, cover_path = p_cover_path, updated_at = v_now
      where n.id = p_id and n.updated_at = p_seen returning n.id into v_id;
    if v_id is null then
      raise exception 'stale_note' using errcode = 'P0001';
    end if;
  end if;

  delete from public.note_texts t
   where t.note_id = v_id
     and not exists (
       select 1 from jsonb_array_elements(p_texts) x
        where x ->> 'locale' = t.locale and btrim(coalesce(x ->> 'title', '') || coalesce(x ->> 'content', '')) <> '');

  insert into public.note_texts as t (note_id, locale, slug, title, content, cover_alt, published, published_at)
  select v_id, x ->> 'locale', x ->> 'slug', btrim(x ->> 'title'), x ->> 'content', btrim(coalesce(x ->> 'cover_alt', '')),
         (x ->> 'published')::boolean, case when (x ->> 'published')::boolean then v_now end
    from jsonb_array_elements(p_texts) x
   where btrim(coalesce(x ->> 'title', '') || coalesce(x ->> 'content', '')) <> ''
  on conflict (note_id, locale) do update
    set slug = excluded.slug, title = excluded.title, content = excluded.content, cover_alt = excluded.cover_alt,
        published = excluded.published, published_at = coalesce(t.published_at, excluded.published_at);

  return query select v_id, v_now;
end $$;
revoke all on function public.save_note(bigint, timestamptz, bigint, text, jsonb) from public, anon;
grant execute on function public.save_note(bigint, timestamptz, bigint, text, jsonb) to authenticated;

-- Photos: public bucket (the site shows them), only editors write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('news', 'news', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
create policy "editors manage news photos" on storage.objects for all to authenticated
  using (bucket_id = 'news' and (select private.is_editor())) with check (bucket_id = 'news' and (select private.is_editor()));

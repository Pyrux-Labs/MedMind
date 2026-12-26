-- The panel: a new note is saved without id (defaults), a language stays while it has a title, a text or a photo description,
-- and the site itself sends the "new password" mail.

create or replace function public.save_note(
  p_id bigint default null, p_seen timestamptz default null, p_author_id bigint default null, p_cover_path text default null, p_texts jsonb default '[]')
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
        where x ->> 'locale' = t.locale and btrim(concat(x ->> 'title', x ->> 'content', x ->> 'cover_alt')) <> '');

  insert into public.note_texts as t (note_id, locale, slug, title, content, cover_alt, published, published_at)
  select v_id, x ->> 'locale', x ->> 'slug', btrim(x ->> 'title'), x ->> 'content', btrim(coalesce(x ->> 'cover_alt', '')),
         (x ->> 'published')::boolean, case when (x ->> 'published')::boolean then v_now end
    from jsonb_array_elements(p_texts) x
   where btrim(concat(x ->> 'title', x ->> 'content', x ->> 'cover_alt')) <> ''
  on conflict (note_id, locale) do update
    set slug = excluded.slug, title = excluded.title, content = excluded.content, cover_alt = excluded.cover_alt,
        published = excluded.published, published_at = coalesce(t.published_at, excluded.published_at);

  return query select v_id, v_now;
end $$;

-- Whether a "new password" mail may go out: the account is an editor's and none was asked for in the last minute
-- (`recovery_sent_at` is written by the link's creation). Only the server can ask.
create function public.can_reset_password(p_email text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users u join private.editors e on e.user_id = u.id
     where u.email = lower(btrim(p_email)) and (u.recovery_sent_at is null or u.recovery_sent_at < now() - interval '1 minute'))
$$;
revoke all on function public.can_reset_password(text) from public, anon, authenticated;
grant execute on function public.can_reset_password(text) to service_role;

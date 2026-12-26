-- v2.22.0: campaigns run from the Founder's Dashboard (Aaro) are sent by the server.
--
-- run_lock_until: one server runner per campaign at a time.
-- guard_managed_campaigns: once a campaign is marked options.managedBy = 'founders', a signed-in
-- browser can no longer change how it sends (status, steps and their delivery results, audience,
-- mailbox, replies, options). The app syncs whole tables from memory, so without this a tab that
-- was opened before the server sent a step would write the old step back and the same people
-- could be emailed twice. Name and notes stay editable. The server (service role) is not affected.

alter table public.email_campaigns add column if not exists run_lock_until timestamptz;

create or replace function public.guard_managed_campaigns()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if coalesce(old.options->>'managedBy', '') = 'founders'
     and coalesce(auth.role(), '') <> 'service_role' then
    new.status := old.status;
    new.steps := old.steps;
    new.audience_ids := old.audience_ids;
    new.mailbox_id := old.mailbox_id;
    new.replied_audience_ids := old.replied_audience_ids;
    new.last_reply_check_at := old.last_reply_check_at;
    new.options := old.options;
    new.start_date := old.start_date;
    new.run_lock_until := old.run_lock_until;
  end if;
  return new;
end;
$$;

create or replace trigger guard_managed_campaigns
  before update on public.email_campaigns
  for each row execute function public.guard_managed_campaigns();

-- Leads and deals: keep updated_at true, so the Dashboard can sync only what changed
-- (?updated_since=). The app's table sync writes every row on each save, so only a row whose
-- values actually changed gets a new time.
create or replace function public.aarpex_touch_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if new is distinct from old and new.updated_at is not distinct from old.updated_at then
    new.updated_at := now();
  end if;
  return new;
end;
$$;

create or replace trigger aarpex_touch_updated_at before update on public.leads
  for each row execute function public.aarpex_touch_updated_at();
create or replace trigger aarpex_touch_updated_at before update on public.deals
  for each row execute function public.aarpex_touch_updated_at();

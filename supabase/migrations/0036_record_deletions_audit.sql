-- Deletion audit: every row removed from the main CRM tables is copied here
-- first, so a disappearing record can be traced and restored.
create table if not exists public.record_deletions (
  id          bigserial primary key,
  table_name  text not null,
  tenant_id   uuid,
  record_id   text,
  record      jsonb not null,
  deleted_at  timestamptz not null default now(),
  deleted_by  uuid default auth.uid(),
  db_role     text default current_user
);
create index if not exists idx_record_deletions_tenant_time on public.record_deletions(tenant_id, deleted_at desc);
create index if not exists idx_record_deletions_table on public.record_deletions(table_name, deleted_at desc);
alter table public.record_deletions enable row level security; -- no policies: server/SQL editor only

create or replace function public.log_record_deletion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.record_deletions(table_name, tenant_id, record_id, record)
  values (tg_table_name, old.tenant_id, old.id::text, to_jsonb(old));
  return old;
end $$;
revoke all on function public.log_record_deletion() from public, anon, authenticated;

drop trigger if exists trg_log_deletion on public.leads;
create trigger trg_log_deletion after delete on public.leads for each row execute function public.log_record_deletion();
drop trigger if exists trg_log_deletion on public.deals;
create trigger trg_log_deletion after delete on public.deals for each row execute function public.log_record_deletion();
drop trigger if exists trg_log_deletion on public.email_campaigns;
create trigger trg_log_deletion after delete on public.email_campaigns for each row execute function public.log_record_deletion();
drop trigger if exists trg_log_deletion on public.lead_groups;
create trigger trg_log_deletion after delete on public.lead_groups for each row execute function public.log_record_deletion();

-- Restore example (leads deleted by mistake today for one workspace):
--   insert into public.leads
--   select (jsonb_populate_record(null::public.leads, record)).*
--   from public.record_deletions
--   where table_name='leads' and tenant_id='<tenant uuid>' and deleted_at > now() - interval '1 day'
--   on conflict (id) do nothing;
notify pgrst, 'reload schema';

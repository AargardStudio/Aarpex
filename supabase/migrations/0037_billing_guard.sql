-- Preserve existing rows and let older clients save ordinary workspace edits.
-- Supabase service-role requests manage entitlements. Browser requests can
-- neither choose an owner nor replace billing data during background sync.
begin;
create or replace function public.aarpex_guard_billing()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare
  account text;
begin
  if coalesce(auth.role(), '') not in ('authenticated', 'anon') then
    return new;
  end if;
  if auth.uid() is null then
    raise exception 'Sign-in required' using errcode = '42501';
  end if;
  if tg_op = 'INSERT' then
    account := lower(trim(auth.jwt() ->> 'email'));
    if nullif(account, '') is null or account is distinct from lower(trim(new.owner_email)) then
      raise exception 'Workspace owner must match signed-in account' using errcode = '42501';
    end if;
    new.owner_email := account;
    new.plan := 'Growth';
    new.subscription_status := case when account = 'aargardglobal@gmail.com' then 'active' else 'trialing' end;
    new.next_billing_date := now() + interval '14 days';
    new.subscription_id := null;
    new.billing_cycle := 'monthly';
    new.subscription_price := 29;
    new.seats_allocated := 5;
  else
    new.owner_email := old.owner_email;
    new.plan := old.plan;
    new.subscription_status := old.subscription_status;
    new.subscription_id := old.subscription_id;
    new.next_billing_date := old.next_billing_date;
    new.billing_cycle := old.billing_cycle;
    new.subscription_price := old.subscription_price;
    new.seats_allocated := old.seats_allocated;
    new.card_last4 := old.card_last4;
    new.card_brand := old.card_brand;
  end if;
  return new;
end;
$$;

create or replace trigger aarpex_guard_billing
before insert or update on public.tenants
for each row execute function public.aarpex_guard_billing();

revoke execute on function public.create_tenant_with_owner(text,text,text,text,text,numeric,text,text,uuid)
  from public, anon;
grant execute on function public.create_tenant_with_owner(text,text,text,text,text,numeric,text,text,uuid)
  to authenticated, service_role;
commit;

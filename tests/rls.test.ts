import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

test("PostgreSQL isolates workspaces and protects paid fields while allowing profile updates", async t => {
  const db = new PGlite();
  t.after(() => db.close());
  const sql = (name: string) => readFileSync("supabase/migrations/" + name + ".sql", "utf8");
  const user = "00000000-0000-4000-8000-000000000001";
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${user}');
    create function auth.uid() returns uuid language sql as $$ select '${user}'::uuid $$;
    create function auth.role() returns text language sql as $$ select current_setting('request.role') $$;
    create function auth.jwt() returns jsonb language sql as $$ select '{"email":"owner@example.org"}'::jsonb $$;
    grant usage on schema auth to authenticated, service_role;
    set request.role = 'service_role';
  `);
  await db.exec(sql("0001_aarpex_schema").replace("create extension if not exists pgcrypto;", ""));
  await db.exec(sql("0003_fix_create_tenant_with_owner"));
  await db.exec(sql("0037_billing_guard"));
  await db.exec(sql("0037_billing_guard"));
  await db.exec(`
    grant select, update on public.tenants to authenticated, service_role;
    insert into public.tenants(name, slug, owner_email) values ('Other','other','other@example.org');
    set request.role = 'authenticated';
    set role authenticated;
  `);
  const create = (email: string) => db.query("select public.create_tenant_with_owner('Mine','','USD','','',10,'Owner',$1,gen_random_uuid())", [email]);
  await assert.rejects(create("other@example.org"), /Workspace owner/);
  await create("owner@example.org");
  const result = await db.query("update public.tenants set name='Edited', plan='Pro', subscription_id='fake' returning name, plan, subscription_id");
  assert.deepEqual(result.rows, [{ name: "Edited", plan: "Growth", subscription_id: null }]);
  await db.exec("reset role; set request.role='service_role'; set role service_role; update public.tenants set plan='Pro', subscription_id='sub_test' where name='Edited'; reset role; set request.role='authenticated'; set role authenticated;");
  const stale = await db.query("update public.tenants set plan='Growth', subscription_id=null returning plan, subscription_id");
  assert.deepEqual(stale.rows, [{ plan: "Pro", subscription_id: "sub_test" }]);
});

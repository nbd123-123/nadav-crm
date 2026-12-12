-- nadav-crm initial schema: one row = one contact + its single deal (docs/design.md).

create table public.contacts (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  domain        text not null check (domain in ('dev', 'photo')),
  name          text not null check (char_length(name) between 1 and 120),
  phone         text check (char_length(phone) <= 40),
  email         text check (char_length(email) <= 200),
  source        text not null default 'manual'
                check (source in ('website', 'whatsapp', 'instagram', 'referral', 'manual', 'other')),
  notes         text check (char_length(notes) <= 10000),
  stage         text not null default 'new'
                check (stage in ('new', 'intro', 'proposal', 'negotiation', 'won', 'lost')),
  amount        numeric(12, 2) check (amount >= 0),
  follow_up_on  date,
  is_teep       boolean not null default false,
  closed_at     timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  -- The TEEP mark only exists in the development domain.
  constraint teep_only_in_dev check (not is_teep or domain = 'dev')
);

create index contacts_owner_domain_idx on public.contacts (owner_id, domain);
create index contacts_follow_up_idx on public.contacts (owner_id, follow_up_on);

-- updated_at on every change; closed_at set when a deal enters "won", cleared when it leaves.
create function public.contacts_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.stage = 'won' and (tg_op = 'INSERT' or old.stage is distinct from 'won') then
    new.closed_at := coalesce(new.closed_at, now());
  elsif new.stage <> 'won' then
    new.closed_at := null;
  end if;
  return new;
end;
$$;

create trigger contacts_touch
before insert or update on public.contacts
for each row execute function public.contacts_touch();

alter table public.contacts enable row level security;

create policy contacts_select on public.contacts for select to authenticated
  using (owner_id = (select auth.uid()));
create policy contacts_insert on public.contacts for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy contacts_update on public.contacts for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy contacts_delete on public.contacts for delete to authenticated
  using (owner_id = (select auth.uid()));

-- Rate-limit log for POST /api/leads. Written and read only with the server's secret key: RLS on, no policies.
create table public.lead_intake_events (
  id          bigint generated always as identity primary key,
  ip_hash     text not null,
  created_at  timestamptz not null default now()
);

create index lead_intake_events_ip_idx on public.lead_intake_events (ip_hash, created_at);
create index lead_intake_events_time_idx on public.lead_intake_events (created_at);

alter table public.lead_intake_events enable row level security;

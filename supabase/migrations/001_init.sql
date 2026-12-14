-- منع الحجز المزدوج من قاعدة البيانات نفسها
create extension if not exists btree_gist;

create table centers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null
);

create table technicians (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references centers(id) on delete cascade,
  name text not null,
  active boolean not null default true
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references centers(id) on delete cascade,
  technician_id uuid not null references technicians(id),
  domain_id text not null,
  part_ids text[] not null,
  total_price integer not null check (total_price > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'confirmed' check (status in ('confirmed','cancelled','done')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- نفس الفني مينفعش يبقى له حجزين متداخلين (إلا المُلغي)
  constraint no_overlap exclude using gist (
    technician_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelled')
);

alter table centers enable row level security;
alter table technicians enable row level security;
alter table bookings enable row level security;

-- مفيش policy للعامة: الزائر مبيقراش ولا بيكتب مباشرة. الحجز بيعدّي من الـ API (service role).
-- صاحب المركز يشوف ويدير بيانات مركزه بس:
create policy "owner centers" on centers for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "owner technicians" on technicians for all
  using (exists (select 1 from centers c where c.id = center_id and c.owner_id = auth.uid()))
  with check (exists (select 1 from centers c where c.id = center_id and c.owner_id = auth.uid()));

create policy "owner bookings" on bookings for all
  using (exists (select 1 from centers c where c.id = center_id and c.owner_id = auth.uid()))
  with check (exists (select 1 from centers c where c.id = center_id and c.owner_id = auth.uid()));

-- بيانات تجريبية (بعد ما تعمل مستخدم في Supabase Auth وتحط الـ uuid بتاعه):
-- insert into centers (owner_id, name) values ('<USER_UUID>', 'TapFix Demo') returning id;  -- حطه في DEMO_CENTER_ID
-- insert into technicians (center_id, name) values ('<CENTER_ID>', 'أحمد'), ('<CENTER_ID>', 'محمود');

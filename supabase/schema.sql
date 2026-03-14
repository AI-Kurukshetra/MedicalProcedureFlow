create extension if not exists "pgcrypto";

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text check (type in ('hospital', 'asc', 'clinic')),
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists users (
  id uuid primary key references auth.users(id),
  org_id uuid references organizations(id) on delete cascade,
  role text check (role in ('physician', 'nurse', 'admin', 'tech')),
  email text,
  specialty text,
  created_at timestamptz default now()
);

create table if not exists patients (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  mrn text unique not null,
  full_name text not null,
  dob date,
  gender text,
  address text,
  phone text,
  allergies text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists templates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  name text not null,
  specialty text not null,
  fields_json jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists specialties (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  name text not null,
  code text,
  description text,
  created_at timestamptz default now()
);

create table if not exists procedures (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  patient_id uuid references patients(id) on delete set null,
  user_id uuid references users(id) on delete set null,
  template_id uuid references templates(id) on delete set null,
  specialty text not null,
  status text default 'draft',
  title text,
  fields_json jsonb default '{}'::jsonb,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists procedure_images (
  id uuid primary key default gen_random_uuid(),
  procedure_id uuid references procedures(id) on delete cascade,
  storage_url text not null,
  annotation_json jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  procedure_id uuid references procedures(id) on delete cascade,
  pdf_url text,
  report_json jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists billing_codes (
  id uuid primary key default gen_random_uuid(),
  procedure_id uuid references procedures(id) on delete cascade,
  cpt_code text,
  icd_code text,
  description text,
  confidence numeric
);

create table if not exists quality_metrics (
  id uuid primary key default gen_random_uuid(),
  procedure_id uuid references procedures(id) on delete cascade,
  score numeric,
  grade text,
  created_at timestamptz default now()
);

create table if not exists medications (
  id uuid primary key default gen_random_uuid(),
  procedure_id uuid references procedures(id) on delete cascade,
  name text not null,
  dosage text,
  administered_at timestamptz
);

create table if not exists equipment (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  specialty_id uuid references specialties(id) on delete set null,
  name text not null,
  serial_number text,
  status text default 'available',
  created_at timestamptz default now()
);

create table if not exists consents (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references patients(id) on delete cascade,
  pdf_url text,
  status text,
  signed_at timestamptz
);

create table if not exists compliance_records (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  report_type text not null,
  status text,
  created_at timestamptz default now()
);

create table if not exists schedules (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  patient_id uuid references patients(id) on delete set null,
  procedure_name text not null,
  room text,
  scheduled_at timestamptz,
  status text
);

create table if not exists staff_assignments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  procedure_id uuid references procedures(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  role text,
  assigned_at timestamptz default now()
);

create table if not exists device_data (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  procedure_id uuid references procedures(id) on delete cascade,
  device_name text not null,
  metric_type text not null,
  metric_value jsonb default '{}'::jsonb,
  captured_at timestamptz default now()
);

create table if not exists research_data (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  procedure_id uuid references procedures(id) on delete set null,
  title text not null,
  category text,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  title text not null,
  message text not null,
  status text default 'unread',
  created_at timestamptz default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  action text not null,
  table_name text,
  created_at timestamptz default now()
);

create table if not exists contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  organization text,
  specialty text,
  message text not null,
  created_at timestamptz default now()
);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_org_name text;
  v_role text;
begin
  if exists (select 1 from public.users u where u.id = new.id) then
    return new;
  end if;

  v_org_name := nullif(trim(coalesce(new.raw_user_meta_data->>'organization_name', '')), '');
  if v_org_name is null then
    v_org_name := split_part(coalesce(new.email, 'workspace'), '@', 1) || ' Workspace';
  end if;

  v_role := lower(coalesce(new.raw_user_meta_data->>'role', 'admin'));
  if v_role not in ('physician', 'nurse', 'admin', 'tech') then
    v_role := 'admin';
  end if;

  insert into public.organizations (name, type)
  values (v_org_name, 'hospital')
  returning id into v_org_id;

  insert into public.users (id, org_id, role, email)
  values (new.id, v_org_id, v_role, new.email)
  on conflict (id) do update
  set
    org_id = coalesce(public.users.org_id, excluded.org_id),
    role = coalesce(public.users.role, excluded.role),
    email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.current_user_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select u.org_id
  from public.users u
  where u.id = auth.uid()
  limit 1;
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.role
  from public.users u
  where u.id = auth.uid()
  limit 1;
$$;

create or replace function public.current_user_has_profile()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.org_id is not null
  );
$$;

alter table organizations enable row level security;
alter table users enable row level security;
alter table patients enable row level security;
alter table templates enable row level security;
alter table specialties enable row level security;
alter table procedures enable row level security;
alter table procedure_images enable row level security;
alter table reports enable row level security;
alter table billing_codes enable row level security;
alter table quality_metrics enable row level security;
alter table medications enable row level security;
alter table equipment enable row level security;
alter table consents enable row level security;
alter table compliance_records enable row level security;
alter table schedules enable row level security;
alter table staff_assignments enable row level security;
alter table device_data enable row level security;
alter table research_data enable row level security;
alter table notifications enable row level security;
alter table audit_logs enable row level security;
alter table contact_inquiries enable row level security;

drop policy if exists org_isolation_organizations on organizations;
create policy org_isolation_organizations on organizations
  for all
  using (id = public.current_user_org_id())
  with check (id = public.current_user_org_id());

drop policy if exists bootstrap_create_organization on organizations;
create policy bootstrap_create_organization on organizations
  for insert
  with check (
    auth.role() = 'authenticated'
    and not public.current_user_has_profile()
  );

drop policy if exists org_isolation_users on users;
create policy org_isolation_users on users
  for all
  using (
    id = auth.uid()
    or (
      public.current_user_role() = 'admin'
      and org_id = public.current_user_org_id()
    )
  )
  with check (
    (
      id = auth.uid()
      and (
        public.current_user_org_id() is null
        or org_id = public.current_user_org_id()
      )
    )
    or (
      public.current_user_role() = 'admin'
      and org_id = public.current_user_org_id()
    )
  );

drop policy if exists bootstrap_create_user_profile on users;
create policy bootstrap_create_user_profile on users
  for insert
  with check (
    auth.role() = 'authenticated'
    and id = auth.uid()
    and not public.current_user_has_profile()
    and exists (select 1 from organizations o where o.id = users.org_id)
  );

drop policy if exists org_isolation_patients on patients;
create policy org_isolation_patients on patients
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_templates on templates;
create policy org_isolation_templates on templates
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_specialties on specialties;
create policy org_isolation_specialties on specialties
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_procedures on procedures;
create policy org_isolation_procedures on procedures
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_procedure_images on procedure_images;
create policy org_isolation_procedure_images on procedure_images
  for all
  using (
    exists (
      select 1
      from procedures p
      where p.id = procedure_images.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from procedures p
      where p.id = procedure_images.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  );

drop policy if exists org_isolation_reports on reports;
create policy org_isolation_reports on reports
  for all
  using (
    exists (
      select 1
      from procedures p
      where p.id = reports.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from procedures p
      where p.id = reports.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  );

drop policy if exists org_isolation_billing_codes on billing_codes;
create policy org_isolation_billing_codes on billing_codes
  for all
  using (
    exists (
      select 1
      from procedures p
      where p.id = billing_codes.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from procedures p
      where p.id = billing_codes.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  );

drop policy if exists org_isolation_quality_metrics on quality_metrics;
create policy org_isolation_quality_metrics on quality_metrics
  for all
  using (
    exists (
      select 1
      from procedures p
      where p.id = quality_metrics.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from procedures p
      where p.id = quality_metrics.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  );

drop policy if exists org_isolation_medications on medications;
create policy org_isolation_medications on medications
  for all
  using (
    exists (
      select 1
      from procedures p
      where p.id = medications.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from procedures p
      where p.id = medications.procedure_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  );

drop policy if exists org_isolation_equipment on equipment;
create policy org_isolation_equipment on equipment
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_consents on consents;
create policy org_isolation_consents on consents
  for all
  using (
    exists (
      select 1
      from patients p
      where p.id = consents.patient_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from patients p
      where p.id = consents.patient_id
        and p.org_id = (select u.org_id from users u where u.id = auth.uid())
    )
  );

drop policy if exists org_isolation_compliance on compliance_records;
create policy org_isolation_compliance on compliance_records
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_schedules on schedules;
create policy org_isolation_schedules on schedules
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_staff_assignments on staff_assignments;
create policy org_isolation_staff_assignments on staff_assignments
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_device_data on device_data;
create policy org_isolation_device_data on device_data
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_research_data on research_data;
create policy org_isolation_research_data on research_data
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists org_isolation_notifications on notifications;
create policy org_isolation_notifications on notifications
  for all
  using (org_id = (select u.org_id from users u where u.id = auth.uid()))
  with check (org_id = (select u.org_id from users u where u.id = auth.uid()));

drop policy if exists own_audit_logs on audit_logs;
create policy own_audit_logs on audit_logs
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists public_insert_contact_inquiries on contact_inquiries;
create policy public_insert_contact_inquiries on contact_inquiries
  for insert
  to anon, authenticated
  with check (true);

-- Doctor Hub database schema for Supabase / PostgreSQL
-- Apply this as a migration in Supabase, then generate TS types from the database.

create extension if not exists "pgcrypto";
create extension if not exists "citext";
create extension if not exists "btree_gin";

do $$
begin
  create type public.user_role as enum ('patient', 'doctor', 'assistant', 'admin', 'super_admin');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.appointment_status as enum (
    'Pending',
    'Payment Submitted',
    'Under Verification',
    'Confirmed',
    'Completed',
    'Cancelled'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.payment_status as enum ('Pending', 'Verified', 'Rejected');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.treatment_type as enum ('Allopathic', 'Homeopathic', 'Herbal');
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.current_role()
returns text
language sql
stable
as $$
  select coalesce((auth.jwt() ->> 'role'), (auth.jwt() -> 'app_metadata' ->> 'role'), '');
$$;

create or replace function public.has_role(roles text[])
returns boolean
language sql
stable
as $$
  select public.current_role() = any(roles);
$$;

create or replace function public.is_self(row_user_id uuid)
returns boolean
language sql
stable
as $$
  select auth.uid() = row_user_id;
$$;

create or replace function public.prevent_record_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Records in % are immutable after creation', tg_table_name;
end;
$$;

create or replace function public.write_audit_log()
returns trigger
language plpgsql
as $$
declare
  payload jsonb;
begin
  payload := jsonb_build_object(
    'old', to_jsonb(old),
    'new', to_jsonb(new)
  );

  insert into public.audit_logs(actor_id, action, entity, entity_id, metadata)
  values (
    auth.uid(),
    tg_op,
    tg_table_name,
    coalesce((case when tg_op = 'DELETE' then old.id else new.id end)::text, ''),
    payload
  );

  if tg_op = 'DELETE' then
    return old;
  end if;

  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, role, email, phone, status, full_name, avatar_url, created_at, updated_at)
  values (
    new.id,
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'patient'),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', null),
    'active',
    coalesce(new.raw_user_meta_data ->> 'full_name', null),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', null),
    now(),
    now()
  )
  on conflict (id) do update
  set
    role = excluded.role,
    email = excluded.email,
    phone = excluded.phone,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null,
  email citext not null unique,
  phone text,
  status text not null default 'active',
  full_name text,
  about text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  age integer,
  date_of_birth date,
  gender text,
  blood_group text,
  emergency_contact text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  specialization text not null,
  treatment_type public.treatment_type not null default 'Allopathic',
  qualification text,
  experience integer not null default 0,
  consultation_fee numeric(12,2) not null default 0,
  rating numeric(3,2) not null default 0,
  bio text,
  is_approved boolean not null default false,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctor_diseases (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  disease text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.assistants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  age integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  clinic_name text not null,
  address text not null,
  city text not null,
  contact_number text,
  location text,
  working_hours text,
  latitude numeric(10,7),
  longitude numeric(10,7),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  day text not null,
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint schedule_time_check check (end_time > start_time)
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  schedule_id uuid not null references public.schedules(id) on delete restrict,
  appointment_date date not null,
  slot_start time,
  slot_end time,
  reason text,
  status public.appointment_status not null default 'Pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  screenshot_url text not null,
  status public.payment_status not null default 'Pending',
  verified_by uuid references public.users(id) on delete set null,
  remarks text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medical_history (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete restrict,
  appointment_id uuid references public.appointments(id) on delete set null,
  diagnosis text not null,
  symptoms text[] not null default '{}',
  notes text not null,
  lab_results jsonb not null default '{}'::jsonb,
  report_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete restrict,
  medicines jsonb not null,
  notes text,
  version_number integer not null default 1,
  signed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  uploaded_by uuid references public.users(id) on delete set null,
  file_url text not null,
  report_type text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  receiver_id uuid not null references public.users(id) on delete cascade,
  message text,
  file_url text,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  timestamp timestamptz not null default now()
);

create index if not exists idx_users_role on public.users(role);
create index if not exists idx_doctors_search on public.doctors using gin (
  (
    setweight(to_tsvector('english', coalesce(specialization, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(qualification, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(bio, '')), 'C')
  )
);
create index if not exists idx_doctor_diseases_disease on public.doctor_diseases using gin (to_tsvector('english', disease));
create index if not exists idx_clinics_city on public.clinics(city);
create index if not exists idx_appointments_status on public.appointments(status);
create index if not exists idx_payments_status on public.payments(status);
create index if not exists idx_medical_history_patient on public.medical_history(patient_id, created_at desc);
create index if not exists idx_prescriptions_patient on public.prescriptions(patient_id, created_at desc);
create index if not exists idx_chats_users on public.chats(sender_id, receiver_id, created_at desc);

create or replace function public.search_doctors(
  search_query text default '',
  disease_filter text default null,
  specialization_filter text default null,
  treatment_type_filter public.treatment_type default null,
  city_filter text default null,
  clinic_filter text default null,
  min_fee numeric default null,
  max_fee numeric default null,
  min_rating numeric default null,
  min_experience integer default null,
  page_number integer default 1,
  page_size integer default 10,
  sort_by text default 'relevance'
)
returns table (
  doctor_id uuid,
  doctor_user_id uuid,
  full_name text,
  specialization text,
  treatment_type public.treatment_type,
  qualification text,
  experience integer,
  consultation_fee numeric,
  rating numeric,
  city text,
  clinic_name text,
  matching_disease text,
  relevance_score real
)
language sql
stable
as $$
  with base as (
    select
      d.id as doctor_id,
      d.user_id as doctor_user_id,
      u.full_name,
      d.specialization,
      d.treatment_type,
      d.qualification,
      d.experience,
      d.consultation_fee,
      d.rating,
      c.city,
      c.clinic_name,
      dd.disease as matching_disease,
      ts_rank_cd(
        (
          setweight(to_tsvector('english', coalesce(d.specialization, '')), 'A') ||
          setweight(to_tsvector('english', coalesce(d.qualification, '')), 'B') ||
          setweight(to_tsvector('english', coalesce(d.bio, '')), 'C') ||
          setweight(to_tsvector('english', coalesce(c.clinic_name, '')), 'B') ||
          setweight(to_tsvector('english', coalesce(dd.disease, '')), 'A')
        ),
        plainto_tsquery('english', coalesce(search_query, ''))
      )::real as relevance_score
    from public.doctors d
    join public.users u on u.id = d.user_id
    left join public.clinics c on c.doctor_id = d.id and c.is_active = true
    left join public.doctor_diseases dd on dd.doctor_id = d.id
    where
      (search_query is null or search_query = '' or (
        to_tsvector('english', coalesce(d.specialization, '') || ' ' || coalesce(d.qualification, '') || ' ' || coalesce(c.clinic_name, '') || ' ' || coalesce(dd.disease, ''))
        @@ plainto_tsquery('english', search_query)
      ))
      and (disease_filter is null or dd.disease ilike ('%' || disease_filter || '%'))
      and (specialization_filter is null or d.specialization ilike ('%' || specialization_filter || '%'))
      and (treatment_type_filter is null or d.treatment_type = treatment_type_filter)
      and (city_filter is null or c.city ilike ('%' || city_filter || '%'))
      and (clinic_filter is null or c.clinic_name ilike ('%' || clinic_filter || '%'))
      and (min_fee is null or d.consultation_fee >= min_fee)
      and (max_fee is null or d.consultation_fee <= max_fee)
      and (min_rating is null or d.rating >= min_rating)
      and (min_experience is null or d.experience >= min_experience)
  )
  select *
  from base
  order by
    case when sort_by = 'rating' then rating end desc nulls last,
    case when sort_by = 'fee_asc' then consultation_fee end asc nulls last,
    case when sort_by = 'fee_desc' then consultation_fee end desc nulls last,
    case when sort_by = 'experience_desc' then experience end desc nulls last,
    relevance_score desc nulls last,
    full_name asc
  offset greatest(page_number - 1, 0) * page_size
  limit page_size;
$$;

alter table public.users enable row level security;
alter table public.patients enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_diseases enable row level security;
alter table public.assistants enable row level security;
alter table public.clinics enable row level security;
alter table public.schedules enable row level security;
alter table public.appointments enable row level security;
alter table public.payments enable row level security;
alter table public.medical_history enable row level security;
alter table public.prescriptions enable row level security;
alter table public.reports enable row level security;
alter table public.chats enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create policy "Users can read own profile"
on public.users for select
using (public.is_self(id) or public.has_role(array['admin', 'super_admin']));

create policy "Users can update own profile"
on public.users for update
using (public.is_self(id))
with check (public.is_self(id));

create policy "Admins can manage users"
on public.users for all
using (public.has_role(array['admin', 'super_admin']))
with check (public.has_role(array['admin', 'super_admin']));

create policy "Patients can manage own record"
on public.patients for all
using (public.is_self(user_id) or public.has_role(array['admin', 'super_admin']))
with check (public.is_self(user_id) or public.has_role(array['admin', 'super_admin']));

create policy "Doctors can manage own profile"
on public.doctors for select
using (true);

create policy "Doctors and admins can update own profile"
on public.doctors for update
using (public.has_role(array['doctor', 'admin', 'super_admin']) and (public.has_role(array['admin', 'super_admin']) or public.is_self(user_id)))
with check (public.has_role(array['doctor', 'admin', 'super_admin']) and (public.has_role(array['admin', 'super_admin']) or public.is_self(user_id)));

create policy "Admins can insert doctors"
on public.doctors for insert
with check (public.has_role(array['admin', 'super_admin']));

create policy "Doctor diseases readable by all, writable by doctor/admin"
on public.doctor_diseases for select
using (true);

create policy "Doctor diseases managed by owner or admin"
on public.doctor_diseases for all
using (
  public.has_role(array['admin', 'super_admin']) or exists (
    select 1 from public.doctors d where d.id = doctor_id and (public.is_self(d.user_id) or public.has_role(array['admin', 'super_admin']))
  )
)
with check (
  public.has_role(array['admin', 'super_admin']) or exists (
    select 1 from public.doctors d where d.id = doctor_id and (public.is_self(d.user_id) or public.has_role(array['admin', 'super_admin']))
  )
);

create policy "Assistants can read own record"
on public.assistants for select
using (public.is_self(user_id) or public.has_role(array['admin', 'super_admin']));

create policy "Admins manage assistants"
on public.assistants for all
using (public.has_role(array['admin', 'super_admin']))
with check (public.has_role(array['admin', 'super_admin']));

create policy "Clinics visible to authenticated users"
on public.clinics for select
using (true);

create policy "Doctors and admins manage clinics"
on public.clinics for all
using (
  public.has_role(array['admin', 'super_admin']) or exists (
    select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)
  )
)
with check (
  public.has_role(array['admin', 'super_admin']) or exists (
    select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)
  )
);

create policy "Schedules visible to authenticated users"
on public.schedules for select
using (true);

create policy "Doctor owners manage schedules"
on public.schedules for all
using (
  public.has_role(array['admin', 'super_admin']) or exists (
    select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)
  )
)
with check (
  public.has_role(array['admin', 'super_admin']) or exists (
    select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)
  )
);

create policy "Appointments readable by involved parties"
on public.appointments for select
using (
  public.has_role(array['admin', 'super_admin']) or
  exists (select 1 from public.patients p where p.id = patient_id and public.is_self(p.user_id)) or
  exists (select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)) or
  exists (select 1 from public.assistants a where a.doctor_id = appointments.doctor_id and public.is_self(a.user_id))
);

create policy "Patients can create appointments"
on public.appointments for insert
with check (
  exists (select 1 from public.patients p where p.id = patient_id and public.is_self(p.user_id)) or public.has_role(array['admin', 'super_admin'])
);

create policy "Doctors, assistants, and admins update appointments"
on public.appointments for update
using (
  public.has_role(array['admin', 'super_admin']) or
  exists (select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)) or
  exists (select 1 from public.assistants a where a.doctor_id = appointments.doctor_id and public.is_self(a.user_id))
)
with check (
  public.has_role(array['admin', 'super_admin']) or
  exists (select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)) or
  exists (select 1 from public.assistants a where a.doctor_id = appointments.doctor_id and public.is_self(a.user_id))
);

create policy "Payments readable by involved parties"
on public.payments for select
using (
  public.has_role(array['admin', 'super_admin']) or
  exists (
    select 1
    from public.appointments a
    join public.patients p on p.id = a.patient_id
    where a.id = appointment_id and public.is_self(p.user_id)
  ) or
  exists (
    select 1
    from public.appointments a
    join public.doctors d on d.id = a.doctor_id
    where a.id = appointment_id and public.is_self(d.user_id)
  ) or
  exists (
    select 1
    from public.appointments a
    join public.assistants asst on asst.doctor_id = a.doctor_id
    where a.id = appointment_id and public.is_self(asst.user_id)
  )
);

create policy "Patients can create payment records"
on public.payments for insert
with check (
  exists (
    select 1
    from public.appointments a
    join public.patients p on p.id = a.patient_id
    where a.id = appointment_id and public.is_self(p.user_id)
  ) or public.has_role(array['admin', 'super_admin'])
);

create policy "Assistants and admins verify payments"
on public.payments for update
using (public.has_role(array['assistant', 'admin', 'super_admin']))
with check (public.has_role(array['assistant', 'admin', 'super_admin']));

create policy "Medical history readable by patient, doctor, admin"
on public.medical_history for select
using (
  public.has_role(array['admin', 'super_admin']) or
  exists (select 1 from public.patients p where p.id = patient_id and public.is_self(p.user_id)) or
  exists (select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id))
);

create policy "Doctors append medical history"
on public.medical_history for insert
with check (
  public.has_role(array['doctor', 'admin', 'super_admin']) and
  (public.has_role(array['admin', 'super_admin']) or exists (select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)))
);

create policy "Prescriptions readable by patient, doctor, admin"
on public.prescriptions for select
using (
  public.has_role(array['admin', 'super_admin']) or
  exists (select 1 from public.patients p where p.id = patient_id and public.is_self(p.user_id)) or
  exists (select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id))
);

create policy "Doctors create prescriptions"
on public.prescriptions for insert
with check (
  public.has_role(array['doctor', 'admin', 'super_admin']) and
  (public.has_role(array['admin', 'super_admin']) or exists (select 1 from public.doctors d where d.id = doctor_id and public.is_self(d.user_id)))
);

create policy "Reports readable by patient, doctor, admin"
on public.reports for select
using (
  public.has_role(array['admin', 'super_admin']) or
  exists (select 1 from public.patients p where p.id = patient_id and public.is_self(p.user_id))
);

create policy "Reports insert by patient or doctor"
on public.reports for insert
with check (
  public.has_role(array['patient', 'doctor', 'admin', 'super_admin'])
);

create policy "Chat participants can read messages"
on public.chats for select
using (public.has_role(array['admin', 'super_admin']) or public.is_self(sender_id) or public.is_self(receiver_id));

create policy "Chat participants can send messages"
on public.chats for insert
with check (public.is_self(sender_id) or public.has_role(array['admin', 'super_admin']));

create policy "Notification owner access"
on public.notifications for all
using (public.is_self(user_id) or public.has_role(array['admin', 'super_admin']))
with check (public.is_self(user_id) or public.has_role(array['admin', 'super_admin']));

create policy "Audit logs visible to super admin only"
on public.audit_logs for select
using (public.has_role(array['super_admin']));

create trigger trg_users_updated_at before update on public.users
for each row execute function public.set_updated_at();
create trigger trg_patients_updated_at before update on public.patients
for each row execute function public.set_updated_at();
create trigger trg_doctors_updated_at before update on public.doctors
for each row execute function public.set_updated_at();
create trigger trg_assistants_updated_at before update on public.assistants
for each row execute function public.set_updated_at();
create trigger trg_clinics_updated_at before update on public.clinics
for each row execute function public.set_updated_at();
create trigger trg_schedules_updated_at before update on public.schedules
for each row execute function public.set_updated_at();
create trigger trg_appointments_updated_at before update on public.appointments
for each row execute function public.set_updated_at();
create trigger trg_payments_updated_at before update on public.payments
for each row execute function public.set_updated_at();
create trigger trg_prescriptions_updated_at before update on public.prescriptions
for each row execute function public.set_updated_at();

create trigger trg_medical_history_immutable
before update or delete on public.medical_history
for each row execute function public.prevent_record_mutation();

create trigger trg_prescriptions_immutable
before update or delete on public.prescriptions
for each row execute function public.prevent_record_mutation();

create trigger trg_audit_appointments
after insert or update or delete on public.appointments
for each row execute function public.write_audit_log();
create trigger trg_audit_payments
after insert or update or delete on public.payments
for each row execute function public.write_audit_log();
create trigger trg_audit_medical_history
after insert or update or delete on public.medical_history
for each row execute function public.write_audit_log();
create trigger trg_audit_prescriptions
after insert or update or delete on public.prescriptions
for each row execute function public.write_audit_log();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into storage.buckets (id, name, public)
values
  ('reports', 'reports', false),
  ('prescriptions', 'prescriptions', false),
  ('payments', 'payments', false),
  ('profile-images', 'profile-images', false)
on conflict (id) do nothing;

create policy "Authenticated users can read own files"
on storage.objects for select
using (
  bucket_id in ('reports', 'prescriptions', 'payments', 'profile-images')
  and (public.has_role(array['admin', 'super_admin']) or owner = auth.uid())
);

create policy "Authenticated users can upload permitted files"
on storage.objects for insert
with check (
  bucket_id in ('reports', 'prescriptions', 'payments', 'profile-images')
  and auth.uid() is not null
);

create policy "Owners and admins can update files"
on storage.objects for update
using (
  bucket_id in ('reports', 'prescriptions', 'payments', 'profile-images')
  and (owner = auth.uid() or public.has_role(array['admin', 'super_admin']))
);

create policy "Owners and admins can delete files"
on storage.objects for delete
using (
  bucket_id in ('reports', 'prescriptions', 'payments', 'profile-images')
  and (owner = auth.uid() or public.has_role(array['admin', 'super_admin']))
);

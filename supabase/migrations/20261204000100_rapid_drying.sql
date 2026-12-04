-- SGSI LIMS v1 · Rapid is a drying option on the job order, not a standard (SGSI team, follow-up C1, Dec 4, 2026; Rapid_Drying_Plan.md, spec D-54).
-- Undoes 20261203000100 and the Rapid parts of 20261203000200: the RAPID standard, its methods and the "Rapid analysis" service go,
-- and job_orders.rapid_drying arrives. Run by the owner on the cloud project after 20261203000200. Safe to run twice.

-- 1. Guard: nothing may use Rapid. On Dec 4, 2026 nothing did, on the cloud project or on the local stack.
do $$ begin
  if exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'standard_family' and e.enumlabel = 'RAPID') then
    if exists (select 1 from job_orders where 'RAPID' = any(standards::text[]))
       or exists (select 1 from batches where standard::text = 'RAPID')
       or exists (select 1 from analyses a join methods m on m.id = a.method_id join standards s on s.id = m.standard_id where s.family::text = 'RAPID') then
      raise exception 'Rapid is in use as a standard: move those job orders, batches and results to ASTM, ISO or GB/T first.';
    end if;
  end if;
  if exists (select 1 from job_orders j join services s on s.id = j.service_id where s.code = 'rapid') then
    raise exception 'A job order used the "Rapid analysis" quick select: clear its service first.';
  end if;
end $$;

-- 2. The Rapid methods, standards and quick select (service_parameters go with the service)
delete from methods where standard_id in (select id from standards where family::text = 'RAPID');
delete from standards where family::text = 'RAPID';
delete from services where code = 'rapid';

-- 3. standard_family back to ASTM, ISO, GBT. Postgres cannot drop one enum value, so the type is rebuilt and its three columns
--    switch to it. No view, function or policy uses the type. Skipped when RAPID is already gone.
do $$ begin
  if exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'standard_family' and e.enumlabel = 'RAPID') then
    alter type standard_family rename to standard_family_old;
    create type standard_family as enum ('ASTM', 'ISO', 'GBT');
    alter table standards alter column family type standard_family using family::text::standard_family;
    alter table job_orders alter column standards drop default;
    alter table job_orders alter column standards type standard_family[] using standards::text[]::standard_family[];
    alter table job_orders alter column standards set default '{ASTM}';
    alter table batches alter column standard type standard_family using standard::text::standard_family;
    drop type standard_family_old;
  end if;
end $$;

-- 4. Rapid drying: the faster drying in Preparation, for the whole job order. It needs Sample preparation (decisions RD-2, RD-3).
alter table job_orders add column if not exists rapid_drying boolean not null default false;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'job_orders_rapid_needs_prep') then
    alter table job_orders add constraint job_orders_rapid_needs_prep check (not rapid_drying or preparation);
  end if;
end $$;

notify pgrst, 'reload schema';

-- payroll_cost_reference: a system-maintained, read-only aggregate exposed
-- for cross-product reference (PnLVerified's payroll cost intake section,
-- per SCOPE.md's "single imported number from StaffVerified" design).
--
-- AUTH DECISION (per the Security SOP): intentionally anon-readable, same
-- threat model as fuel-ops's smp_daily_outtake and this app's own
-- ops-outtake.ts precedent - the anon key is already public, shipped
-- client-side. What makes this safe to expose is NOT the key, it's the
-- shape of the data: this table carries ONLY station name, cutoff dates,
-- and a single summed total. No employee names, no compensation
-- breakdown, no deduction detail, no government ID data - none of the
-- fields that make payroll_runs/payslips sensitive ever land here. Those
-- two tables keep their existing member-only RLS untouched.
--
-- Only 'completed' payroll runs are represented - draft/review totals are
-- work-in-progress and are deleted from this table if a run regresses out
-- of 'completed' (e.g. reopened for correction).
create table payroll_cost_reference (
  id uuid primary key default uuid_generate_v4(),
  payroll_run_id uuid not null references payroll_runs(id) on delete cascade,
  org_id text not null default '',
  station_name text not null,
  cutoff_start date not null,
  cutoff_end date not null,
  total_payroll_cost numeric(14,2) not null default 0,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (payroll_run_id)
);

create index payroll_cost_reference_station_idx
  on payroll_cost_reference (station_name, cutoff_start, cutoff_end);

alter table payroll_cost_reference enable row level security;

create policy "anyone can read payroll cost reference"
  on payroll_cost_reference for select
  to anon, authenticated
  using (true);

-- No insert/update/delete policy for any role - this table is written
-- only by the trigger below (SECURITY DEFINER, bypasses RLS the same way
-- PnLVerified's own inventory ledger triggers do for the same reason:
-- the target table has no direct-write policy for any caller).
create or replace function public.fn_sync_payroll_cost_reference()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_run_id uuid;
  v_run payroll_runs%rowtype;
  v_station_name text;
  v_total numeric(14,2);
begin
  if TG_TABLE_NAME = 'payroll_runs' then
    v_run_id := coalesce(new.id, old.id);
  else
    v_run_id := coalesce(new.payroll_run_id, old.payroll_run_id);
  end if;

  select * into v_run from payroll_runs where id = v_run_id;

  if v_run.id is null or v_run.status <> 'completed' or v_run.station_id is null then
    delete from payroll_cost_reference where payroll_run_id = v_run_id;
    return coalesce(new, old);
  end if;

  select name into v_station_name from stations where id = v_run.station_id;
  select coalesce(sum(total_earnings), 0) into v_total
    from payslips where payroll_run_id = v_run.id;

  insert into payroll_cost_reference
    (payroll_run_id, org_id, station_name, cutoff_start, cutoff_end, total_payroll_cost, completed_at, updated_at)
  values
    (v_run.id, v_run.org_id::text, coalesce(v_station_name, 'Unknown'), v_run.cutoff_start, v_run.cutoff_end,
     v_total, v_run.completed_at, now())
  on conflict (payroll_run_id) do update
    set station_name = excluded.station_name,
        cutoff_start = excluded.cutoff_start,
        cutoff_end = excluded.cutoff_end,
        total_payroll_cost = excluded.total_payroll_cost,
        completed_at = excluded.completed_at,
        updated_at = now();

  return coalesce(new, old);
end;
$function$;

create trigger trg_sync_payroll_cost_reference_on_run
  after insert or update on payroll_runs
  for each row execute function fn_sync_payroll_cost_reference();

create trigger trg_sync_payroll_cost_reference_on_payslip
  after insert or update or delete on payslips
  for each row execute function fn_sync_payroll_cost_reference();

-- Backfill any payroll runs that were already 'completed' before this
-- migration existed.
do $$
declare
  r record;
begin
  for r in select id from payroll_runs where status = 'completed' loop
    update payroll_runs set status = status where id = r.id;
  end loop;
end $$;

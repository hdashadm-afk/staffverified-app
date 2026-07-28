-- ============================================================
-- StaffVerified — Migration 028
-- Founder-directed revert (2026-07-28): deliveries, delivery_drops,
-- cash_pickups, dipstick_readings, and shift_logs were Ops-domain
-- capture forms built into StaffVerified by mistake on 2026-07-24.
-- fuel-ops (OpsVerified) already has equivalent, more mature tables
-- (smp_deliveries, smp_transfers, smp_shiftlogs, shift_log_entries) —
-- StaffVerified's copies were unused duplicates (0 rows in all 5 at
-- time of this migration, 0 photos in any of the 3 associated storage
-- buckets, verified before drop). Only cash_pickups has no fuel-ops
-- equivalent yet — that's Ops's gap to fill if/when needed, not
-- StaffVerified's to keep.
--
-- Storage buckets (delivery-photos, cash-pickup-evidence,
-- dipstick-photos) intentionally left in place, empty — direct SQL
-- deletion of storage.objects/buckets is blocked by Supabase
-- (storage.protect_delete()); removing them needs the Storage API,
-- not a migration. Harmless to leave: empty, unused, no app code
-- references them anymore.
-- ============================================================

drop table if exists cash_pickups cascade;
drop table if exists delivery_drops cascade;
drop table if exists deliveries cascade;
drop table if exists dipstick_readings cascade;
drop table if exists shift_logs cascade;

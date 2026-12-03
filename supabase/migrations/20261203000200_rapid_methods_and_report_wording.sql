-- SGSI LIMS v1 · Rapid methods and service, and wording for the client report (CoA_Off_and_Rapid_Plan.md sections 2 and 3, Dec 3, 2026).
-- Data only: no table or column changes. Safe to run again.

-- 1. Rapid methods: until the lab answers follow-up C1, each ASTM method has a Rapid twin (decision P-1). The code is the full citation
--    ("ASTM D3302"), so the report prints "ASTM D3302-22 (rapid)" and the lab admin can replace it with the lab's own (for example ASTM D7582
--    for TGA) in Configuration > Methods. Detection limits for TM, IM, Ash and TS are the shipment workbook's Rapid Analysis Report
--    values (spec W-12): 0.1, 0.1, 0.1 and 0.01.
insert into standards (family, code, edition, title)
select 'RAPID', 'ASTM ' || s.code, s.edition, coalesce(s.title, s.code) || ' (rapid)'
from standards s where s.family = 'ASTM'
on conflict (family, code, edition) do nothing;

insert into methods (parameter_id, standard_id, repeatability, reproducibility, detection_limit)
select m.parameter_id, r.id, m.repeatability, m.reproducibility,
  case p.code when 'TM' then 0.1 when 'IM' then 0.1 when 'ASH' then 0.1 when 'TS' then 0.01 else m.detection_limit end
from methods m
join standards a on a.id = m.standard_id and a.family = 'ASTM'
join standards r on r.family = 'RAPID' and r.code = 'ASTM ' || a.code and r.edition = a.edition
join parameters p on p.id = m.parameter_id
on conflict (parameter_id, standard_id) do nothing;

-- 2. A "Rapid analysis" quick-select service: the workbook's rapid parameters (TM, IM, Ash, TS; spec W-12), turnaround 1 day (decision P-4;
--    the workbook's one hour is for shipment lots, which v1 does not cover).
insert into services (code, name, is_default, turnaround_days, sort_order)
select 'rapid', 'Rapid analysis', false, 1, 6
where not exists (select 1 from services where code = 'rapid');
insert into service_parameters (service_id, parameter_id)
select s.id, p.id from services s join parameters p on p.code = any(array['TM','IM','ASH','TS'])
where s.code = 'rapid' and s.version = (select max(version) from services where code = 'rapid')
on conflict do nothing;

-- 3. The document issued to clients: a Report of Analysis until SGSI may publish certificates (SGSI team, Dec 3, 2026). The API treats a
--    missing row as this default; the row makes the choice visible in Configuration > Report templates.
insert into app_settings (key, value) values
  ('client_document', '{"mode":"report","title":"Report of Analysis","terms":"This report may not be reproduced except in full."}')
on conflict (key) do nothing;

-- 4. Role and permission descriptions that read right for either document ("reports" covers the CoA too)
update roles set description = 'Job orders, clients, sending reports' where code = 'cso';
update roles set description = 'Runs the lab day to day, RoA and client reports' where code = 'lab_admin';
update roles set description = 'Head of laboratory, signs client reports' where code = 'manager';
update permissions set description = 'Generate and publish client reports' where code = 'report.publish';
update permissions set description = 'Revise a published client report' where code = 'report.revise';
update permissions set description = 'Void a client report' where code = 'report.void';
update permissions set description = 'Download client reports' where code = 'coa.download';
update permissions set description = 'Mark client reports as sent' where code = 'coa.mark_sent';

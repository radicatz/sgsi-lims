-- SGSI LIMS v1 · Turnaround targets, Forms of sulfur and Metal in ash (SGSI answers C7 and C2, owner's decisions Dec 4, 2026;
-- Rapid_Drying_Plan.md section 9). Data only. Safe to run again. Run by the owner on the cloud project after 20261204000200.

-- 1. Turnaround (answer C7): Basic 3 and Full analysis 7 working days, Monday to Friday, no holidays. The app now counts every service's
--    turnaround in working days (the due date suggestion and the dashboard). Set on the current version of each service.
update services set turnaround_days = 3 where code = 'basic' and turnaround_days <> 3;
update services set turnaround_days = 7 where code = 'full' and turnaround_days <> 7;

-- 2. Forms of sulfur (answer C2: "use the research"). A checklist like Ash analysis: pyritic and sulfate sulfur are determined, organic
--    sulfur is total sulfur less the two (ASTM D8214-26, which replaced D2492 when it was withdrawn in 2021; ISO 157:1996; GB/T 215-2003).
--    Percent, air-dried basis. SGSI does not offer the test yet, so nothing here has been checked against the lab.
update parameters set is_group = true, unit = '%', measured_basis = 'adb', decimals = 2 where code = 'SFORMS';
insert into parameter_group_items (parameter_id, section, code, is_preset, sort_order)
select p.id, 'Forms of sulfur', x.code, true, x.n
from parameters p cross join (values ('Pyritic S', 1), ('Sulfate S', 2), ('Organic S', 3)) as x(code, n)
where p.code = 'SFORMS'
on conflict (parameter_id, code) do nothing;

-- 3. Metal in ash (answer C2): the eight elements of ASTM D3683 (trace elements in coal and coke ash by atomic absorption: Be, Cr, Cu,
--    Mn, Ni, Pb, V, Zn), in mg/kg of ash (ppm), ash basis, one decimal, and "<" allowed below the detection limit. ASTM only: the app
--    lists no ISO or GB/T method for it, so a job order needs ASTM to choose it.
update parameters set is_group = true, unit = 'ppm', measured_basis = 'ash', decimals = 1, allows_qualifier = true, typical_low = 0, typical_high = 5000
where code = 'METAL_ASH';
insert into parameter_group_items (parameter_id, section, code, is_preset, sort_order)
select p.id, 'Elements', x.code, true, x.n
from parameters p cross join (values ('Be', 1), ('Cr', 2), ('Cu', 3), ('Mn', 4), ('Ni', 5), ('Pb', 6), ('V', 7), ('Zn', 8)) as x(code, n)
where p.code = 'METAL_ASH'
on conflict (parameter_id, code) do nothing;

-- 4. Their methods
insert into standards (family, code, edition, title) values
  ('ASTM', 'D8214', '2026', 'Forms of sulfur by ICP-AES'),
  ('ISO', '157', '1996', 'Forms of sulfur'),
  ('GBT', '215', '2003', 'Forms of sulfur'),
  ('ASTM', 'D3683', '2011', 'Trace elements in coal and coke ash by AAS')
on conflict (family, code, edition) do nothing;
insert into methods (parameter_id, standard_id)
select p.id, s.id
from (values ('SFORMS', 'ASTM', 'D8214', '2026'), ('SFORMS', 'ISO', '157', '1996'), ('SFORMS', 'GBT', '215', '2003'), ('METAL_ASH', 'ASTM', 'D3683', '2011')) as m(param, fam, code, edition)
join parameters p on p.code = m.param
join standards s on s.family = m.fam::standard_family and s.code = m.code and s.edition = m.edition
on conflict (parameter_id, standard_id) do nothing;

-- 5. A job order or service that already holds one of them keeps it whole: its items are all chosen (none did on Dec 4, 2026)
insert into job_order_group_items (job_order_id, item_id)
select x.job_order_id, i.id
from job_order_parameters x join parameters p on p.id = x.parameter_id and p.code in ('SFORMS', 'METAL_ASH')
join parameter_group_items i on i.parameter_id = p.id and i.is_preset
where not exists (select 1 from job_order_group_items g join parameter_group_items gi on gi.id = g.item_id where g.job_order_id = x.job_order_id and gi.parameter_id = p.id)
on conflict do nothing;

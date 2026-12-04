-- SGSI LIMS v1 · Data from the SGSI team's Dec 4, 2026 answers (Rapid_Drying_Plan.md section 7). Data only. Safe to run again.

-- W-2: SGSI holds no KAN accreditation yet (it is being applied for), so the letterhead must not print one. An empty value leaves the
--      line out (certificate.ts, roa.ts). The Superadmin enters the real number in Configuration > Laboratory once it is granted.
update app_settings set value = jsonb_set(value, '{accreditation}', '""') where key = 'laboratory' and coalesce(value->>'accreditation', '') <> '';

-- W-3 (answer C5): G index is done at SGSI; CSR, CRI and the Y value go to a subcontractor. CRI_CSR was already marked.
update parameters set is_subcontracted = true where code = 'SAPOZHNIKOV';
update parameters set is_subcontracted = false where code = 'G_INDEX';

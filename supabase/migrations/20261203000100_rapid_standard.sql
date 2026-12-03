-- SGSI LIMS v1 · Rapid, the fourth standard (SGSI team, answer C1, Dec 3, 2026; CoA_Off_and_Rapid_Plan.md section 3).
-- "Rapid" is the lab's quick analysis, not a standards body: its methods are the lab's own. The value is added on its own, because a new
-- enum value can only be used once this transaction has committed; 20261203000200 then adds its methods and service.
alter type standard_family add value if not exists 'RAPID';

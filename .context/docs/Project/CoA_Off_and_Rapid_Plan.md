# CoA not allowed yet, and the Rapid standard · Plan

Dec 3, 2026 · **Built Dec 3, 2026** (the owner took every recommendation: R-1 to R-5, P-1 to P-4, P6-6; section 6) · from the SGSI team's answers to `Pertanyaan_untuk_Tim_SGSI.md` (Dec 3, 2026)

Written for: the product owner, who decides sections 2.3 and 3.4, and the developers who build it.

## 1 · What the answers change

| Answer | Effect | Where |
| --- | --- | --- |
| **SGSI may not publish a CoA yet** (vendor requirements not met) | The client document can't be called a certificate until SGSI qualifies | Section 2 |
| **C1: add a "Rapid" standard** | A fourth standard beside ASTM, ISO and GB/T | Section 3 |
| C1: keep the methods the app has | The seeded methods, editions, r, R and detection limits become the official list; Reports gate G3 closes on that | `Reports_Build_Design.md` s18 |
| C3: Net CV follows the job order's standard | Already built (`netCalorific` takes the batch's standard). No change | `packages/shared/src/calc.ts` |
| A1: Hostinger VPS first, perhaps Google services later | Decision P6-6 moves (section 4) | `Phase6_Build_Design.md` P6-6 |
| A7: backups to the office Google Drive | Decision P6-7 answered | `Phase6_Build_Design.md` P6-7 |
| A4, B3: office emails, one person may hold several roles | Accounts are made from the staff list (still to come). One email must be one person | Question list A4, B3 |
| B1, B2, B5: no client, drill hole, seam or lithology data; no old job orders | Go-live step D1 shrinks: nothing to load, staff enter the lists in the app | `Phase6_Build_Design.md` s6 D1 |
| B4: capacity at most 40 samples a day | About 12,000 samples a year at 300 working days. The load-test volume of 20,000 a year (P6-9) stays as headroom | `Phase6_Build_Design.md` P6-9 |
| A5: stable connection, Android and iOS phones | UAT on Chrome (Android) and Safari (iPhone). Already a web app | `Phase6_Build_Design.md` D7 |

## 2 · The CoA

### 2.1 What the app does today

The CoA is the job order's client document, and the job order flow ends on it:
- **Publish:** the CoA is drafted from the completed batches, sent for signature, signed by the named signatory and published (`certificate-issue.ts`). Publishing moves the job order to **Reported**.
- **Send:** the CSO marks it sent. That moves the job order to **Delivered**.
- **Close:** only a Delivered job order can be closed (`orders.ts`).
- **Around it:** the job order's CoA card, the Reports list's CoA tab, the CoA page, two My work queues ("CoAs to generate", "CoAs to send"), notifications N6, N9 and N10, Revise and Void, the signing cards on Profile, and the template in Configuration > Report templates.

Switching the CoA off therefore leaves every job order stuck at In progress, unless something else takes its place.

### 2.2 Options

| | **A · Issue a non-certificate report (recommended)** | **B · The batch RoA goes to the client** | **C · No client document in the app** |
| --- | --- | --- | --- |
| What the client gets | The same signed, numbered PDF per job order, titled "Report of Analysis" (or the name the lab gives in E0), without "Certificate" or "certify" | The batch RoA, signed on paper by the Supervisor and uploaded | Whatever the lab makes outside the app |
| Job order flow | Unchanged: Reported on publish, Delivered on Mark sent, then Close | New: Reported when every batch has its signed RoA, Delivered when the RoAs are marked sent | New: the job order closes when its batches are completed |
| Rules it breaks | None | The RoA is "Internal, not for distribution" and the CSO never sees values (spec B-3, S-29); both would have to go | Nothing is tracked: what was sent, when, to whom |
| Back to CoA later | Flip one setting | Rebuild the CoA flow's links | Turn the CoA back on and add the flow back |
| Size | **M** | L | M |

**Recommendation: A, behind a setting.** The client still needs a signed results document, and everything the CoA flow does still applies to it: numbering, signing, revise, void, send tracking and the audit trail. Only the name and the wording change. The lab's own sample report, `pdf-roa-contoh.pdf`, is exactly this kind of document: a client report titled "Report of Analysis", per job number, with "Principle", "Attention" and the Laboratory Manager's signature, and no certificate wording. When SGSI meets the requirements, the setting goes back to "Certificate of Analysis" and nothing else changes.

### 2.3 Decisions for the owner

| # | Decision | Default | Source |
| --- | --- | --- | --- |
| R-1 | Which option | **A** | Section 2.2 |
| R-2 | The printed title | **"Report of Analysis"** until the lab answers E0 | `pdf-roa-contoh.pdf` (a client report from a lab that issues no certificate) |
| R-3 | The name on screens, where "CoA" is now | **"Report"** ("Reports to generate", "Report sent") | No source; my recommendation. "RoA" is taken by the batch's internal report, and two "RoA" would confuse people |
| R-4 | The number | **`RPT-{job order}-{revision}`**, for example `RPT-JO-2026-0120-1`, instead of `CoA-…` | No source; my recommendation. `RoA-` is the batch RoA's prefix |
| R-5 | Certificates already issued (demo data only) | Kept as they are: an issued document is a frozen snapshot | Spec D-10 |

### 2.4 What changes for option A

**A setting.** Configuration > Report templates gets **Document issued to clients**: *Report of Analysis* (the default now) or *Certificate of Analysis*. It holds the printed title, the screen name and the number prefix (R-2 to R-4), stored in `app_settings` as `client_document`. Changing it affects new drafts only.

**Code** (no change to the database tables, the job order statuses or the permissions):

| Area | Change |
| --- | --- |
| Number | `certificate-issue.ts`: the prefix comes from the setting |
| Printed document | `certificate-data.ts`: the default title comes from the setting. The statement and terms already contain no certificate wording; checked |
| Screen names | One helper (`clientDoc()`, from the session's settings) replaces the hard-coded "CoA" and "certificate" in about 15 web files: the job order's card and list column, the Reports tab, the report page and its dialogs, Mark sent, My work, Profile signing cards, Configuration and the dashboard. Drill-hole "CoA" uploads in Master data are other labs' certificates sent by clients and **keep** their name |
| Messages | Notification titles N6, N9 and N10, the two My work queue names, the audit log's wording, download and zip file names |
| Reference data | The role descriptions ("signs CoAs") and permission labels ("Generate and publish CoAs") read "reports". A data-only migration, run by the owner |
| Kept as is | Internal names: report kind `coa`, permission codes `coa.*`, the `/reports/coa/:id` address. Renaming them gains nothing and touches every test |

**Frames.** Text only: the CoA labels on the Job order, Reports, My work and Profile frames at 1440, 834 and 390. FigCraft is not connected at the moment, so the frames are updated when it is back; the app follows this plan meanwhile.

**Tests.** The unit tests for numbering and the title; the e2e specs that look for "CoA" text (Reports, My work, job order) switch to the setting's name. One e2e run in each setting.

**Docs.** Spec (D-entries for the client document, F-RPT, S-10 to S-12), `Reports_Build_Design.md`, Phase 6, the Prototype Demo Guide.

## 3 · The Rapid standard

> **Replaced Dec 4, 2026.** The SGSI team then said Rapid is a faster drying process, not a standard. It is now a Rapid option on the job order, and the Rapid standard below has been removed: `Rapid_Drying_Plan.md`, spec D-54. This section is kept as history.

### 3.1 What "Rapid" is

"Rapid" is not a standards body like ASTM, ISO or GB/T. In coal labs, **rapid analysis** means a quick analysis with fewer parameters, results within hours, and the lab's instrumental methods, with a full analysis by a referee standard afterwards when needed.
- **The project's own source:** the shipment workbook's "Rapid Analysis Report" has TM, IM, Ash and TS per lot, with method detection limits TM 0.1, IM 0.1, Ash 0.1, TS 0.01, and a one-hour target (spec W-12, the `Rapid Report` sheet).
- **A published instrumental method:** ASTM D7582 determines moisture, volatile matter and ash by macro thermogravimetric analysis. It names D3173, D3174 and D3175 as the referee methods ([ASTM D7582-24](https://store.astm.org/d7582-24.html)).
- **What could not be found:** no published figures for rapid turnaround at Indonesian labs, and no standard called "Rapid".

So the lab means a fourth choice on the job order whose methods are its own quick ones. Follow-up C1 in the question list asks for the parameters, methods, turnaround, whether the report is preliminary, and the Net CV formula.

### 3.2 How it fits the app

Standards are a database list today (`standard_family`: ASTM, ISO, GBT). Each standard has its own methods with editions, its own r and R limits, and its own Net CV formula. A job order picks up to three standards, and each batch has one. Rapid becomes the fourth entry, and the rest follows:
- **The job order form:** a fourth choice, "Rapid".
- **Add batch:** a Rapid batch, like the per-standard batches today.
- **Reports:** the method column prints the Rapid methods.
- **Configuration > Methods:** the lab admin edits the Rapid methods like any other.

### 3.3 Changes

| Area | Change |
| --- | --- |
| Database | `alter type standard_family add value 'RAPID'`, and Rapid rows in `standards` and in the method table for each parameter (first as copies of the ASTM rows, marked "Rapid"). **The owner runs the migration** |
| Shared | `Standard` gains `"RAPID"`; `netCalorific` uses the formula decision 3.4 names |
| API | The standard lists in `orders.ts`, `batches.ts`, `config-b.ts` and `search-query.ts`; the printed label "Rapid" in `certificate-data.ts`, `roa-data.ts` and `orders-b.ts` |
| Web | `STD_LABEL` gets "Rapid" (job order form, batch list and page, Add batch, Configuration, RoA page) |
| Due dates | Rapid's turnaround comes from the service, as today: the lab makes a "Rapid" service with its own days. Hours are not supported in v1 |
| Frames | The standard choice on the job order form and the batch tag, at three sizes |
| Tests | A unit test for Rapid Net CV; e2e: a job order with Rapid, its batch, and the method printed on the report |

### 3.4 Decisions for the owner

| # | Decision | Default until the lab answers C1 | Source |
| --- | --- | --- | --- |
| P-1 | Rapid's methods | Copies of the ASTM methods, labelled "Rapid", which the lab admin replaces | No source; my recommendation |
| P-2 | Net CV formula for Rapid | ASTM D5865 | No source; my recommendation |
| P-3 | Report marked "Preliminary" | No | No source; ask the lab (C1 question 4) |
| P-4 | Turnaround | A "Rapid" service of 1 day | No source. The workbook's 1 hour is for shipment lots, which v1 does not cover |

## 4 · Hosting and backups (answers A1 and A7)

- **P6-6, where production runs.** The lab names a Hostinger VPS and cares about cost. **Recommendation: self-hosted Supabase on the same VPS** (KVM 2 to start; `Self_Hosted_Supabase.md`), not Supabase Cloud Pro, so there is no second subscription. Owner decision.
- **Later move to Google.** Google Sites can only host plain web pages, so it cannot run the app. The parts map like this:

  | Part | Google service |
  | --- | --- |
  | The web pages | Firebase Hosting |
  | `api` and `gotenberg` | Cloud Run |
  | Supabase | A Compute Engine VM running the same `infra/supabase` |

  Nothing in the app changes for that move. It is a deployment task for later, not v1.
- **P6-7, backups.** The nightly database dump and the copy of the stored files go to the office **Google Drive**. The copy is made with rclone, using an account of SGSI's Google Workspace. They are kept 30 days, with the first of each month kept for a year.

## 5 · Order of work

1. **Now, without waiting:** the docs (spec C1/C3/C4 status, Phase 6 P6-6, P6-7, P6-9, D1).
2. **On go for section 2:** the setting, the code and tests for option A. Size **M**.
3. **On go for section 3:** the owner runs the migration, then the code and tests. Size **S to M**. The lab's answers to follow-up C1 refine the methods in Configuration, not the code.
4. **When FigCraft is back:** the frame text for both.

## 6 · As built (Dec 3, 2026)

The owner took every recommendation, so the defaults in sections 2.3, 3.4 and 4 are now decisions.

**Client document (option A).**
- The setting `client_document` and its card in Configuration > Report templates. Spec D-52; `../Reports/Reports_Build_Design.md` section 19 has the details.
- Numbers start `RPT-`, and the printed title and terms come from the setting.
- About 60 screen texts and 20 API texts follow the setting.

**Rapid (D-53, replaced by D-54 on Dec 4; see `Rapid_Drying_Plan.md`).**
- Migration `20261203000100` adds `RAPID`. `20261203000200` adds the Rapid methods, the "Rapid analysis" service, the setting row and wording that fits either document. Both are applied on the local self-hosted stack. **The owner runs both on the cloud project, in that order.**
- Rapid shows on the job order form, Add batch, the batch list filter, advanced search, the report's method column, Net CV and Configuration > Methods, which now has four columns.

**Hosting (P6-6).** Self-hosted Supabase on the Hostinger VPS (`Phase6_Build_Design.md`).

**Checks.**
- Unit tests: 43 pass. Eight are new, for the word table, the numbers, the Rapid label and Rapid Net CV.
- Typecheck is clean across the repo.
- Browser tests: section 6.1.

**Still open.**
- The lab's answers to E0 (the document's name) and follow-up C1 (what Rapid means for them) may change the defaults. Both are settings or Configuration edits, not code.
- The FigCraft frames, when FigCraft is connected again. **Done Dec 4, 2026:**
  - A scripted pass reworded 559 texts on the three screen pages. "CoA" became "Report" or "report", `CoA-JO-…` became `RPT-JO-…`, "Certificate of Analysis" became "Report of Analysis", and "certificate" became "report". The wording follows the app, for example "Job order ready for its report" and "Indonesian terms are kept for the RoA and the report.". The job order list's "CoA uploaded" became "Published".
  - Kept, as the app keeps them: the drill hole CoA uploads (the Drill hole screens, the Quality & reports tab, the "CoA uploaded / missing" tags in search), Configuration > Laboratory numbering and Report templates, and the reference copies.
  - Still to redo: the certificate page pictures inside the report preview frames, which are images of the old certificate drawing and still say "Certificate of Analysis".
  - Backup: `backup/SGSI-LIMS-screens.before-coa-wording-dec4.figcraft`.
- The accreditation placeholder on the letterhead (`Reports_Build_Design.md` s19).

### 6.1 Browser tests (Dec 3, 2026, on the local self-hosted stack)

The specs this change touches (Configuration, job orders, batches, both reports files, sign-in, the Phase 5 gate, My work and search) at 1440, 834 and 390. They now accept either name ("CoA" or "Report", `CoA-` or `RPT-`).

| Result | Tests |
| --- | --- |
| Pass | Every test of those files, rerun file by file at each size where the combined run failed |
| Fail, older than this change | JO10, SR1, SR6, SR7: they name sample numbers from the cloud project's data, which the local stack numbers differently (`Self_Hosted_Supabase.md` s5) |
| Fail at random, older than this change | A few sign-ins in long runs: the API's own limit of 20 sign-ins a minute (429) |

**Found and fixed:** issuing a report failed with "The resource already exists" when a PDF with the same number was still in Storage. Such files are left behind by test data removed without its file, or by an issue that failed after its upload. `certificate-issue.ts` now replaces a file whose number no other report holds, and refuses a number that another report really has.

**Seen on screen:**
- The Configuration card at 1440 and 390.
- The methods matrix with its Rapid column.
- The job order form: the Rapid standard, the "Rapid analysis" quick select, the "Report" column with "No report".
- A draft PDF printing "Report of Analysis", `RPT-` numbering and the report's terms, with no certificate wording.


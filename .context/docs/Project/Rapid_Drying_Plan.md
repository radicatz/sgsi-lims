# Rapid drying instead of a Rapid standard · Plan

Dec 4, 2026. **Status: built Dec 4, 2026** (section 8), with the owner's form choices (section 3.3). Spec D-54 replaces section 3 of `CoA_Off_and_Rapid_Plan.md` (the Rapid standard, spec D-53).

## 1 · What changed

**The lab's answer (follow-up C1, Dec 4, 2026):** "Rapid" is a faster drying process. A job order that chooses Rapid is still calculated by the standard it chose: ASTM, ISO or GB/T. So Rapid is not a standard.

**What the Dec 3 build did:** Rapid became a fourth standard (`standard_family` value `RAPID`), with 13 Rapid methods copied from ASTM, its own column in Configuration > Methods, a Rapid batch type, and a "Rapid analysis" service (TM, IM, Ash, TS; 1 day). All of that now has to go.

**Data check (Dec 4, 2026):** No job order, batch, result or service selection uses Rapid, on the cloud project or on the local stack. The cloud has the enum value and the 13 Rapid standards rows. So Rapid can be removed completely, with nothing to migrate.

**What "faster drying" can mean in a coal lab (sources):**
- **Air-drying in preparation.** ASTM D3302 and ISO 589 allow air-drying at room temperature or in an oven slightly above it, up to 40 °C, until the mass stops changing (no more than 0.1 % per hour). ISO 13909-4 is the ISO practice for preparing the sample; ASTM D2013 is the ASTM one. Drying in a 40 °C oven instead of on open trays is faster. ([ASTM D3302-15 sample](https://cdn.standards.iteh.ai/samples/90250/f9540a86f01746ad9c3334b5ce3c6cec/ASTM-D3302-D3302M-15.pdf), [ISO 589 preview](https://webstore.ansi.org/preview-pages/ISO/preview_ISO+589-2008.pdf))
- **A single-stage total moisture test.** ASTM D2961 "requires less time than" D3302. But it only covers coal with total moisture under 15 %, it needs the parties' prior agreement, and it is not the referee method ([ASTM D2961](https://store.astm.org/d2961_d2961m-19.html)). Most Indonesian exploration coal is above 15 % TM, and the lab's sample RoA shows two-stage TM (ADL and RM). So this reading is unlikely, but it would change the TM method printed on the report.

**Reading taken in this plan:** Rapid is an instruction to the Preparation team: dry this job order's samples the faster way. Methods, r and R, Net CV and the printed method stay those of the batch's standard. Follow-up question R-Q1 checks this.

## 2 · Recommendation

Rapid becomes a **yes/no option on the job order**, labelled **"Rapid"** on screen, directly below the standard choice (owner, Dec 4):

- **It needs Sample preparation.** Drying is part of preparation (the `PREP` pill; `job_orders.preparation`). Rapid sits above the parameter pills, so it is never disabled. Choosing Rapid also selects Sample preparation, and removing Sample preparation turns Rapid off.
- **It covers the whole job order.** The Preparation step is set per job order today (`job_orders.preparation`, and `PREP` never reaches a batch), so Rapid follows it. Each batch shows the job order's value; there is no batch copy to keep in sync.
- **It changes no calculation.** The batch's standard decides everything it decides today.
- **People see it where they act on it.** The CSO sets it on the job order. The Preparation team sees it on the batch page, the batch list, My work and the sample label.

**Alternatives looked at:**

| Option | Why not |
| --- | --- |
| Keep Rapid as a standard | The lab says it is not one. A Rapid batch cannot also be ASTM or ISO, so Net CV and the printed methods would be wrong |
| A third Priority value next to Standard and Urgent | Priority orders the queue. Rapid is a different way of working in Preparation, and an urgent job order can also be Rapid |
| A parameter pill "Rapid drying" in the Preparation group | Parameters give results, copy into batches and fill quick-select services. Rapid has no result, so every parameter path would need an exception, as `PREP` and `ADL` already do |
| A per-batch option | No sign the lab mixes both in one job order. Can be added later if R-Q2 says so |

## 3 · Changes

### 3.1 Removing the Rapid standard

One migration, `20261204000100_rapid_drying.sql`, run by the owner on the cloud project (local stack: `pnpm selfhost:migrate`):

1. **Guard.** Stop with an error if any job order, batch or result uses Rapid, or any job order used the "Rapid analysis" service. None do today.
2. **Delete** the Rapid methods, the 13 Rapid standards rows, and the "Rapid analysis" service with its parameters.
3. **Rebuild `standard_family` as ASTM, ISO, GBT.** Postgres cannot drop one value of an enum, so the type is renamed, a new one is created, and the three columns that use it switch over: `standards.family`, `job_orders.standards` (its default `'{ASTM}'` is dropped and set again) and `batches.standard`. No view, function or policy uses the type, so nothing else needs to change. The cloud and the self-hosted schema then match again.
4. **Add** `job_orders.rapid_drying boolean not null default false`, with the check `not rapid_drying or preparation`.

| Area | Revert |
| --- | --- |
| Shared | `STANDARDS` back to ASTM, ISO, GBT; `Standard` and `StandardCode` lose `RAPID`; `netCalorific` loses the Rapid branch; `methodLabel` loses the "(rapid)" branch; the Rapid tests in `clientDoc.test.ts` are replaced by tests for the three standards |
| API | Nothing by hand: the standard lists come from `STANDARDS` |
| Web | Configuration > Methods back to three columns (`ConfigB.tsx`); the Configuration hub text back to "ASTM, ISO and GB/T methods with editions" (`Config.tsx`) |

### 3.2 Adding Rapid drying

| Area | Change |
| --- | --- |
| API | `orders.ts`: `rapidDrying` in the create and edit bodies (default false). It is refused with a field error when the job order has no Sample preparation. The value comes back on the job order, the batch list rows and the batch page. The audit log names the field "Rapid drying" (`audit-text.ts`, `orders-b.ts`). Same edit rules as Priority |
| Job order form | See section 3.3 |
| Job order page | A Summary row **Rapid: Yes** (the row is hidden when the job order is not Rapid) |
| Job order list | A **Rapid** tag after the standard tags |
| Batch list | The same tag on Rapid rows, and a **Rapid** filter in place of the Rapid standard filter |
| Batch page | A **Rapid** tag in the header. On the Preparation step, an info alert for the Preparation team: "Rapid: this job order asks for the faster drying." |
| My work | The tag on the rows of the Reception and Preparation queues |
| Sample label | "RAPID" printed on the label (decision RD-7). This is done together with the label change answer D5 asks for: 32 × 75 mm, printed on any printer whose driver is installed on the computer |
| Reports | Nothing printed on the RoA or the client report (decision RD-6) |
| Due date | The suggestion does not change (decision RD-5) |

### 3.3 The job order form (owner, Dec 4, 2026)

The Work section of the New job order and Edit job order dialogs, at every size:

1. **Standard:** the chips, as today.
2. **Rapid:** directly below the chips, the library **toggle** (`Switch` in `components/forms.tsx`) with the label "Rapid", off by default, with no help line. The owner first named a radio, then corrected it to a toggle and asked for the help line to go (Dec 4).
3. **Parameters:** the header row ("Parameters", "n selected"), then the **search bar**, then **Quick select** with its buttons and Clear, then the pills. The search bar moves above Quick select, and the "Search" label above it goes. The placeholder "Search parameters…" stays and serves as its accessible name.

The search inside the Ash analysis and Trace elements checklists keeps its own label; only the parameter search changes.

### 3.4 Frames

At 1440, 834 and 390: the job order form's Work section (Rapid on and off, the search above Quick select, no Search label), the job order Summary, the batch page header with the Preparation alert, and the batch list tag and filter. Configuration > Methods goes back to three columns. FigCraft is not connected at the moment (Dec 4), so the frames are drawn when it is back, and until then the app follows this plan, as on Dec 3.

### 3.5 Tests

- **Unit:** the three standards and their labels; Net CV for each of the three standards stays as before.
- **API check script:** a job order is saved with Rapid; Rapid without Sample preparation is refused; the batch rows carry the value; the migration's guard.
- **e2e at 1440, 834 and 390:**
  - On the form: Rapid on and off, choosing Rapid selects Sample preparation, and removing Sample preparation turns Rapid off.
  - The search bar sits above Quick select and has no label.
  - The tag appears on the job order list, the batch list and the batch page; the filter works; the label preview shows "RAPID".
  - The Configuration spec expects three method columns. The job order specs that find the search by its "Search" label find it by its placeholder.

## 4 · Decisions

| # | Decision | Default until the lab answers | Source |
| --- | --- | --- | --- |
| RD-1 | Rapid is a job order option, not a standard | Yes | SGSI team, follow-up C1, Dec 4, 2026 |
| RD-2 | Rapid needs Sample preparation; choosing Rapid selects it | Yes | The lab's answer ("a drying process"); drying is a Preparation task (spec role table: the Preparation team crushes, divides and air-dries). Selecting it automatically, rather than disabling Rapid, follows from the owner's placement above the pills (Dec 4) |
| RD-9 | Where Rapid sits and how it looks | A toggle labelled "Rapid" below the standard chips, off by default, no help line; the parameter search above Quick select without a label | Owner, Dec 4, 2026 |
| RD-3 | Set for the whole job order | Yes | No source. Preparation is set per job order today (`job_orders.preparation`). Asked in R-Q2 |
| RD-4 | Methods, r and R, Net CV and the printed method follow the batch's standard | Yes | SGSI team, follow-up C1. The single-stage TM case (ASTM D2961) is checked in R-Q1 |
| RD-5 | The suggested due date does not change | The CSO sets the date | No source. Asked in R-Q3 together with C7 (3 to 7 working days) |
| RD-6 | Printed on the RoA or the client report | No | No source. Asked in R-Q4 |
| RD-7 | "RAPID" printed on the sample label | Yes | No source; my recommendation, because the Preparation team works from the label. Asked in R-Q4 |
| RD-8 | The Rapid standard, its methods and the Rapid analysis service are removed, including the enum value | Yes | SGSI team, follow-up C1; data check Dec 4, 2026 (nothing uses them) |

## 5 · Follow-up questions for the lab

In `Pertanyaan_untuk_Tim_SGSI.md` (and its docx) as **Lanjutan C1**, Dec 4, 2026:

| No. | Pertanyaan | Yang kami pakai sekarang |
| --- | --- | --- |
| R-Q1 | Bagaimana pengeringan cepat dilakukan: alat dan suhunya (misalnya oven pengering 40 °C), dan berapa lama? Apakah Total Moisture tetap dua tahap (ADL dan RM)? | Hanya cara pengeringan yang berubah. Metode TM dan metode yang tercetak tetap sesuai standar |
| R-Q2 | Apakah Rapid berlaku untuk seluruh job order, atau bisa hanya untuk sebagian batch atau sampel? | Seluruh job order |
| R-Q3 | Berapa hari kerja target job order Rapid dibanding job order biasa? Jawaban C7 menyebut 3 sampai 7 hari kerja: angka mana untuk layanan apa? | Tanggal selesai diisi CSO. Aplikasi tidak menghitung ulang untuk Rapid |
| R-Q4 | Apakah tulisan "Rapid" perlu tercetak di RoA, di laporan untuk klien, atau di label sampel? | Hanya di label sampel |

## 6 · Order of work

1. **Go on this plan.**
2. **Migration:** applied to the local stack, then the owner runs it on the cloud project.
3. **Code and tests** (sections 3.1 to 3.3 and 3.5). Size **S to M**.
4. **Docs:** spec D-54 (replaces D-53) and the standards list; `V1_Build_Plan.md` C-21 in place of C-20; a banner on `CoA_Off_and_Rapid_Plan.md` section 3. The question list and its docx already carry the C1 answer and R-Q1 to R-Q4 (Dec 4).
5. **Frames** when FigCraft is connected again.

The lab's answers to R-Q1 to R-Q4 change defaults, not the design. Only R-Q2 ("per batch") or a changed TM method (R-Q1) would need more code.

## 7 · Other work from the Dec 4 answers

The rest of the SGSI team's Dec 4 answers, recorded in `Pertanyaan_untuk_Tim_SGSI.md`. The owner gave the go the same day; section 8 says which are built.

| # | From | Work | Kind |
| --- | --- | --- | --- |
| W-1 | E0 | Nothing to build. Option (a): clients receive the Report of Analysis already built (D-52). E1 and E2 keep their defaults: the Manager signs, and the stamp prints | None |
| W-2 | KAN | Clear the accreditation `LP-1234-IDN` in Configuration > Laboratory (migration `20261204000200`, which also covers new installs after the seed) and in the API's Restore defaults (`config.ts`). The letterhead already leaves the line out when it is empty (`certificate.ts`, `roa.ts`) | Data |
| W-3 | C5 | Mark Y value (`SAPOZHNIKOV`) as subcontracted. CSR and CRI (`CRI_CSR`) already are; G index (`G_INDEX`) stays in-house | Data |
| W-4 | C7 | Basic 3 and Full analysis 7 working days. The suggested due date and the dashboard count working days, Monday to Friday. No holiday list (owner, Dec 4; section 9) | Code and data |
| W-5 | D5 | Labels at 32 × 75 mm instead of 50 × 30 mm (`labels.ts`), printed through the browser's print window, so any printer whose driver is installed works. "RAPID" on the label (RD-7) comes with it | Code |
| W-6 | C2 | Forms of sulfur and Metal in ash as checklists, decided from the standards (section 9) | Data |
| W-7 | B3 | Staff accounts, below. Created through Users > Invite, which makes the account "Invited" and returns a link without sending email; the Superadmin hands each person a fresh link with Resend invite on the Users page | Data |
| W-8 | G1 | Nothing to build. The draft Privacy text stays, recorded as not confirmed by the lab | None |

**Staff accounts (B3, Dec 4, 2026):**

| Name | Role | Email | Source |
| --- | --- | --- | --- |
| Dandy | Superadmin | `gm@sgsi-lab.com` | SGSI team |
| Subhan | Manager | `mutu@sgsi-lab.com` | SGSI team ("lab manager") |
| Wisnu | Supervisor | `lab@energy-fortune.com` | SGSI team ("lab spv"). The only address outside `sgsi-lab.com` |
| Novi | Lab admin | `admin@sgsi-lab.com` | SGSI team ("admin"). Read as Lab admin, not Superadmin |
| CSO SGSI | CSO | `cso@sgsi-lab.com` | Placeholder (owner: "create the rest with your own") |
| Preparation SGSI | Preparation | `preparation@sgsi-lab.com` | Placeholder |
| Analis SGSI | Analyst | `analyst@sgsi-lab.com` | Placeholder |

The three placeholder addresses must exist as mailboxes in Google Workspace before invites or password resets can reach them. The Superadmin renames these accounts once real staff hold them. Gate H6 still applies: no demo accounts in production.

## 8 · As built (Dec 4, 2026)

**Built:** sections 3.1 to 3.3, and W-2, W-3, W-5 and W-7. W-4 and W-6 followed later the same day (section 9).

| Area | What changed |
| --- | --- |
| Database | `20261204000100_rapid_drying.sql` (guard, Rapid rows deleted, `standard_family` rebuilt, `job_orders.rapid_drying` with `job_orders_rapid_needs_prep`) and `20261204000200_lab_answers_dec4.sql` (accreditation cleared, Y value subcontracted). Applied to the local stack, and safe to run twice. **The owner runs both on the cloud project**: the database tool was not connected, and changing the cloud database from here was refused |
| Shared | `STANDARDS` back to ASTM, ISO, GBT; `calc.ts`, `certificate.ts` without the Rapid branches; new `rapid.ts` (`canRapid`, `withRapid`, `withoutPrep`) |
| API | `orders.ts` (`rapidDrying` in the body, refused without Sample preparation, returned on the detail and the list), `batches.ts` (`rapid` on list rows and the batch page, `rapid=1` filter), `work.ts` (queue rows), `batches-reception.ts` (labels carry `rapid`), `orders-b.ts` and `audit-text.ts` ("Rapid" in the history and the audit log), `config.ts` (Restore defaults without the accreditation) |
| Web | `OrderForm.tsx` (the toggle, the search moved above Quick select without its label), `Detail.tsx` (Summary row "Rapid"), job order list, batch list (tag on every size, the Rapid filter), batch page (tag, Preparation alert), My work (tag), `labels.ts` (75 × 32 mm, "RAPID"), the label dialog's help text, Configuration > Methods back to three columns |
| Staff accounts | The seven accounts above made on the cloud project through Users > Invite as the demo Superadmin, all "Invited", no email sent |

**Checks (Dec 4, 2026):**
- Unit tests: 46 pass, including the three standards, Net CV per standard, and the Rapid rules.
- Typecheck is clean for the API and the web app.
- API check script `check-orders.ts` on the local stack: the four new Rapid checks pass. Five older checks fail on local demo data: six active clients instead of seven, demo order 0139's sample states, and two files uploaded in the same second.
- Browser tests on the local stack (a second API and web server, so the owner's dev servers were untouched):
  - `e2e/rapid.spec.ts` (new): 6 of 6 pass at 1440, 834 and 390.
  - `phase2-orders`, `phase1-config-b`, `phase3-batches` and `phase5-work` all pass, except JO10 at 1440 and 834. JO10 is the older failure that names cloud sample numbers.

**Later the same day:** the owner ran `0100` and `0200` on the cloud project (checked: three standards, `rapid_drying` present). W-4 and W-6 were decided and built (section 9).

**R-Q1 to R-Q4 (owner, Dec 4, 2026):** "use your default". The defaults in section 4 and 5 are adopted as decided, so nothing waits on the lab. There is still no lab source for RD-3 to RD-7; the lab can change any of them later, and only a per-batch Rapid (R-Q2) or a single-stage TM method (R-Q1) would need more code.

## 9 · Working days and the two checklists (owner, Dec 4, 2026)

**Working days (W-4, answer C7).** The owner: keep Basic 3 and Full analysis 7 days, count Monday to Friday, ignore holidays. No holiday list.
- `packages/shared/src/workdays.ts`: `addWorkingDays`, `workingDaysBetween` (unit tests in `workdays.test.ts`).
- **Job order form:** the suggested due date is the default service's turnaround in working days. The help text says so.
- **Dashboard:** mean turnaround and turnaround by company are measured in working days from reception to completion (SQL that counts Monday to Friday). The target is in working days too. A custom parameter set now targets 3 working days up to 8 parameters and 7 beyond; it was 5 and 10, from Phase 5 decision 5. The "Turnaround by company" card says "working days", and so does Configuration > Services.
- **Data:** migration `20261204000300` sets Basic to 3 and Full analysis to 7. Coking coal (12) and Preparation only (2) keep their numbers, now read as working days.

**Forms of sulfur and Metal in ash (W-6, answer C2: "use the research").** The owner said to decide them: SGSI does not offer either test, so exactness does not matter. Both become checklists like Ash analysis, with every item a preset.

| Parameter | Items | Unit, basis | Methods | Source |
| --- | --- | --- | --- | --- |
| Forms of sulfur (`SFORMS`) | Pyritic S, Sulfate S, Organic S (organic is total sulfur less the other two) | %, adb, 2 decimals | ASTM D8214-26, ISO 157:1996, GB/T 215-2003 | [ASTM D8214](https://store.astm.org/d8214-18.html) (forms of sulfur by ICP-AES; it replaced D2492, which ASTM [withdrew in 2021](https://store.astm.org/d2492-02r12.html)). ISO 157 and GB/T 215 are the forms-of-sulfur standards of their families; their editions were not checked online |
| Metal in ash (`METAL_ASH`) | Be, Cr, Cu, Mn, Ni, Pb, V, Zn | ppm (mg/kg of ash), ash basis, 1 decimal, "<" allowed | ASTM D3683-11 only, so a job order needs ASTM to choose it | [ASTM D3683](https://store.astm.org/d3683-94r00.html): the eight trace elements in coal and coke ash by atomic absorption |

Neither parameter was used by any job order, batch or result (checked on the local stack; the migration also covers a job order that holds one).

**Checks:** unit tests 50 pass. Typecheck is clean. New browser test `e2e/lab-answers-dec4.spec.ts` passes 3 of 3: the due date in working days, both checklists, and Metal in ash unavailable without ASTM. On the local stack, `rapid`, `phase5-work` (the dashboard), `phase1-config-b` and `phase2-orders` pass, except the older JO10.

**Frames (FigCraft, Dec 4):** in all 17 New job order frames (9 desktop, 1 tablet, 7 phone), the Rapid toggle sits under the standards where the frame shows step 1, the parameter search sits above Quick select without its label, "Forms of sulfur ▸" and "Metal in ash ▸" read as checklists, and the due date help text is new. Backup: `.context/design/figcraft/backup/SGSI-LIMS-screens.before-rapid-dec4.figcraft`. **Later on Dec 4 (leftovers):**
- **Batch page, Preparation tab (three sizes):** the Rapid tag in the header row and the Rapid note above the Preparation card.
- **Batch list (three sizes):** the Rapid tag beside the batch date (desktop, tablet) or the batch number (phone). The app was changed to match: the desktop Standard column is too narrow for two tags.
- **Label:** a new library component, **Sample label**, at 300 × 128 (the 75 × 32 mm proportion), with a "Rapid" switch for the RAPID chip. It replaces the old Label preview in both print dialogs, whose Printer field now reads "Choose in the print window" with the 75 × 32 mm helper.
- **"Working days":** on the dashboard ("Target 5 working days") and in Configuration > Services (Basic 3 and Full analysis 7).
- **Not drawn on purpose:** the job order Summary row and the list tag, because the demo job orders in those frames are not Rapid.

**Open:** the owner runs `20261204000300` on the cloud project.

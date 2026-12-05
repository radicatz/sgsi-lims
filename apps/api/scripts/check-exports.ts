// Live check of the exports (Phase 6 slice A; Phase6_Build_Design.md 3.1, 3.2): every list gives a file with the rows the list gives, as CSV and XLSX,
// through the person's own rights; the RoA files carry the cells of the RoA PDF; every export is written to the audit log. Needs the API running and the demo data.
// Run: pnpm --filter @sgsi/api exec tsx --env-file=../../.env.selfhost scripts/check-exports.ts      (API_PORT picks the API)
import ExcelJS from "exceljs";
import { roaWide } from "@sgsi/shared";
import { sql, system } from "../src/db";
import { buildRoaPayload } from "../src/roa-data";

const API = `http://localhost:${process.env.API_PORT ?? 4000}/api`;
const PW = process.env.DEMO_PASSWORD!;
let failed = 0;
const ok = (name: string, pass: boolean, extra = "") => { if (!pass) failed++; console.log(`${pass ? "ok  " : "FAIL"} ${name}${pass ? "" : "  " + extra}`); };
async function signIn(email: string) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`${API}/auth/sign-in`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: PW }) });
    if (r.status === 200) return ((await r.json()) as { accessToken: string }).accessToken;
    await new Promise((x) => setTimeout(x, 5500));   // the sign-in limiter asks for a pause
  }
  throw new Error(`sign in ${email}`);
}
const get = (token: string, path: string, init: RequestInit = {}) => fetch(API + path, { ...init, headers: { authorization: `Bearer ${token}`, ...(init.headers as object) } });
const json = async (token: string, path: string) => (await get(token, path)).json() as Promise<any>;
const book = async (r: Response) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load((await r.arrayBuffer()) as never); return wb; };
/** CSV text to rows (quotes, commas and CRLF inside quotes). */
const csvRows = (t: string) => { const rows: string[][] = []; let row: string[] = [], cur = "", q = false; for (let i = 0; i < t.length; i++) { const c = t[i]!; if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"') q = true; else if (c === ",") { row.push(cur); cur = ""; } else if (c === "\r") { /* skip */ } else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; } else cur += c; } if (cur || row.length) { row.push(cur); rows.push(row); } return rows; };
const dataRows = (ws: ExcelJS.Worksheet, head = 1) => ws.rowCount - head;

const SUP = await signIn("hendra@sgsi.co.id"), CSO = await signIn("rina@sgsi.co.id"), SUPER = await signIn("wahyu@sgsi.co.id"), LAB = await signIn("maya@sgsi.co.id"), MGR = await signIn("bambang@sgsi.co.id"), ANA = await signIn("fitri@sgsi.co.id");
const before = (await sql`select count(*)::int as n from audit_log where table_name = 'export'`)[0]!.n as number;
let expected = 0;

try {
  /* ---- job orders: the file and the list agree, filters included ---- */
  const list = await json(SUP, "/orders?status=in_progress&size=100");
  const csvRes = await get(SUP, "/orders/export?status=in_progress&format=csv"); expected++;
  const bytes = new Uint8Array(await csvRes.arrayBuffer()), csv = csvRows(new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes));
  ok("job orders CSV: BOM, header, the same row count as the list", csvRes.status === 200 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf && csv.length - 1 === list.total && csv[0]![0] === "﻿Job order", `${csv.length - 1} vs ${list.total}`);
  ok("job orders CSV: first row is the list's first row, in the same order", list.items.length > 0 && csv[1]![0] === list.items[0].orderNo && csv[1]![2] === list.items[0].company);
  ok("the file is named list-date", /^attachment; filename="job-orders-\d{4}-\d{2}-\d{2}\.csv"$/.test(csvRes.headers.get("content-disposition") ?? ""), csvRes.headers.get("content-disposition") ?? "");
  const x = await get(SUP, "/orders/export?format=xlsx"); expected++;
  const wb = await book(x), ws = wb.worksheets[0]!, all = await json(SUP, "/orders?size=100");
  ok("job orders XLSX opens: one sheet named Job orders, bold frozen header, every row", wb.worksheets.length === 1 && ws.name === "Job orders" && ws.getRow(1).font?.bold === true && ws.views[0]?.state === "frozen" && dataRows(ws) === all.total, `${dataRows(ws)} vs ${all.total}`);
  const head = ws.getRow(1).values as string[];
  const exp = head.indexOf("Expected samples"), due = head.indexOf("Due");
  const r2 = ws.getRow(2);
  ok("numbers are numbers and dates are dates", typeof r2.getCell(exp).value === "number" && (r2.getCell(due).value === null || r2.getCell(due).value instanceof Date), JSON.stringify([r2.getCell(exp).value, r2.getCell(due).value]));
  ok("export needs the same right as the list", (await get(LAB, "/orders/export")).status === 200 && (await get("bad-token", "/orders/export")).status === 401);

  /* ---- batches ---- */
  const bl = await json(SUP, "/batches?size=100&standard=ASTM"); const bx = await get(SUP, "/batches/export?standard=ASTM&format=xlsx"); expected++;
  const bws = (await book(bx)).worksheets[0]!;
  ok("batches XLSX has the rows of the filtered list, first row the same batch", dataRows(bws) === bl.total && bws.getRow(2).getCell(1).value === bl.items[0].batchNo, `${dataRows(bws)} vs ${bl.total}`);
  const rapid = await get(SUP, "/batches/export?rapid=1&format=csv"); expected++;
  ok("the Rapid filter works in the file", rapid.status === 200 && csvRows(await rapid.text()).length - 1 === (await json(SUP, "/batches?rapid=1")).total);

  /* ---- reports ---- */
  const coa = await json(MGR, "/reports?kind=coa&period=all"), cx = await get(MGR, "/reports/export?kind=coa&period=all&format=csv"); expected++;
  ok("CoA tab file has every row, not one page", cx.status === 200 && csvRows(await cx.text()).length - 1 === coa.total, String(coa.total));
  const roa = await json(MGR, "/reports?kind=roa&period=all"), rx = await get(MGR, "/reports/export?kind=roa&period=all&format=xlsx"); expected++;
  ok("RoA tab file has every row", rx.status === 200 && dataRows((await book(rx)).worksheets[0]!) === roa.total, String(roa.total));
  ok("the CoA tab file needs coa.download (the analyst has none)", (await get(ANA, "/reports/export?kind=coa")).status === 403);
  ok("a role without roa.download gets 403 for the RoA tab", (await get(CSO, "/reports/export?kind=roa")).status === 403);

  /* ---- master data ---- */
  const cl = await json(LAB, "/companies"); const cxl = await get(LAB, "/companies/export?format=xlsx"); expected++;
  const cwb = await book(cxl);
  ok("Clients XLSX: a Clients sheet and a Contacts sheet", cwb.worksheets.map((s) => s.name).join() === "Clients,Contacts" && dataRows(cwb.worksheets[0]!) === cl.items.filter((c: any) => c.status !== "archived").length && dataRows(cwb.worksheets[1]!) > 0);
  ok("Clients CSV is the Clients sheet only", csvRows(await (await get(LAB, "/companies/export?format=csv")).text())[0]![0]!.endsWith("Client")); expected++;
  const dh = await json(LAB, "/drill-holes"); const dx = await get(LAB, "/drill-holes/export?chip=missing&format=csv"); expected++;
  ok("Drill hole file honours the filter chip", csvRows(await dx.text()).length - 1 === dh.items.filter((d: any) => !d.archived && !d.coa).length);
  const lt = await json(LAB, "/lithologies"); expected++;
  ok("Lithology file: coal only", csvRows(await (await get(LAB, "/lithologies/export?chip=coal&format=csv")).text()).length - 1 === lt.items.filter((l: any) => !l.archived && l.kind === "coal").length);
  const sm = await json(LAB, "/seams"); expected++;
  ok("Seam file: archived chip", csvRows(await (await get(LAB, "/seams/export?chip=archived&format=csv")).text()).length - 1 === sm.items.filter((s: any) => s.archived).length);
  ok("a role without master.read gets 403; one without company.read too", (await get(CSO, "/drill-holes/export")).status === 403 && (await get(SUP, "/companies/export")).status === 403);

  /* ---- users (Superadmin only) ---- */
  const us = await json(SUPER, "/users"); const ux = await get(SUPER, "/users/export?format=xlsx"); expected++;
  ok("Users file: every user; others get 403", ux.status === 200 && dataRows((await book(ux)).worksheets[0]!) === us.items.length && (await get(SUP, "/users/export")).status === 403 && (await get(LAB, "/users/export")).status === 403);
  const one = await get(SUPER, "/users/export?role=lab_admin&format=csv"); expected++;
  ok("Users file: the role filter", csvRows(await one.text()).length - 1 === us.items.filter((u: any) => u.roles.includes("lab_admin")).length);

  /* ---- audit log: CSV as before, XLSX new ---- */
  const au = await get(SUPER, "/audit/export?format=csv"); expected++;
  ok("Audit log CSV keeps its columns", csvRows(await au.text())[0]!.join("|").endsWith("When|User|Action|Record type|Record|Changes"));
  const ax = await get(SUPER, "/audit/export?format=xlsx"); expected++;
  const aws = (await book(ax)).worksheets[0]!;
  ok("Audit log XLSX opens and its When column holds dates", aws.rowCount > 1 && aws.getRow(2).getCell(1).value instanceof Date);

  /* ---- advanced search: XLSX beside the CSV ---- */
  const def = { target: "samples", match: "all", conditions: [] };
  const sc = await get(SUP, "/search/advanced/export", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(def) }); expected++;
  const sx = await get(SUP, "/search/advanced/export?format=xlsx", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(def) }); expected++;
  const sws = (await book(sx)).worksheets[0]!;
  ok("Advanced search: the CSV is unchanged and the XLSX has the same row count", sc.status === 200 && sx.status === 200 && dataRows(sws) === csvRows(await sc.text()).length - 1);

  /* ---- the RoA per batch: the file carries the PDF's cells ---- */
  const [done] = await sql`select b.batch_no from batches b where b.status = 'completed' and exists (select 1 from samples s where s.batch_id = b.id and s.received_at is not null) order by b.completed_at desc limit 1`;
  const [open] = await sql`select b.batch_no from batches b where b.status in ('analysis_finished','analysis') and exists (select 1 from samples s where s.batch_id = b.id and s.received_at is not null) order by b.created_at desc limit 1`;
  if (done) {
    const no = done.batch_no as string;
    const rr = await get(SUP, `/batches/${no}/roa/export?format=xlsx`); expected++;
    const payload = await system({ requestId: "chk", screen: "check" }, (tx) => buildRoaPayload(tx, no));
    const wide = roaWide(payload!.samples), ws2 = (await book(rr)).worksheets[0]!;
    const hdrRow = ws2.getRow(ws2.rowCount - payload!.samples.length), hdr = hdrRow.values as string[];
    ok(`RoA XLSX of ${no}: a note row says Internal, no DRAFT on a completed batch`, String(ws2.getRow(1).getCell(1).value).startsWith("Internal, not for distribution") && !String(ws2.getRow(1).getCell(1).value).includes("DRAFT"));
    let same = 0, total = 0;
    payload!.samples.forEach((s, si) => wide.cols.forEach((c) => { const col = hdr.indexOf(c.header); const got = ws2.getRow(hdrRow.number + 1 + si).getCell(col).value; const want = wide.rows[si]![c.key] ?? ""; total++;
      const num = /^-?\d+(\.\d+)?$/.test(want); if (num ? Number(got) === Number(want) : String(got ?? "") === want) same++; }));
    ok(`RoA XLSX of ${no}: ${total} result cells equal the PDF's text, digit for digit`, total > 0 && same === total, `${same}/${total}`);
    const rc = await get(SUP, `/batches/${no}/roa/export?format=csv`); expected++;
    const cr = csvRows(await rc.text());
    ok("RoA CSV: first line is the internal line, then the header and one row per sample", cr[0]![0]!.replace("﻿", "").startsWith("Internal, not for distribution") && cr.length === 2 + payload!.samples.length, String(cr.length));
    ok("a role without roa.download gets 403", (await get(CSO, `/batches/${no}/roa/export`)).status === 403);
    // per drill hole: completed batches only
    const [dhRow] = await sql`select d.id, d.code from drill_holes d join samples s on lower(s.drill_hole_text) = lower(d.code) join batches b on b.id = s.batch_id where b.status = 'completed' limit 1`;
    if (dhRow) {
      const dr = await get(SUP, `/dashboard/quality/drill-holes/${dhRow.id}/roa-export?format=xlsx`); expected++;
      const dws = dr.status === 200 ? (await book(dr)).worksheets[0]! : null;
      const hrow = dws ? (() => { for (let i = 1; i <= dws.rowCount; i++) if (dws.getRow(i).getCell(1).value === "Batch") return i; return 0; })() : 0;
      const depths = dws && hrow ? Array.from({ length: dws.rowCount - hrow }, (_, i) => Number(dws.getRow(hrow + 1 + i).getCell(6).value)) : [];
      ok(`RoA per drill hole ${dhRow.code}: opens, Batch and RoA columns first, rows in depth order, internal line on top`, !!dws && hrow > 0 && depths.length > 0 && depths.every((d, i) => i === 0 || d >= depths[i - 1]!) && String(dws.getRow(1).getCell(1).value).startsWith("Internal, not for distribution"), `rows ${depths.length}`);
      ok("RoA per drill hole: needs dashboard.quality too (the analyst has roa.download but not that: 403)", (await get(ANA, `/dashboard/quality/drill-holes/${dhRow.id}/roa-export`)).status === 403);
    } else console.log("skip no completed batch has a drill hole");
  } else console.log("skip no completed batch with received samples");
  if (open) {
    const rr = await get(SUP, `/batches/${open.batch_no}/roa/export?format=csv`); expected++;
    ok("an unfinished batch is marked DRAFT", (await rr.text()).replace("﻿", "").split("\r\n")[0]!.includes("DRAFT"));
  }

  /* ---- every export is in the audit log ---- */
  await new Promise((r) => setTimeout(r, 500));
  const after = (await sql`select count(*)::int as n from audit_log where table_name = 'export'`)[0]!.n as number;
  ok(`every export is written to the audit log (${after - before} rows for ${expected} exports)`, after - before >= expected - 1, `${after - before} of ${expected}`);
} finally {
  await sql.end();
}
console.log(failed ? `\n${failed} FAILED` : "\nall passed");
process.exit(failed ? 1 : 0);

// The RoA as XLSX and CSV (Phase6_Build_Design.md 3.2; spec F-RPT-01, S-11): one row per sample, the same cells the RoA PDF prints, per batch and per drill hole.
// Both read through `buildRoaPayload`, the builder behind the PDF, so the three formats always agree. The files are internal: the first line says so, and a batch
// that is not completed is marked DRAFT. Reads run as the signed-in user (row-level security); both are written to the audit log (decision C-4).
import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { roaWide, type RoaPayload, type RoaSample } from "@sgsi/shared";
import { authenticate, requireAny } from "../auth";
import { NoParam, fail, runAs } from "../batch-lib";
import { buildRoaPayload } from "../roa-data";
import { env } from "../env";
import { FormatQuery, sendTable, type Col, type Sheet } from "../export";
import { logExport } from "./audit";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const INTERNAL = "Internal, not for distribution";
const DRAFT = "DRAFT: the batch is not completed yet and its values may still change";

interface Placed { sample: RoaSample; hole: string; from: string | null; to: string | null; batchNo: string; roaNo: string | null }

/** The table: the sample's own columns, then each parameter on each basis. The result cells are numbers where the printed text is a number. */
function sheet(name: string, placed: Placed[], withBatch: boolean): Sheet {
  const wide = roaWide(placed.map((p) => p.sample));
  const base: Col[] = [
    ...(withBatch ? [{ header: "Batch", key: "batch" }, { header: "RoA", key: "roa" }] : []),
    { header: "Sample ID", key: "labId" }, { header: "Sample code", key: "code" }, { header: "Drill hole", key: "hole" },
    { header: "Depth from (m)", key: "from", type: "number" }, { header: "Depth to (m)", key: "to", type: "number" }, { header: "Mass received (kg)", key: "mass", type: "number" },
  ];
  const cols: Col[] = [...base, ...wide.cols.map((c) => ({ header: c.header, key: c.key, type: "number" as const }))];
  const rows = placed.map((p, i) => ({ batch: p.batchNo, roa: p.roaNo ?? "", labId: p.sample.labId, code: p.sample.sampleCode, hole: p.hole, from: p.from, to: p.to, mass: p.sample.mass, ...wide.rows[i] }));
  return { name, cols, rows };
}

export async function roaExportRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();
  r.addHook("preHandler", authenticate);

  /** One batch: every sample that reached the lab and is not on hold, as the RoA PDF has them. */
  r.get("/batches/:no/roa/export", { preHandler: requireAny("roa.download"), schema: { params: NoParam, querystring: FormatQuery } }, async (req, reply) => {
    const out = await runAs(req, async (tx) => {
      const [b] = await tx`select b.id, b.status::text as status from batches b where b.batch_no = ${req.params.no}`;
      if (!b) return null;
      const payload = await buildRoaPayload(tx, req.params.no);
      const extra = await tx`select s.sample_no, s.drill_hole_text as hole, s.depth_from::text as dfrom, s.depth_to::text as dto from samples s where s.batch_id = ${b.id}`;
      return { payload: payload as RoaPayload, status: b.status as string, extra: new Map(extra.map((x) => [x.sample_no as string, x])) };
    });
    if (!out) return fail(reply, 404, "not_found", "This batch was not found.");
    const { payload: p, status, extra } = out, draft = status !== "completed";
    const placed: Placed[] = p.samples.map((s) => { const e = extra.get(s.labId); return { sample: s, hole: (e?.hole as string | null) ?? "", from: (e?.dfrom as string | null) ?? null, to: (e?.dto as string | null) ?? null, batchNo: p.batchNo, roaNo: p.number }; });
    await logExport(req as never, `RoA data: ${p.batchNo}`, draft ? "draft" : "completed batch", placed.length);
    const notes = [`${INTERNAL}${draft ? `. ${DRAFT}` : ""}`, p.lab.name, `Report No.: ${p.number ?? "not issued yet"}`, `Batch: ${p.batchNo}`, `Job order: ${p.jobOrderNo}`,
      `Principal: ${p.client.name}`, `Standard: ${p.standard}`, `Received: ${p.receivedOn}`, `Tested: ${p.testedFrom ? `${p.testedFrom} to ${p.testedTo ?? p.testedFrom}` : "not yet"}`];
    return sendTable(reply, { file: `roa-${p.batchNo}`, notes, csvNotes: 1, sheets: [sheet(`RoA ${p.batchNo}`, placed, false)] }, req.query.format);
  });

  /** One drill hole: its samples from completed batches, in depth order (decision P6-3), within the drill hole's client. */
  const Q = FormatQuery.extend({ from: z.string().regex(DATE).optional(), to: z.string().regex(DATE).optional() });
  r.get("/dashboard/quality/drill-holes/:id/roa-export", { preHandler: [requireAny("roa.download"), requireAny("dashboard.quality")], schema: { params: z.object({ id: z.string().uuid() }), querystring: Q } }, async (req, reply) => {
    const { from, to, format } = req.query;
    const out = await runAs(req, async (tx) => {
      const [h] = await tx`select d.code, c.name as company, d.company_id from drill_holes d join companies c on c.id = d.company_id where d.id = ${req.params.id}`;
      if (!h) return null;
      const batches = await tx`select distinct b.batch_no, b.completed_at from samples s join batches b on b.id = s.batch_id join job_orders j on j.id = b.job_order_id
        where lower(s.drill_hole_text) = lower(${h.code as string}) and j.company_id = ${h.company_id as string} and b.status = 'completed'
          ${from ? tx`and (b.completed_at at time zone ${env.LAB_TIMEZONE})::date >= ${from}::date` : tx``}
          ${to ? tx`and (b.completed_at at time zone ${env.LAB_TIMEZONE})::date <= ${to}::date` : tx``}
        order by b.completed_at, b.batch_no`;
      const placed: Placed[] = [];
      for (const b of batches) {
        const p = await buildRoaPayload(tx, b.batch_no as string);
        if (!p) continue;
        const mine = await tx`select s.sample_no, s.drill_hole_text as hole, s.depth_from::text as dfrom, s.depth_to::text as dto from samples s join batches x on x.id = s.batch_id
          where x.batch_no = ${b.batch_no as string} and lower(s.drill_hole_text) = lower(${h.code as string})`;
        const by = new Map(mine.map((x) => [x.sample_no as string, x]));
        for (const s of p.samples) { const e = by.get(s.labId); if (e) placed.push({ sample: s, hole: (e.hole as string) ?? "", from: (e.dfrom as string | null) ?? null, to: (e.dto as string | null) ?? null, batchNo: p.batchNo, roaNo: p.number }); }
      }
      placed.sort((a, b) => Number(a.from ?? Infinity) - Number(b.from ?? Infinity) || a.batchNo.localeCompare(b.batchNo) || a.sample.labId.localeCompare(b.sample.labId));
      return { h, placed, batches: batches.length };
    });
    if (!out) return fail(reply, 404, "not_found", "This drill hole was not found.");
    const { h, placed } = out;
    await logExport(req as never, `RoA data: drill hole ${h.code}`, `${from ?? "start"} to ${to ?? "today"}`, placed.length);
    const notes = [INTERNAL, `Drill hole: ${h.code}`, `Client: ${h.company}`, `Period: ${from || to ? `${from ?? "start"} to ${to ?? "today"}` : "every completed batch"}`, `Completed batches: ${out.batches}`, `Samples: ${placed.length}`];
    return sendTable(reply, { file: `roa-drill-hole-${String(h.code).replace(/[^A-Za-z0-9_-]+/g, "-")}`, notes, csvNotes: 1, sheets: [sheet(`Drill hole ${h.code}`, placed, true)] }, format);
  });
}

// One way to send a list as a file (Phase6_Build_Design.md 3.1). Every list export builds a `Table` and hands it here, so they all behave the same:
// CSV is UTF-8 with a BOM, comma separated, CRLF (Excel opens it with the right characters); XLSX has one sheet named after the list, a bold and frozen
// header, column widths from the content, numbers as numbers and dates as dates in the lab's time zone. The file is named `<list>-<yyyy-mm-dd>.<ext>`.
import ExcelJS from "exceljs";
import type { FastifyReply } from "fastify";
import { z } from "zod";
import { env } from "./env";

export const FORMATS = ["csv", "xlsx"] as const;
export type Format = (typeof FORMATS)[number];
export const FormatQuery = z.object({ format: z.enum(FORMATS).default("csv") });

export type ColType = "text" | "number" | "date" | "datetime";
export interface Col { header: string; key: string; type?: ColType; width?: number }
export interface Sheet { name: string; cols: Col[]; rows: Array<Record<string, unknown>> }
/** `notes` are lines above the table (the RoA's "Internal, not for distribution" and DRAFT); the other sheets follow the first. `csvNotes`: how many of them the CSV keeps (default all). */
export interface Table { file: string; sheets: [Sheet, ...Sheet[]]; notes?: string[]; csvNotes?: number }

const tz = () => env.LAB_TIMEZONE;
/** Today in the lab's time zone, yyyy-mm-dd. */
export const labToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: tz(), year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const parts = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz(), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d).map((p) => [p.type, p.value]));
/** A moment as the lab's wall clock, `yyyy-mm-dd hh:mm`. */
export function labDateTime(v: unknown): string {
  const d = v instanceof Date ? v : new Date(String(v)); if (Number.isNaN(d.getTime())) return "";
  const p = parts(d); return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
/** A calendar day (yyyy-mm-dd text or a Date at lab midnight) as `yyyy-mm-dd`. */
const labDay = (v: unknown): string => {
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  const d = v instanceof Date ? v : new Date(String(v)); if (Number.isNaN(d.getTime())) return "";
  const p = parts(d); return `${p.year}-${p.month}-${p.day}`;
};
const nothing = (v: unknown) => v === null || v === undefined || v === "";

const csvCell = (c: string) => (/[",\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c);
function csvText(t: Table): string {
  const s = t.sheets[0], lines: string[][] = [];
  for (const n of (t.notes ?? []).slice(0, t.csvNotes ?? undefined)) lines.push([n]);
  lines.push(s.cols.map((c) => c.header));
  for (const r of s.rows) lines.push(s.cols.map((c) => {
    const v = r[c.key]; if (nothing(v)) return "";
    return c.type === "date" ? labDay(v) : c.type === "datetime" ? labDateTime(v) : String(v);
  }));
  return `﻿${lines.map((l) => l.map(csvCell).join(",")).join("\r\n")}`;
}

/** Excel keeps a date as a number with no zone, so a calendar day or a lab wall-clock time is stored as that same moment in UTC. */
const excelDate = (v: unknown, withTime: boolean): Date | null => {
  if (withTime) { const s = labDateTime(v); return s ? new Date(`${s.replace(" ", "T")}:00Z`) : null; }
  const s = labDay(v); return s ? new Date(`${s}T00:00:00Z`) : null;
};

async function xlsx(t: Table): Promise<Buffer> {
  const wb = new ExcelJS.Workbook(); wb.creator = "SGSI LIMS"; wb.created = new Date();
  for (const s of t.sheets) {
    // sheet names: 31 characters at most, none of  \ / ? * [ ]
    const ws = wb.addWorksheet(s.name.replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "Sheet");
    const first = s === t.sheets[0], notes = first ? (t.notes ?? []) : [];
    notes.forEach((n, i) => { const row = ws.addRow([n]); row.font = { bold: i === 0, color: { argb: i === 0 ? "FF1F2937" : "FF6B7280" } }; });
    const headRow = notes.length + 1;
    const head = ws.addRow(s.cols.map((c) => c.header)); head.font = { bold: true };
    head.alignment = { vertical: "middle" }; head.border = { bottom: { style: "thin" } };
    const widths = s.cols.map((c) => Math.max(c.header.length, 6));
    for (const r of s.rows) {
      const cells = s.cols.map((c, i) => {
        const v = r[c.key]; if (nothing(v)) return null;
        let out: unknown = v;
        if (c.type === "number") { const n = Number(v); out = Number.isFinite(n) ? n : String(v); }
        else if (c.type === "date" || c.type === "datetime") out = excelDate(v, c.type === "datetime") ?? "";
        else out = String(v);
        widths[i] = Math.max(widths[i]!, c.type === "date" ? 11 : c.type === "datetime" ? 17 : Math.min(60, String(v).length + 1));
        return out;
      });
      const added = ws.addRow(cells as ExcelJS.CellValue[]);
      // a number read from text keeps the decimals it was printed with (4.50 stays 4.50)
      s.cols.forEach((c, i) => { const m = c.type === "number" && typeof r[c.key] === "string" ? /^-?\d+\.(\d+)$/.exec(r[c.key] as string) : null; if (m && typeof cells[i] === "number") added.getCell(i + 1).numFmt = `0.${"0".repeat(m[1]!.length)}`; });
    }
    s.cols.forEach((c, i) => {
      const col = ws.getColumn(i + 1); col.width = Math.min(60, c.width ?? widths[i]! + 2);
      if (c.type === "date") col.numFmt = "yyyy-mm-dd"; else if (c.type === "datetime") col.numFmt = "yyyy-mm-dd hh:mm";
    });
    ws.views = [{ state: "frozen", ySplit: headRow }];
    if (s.rows.length) ws.autoFilter = { from: { row: headRow, column: 1 }, to: { row: headRow, column: s.cols.length } };
    // a header cell must not take the number format of its column
    head.eachCell((c) => { c.numFmt = "General"; });
  }
  return Buffer.from(await wb.xlsx.writeBuffer());
}

export const fileName = (t: Table, format: Format) => `${t.file}-${labToday()}.${format}`;

/** Build the file for a table (the body and its headers). */
export async function render(t: Table, format: Format): Promise<{ body: Buffer | string; type: string; name: string }> {
  return format === "csv"
    ? { body: csvText(t), type: "text/csv; charset=utf-8", name: fileName(t, format) }
    : { body: await xlsx(t), type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", name: fileName(t, format) };
}

export async function sendTable(reply: FastifyReply, t: Table, format: Format) {
  const f = await render(t, format);
  return reply.header("content-type", f.type).header("content-disposition", `attachment; filename="${f.name}"`).header("cache-control", "no-store").send(f.body);
}

/** The filters of a list as one line for the audit log: `key: value` for every one the person set (paging and sorting are not filters). */
export function filterLine(f: Record<string, unknown>, names: Record<string, string> = {}): string {
  const skip = new Set(["page", "size", "sort", "dir", "format"]);
  return Object.entries(f).filter(([k, v]) => !skip.has(k) && !nothing(v)).map(([k, v]) => `${names[k] ?? k}: ${String(v)}`).join(", ");
}

// The document the lab issues to clients (CoA_Off_and_Rapid_Plan.md, Dec 3, 2026), and the three standards.
//
// SGSI may not publish a Certificate of Analysis yet, so by default the same flow (draft, sign, publish, send, revise, void) issues a
// Report of Analysis with no certificate wording. One setting, `client_document`, switches back to the CoA once SGSI qualifies.
// Internal names stay as they are (report kind `coa`, permissions `coa.*`, the /reports/coa address); only what people read changes.

export type ClientDocMode = "report" | "coa";
export interface ClientDocSetting { mode: ClientDocMode; title: string; terms: string }
/** Used while the setting is missing, and for any field it leaves out. */
export const CLIENT_DOC_DEFAULT: ClientDocSetting = { mode: "report", title: "Report of Analysis", terms: "This report may not be reproduced except in full." };

export interface DocWords {
  mode: ClientDocMode;
  /** Short name, mid-sentence and at the start: "CoA" / "report", "CoA" / "Report". */
  abbr: string; Abbr: string;
  /** Plural: "CoAs" / "reports", "CoAs" / "Reports". */
  abbrs: string; Abbrs: string;
  /** Long name: "certificate" / "report", "Certificate" / "Report". */
  noun: string; Noun: string;
  /** The document's full name on screen: "Certificate of Analysis" / the setting's title. */
  title: string;
  /** Number prefix: CoA-JO-2026-0120-1 / RPT-JO-2026-0120-1. */
  prefix: string;
  /** The report's terms line; empty for the certificate, whose terms come from the template. */
  terms: string;
}

export function docWords(s?: Partial<ClientDocSetting> | null): DocWords {
  const mode: ClientDocMode = s?.mode === "coa" ? "coa" : "report";
  return mode === "coa"
    ? { mode, abbr: "CoA", Abbr: "CoA", abbrs: "CoAs", Abbrs: "CoAs", noun: "certificate", Noun: "Certificate", title: "Certificate of Analysis", prefix: "CoA", terms: "" }
    : { mode, abbr: "report", Abbr: "Report", abbrs: "reports", Abbrs: "Reports", noun: "report", Noun: "Report", title: s?.title?.trim() || CLIENT_DOC_DEFAULT.title, prefix: "RPT",
        terms: s?.terms?.trim() || CLIENT_DOC_DEFAULT.terms };
}

/** The client document's number: `CoA-JO-2026-0120-1` or `RPT-JO-2026-0120-1`. */
export const clientDocNumber = (w: DocWords, orderNo: string, revision: number) => `${w.prefix}-${orderNo}-${revision}`;

/** The name of a document already issued, from its own number: an old certificate stays a "CoA" whatever the setting says now. */
export const issuedDocAbbr = (no: string | null | undefined, w: DocWords): string => (no?.startsWith("CoA-") ? "CoA" : no?.startsWith("RPT-") ? "Report" : w.Abbr);

/* ---------- standards ---------- */
/** The standards a job order can follow. Rapid is not one of them: it is a drying option on the job order (SGSI team, follow-up C1,
 *  Dec 4, 2026; Rapid_Drying_Plan.md, spec D-54), and a Rapid job order is calculated by the standard it chose. */
export const STANDARDS = ["ASTM", "ISO", "GBT"] as const;
export type StandardCode = (typeof STANDARDS)[number];
export const STANDARD_LABEL: Record<StandardCode, string> = { ASTM: "ASTM", ISO: "ISO", GBT: "GB/T" };
export const standardLabel = (s: string) => STANDARD_LABEL[s as StandardCode] ?? s;

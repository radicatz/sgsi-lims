// The client document's names and number (CoA_Off_and_Rapid_Plan.md, Dec 3, 2026), and the three standards (Rapid_Drying_Plan.md, Dec 4).
import { describe, expect, it } from "vitest";
import { CLIENT_DOC_DEFAULT, STANDARDS, clientDocNumber, docWords, issuedDocAbbr, standardLabel } from "./clientDoc";
import { methodLabel } from "./certificate";
import { netCalorific } from "./calc";
import { canRapid, withRapid, withoutPrep } from "./rapid";

describe("the client document", () => {
  it("is a Report of Analysis when the setting is missing, with no certificate wording", () => {
    const w = docWords(null);
    expect(w).toMatchObject({ mode: "report", abbr: "report", Abbr: "Report", Abbrs: "Reports", noun: "report", title: "Report of Analysis", prefix: "RPT" });
    expect(w.terms).toBe(CLIENT_DOC_DEFAULT.terms);
    expect(JSON.stringify(w)).not.toMatch(/certif/i);
  });
  it("takes the lab's own title for the report", () => {
    expect(docWords({ mode: "report", title: "Laporan Hasil Uji" }).title).toBe("Laporan Hasil Uji");
    expect(docWords({ mode: "report", title: "  " }).title).toBe("Report of Analysis");
  });
  it("goes back to the certificate in one setting", () => {
    expect(docWords({ mode: "coa", title: "ignored" })).toMatchObject({ abbr: "CoA", Abbrs: "CoAs", noun: "certificate", title: "Certificate of Analysis", prefix: "CoA", terms: "" });
  });
  it("numbers the document by its kind", () => {
    expect(clientDocNumber(docWords(null), "JO-2026-0120", 1)).toBe("RPT-JO-2026-0120-1");
    expect(clientDocNumber(docWords({ mode: "coa" }), "JO-2026-0120", 2)).toBe("CoA-JO-2026-0120-2");
  });
  it("names an issued document by its own number, whatever the setting says now", () => {
    const report = docWords(null);
    expect(issuedDocAbbr("CoA-JO-2026-0120-1", report)).toBe("CoA");
    expect(issuedDocAbbr("RPT-JO-2026-0120-1", docWords({ mode: "coa" }))).toBe("Report");
    expect(issuedDocAbbr(null, report)).toBe("Report");
  });
});

describe("the standards", () => {
  it("are ASTM, ISO and GB/T; Rapid is not a standard (spec D-54)", () => {
    expect(STANDARDS).toEqual(["ASTM", "ISO", "GBT"]);
    expect(standardLabel("GBT")).toBe("GB/T");
    expect(standardLabel("RAPID")).toBe("RAPID");   // an unknown code prints as it is
  });
  it("print their method citations", () => {
    expect(methodLabel("ASTM", "D3302", "2022")).toBe("ASTM D3302-22");
    expect(methodLabel("ISO", "589", "2008")).toBe("ISO 589:2008");
    expect(methodLabel("GBT", "211", "2017")).toBe("GB/T 211-2017");
  });
  it("each keep their own Net CV formula", () => {
    const args = ["5914", "29.60", "12.32", "4.50"] as const;
    const [astm, iso, gbt] = [netCalorific(...args, "ASTM"), netCalorific(...args, "ISO"), netCalorific(...args, "GBT")];
    expect(astm).not.toBe(iso);
    // GB/T 213 differs from ISO 1928 only by 0.05 × TM J/g, under 1 kcal/kg here
    expect(Math.abs(Number(gbt) - Number(iso))).toBeLessThanOrEqual(1);
  });
});

describe("Rapid drying (Rapid_Drying_Plan.md RD-2)", () => {
  const PREP = "p-prep";
  it("needs Sample preparation", () => {
    expect(canRapid(["p-tm", PREP], PREP)).toBe(true);
    expect(canRapid(["p-tm"], PREP)).toBe(false);
  });
  it("selects Sample preparation when turned on", () => {
    expect(withRapid(["p-tm"], PREP)).toEqual(["p-tm", PREP]);
    expect(withRapid([PREP, "p-tm"], PREP)).toEqual([PREP, "p-tm"]);
    expect(withRapid(["p-tm"], undefined)).toEqual(["p-tm"]);
  });
  it("turns off when Sample preparation goes", () => {
    expect(withoutPrep(["p-tm"], PREP, true)).toBe(false);
    expect(withoutPrep(["p-tm", PREP], PREP, true)).toBe(true);
    expect(withoutPrep(["p-tm", PREP], PREP, false)).toBe(false);
  });
});

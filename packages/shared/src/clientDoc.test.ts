// The client document's names and number, and the Rapid standard (CoA_Off_and_Rapid_Plan.md, Dec 3, 2026).
import { describe, expect, it } from "vitest";
import { CLIENT_DOC_DEFAULT, STANDARDS, clientDocNumber, docWords, issuedDocAbbr, standardLabel } from "./clientDoc";
import { methodLabel } from "./certificate";
import { netCalorific } from "./calc";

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

describe("the Rapid standard", () => {
  it("is the fourth standard, labelled Rapid", () => {
    expect(STANDARDS).toEqual(["ASTM", "ISO", "GBT", "RAPID"]);
    expect(standardLabel("RAPID")).toBe("Rapid");
    expect(standardLabel("GBT")).toBe("GB/T");
  });
  it("prints the lab's method citation marked as rapid", () => {
    expect(methodLabel("RAPID", "ASTM D3302", "2022")).toBe("ASTM D3302-22 (rapid)");
    expect(methodLabel("RAPID", "ASTM D7582", "2024")).toBe("ASTM D7582-24 (rapid)");
  });
  it("works out Net CV with the ASTM formula until the lab names another (decision P-2)", () => {
    const args = ["5914", "29.60", "12.32", "4.50"] as const;
    expect(netCalorific(...args, "RAPID")).toBe(netCalorific(...args, "ASTM"));
    expect(netCalorific(...args, "RAPID")).not.toBe(netCalorific(...args, "ISO"));
  });
});

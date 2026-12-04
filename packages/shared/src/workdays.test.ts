// Working days, Monday to Friday, no holidays (owner, Dec 4, 2026; SGSI answer C7).
import { describe, expect, it } from "vitest";
import { addWorkingDays, isWeekend, workingDaysBetween } from "./workdays";

describe("working days", () => {
  it("knows the weekend", () => {
    expect(isWeekend("2026-12-05")).toBe(true);    // Saturday
    expect(isWeekend("2026-12-06")).toBe(true);    // Sunday
    expect(isWeekend("2026-12-04")).toBe(false);   // Friday
  });
  it("adds working days, skipping the weekend: Basic 3 and Full analysis 7", () => {
    expect(addWorkingDays("2026-12-01", 3)).toBe("2026-12-04");   // Tuesday + 3 = Friday
    expect(addWorkingDays("2026-12-04", 3)).toBe("2026-12-09");   // Friday + 3 = Wednesday
    expect(addWorkingDays("2026-12-04", 7)).toBe("2026-12-15");   // Friday + 7 = Tuesday after next
    expect(addWorkingDays("2026-12-05", 1)).toBe("2026-12-07");   // from a Saturday, Monday is the first
    expect(addWorkingDays("2026-12-04", 0)).toBe("2026-12-04");
  });
  it("counts working days between two dates", () => {
    expect(workingDaysBetween("2026-12-04", "2026-12-04")).toBe(0);
    expect(workingDaysBetween("2026-12-04", "2026-12-07")).toBe(1);   // Friday to Monday
    expect(workingDaysBetween("2026-12-01", "2026-12-15")).toBe(10);
    expect(workingDaysBetween("2026-12-15", "2026-12-01")).toBe(0);
  });
  it("adding then counting gives the same number back", () => {
    for (const from of ["2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]) for (const n of [1, 3, 7, 12]) expect(workingDaysBetween(from, addWorkingDays(from, n))).toBe(n);
  });
});

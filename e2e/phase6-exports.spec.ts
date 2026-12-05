// Phase 6 slice A (Phase6_Build_Design.md 3.1, 3.2) at 1440, 834 and 390: the Export menu in the page head of the lists (CSV and XLSX), the file's name, the filters the
// list has when you export, and the RoA data menu on a completed batch. The file contents are checked in full by apps/api/scripts/check-exports.ts.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const PW = process.env.DEMO_PASSWORD!;
const CRLF = "\r\n";
async function signIn(page: Page, email: string) {
  await page.goto("/login");
  await page.locator("#si-email").fill(email);
  await page.locator("#si-pw").fill(PW);
  await page.locator("#si-submit").click();
  await expect(page.locator(".frame")).toBeVisible();
}
/** Open an Export menu, choose a format and return the downloaded file's name and bytes. */
async function exportAs(page: Page, button: string, format: "CSV" | "XLSX") {
  await page.locator(button).click();
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem", { name: "CSV" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "XLSX" })).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent("download"), menu.getByRole("menuitem", { name: format }).click()]);
  return { name: dl.suggestedFilename(), bytes: readFileSync((await dl.path())!) };
}

test("Job orders: Export gives CSV and XLSX named after the list, with the filters the list has", async ({ page }) => {
  await signIn(page, "hendra@sgsi.co.id");
  await page.goto("/orders");
  await expect(page.locator("#orders-export")).toBeVisible();

  const x = await exportAs(page, "#orders-export", "XLSX");
  expect(x.name).toMatch(/^job-orders-\d{4}-\d{2}-\d{2}\.xlsx$/);
  expect(x.bytes.subarray(0, 2).toString("latin1")).toBe("PK");                       // an XLSX is a zip

  // a search narrows the file to what the list shows (the phone keeps its search in the Filters sheet, so it only checks the plain export)
  const search = page.locator("input#jo-q, #jo-q input").first();
  if (await search.isVisible()) {
    await search.fill("JO-2026-0137");
    await expect(page.getByText("JO-2026-0143")).toHaveCount(0);      // another order drops out of the list
  }
  const c = await exportAs(page, "#orders-export", "CSV");
  expect(c.name).toMatch(/^job-orders-\d{4}-\d{2}-\d{2}\.csv$/);
  const text = c.bytes.toString("utf8");
  expect(text.charCodeAt(0)).toBe(0xfeff);
  expect(text.split(CRLF)[0]).toContain("Job order,Status,Client");
  if (await search.isVisible()) {
    expect(text.split(CRLF).filter(Boolean)).toHaveLength(2);                          // the header and the one order the search shows
    expect(text).toContain("JO-2026-0137");
  }
});

test("Other lists: Batches, Reports, Clients, Drill hole and the Audit log each have an Export menu", async ({ page }) => {
  await signIn(page, "bambang@sgsi.co.id");                                           // the Manager reads all of them
  for (const [path, button, file] of [["/batches", "#batches-export", /^batches-/], ["/reports", "#reports-export", /^reports-/], ["/clients", "#cl-export", /^clients-/],
    ["/master/drill-holes", "#dh-export", /^drill-holes-/], ["/audit", "#au-export", /^audit-log-/]] as const) {
    await page.goto(path);
    await expect(page.locator(button), path).toBeVisible();
    const f = await exportAs(page, button, "CSV");
    expect(f.name, path).toMatch(file);
    expect(f.bytes.length, path).toBeGreaterThan(10);
  }
});

test("Users: Export is there for the Superadmin", async ({ page }) => {
  await signIn(page, "wahyu@sgsi.co.id");
  await page.goto("/users");
  const f = await exportAs(page, "#us-export", "XLSX");
  expect(f.name).toMatch(/^users-\d{4}-\d{2}-\d{2}\.xlsx$/);
});

test("RoA data: a completed batch offers XLSX and CSV on its RoA card", async ({ page }) => {
  await signIn(page, "hendra@sgsi.co.id");
  const no = await page.evaluate(async () => {
    const token = (JSON.parse(localStorage.getItem("sgsi.session") ?? "null") as { accessToken: string }).accessToken;
    const r = await fetch("/api/batches?status=completed&size=1", { headers: { authorization: `Bearer ${token}` } });
    return ((await r.json()) as { items: Array<{ batchNo: string }> }).items[0]?.batchNo;
  });
  expect(no).toBeTruthy();
  await page.goto(`/batches/${no}`);
  await expect(page.locator("#roa-data")).toBeVisible();
  const f = await exportAs(page, "#roa-data", "CSV");
  expect(f.name).toMatch(/^roa-B-\d{4}-\d{4}-\d{4}-\d{2}-\d{2}\.csv$/);
  expect(f.bytes.toString("utf8").replace(/^﻿/, "").split(CRLF)[0]).toContain("Internal, not for distribution");
});

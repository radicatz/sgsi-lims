// The SGSI team's Dec 4, 2026 answers on the job order form (Rapid_Drying_Plan.md section 9) at 1440, 834 and 390: the due date is the
// default service's turnaround in working days (Monday to Friday, answer C7); Forms of sulfur and Metal in ash are checklists like Ash
// analysis (answer C2), and Metal in ash needs ASTM. Needs `pnpm seed:orders` and migration 20261204000300.
import { expect, test, type Page } from "@playwright/test";
import { addWorkingDays } from "../packages/shared/src/workdays";

const PW = process.env.DEMO_PASSWORD!;
async function signIn(page: Page, email: string) {
  await page.goto("/login");
  await page.locator("#si-email").fill(email);
  await page.locator("#si-pw").fill(PW);
  await page.locator("#si-submit").click();
  await expect(page.locator(".frame")).toBeVisible();
}
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date());
const dlg = (page: Page) => page.getByRole("dialog").last();

test("the due date counts working days; Forms of sulfur and Metal in ash open their checklists", async ({ page }) => {
  await signIn(page, "rina@sgsi.co.id");
  await page.goto("/orders");
  await page.locator("#new-order").click();
  await page.locator("#jo-company").selectOption({ label: "PT Bara Nusantara Mandiri" });
  // the default quick select is Basic (TM + Prox + TS + CV): 3 working days
  await expect(page.locator("#jo-due")).toHaveValue(addWorkingDays(today(), 3));
  await expect(page.getByText("Suggested from the service's turnaround, in working days (Monday to Friday).")).toBeVisible();

  const params = page.locator("#jo-params");
  // each opens empty; Presets ticks every item, as all are presets
  await params.getByRole("button", { name: /^Forms of sulfur/ }).click();
  for (const item of ["Pyritic S", "Sulfate S", "Organic S"]) await expect(dlg(page).getByText(item, { exact: true })).toBeVisible();
  await dlg(page).getByRole("button", { name: "Presets" }).click();
  await expect(dlg(page).getByText("3 of 3 selected")).toBeVisible();
  await page.locator("#grp-done").click();
  await expect(params.getByRole("button", { name: /^Forms of sulfur/ })).toHaveAttribute("aria-pressed", "true");

  await params.getByRole("button", { name: /^Metal in ash/ }).click();
  for (const item of ["Be", "Cr", "Cu", "Mn", "Ni", "Pb", "V", "Zn"]) await expect(dlg(page).getByText(item, { exact: true })).toBeVisible();
  await dlg(page).getByRole("button", { name: "Presets" }).click();
  await expect(dlg(page).getByText("8 of 8 selected")).toBeVisible();
  await page.locator("#grp-done").click();
  await expect(params.getByRole("button", { name: /^Metal in ash/ })).toHaveAttribute("aria-pressed", "true");

  // Metal in ash has an ASTM method only: with ISO alone it drops out and cannot be chosen; Forms of sulfur has an ISO method and stays
  await page.getByRole("button", { name: "ISO", exact: true }).click();
  await page.getByRole("button", { name: "ASTM", exact: true }).click();
  await expect(params.getByRole("button", { name: /^Metal in ash/ })).toBeDisabled();
  await expect(params.getByRole("button", { name: /^Forms of sulfur/ })).toHaveAttribute("aria-pressed", "true");
});

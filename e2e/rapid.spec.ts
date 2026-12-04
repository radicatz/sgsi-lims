// Rapid drying (Rapid_Drying_Plan.md, spec D-54) at 1440, 834 and 390. The job order form: "Rapid" as a toggle under the standards, off by
// default; choosing it selects Sample preparation, and taking Sample preparation away turns it off; the parameter search sits above Quick
// select without a label. A Rapid job order shows Rapid on its page and in the list; its batch carries the tag on the batch list (with the
// Rapid filter), on the batch page and in My work, and the Preparation tab tells the Preparation team. Test values start with ZE and are
// removed afterwards. Needs `pnpm seed:orders`.
import { execSync } from "node:child_process";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const PW = process.env.DEMO_PASSWORD!;
const API = "http://localhost:4000/api";
async function signIn(page: Page, email: string) {
  await page.goto("/login");
  await page.locator("#si-email").fill(email);
  await page.locator("#si-pw").fill(PW);
  await page.locator("#si-submit").click();
  await expect(page.locator(".frame")).toBeVisible();
}
const cleanup = () => execSync("npx tsx --env-file=../../.env scripts/cleanup-test-data.ts", { cwd: "apps/api", stdio: "pipe" });

/** A submitted Rapid job order (ISO) with two expected samples and one batch holding both, made through the API. Returns the batch number. */
async function seedRapidBatch(request: APIRequestContext, no: string): Promise<string> {
  const token = ((await (await request.post(`${API}/auth/sign-in`, { data: { email: "rina@sgsi.co.id", password: PW } })).json()) as { accessToken: string }).accessToken;
  const h = { authorization: `Bearer ${token}` };
  const cat = (await (await request.get(`${API}/orders/catalogue`, { headers: h })).json()) as { companies: Array<{ id: string; code: string; contacts: Array<{ id: string }> }>; parameters: Array<{ id: string; code: string }> };
  const co = cat.companies.find((c) => c.code === "BNM")!, pid = (c: string) => cat.parameters.find((p) => p.code === c)!.id;
  expect((await request.post(`${API}/orders`, { headers: h, data: { orderNo: no, companyId: co.id, contactId: co.contacts[0]!.id, clientReference: `ZE rapid ${no}`, standards: ["ISO"],
    rapidDrying: true, parameterIds: ["PREP", "TM", "IM", "ASH"].map(pid), expectedSamples: 2, sampleType: "Exploration cores", dueOn: "2026-12-31", priority: "Standard", submit: true } })).status()).toBe(201);
  expect((await request.put(`${API}/orders/${no}/samples`, { headers: h, data: { rows: ["ZE-R1", "ZE-R2"].map((c) => ({ clientRef: c, description: `Ply ${c}` })), removed: [] } })).status()).toBe(200);
  const f = (await (await request.get(`${API}/orders/${no}/batch-form`, { headers: h })).json()) as { nextBatchNo: string; batchDate: string; samples: Array<{ id: string }>; parameters: Array<{ id: string; inOrder: boolean }> };
  expect((await request.post(`${API}/batches`, { headers: h, data: { orderNo: no, batchNo: f.nextBatchNo, batchDate: f.batchDate, deadlineOn: null, standard: "ISO", sampleIds: f.samples.map((s) => s.id),
    parameterIds: f.parameters.filter((p) => p.inOrder).map((p) => p.id), cocNo: "", priority: "Standard", notes: "" } })).status()).toBe(201);
  return f.nextBatchNo;
}

test.describe.serial("Rapid drying", () => {
  test.beforeAll(() => { cleanup(); });
  test.afterAll(() => { cleanup(); });

  test("the form: Rapid under the standards, tied to Sample preparation; the search above Quick select; the job order shows Rapid", async ({ page }, info) => {
    const phone = info.project.name === "phone";
    await signIn(page, "rina@sgsi.co.id");
    await page.goto("/orders");
    await page.locator("#new-order").click();
    await page.locator("#jo-company").selectOption({ label: "PT Bara Nusantara Mandiri" });
    // the library toggle, off, with no help line (owner, Dec 4)
    const radio = page.locator("#jo-rapid [role=switch]");
    await expect(radio).toHaveAttribute("aria-checked", "false");
    await expect(page.locator("#jo-rapid .help")).toHaveCount(0);
    // the order on the form: Standard, Rapid, then Parameters with the search before Quick select, and no "Search" label
    const order = await page.evaluate(() => {
      const all = [...document.querySelectorAll("*")], at = (el: Element | null | undefined) => (el ? all.indexOf(el) : -1);
      const std = [...document.querySelectorAll(".flabel")].find((x) => x.textContent?.startsWith("Standard"));
      const quick = [...document.querySelectorAll("#jo-params span")].find((x) => x.textContent?.trim() === "Quick select");
      return [at(std), at(document.querySelector("#jo-rapid")), at(document.querySelector("#jo-params")), at(document.querySelector("#jo-pq")), at(quick)];
    });
    expect(order.every((x, i) => x > -1 && (i === 0 || x > order[i - 1]!))).toBe(true);
    await expect(page.locator("#jo-params .flabel", { hasText: /^Search$/ })).toHaveCount(0);
    // Clear takes Sample preparation away; Rapid brings it back; Clear again turns Rapid off
    const quick = page.locator("#jo-params");
    await quick.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(quick).toContainText("0 selected");
    await radio.click();
    await expect(radio).toHaveAttribute("aria-checked", "true");
    await expect(quick).toContainText("1 selected");
    await quick.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(radio).toHaveAttribute("aria-checked", "false");
    // a Rapid job order with a quick select
    await quick.getByRole("button", { name: "TM + Prox + TS + CV" }).click();
    await radio.click();
    await page.locator("#jo-ref").fill(`ZE rapid form ${info.project.name}`);
    await page.locator("#jo-expected").fill("3");
    if (phone && (await page.locator("#jo-next").isVisible())) await page.locator("#jo-next").click();
    await page.locator("#jo-submit").click();
    await expect(page).toHaveURL(/\/orders\/JO-\d{4}-\d{4}\/samples$/);
    const no = page.url().match(/(JO-\d{4}-\d{4})/)![1]!;
    await page.goto(`/orders/${no}`);
    await expect(page.getByText("Yes, faster drying in Preparation")).toBeVisible();
    await page.goto("/orders");
    await page.locator("#jo-q").fill(no);
    const row = phone ? page.locator(".frame").locator("[role=link]", { hasText: no }) : page.locator("tbody tr", { hasText: no });
    await expect(row.getByText("Rapid", { exact: true })).toBeVisible();
  });

  test("the batch: the tag and the filter on the list, the page, the Preparation alert and My work", async ({ page, request }, info) => {
    const phone = info.project.name === "phone";
    const no = `ZE-JO-R${["desktop", "tablet", "phone"].indexOf(info.project.name)}`;
    const batch = await seedRapidBatch(request, no);
    await signIn(page, "dedi@sgsi.co.id");
    await page.goto("/batches");
    await page.locator("#bl-filters").click();
    await page.locator("#bl-rapid").selectOption("1");
    await page.locator("#bl-show").click();
    await page.getByRole("button", { name: /^All \d+/ }).click();
    const row = phone ? page.locator("[role=link]", { hasText: batch }) : page.locator("tbody tr", { hasText: batch });
    await expect(row.getByText("Rapid", { exact: true })).toBeVisible();
    await expect(page.getByText("B-2026-0413")).toHaveCount(0);       // a demo batch that is not Rapid
    await page.goto(`/batches/${batch}/preparation`);
    await expect(page.locator(".order-sub").getByText("Rapid", { exact: true })).toBeVisible();
    await expect(page.getByText("Rapid: this job order asks for the faster drying.")).toBeVisible();
    await page.goto("/work/receive");
    await expect(page.locator(phone ? "#wk-cards" : "tbody").locator(phone ? ".wk-card" : "tr", { hasText: batch }).getByText("Rapid", { exact: true })).toBeVisible();
  });
});

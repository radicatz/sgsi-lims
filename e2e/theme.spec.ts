// Dark mode (App/Dark_Mode_Plan.md) at 1440, 834 and 390: Profile > Preferences > Theme (Light, Dark, System). Light by default; Dark
// survives a reload and signing out and in (the account keeps it, the browser mirrors it for the sign-in page); System follows the
// device. The test puts the account back on Light at the end.
import { expect, test, type Page } from "@playwright/test";

const PW = process.env.DEMO_PASSWORD!;
const USER = "fitri@sgsi.co.id";
async function signIn(page: Page) {
  await page.goto("/login");
  await page.locator("#si-email").fill(USER);
  await page.locator("#si-pw").fill(PW);
  await page.locator("#si-submit").click();
  await expect(page.locator(".frame")).toBeVisible();
}
const theme = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-theme"));
const background = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--surface-background").trim().toUpperCase());
/** Choose a theme and wait until the account has saved it (a reload before that would bring back the account's old choice). */
const choose = async (page: Page, label: "Light" | "Dark" | "System") => {
  const button = page.locator("#pf-theme").getByRole("button", { name: label, exact: true });
  if ((await button.getAttribute("aria-pressed")) === "true") return;
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/me") && r.request().method() === "PATCH");
  await button.click();
  await saved;
  await expect(button).toHaveAttribute("aria-pressed", "true");
};

test("Theme: Light by default, Dark kept across a reload and a new sign-in, System follows the device", async ({ page }) => {
  await signIn(page);
  await page.goto("/profile");
  await choose(page, "Light");                                        // a known start, whatever an earlier run left
  expect(await theme(page)).toBe("light");
  expect(await background(page)).toBe("#F6F1E6");

  await choose(page, "Dark");
  expect(await theme(page)).toBe("dark");
  expect(await background(page)).toBe("#03060C");
  await page.reload();
  await expect(page.locator(".frame")).toBeVisible();
  expect(await theme(page)).toBe("dark");

  // signed out: the sign-in page keeps this browser's choice, and a new sign-in keeps the account's
  await page.goto("/profile");
  await page.locator("#pf-signout").first().click();
  await expect(page.locator("#si-email")).toBeVisible();
  expect(await theme(page)).toBe("dark");
  await page.evaluate(() => localStorage.removeItem("sgsi-theme"));   // as on another device
  await signIn(page);
  await expect.poll(() => theme(page)).toBe("dark");                   // from the account

  // System follows the device: the same page with the device set to dark, then light (no second sign-in, which the API's
  // sign-in rate limit would refuse this soon)
  await page.goto("/profile");
  await page.emulateMedia({ colorScheme: "dark" });
  await choose(page, "System");
  expect(await theme(page)).toBe(null);
  expect(await background(page)).toBe("#03060C");
  await page.emulateMedia({ colorScheme: "light" });
  expect(await background(page)).toBe("#F6F1E6");
  await choose(page, "Light");                                        // back to the default for the next run
  expect(await theme(page)).toBe("light");
});

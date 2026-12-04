// Light, dark or the device's own setting (App/Dark_Mode_Plan.md). The choice lives in the account (prefs.theme) and is mirrored in
// this browser, so index.html can apply it before the page draws and on the sign-in page. Light is the default (decision DM-1).
export type Theme = "light" | "dark" | "system";
export const THEMES: Array<[Theme, string]> = [["light", "Light"], ["dark", "Dark"], ["system", "System"]];
const KEY = "sgsi-theme";

export const isTheme = (v: unknown): v is Theme => v === "light" || v === "dark" || v === "system";

/** This browser's last choice; Light when there is none or storage is blocked. */
export function storedTheme(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return isTheme(v) ? v : "light";
  } catch {
    return "light";
  }
}

/** Show the theme now and remember it in this browser. System leaves the attribute off, so the CSS follows the device. */
export function applyTheme(t: Theme) {
  const el = document.documentElement;
  if (t === "system") el.removeAttribute("data-theme");
  else el.setAttribute("data-theme", t);
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* private window or blocked storage: the account still holds the choice */
  }
}

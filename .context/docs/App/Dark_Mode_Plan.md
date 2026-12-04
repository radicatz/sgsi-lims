# Dark mode · Plan

Dec 4, 2026. **Status: built Dec 4, 2026** (section 6).

## 1 · What exists

- **The palette is built.** Every colour in the app is a token (`apps/web/src/styles/tokens.css`), generated from the FigCraft variables, which have a Light and a Dark mode (`Design System/Design_Tokens.md`, `Component_Library_Plan.md`: "Light and Dark come from the variable modes").
- **The switch exists in CSS, but it is pinned off.** The app follows the device's dark setting, or a `data-theme` attribute when one is set. `apps/web/index.html` sets `data-theme="light"`, so the app is always light. That pin dates from the design phase, when dark mode was put on hold (Oct 2026).
- **There is no switch in the app.**

**Forced-dark check (Dec 4, 2026; job orders, batch page, dashboard, sign-in; 1440 and 390).** Most screens read well. Two problems:
1. **Sign-in logo.** The full logo's navy wordmark disappears on the dark background. A white version exists (`public/sgsi-logo-white.svg`); the top bar's icon already swaps (`shell.css`).
2. **Muted text is too faint.** `--text-muted` in dark is `#435C86`, about 2.4:1 on a card. Examples: "9 completed 11 created", and "RoA 0 / 0" on the phone job order cards. `Design_Tokens.md` section 4 already flags it.

## 2 · Proposal

**Where:** Profile > Preferences, beside Sidebar and Start page. A segmented control **Theme: Light | Dark | System**. System follows the device.

**How it is kept:**
- In the account preferences (`prefs.theme`), like Sidebar, so it follows the person to another device.
- Mirrored in the browser's local storage, so the theme applies before the page draws (no white flash) and on the sign-in page.
- A small script in `index.html` replaces the pinned `data-theme="light"`. It reads the stored choice before the styles load.

**Stays light:** documents shown as paper, so they look the way they print. That means the report and RoA PDF previews, the certificate preview in Configuration, and the label preview.

**Fixes:**
- **Sign-in:** the white logo in dark.
- **`--text-muted` in dark:** raised to at least 4.5:1 on cards. It changes in the FigCraft variable and is regenerated into `tokens.css`.
- **Anything else the check pass finds:** a hard-coded light colour becomes a token.

**Check pass:** a screenshot of every page group in dark at 1440, 834 and 390. That covers sign-in, My work, dashboard, job orders, batches, reports, search, master data, users, audit log and Configuration.

## 3 · Frames

- Profile > Preferences with the Theme control, at three sizes.
- One reference frame per size in dark: the Dashboard, with the Dark variable mode applied to a copy.

## 4 · Tests

e2e at three sizes:
- Dark sets `data-theme="dark"` and survives a reload and signing out and back in.
- System follows an emulated dark or light device.
- Light is the default for a new account.

## 5 · Decisions

| # | Decision | Default | Source |
| --- | --- | --- | --- |
| DM-1 | The theme for a new account | Light | No source. It is how the app looks today, and the frames are drawn light |
| DM-2 | Where the choice is kept | The account (`prefs.theme`), mirrored in the browser | No source. It follows the Sidebar preference already in Profile |
| DM-3 | Where the switch is | Profile > Preferences only | No source. A user-menu shortcut can come later if people ask |
| DM-4 | Documents in dark | Stay light (paper) | No source; my recommendation, so a preview looks like the printout |

**Size:** small. About half a day with the check pass and the frames.

## 6 · As built (Dec 4, 2026)

| Area | What changed |
| --- | --- |
| Switch | Profile > Preferences > **Theme: Light, Dark, System**, first in the card (`Profile.tsx`, `src/app/theme.ts`). Saved to `prefs.theme` and mirrored in local storage (`sgsi-theme`). The account's choice wins once the profile loads (`session.tsx`) |
| First paint | `index.html` keeps `data-theme="light"` as the fallback and runs a one-line script before the styles: it applies the stored choice and removes the attribute for System |
| Tokens (FigCraft variable, `sgsi-tokens.css`, regenerated `tokens.css`) | Dark `Text/text-muted` `#435C86` → `#8A9AB5` (5.74:1 on cards, 4.63:1 on muted panels). Dark `Status/st-created` `#485470` → `#9AA6BD` (the grey badges, 5.35:1 on their own background). Light values unchanged |
| Sign-in | The phone's colour logo swaps to the white one in dark (`shell.css`, class `on-shell`) |
| Callout | The Deadline alert uses `Other/review`, deep navy in both themes, in the app (`pages.css`) and in the library component (`Tone=Alert`). It used `primary-deep`, which turns light blue in dark. The amber button keeps dark text in dark |
| Stays light | The PDF previews, the RoA page and the label preview are paper and keep their own white |

**Check pass:** 31 page groups at 1440, 834 and 390 in dark, using the real switch. After the fixes above, nothing else needed a change. The lab logo in Configuration > Laboratory is shown in the theme's blue, which reads well.

**Frames:**
- Profile > Preferences has the Theme control at three sizes (copied from the Sidebar row, three-item segmented control, helper line).
- Dark reference copies: `Desktop-`, `Tablet-` and `Phone-02-Dashboard-01-Operations-07-Dark`, with the SGSI tokens collection set to Dark. They sit to the right of their rows.

**Tests:**
- `e2e/theme.spec.ts`, 3 of 3. Light by default; Dark survives a reload and a new sign-in, including after the browser forgets it; System follows an emulated device, dark then light. The account is set back to Light at the end.
- `phase5-profile` passes.
- `phase5-auth` AD2 fails on the second local stack only, because that API's invite links point at port 5173. It is not a theme failure.

// Sample labels (Batch_Build_Design.md section 9; spec 6.1, F-LBL-01): 75 x 32 mm (SGSI team, answer D5, Dec 4, 2026), the sample code, the
// company, a Code 128 barcode of the Sample ID, the Sample ID, the job order and the date received, and "RAPID" when the job order asks for the
// faster drying (Rapid_Drying_Plan.md RD-7). A print goes through the browser's print window, so any printer whose driver is installed on the
// computer works (answer D5).
import { code128Bars } from "@sgsi/shared";

export interface LabelData { sampleNo: string; sampleCode: string; orderNo: string; receivedOn: string; company: string; rapid?: boolean }

/** The label size, width by height: the long side runs along the barcode. */
export const LABEL_MM = { w: 75, h: 32 } as const;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The barcode as an SVG string: the bars, with a quiet zone of 10 modules each side. */
export function barcodeSvg(text: string, height = 12): string {
  const { bars, width } = code128Bars(text), total = width + 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} 10" preserveAspectRatio="none" width="100%" height="${height}mm" shape-rendering="crispEdges" role="img" aria-label="Barcode of ${esc(text)}">`
    + `<g fill="#000">${bars.map(([x, w]) => `<rect x="${x + 10}" y="0" width="${w}" height="10"/>`).join("")}</g></svg>`;
}

/** One label as HTML (used for the preview in the dialog and for the print sheet). */
export const labelHtml = (l: LabelData) => `<div class="slbl"><div class="top"><b>${esc(l.sampleCode)}</b>`
  + `<span class="co">${l.rapid ? '<i class="rapid">RAPID</i>' : ""}<span>${esc(l.company)}</span></span></div>${barcodeSvg(l.sampleNo)}`
  + `<div class="id">${esc(l.sampleNo)}</div><div class="foot"><span>${esc(l.orderNo)}</span><span>${esc(l.receivedOn)}</span></div></div>`;

export const LABEL_CSS = `.slbl{box-sizing:border-box;width:${LABEL_MM.w}mm;height:${LABEL_MM.h}mm;padding:2mm 3mm;display:flex;flex-direction:column;justify-content:space-between;background:#fff;color:#000;font:7.5pt/1.2 "Noto Sans",Arial,sans-serif;overflow:hidden}
.slbl .top{display:flex;justify-content:space-between;align-items:center;gap:2mm}.slbl .top b{font:700 11pt/1.1 "Noto Sans Mono",Consolas,monospace;white-space:nowrap}
.slbl .co{display:flex;align-items:center;gap:1.5mm;white-space:nowrap}.slbl .rapid{font:700 7pt/1 "Noto Sans",Arial,sans-serif;font-style:normal;letter-spacing:.04em;padding:.6mm 1.2mm;background:#000;color:#fff;border-radius:.6mm}
.slbl .id{font:7.5pt/1 "Noto Sans Mono",Consolas,monospace;text-align:center}
.slbl .foot{display:flex;justify-content:space-between}`;

/** Print the labels, `copies` of each, through a hidden frame: no pop-up to be blocked. */
export function printLabels(labels: LabelData[], copies: number) {
  const sheet = labels.flatMap((l) => Array.from({ length: copies }, () => `<section>${labelHtml(l)}</section>`)).join("");
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0" });
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>Labels</title><style>@page{size:${LABEL_MM.w}mm ${LABEL_MM.h}mm;margin:0}html,body{margin:0}section{page-break-after:always;break-after:page}${LABEL_CSS}</style></head><body>${sheet}</body></html>`);
  doc.close();
  const done = () => setTimeout(() => frame.remove(), 1000);
  frame.contentWindow!.addEventListener("afterprint", done);
  // a browser under automation (the browser tests) has no print window to answer, so it stops here
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver) return done();
  setTimeout(() => { frame.contentWindow!.focus(); frame.contentWindow!.print(); done(); }, 150);
}

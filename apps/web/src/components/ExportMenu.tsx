// The page head's Export: a button with a menu of CSV and XLSX (Phase6_Build_Design.md 3.1). The file is made by the API from the list's own query,
// as the signed-in person, so what downloads is what the list holds with its filters (every page, not the page on screen).
import { useRef } from "react";
import { apiFile } from "../app/api";
import { Menu } from "./table";
import { toast } from "./feedback";

type Params = Record<string, string | number | boolean | null | undefined>;

/** Fetch a file from the API and hand it to the browser under the name the server chose. */
export async function downloadFile(path: string, params: Params = {}, init: { method?: string; json?: unknown } = {}): Promise<string> {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  const { blob, name } = await apiFile(`${path}${q.toString() ? `?${q}` : ""}`, { method: init.method ?? "GET", ...(init.json !== undefined ? { json: init.json } : {}) });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return name;
}

/**
 * `path` is the list's export endpoint and `params` its current filters (without the page); `format` is added here.
 * `post` sends `json` as the body (Advanced search keeps its conditions in the body).
 */
export function ExportMenu({ path, params, json, what, id = "export", phone, text = "Export", size }: { path: string; params?: Params; json?: unknown; what: string; id?: string; phone?: boolean; text?: string; size?: "sm" | "md" | "lg" | "touch" }) {
  const busy = useRef(false);
  const run = async (format: "csv" | "xlsx") => {
    if (busy.current) return;
    busy.current = true;
    try {
      await downloadFile(path, { ...params, format }, json !== undefined ? { method: "POST", json } : {});
      toast(`${what} exported`);
    } catch (e) { toast((e as Error).message, "error"); }
    finally { busy.current = false; }
  };
  return (
    <Menu
      label={`Export ${what}`}
      button={{ text, icon: "download-simple", id, size: size ?? (phone ? "touch" : "lg") }}
      items={[
        { label: "CSV", icon: "file-csv", onClick: () => void run("csv") },
        { label: "XLSX", icon: "file-xls", onClick: () => void run("xlsx") },
      ]}
    />
  );
}

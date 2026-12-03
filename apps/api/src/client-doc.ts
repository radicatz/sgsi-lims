// The document the lab issues to clients: a Report of Analysis now, a Certificate of Analysis once SGSI may publish one
// (setting `client_document`, Configuration > Report templates; CoA_Off_and_Rapid_Plan.md s2). A missing setting means the report.
import { CLIENT_DOC_DEFAULT, docWords, type ClientDocSetting, type DocWords } from "@sgsi/shared";
import { getSetting } from "./db";

export async function clientDocSetting(): Promise<ClientDocSetting> {
  const v = await getSetting<Partial<ClientDocSetting> | undefined>("client_document");
  return { ...CLIENT_DOC_DEFAULT, ...(v ?? {}) };
}
/** The names to show and print: "report" or "CoA", the number prefix, the title. */
export const clientDoc = async (): Promise<DocWords> => docWords(await clientDocSetting());

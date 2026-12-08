import type { CvData } from "@/lib/cv-types";

type Education = CvData["educations"][number];
type Certificate = CvData["certificates"][number];

const present = (value: string | undefined) => (value ?? "").trim();

/** "Degree, Field" — skips whichever part is empty so no stray comma appears. */
export const formatEducationTitle = (ed: Pick<Education, "degree" | "field">) =>
  [present(ed.degree), present(ed.field)].filter(Boolean).join(", ");

/** "Name — Issuer (Date)" — omits the issuer and date pieces when they are empty. */
export const formatCertificateLine = (c: Pick<Certificate, "name" | "issuer" | "date">) => {
  const issuer = present(c.issuer);
  const date = present(c.date);
  return `${present(c.name)}${issuer ? ` — ${issuer}` : ""}${date ? ` (${date})` : ""}`;
};

/** "Start – End" — drops the dash when either side is empty. */
export const formatPeriod = (start?: string, end?: string, separator = " – ") =>
  [present(start), present(end)].filter(Boolean).join(separator);

/** Joins the non-empty parts, e.g. "Position — Company". */
export const joinParts = (parts: (string | undefined)[], separator = " — ") =>
  parts.map(present).filter(Boolean).join(separator);

/** "Name (Level)" — omits the parentheses when the level is empty. */
export const formatLanguage = (l: Pick<CvData["languages"][number], "name" | "level">) =>
  present(l.level) ? `${present(l.name)} (${present(l.level)})` : present(l.name);

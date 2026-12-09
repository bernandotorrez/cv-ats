import type { CvData } from "@/lib/cv-types";
import { t, type CvUiLang } from "@/lib/cv-translations";
import type { SectionDef } from "../editor/SectionsNav";

interface Props {
  data: CvData;
  showHeader?: boolean;
  sectionOrder?: SectionDef[];
  language?: CvUiLang;
}

type TextAlign = "left" | "center" | "right" | "justify";

const DEFAULT_SECTION_ORDER = [
  { id: "personal", label: "Profil & Kontak" },
  { id: "experience", label: "Pengalaman Kerja" },
  { id: "education", label: "Pendidikan" },
  { id: "internship", label: "Riwayat Magang" },
  { id: "organization", label: "Riwayat Organisasi" },
  { id: "skills", label: "Keahlian" },
  { id: "languages", label: "Bahasa" },
  { id: "certificate", label: "Sertifikat" },
] as const;

const ACCENT = "#7a1f2b";
const INK = "#1c1917";
const TEXT = "#292524";
const MUTED = "#57534e";
const RULE = "#d6d3d1";

/**
 * Solo — satu kolom, header terpusat, aksen marun. Teks polos tanpa ikon/tabel
 * sehingga urutan DOM sama dengan urutan baca ATS. Bullet tetap bagian dari
 * teks agar parser ATS mengenalinya.
 */
function Description({ text, align }: { text?: string; align?: TextAlign }) {
  if (!text) return null;
  return (
    <div style={{ marginTop: 3, fontSize: "9.5pt", lineHeight: 1.55, color: TEXT }}>
      {text.split("\n").map((line, i) => {
        const bullet = line.match(/^\s*[•-]\s+(.*)$/);
        if (bullet) {
          return (
            <p
              key={i}
              style={{ margin: 0, paddingLeft: 13, textIndent: -13, textAlign: align || "left" }}
            >
              • {bullet[1]}
            </p>
          );
        }
        if (!line.trim()) return <div key={i} style={{ height: 4 }} />;
        return (
          <p key={i} style={{ margin: 0, textAlign: align || "left" }}>
            {line}
          </p>
        );
      })}
    </div>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <h2
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        margin: "15px 0 8px",
        fontSize: "10pt",
        fontWeight: 700,
        color: ACCENT,
        textTransform: "uppercase",
        letterSpacing: 2.2,
      }}
    >
      <span style={{ flexShrink: 0 }}>{title}</span>
      <span style={{ flex: 1, height: 1, backgroundColor: RULE }} />
    </h2>
  );
}

function Entry({
  title,
  org,
  place,
  period,
  children,
}: {
  title: string;
  org?: string;
  place?: string;
  period?: string;
  children?: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 10, breakInside: "avoid" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
        }}
      >
        <span style={{ fontSize: "10.5pt", color: INK }}>
          <span style={{ fontWeight: 700 }}>{title}</span>
          {org ? <span style={{ fontWeight: 500, color: TEXT }}>{` — ${org}`}</span> : null}
        </span>
        {period && (
          <span style={{ fontSize: "9pt", color: MUTED, whiteSpace: "nowrap", fontWeight: 600 }}>
            {period}
          </span>
        )}
      </div>
      {place && <div style={{ fontSize: "9pt", color: MUTED, marginTop: 1 }}>{place}</div>}
      {children}
    </div>
  );
}

const formatPeriod = (start?: string, end?: string) => [start, end].filter(Boolean).join(" – ");

export function SoloTemplate({ data, showHeader = true, sectionOrder, language = "id" }: Props) {
  const { personal, experiences, educations, skills, languages, certificates } = data;
  const internships = data.internships || [];
  const organizations = data.organizations || [];
  const orderedSections = sectionOrder?.filter((s) => s.id !== "ats") || DEFAULT_SECTION_ORDER;

  const hasPersonalContent =
    personal.fullName ||
    personal.headline ||
    personal.email ||
    personal.phone ||
    personal.location ||
    personal.linkedin ||
    personal.website;

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case "personal":
        if (!personal.summary) return null;
        return (
          <section key="personal">
            <SectionTitle title={t(language, "profileSummary")} />
            <p
              style={{
                margin: 0,
                fontSize: "9.5pt",
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
                textAlign: personal.summaryAlign || "justify",
              }}
            >
              {personal.summary}
            </p>
          </section>
        );

      case "experience":
        if (experiences.length === 0) return null;
        return (
          <section key="experience">
            <SectionTitle title={t(language, "workExperience")} />
            {experiences.map((e) => (
              <Entry
                key={e.id}
                title={e.position}
                org={e.company}
                place={e.location}
                period={formatPeriod(e.startDate, e.current ? t(language, "current") : e.endDate)}
              >
                <Description text={e.description} align={e.descriptionAlign} />
              </Entry>
            ))}
          </section>
        );

      case "education":
        if (educations.length === 0) return null;
        return (
          <section key="education">
            <SectionTitle title={t(language, "education")} />
            {educations.map((ed) => (
              <Entry
                key={ed.id}
                title={[ed.degree, ed.field].filter(Boolean).join(" ") || ed.school}
                org={ed.degree || ed.field ? ed.school : undefined}
                period={formatPeriod(ed.startDate, ed.endDate)}
              >
                <Description text={ed.description} align={ed.descriptionAlign} />
              </Entry>
            ))}
          </section>
        );

      case "internship":
        if (internships.length === 0) return null;
        return (
          <section key="internship">
            <SectionTitle title={t(language, "internship")} />
            {internships.map((item) => (
              <Entry
                key={item.id}
                title={item.position}
                org={item.company}
                place={item.location}
                period={formatPeriod(item.startDate, item.endDate)}
              >
                <Description text={item.description} align={item.descriptionAlign} />
              </Entry>
            ))}
          </section>
        );

      case "organization":
        if (organizations.length === 0) return null;
        return (
          <section key="organization">
            <SectionTitle title={t(language, "organization")} />
            {organizations.map((item) => (
              <Entry
                key={item.id}
                title={item.role}
                org={item.name}
                period={formatPeriod(item.startDate, item.endDate)}
              >
                <Description text={item.description} align={item.descriptionAlign} />
              </Entry>
            ))}
          </section>
        );

      case "skills":
        if (skills.length === 0) return null;
        return (
          <section key="skills">
            <SectionTitle title={t(language, "skills")} />
            <p style={{ margin: 0, fontSize: "9.5pt", lineHeight: 1.7 }}>
              {skills.map((s) => s.name).join("  ·  ")}
            </p>
          </section>
        );

      case "languages":
        if (languages.length === 0) return null;
        return (
          <section key="languages">
            <SectionTitle title={t(language, "languages")} />
            <p style={{ margin: 0, fontSize: "9.5pt", lineHeight: 1.7 }}>
              {languages.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join("  ·  ")}
            </p>
          </section>
        );

      case "certificate":
        if (certificates.length === 0) return null;
        return (
          <section key="certificate">
            <SectionTitle title={t(language, "certificates")} />
            {certificates.map((c) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  fontSize: "9.5pt",
                  lineHeight: 1.5,
                  marginBottom: 3,
                }}
              >
                <span>
                  <span style={{ fontWeight: 600, color: INK }}>{c.name}</span>
                  {c.issuer ? <span style={{ color: TEXT }}>{` — ${c.issuer}`}</span> : null}
                </span>
                {c.date && (
                  <span style={{ color: MUTED, whiteSpace: "nowrap", fontWeight: 600 }}>
                    {c.date}
                  </span>
                )}
              </div>
            ))}
          </section>
        );

      default:
        return null;
    }
  };

  const contact = [
    personal.location,
    personal.phone,
    personal.email,
    personal.linkedin,
    personal.website,
  ].filter(Boolean);

  return (
    <div style={{ color: TEXT }}>
      {showHeader && hasPersonalContent && (
        <header style={{ textAlign: "center", marginBottom: 6 }}>
          {personal.photoUrl && (
            <img
              src={personal.photoUrl}
              alt="Profile"
              style={{
                width: 78,
                height: 78,
                borderRadius: "50%",
                objectFit: "cover",
                display: "block",
                margin: "0 auto 10px",
              }}
            />
          )}
          <h1
            style={{
              margin: 0,
              fontSize: "23pt",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              color: INK,
            }}
          >
            {personal.fullName || "Nama Lengkap"}
          </h1>
          {personal.headline && (
            <p
              style={{
                margin: "6px 0 0",
                fontSize: "10.5pt",
                fontWeight: 600,
                letterSpacing: 1.5,
                color: ACCENT,
              }}
            >
              {personal.headline}
            </p>
          )}
          {contact.length > 0 && (
            <p
              style={{
                margin: "9px auto 0",
                maxWidth: "92%",
                fontSize: "9pt",
                lineHeight: 1.6,
                color: MUTED,
              }}
            >
              {contact.join("   |   ")}
            </p>
          )}
          <div
            style={{
              marginTop: 12,
              borderTop: `2px solid ${ACCENT}`,
              borderBottom: `1px solid ${ACCENT}`,
              height: 3,
            }}
          />
        </header>
      )}

      {orderedSections.map((section) => renderSection(section.id))}
    </div>
  );
}

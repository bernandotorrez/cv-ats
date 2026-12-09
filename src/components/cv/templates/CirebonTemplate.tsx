import type { CvData } from "@/lib/cv-types";
import { t, type CvUiLang } from "@/lib/cv-translations";
import type { SectionDef } from "../editor/SectionsNav";
import { BrutBox, MONO_STACK } from "./brutal";

interface Props {
  data: CvData;
  showHeader?: boolean;
  sectionOrder?: SectionDef[];
  language?: CvUiLang;
}

type TextAlign = "left" | "center" | "right" | "justify";

const DEFAULT_SECTION_ORDER = [
  { id: "personal", label: "Profil" },
  { id: "experience", label: "Pengalaman Kerja" },
  { id: "education", label: "Pendidikan" },
  { id: "internship", label: "Riwayat Magang" },
  { id: "organization", label: "Riwayat Organisasi" },
  { id: "skills", label: "Keahlian" },
  { id: "languages", label: "Bahasa" },
  { id: "certificate", label: "Sertifikat" },
] as const;

const INK = "#111111";
const YELLOW = "#ffdc58";
const CREAM = "#fff8e7";
const CORAL = "#ff6b5b";
const MINT = "#6fd08c";
const TEXT = "#262626";
const MUTED = "#5a5a5a";

const GRID_SECTION_IDS = ["skills", "languages", "certificate"];

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CV"
  );
}

function Description({ text, align }: { text?: string; align?: TextAlign }) {
  if (!text) return null;
  return (
    <div style={{ marginTop: 4, fontSize: "9pt", lineHeight: 1.55, color: TEXT }}>
      {text.split("\n").map((line, i) => {
        const bullet = line.match(/^\s*[•-]\s+(.*)$/);
        if (bullet) {
          return (
            <p
              key={i}
              style={{ margin: 0, paddingLeft: 12, textIndent: -12, textAlign: align || "left" }}
            >
              <span style={{ fontFamily: MONO_STACK, fontWeight: 700 }}>*</span> {bullet[1]}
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

/** Kotak bergaya jendela aplikasi jadul: title bar kuning dengan tiga titik. */
function Window({
  title,
  children,
  bg = "#ffffff",
}: {
  title: string;
  children: React.ReactNode;
  bg?: string;
}) {
  return (
    <BrutBox bg={bg} offset={4} border={2} radius={6} style={{ marginTop: 12 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 5,
          padding: "4px 9px",
          backgroundColor: YELLOW,
          borderBottom: `2px solid ${INK}`,
          borderRadius: "4px 4px 0 0",
        }}
      >
        {[CORAL, "#ffffff", MINT].map((color) => (
          <span
            key={color}
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              border: `1.5px solid ${INK}`,
              backgroundColor: color,
            }}
          />
        ))}
        <h2
          style={{
            margin: "0 0 0 6px",
            fontFamily: MONO_STACK,
            fontSize: "9pt",
            fontWeight: 700,
            letterSpacing: 0.8,
            textTransform: "uppercase",
            color: INK,
          }}
        >
          {title}
        </h2>
      </div>
      <div style={{ padding: "10px 12px 6px" }}>{children}</div>
    </BrutBox>
  );
}

function Entry({
  title,
  org,
  period,
  last,
  children,
}: {
  title: string;
  org?: string;
  period?: string;
  last?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      style={{
        paddingBottom: 8,
        marginBottom: 8,
        borderBottom: last ? "none" : `1.5px dashed ${INK}`,
        breakInside: "avoid",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 10,
        }}
      >
        <span style={{ fontSize: "10.5pt", fontWeight: 800, color: INK }}>{title}</span>
        {period && (
          <span
            style={{
              flexShrink: 0,
              padding: "0 5px",
              backgroundColor: YELLOW,
              fontFamily: MONO_STACK,
              fontSize: "8pt",
              fontWeight: 700,
              whiteSpace: "nowrap",
              color: INK,
            }}
          >
            {period}
          </span>
        )}
      </div>
      {org && (
        <div style={{ fontFamily: MONO_STACK, fontSize: "8.5pt", color: MUTED, marginTop: 1 }}>
          {org}
        </div>
      )}
      {children}
    </div>
  );
}

const formatPeriod = (start?: string, end?: string) => [start, end].filter(Boolean).join(" – ");

export function CirebonTemplate({ data, showHeader = true, sectionOrder, language = "id" }: Props) {
  const { personal, experiences, educations, skills, languages, certificates } = data;
  const internships = data.internships || [];
  const organizations = data.organizations || [];
  const orderedSections = sectionOrder?.filter((s) => s.id !== "ats") || DEFAULT_SECTION_ORDER;
  const contact = [
    { label: "Email", value: personal.email },
    { label: "Telp", value: personal.phone },
    { label: "Lokasi", value: personal.location },
    { label: "LinkedIn", value: personal.linkedin },
    { label: "Web", value: personal.website },
  ].filter((item) => item.value);

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case "personal":
        if (!personal.summary) return null;
        return (
          <Window key="personal" title={t(language, "aboutMe")} bg={CREAM}>
            <p
              style={{
                margin: "0 0 6px",
                fontSize: "9.5pt",
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
                textAlign: personal.summaryAlign || "left",
              }}
            >
              {personal.summary}
            </p>
          </Window>
        );

      case "experience":
        if (experiences.length === 0) return null;
        return (
          <Window key="experience" title={t(language, "workExperience")}>
            {experiences.map((e, i) => (
              <Entry
                key={e.id}
                title={e.position}
                org={[e.company, e.location].filter(Boolean).join(" · ")}
                period={formatPeriod(e.startDate, e.current ? t(language, "current") : e.endDate)}
                last={i === experiences.length - 1}
              >
                <Description text={e.description} align={e.descriptionAlign} />
              </Entry>
            ))}
          </Window>
        );

      case "education":
        if (educations.length === 0) return null;
        return (
          <Window key="education" title={t(language, "education")}>
            {educations.map((ed, i) => (
              <Entry
                key={ed.id}
                title={ed.school}
                org={[ed.degree, ed.field].filter(Boolean).join(" ")}
                period={formatPeriod(ed.startDate, ed.endDate)}
                last={i === educations.length - 1}
              >
                <Description text={ed.description} align={ed.descriptionAlign} />
              </Entry>
            ))}
          </Window>
        );

      case "internship":
        if (internships.length === 0) return null;
        return (
          <Window key="internship" title={t(language, "internship")}>
            {internships.map((item, i) => (
              <Entry
                key={item.id}
                title={item.position}
                org={[item.company, item.location].filter(Boolean).join(" · ")}
                period={formatPeriod(item.startDate, item.endDate)}
                last={i === internships.length - 1}
              >
                <Description text={item.description} align={item.descriptionAlign} />
              </Entry>
            ))}
          </Window>
        );

      case "organization":
        if (organizations.length === 0) return null;
        return (
          <Window key="organization" title={t(language, "organization")}>
            {organizations.map((item, i) => (
              <Entry
                key={item.id}
                title={item.role}
                org={item.name}
                period={formatPeriod(item.startDate, item.endDate)}
                last={i === organizations.length - 1}
              >
                <Description text={item.description} align={item.descriptionAlign} />
              </Entry>
            ))}
          </Window>
        );

      case "skills":
        if (skills.length === 0) return null;
        return (
          <Window key="skills" title={t(language, "skills")} bg={CREAM}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 6 }}>
              {skills.map((s, i) => (
                <span
                  key={s.id}
                  style={{
                    padding: "2px 8px",
                    border: `1.5px solid ${INK}`,
                    borderRadius: 999,
                    backgroundColor: i % 2 === 0 ? YELLOW : "#ffffff",
                    fontSize: "8.5pt",
                    fontWeight: 700,
                    color: INK,
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          </Window>
        );

      case "languages":
        if (languages.length === 0) return null;
        return (
          <Window key="languages" title={t(language, "languages")} bg={CREAM}>
            {languages.map((l) => (
              <div
                key={l.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 6,
                  marginBottom: 5,
                  fontSize: "9pt",
                }}
              >
                <span style={{ fontWeight: 700, color: INK }}>{l.name}</span>
                {l.level && (
                  <span style={{ fontFamily: MONO_STACK, fontSize: "8pt", color: MUTED }}>
                    [{l.level}]
                  </span>
                )}
              </div>
            ))}
          </Window>
        );

      case "certificate":
        if (certificates.length === 0) return null;
        return (
          <Window key="certificate" title={t(language, "certificates")} bg={CREAM}>
            {certificates.map((c) => (
              <div key={c.id} style={{ marginBottom: 6, fontSize: "8.5pt", lineHeight: 1.4 }}>
                <div style={{ fontWeight: 800, color: INK }}>{c.name}</div>
                {(c.issuer || c.date) && (
                  <div style={{ fontFamily: MONO_STACK, fontSize: "7.5pt", color: MUTED }}>
                    {[c.issuer, c.date].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>
            ))}
          </Window>
        );

      default:
        return null;
    }
  };

  const mainSections = orderedSections.filter((s) => !GRID_SECTION_IDS.includes(s.id));
  const gridSections = orderedSections.filter((s) => GRID_SECTION_IDS.includes(s.id));
  const renderedGrid = gridSections.map((s) => renderSection(s.id)).filter(Boolean);

  return (
    <div style={{ color: TEXT }}>
      {showHeader && (
        <BrutBox bg={CREAM} offset={6} border={2.5} radius={8}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 10px",
              backgroundColor: INK,
              borderRadius: "5px 5px 0 0",
            }}
          >
            {[CORAL, YELLOW, MINT].map((color) => (
              <span
                key={color}
                style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: color }}
              />
            ))}
            <span
              style={{
                marginLeft: 6,
                fontFamily: MONO_STACK,
                fontSize: "8pt",
                color: "#f5f5f5",
                letterSpacing: 0.5,
              }}
            >
              curriculum-vitae.exe
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 18px" }}>
            <div style={{ transform: "rotate(-3deg)", flexShrink: 0 }}>
              <BrutBox bg={YELLOW} offset={4} border={2.5} radius={10} style={{ marginBottom: 4 }}>
                {personal.photoUrl ? (
                  <img
                    src={personal.photoUrl}
                    alt="Profile"
                    style={{
                      display: "block",
                      width: 92,
                      height: 92,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 76,
                      height: 76,
                      fontSize: "22pt",
                      fontWeight: 900,
                      color: INK,
                    }}
                  >
                    {initialsOf(personal.fullName || "")}
                  </div>
                )}
              </BrutBox>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: "24pt",
                  fontWeight: 900,
                  lineHeight: 1.15,
                  letterSpacing: -0.5,
                  textTransform: "uppercase",
                  color: INK,
                }}
              >
                <span
                  style={{
                    backgroundColor: YELLOW,
                    padding: "0 6px",
                    boxDecorationBreak: "clone",
                    WebkitBoxDecorationBreak: "clone",
                  }}
                >
                  {personal.fullName || "Nama Lengkap"}
                </span>
              </h1>
              {personal.headline && (
                <p
                  style={{
                    margin: "8px 0 0",
                    fontFamily: MONO_STACK,
                    fontSize: "10pt",
                    fontWeight: 700,
                    color: INK,
                  }}
                >
                  &gt; {personal.headline}
                </p>
              )}
              {contact.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    columnGap: 12,
                    rowGap: 2,
                    marginTop: 10,
                    fontSize: "8.5pt",
                  }}
                >
                  {contact.map((item) => (
                    <div key={item.label} style={{ minWidth: 0, wordBreak: "break-word" }}>
                      <span style={{ fontFamily: MONO_STACK, fontWeight: 700, color: INK }}>
                        {item.label}:
                      </span>{" "}
                      <span style={{ color: TEXT }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </BrutBox>
      )}

      {mainSections.map((s) => renderSection(s.id))}

      {renderedGrid.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: renderedGrid.length > 1 ? "repeat(2, minmax(0, 1fr))" : "1fr",
            columnGap: 14,
            alignItems: "start",
          }}
        >
          {renderedGrid}
        </div>
      )}
    </div>
  );
}

import type { CvData, CvSkill } from "@/lib/cv-types";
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
const MUSTARD = "#f7d55c";
const CORAL = "#f07470";
const CORAL_SOFT = "#ffd9d6";
const MINT = "#a7e8bd";
const SKY = "#9fd8f0";
const TEXT = "#222222";
const MUTED = "#555555";
const CHIP_COLORS = [MUSTARD, CORAL_SOFT, MINT, SKY];

const SIDE_SECTION_IDS = ["skills", "languages", "certificate"];
const MAIN_SECTION_IDS = ["personal", "experience", "education", "internship", "organization"];

const SKILL_LEVEL_STEPS: Record<NonNullable<CvSkill["level"]>, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
};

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
              style={{ margin: 0, paddingLeft: 13, textIndent: -13, textAlign: align || "left" }}
            >
              <span style={{ fontWeight: 900 }}>→</span> {bullet[1]}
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

/** Judul bagian: label hitam bergaya stiker + garis tebal. */
function Heading({ title }: { title: string }) {
  return (
    <h2
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        margin: "16px 0 10px",
      }}
    >
      <span
        style={{
          display: "inline-block",
          padding: "3px 9px",
          backgroundColor: INK,
          color: "#ffffff",
          fontFamily: MONO_STACK,
          fontSize: "9pt",
          fontWeight: 700,
          letterSpacing: 1,
          textTransform: "uppercase",
          flexShrink: 0,
        }}
      >
        {title}
      </span>
      <span style={{ flex: 1, height: 2.5, backgroundColor: INK }} />
    </h2>
  );
}

function Entry({
  title,
  org,
  period,
  children,
}: {
  title: string;
  org?: string;
  period?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      style={{
        marginBottom: 12,
        paddingLeft: 10,
        borderLeft: `3px solid ${INK}`,
        breakInside: "avoid",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "10.5pt", fontWeight: 900, color: INK, lineHeight: 1.25 }}>
            {title}
          </div>
          {org && (
            <div style={{ fontFamily: MONO_STACK, fontSize: "8.5pt", color: MUTED, marginTop: 1 }}>
              @ {org}
            </div>
          )}
        </div>
        {period && (
          <span
            style={{
              flexShrink: 0,
              padding: "1px 6px",
              border: `1.5px solid ${INK}`,
              backgroundColor: MUSTARD,
              fontFamily: MONO_STACK,
              fontSize: "7.5pt",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            {period}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

const formatPeriod = (start?: string, end?: string) => [start, end].filter(Boolean).join(" – ");

export function KupangTemplate({ data, showHeader = true, sectionOrder, language = "id" }: Props) {
  const { personal, experiences, educations, skills, languages, certificates } = data;
  const internships = data.internships || [];
  const organizations = data.organizations || [];
  const orderedSections = sectionOrder?.filter((s) => s.id !== "ats") || DEFAULT_SECTION_ORDER;
  const sideSections = orderedSections.filter((s) => SIDE_SECTION_IDS.includes(s.id));
  const contact = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.website,
  ].filter(Boolean);

  const renderMain = (sectionId: string) => {
    switch (sectionId) {
      case "personal":
        if (!personal.summary) return null;
        return (
          <section key="personal">
            <Heading title={t(language, "aboutMe")} />
            <BrutBox bg={CORAL_SOFT} offset={4} innerStyle={{ padding: "10px 12px" }}>
              <p
                style={{
                  margin: 0,
                  fontSize: "9.5pt",
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                  textAlign: personal.summaryAlign || "left",
                  color: TEXT,
                }}
              >
                {personal.summary}
              </p>
            </BrutBox>
          </section>
        );

      case "experience":
        if (experiences.length === 0) return null;
        return (
          <section key="experience">
            <Heading title={t(language, "workExperience")} />
            {experiences.map((e) => (
              <Entry
                key={e.id}
                title={e.position}
                org={[e.company, e.location].filter(Boolean).join(" · ")}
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
            <Heading title={t(language, "education")} />
            {educations.map((ed) => (
              <Entry
                key={ed.id}
                title={ed.school}
                org={[ed.degree, ed.field].filter(Boolean).join(" ")}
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
            <Heading title={t(language, "internship")} />
            {internships.map((item) => (
              <Entry
                key={item.id}
                title={item.position}
                org={[item.company, item.location].filter(Boolean).join(" · ")}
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
            <Heading title={t(language, "organization")} />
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

      default:
        return null;
    }
  };

  const renderSide = (sectionId: string) => {
    switch (sectionId) {
      case "skills": {
        if (skills.length === 0) return null;
        const leveled = skills.some((s) => s.level);
        return (
          <section key="skills">
            <Heading title={t(language, "skills")} />
            {leveled ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {skills.map((s) => {
                  const steps = s.level ? SKILL_LEVEL_STEPS[s.level] : 0;
                  return (
                    <div
                      key={s.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span style={{ fontSize: "9pt", fontWeight: 700, color: INK }}>{s.name}</span>
                      {steps > 0 && (
                        <span style={{ display: "flex", gap: 2, flexShrink: 0 }}>
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              style={{
                                width: 8,
                                height: 8,
                                border: `1.5px solid ${INK}`,
                                backgroundColor: step <= steps ? INK : "#ffffff",
                              }}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {skills.map((s, i) => (
                  <span
                    key={s.id}
                    style={{
                      padding: "2px 7px",
                      border: `1.5px solid ${INK}`,
                      backgroundColor: CHIP_COLORS[i % CHIP_COLORS.length],
                      fontSize: "8.5pt",
                      fontWeight: 700,
                      color: INK,
                    }}
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </section>
        );
      }

      case "languages":
        if (languages.length === 0) return null;
        return (
          <section key="languages">
            <Heading title={t(language, "languages")} />
            {languages.map((l) => (
              <div
                key={l.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 6,
                  marginBottom: 4,
                  fontSize: "9pt",
                }}
              >
                <span style={{ fontWeight: 700, color: INK }}>{l.name}</span>
                {l.level && (
                  <span style={{ fontFamily: MONO_STACK, fontSize: "8pt", color: MUTED }}>
                    {l.level}
                  </span>
                )}
              </div>
            ))}
          </section>
        );

      case "certificate":
        if (certificates.length === 0) return null;
        return (
          <section key="certificate">
            <Heading title={t(language, "certificates")} />
            {certificates.map((c, i) => (
              <BrutBox
                key={c.id}
                bg={CHIP_COLORS[(i + 2) % CHIP_COLORS.length]}
                offset={3}
                style={{ marginBottom: 9 }}
                innerStyle={{ padding: "6px 8px" }}
              >
                <div style={{ fontSize: "8.5pt", fontWeight: 800, color: INK, lineHeight: 1.35 }}>
                  {c.name}
                </div>
                {(c.issuer || c.date) && (
                  <div style={{ fontFamily: MONO_STACK, fontSize: "7.5pt", color: "#333333" }}>
                    {[c.issuer, c.date].filter(Boolean).join(" · ")}
                  </div>
                )}
              </BrutBox>
            ))}
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ color: TEXT }}>
      {showHeader && (
        <BrutBox bg={MUSTARD} offset={6} border={2.5} innerStyle={{ padding: "18px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              {personal.headline && (
                <span
                  style={{
                    display: "inline-block",
                    padding: "3px 9px",
                    marginBottom: 10,
                    border: `2px solid ${INK}`,
                    backgroundColor: CORAL,
                    fontFamily: MONO_STACK,
                    fontSize: "8.5pt",
                    fontWeight: 700,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    color: INK,
                  }}
                >
                  {personal.headline}
                </span>
              )}
              <h1
                style={{
                  margin: 0,
                  fontSize: "27pt",
                  fontWeight: 900,
                  lineHeight: 0.98,
                  letterSpacing: -0.8,
                  textTransform: "uppercase",
                  color: INK,
                }}
              >
                {personal.fullName || "Nama Lengkap"}
              </h1>
              {contact.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 12 }}>
                  {contact.map((value) => (
                    <span
                      key={value}
                      style={{
                        padding: "2px 7px",
                        border: `1.5px solid ${INK}`,
                        backgroundColor: "#ffffff",
                        fontFamily: MONO_STACK,
                        fontSize: "7.5pt",
                        color: INK,
                        wordBreak: "break-word",
                      }}
                    >
                      {value}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div style={{ transform: "rotate(3deg)", flexShrink: 0 }}>
              <BrutBox bg={SKY} offset={4} border={2.5} style={{ marginBottom: 4 }}>
                {personal.photoUrl ? (
                  <img
                    src={personal.photoUrl}
                    alt="Profile"
                    style={{ display: "block", width: 96, height: 104, objectFit: "cover" }}
                  />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 78,
                      height: 78,
                      fontSize: "24pt",
                      fontWeight: 900,
                      color: INK,
                    }}
                  >
                    {initialsOf(personal.fullName || "")}
                  </div>
                )}
              </BrutBox>
            </div>
          </div>
        </BrutBox>
      )}

      <div style={{ display: "flex", alignItems: "flex-start", gap: 20, marginTop: 4 }}>
        <main style={{ flex: 1, minWidth: 0 }}>
          {orderedSections
            .filter((s) => MAIN_SECTION_IDS.includes(s.id))
            .map((s) => renderMain(s.id))}
        </main>
        {sideSections.length > 0 && (
          <aside style={{ width: "32%", flexShrink: 0 }}>
            {sideSections.map((s) => renderSide(s.id))}
          </aside>
        )}
      </div>
    </div>
  );
}

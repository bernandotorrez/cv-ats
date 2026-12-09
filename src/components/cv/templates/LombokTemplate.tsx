import type { CvData, CvSkill } from "@/lib/cv-types";
import { t, type CvUiLang } from "@/lib/cv-translations";
import { Globe, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import type { SectionDef } from "../editor/SectionsNav";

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

const NAVY = "#1d2b53";
const NAVY_SOFT = "#c9d1ec";
const CORAL = "#ff7a59";
const CORAL_DARK = "#c2410c";
const CORAL_SOFT = "#fff0eb";
const TEXT = "#334155";
const MUTED = "#64748b";
const RULE = "#e2e8f0";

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
              style={{ margin: 0, paddingLeft: 12, textIndent: -12, textAlign: align || "left" }}
            >
              <span style={{ color: CORAL_DARK, fontWeight: 700 }}>›</span> {bullet[1]}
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

function MainHeading({ title }: { title: string }) {
  return (
    <h2
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        margin: "16px 0 9px",
        fontSize: "11pt",
        fontWeight: 800,
        color: NAVY,
        textTransform: "uppercase",
        letterSpacing: 1.4,
      }}
    >
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: 2,
          backgroundColor: CORAL,
          transform: "rotate(45deg)",
          flexShrink: 0,
        }}
      />
      <span style={{ flexShrink: 0 }}>{title}</span>
      <span style={{ flex: 1, height: 1.5, backgroundColor: RULE }} />
    </h2>
  );
}

function SideHeading({ title }: { title: string }) {
  return (
    <h3
      style={{
        margin: "16px 0 8px",
        fontSize: "9.5pt",
        fontWeight: 800,
        color: NAVY,
        textTransform: "uppercase",
        letterSpacing: 1.6,
      }}
    >
      {title}
      <span
        style={{
          display: "block",
          marginTop: 4,
          width: 26,
          height: 3,
          borderRadius: 2,
          backgroundColor: CORAL,
        }}
      />
    </h3>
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
    <div style={{ marginBottom: 12, breakInside: "avoid" }}>
      {period && (
        <span
          style={{
            display: "inline-block",
            padding: "1px 8px",
            borderRadius: 999,
            backgroundColor: CORAL_SOFT,
            color: CORAL_DARK,
            fontSize: "8pt",
            fontWeight: 700,
            letterSpacing: 0.3,
          }}
        >
          {period}
        </span>
      )}
      <div
        style={{
          marginTop: period ? 4 : 0,
          fontSize: "10.5pt",
          fontWeight: 800,
          color: NAVY,
          lineHeight: 1.3,
        }}
      >
        {title}
      </div>
      {org && <div style={{ fontSize: "9pt", fontWeight: 600, color: MUTED }}>{org}</div>}
      {children}
    </div>
  );
}

const formatPeriod = (start?: string, end?: string) => [start, end].filter(Boolean).join(" – ");

export function LombokTemplate({ data, showHeader = true, sectionOrder, language = "id" }: Props) {
  const { personal, experiences, educations, skills, languages, certificates } = data;
  const internships = data.internships || [];
  const organizations = data.organizations || [];
  const orderedSections = sectionOrder?.filter((s) => s.id !== "ats") || DEFAULT_SECTION_ORDER;

  const contactItems = [
    { key: "phone", icon: Phone, value: personal.phone },
    { key: "email", icon: Mail, value: personal.email },
    { key: "location", icon: MapPin, value: personal.location },
    { key: "linkedin", icon: Linkedin, value: personal.linkedin },
    { key: "website", icon: Globe, value: personal.website },
  ].filter((item) => item.value);

  const renderMainSection = (sectionId: string) => {
    switch (sectionId) {
      case "personal":
        if (!personal.summary) return null;
        return (
          <section key="personal">
            <MainHeading title={t(language, "aboutMe")} />
            <p
              style={{
                margin: 0,
                fontSize: "9.5pt",
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
                textAlign: personal.summaryAlign || "left",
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
            <MainHeading title={t(language, "workExperience")} />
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
            <MainHeading title={t(language, "education")} />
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
            <MainHeading title={t(language, "internship")} />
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
            <MainHeading title={t(language, "organization")} />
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

  const renderSideSection = (sectionId: string) => {
    switch (sectionId) {
      case "skills":
        if (skills.length === 0) return null;
        return (
          <section key="skills">
            <SideHeading title={t(language, "skills")} />
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {skills.map((s) => {
                const steps = s.level ? SKILL_LEVEL_STEPS[s.level] : 0;
                return (
                  <div key={s.id}>
                    <div style={{ fontSize: "9pt", fontWeight: 600, color: NAVY }}>{s.name}</div>
                    {steps > 0 && (
                      <div style={{ display: "flex", gap: 3, marginTop: 3 }}>
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            style={{
                              flex: 1,
                              height: 4,
                              borderRadius: 2,
                              backgroundColor: step <= steps ? CORAL : RULE,
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );

      case "languages":
        if (languages.length === 0) return null;
        return (
          <section key="languages">
            <SideHeading title={t(language, "languages")} />
            {languages.map((l) => (
              <div
                key={l.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 8,
                  fontSize: "9pt",
                  marginBottom: 4,
                }}
              >
                <span style={{ fontWeight: 600, color: NAVY }}>{l.name}</span>
                {l.level && <span style={{ color: MUTED }}>{l.level}</span>}
              </div>
            ))}
          </section>
        );

      case "certificate":
        if (certificates.length === 0) return null;
        return (
          <section key="certificate">
            <SideHeading title={t(language, "certificates")} />
            {certificates.map((c) => (
              <div
                key={c.id}
                style={{
                  marginBottom: 7,
                  paddingLeft: 8,
                  borderLeft: `3px solid ${CORAL}`,
                  fontSize: "8.5pt",
                  lineHeight: 1.45,
                  breakInside: "avoid",
                }}
              >
                <div style={{ fontWeight: 700, color: NAVY }}>{c.name}</div>
                {(c.issuer || c.date) && (
                  <div style={{ color: MUTED }}>
                    {[c.issuer, c.date].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>
            ))}
          </section>
        );

      default:
        return null;
    }
  };

  const sideSections = orderedSections.filter((s) => SIDE_SECTION_IDS.includes(s.id));

  return (
    <div style={{ color: TEXT }}>
      {showHeader && (
        <header
          style={{
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "20px 22px",
            borderRadius: 14,
            backgroundColor: NAVY,
            color: "#ffffff",
          }}
        >
          {/* Ornamen sudut */}
          <span
            style={{
              position: "absolute",
              right: -38,
              top: -38,
              width: 120,
              height: 120,
              borderRadius: "50%",
              border: `14px solid ${CORAL}`,
              opacity: 0.18,
            }}
          />
          <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontSize: "24pt",
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: -0.4,
              }}
            >
              {personal.fullName || "Nama Lengkap"}
            </h1>
            {personal.headline && (
              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: "9.5pt",
                  fontWeight: 700,
                  color: CORAL,
                  textTransform: "uppercase",
                  letterSpacing: 2.2,
                }}
              >
                {personal.headline}
              </p>
            )}
            {contactItems.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  columnGap: 14,
                  rowGap: 4,
                  marginTop: 12,
                }}
              >
                {contactItems.map(({ key, icon: Icon, value }) => (
                  <span
                    key={key}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: "8.5pt",
                      color: NAVY_SOFT,
                      wordBreak: "break-word",
                    }}
                  >
                    <Icon size={11} color={CORAL} style={{ flexShrink: 0 }} />
                    {value}
                  </span>
                ))}
              </div>
            )}
          </div>
          {personal.photoUrl ? (
            <img
              src={personal.photoUrl}
              alt="Profile"
              style={{
                position: "relative",
                width: 96,
                height: 96,
                borderRadius: "50%",
                objectFit: "cover",
                border: `3px solid ${CORAL}`,
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 72,
                height: 72,
                borderRadius: 18,
                backgroundColor: CORAL,
                color: NAVY,
                fontSize: "20pt",
                fontWeight: 800,
                flexShrink: 0,
                transform: "rotate(-4deg)",
              }}
            >
              {initialsOf(personal.fullName || "")}
            </div>
          )}
        </header>
      )}

      <div style={{ display: "flex", alignItems: "flex-start", gap: 20, marginTop: 4 }}>
        <main style={{ flex: 1, minWidth: 0 }}>
          {orderedSections
            .filter((s) => MAIN_SECTION_IDS.includes(s.id))
            .map((s) => renderMainSection(s.id))}
        </main>
        {sideSections.length > 0 && (
          <aside
            style={{
              width: "31%",
              flexShrink: 0,
              paddingLeft: 16,
              borderLeft: `1.5px solid ${RULE}`,
              boxSizing: "border-box",
            }}
          >
            {sideSections.map((s) => renderSideSection(s.id))}
          </aside>
        )}
      </div>
    </div>
  );
}

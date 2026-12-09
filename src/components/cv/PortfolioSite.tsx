import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  Check,
  Copy,
  Download,
  Globe,
  GraduationCap,
  Languages,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { WhatsAppShare } from "@/components/share/WhatsAppShare";
import { CvPreview, cvPrintStyles } from "@/components/cv/CvPreview";
import "@/components/cv/portfolio.css";
import { supabase } from "@/integrations/supabase/client";
import { downloadPdf } from "@/lib/cv-export";
import { type CvData, type CvExperience, type TemplateId } from "@/lib/cv-types";
import {
  formatExperience,
  projectUrl,
  publicPortfolioUrl,
  shortBio,
  totalExperienceMonths,
  type PortfolioProject,
  type PortfolioTheme,
} from "@/lib/portfolio";

type Props = {
  cvData: CvData;
  title: string;
  projects: PortfolioProject[];
  templateId: TemplateId;
  theme?: PortfolioTheme;
  publication?: {
    token: string;
    cvShareToken?: string | null;
    updated: string;
    cvId: string;
    userId: string | null;
  };
};

export function PortfolioSite({
  cvData,
  title,
  templateId,
  projects,
  theme = "hutan",
  publication,
}: Props) {
  const { personal } = cvData;
  const fullName = personal.fullName;
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const shareUrl = publication ? publicPortfolioUrl(publication.token, fullName) : "";
  const featuredProjects = projects.filter((project) => project.title.trim());
  const name = fullName || title || "Portofolio";
  const initials = name
    .trim()
    .split(/\s+/)
    .filter((_, i, parts) => i === 0 || i === parts.length - 1)
    .map((part) => Array.from(part)[0])
    .join("");
  const topSkills = cvData.skills.slice(0, 12);
  const featuredExperiences = cvData.experiences.slice(0, 3);
  const contactLinks = getContactLinks(cvData);
  const facts = getQuickFacts(cvData);
  const bio = personal.summary?.trim();
  const heroBio = shortBio(bio);
  const experience = formatExperience(totalExperienceMonths(cvData.experiences));
  const showAbout = Boolean((bio && heroBio.truncated) || facts.length > 0);

  const handlePrint = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadPdf(cvData, `${fullName || title || "CV"}.pdf`);
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Gagal membuat file PDF. Coba lagi sebentar.");
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      toast.error("Salin tautan dari kolom alamat browser.");
      return;
    }
    setCopied(true);
    toast.success("Link portfolio disalin");
    if (publication?.userId)
      void (supabase as any).from("cv_analytics").insert({
        cv_id: publication.cvId,
        user_id: publication.userId,
        event_type: "share_link",
      });
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="folio" data-theme={theme}>
      <style>{cvPrintStyles}</style>
      {publication && (
        <header className="folio-bar print:hidden">
          <div className="folio-wrap folio-bar-inner">
            <Link to="/" className="folio-brand">
              <img src="/apple-touch-icon.png" alt="" width={32} height={32} /> CV Pintar
            </Link>
            <nav aria-label="Bagian portofolio">
              {showAbout && <a href="#tentang">Tentang</a>}
              {featuredProjects.length > 0 && <a href="#karya">Karya</a>}
              {contactLinks.length > 0 && <a href="#kontak">Kontak</a>}
              {publication.cvShareToken && (
                <Link to="/share/$token" params={{ token: publication.cvShareToken }}>
                  CV lengkap <ArrowUpRight aria-hidden="true" />
                </Link>
              )}
            </nav>
          </div>
        </header>
      )}
      <section className="folio-hero print:hidden" aria-labelledby="profile-name">
        <div className="folio-wrap folio-hero-inner">
          <div className="folio-portrait">
            {personal.photoUrl ? (
              <img src={personal.photoUrl} alt={`Foto ${name}`} />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>
          <div className="folio-hero-text">
            <p className="folio-kicker">Portofolio</p>
            <h1 id="profile-name">{name}</h1>
            {personal.headline && <p className="folio-role">{personal.headline}</p>}
            {heroBio.text && <p className="folio-hero-bio">{heroBio.text}</p>}
            {(personal.phone || personal.email || personal.location) && (
              <ul className="folio-hero-contact" aria-label="Kontak">
                {personal.phone && (
                  <li>
                    <a href={`tel:${personal.phone.replace(/[^\d+]/g, "")}`}>
                      <Phone aria-hidden="true" />
                      {personal.phone}
                    </a>
                  </li>
                )}
                {personal.email && (
                  <li>
                    <a href={`mailto:${personal.email}`}>
                      <Mail aria-hidden="true" />
                      {personal.email}
                    </a>
                  </li>
                )}
                {personal.location && (
                  <li>
                    <span>
                      <MapPin aria-hidden="true" />
                      {personal.location}
                    </span>
                  </li>
                )}
              </ul>
            )}
            {(experience || featuredProjects.length > 0) && (
              <dl className="folio-stats">
                {experience && (
                  <div>
                    <dt>Pengalaman kerja</dt>
                    <dd>
                      {experience.value} <span>{experience.unit}</span>
                    </dd>
                  </div>
                )}
                {cvData.experiences.length > 0 && (
                  <div>
                    <dt>Perusahaan</dt>
                    <dd>
                      {
                        new Set(cvData.experiences.map((e) => e.company.trim()).filter(Boolean))
                          .size
                      }
                    </dd>
                  </div>
                )}
                {featuredProjects.length > 0 && (
                  <div>
                    <dt>Karya</dt>
                    <dd>{featuredProjects.length}</dd>
                  </div>
                )}
              </dl>
            )}
            <div className="folio-actions">
              {featuredProjects.length > 0 && (
                <a className="folio-primary" href="#karya">
                  Lihat karya <ArrowRight aria-hidden="true" />
                </a>
              )}
              {publication && (
                <button
                  type="button"
                  className="folio-secondary"
                  onClick={handlePrint}
                  disabled={downloading}
                >
                  {downloading ? <Loader2 aria-hidden="true" /> : <Download aria-hidden="true" />}
                  {downloading ? "Menyiapkan PDF…" : "Unduh CV"}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {showAbout && (
        <section
          id="tentang"
          tabIndex={-1}
          className="folio-about print:hidden"
          aria-labelledby="about-title"
        >
          <div className="folio-wrap folio-about-inner">
            <h2 className="folio-heading" id="about-title">
              Tentang saya
            </h2>
            <div className="min-w-0">
              {bio && heroBio.truncated && <p className="folio-bio">{bio}</p>}
              {facts.length > 0 && (
                <dl className="folio-facts">
                  {facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="folio-wrap folio-body print:hidden">
        <div className="min-w-0 space-y-14">
          {featuredProjects.length > 0 && (
            <section id="karya" aria-labelledby="works-title" tabIndex={-1}>
              <h2 className="folio-heading" id="works-title">
                Karya pilihan
              </h2>
              <div className="folio-works">
                {featuredProjects.map((project, index) => {
                  const href = projectUrl(project.url);
                  const meta = [project.role, project.year].filter((value) => value.trim());
                  return (
                    <article key={project.id} className="folio-work">
                      <span className="folio-work-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        {meta.length > 0 && <p className="folio-work-meta">{meta.join(" · ")}</p>}
                        <h3>
                          {href ? (
                            <a
                              href={href}
                              target={publication ? undefined : "_blank"}
                              rel={publication ? undefined : "noopener noreferrer"}
                            >
                              {project.title}
                              <ArrowUpRight aria-hidden="true" />
                            </a>
                          ) : (
                            project.title
                          )}
                        </h3>
                        {project.description && (
                          <p className="folio-work-desc">{project.description}</p>
                        )}
                        {project.tags.length > 0 && (
                          <ul className="folio-tags" aria-label={`Tag ${project.title}`}>
                            {project.tags.map((tag) => (
                              <li key={tag}>{tag}</li>
                            ))}
                          </ul>
                        )}
                        {href && (
                          <small className="folio-work-host">
                            {new URL(href).hostname.replace(/^www\./, "")}
                          </small>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {topSkills.length > 0 && (
            <PortfolioSection icon={Sparkles} title="Keahlian utama">
              <ul className="folio-tags folio-skills">
                {topSkills.map((skill) => (
                  <li key={skill.id}>
                    {skill.name}
                    {skill.level ? <span> · {skill.level}</span> : null}
                  </li>
                ))}
              </ul>
            </PortfolioSection>
          )}

          {featuredExperiences.length > 0 && (
            <PortfolioSection icon={BriefcaseBusiness} title="Pengalaman pilihan">
              <div className="space-y-4">
                {featuredExperiences.map((experience) => (
                  <ExperienceCard key={experience.id} experience={experience} />
                ))}
              </div>
            </PortfolioSection>
          )}

          {cvData.educations.length > 0 && (
            <PortfolioSection icon={GraduationCap} title="Pendidikan">
              <div className="folio-grid">
                {cvData.educations.map((education) => (
                  <div key={education.id} className="folio-card">
                    <p className="folio-card-title">{education.school}</p>
                    <p className="folio-muted">
                      {[education.degree, education.field].filter(Boolean).join(" - ")}
                    </p>
                    <p className="folio-date">
                      {formatDateRange(education.startDate, education.endDate)}
                    </p>
                  </div>
                ))}
              </div>
            </PortfolioSection>
          )}

          {(cvData.certificates.length > 0 || cvData.languages.length > 0) && (
            <PortfolioSection icon={Award} title="Sertifikat & bahasa">
              <div className="folio-grid">
                {cvData.certificates.map((certificate) => (
                  <div key={certificate.id} className="folio-card">
                    <Award className="folio-card-icon" aria-hidden />
                    <p className="folio-card-title">{certificate.name}</p>
                    <p className="folio-muted">{certificate.issuer}</p>
                    {certificate.date && <p className="folio-date">{certificate.date}</p>}
                  </div>
                ))}
                {cvData.languages.map((language) => (
                  <div key={language.id} className="folio-card">
                    <Languages className="folio-card-icon" aria-hidden />
                    <p className="folio-card-title">{language.name}</p>
                    <p className="folio-muted">{language.level}</p>
                  </div>
                ))}
              </div>
            </PortfolioSection>
          )}
        </div>

        {(contactLinks.length > 0 || publication) && (
          <aside className="folio-aside">
            {contactLinks.length > 0 && (
              <section id="kontak" tabIndex={-1}>
                <h2>Kontak</h2>
                {contactLinks.map((contact) => (
                  <a
                    className="folio-contact"
                    key={contact.label}
                    href={contact.href}
                    {...(contact.external && { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    <contact.icon aria-hidden="true" />
                    {contact.label}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                ))}
              </section>
            )}
            {publication && (
              <section>
                <h2>Bagikan portofolio</h2>
                <div className="folio-share">
                  <button type="button" className="folio-btn" onClick={handleCopyShareLink}>
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copied ? "Tersalin" : "Salin tautan"}
                  </button>
                  <WhatsAppShare portfolio shareUrl={shareUrl} fullName={fullName} />
                </div>
                <p className="folio-updated">Diperbarui {formatDate(publication.updated)}</p>
              </section>
            )}
          </aside>
        )}
      </div>
      {publication && (
        <footer className="folio-wrap folio-footer print:hidden">
          <span>{name}</span>
          <Link to="/register">
            Buat portofolio di CV Pintar <ArrowUpRight aria-hidden="true" />
          </Link>
        </footer>
      )}
      {publication && (
        <div className="hidden print:block">
          <div className="cv-print-area">
            <CvPreview data={cvData} template={templateId} />
          </div>
        </div>
      )}
    </div>
  );
}

function PortfolioSection({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="folio-section">
      <div className="folio-section-head">
        <span className="folio-section-icon">
          <Icon aria-hidden />
        </span>
        <h2 className="folio-heading">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ExperienceCard({ experience }: { experience: CvExperience }) {
  return (
    <article className="folio-card">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="folio-card-title folio-card-title-lg">{experience.position}</h3>
          <p className="folio-accent-text">{experience.company}</p>
          {experience.location && <p className="folio-muted">{experience.location}</p>}
        </div>
        <span className="folio-pill">
          {formatDateRange(
            experience.startDate,
            experience.current ? "Sekarang" : experience.endDate,
          )}
        </span>
      </div>
      {Boolean(experience.description) && <DescriptionBlock text={experience.description} />}
    </article>
  );
}

function getQuickFacts(data: CvData) {
  const facts: { label: string; value: string }[] = [];
  const current = data.experiences.find((item) => item.current) ?? data.experiences[0];
  if (current?.position)
    facts.push({
      label: current.current ? "Saat ini" : "Terakhir",
      value: [current.position, current.company].filter(Boolean).join(" di "),
    });
  const education = data.educations[0];
  if (education?.school)
    facts.push({
      label: "Pendidikan",
      value: [education.degree, education.school].filter(Boolean).join(", "),
    });
  if (data.languages.length > 0)
    facts.push({
      label: "Bahasa",
      value: data.languages
        .map((language) => language.name)
        .filter(Boolean)
        .join(", "),
    });
  return facts.filter((fact) => fact.value.trim());
}

function DescriptionBlock({ text }: { text: unknown }) {
  const rawText = normalizeDescription(text);
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  if (lines.length <= 1) {
    return <p className="folio-desc">{rawText}</p>;
  }

  const normalized = lines.map((line) => line.replace(/^[-•*]\s*/, "").replace(/^\d+[.)]\s*/, ""));
  const isNumbered = lines.every((line) => /^\d+[.)]\s+/.test(line));
  const ListTag = isNumbered ? "ol" : "ul";

  return (
    <ListTag className={`folio-desc ${isNumbered ? "list-decimal" : "list-disc"} space-y-1.5 pl-5`}>
      {normalized.map((line, index) => (
        <li key={`${line}-${index}`}>{line}</li>
      ))}
    </ListTag>
  );
}

function normalizeDescription(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value
      .map((item) => normalizeDescription(item))
      .filter(Boolean)
      .join("\n");
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.description === "string") return record.description;
    if (typeof record.text === "string") return record.text;
    if (typeof record.value === "string") return record.value;
    if (typeof record.content === "string") return record.content;
    return Object.values(record)
      .map((item) => normalizeDescription(item))
      .filter(Boolean)
      .join("\n");
  }
  return value == null ? "" : String(value);
}

function getContactLinks(data: CvData) {
  const links: { icon: LucideIcon; label: string; href: string; external?: boolean }[] = [];
  if (data.personal.email) {
    links.push({ icon: Mail, label: "Email", href: `mailto:${data.personal.email}` });
  }
  if (data.personal.phone) {
    links.push({ icon: Phone, label: "Telepon", href: `tel:${data.personal.phone}` });
  }
  const linkedin = normalizeUrl(data.personal.linkedin);
  if (linkedin) {
    links.push({ icon: Linkedin, label: "LinkedIn", href: linkedin, external: true });
  }
  const website = normalizeUrl(data.personal.website);
  if (website) {
    links.push({ icon: Globe, label: "Website", href: website, external: true });
  }
  return links;
}

function normalizeUrl(value?: string) {
  if (!value) return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function formatDate(value?: string) {
  if (!value) return "Belum tersedia";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateRange(start?: string, end?: string) {
  return [start, end].filter(Boolean).join(" - ") || "Periode tidak dicantumkan";
}

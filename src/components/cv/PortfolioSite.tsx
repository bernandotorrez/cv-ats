import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  Check,
  Copy,
  Download,
  FileText,
  Globe,
  GraduationCap,
  Languages,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { WhatsAppShare } from "@/components/share/WhatsAppShare";
import { CvPreview, cvPrintStyles } from "@/components/cv/CvPreview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import "@/components/cv/portfolio.css";
import { supabase } from "@/integrations/supabase/client";
import { downloadPdf } from "@/lib/cv-export";
import { type CvData, type CvExperience, type TemplateId } from "@/lib/cv-types";
import { projectUrl, publicCvUrl, type PortfolioProject } from "@/lib/portfolio";

type Props = {
  cvData: CvData;
  title: string;
  projects: PortfolioProject[];
  templateId: TemplateId;
  publication?: {
    token: string;
    cvShareToken?: string | null;
    updated: string;
    cvId: string;
    userId: string | null;
  };
};

export function PortfolioSite({ cvData, title, templateId, projects, publication }: Props) {
  const fullName = cvData.personal.fullName;
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const shareUrl = publication ? publicCvUrl("portfolio", publication.token) : "";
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
    <div className="folio">
      <style>{cvPrintStyles}</style>
      {publication && (
        <header className="folio-bar print:hidden">
          <div className="folio-wrap folio-bar-inner">
            <Link to="/" className="folio-brand">
              <FileText aria-hidden="true" /> CV Pintar
            </Link>
            <nav aria-label="Bagian portofolio">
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
          <div>
            <p className="folio-kicker">Portofolio</p>
            <h1 id="profile-name">{name}</h1>
            {cvData.personal.headline && <p className="folio-role">{cvData.personal.headline}</p>}
            {cvData.personal.location && (
              <p className="folio-location">
                <MapPin aria-hidden="true" />
                {cvData.personal.location}
              </p>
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
          <div className="folio-portrait" aria-hidden="true">
            {cvData.personal.photoUrl ? (
              <img src={cvData.personal.photoUrl} alt="" />
            ) : (
              <span>{initials}</span>
            )}
          </div>
        </div>
      </section>
      <div className="folio-wrap folio-body print:hidden">
        <div className="min-w-0 space-y-9">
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
                        {project.description && <p>{project.description}</p>}
                        {project.tags.length > 0 && (
                          <ul className="folio-tags" aria-label={`Tag ${project.title}`}>
                            {project.tags.map((tag) => (
                              <li key={tag}>{tag}</li>
                            ))}
                          </ul>
                        )}
                        {href && <small>{new URL(href).hostname.replace(/^www\./, "")}</small>}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
          {cvData.personal.summary && (
            <section>
              <h2 className="folio-heading">Tentang saya</h2>
              <p className="folio-summary">{cvData.personal.summary}</p>
            </section>
          )}
          {topSkills.length > 0 && (
            <PortfolioSection icon={Award} title="Keahlian utama">
              <div className="flex flex-wrap gap-2">
                {topSkills.map((skill) => (
                  <Badge key={skill.id} variant="outline" className="rounded-full px-3 py-1">
                    {skill.name}
                    {skill.level ? ` - ${skill.level}` : ""}
                  </Badge>
                ))}
              </div>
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
              <div className="grid gap-3 sm:grid-cols-2">
                {cvData.educations.map((education) => (
                  <div key={education.id} className="rounded-lg border border-border bg-card p-4">
                    <p className="font-semibold text-foreground">{education.school}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[education.degree, education.field].filter(Boolean).join(" - ")}
                    </p>
                    <p className="mt-2 text-xs font-medium text-primary">
                      {formatDateRange(education.startDate, education.endDate)}
                    </p>
                  </div>
                ))}
              </div>
            </PortfolioSection>
          )}

          {(cvData.certificates.length > 0 || cvData.languages.length > 0) && (
            <PortfolioSection icon={BadgeIcon} title="Sertifikat & bahasa">
              <div className="grid gap-3 sm:grid-cols-2">
                {cvData.certificates.map((certificate) => (
                  <div key={certificate.id} className="rounded-lg border border-border bg-card p-4">
                    <Award className="h-4 w-4 text-primary" aria-hidden />
                    <p className="mt-3 font-semibold text-foreground">{certificate.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{certificate.issuer}</p>
                    {certificate.date && (
                      <p className="mt-2 text-xs font-medium text-primary">{certificate.date}</p>
                    )}
                  </div>
                ))}
                {cvData.languages.map((language) => (
                  <div key={language.id} className="rounded-lg border border-border bg-card p-4">
                    <Languages className="h-4 w-4 text-primary" aria-hidden />
                    <p className="mt-3 font-semibold text-foreground">{language.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{language.level}</p>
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
                  <a className="folio-contact" key={contact.label} href={contact.href}>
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
                  <Button variant="outline" onClick={handleCopyShareLink}>
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copied ? "Tersalin" : "Salin tautan"}
                  </Button>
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
      <div className="mb-5 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="folio-heading">{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}

function ExperienceCard({ experience }: { experience: CvExperience }) {
  return (
    <article className="rounded-lg border border-border bg-background p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-foreground">{experience.position}</h3>
          <p className="mt-1 text-sm font-semibold text-primary">{experience.company}</p>
          {experience.location && (
            <p className="mt-1 text-xs text-muted-foreground">{experience.location}</p>
          )}
        </div>
        <Badge variant="secondary" className="w-fit">
          {formatDateRange(
            experience.startDate,
            experience.current ? "Sekarang" : experience.endDate,
          )}
        </Badge>
      </div>
      {Boolean(experience.description) && <DescriptionBlock text={experience.description} />}
    </article>
  );
}

function DescriptionBlock({ text }: { text: unknown }) {
  const rawText = normalizeDescription(text);
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  if (lines.length <= 1) {
    return <p className="mt-4 text-sm leading-7 text-muted-foreground">{rawText}</p>;
  }

  const normalized = lines.map((line) => line.replace(/^[-•*]\s*/, "").replace(/^\d+[.)]\s*/, ""));
  const isNumbered = lines.every((line) => /^\d+[.)]\s+/.test(line));
  const ListTag = isNumbered ? "ol" : "ul";

  return (
    <ListTag
      className={
        isNumbered
          ? "mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-muted-foreground"
          : "mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground"
      }
    >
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

const BadgeIcon = Award;

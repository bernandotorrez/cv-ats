/**
 * Section beranda untuk fitur Portofolio: hook, manfaat, mockup situs yang desainnya bisa
 * diganti langsung, dan CTA. Mockup dibuat ringan dengan CSS biasa; situs aslinya
 * baru dimuat saat pengunjung membuka "Lihat contoh".
 */
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Eye,
  Link2,
  Mail,
  MapPin,
  Palette,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useState, type CSSProperties } from "react";
import { PortfolioExampleDialog } from "@/components/cv/PortfolioExampleDialog";
import { Eyebrow } from "@/components/site/marketing";
import { Button } from "@/components/ui/button";
import { PORTFOLIO_THEMES, type PortfolioTheme } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const BENEFITS = [
  {
    icon: Zap,
    title: "Jadi dari CV-mu",
    text: "Nama, foto, pengalaman, dan skill terisi otomatis. Kamu tinggal menambahkan karya.",
  },
  {
    icon: Palette,
    title: "6 desain siap pakai",
    text: "Dari editorial klasik sampai neobrutalism. Ganti kapan saja tanpa mengulang dari awal.",
  },
  {
    icon: ShieldCheck,
    title: "Privasi di tanganmu",
    text: "Pilih data yang tampil, misalnya sembunyikan nomor HP, dan putuskan sendiri apakah boleh muncul di Google.",
  },
  {
    icon: Link2,
    title: "Satu tautan dengan namamu",
    text: "Siap ditempel di CV, LinkedIn, email lamaran, atau dibagikan lewat WhatsApp.",
  },
];

/** Gaya mockup per desain, mengikuti warna & karakter tema asli di portfolio.css. */
type MockStyle = {
  bg: string;
  ink: string;
  muted: string;
  kicker: string;
  accent: string;
  accentInk: string;
  card: string;
  cardInk: string;
  border: string;
  shadow: string;
  radius: string;
  font: string;
  upper?: boolean;
  highlight?: string;
  photoRadius: string;
  grayscale?: boolean;
  pattern?: string;
};

const MOCK: Record<PortfolioTheme, MockStyle> = {
  hutan: {
    bg: "#103f35",
    ink: "#ffffff",
    muted: "#cee3d7",
    kicker: "#e2f59c",
    accent: "#e2f59c",
    accentInk: "#103f35",
    card: "#faf9f4",
    cardInk: "#163b33",
    border: "1px solid #b6c3b5",
    shadow: "none",
    radius: "14px",
    font: "Georgia, 'Times New Roman', serif",
    photoRadius: "50% 50% 12px 12px",
  },
  kertas: {
    bg: "#ffffff",
    ink: "#111111",
    muted: "#4a4a4a",
    kicker: "#c2410c",
    accent: "#111111",
    accentInk: "#ffffff",
    card: "#ffffff",
    cardInk: "#111111",
    border: "2px solid #111111",
    shadow: "none",
    radius: "0px",
    font: "inherit",
    photoRadius: "0px",
    grayscale: true,
  },
  senja: {
    bg: "#fbf1e6",
    ink: "#2d1e17",
    muted: "#6b4f42",
    kicker: "#9a3b22",
    accent: "#b5482c",
    accentInk: "#ffffff",
    card: "#fffaf4",
    cardInk: "#2d1e17",
    border: "1px solid #e6cbb3",
    shadow: "0 10px 24px -14px rgb(91 35 18 / 0.45)",
    radius: "20px",
    font: "Georgia, 'Times New Roman', serif",
    photoRadius: "50%",
  },
  malam: {
    bg: "#0d1117",
    ink: "#f5f8fb",
    muted: "#b4c0cf",
    kicker: "#7cf2c3",
    accent: "#7cf2c3",
    accentInk: "#0d1117",
    card: "#161b22",
    cardInk: "#f5f8fb",
    border: "1px solid #2d3743",
    shadow: "none",
    radius: "12px",
    font: "inherit",
    photoRadius: "16px",
  },
  pop: {
    bg: "#f7d55c",
    ink: "#111111",
    muted: "#2b2b2b",
    kicker: "#111111",
    accent: "#111111",
    accentInk: "#ffffff",
    card: "#ffffff",
    cardInk: "#111111",
    border: "2px solid #111111",
    shadow: "4px 4px 0 #111111",
    radius: "0px",
    font: "inherit",
    upper: true,
    photoRadius: "0px",
  },
  retro: {
    bg: "#fdf6e3",
    ink: "#1a1a1a",
    muted: "#3d3d3d",
    kicker: "#1a1a1a",
    accent: "#ffdc58",
    accentInk: "#1a1a1a",
    card: "#fffdf6",
    cardInk: "#1a1a1a",
    border: "2px solid #1a1a1a",
    shadow: "3px 3px 0 #1a1a1a",
    radius: "10px",
    font: "inherit",
    upper: true,
    highlight: "#ffdc58",
    photoRadius: "14px",
    pattern: "radial-gradient(#1a1a1a 1px, transparent 1.2px) 0 0 / 14px 14px",
  },
};

const WORKS = [
  {
    no: "01",
    meta: "UI DESIGNER · 2025",
    title: "Redesain aplikasi kasir UMKM",
    tags: ["Figma", "Riset"],
  },
  {
    no: "02",
    meta: "RISET · 2024",
    title: "Onboarding e-KYC fintech",
    tags: ["Mobile", "Prototyping"],
  },
];

function PortfolioMockup({ theme }: { theme: PortfolioTheme }) {
  const m = MOCK[theme];
  const card: CSSProperties = {
    background: m.card,
    color: m.cardInk,
    border: m.border,
    boxShadow: m.shadow,
    borderRadius: m.radius,
  };
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-900/15"
    >
      <div className="flex items-center gap-1.5 border-b border-gray-200 bg-gray-100 px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff6b5b]" />
        <span className="size-2.5 rounded-full bg-[#f5c451]" />
        <span className="size-2.5 rounded-full bg-[#6fd08c]" />
        <span className="ml-2 min-w-0 truncate rounded-md bg-white px-2 py-0.5 text-[11px] text-gray-600">
          cvpintar.web.id/portfolio/…/sari-wulandari
        </span>
      </div>

      <div
        className="transition-colors duration-300 motion-reduce:transition-none"
        style={{ background: m.pattern ? `${m.pattern}, ${m.bg}` : m.bg, color: m.ink }}
      >
        {/* Hero: foto di kiri, teks di kanan */}
        <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-4 p-5 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-6 sm:p-7">
          <img
            src="/mentor-female.webp"
            alt=""
            width={120}
            height={120}
            loading="lazy"
            className="aspect-square w-full object-cover"
            style={{
              borderRadius: m.photoRadius,
              border: m.border.startsWith("2px") ? m.border : undefined,
              boxShadow: m.shadow,
              filter: m.grayscale ? "grayscale(1)" : undefined,
              background: "#b2ce9e",
            }}
          />
          <div className="min-w-0">
            <p
              className="text-[10px] font-bold uppercase tracking-[0.15em]"
              style={{ color: m.kicker }}
            >
              Portofolio
            </p>
            <p
              className={cn(
                "mt-1 text-xl font-bold leading-tight sm:text-2xl",
                m.upper && "uppercase tracking-tight",
              )}
              style={{ fontFamily: m.font }}
            >
              <span
                style={m.highlight ? { background: m.highlight, padding: "0 0.2em" } : undefined}
              >
                Sari Wulandari
              </span>
            </p>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: m.muted }}>
              Product Designer · UI/UX
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-semibold">
              {[
                { icon: Mail, t: "sari@email.com" },
                { icon: MapPin, t: "Bandung" },
              ].map(({ icon: Icon, t }) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2 py-1"
                  style={{
                    border: m.border.startsWith("2px") ? m.border : `1px solid ${m.muted}55`,
                    borderRadius: m.radius === "0px" ? "0px" : "999px",
                    background: m.border.startsWith("2px") ? m.card : "transparent",
                    color: m.border.startsWith("2px") ? m.cardInk : m.ink,
                  }}
                >
                  <Icon className="size-3" /> {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div
          className="grid grid-cols-3 border-y px-5 py-3 text-center sm:px-7"
          style={{ borderColor: `${m.muted}40` }}
        >
          {[
            ["5+", "tahun"],
            ["3", "perusahaan"],
            ["6", "karya"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="text-lg font-bold leading-none" style={{ fontFamily: m.font }}>
                {value}
              </p>
              <p
                className="mt-1 text-[9px] font-bold uppercase tracking-wider"
                style={{ color: m.muted }}
              >
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Karya pilihan */}
        <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7">
          {WORKS.map((work) => (
            <div key={work.no} className="p-3" style={card}>
              <p className="text-[9px] font-bold tracking-wider opacity-70">
                {work.no} · {work.meta}
              </p>
              <p className="mt-1 text-sm font-bold leading-snug" style={{ fontFamily: m.font }}>
                {work.title}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {work.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-1.5 py-0.5 text-[9px] font-semibold"
                    style={{
                      background: m.accent,
                      color: m.accentInk,
                      borderRadius: m.radius === "0px" ? "0px" : "999px",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface PortfolioShowcaseProps {
  /** Sembunyikan daftar 4 manfaat (mis. di /fitur, yang sudah merinci fiturnya di kartu). */
  showBenefits?: boolean;
  /** Latar section; sesuaikan dengan section di atas & bawahnya. */
  tone?: "gray" | "white";
}

export function PortfolioShowcase({ showBenefits = true, tone = "gray" }: PortfolioShowcaseProps) {
  const [theme, setTheme] = useState<PortfolioTheme>("hutan");
  const active = PORTFOLIO_THEMES.find((item) => item.id === theme)!;

  return (
    <section
      id="portofolio"
      aria-labelledby="portfolio-heading"
      className={cn(
        "relative overflow-hidden py-20 lg:py-28",
        tone === "gray" ? "bg-gray-50" : "bg-white",
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-10 size-[28rem] rounded-full bg-lime-100/70 blur-3xl"
      />
      {/* HP: judul → mockup → manfaat & CTA. Desktop: teks di kiri, mockup di kanan. */}
      <div className="container-page relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Eyebrow>
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" /> Baru · Portofolio online
          </Eyebrow>
          <h2
            id="portfolio-heading"
            className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-950 sm:text-4xl lg:text-5xl"
          >
            CV bilang kamu bisa. <span className="text-green-700">Portofolio membuktikannya.</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-700">
            Rekruter hanya memindai CV dalam hitungan detik. Satu tautan berisi karya nyata, entah
            desain, proyek, kampanye, kode, atau laporan, membuat namamu lebih mudah diingat
            daripada ratusan pelamar lain.
          </p>
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <PortfolioMockup theme={theme} />
          <div className="mt-5">
            <p id="portfolio-theme-label" className="text-sm font-semibold text-gray-800">
              Coba ganti desain: <span className="text-green-800">{active.name}</span>
            </p>
            <div
              role="radiogroup"
              aria-labelledby="portfolio-theme-label"
              className="mt-2 flex flex-wrap gap-2"
            >
              {PORTFOLIO_THEMES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={theme === item.id}
                  onClick={() => setTheme(item.id)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2",
                    theme === item.id
                      ? "border-green-800 bg-green-50 text-green-950"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-400",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-4 rounded-full ring-1 ring-black/10"
                    style={{
                      background: `linear-gradient(135deg, ${item.colors[0]} 50%, ${item.colors[1]} 50%)`,
                    }}
                  />
                  {item.name}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500">{active.description}</p>
          </div>
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          {showBenefits && (
            <ul className="grid gap-5 sm:grid-cols-2 lg:mt-8">
              {BENEFITS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-100 text-green-800">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-gray-950">{title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-gray-600">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className={cn("flex flex-col gap-3 sm:flex-row", showBenefits ? "mt-9" : "mt-8")}>
            <Button
              asChild
              size="lg"
              className="h-14 rounded-xl bg-green-700 px-8 text-base font-bold text-white shadow-lg shadow-green-700/25 transition-transform hover:-translate-y-0.5 hover:bg-green-800 motion-reduce:hover:translate-y-0"
            >
              <Link to="/register">
                Buat portofolio sekarang
                <ArrowRight aria-hidden="true" className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <PortfolioExampleDialog
              ctaTo="/register"
              ctaLabel="Buat portofolioku"
              trigger={
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  className="h-14 rounded-xl border-2 border-gray-300 bg-white px-8 text-base font-semibold text-gray-800 hover:border-green-700 hover:bg-green-50 hover:text-green-800"
                >
                  <Eye aria-hidden="true" className="mr-2 h-5 w-5" /> Lihat contoh situs
                </Button>
              }
            />
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Gratis menyusun portofolio dari CV-mu. Tautan publik tersedia mulai paket{" "}
            <Link to="/harga" className="font-semibold text-gray-900 underline underline-offset-2">
              Starter
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

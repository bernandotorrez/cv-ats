/**
 * FeatureCarousel — banner sorotan fitur di atas dashboard: Portofolio (baru) dan Tryout SKD.
 * Bisa digeser (swipe/drag), diklik panah kiri-kanan, atau dipilih lewat titik di bawah.
 */
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Mail,
  Phone,
  Share2,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PortfolioSite } from "@/components/cv/PortfolioSite";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { emptyCv, type CvData } from "@/lib/cv-types";
import { PORTFOLIO_THEMES, readPortfolioProjects, type PortfolioTheme } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const SLIDES = ["Portofolio", "Tryout SKD"] as const;

export function FeatureCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  const go = useCallback((index: number) => api?.scrollTo(index), [api]);

  return (
    <section aria-roledescription="carousel" aria-label="Sorotan fitur" className="relative">
      <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} className="w-full">
        <CarouselContent className="-ml-0">
          <CarouselItem
            className="pl-0"
            role="group"
            aria-roledescription="slide"
            aria-label={`1 dari ${SLIDES.length}: ${SLIDES[0]}`}
          >
            <PortfolioSlide />
          </CarouselItem>
          <CarouselItem
            className="pl-0"
            role="group"
            aria-roledescription="slide"
            aria-label={`2 dari ${SLIDES.length}: ${SLIDES[1]}`}
          >
            <TryoutSlide />
          </CarouselItem>
        </CarouselContent>
      </Carousel>

      <div className="mt-3 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => api?.scrollPrev()}
          aria-label="Banner sebelumnya"
          className="grid size-11 place-items-center rounded-full border bg-card text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>
        <div className="flex items-center gap-1.5">
          {SLIDES.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => go(index)}
              aria-label={`Tampilkan banner ${label}`}
              aria-current={current === index ? "true" : undefined}
              className="grid h-11 place-items-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-full"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all motion-reduce:transition-none",
                  current === index ? "w-7 bg-primary" : "w-2 bg-gray-300",
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => api?.scrollNext()}
          aria-label="Banner berikutnya"
          className="grid size-11 place-items-center rounded-full border bg-card text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>
    </section>
  );
}

/* ───────────────────────── Slide 1: Portofolio ───────────────────────── */

function PortfolioSlide() {
  return (
    <div className="relative h-full overflow-hidden rounded-3xl bg-[#103f35] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[#e2f59c]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-10 size-80 rounded-full bg-emerald-400/10 blur-3xl"
      />
      <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-10 lg:p-10">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#e2f59c] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#103f35]">
            <Sparkles aria-hidden="true" className="size-3.5" /> Fitur baru · Portofolio
          </p>
          <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-[2.1rem]">
            CV bilang kamu bisa.
            <br />
            <span className="text-[#e2f59c]">Portofolio membuktikannya.</span>
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#d5e6dc] sm:text-base">
            Pajang karya yang pernah kamu buat dalam satu tautan yang rapi: foto, bio, total
            pengalaman, dan karya terbaikmu. Rekruter bisa melihat hasil kerjamu, bukan cuma daftar
            pengalaman.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-[#e8f2e8]">
            <li className="rounded-full border border-white/20 px-3 py-1.5">
              {PORTFOLIO_THEMES.length} desain siap pakai
            </li>
            <li className="rounded-full border border-white/20 px-3 py-1.5">Tersimpan otomatis</li>
            <li className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5">
              <Share2 aria-hidden="true" className="size-3.5" /> Bagikan via WhatsApp
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/portofolio"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#e2f59c] px-5 text-sm font-extrabold text-[#103f35] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#103f35]"
            >
              Buat portofolio <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <ExampleDialog />
          </div>
        </div>
        <PortfolioMockup />
      </div>
    </div>
  );
}

/** Miniatur situs portofolio di dalam bingkai browser. */
function PortfolioMockup() {
  return (
    <div aria-hidden="true" className="relative hidden w-full select-none lg:block">
      <div className="rotate-[1.5deg] overflow-hidden rounded-2xl border border-white/15 bg-[#faf9f4] shadow-2xl shadow-black/40">
        <div className="flex items-center gap-1.5 bg-[#0b2e27] px-3 py-2">
          <span className="size-2.5 rounded-full bg-[#ff6b5b]" />
          <span className="size-2.5 rounded-full bg-[#f5c451]" />
          <span className="size-2.5 rounded-full bg-[#6fd08c]" />
          <span className="ml-2 truncate rounded-md bg-white/10 px-2 py-0.5 text-[10px] text-white/70">
            cvpintar.web.id/portfolio/sari-wulandari
          </span>
        </div>
        <div className="flex flex-col items-center bg-[#103f35] px-4 pb-4 pt-5 text-center text-white">
          <img
            src="/mentor-female.webp"
            alt=""
            className="size-14 rounded-[50%_50%_10px_10px] bg-[#b2ce9e] object-cover"
          />
          <p className="mt-2 font-serif text-lg leading-tight">Sari Wulandari</p>
          <p className="text-[10px] text-[#cee3d7]">Product Designer · UI/UX</p>
          <div className="mt-2 flex gap-1.5 text-[9px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2 py-0.5">
              <Phone className="size-2.5 text-[#e2f59c]" /> 0812-xxxx
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2 py-0.5">
              <Mail className="size-2.5 text-[#e2f59c]" /> sari@email.com
            </span>
          </div>
          <div className="mt-3 flex divide-x divide-white/20 text-center">
            {[
              ["5+", "tahun"],
              ["3", "perusahaan"],
              ["6", "karya"],
            ].map(([value, label]) => (
              <div key={label} className="px-3">
                <p className="font-serif text-base leading-none">{value}</p>
                <p className="mt-0.5 text-[8px] uppercase tracking-wider text-[#cee3d7]">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2 p-3 text-left text-[#163b33]">
          <p className="font-serif text-sm">Karya pilihan</p>
          {[
            ["01", "UI DESIGNER · 2025", "Redesain aplikasi kasir UMKM"],
            ["02", "RISET · 2024", "Studi kasus onboarding fintech"],
          ].map(([no, meta, title]) => (
            <div key={no} className="flex gap-2 border-t border-[#b6c3b5] pt-2">
              <span className="text-[9px] font-bold text-[#4d6b5f]">{no}</span>
              <div className="min-w-0">
                <p className="text-[8px] font-bold tracking-wider text-[#2f6b4f]">{meta}</p>
                <p className="truncate font-serif text-xs">{title}</p>
                <div className="mt-1 flex gap-1">
                  {["Figma", "Riset"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#a9bba9] bg-[#f1f5ec] px-1.5 text-[8px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-3 -left-2 flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[11px] font-bold text-gray-900 shadow-lg sm:-left-4">
        {PORTFOLIO_THEMES.map((theme) => (
          <span
            key={theme.id}
            className="size-3.5 rounded-full ring-1 ring-black/10"
            style={{
              background: `linear-gradient(135deg, ${theme.colors[0]} 50%, ${theme.colors[1]} 50%)`,
            }}
          />
        ))}
        <span className="ml-0.5">{PORTFOLIO_THEMES.length} desain</span>
      </div>
    </div>
  );
}

/* ─────────────── Dialog contoh portofolio (situs asli, data contoh) ─────────────── */

const EXAMPLE_CV = {
  ...emptyCv,
  personal: {
    ...emptyCv.personal,
    fullName: "Sari Wulandari",
    headline: "Product Designer · UI/UX",
    location: "Bandung, Jawa Barat",
    email: "sari.wulandari@email.com",
    phone: "0812-3456-7890",
    linkedin: "linkedin.com/in/sariwulandari",
    photoUrl: "/mentor-female.webp",
    summary:
      "Desainer produk dengan 5 tahun pengalaman membangun aplikasi untuk UMKM dan fintech. Saya senang mengubah alur yang rumit jadi sederhana, lalu membuktikannya lewat data dan riset pengguna.",
  },
  experiences: [
    {
      id: "e1",
      company: "PT Kasir Nusantara",
      position: "Senior Product Designer",
      location: "Bandung",
      startDate: "Mar 2022",
      endDate: "",
      current: true,
      description:
        "- Memimpin redesain aplikasi kasir untuk 20 rb+ UMKM\n- Membangun design system dengan 120+ komponen",
    },
    {
      id: "e2",
      company: "Kawanua Fintech",
      position: "UI/UX Designer",
      location: "Jakarta",
      startDate: "Jan 2020",
      endDate: "Feb 2022",
      current: false,
      description: "- Merancang onboarding e-KYC dengan tingkat penyelesaian 87%",
    },
    {
      id: "e3",
      company: "Studio Rupa",
      position: "Junior Designer",
      location: "Bandung",
      startDate: "Jul 2019",
      endDate: "Des 2019",
      current: false,
      description: "",
    },
  ],
  educations: [
    {
      id: "d1",
      school: "Institut Teknologi Bandung",
      degree: "S1",
      field: "Desain Produk",
      startDate: "2015",
      endDate: "2019",
    },
  ],
  skills: [
    { id: "s1", name: "Figma", level: "Expert" },
    { id: "s2", name: "Riset pengguna", level: "Advanced" },
    { id: "s3", name: "Design system", level: "Advanced" },
    { id: "s4", name: "Prototyping", level: "Expert" },
  ],
  languages: [
    { id: "l1", name: "Indonesia", level: "Native" },
    { id: "l2", name: "Inggris", level: "Profesional" },
  ],
} as CvData;

const EXAMPLE_PROJECTS = readPortfolioProjects([
  {
    id: "p1",
    title: "Redesain aplikasi kasir UMKM",
    description:
      "Menyederhanakan alur pembayaran dari 6 langkah jadi 3. Waktu transaksi rata-rata turun 40% setelah rilis.",
    url: "https://www.behance.net",
    role: "Lead UI Designer",
    year: "2025",
    tags: ["Figma", "Riset pengguna", "Usability test"],
  },
  {
    id: "p2",
    title: "Onboarding e-KYC fintech",
    description: "Alur verifikasi identitas yang diselesaikan 87% pengguna baru.",
    url: "",
    role: "UI/UX Designer",
    year: "2023",
    tags: ["Mobile", "Prototyping"],
  },
  {
    id: "p3",
    title: "Design system Kasir Nusantara",
    description: "120+ komponen yang dipakai 4 tim produk, mempercepat rilis fitur baru.",
    url: "",
    role: "Design System",
    year: "2024",
    tags: ["Figma", "Dokumentasi"],
  },
]);

function ExampleDialog() {
  const [theme, setTheme] = useState<PortfolioTheme>("hutan");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#103f35]"
        >
          <Eye aria-hidden="true" className="size-4" /> Lihat contoh
        </button>
      </DialogTrigger>
      <DialogContent className="portfolio-preview portfolio-example max-h-[90dvh] w-[96vw] max-w-6xl gap-0 overflow-y-auto rounded-xl p-0 data-[state=closed]:animate-none data-[state=open]:animate-none">
        <DialogHeader className="sticky top-0 z-10 space-y-3 border-b bg-white p-4 text-left">
          <DialogClose
            aria-label="Tutup contoh"
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-full text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
          <div className="pr-12">
            <DialogTitle>Contoh portofolio</DialogTitle>
            <DialogDescription>
              Seperti inilah situs yang dilihat rekruter. Coba ganti desainnya.
            </DialogDescription>
          </div>
          <div role="radiogroup" aria-label="Desain contoh" className="flex flex-wrap gap-2">
            {PORTFOLIO_THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={theme === item.id}
                onClick={() => setTheme(item.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  theme === item.id
                    ? "border-green-800 bg-green-50 text-green-950"
                    : "border-gray-200 text-gray-700 hover:border-gray-400",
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
            <Link
              to="/portofolio"
              className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              Buat punyaku <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </DialogHeader>
        <PortfolioSite
          cvData={EXAMPLE_CV}
          title="Contoh"
          templateId="jakarta"
          theme={theme}
          projects={EXAMPLE_PROJECTS}
        />
      </DialogContent>
    </Dialog>
  );
}

/* ───────────────────────── Slide 2: Tryout SKD ───────────────────────── */

const SAMPLE_SCORES = [
  { label: "TWK", score: 95, max: 150, pass: 65 },
  { label: "TIU", score: 110, max: 175, pass: 80 },
  { label: "TKP", score: 192, max: 225, pass: 166 },
];

function TryoutSlide() {
  const total = SAMPLE_SCORES.reduce((sum, item) => sum + item.score, 0);
  return (
    <div className="relative h-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2a4a] to-[#0b1b33] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-yellow-300/10 blur-3xl"
      />
      <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-10 lg:p-10">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-yellow-300 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-gray-950">
            <Trophy aria-hidden="true" className="size-3.5" /> Tryout SKD CPNS 2026
          </p>
          <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-[2.1rem]">
            Sudah aman di passing grade?
            <br />
            <span className="text-yellow-300">Cek sebelum hari H.</span>
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-blue-100 sm:text-base">
            Simulasi SKD seperti CAT BKN, lengkap dengan skor per kategori, jarak ke passing grade,
            pembahasan tiap soal, dan peringkat nasional.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-blue-50">
            <li className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5">
              <Clock aria-hidden="true" className="size-3.5" /> 110 soal · 100 menit
            </li>
            <li className="rounded-full border border-white/20 px-3 py-1.5">Pembahasan detail</li>
            <li className="rounded-full border border-white/20 px-3 py-1.5">
              Leaderboard nasional
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/tryout"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-yellow-300 px-5 text-sm font-extrabold text-gray-950 transition-colors hover:bg-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2a4a]"
            >
              Mulai tryout <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              to="/belajar-skd"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2a4a]"
            >
              <BookOpen aria-hidden="true" className="size-4" /> Belajar SKD gratis
            </Link>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto hidden w-full max-w-sm select-none lg:block"
        >
          <div className="-rotate-[1.5deg] rounded-2xl bg-white p-5 text-gray-900 shadow-2xl shadow-black/40">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Contoh hasil tryout
                </p>
                <p className="mt-1 font-display text-4xl font-extrabold tabular-nums leading-none">
                  {total}
                  <span className="text-base font-bold text-gray-400"> / 550</span>
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800">
                Lolos PG
              </span>
            </div>
            <div className="mt-5 space-y-3.5">
              {SAMPLE_SCORES.map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs font-bold">
                    <span>{item.label}</span>
                    <span className="tabular-nums text-gray-600">
                      {item.score}{" "}
                      <span className="font-medium text-gray-400">· PG {item.pass}</span>
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-2.5 rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600"
                      style={{ width: `${(item.score / item.max) * 100}%` }}
                    />
                    <span
                      className="absolute -top-1 w-0.5 rounded bg-gray-900"
                      style={{ left: `${(item.pass / item.max) * 100}%`, height: 18 }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5 text-xs">
              <span className="font-semibold text-gray-600">Peringkat nasional</span>
              <span className="font-extrabold tabular-nums">#1.284</span>
            </div>
          </div>
          <div className="absolute -bottom-3 -right-1 rounded-xl bg-yellow-300 px-3 py-2 text-[11px] font-extrabold text-gray-950 shadow-lg sm:-right-4">
            Tahu materi yang perlu dikejar
          </div>
        </div>
      </div>
    </div>
  );
}

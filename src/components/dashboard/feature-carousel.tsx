/**
 * FeatureCarousel — banner ringkas di dashboard untuk fitur Portofolio (baru) dan Tryout SKD.
 * Tingginya disamakan dengan kartu "Langkah berikutnya" supaya keduanya muat dalam satu layar.
 * Bisa digeser (swipe/drag), diklik panah kiri-kanan, atau dipilih lewat titik.
 * Berganti otomatis tiap 5 detik; berhenti sementara saat disorot/difokus, bisa dijeda
 * lewat tombol, dan tidak berputar bila pengguna memilih "kurangi gerakan".
 */
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PortfolioExampleDialog } from "@/components/cv/PortfolioExampleDialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { PORTFOLIO_THEMES } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const SLIDES = ["Portofolio", "Tryout SKD"] as const;
const AUTOPLAY_MS = 5000;

export function FeatureCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  // Dijeda lewat tombol (bertahan) vs. berhenti sementara saat disorot/difokus.
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  // Hormati pengaturan "kurangi gerakan": jangan berputar otomatis.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) setPlaying(false);
  }, []);

  const rotating = playing && !hovered && !focused;

  // Timer dimulai ulang setiap kali slide berganti (otomatis maupun manual).
  useEffect(() => {
    if (!api || !rotating) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") api.scrollNext();
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [api, rotating, current]);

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
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan fitur"
      className="relative overflow-hidden rounded-3xl shadow-lg shadow-black/10"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // Hanya fokus keyboard yang menjeda; klik mouse pada panah tidak menghentikan putaran.
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} className="w-full">
        <CarouselContent className="-ml-0" aria-live={rotating ? "off" : "polite"}>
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

      {/* Kontrol di pojok kanan atas, menumpang di atas slide supaya banner tetap pendek */}
      <div className="absolute right-2 top-2 flex items-center sm:right-3 sm:top-3">
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? "Jeda pergantian banner otomatis" : "Putar banner otomatis"}
          className="grid size-11 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {playing ? (
            <Pause aria-hidden="true" className="size-4" />
          ) : (
            <Play aria-hidden="true" className="size-4" />
          )}
        </button>
        <button
          type="button"
          onClick={() => api?.scrollPrev()}
          aria-label="Banner sebelumnya"
          className="grid size-11 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>
        <div className="flex items-center">
          {SLIDES.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => go(index)}
              aria-label={`Tampilkan banner ${label}`}
              aria-current={current === index ? "true" : undefined}
              className="grid h-11 place-items-center rounded-full px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all motion-reduce:transition-none",
                  current === index ? "w-6 bg-white" : "w-1.5 bg-white/45",
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => api?.scrollNext()}
          aria-label="Banner berikutnya"
          className="grid size-11 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
    <div className="relative h-full overflow-hidden bg-[#103f35] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-24 size-64 rounded-full bg-[#e2f59c]/10 blur-3xl"
      />
      <div className="relative flex h-full items-center gap-6 p-5 sm:px-7 sm:py-6">
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#e2f59c] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#103f35]">
            <Sparkles aria-hidden="true" className="size-3.5" /> Fitur baru
            <span className="hidden sm:inline">· Portofolio</span>
          </p>
          <h2 className="mt-3 font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
            CV bilang kamu bisa. <span className="text-[#e2f59c]">Portofolio membuktikannya.</span>
          </h2>
          <p className="mt-1.5 hidden max-w-2xl text-sm leading-relaxed sm:block text-[#d5e6dc]">
            Pajang karya terbaikmu dalam satu tautan, lengkap dengan foto, bio, dan total
            pengalaman. Pilih dari {PORTFOLIO_THEMES.length} desain.
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              to="/portofolio"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#e2f59c] px-3.5 sm:gap-2 sm:px-5 text-sm font-extrabold text-[#103f35] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#103f35]"
            >
              Buat portofolio <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <ExampleDialog />
          </div>
        </div>
        <PortfolioThumb />
      </div>
    </div>
  );
}

/** Kartu mini situs portofolio, hanya di layar lebar. */
function PortfolioThumb() {
  return (
    <div aria-hidden="true" className="mt-6 hidden w-52 shrink-0 select-none md:block">
      <div className="rotate-[2deg] overflow-hidden rounded-xl bg-[#faf9f4] shadow-xl shadow-black/30">
        <div className="flex flex-col items-center bg-[#0b2e27] px-3 pb-5 pt-3 text-center">
          <img
            src="/mentor-female.webp"
            alt=""
            className="size-10 rounded-[50%_50%_8px_8px] bg-[#b2ce9e] object-cover"
          />
          <p className="mt-1.5 font-serif text-sm leading-tight">Sari Wulandari</p>
          <p className="text-[9px] text-[#cee3d7]">Product Designer · 5+ tahun</p>
        </div>
      </div>
      <div className="relative -mt-3 ml-auto mr-1 flex w-fit items-center gap-1 rounded-lg bg-white px-2 py-1.5 text-[10px] font-bold text-gray-900 shadow-lg">
        {PORTFOLIO_THEMES.map((theme) => (
          <span
            key={theme.id}
            className="size-3 rounded-full ring-1 ring-black/10"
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

function ExampleDialog() {
  return (
    <PortfolioExampleDialog
      trigger={
        <button
          type="button"
          className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/30 px-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#103f35] sm:gap-2 sm:px-4"
        >
          <Eye aria-hidden="true" className="size-4" /> Lihat contoh
        </button>
      }
    />
  );
}

/* ───────────────────────── Slide 2: Tryout SKD ───────────────────────── */

const SAMPLE_SCORES = [
  { label: "TWK", score: 95, max: 150, pass: 65 },
  { label: "TIU", score: 110, max: 175, pass: 80 },
  { label: "TKP", score: 192, max: 225, pass: 166 },
];

function TryoutSlide() {
  return (
    <div className="relative h-full overflow-hidden bg-gradient-to-br from-[#0f2a4a] to-[#0b1b33] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-24 size-64 rounded-full bg-yellow-300/10 blur-3xl"
      />
      <div className="relative flex h-full items-center gap-6 p-5 sm:px-7 sm:py-6">
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-yellow-300 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-gray-950">
            <Trophy aria-hidden="true" className="size-3.5" /> Tryout SKD
            <span className="hidden sm:inline">CPNS 2026</span>
          </p>
          <h2 className="mt-3 font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
            Sudah aman di passing grade?{" "}
            <span className="text-yellow-300">Cek sebelum hari H.</span>
          </h2>
          <p className="mt-1.5 hidden max-w-2xl text-sm leading-relaxed sm:block text-blue-100">
            Simulasi seperti CAT BKN: 110 soal, 100 menit, skor per kategori, pembahasan, dan
            peringkat nasional.
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              to="/tryout"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-yellow-300 px-3.5 sm:gap-2 sm:px-5 text-sm font-extrabold text-gray-950 transition-colors hover:bg-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2a4a]"
            >
              Mulai tryout <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              to="/belajar-skd"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/30 px-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2a4a] sm:gap-2 sm:px-4"
            >
              <BookOpen aria-hidden="true" className="size-4" /> Belajar SKD
            </Link>
          </div>
        </div>
        <ScoreThumb />
      </div>
    </div>
  );
}

/** Kartu mini contoh hasil tryout, hanya di layar lebar. */
function ScoreThumb() {
  const total = SAMPLE_SCORES.reduce((sum, item) => sum + item.score, 0);
  return (
    <div aria-hidden="true" className="mt-6 hidden w-52 shrink-0 select-none md:block">
      <div className="-rotate-[2deg] rounded-xl bg-white p-3 text-gray-900 shadow-xl shadow-black/30">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">
              Contoh hasil tryout
            </p>
            <p className="font-display text-2xl font-extrabold tabular-nums leading-none">
              {total}
              <span className="text-xs font-bold text-gray-400"> / 550</span>
            </p>
          </div>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
            Lolos PG
          </span>
        </div>
        <div className="mt-2.5 space-y-1.5">
          {SAMPLE_SCORES.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-[10px] font-bold">
              <span className="w-6">{item.label}</span>
              <div className="relative h-1.5 flex-1 rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${(item.score / item.max) * 100}%` }}
                />
                <span
                  className="absolute -top-0.5 h-2.5 w-0.5 rounded bg-gray-900"
                  style={{ left: `${(item.pass / item.max) * 100}%` }}
                />
              </div>
              <span className="w-6 text-right tabular-nums text-gray-600">{item.score}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

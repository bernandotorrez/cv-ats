/**
 * PublicFeatureBanner: modal carousel promosi fitur terbaru untuk pengunjung halaman publik.
 * Muncul saat dokumen browser dimuat atau di-refresh/reload, dan hanya bisa ditutup lewat
 * tombol Tutup (atau Escape untuk aksesibilitas, serta saat user mengklik slide/CTA).
 */
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

interface PromoSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  to: string;
  hash?: string;
  ctaLabel: string;
  fallbackBg: string;
}

const SLIDES: readonly PromoSlide[] = [
  {
    id: "portofolio",
    badge: "Fitur Baru",
    title: "Portofolio online langsung dari CV-mu",
    description: "Pajang karya terbaik dalam satu tautan rapi dengan 6 pilihan desain siap pakai.",
    image: "/images/promo/banner-portofolio.webp",
    alt: "Banner fitur Portofolio Online CV Pintar dengan pratinjau situs portofolio dan 6 pilihan desain",
    to: "/fitur",
    hash: "portofolio",
    ctaLabel: "Lihat Fitur Portofolio",
    fallbackBg: "bg-[#103f35]",
  },
  {
    id: "tryout-cpns",
    badge: "CPNS 2026",
    title: "Simulasi Tryout SKD CPNS mirip CAT BKN",
    description:
      "110 soal TWK, TIU, dan TKP dengan timer 100 menit, pembahasan detail, serta cek passing grade.",
    image: "/images/promo/banner-tryout-cpns.webp",
    alt: "Banner Tryout SKD CPNS 2026 CV Pintar menampilkan simulasi 110 soal CAT dan analisis skor TWK TIU TKP",
    to: "/tryout-cpns",
    ctaLabel: "Coba Tryout CPNS",
    fallbackBg: "bg-[#0f2a4a]",
  },
  {
    id: "formasi-cpns",
    badge: "Data SSCASN",
    title: "Penjelajah Formasi CPNS 2026",
    description:
      "Filter jurusan, jabatan, rentang gaji, batas usia, dan pantau rasio persaingan pelamar.",
    image: "/images/promo/banner-formasi-cpns.webp",
    alt: "Banner Penjelajah Formasi CPNS 2026 CV Pintar dengan filter kualifikasi jurusan, gaji, dan rasio pelamar",
    to: "/formasi-sscasn",
    ctaLabel: "Cek Formasi CPNS",
    fallbackBg: "bg-[#14532d]",
  },
  {
    id: "cv-review",
    badge: "Analisis HR",
    title: "Review CV mendalam dari sudut pandang HR",
    description:
      "Temukan bagian CV yang sudah kuat, poin yang perlu diperbaiki, dan saran prioritas sebelum melamar.",
    image: "/images/promo/banner-cv-review.webp",
    alt: "Banner fitur CV Review CV Pintar menampilkan kartu skor 91 per 100 beserta penanda bagian kuat dan quick win perbaikan CV",
    to: "/fitur",
    hash: "cv-review",
    ctaLabel: "Lihat Fitur CV Review",
    fallbackBg: "bg-[#16241f]",
  },
];

const AUTOPLAY_MS = 5000;

interface PublicFeatureBannerProps {
  open: boolean;
  onClose: () => void;
}

export function PublicFeatureBanner({ open, onClose }: PublicFeatureBannerProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) {
      setPlaying(false);
    }
  }, []);

  const rotating = open && playing && !hovered && !focused;

  useEffect(() => {
    if (!api || !rotating) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        api.scrollNext();
      }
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

  const handleSlideNavigate = useCallback(
    (slide: PromoSlide) => {
      onClose();
      if (slide.hash && window.location.pathname === slide.to) {
        const targetId = slide.hash;
        window.requestAnimationFrame(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
        });
      }
    },
    [onClose],
  );

  const activeSlide = SLIDES[current] ?? SLIDES[0];

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-gray-950/75 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:animate-none print:hidden" />
        <DialogPrimitive.Content
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          className="fixed left-1/2 top-1/2 z-[60] w-[calc(100vw-1rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-2xl duration-200 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 motion-reduce:animate-none sm:w-[calc(100vw-3rem)] sm:rounded-3xl print:hidden"
        >
          {/* Zona 1: Header modal + tombol Tutup eksplisit */}
          <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-3.5 py-2.5 sm:px-5 sm:py-3">
            <div className="flex min-w-0 items-center gap-2">
              <DialogPrimitive.Title className="truncate font-display text-sm font-extrabold text-gray-900 sm:text-base">
                Fitur Terbaru di CV Pintar
              </DialogPrimitive.Title>
              <span className="shrink-0 rounded-md border border-green-700/30 bg-green-50 px-2 py-0.5 text-xs font-bold tabular-nums text-green-800">
                {current + 1} / {SLIDES.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-gray-500 bg-gray-100 px-3.5 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-200 active:scale-[0.98] active:bg-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 motion-reduce:active:scale-100"
            >
              <X aria-hidden="true" className="size-4" />
              <span>Tutup</span>
            </button>
          </div>

          {/* Zona 2: Carousel gambar banner promosi 16:9 */}
          <div
            onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setFocused(false);
              }
            }}
          >
            <Carousel
              setApi={setApi}
              opts={{ loop: true, align: "start" }}
              aria-label="Sorotan fitur terbaru CV Pintar"
              className="w-full"
            >
              <CarouselContent className="-ml-0" aria-live={rotating ? "off" : "polite"}>
                {SLIDES.map((slide, index) => {
                  const hasFailed = Boolean(failedSlides[slide.id]);
                  return (
                    <CarouselItem
                      key={slide.id}
                      className="pl-0"
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${index + 1} dari ${SLIDES.length}: ${slide.badge}`}
                    >
                      <Link
                        to={slide.to as never}
                        hash={slide.hash}
                        onClick={() => handleSlideNavigate(slide)}
                        data-analytics-event={`public_promo_banner_${slide.id}`}
                        aria-label={`${slide.ctaLabel}: ${slide.title}`}
                        className={cn(
                          "group relative block aspect-[16/9] w-full cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-700",
                          slide.fallbackBg,
                        )}
                      >
                        {hasFailed ? (
                          <div className="flex h-full w-full flex-col justify-center p-6 text-white sm:p-10">
                            <span className="w-fit rounded-full bg-yellow-300 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-gray-950">
                              {slide.badge}
                            </span>
                            <p className="mt-3 font-display text-xl font-extrabold leading-tight sm:text-3xl">
                              {slide.title}
                            </p>
                            <p className="mt-2 max-w-lg text-sm text-white/90 sm:text-base">
                              {slide.description}
                            </p>
                          </div>
                        ) : (
                          <img
                            src={slide.image}
                            alt={slide.alt}
                            width={1280}
                            height={720}
                            fetchPriority={index === 0 ? "high" : "auto"}
                            loading="eager"
                            decoding={index === 0 ? "sync" : "async"}
                            onError={() =>
                              setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))
                            }
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />
                        )}
                      </Link>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
            </Carousel>
          </div>

          {/* Zona 3: Ringkasan slide aktif, kontrol navigasi, dan CTA */}
          <div className="border-t border-gray-200 bg-white px-3 py-3.5 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <p className="font-display text-base font-extrabold leading-snug text-gray-900 sm:text-lg">
                {activeSlide.title}
              </p>
              <DialogPrimitive.Description className="mt-0.5 text-xs leading-relaxed text-gray-600 sm:text-sm">
                {activeSlide.description}
              </DialogPrimitive.Description>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label="Kontrol banner"
              >
                <button
                  type="button"
                  onClick={() => setPlaying((value) => !value)}
                  aria-label={playing ? "Jeda pergantian banner otomatis" : "Putar banner otomatis"}
                  className="grid size-11 cursor-pointer place-items-center rounded-xl border border-gray-500 bg-white text-gray-900 transition-colors hover:bg-gray-100 active:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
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
                  className="grid size-11 cursor-pointer place-items-center rounded-xl border border-gray-500 bg-white text-gray-900 transition-colors hover:bg-gray-100 active:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                >
                  <ChevronLeft aria-hidden="true" className="size-5" />
                </button>
                <div className="flex items-center gap-0.5">
                  {SLIDES.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => go(index)}
                      aria-label={`Tampilkan banner ${slide.badge}: ${slide.title}`}
                      aria-current={current === index ? "true" : undefined}
                      className="grid h-11 min-w-11 cursor-pointer place-items-center rounded-xl px-1.5 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                    >
                      <span
                        className={cn(
                          "block h-2 rounded-full transition-all motion-reduce:transition-none",
                          current === index ? "w-6 bg-green-700" : "w-2 bg-gray-500",
                        )}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => api?.scrollNext()}
                  aria-label="Banner berikutnya"
                  className="grid size-11 cursor-pointer place-items-center rounded-xl border border-gray-500 bg-white text-gray-900 transition-colors hover:bg-gray-100 active:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                >
                  <ChevronRight aria-hidden="true" className="size-5" />
                </button>
              </div>

              <Link
                to={activeSlide.to as never}
                hash={activeSlide.hash}
                onClick={() => handleSlideNavigate(activeSlide)}
                data-analytics-event={`public_promo_cta_${activeSlide.id}`}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-green-700 px-4 text-sm font-bold text-white transition-colors hover:bg-green-800 active:scale-[0.98] active:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 motion-reduce:active:scale-100 sm:w-auto sm:px-5"
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

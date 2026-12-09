/**
 * DashboardSectionNav — navigasi "lompat ke bagian" di dashboard.
 * - Desktop lebar (xl): rail ikon + teks yang menempel di kanan konten.
 * - Tablet & HP: bar chip horizontal yang menempel di bawah header atas, sehingga tidak
 *   bertabrakan dengan bottom navigation yang melayang di bawah layar.
 * Penanda aktif mengikuti posisi scroll; bagian yang tidak tampil otomatis disembunyikan.
 */
import type { LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface DashboardSection {
  id: string;
  label: string;
  icon: LucideIcon;
}

/** Jarak dari atas layar (header 64px + bar chip) tempat sebuah bagian dianggap "aktif". */
const ACTIVE_OFFSET = 150;

function useSectionSpy(sections: DashboardSection[], ready: boolean) {
  const [visible, setVisible] = useState<DashboardSection[]>([]);
  const [active, setActive] = useState<string | null>(null);

  // Sembunyikan item yang bagiannya tidak dirender (mis. rekomendasi kosong).
  useEffect(() => {
    if (!ready) return;
    const update = () =>
      setVisible(
        sections.filter((section) => {
          const el = document.getElementById(section.id);
          return el && el.offsetHeight > 0;
        }),
      );
    update();
    const observer = new ResizeObserver(update);
    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ready, sections]);

  useEffect(() => {
    if (!visible.length) return;
    let frame = 0;
    const compute = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const positioned = visible
        .map((section) => ({
          id: section.id,
          top: document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity,
        }))
        .sort((a, b) => a.top - b.top);
      let current = positioned[0]?.id ?? null;
      for (const item of positioned) if (item.top <= ACTIVE_OFFSET) current = item.id;
      if (atBottom) current = positioned[positioned.length - 1]?.id ?? current;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [visible]);

  return { visible, active, setActive };
}

function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  // Pindahkan fokus ke bagian tujuan agar pembaca layar & keyboard ikut berpindah.
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  window.history.replaceState(null, "", `#${id}`);
}

interface Props {
  sections: DashboardSection[];
  /** Data dashboard sudah selesai dimuat (bagian yang tampil sudah final). */
  ready: boolean;
}

/** Bar chip untuk HP & tablet (disembunyikan di xl ke atas). */
export function DashboardSectionChips({ sections, ready }: Props) {
  const { visible, active, setActive } = useSectionSpy(sections, ready);
  const scroller = useRef<HTMLDivElement>(null);

  // Geser chip aktif ke area terlihat saat user scroll halaman.
  useEffect(() => {
    if (!active || !scroller.current) return;
    const chip = scroller.current.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (!chip) return;
    const box = scroller.current;
    const left = chip.offsetLeft - box.clientWidth / 2 + chip.offsetWidth / 2;
    box.scrollTo({ left: Math.max(0, left), behavior: "auto" });
  }, [active]);

  const onClick = useCallback(
    (event: React.MouseEvent, id: string) => {
      event.preventDefault();
      setActive(id);
      jumpTo(id);
    },
    [setActive],
  );

  if (visible.length < 2) return null;

  return (
    <nav
      aria-label="Bagian dashboard"
      className="sticky top-16 z-30 -mx-4 border-b border-gray-200/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75 md:-mx-8 xl:hidden print:hidden"
    >
      <div
        ref={scroller}
        className="flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {visible.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              data-section={id}
              onClick={(event) => onClick(event, id)}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-gray-200 bg-card text-gray-700 hover:border-gray-300 hover:text-gray-950",
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/** Rail di kanan untuk desktop lebar (xl ke atas). */
export function DashboardSectionRail({ sections, ready }: Props) {
  const { visible, active, setActive } = useSectionSpy(sections, ready);

  if (visible.length < 2) return null;

  return (
    <nav
      aria-label="Bagian dashboard"
      className="sticky top-24 hidden self-start xl:block print:hidden"
    >
      <p className="px-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Di halaman ini
      </p>
      <ul className="mt-2 space-y-0.5 border-l border-gray-200">
        {visible.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(event) => {
                  event.preventDefault();
                  setActive(id);
                  jumpTo(id);
                }}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "-ml-px flex min-h-10 items-center gap-2.5 border-l-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  isActive
                    ? "border-primary font-semibold text-primary"
                    : "border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-950",
                )}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

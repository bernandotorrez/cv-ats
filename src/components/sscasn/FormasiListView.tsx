import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Bookmark, BookmarkCheck, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MinistryLogo } from "./MinistryLogo";
import { FormasiDetailPanel } from "./FormasiDetailPanel";
import {
  formatSalaryRangeCompact,
  type SscasnDetailResponse,
  type SscasnFormasiItem,
} from "@/lib/sscasn-types";
import { cn } from "@/lib/utils";

interface FormasiListViewProps {
  items: SscasnFormasiItem[];
  page: number;
  totalPages: number;
  activeJurusan?: string;
  onPageChange: (nextPage: number) => void;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (item: SscasnFormasiItem) => void;
  externalSelected?: { id: string; eventId: string } | null;
  onClearExternalSelected?: () => void;
}

function buildPageRange(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function FormasiListView({
  items,
  page,
  totalPages,
  activeJurusan,
  onPageChange,
  bookmarkedIds,
  onToggleBookmark,
  externalSelected,
  onClearExternalSelected,
}: FormasiListViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const [selectedEventId, setSelectedEventId] = useState<string>(items[0]?.event_id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const syncDesktop = (matches: boolean) => {
      setIsDesktop(matches);
      if (matches) {
        setMobileOpen(false);
      }
    };
    syncDesktop(mq.matches);
    const onChange = (event: MediaQueryListEvent) => syncDesktop(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!externalSelected) return;
    setSelectedId(externalSelected.id);
    setSelectedEventId(externalSelected.eventId);

    const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;
    if (isMobile) {
      // Tunggu SavedFormasiDrawer selesai menutup sebelum membuka Sheet detail agar Radix tidak bentrok.
      const timer = window.setTimeout(() => {
        setMobileOpen(true);
      }, 180);
      return () => window.clearTimeout(timer);
    }

    setMobileOpen(false);
    const rafId = window.requestAnimationFrame(() => {
      containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [externalSelected]);

  useEffect(() => {
    if (items.length > 0 && !items.some((i) => i.id === selectedId) && !externalSelected) {
      setSelectedId(items[0].id);
      setSelectedEventId(items[0].event_id);
    }
  }, [items, selectedId, externalSelected]);

  const inlineMatch = items.find((i) => i.id === selectedId) ?? null;

  const { data: detailData, isFetching: detailFetching } = useQuery({
    queryKey: ["sscasn-detail", selectedEventId, selectedId],
    enabled: Boolean(selectedId),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const sp = new URLSearchParams({ id: selectedId });
      if (selectedEventId) sp.set("event_id", selectedEventId);
      const res = await fetch(`/api/sscasn/detail?${sp.toString()}`);
      if (!res.ok) throw new Error("Gagal memuat detail formasi");
      return (await res.json()) as SscasnDetailResponse;
    },
  });

  const activeDetail = detailData?.item ?? inlineMatch;
  const relatedLokasi = detailData?.relatedLokasi ?? [];

  const handleSelectCard = (item: SscasnFormasiItem) => {
    onClearExternalSelected?.();
    setSelectedId(item.id);
    setSelectedEventId(item.event_id);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileOpen(true);
    }
  };

  return (
    <div id="lokasi" ref={containerRef} className="space-y-6 scroll-mt-24">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {items.map((item) => {
            const active = item.id === selectedId;
            const saved = bookmarkedIds.has(item.id);

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectCard(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectCard(item);
                  }
                }}
                className={cn(
                  "w-full cursor-pointer rounded-2xl border p-4 text-left transition-all",
                  active
                    ? "border-green-700 bg-green-50/50 ring-1 ring-green-700/20 shadow-sm"
                    : "border-slate-200 bg-white hover:border-green-600/40 hover:shadow-xs",
                )}
              >
                <div className="flex items-start gap-3">
                  <MinistryLogo
                    src={item.logo_url}
                    alt={item.instansi}
                    sizeClassName="h-11 w-11 p-1.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold leading-snug text-slate-900 line-clamp-2">
                        {item.nama_jabatan}
                      </h3>
                      <button
                        type="button"
                        aria-label={saved ? "Hapus dari tersimpan" : "Simpan formasi"}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(item);
                        }}
                        className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-green-700"
                      >
                        {saved ? (
                          <BookmarkCheck className="h-4 w-4 text-green-700" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-slate-500 line-clamp-1">
                      {item.instansi}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-600">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="line-clamp-2 leading-snug">{item.lokasi_formasi}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="secondary"
                      className="rounded-md bg-green-100/80 px-2 py-0.5 text-[10px] font-bold text-green-800"
                    >
                      {item.jenis_formasi}
                    </Badge>
                    {item.is_disabilitas && (
                      <Badge className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800 hover:bg-sky-100">
                        Disabilitas
                      </Badge>
                    )}
                    {item.is_butuh_str && (
                      <Badge className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100">
                        STR
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-slate-600 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-green-700" />
                      {item.jumlah}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="inline-flex items-center gap-1">
                      <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                      {formatSalaryRangeCompact(item.penghasilan_min, item.penghasilan_max)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {totalPages > 1 && (
            <div className="pt-2">
              <Pagination>
                <PaginationContent className="flex-wrap justify-center">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (page > 1) onPageChange(page - 1);
                      }}
                      className={page <= 1 ? "pointer-events-none opacity-40" : ""}
                    />
                  </PaginationItem>

                  {buildPageRange(page, totalPages).map((entry, idx) =>
                    entry === "ellipsis" ? (
                      <PaginationItem key={`ellipsis-${idx}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={entry}>
                        <PaginationLink
                          href="#"
                          isActive={entry === page}
                          onClick={(e) => {
                            e.preventDefault();
                            onPageChange(entry);
                          }}
                        >
                          {entry}
                        </PaginationLink>
                      </PaginationItem>
                    ),
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (page < totalPages) onPageChange(page + 1);
                      }}
                      className={page >= totalPages ? "pointer-events-none opacity-40" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>

        {/* Right Sticky Detail Panel (Desktop) */}
        <div className="hidden lg:block lg:col-span-7">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto overscroll-contain rounded-2xl">
            <FormasiDetailPanel
              detail={activeDetail}
              relatedLokasi={relatedLokasi}
              loading={detailFetching && !activeDetail}
              activeJurusan={activeJurusan}
              isBookmarked={activeDetail ? bookmarkedIds.has(activeDetail.id) : false}
              onToggleBookmark={onToggleBookmark}
              onSelectRelated={(nextId, nextEventId) => {
                onClearExternalSelected?.();
                setSelectedId(nextId);
                setSelectedEventId(nextEventId);
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile Detail Sheet */}
      <Sheet open={!isDesktop && mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="bottom" className="h-[90dvh] rounded-t-2xl p-0 flex flex-col lg:hidden">
          <SheetHeader className="border-b border-slate-100 px-4 py-3 text-left shrink-0">
            <SheetTitle className="text-sm font-bold text-slate-900 pr-8 truncate">
              {activeDetail?.nama_jabatan || "Detail Formasi"}
            </SheetTitle>
            <SheetDescription className="sr-only">Detail lengkap formasi CPNS</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-3">
            <FormasiDetailPanel
              detail={activeDetail}
              relatedLokasi={relatedLokasi}
              loading={detailFetching && !activeDetail}
              activeJurusan={activeJurusan}
              isBookmarked={activeDetail ? bookmarkedIds.has(activeDetail.id) : false}
              onToggleBookmark={onToggleBookmark}
              onSelectRelated={(nextId, nextEventId) => {
                onClearExternalSelected?.();
                setSelectedId(nextId);
                setSelectedEventId(nextEventId);
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

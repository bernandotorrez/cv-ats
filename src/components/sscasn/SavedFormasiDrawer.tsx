import { Bookmark, ExternalLink, MapPin, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MinistryLogo } from "./MinistryLogo";
import { formatSalaryRange } from "@/lib/sscasn-types";

export interface SavedFormasiBookmark {
  id: string;
  event_id: string;
  nama_jabatan: string;
  instansi: string;
  logo_url: string;
  lokasi_formasi: string;
  jenis_formasi: string;
  jumlah: number;
  penghasilan_min: number | null;
  penghasilan_max: number | null;
}

interface SavedFormasiDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookmarks: SavedFormasiBookmark[];
  onSelectBookmark: (bookmark: SavedFormasiBookmark) => void;
  onRemoveBookmark: (id: string) => void;
  onClearAll: () => void;
}

export function SavedFormasiDrawer({
  open,
  onOpenChange,
  bookmarks,
  onSelectBookmark,
  onRemoveBookmark,
  onClearAll,
}: SavedFormasiDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md p-0">
        <SheetHeader className="border-b border-slate-100 px-5 py-4 text-left">
          <div className="flex items-center justify-between pr-6">
            <SheetTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Bookmark className="h-4 w-4 text-primary" />
              Formasi Tersimpan ({bookmarks.length})
            </SheetTitle>
            {bookmarks.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                Hapus Semua
              </Button>
            )}
          </div>
          <SheetDescription className="text-xs text-slate-500">
            Tersimpan secara lokal di browser Anda untuk dibandingkan sebelum mendaftar di SSCASN.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {bookmarks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
              <Bookmark className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">Belum ada formasi tersimpan</p>
              <p className="mt-1 text-xs text-slate-500">
                Klik tombol &ldquo;Simpan&rdquo; pada detail formasi untuk menandai target
                pilihanmu.
              </p>
            </div>
          ) : (
            bookmarks.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-primary/40"
              >
                <div className="flex items-start gap-3">
                  <MinistryLogo src={item.logo_url} alt={item.instansi} sizeClassName="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenChange(false);
                        onSelectBookmark(item);
                      }}
                      className="text-left text-sm font-bold text-slate-900 hover:text-primary line-clamp-2"
                    >
                      {item.nama_jabatan}
                    </button>
                    <p className="mt-0.5 text-xs font-medium text-slate-600 line-clamp-1">
                      {item.instansi}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Hapus ${item.nama_jabatan} dari tersimpan`}
                    onClick={() => onRemoveBookmark(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-500">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="line-clamp-2">{item.lokasi_formasi}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      {item.jumlah} kuota
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>{formatSalaryRange(item.penghasilan_min, item.penghasilan_max)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onSelectBookmark(item);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    Lihat Detail
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

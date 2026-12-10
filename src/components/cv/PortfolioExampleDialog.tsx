/**
 * Dialog "Lihat contoh portofolio": situs asli dengan data contoh dan pilihan 6 desain.
 * Isi situs dimuat saat dialog dibuka supaya halaman pemanggil (beranda, dashboard) tetap ringan.
 */
import { Link } from "@tanstack/react-router";
import { ArrowRight, Loader2, X } from "lucide-react";
import { lazy, Suspense, useState, type ReactNode } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PORTFOLIO_THEMES, type PortfolioTheme } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const PortfolioExampleSite = lazy(() => import("./PortfolioExampleSite"));

interface Props {
  /** Elemen pemicu (tombol/link), dipasang dengan DialogTrigger asChild. */
  trigger: ReactNode;
  ctaTo?: "/portofolio" | "/register";
  ctaLabel?: string;
}

export function PortfolioExampleDialog({
  trigger,
  ctaTo = "/portofolio",
  ctaLabel = "Buat punyaku",
}: Props) {
  const [theme, setTheme] = useState<PortfolioTheme>("hutan");
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[96vw] max-w-6xl gap-0 overflow-y-auto rounded-xl p-0 data-[state=closed]:animate-none data-[state=open]:animate-none [&>button:last-child]:hidden">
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
              to={ctaTo}
              className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              {ctaLabel} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </DialogHeader>
        <Suspense
          fallback={
            <div
              role="status"
              className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-gray-600"
            >
              <Loader2 aria-hidden="true" className="size-5 animate-spin" /> Memuat contoh…
            </div>
          }
        >
          <PortfolioExampleSite theme={theme} />
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}

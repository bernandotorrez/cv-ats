import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import type { CvData } from "@/lib/cv-types";
import { indexedPortfolioData, type IndexedDataItem, type PortfolioProject } from "@/lib/portfolio";

/**
 * Izin "Tampilkan di Google". Bawaan mati (UU PDP): tanpa izin, halaman diberi noindex dan
 * tidak dimasukkan ke sitemap, jadi hanya bisa dibuka lewat tautan yang dibagikan.
 */
export function PortfolioSearchVisibility({
  cvId,
  cvData,
  projects,
  value,
  published,
  onSaved,
}: {
  cvId: string;
  cvData: CvData;
  projects: PortfolioProject[];
  value: boolean;
  published: boolean;
  onSaved: (value: boolean) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const indexed = indexedPortfolioData(cvData, projects);
  const personal = indexed.filter((item) => item.personal);
  const career = indexed.filter((item) => !item.personal);

  async function change(next: boolean) {
    setSaving(true);
    setMessage("");
    setFailed(false);
    const { error } = await supabase
      .from("cvs")
      .update({ portfolio_searchable: next })
      .eq("id", cvId)
      .select("id")
      .single();
    setSaving(false);
    if (error) {
      setFailed(true);
      setMessage("Gagal menyimpan pilihan. Coba lagi.");
      return;
    }
    onSaved(next);
    setMessage(
      next
        ? "Diizinkan tampil di Google. Butuh beberapa hari sampai muncul di hasil pencarian."
        : "Tidak lagi ditampilkan di Google. Hasil pencarian lama bisa butuh beberapa minggu untuk hilang.",
    );
  }

  return (
    <div className="space-y-2 rounded-xl border bg-gray-50 p-3">
      <div className="flex items-start justify-between gap-3">
        <label htmlFor="portfolio-searchable" className="min-w-0">
          <span className="block text-sm font-semibold">Tampilkan di Google</span>
          <span
            id="portfolio-searchable-desc"
            className="mt-0.5 block text-xs leading-relaxed text-gray-700"
          >
            {value
              ? "Aktif. Mesin pencari boleh mengindeks nama, foto, kontak, dan pengalaman yang tampil di situsmu."
              : published
                ? "Mati. Situs hanya bisa dibuka lewat tautan yang kamu bagikan."
                : "Mati. Setelah terbit, situs hanya bisa dibuka lewat tautan yang kamu bagikan."}
          </span>
        </label>
        <Switch
          id="portfolio-searchable"
          checked={value}
          disabled={saving}
          onCheckedChange={(next) => void change(next)}
          aria-describedby="portfolio-searchable-desc"
          className="mt-0.5 h-6 w-11 data-[state=unchecked]:bg-gray-400 [&>span]:size-5 [&>span]:data-[state=checked]:translate-x-5"
        />
      </div>
      {indexed.length > 0 && (
        <div className="space-y-2 border-t pt-2">
          <p className="text-xs font-semibold text-gray-900">
            {value
              ? "Data yang terlihat di Google:"
              : "Data yang akan terlihat di Google bila diaktifkan:"}
          </p>
          {personal.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2">
              <p
                id="indexed-personal"
                className="text-[11px] font-bold uppercase tracking-wide text-amber-900"
              >
                Data pribadi
              </p>
              <DataList labelledBy="indexed-personal" items={personal} />
            </div>
          )}
          {career.length > 0 && (
            <details className="group rounded-lg border bg-white p-2">
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide text-gray-700 [&::-webkit-details-marker]:hidden">
                <span id="indexed-career">Profil & karier ({career.length})</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <DataList labelledBy="indexed-career" items={career} />
            </details>
          )}
          <p className="text-xs leading-relaxed text-gray-600">
            Tidak ikut terindeks: file PDF CV dan halaman CV lengkap. Ingin menyembunyikan sesuatu,
            misalnya nomor HP? Matikan di{" "}
            <a
              href="#portfolio-data-title"
              onClick={(event) => {
                event.preventDefault();
                document
                  .getElementById("portfolio-data-title")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
                document.getElementById("portfolio-field-phone")?.focus({ preventScroll: true });
              }}
              className="font-semibold text-gray-900 underline underline-offset-2"
            >
              Data yang ditampilkan
            </a>
            .
          </p>
        </div>
      )}
      <p className="text-xs leading-relaxed text-gray-600">
        Sesuai UU Pelindungan Data Pribadi, pilihan ini mati sampai kamu sendiri mengaktifkannya,
        dan bisa dimatikan kapan saja.
      </p>
      {message && (
        <p
          role={failed ? "alert" : "status"}
          className={failed ? "text-xs text-red-800" : "text-xs text-green-800"}
        >
          {message}
        </p>
      )}
    </div>
  );
}

function DataList({ items, labelledBy }: { items: IndexedDataItem[]; labelledBy: string }) {
  return (
    <dl aria-labelledby={labelledBy} className="mt-1 space-y-0.5 text-xs">
      {items.map((item) => (
        <div key={item.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
          <dt className="text-gray-600">{item.label}</dt>
          <dd className="break-words font-medium text-gray-900">{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

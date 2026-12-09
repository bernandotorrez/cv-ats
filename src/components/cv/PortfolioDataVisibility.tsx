/**
 * Sakelar per data: pemilik memilih data CV mana yang tampil di situs portofolio
 * (dan karena itu bisa terbaca Google). Data yang dimatikan disaring di server sebelum
 * dikirim ke pengunjung, bukan sekadar disembunyikan di tampilan.
 */
import { Lock } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import type { CvData } from "@/lib/cv-types";
import {
  PORTFOLIO_FIELDS,
  portfolioFieldPreview,
  type PortfolioField,
  type PortfolioFieldId,
} from "@/lib/portfolio";
import { cn } from "@/lib/utils";

interface Props {
  cvData: CvData;
  hidden: PortfolioFieldId[];
  onChange: (hidden: PortfolioFieldId[]) => void;
  disabled?: boolean;
}

const GROUPS: { id: PortfolioField["group"]; title: string; hint: string }[] = [
  {
    id: "pribadi",
    title: "Data pribadi",
    hint: "Matikan yang tidak ingin terlihat publik, misalnya nomor HP.",
  },
  { id: "karier", title: "Profil & karier", hint: "Bagian CV yang ikut tampil di situs." },
];

const SWITCH_CLASS =
  "h-6 w-11 data-[state=unchecked]:bg-gray-400 [&>span]:size-5 [&>span]:data-[state=checked]:translate-x-5";

export function PortfolioDataVisibility({ cvData, hidden, onChange, disabled }: Props) {
  const off = new Set(hidden);
  const toggle = (id: PortfolioFieldId, visible: boolean) =>
    onChange(visible ? hidden.filter((item) => item !== id) : [...hidden, id]);
  const name = cvData.personal.fullName.trim();

  return (
    <section
      aria-labelledby="portfolio-data-title"
      className="portfolio-editor rounded-2xl border bg-white p-4 sm:p-5"
    >
      <h2 id="portfolio-data-title" className="font-display text-lg font-bold">
        Data yang ditampilkan
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-gray-700">
        Pilih data CV yang boleh dilihat pengunjung portofolio. Data yang dimatikan tidak dikirim ke
        situs, jadi juga tidak bisa terbaca Google. Isi datanya tetap diubah lewat editor CV.
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {GROUPS.map((group) => {
          const fields = PORTFOLIO_FIELDS.filter((field) => field.group === group.id);
          return (
            <fieldset key={group.id} className="min-w-0">
              <legend className="text-sm font-bold text-gray-950">{group.title}</legend>
              <p className="text-xs text-gray-600">{group.hint}</p>
              <ul className="mt-2 divide-y rounded-xl border">
                {group.id === "pribadi" && (
                  <li className="flex min-h-14 items-center justify-between gap-3 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-950">Nama lengkap</p>
                      <p className="truncate text-xs text-gray-600">
                        {name || "Belum diisi di CV"}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gray-600">
                      <Lock aria-hidden="true" className="size-3.5" /> Selalu tampil
                    </span>
                  </li>
                )}
                {fields.map((field) => {
                  const preview = portfolioFieldPreview(cvData, field.id);
                  const visible = !off.has(field.id);
                  const inputId = `portfolio-field-${field.id}`;
                  return (
                    <li
                      key={field.id}
                      className="flex min-h-14 items-center justify-between gap-3 px-3 py-2"
                    >
                      <label htmlFor={inputId} className="min-w-0 cursor-pointer">
                        <span className="block text-sm font-medium text-gray-950">
                          {field.label}
                        </span>
                        <span
                          className={cn(
                            "block truncate text-xs",
                            !preview
                              ? "italic text-gray-500"
                              : visible
                                ? "text-gray-600"
                                : "text-gray-500 line-through",
                          )}
                        >
                          {preview || "Kosong di CV"}
                        </span>
                      </label>
                      <span className="flex shrink-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="hidden w-14 text-right text-xs font-semibold text-gray-600 sm:inline"
                        >
                          {visible ? "Tampil" : "Sembunyi"}
                        </span>
                        <Switch
                          id={inputId}
                          checked={visible}
                          disabled={disabled}
                          onCheckedChange={(next) => toggle(field.id, next)}
                          className={SWITCH_CLASS}
                        />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}

import { useMemo, useState } from "react";
import { Building2, Check, ChevronsUpDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MinistryLogo } from "./MinistryLogo";
import { cn } from "@/lib/utils";
import type { SscasnMinistrySummary } from "@/lib/sscasn-types";

interface MinistryMultiSelectProps {
  id?: string;
  ministries: SscasnMinistrySummary[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}

export function MinistryMultiSelect({
  id,
  ministries,
  selectedIds,
  onChange,
}: MinistryMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ministries;
    return ministries.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.shortName.toLowerCase().includes(q) ||
        m.aliases.some((a) => a.includes(q)),
    );
  }, [ministries, query]);

  const toggleId = (targetId: string) => {
    if (selectedIds.includes(targetId)) {
      onChange(selectedIds.filter((item) => item !== targetId));
    } else {
      onChange([...selectedIds, targetId]);
    }
  };

  const selectedLabel = useMemo(() => {
    if (selectedIds.length === 0) return "Semua Kementerian / Lembaga";
    if (selectedIds.length === 1) {
      const found = ministries.find((m) => m.id === selectedIds[0]);
      return found ? found.name : "1 Instansi dipilih";
    }
    return `${selectedIds.length} Kementerian / Lembaga dipilih`;
  }, [selectedIds, ministries]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "h-10 w-full justify-between gap-2 rounded-xl border-slate-200 bg-white px-3 text-left text-sm font-normal hover:bg-slate-50",
            selectedIds.length > 0 ? "text-slate-900 font-medium" : "text-slate-500",
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">{selectedLabel}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {selectedIds.length > 0 && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Reset pilihan kementerian"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange([]);
                }}
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronsUpDown className="h-4 w-4 text-slate-400" />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(92vw,390px)] p-0 rounded-xl border-slate-200 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
          <div className="flex flex-1 items-center">
            <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kementerian (mis. POLRI, BGN, Kemenkes)..."
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="ml-2 shrink-0 text-xs font-semibold text-primary hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="border-b border-slate-100 bg-slate-50/70 px-3 py-1.5 text-[11px] font-medium text-slate-500">
          {ministries.length} instansi unik (otomatis digabung tanpa duplikat)
        </div>

        <div className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">Kementerian tidak ditemukan.</p>
          ) : (
            filtered.map((m) => {
              const checked = selectedIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleId(m.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                    checked ? "bg-primary/10" : "hover:bg-slate-100",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                      checked
                        ? "border-primary bg-primary text-white"
                        : "border-slate-300 bg-white",
                    )}
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <MinistryLogo src={m.logoUrl} alt={m.name} sizeClassName="h-8 w-8 p-1" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-slate-800">
                        {m.name}
                      </span>
                      {m.shortName !== m.name && (
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                          {m.shortName}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {new Intl.NumberFormat("id-ID").format(m.kuotaCount)} kuota ·{" "}
                      {new Intl.NumberFormat("id-ID").format(m.formasiCount)} lokasi ·{" "}
                      {m.jabatanCount} jabatan
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

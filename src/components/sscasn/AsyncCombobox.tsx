import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { SscasnOptionsResponse } from "@/lib/sscasn-types";

interface AsyncComboboxProps {
  id?: string;
  field: "jurusan" | "jabatan" | "lokasi";
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  eventId: string;
  instansi: string[];
  jenjang: string[];
}

export function AsyncCombobox({
  id,
  field,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  eventId,
  instansi,
  jenjang,
}: AsyncComboboxProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(inputValue.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [inputValue]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setInputValue("");
      setDebouncedQuery("");
    }
  }, [open]);

  const instansiKey = instansi.join(",");
  const jenjangKey = jenjang.join(",");

  const { data, isFetching } = useQuery({
    queryKey: ["sscasn-options", field, eventId, instansiKey, jenjangKey, debouncedQuery],
    enabled: open,
    staleTime: 60_000,
    queryFn: async () => {
      const sp = new URLSearchParams({
        field,
        event_id: eventId,
        limit: "35",
      });
      if (debouncedQuery) sp.set("q", debouncedQuery);
      if (instansiKey) sp.set("instansi", instansiKey);
      if (jenjangKey) sp.set("jenjang", jenjangKey);

      const res = await fetch(`/api/sscasn/options?${sp.toString()}`);
      if (!res.ok) throw new Error("Gagal memuat opsi");
      return (await res.json()) as SscasnOptionsResponse;
    },
  });

  const options = data?.options ?? [];

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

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
            value ? "text-slate-900 font-medium" : "text-slate-400",
          )}
        >
          <span className="truncate">{value || placeholder}</span>
          <span className="flex shrink-0 items-center gap-1">
            {value && (
              <span
                role="button"
                tabIndex={-1}
                aria-label={`Hapus ${placeholder}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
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
        className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-0 rounded-xl border-slate-200 shadow-xl"
      >
        <div className="flex items-center border-b border-slate-100 px-3 py-2">
          <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && inputValue.trim()) {
                e.preventDefault();
                handleSelect(inputValue.trim());
              }
            }}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          {isFetching && <Loader2 className="ml-2 h-4 w-4 shrink-0 animate-spin text-primary" />}
        </div>

        <div className="max-h-64 overflow-y-auto p-1.5">
          {debouncedQuery && (
            <button
              type="button"
              onClick={() => handleSelect(debouncedQuery)}
              className="mb-1 flex w-full items-center justify-between rounded-lg bg-primary/8 px-2.5 py-2 text-left text-xs font-semibold text-primary hover:bg-primary/15"
            >
              <span className="truncate">Cari kata kunci: &ldquo;{debouncedQuery}&rdquo;</span>
              <span className="shrink-0 text-[10px] uppercase tracking-wide">Enter</span>
            </button>
          )}

          {options.length === 0 && !isFetching ? (
            <p className="py-6 text-center text-xs text-slate-400">
              {debouncedQuery
                ? "Tidak ada opsi persis — tekan Enter untuk cari kata kunci."
                : "Mulai ketik untuk memfilter opsi."}
            </p>
          ) : (
            options.map((opt) => {
              const selected = value.toLowerCase() === opt.value.toLowerCase();
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                    selected
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-slate-700 hover:bg-slate-100",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Check
                      className={cn("h-3.5 w-3.5 shrink-0", selected ? "opacity-100" : "opacity-0")}
                    />
                    <span className="line-clamp-2 leading-snug">{opt.label}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    {opt.count}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

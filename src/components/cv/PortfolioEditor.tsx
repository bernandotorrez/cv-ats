import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  completeProjectUrl,
  newPortfolioProject,
  parseTags,
  PROJECT_LIMITS,
  projectUrl,
  type PortfolioProject,
} from "@/lib/portfolio";

type Props = {
  projects: PortfolioProject[];
  disabled: boolean;
  onChange: (projects: PortfolioProject[]) => void;
};

export function PortfolioEditor({ projects, disabled, onChange }: Props) {
  const prefix = useId();
  const addButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<Set<string>>(() =>
    projects.length === 1 ? new Set([projects[0].id]) : new Set(),
  );
  const [checkedUrls, setCheckedUrls] = useState<Set<string>>(() => new Set());
  const [removed, setRemoved] = useState<{ project: PortfolioProject; index: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const fieldId = (id: string, field: string) => `${prefix}-${id}-${field}`;

  function toggle(id: string, value?: boolean) {
    setOpen((current) => {
      const next = new Set(current);
      if (value ?? !next.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function addProject() {
    const project = newPortfolioProject();
    onChange([...projects, project]);
    setRemoved(null);
    toggle(project.id, true);
    requestAnimationFrame(() => document.getElementById(fieldId(project.id, "title"))?.focus());
  }

  function removeProject(project: PortfolioProject, index: number) {
    onChange(projects.filter((item) => item.id !== project.id));
    setRemoved({ project, index });
    setAnnouncement(`Karya ${project.title || "tanpa judul"} dihapus.`);
    requestAnimationFrame(() => document.getElementById(prefix + "-undo")?.focus());
  }

  function undoRemove() {
    if (!removed) return;
    const next = [...projects];
    next.splice(Math.min(removed.index, next.length), 0, removed.project);
    onChange(next);
    setAnnouncement(`Karya ${removed.project.title || "tanpa judul"} dikembalikan.`);
    toggle(removed.project.id, true);
    setRemoved(null);
  }

  function move(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    const project = projects[index];
    setAnnouncement(
      `${project.title || "Karya tanpa judul"} dipindah ke urutan ${target + 1} dari ${projects.length}.`,
    );
    requestAnimationFrame(() => {
      const button = document.getElementById(fieldId(project.id, offset < 0 ? "up" : "down"));
      if (button && !(button as HTMLButtonElement).disabled) button.focus();
      else document.getElementById(fieldId(project.id, offset < 0 ? "down" : "up"))?.focus();
    });
  }

  function update(id: string, changes: Partial<PortfolioProject>) {
    onChange(projects.map((project) => (project.id === id ? { ...project, ...changes } : project)));
  }

  function markUrlChecked(id: string, value: boolean) {
    setCheckedUrls((current) => {
      const next = new Set(current);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <fieldset
      disabled={disabled}
      className="portfolio-editor min-w-0 space-y-4 rounded-2xl border border-green-900/30 bg-white p-4 sm:p-6"
    >
      <legend className="px-2 font-display text-lg font-bold text-green-950">Karya pilihan</legend>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <p className="text-sm leading-relaxed text-gray-700">
        Tampilkan 2–6 karya terbaikmu. Urutan di sini sama dengan urutan di situs, jadi taruh karya
        terkuat paling atas.
      </p>

      {projects.length === 0 && !removed && (
        <div className="rounded-xl border border-dashed border-green-800/40 bg-green-50 p-5 text-sm text-green-950">
          <p className="font-semibold">Belum ada karya.</p>
          <p className="mt-1 leading-relaxed">
            Contoh karya: proyek di kantor, studi kasus desain, tulisan, laporan riset, akun media
            sosial yang kamu kelola, atau repositori kode.
          </p>
        </div>
      )}

      {removed && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-100 px-3 py-2 text-sm text-gray-900">
          <span className="min-w-0 [overflow-wrap:anywhere]">
            Karya “{removed.project.title || "tanpa judul"}” dihapus.
          </span>
          <Button id={prefix + "-undo"} variant="outline" size="sm" onClick={undoRemove}>
            <Undo2 aria-hidden="true" /> Urungkan
          </Button>
        </div>
      )}

      <ol className="space-y-3">
        {projects.map((project, index) => {
          const isOpen = open.has(project.id);
          const href = projectUrl(project.url);
          const urlInvalid = Boolean(project.url && !href && checkedUrls.has(project.id));
          const meta = [project.role, project.year, href && new URL(href).hostname]
            .filter(Boolean)
            .join(" · ");
          const label = project.title.trim() || "Karya tanpa judul";
          return (
            <li
              key={project.id}
              className={`min-w-0 rounded-xl border ${isOpen ? "border-green-800/50 shadow-sm" : ""}`}
            >
              <div className="flex items-stretch gap-1 pr-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={fieldId(project.id, "panel")}
                  onClick={() => toggle(project.id)}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2 text-left"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-green-100 text-xs font-bold text-green-900"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-sm font-semibold [overflow-wrap:anywhere] ${project.title.trim() ? "text-gray-900" : "text-gray-600 italic"}`}
                    >
                      {label}
                    </span>
                    {meta && <span className="block truncate text-xs text-gray-600">{meta}</span>}
                    {!project.title.trim() && (
                      <span className="block text-xs text-amber-800">
                        Belum tampil di situs — isi judul dulu.
                      </span>
                    )}
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                <div className="flex shrink-0 items-center">
                  <Button
                    id={fieldId(project.id, "up")}
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === 0}
                    aria-label={`Naikkan ${label}`}
                    title="Naikkan"
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    id={fieldId(project.id, "down")}
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === projects.length - 1}
                    aria-label={`Turunkan ${label}`}
                    title="Turunkan"
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div
                id={fieldId(project.id, "panel")}
                hidden={!isOpen}
                className="space-y-4 border-t p-3 sm:p-4"
              >
                <Field
                  id={fieldId(project.id, "title")}
                  label="Judul karya"
                  count={project.title.length}
                  max={PROJECT_LIMITS.title}
                >
                  <Input
                    id={fieldId(project.id, "title")}
                    maxLength={PROJECT_LIMITS.title}
                    placeholder="Contoh: Redesain aplikasi kasir UMKM"
                    value={project.title}
                    onChange={(e) => update(project.id, { title: e.target.value })}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
                  <Field id={fieldId(project.id, "role")} label="Peran atau kategori (opsional)">
                    <Input
                      id={fieldId(project.id, "role")}
                      maxLength={PROJECT_LIMITS.role}
                      placeholder="UI Designer, Riset, Tulisan…"
                      value={project.role}
                      onChange={(e) => update(project.id, { role: e.target.value })}
                    />
                  </Field>
                  <Field id={fieldId(project.id, "year")} label="Tahun (opsional)">
                    <Input
                      id={fieldId(project.id, "year")}
                      maxLength={PROJECT_LIMITS.year}
                      inputMode="numeric"
                      placeholder="2025"
                      value={project.year}
                      onChange={(e) => update(project.id, { year: e.target.value })}
                    />
                  </Field>
                </div>

                <Field
                  id={fieldId(project.id, "description")}
                  label="Deskripsi"
                  hint="Ceritakan singkat: masalahnya apa, apa peranmu, dan hasilnya (pakai angka bila ada)."
                  count={project.description.length}
                  max={PROJECT_LIMITS.description}
                >
                  <Textarea
                    id={fieldId(project.id, "description")}
                    aria-describedby={fieldId(project.id, "description") + "-hint"}
                    rows={4}
                    maxLength={PROJECT_LIMITS.description}
                    placeholder="Contoh: Menyederhanakan alur pembayaran dari 6 langkah jadi 3. Waktu transaksi turun 40%."
                    value={project.description}
                    onChange={(e) => update(project.id, { description: e.target.value })}
                  />
                </Field>

                <TagField
                  id={fieldId(project.id, "tags")}
                  tags={project.tags}
                  onChange={(tags) => update(project.id, { tags })}
                />

                <Field
                  id={fieldId(project.id, "url")}
                  label="Tautan karya (opsional)"
                  hint="Boleh tanpa https://, misalnya github.com/namamu/proyek."
                  error={urlInvalid ? "Alamat belum valid. Periksa lagi penulisannya." : undefined}
                >
                  <Input
                    id={fieldId(project.id, "url")}
                    aria-invalid={urlInvalid}
                    aria-describedby={
                      fieldId(project.id, "url") + (urlInvalid ? "-error" : "-hint")
                    }
                    type="text"
                    inputMode="url"
                    autoComplete="url"
                    spellCheck={false}
                    placeholder="behance.net/namamu/proyek"
                    value={project.url}
                    onChange={(e) => {
                      markUrlChecked(project.id, false);
                      update(project.id, { url: e.target.value });
                    }}
                    onBlur={(e) => {
                      const completed = completeProjectUrl(e.target.value);
                      if (completed !== project.url) update(project.id, { url: completed });
                      markUrlChecked(project.id, true);
                    }}
                  />
                </Field>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-800 hover:bg-red-50 hover:text-red-900"
                    onClick={() => removeProject(project, index)}
                  >
                    <Trash2 aria-hidden="true" /> Hapus karya
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => toggle(project.id, false)}
                  >
                    Selesai
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <Button variant="outline" ref={addButton} onClick={addProject} className="w-full sm:w-auto">
        <Plus aria-hidden="true" />{" "}
        {projects.length === 0 ? "Tambah karya pertama" : "Tambah karya"}
      </Button>
    </fieldset>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  count,
  max,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  count?: number;
  max?: number;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-gray-900">
          {label}
        </label>
        {max !== undefined && count !== undefined && count > max * 0.7 && (
          <span className="text-xs tabular-nums text-gray-600">
            {count}/{max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={id + "-error"} className="mt-1 text-sm text-red-800">
          {error}
        </p>
      ) : (
        hint && (
          <p id={id + "-hint"} className="mt-1 text-xs text-gray-600">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function TagField({
  id,
  tags,
  onChange,
}: {
  id: string;
  tags: string[];
  onChange: (tags: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const full = tags.length >= PROJECT_LIMITS.tags;

  function commit(value = draft) {
    if (!value.trim()) return;
    onChange(parseTags([...tags, value].join(",")));
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit();
    } else if (event.key === "Backspace" && !draft && tags.length) {
      onChange(tags.slice(0, -1));
    }
  }

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-semibold text-gray-900">
        Tag atau alat (opsional)
      </label>
      {tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tag karya">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-green-100 py-0.5 pl-3 pr-0.5 text-sm text-green-950"
            >
              {tag}
              <button
                type="button"
                aria-label={`Hapus tag ${tag}`}
                className="grid size-7 place-items-center rounded-full hover:bg-green-200"
                onClick={() => onChange(tags.filter((item) => item !== tag))}
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input
        id={id}
        aria-describedby={id + "-hint"}
        disabled={full}
        placeholder={full ? "Maksimal 8 tag" : "Figma, Riset pengguna…"}
        value={draft}
        onChange={(e) => {
          const value = e.target.value;
          if (value.includes(",")) {
            commit(value);
            return;
          }
          setDraft(value);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => commit()}
      />
      <p id={id + "-hint"} className="mt-1 text-xs text-gray-600">
        Tekan Enter atau koma untuk menambah tag.
      </p>
    </div>
  );
}

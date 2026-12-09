import { useId, useRef, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { projectUrl, type PortfolioProject } from "@/lib/portfolio";

type Props = {
  projects: PortfolioProject[];
  disabled: boolean;
  onChange: (projects: PortfolioProject[]) => void;
};

export function PortfolioEditor({ projects, disabled, onChange }: Props) {
  const prefix = useId();
  const addButton = useRef<HTMLButtonElement>(null);
  const [announcement, setAnnouncement] = useState("");
  function addProject() {
    const id = crypto.randomUUID();
    onChange([...projects, { id, title: "", description: "", url: "" }]);
    requestAnimationFrame(() => {
      const input = document.getElementById(prefix + id);
      const details = input?.closest("details");
      if (details) details.open = true;
      input?.focus();
    });
  }
  function removeProject(project: PortfolioProject) {
    onChange(projects.filter((item) => item.id !== project.id));
    setAnnouncement(`Karya ${project.title || "tanpa judul"} dihapus.`);
    addButton.current?.focus();
  }
  function update(id: string, changes: Partial<PortfolioProject>) {
    onChange(projects.map((project) => (project.id === id ? { ...project, ...changes } : project)));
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
      <p id={prefix + "-hint"} className="text-sm text-gray-700">
        Karya tampil di situs setelah diberi judul.
      </p>
      {projects.length === 0 && (
        <p className="rounded-xl bg-green-50 p-4 text-sm text-green-950">
          Tambahkan proyek, tulisan, atau hasil kerja yang ingin kamu tampilkan.
        </p>
      )}
      <div className="space-y-3">
        {projects.map((project, index) => (
          <details key={project.id} className="group min-w-0 rounded-xl border">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-gray-900">
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {project.title.trim() || `Karya tanpa judul ${index + 1}`}
              </span>
              <ChevronDown className="size-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="space-y-3 border-t p-3">
              <label className="block text-sm">
                Judul karya
                <Input
                  id={prefix + project.id}
                  aria-describedby={prefix + "-hint"}
                  value={project.title}
                  onChange={(e) => update(project.id, { title: e.target.value })}
                />
              </label>
              <label className="block text-sm">
                Deskripsi
                <Textarea
                  value={project.description}
                  onChange={(e) => update(project.id, { description: e.target.value })}
                />
              </label>
              <label className="block text-sm">
                Tautan karya (opsional)
                <Input
                  aria-invalid={Boolean(project.url && !projectUrl(project.url))}
                  aria-describedby={
                    project.url && !projectUrl(project.url)
                      ? prefix + project.id + "-url"
                      : undefined
                  }
                  type="url"
                  placeholder="https://"
                  value={project.url}
                  onChange={(e) => update(project.id, { url: e.target.value })}
                />
              </label>
              {project.url && !projectUrl(project.url) && (
                <p id={prefix + project.id + "-url"} className="text-sm text-red-800">
                  Masukkan alamat lengkap dengan https:// atau http://.
                </p>
              )}
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Hapus karya ${project.title || index + 1}`}
                onClick={() => removeProject(project)}
              >
                <Trash2 /> Hapus karya
              </Button>
            </div>
          </details>
        ))}
      </div>
      <Button variant="outline" ref={addButton} onClick={addProject}>
        <Plus /> Tambah karya
      </Button>
    </fieldset>
  );
}

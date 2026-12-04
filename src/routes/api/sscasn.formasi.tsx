import { createFileRoute } from "@tanstack/react-router";
import { queryFormasi } from "@/lib/sscasn-server";

function parseCsvParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function parseOptionalInt(value: string | null): number | null {
  if (!value) return null;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : null;
}

export const Route = createFileRoute("/api/sscasn/formasi")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        const url = new URL(request.url);
        const sp = url.searchParams;
        const forceRefresh = sp.get("refresh") === "1";

        try {
          const payload = await queryFormasi({
            event_id: sp.get("event_id") ?? undefined,
            view: sp.get("view") ?? "kementerian",
            q: sp.get("q") ?? undefined,
            instansi: parseCsvParam(sp.get("instansi")),
            jenjang: parseCsvParam(sp.get("jenjang")),
            jurusan: sp.get("jurusan") ?? undefined,
            include_semua_jurusan: sp.get("include_semua_jurusan") !== "0",
            jabatan: sp.get("jabatan") ?? undefined,
            lokasi: sp.get("lokasi") ?? undefined,
            jenis_formasi: parseCsvParam(sp.get("jenis_formasi")),
            jenis_pengadaan: sp.get("jenis_pengadaan") ?? undefined,
            disabilitas: sp.get("disabilitas") === "1",
            butuh_str: sp.get("str") ?? undefined,
            gaji_min: parseOptionalInt(sp.get("gaji_min")),
            gaji_max: parseOptionalInt(sp.get("gaji_max")),
            usia: parseOptionalInt(sp.get("usia")),
            kuota_min: parseOptionalInt(sp.get("kuota_min")),
            sort: sp.get("sort") ?? "kuota_desc",
            page: parseOptionalInt(sp.get("page")) ?? 1,
            limit: parseOptionalInt(sp.get("limit")) ?? undefined,
            refresh: forceRefresh,
          });

          return new Response(JSON.stringify(payload), {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": forceRefresh
                ? "no-store"
                : "public, s-maxage=300, stale-while-revalidate=900",
            },
          });
        } catch (error) {
          return new Response(
            JSON.stringify({
              error: true,
              message:
                error instanceof Error
                  ? error.message
                  : "Gagal mengambil data formasi dari server SSCASN BKN.",
            }),
            {
              status: 502,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store",
              },
            },
          );
        }
      },
    },
  },
});

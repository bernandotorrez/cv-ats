import { createFileRoute } from "@tanstack/react-router";
import { queryOptions } from "@/lib/sscasn-server";

function parseCsvParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export const Route = createFileRoute("/api/sscasn/options")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        const url = new URL(request.url);
        const sp = url.searchParams;
        const fieldParam = sp.get("field");
        const field = fieldParam === "jabatan" || fieldParam === "lokasi" ? fieldParam : "jurusan";
        const limitRaw = Number(sp.get("limit") || 30);
        const limit = Number.isFinite(limitRaw) ? Math.min(60, Math.max(5, limitRaw)) : 30;

        try {
          const payload = await queryOptions({
            event_id: sp.get("event_id") ?? undefined,
            field,
            q: sp.get("q") ?? undefined,
            instansi: parseCsvParam(sp.get("instansi")),
            jenjang: parseCsvParam(sp.get("jenjang")),
            limit,
          });

          return new Response(JSON.stringify(payload), {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
            },
          });
        } catch (error) {
          return new Response(
            JSON.stringify({
              error: true,
              message:
                error instanceof Error ? error.message : "Gagal memuat daftar opsi filter SSCASN.",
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

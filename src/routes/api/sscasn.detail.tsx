import { createFileRoute } from "@tanstack/react-router";
import { queryDetail } from "@/lib/sscasn-server";

export const Route = createFileRoute("/api/sscasn/detail")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        const url = new URL(request.url);
        const sp = url.searchParams;
        const id = sp.get("id")?.trim();
        const eventId = sp.get("event_id")?.trim() || undefined;

        if (!id) {
          return new Response(
            JSON.stringify({ error: true, message: "Parameter id formasi wajib diisi." }),
            {
              status: 400,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store",
              },
            },
          );
        }

        try {
          const payload = await queryDetail(eventId, id);
          if (!payload) {
            return new Response(
              JSON.stringify({ error: true, message: "Formasi tidak ditemukan." }),
              {
                status: 404,
                headers: {
                  "Content-Type": "application/json; charset=utf-8",
                  "Cache-Control": "no-store",
                },
              },
            );
          }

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
                error instanceof Error
                  ? error.message
                  : "Gagal mengambil detail formasi dari server SSCASN.",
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

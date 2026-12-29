import { emptyExpired } from "@/lib/cms/trash";
import { writable } from "@/lib/storage";

export async function GET(request) {
  const token = process.env.CRON_SECRET;
  if (!token || request.headers.get("authorization") !== `Bearer ${token}`) {
    return new Response(null, { status: 401 });
  }
  if (!writable) return new Response(null, { status: 503 });
  await emptyExpired();
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

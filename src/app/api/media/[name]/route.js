import { readMedia } from "@/lib/cms/media";

export async function GET(_request, { params }) {
  const { name } = await params;
  return (await readMedia(name)) ?? new Response(null, { status: 404 });
}

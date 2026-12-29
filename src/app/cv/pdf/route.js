import { getCv } from "@/lib/cv/store";
import { createPdf } from "@/lib/cv/pdf.mjs";

export async function GET(request) {
  const { data } = await getCv();
  const pdf = await createPdf(data);
  const disposition = new URL(request.url).searchParams.has("download") ? "attachment" : "inline";
  const name = data.name.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="CV-${name || "portfolio"}.pdf"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

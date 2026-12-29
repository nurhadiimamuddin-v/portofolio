import { isAdmin } from "@/lib/blog/auth";
import { uploadMedia } from "@/lib/cms/media";
import { ContentError } from "@/lib/cms/model.mjs";

export async function POST(request) {
  if (request.headers.get("x-cms-upload") !== "1" || !(await isAdmin())) {
    return Response.json({ error: "Please sign in again." }, { status: 403 });
  }
  try {
    return Response.json({ url: await uploadMedia(request) });
  } catch (error) {
    const invalid = error instanceof ContentError;
    return Response.json({ error: invalid ? error.message : "Could not upload the file." }, { status: invalid ? 400 : 500 });
  }
}

import { NextResponse } from "next/server";
import { entryName, entrySeconds, newEntry, pendingName, sessionName } from "@/lib/cms/login.mjs";

export const config = { matcher: "/studio" };

export function proxy(request) {
  const reason = request.nextUrl.searchParams.get("login");
  // The workspace checks the actual session against storage on every request.
  if (request.method !== "GET" || (request.cookies.has(sessionName) && reason !== "expired")) {
    return NextResponse.next();
  }
  const { path, proof } = newEntry(process.env.CMS_SESSION_SECRET);
  const url = new URL(`/studio/${path}`, request.url);
  if (reason === "expired" || reason === "denied") url.searchParams.set("login", reason);
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  const options = { path: "/studio", httpOnly: true, sameSite: "lax",
    secure: url.protocol === "https:" || Boolean(process.env.VERCEL) };
  response.cookies.set(entryName, proof, { ...options, maxAge: entrySeconds });
  response.cookies.set(pendingName, "", { ...options, maxAge: 0 });
  return response;
}

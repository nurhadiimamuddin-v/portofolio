import { redirect } from "next/navigation";
import { loginStep, studioUser } from "@/lib/blog/auth";
import { isLoginPath } from "@/lib/cms/login.mjs";
import Login from "../Login";

export default async function SignIn({ params, searchParams }) {
  const { code } = await params;
  if (!isLoginPath(code) || await studioUser().catch(() => null)) redirect("/studio");
  const step = await loginStep(code).catch(() => ({ unavailable: true }));
  const { login } = await searchParams;
  return <Login key={step.nonce || code} path={code} step={step} reason={login} />;
}

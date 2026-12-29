import { connection } from "next/server";
import { getPortfolio } from "@/lib/cms/portfolio";
import Certificates from "./Certificates";

export default async function CertificatesPage() {
  await connection();
  const { certifications, profile } = await getPortfolio();
  return <Certificates certifications={certifications} profile={profile} />;
}

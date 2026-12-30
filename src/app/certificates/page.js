import { connection } from "next/server";
import { getPortfolio } from "@/lib/cms/portfolio";
import { publicCertification } from "@/lib/certifications.mjs";
import Certificates from "./Certificates";

export default async function CertificatesPage() {
  await connection();
  const { certifications, profile } = await getPortfolio();
  return <Certificates certifications={certifications.map(publicCertification)} profile={profile} />;
}

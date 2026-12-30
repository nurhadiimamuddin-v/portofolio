import { notFound } from "next/navigation";
import { getPortfolio } from "@/lib/cms/portfolio";
import { publicCertification } from "@/lib/certifications.mjs";
import CertificateDetail from "./CertificateDetail";

export default async function CertificatePage({ params }) {
  const { id } = await params;
  const { certifications, profile } = await getPortfolio();
  const cert = certifications.find((item) => item.id === id);
  if (!cert) notFound();
  return <CertificateDetail cert={publicCertification(cert)} profile={profile} />;
}

export const gradientColors = {
  Glacier: "#709ee1",
  Lagoon: "#55bcde",
  Jade: "#39b99a",
  Sage: "#98ad70",
  Honey: "#e3ac58",
  Apricot: "#ef8d62",
  Rose: "#df799b",
  Iris: "#a486e3",
};

const issuerLogos = {
  BNSP: "/images/bnsp.png",
  KOMDIGI: "/images/komdigi.png",
};

// Legacy entries include validity and a credential ID in the issuer text.
// Only the public copy is transformed. Studio keeps the original entry.
export function publicCertification(cert) {
  const org = (cert.org || "").replace(/(?:\.[ \t]*)?\bCredential ID\s*:[^\r\n]*/gi, "").trim();
  const validity = org.match(/[.\n]\s*Valid:\s*(.+)$/i);
  const issuer = validity ? org.slice(0, validity.index) : org;
  const organization = issuer.match(/\b(BNSP|KOMDIGI)\b/i)?.[0].toUpperCase();
  const defaultColor = organization === "KOMDIGI" ? gradientColors.Lagoon : gradientColors.Glacier;

  return {
    ...cert,
    org,
    issuer,
    valid: validity?.[1].replace(/\s+-\s+/, " – "),
    issuerLogo: cert.issuerLogo || issuerLogos[organization],
    gradientColor: /^#[a-f\d]{6}$/i.test(cert.gradientColor) ? cert.gradientColor.toLowerCase() : defaultColor,
  };
}

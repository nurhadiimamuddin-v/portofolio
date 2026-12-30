import { CheckIcon, ResetIcon } from "@radix-ui/react-icons";
import { gradientColors, publicCertification } from "@/lib/certifications.mjs";
import { validCover } from "@/lib/blog/posts.mjs";
import card from "@/components/Certifications.module.css";
import Thumbnail from "./Thumbnail";
import ui from "./studio.module.css";

export default function CertificationGradient({ draft, onChange }) {
  const cert = publicCertification(draft);
  const color = cert.gradientColor;
  const value = draft.gradientColor || "";

  return (
    <div className={ui.gradient} role="group" aria-label="Card gradient">
      <div className={ui.gradientHeading}>
        <strong>Card gradient</strong>
        <button type="button" onClick={() => onChange("")} disabled={!value}>
          <ResetIcon aria-hidden /> Use default
        </button>
      </div>
      <div className={`${card.card} ${ui.gradientPreview}`} style={{ "--accent": color }} aria-hidden="true">
        <div>
          {cert.issuerLogo && validCover(cert.issuerLogo) && <Thumbnail className={card.logo} src={cert.issuerLogo} />}
          <strong>{cert.title || "Certificate name"}</strong>
          <span>{cert.valid || cert.year}</span>
        </div>
        {cert.image && validCover(cert.image) && <Thumbnail src={cert.image} />}
      </div>
      <div className={ui.swatches}>
        {Object.entries(gradientColors).map(([name, hex]) => (
          <button type="button" key={name} style={{ "--accent": hex }}
            aria-pressed={color === hex} onClick={() => onChange(hex)}>
            {name}
            {color === hex && <CheckIcon aria-hidden />}
          </button>
        ))}
      </div>
      <div className={ui.customColor}>
        <label htmlFor="gradient-color">Custom color</label>
        <input id="gradient-color" type="color" value={color} onChange={event => onChange(event.target.value)} />
        <input aria-label="Hex color" name="gradientColor" type="text" value={value}
          placeholder={color} maxLength={7} pattern="#[0-9a-fA-F]{6}" title="Enter a color like #709ee1"
          onChange={event => onChange(event.target.value)} />
      </div>
      <small>The color fades to white from the bottom left. Use default to match the issuer.</small>
    </div>
  );
}

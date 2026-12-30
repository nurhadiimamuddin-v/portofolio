"use client";

import { useId, useState } from "react";
import { GitHubLogoIcon, InstagramLogoIcon, LinkedInLogoIcon } from "@radix-ui/react-icons";
import { googleSans } from "./fonts";
import { ThreadsLogoIcon, XLogoIcon } from "./SocialIcons";
import styles from "./Contact.module.css";

const socialLinks = [
  ["linkedin", "LinkedIn", LinkedInLogoIcon],
  ["github", "GitHub", GitHubLogoIcon],
  ["instagram", "Instagram", InstagramLogoIcon],
  ["threads", "Threads", ThreadsLogoIcon],
  ["x", "X", XLogoIcon],
];

function FormLight() {
  const gradient = useId();
  return (
    <span className={styles.light} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" x2="100">
            <stop stopColor="#4f7cff" />
            <stop offset=".5" stopColor="#22c7d9" />
            <stop offset="1" stopColor="#0bc980" />
          </linearGradient>
        </defs>
        <path d="M-38 33 C3 4 28 78 60 50 S108 17 138 40"
          stroke={`url(#${gradient})`} strokeWidth="12" fill="none" />
      </svg>
    </span>
  );
}

export default function Contact({ profile }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [statusMsg, setStatusMsg] = useState("");
  const heading = profile.contactHeading.trim();

  const handleChange = (e) => {
    if (status === "success" || status === "error") {
      setStatus("idle");
      setStatusMsg("");
    }
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "loading") return;
    if (!formData.name.trim() || !formData.message.trim()) {
      setStatus("error");
      setStatusMsg("Please enter your name and message.");
      return;
    }
    setStatus("loading");
    setStatusMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setStatus("success");
        setFormData({ name: "", email: "", message: "" });
        setStatusMsg("Your message has been received.");
      } else {
        setStatus("error");
        setStatusMsg(res.status === 400 ? "Please check your name, email address and message."
          : res.status === 429 ? "Please wait a minute before sending another message."
          : "Your message could not be sent. Please try again later.");
      }
    } catch {
      setStatus("error");
      setStatusMsg("Check your connection and try again.");
    }
  };

  return (
    <section className={`container portfolio-section ${styles.section}`} id="contact" aria-labelledby="contact-title">
      <div className={styles.layout}>
        <header className={styles.header}>
          <h2 id="contact-title" className={`portfolio-heading ${styles.heading}`} aria-label={heading}>
            {heading.split(/(i)/).map((part, index) =>
              part === "i" ? <span key={index} className={styles.dottedI}>{part}</span> : part
            )}
          </h2>
          <div className={styles.socials}>
            {socialLinks.map(([key, label, Icon]) => (
              <a key={key} href={profile[key]} aria-label={label} title={label} target="_blank" rel="noopener noreferrer">
                <Icon width={20} height={20} aria-hidden />
              </a>
            ))}
          </div>
        </header>

        <form className={styles.form} onSubmit={handleSubmit} aria-labelledby="contact-form-title">
          <FormLight />
          <header className={styles.formHeader}>
            <h3 id="contact-form-title" className={googleSans.className}>{profile.contactFormTitle}</h3>
            <p>{profile.contactFormSubtitle}</p>
          </header>
          <div className={styles.field}>
            <label htmlFor="name">{profile.namePlaceholder}</label>
            <input
              type="text"
              id="name"
              name="name"
              autoComplete="name"
              readOnly={status === "loading"}
              required
              maxLength={100}
              value={formData.name}
              onChange={handleChange}
              suppressHydrationWarning
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="email">{profile.emailPlaceholder}</label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              readOnly={status === "loading"}
              maxLength={254}
              value={formData.email}
              onChange={handleChange}
              suppressHydrationWarning
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="message">{profile.messagePlaceholder}</label>
            <textarea
              id="message"
              name="message"
              readOnly={status === "loading"}
              required
              maxLength={5000}
              rows={3}
              value={formData.message}
              onChange={handleChange}
              data-lenis-prevent=""
              suppressHydrationWarning
            />
          </div>
          <button
            className={`${styles.send} ${googleSans.className}`}
            type="submit"
            disabled={status === "loading"}
            suppressHydrationWarning
          >
            {status === "loading" ? "Sending…" : profile.sendLabel}
          </button>
          {statusMsg && (
            <p className={styles.feedback} role={status === "error" ? "alert" : "status"}>
              {statusMsg}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import ScrollReveal from "./ScrollReveal";

export default function Works({ projects, profile }) {

  return (
    <section className="works-section" id="works">
      <div className="container">
        {/* Section Header */}
        <ScrollReveal>
          <div className="works-header">
            <div className="works-header-left">
              <h2 className="works-title">
                {profile.projectIntro}
                <br />
                <span style={{ backgroundColor: "var(--color-blue)", color: "white", padding: "0 12px" }}>{profile.projectAccent}</span>{` ${profile.projectEnd}`}
              </h2>
            </div>
            {/* View All Projects button removed as per user request */}
          </div>
        </ScrollReveal>

        {/* Projects Grid */}
        <div className="works-grid">
          {projects.map((project, i) => (
            <ScrollReveal key={project.id} delay={(i % 3) * 0.15}>
              <a
                href={project.link && project.link !== "#" ? project.link : undefined}
                target={project.link && project.link !== "#" ? "_blank" : undefined}
                rel={project.link && project.link !== "#" ? "noopener noreferrer" : undefined}
                className="works-card"
                style={{ 
                  position: 'relative',
                  cursor: !project.link || project.link === "#" ? "default" : "pointer"
                }}
                onClick={(e) => {
                  if (!project.link || project.link === "#") e.preventDefault();
                }}
              >
                {/* Card Image Area with CSS Gradient Background */}
                <div className="works-card-image-wrapper">
                  {/* Hover View Button */}
                  <div className="works-card-arrow" style={{
                    backgroundColor: !project.link || project.link === "#" ? "rgba(69, 92, 233, 0.5)" : undefined,
                  }}>
                    View
                  </div>
                  {/* Project Screenshot */}
                  <div className="works-card-image">
                    <Image
                      src={project.image}
                      unoptimized={project.image.startsWith("https:") || project.image.startsWith("/api/media/")}
                      alt={project.name}
                      fill
                      style={{ objectFit: "contain" }}
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                </div>

                {/* Card Info */}
                <div className="works-card-info" style={{ padding: '0.2em 0.15em 0', fontFamily: 'Inter, sans-serif', color: 'var(--color-dark)' }}>
                  <p className="body-text-m" style={{ margin: '0 0 8px', color: 'rgba(28, 29, 32, 0.8)', fontWeight: 500, fontSize: '14px' }}>
                    {project.name} - {project.year}
                  </p>
                  <h3 className="heading-h4" style={{ margin: 0, letterSpacing: '-0.01em', fontSize: 'clamp(18px, 1vw, 22px)' }}>{project.role}</h3>
                </div>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

import { connection } from "next/server";
import { getPortfolio } from "@/lib/cms/portfolio";
import SmoothScroll from "@/components/SmoothScroll";
import LatestPosts from "@/components/blog/LatestPosts";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";

import TechMarquee from "@/components/TechMarquee";
import Works from "@/components/Works";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";

export async function generateMetadata() {
  await connection();
  const { profile } = await getPortfolio();
  const title = `${profile.name} | ${profile.profession}`;
  return {
    title, description: profile.metaDescription,
    openGraph: { title, description: profile.shareDescription, type: "website" },
  };
}

export default async function Home() {
  await connection();
  const { profile, projects, education, technologies, careers, certifications } = await getPortfolio();
  return (
    <SmoothScroll>
      <main
        style={{
          position: "relative",
          zIndex: 2,
          backgroundColor: "var(--color-light)",
        }}
      >
        <Navbar profile={profile} />
        <Hero profile={profile} />

        <TechMarquee education={education} technologies={technologies} />
        <Works projects={projects} profile={profile} />
        <Experience career={careers} certifications={certifications} profile={profile} />
        <LatestPosts profile={profile} />
        <Contact profile={profile} />
      </main>
    </SmoothScroll>
  );
}

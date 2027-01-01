"use client";

import React from "react";
import SmoothScroll from "@/components/smooth-scroll";
import { cn } from "@/lib/utils";
import AnimatedBackground from "@/components/animated-background";
import SkillsSection from "@/components/sections/skills";
import ExperienceSection from "@/components/sections/experience";
import ProjectsSection from "@/components/sections/projects";
import DockerImagesSection from "@/components/sections/docker-images";
import ContactSection from "@/components/sections/contact";
import HeroSection from "@/components/sections/hero";
import GithubContributionsSection from "@/components/sections/github-contributions";

function MainPage() {
  return (
    <SmoothScroll>
      <AnimatedBackground />
      <main className={cn("canvas-overlay-mode")}>
        <HeroSection />
        <SkillsSection />
        <ExperienceSection />
        <ProjectsSection />
        <DockerImagesSection />
        <GithubContributionsSection />
        <ContactSection />
      </main>
    </SmoothScroll>
  );
}

export default MainPage;

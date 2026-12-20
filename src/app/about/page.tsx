"use client";
import React, { useEffect, useState } from "react";
import {
  FaCertificate,
  FaDocker,
  FaEnvelope,
  FaGithub,
  FaGraduationCap,
  FaLinkedin,
  FaPhone,
} from "react-icons/fa6";
import { SiLeetcode } from "react-icons/si";
import { SKILLS } from "@/data/constants";

// @ts-ignore
import { Splide, SplideSlide } from "@splidejs/react-splide";
import "@splidejs/react-splide/css";
import { config } from "@/data/config";
import { DocLink } from "@/components/doc-viewer";

const CONTACT_LINKS = [
  {
    name: "Email",
    content: config.email,
    href: `mailto:${config.email}`,
    icon: <FaEnvelope height={"50px"} />,
  },
  {
    name: "Phone",
    content: config.phone,
    href: config.phoneHref,
    icon: <FaPhone height={"50px"} />,
  },
  {
    name: "LinkedIn",
    href: config.social.linkedin,
    content: "/nitin-panwar-0329b4328",
    icon: <FaLinkedin height={"50px"} />,
  },
  {
    name: "GitHub",
    href: config.social.github,
    content: "/nitin-panwar-6963",
    icon: <FaGithub height={"50px"} />,
  },
  {
    name: "Docker Hub",
    href: config.social.dockerhub,
    content: "/u/nitinpanwar6963",
    icon: <FaDocker height={"50px"} />,
  },
  {
    name: "LeetCode",
    href: config.social.leetcode,
    content: "/u/nitinpanwar6963",
    icon: <SiLeetcode height={"50px"} />,
  },
];

const TOOLS = Object.values(SKILLS);

const SKILL_GROUPS = Array.from(new Set(Object.values(SKILLS).map((sk) => sk.category))).map((title) => ({
  title,
  items: Object.values(SKILLS)
    .filter((sk) => sk.category === title)
    .map((sk) => sk.label)
    .join(", "),
}));

const CERTIFICATIONS = [
  "Python for DevOps",
  "AWS for DevOps",
  "Amazon Web Services (AWS) Training",
];

function Page() {
  const [toolsLoaded, setToolsLoaded] = useState(false);
  useEffect(() => {
    setToolsLoaded(true);
  }, []);
  return (
    <div className="container mx-auto px-4 md:px-[50px] xl:px-[200px] text-slate-700 dark:text-zinc-300 pt-20 pb-20">
      <div className="flex flex-col lg:flex-row gap-5">
        <aside className="w-full md:basis-1/4">
          <div
            className="p-4 md:p-8 lg:p-10 rounded-2xl border-[.5px] border-slate-300 dark:border-zinc-600"
            style={{
              backdropFilter: "blur(2px)",
            }}
          >
            <div className="flex flex-row lg:flex-col items-center">
              <div className="flex justify-center items-center lg:w-full lg:aspect-square bg-slate-100 dark:bg-zinc-800 rounded-xl lg:mb-5 overflow-hidden">
                <img
                  className="rounded-full lg:rounded-none object-cover w-[100px] md:w-[150px] lg:w-full aspect-square bg-slate-100 dark:bg-zinc-800"
                  alt="Nitin Panwar"
                  src="/assets/me.jpg"
                />
              </div>
              <div className="flex flex-col gap-3 lg:items-center ml-10 md:ml-20 lg:ml-0">
                <p className="text-center text-xl">{config.author}</p>
                <div className="text-xs bg-slate-200 dark:bg-zinc-700 w-fit px-3 py-1 rounded-full">
                  {config.role}
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <hr className="my-10 border-slate-300 dark:border-zinc-600" />
              <ul className="flex flex-col gap-3">
                {CONTACT_LINKS.map((link) => (
                  <li key={link.name}>
                    <a
                      className="flex items-center px-3 gap-3 w-full h-12 border-slate-300 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 hover:border-slate-400 dark:hover:border-zinc-600 border-[.5px] rounded-md "
                      href={link.href}
                      target={link.href.startsWith("http") ? "_blank" : undefined}
                    >
                      <div className="w-8">{link.icon}</div>
                      <div className="flex flex-col">
                        <div className="text-sm">{link.name}</div>
                        <div className="text-xs text-slate-500 dark:text-zinc-500">
                          {link.content}
                        </div>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
        <main className="basis-3/4 w-[500px]">
          <div
            className="p-10 border-[.5px] rounded-md border-slate-300 dark:border-zinc-600"
            style={{ backdropFilter: "blur(2px)" }}
          >
            <h1 className="text-3xl mb-10 lg:md-20">About me</h1>
            <p className="mb-6 text-roboto">
              Hey there! I&apos;m Nitin, a Cloud &amp; DevOps Engineer with
              hands-on experience in AWS, Kubernetes, Docker, Terraform (IaC),
              Ansible, and Jenkins CI/CD.
            </p>
            <p className="mb-10">
              I recently completed my DevOps Engineer Internship at HustleGrad
              Pvt Ltd (July 2026 – October 2026), where I delivered automated
              CI/CD pipelines, containerized workloads, and DevSecOps security
              workflows for reliable cloud infrastructure and high-availability
              deployments.
            </p>

            <h1 className="text-3xl mb-10 lg:md-20">Technical skills</h1>
            <div className="mb-10 flex flex-col gap-5">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="text-slate-900 dark:text-zinc-100 mb-1">{group.title}</p>
                  <p className="text-sm text-slate-600 dark:text-zinc-400">{group.items}</p>
                </div>
              ))}
            </div>

            <h1 className="text-3xl mb-10 lg:md-20">Education</h1>
            <div className="mb-10 flex gap-4 items-start">
              <FaGraduationCap size={28} className="mt-1 shrink-0" />
              <div>
                <p className="text-slate-900 dark:text-zinc-100">
                  Bachelor of Technology (B.Tech) in Computer Science and
                  Engineering
                </p>
                <p className="text-sm text-slate-600 dark:text-zinc-400">
                  Meerut Institute of Engineering and Technology (MIET), Meerut,
                  India
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">2024 – 2028 · Pursuing</p>
              </div>
            </div>

            <h1 className="text-3xl mb-10 lg:md-20">Certifications</h1>
            <ul className="mb-10 flex flex-col gap-3">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert} className="flex items-center gap-3">
                  <FaCertificate size={18} className="shrink-0" />
                  <span>{cert}</span>
                </li>
              ))}
              <li className="flex items-center gap-3">
                <FaCertificate size={18} className="shrink-0" />
                <DocLink
                  className="underline underline-offset-4"
                  href={config.certificate}
                  title="Internship Completion Certificate"
                >
                  HustleGrad internship completion certificate
                </DocLink>
              </li>
            </ul>

            <h1 className="text-3xl mb-10 lg:md-20">My tech stack</h1>
            <div className="mb-5">
              {!toolsLoaded ? (
                <p className="h-[100px]"></p>
              ) : (
                <Splide
                  options={{
                    type: "loop",
                    interval: 2000,
                    autoplay: true,
                    pagination: false,
                    speed: 2000,
                    perPage: 3,
                    perMove: 1,
                    rewind: true,
                    easing: "cubic-bezier(0.25, 1, 0.5, 1)",
                    arrows: false,
                  }}
                  aria-label="Tools I use"
                >
                  {TOOLS.map((tool) => (
                    <SplideSlide key={tool.name}>
                      <div
                        title={tool.category}
                        className="w-fit px-3 py-2 border-[.5px] border-slate-300 dark:border-zinc-600 rounded-md text-sm flex items-center gap-2"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: tool.color === "#000000" ? "#9ca3af" : tool.color }}
                        />
                        {tool.label}
                      </div>
                    </SplideSlide>
                  ))}
                </Splide>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Page;

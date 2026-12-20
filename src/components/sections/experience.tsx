"use client";
import { EXPERIENCE, SkillNames, SKILLS } from "@/data/constants";
import { TECH_LOGOS } from "@/data/tech-logos";
import { config } from "@/data/config";
import { DocLink } from "@/components/doc-viewer";
import { SectionHeader } from "./section-header";
import SectionWrapper from "../ui/section-wrapper";
import { motion } from "framer-motion";
import { Award, Briefcase, CheckCircle2, ExternalLink, GraduationCap } from "lucide-react";
import { ReactNode } from "react";

const EDUCATION = {
  degree: "Bachelor of Technology (B.Tech), Computer Science and Engineering",
  school: "Meerut Institute of Engineering and Technology (MIET), Meerut, India",
  period: "2024 - 2028",
};
const CERTIFICATIONS = ["Python for DevOps", "AWS for DevOps", "Amazon Web Services (AWS) Training"];

const STATS = [
  { value: "4", label: "months of hands-on DevOps" },
  { value: "3", label: "automated DevOps projects" },
  { value: "3", label: "certifications" },
];

const ExperienceSection = () => {
  const exp = EXPERIENCE[0];
  return (
    <SectionWrapper id="experience" className="flex flex-col items-center justify-center min-h-[120vh] py-20 z-10">
      <div className="w-full max-w-4xl px-4 md:px-8 mx-auto">
        <SectionHeader id="experience" title="Experience" desc="My professional journey." className="static mb-10 md:mb-14 mt-0" />

        {/* quick facts, all taken from the resume */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-10 md:mb-14">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-xl border border-slate-300/70 bg-white/85 dark:border-white/10 dark:bg-slate-950/75 px-3 py-4 text-center"
            >
              <div className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-cyan-300 to-violet-400 bg-clip-text text-transparent">{s.value}</div>
              <div className="mt-1 text-xs md:text-sm text-slate-600 dark:text-slate-400">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* timeline */}
        <div className="relative pl-8 md:pl-12">
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute left-3 md:left-5 top-2 bottom-2 w-px origin-top bg-gradient-to-b from-cyan-400/70 via-violet-400/40 to-transparent"
          />

          <TimelineItem icon={<Briefcase className="w-4 h-4" />} index={0}>
            <Glow>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{exp.title}</h3>
                  <p className="text-base font-medium text-cyan-700 dark:text-cyan-300/90">{exp.company}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">{exp.startDate} - {exp.endDate}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                  </span>
                </div>
              </div>

              <ul className="mt-5 space-y-3">
                {exp.description.map((point, i) => (
                  <li key={i} className="flex gap-3 text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="mt-1 w-4 h-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-2">
                {exp.skills.map((name) => (
                  <SkillChip key={name} skillName={name} />
                ))}
              </div>

              <DocLink
                href={config.certificate}
                title="Internship Completion Certificate"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-800 dark:text-cyan-200 transition-colors hover:bg-cyan-400/20"
              >
                <Award className="w-4 h-4" /> View completion certificate <ExternalLink className="w-3.5 h-3.5" />
              </DocLink>
            </Glow>
          </TimelineItem>

          <TimelineItem icon={<GraduationCap className="w-4 h-4" />} index={1}>
            <Glow>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">{EDUCATION.degree}</h3>
                  <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">{EDUCATION.school}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">{EDUCATION.period}</span>
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">Pursuing</span>
                </div>
              </div>
            </Glow>
          </TimelineItem>

          <TimelineItem icon={<Award className="w-4 h-4" />} index={2}>
            <Glow>
              <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">Certifications</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {CERTIFICATIONS.map((c) => (
                  <span key={c} className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1.5 text-sm text-violet-800 dark:text-violet-200">
                    <Award className="w-3.5 h-3.5" /> {c}
                  </span>
                ))}
              </div>
            </Glow>
          </TimelineItem>
        </div>
      </div>
    </SectionWrapper>
  );
};

/** one stop on the timeline: glowing dot on the rail + the card, sliding in */
const TimelineItem = ({ icon, index, children }: { icon: ReactNode; index: number; children: ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, x: -24 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
    className="relative mb-8 last:mb-0"
  >
    <span className="absolute -left-[34px] md:-left-[46px] top-5 flex h-8 w-8 items-center justify-center rounded-full border border-cyan-400/60 bg-white dark:bg-slate-950 text-cyan-600 dark:text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,.5)]">
      {icon}
    </span>
    {children}
  </motion.div>
);

/** card with a thin cyan-to-violet gradient border */
const Glow = ({ children }: { children: ReactNode }) => (
  <div className="rounded-2xl bg-gradient-to-br from-cyan-400/40 via-slate-300/20 to-violet-500/40 dark:via-white/5 p-px transition-shadow duration-300 hover:shadow-[0_0_32px_rgba(99,102,241,.25)]">
    <div className="rounded-[15px] bg-white/92 dark:bg-slate-950/90 p-5 md:p-7">{children}</div>
  </div>
);

const SkillChip = ({ skillName }: { skillName: SkillNames }) => {
  const skill = SKILLS[skillName];
  const logo = TECH_LOGOS[skill.name];
  const color = logo?.color ?? "#94a3b8";
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs md:text-sm text-slate-800 dark:text-slate-200 transition-transform duration-200 hover:-translate-y-0.5"
      style={{ borderColor: `${color}55`, background: `${color}14` }}
    >
      {logo && (
        <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
          <path d={logo.path} fill={color} />
        </svg>
      )}
      {skill.label}
    </span>
  );
};

export default ExperienceSection;

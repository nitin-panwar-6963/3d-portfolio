import RoadGuardCarousel from "@/components/roadguard-carousel";
import { Button } from "@/components/ui/button";
import { TypographyH3, TypographyP } from "@/components/ui/typography";
import { ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";
import {
  SiAnsible,
  SiDocker,
  SiGithub,
  SiGnubash,
  SiJenkins,
  SiKubernetes,
  SiLinux,
  SiPython,
  SiTerraform,
  SiTrivy,
} from "react-icons/si";
import { TbShieldCheck } from "react-icons/tb";

const BASE_PATH = "/assets/projects-screenshots";
const GH = "https://github.com/nitin-panwar-6963";


const ROADGUARD_SLIDES = [
  { file: "cover.png", alt: "Azure DevOps architecture diagram" },
  { file: "terraform-apply.png", alt: "Terraform apply output" },
  { file: "ansible-deploy.png", alt: "Ansible playbook recap" },
  { file: "ci-cd.png", alt: "GitHub Actions Docker workflow success" },
  { file: "azure-vm.png", alt: "Azure virtual machine running" },
  { file: "azure-vnet.png", alt: "Azure VNet, Subnets, NIC and Route Table" },
  { file: "live-detection.png", alt: "Live detection screen" },
].map(({ file, alt }) => ({
  src: `${BASE_PATH}/roadguard-ai/${file}`,
  alt
}));


type ProjectLink = { label: string; href: string };

const ProjectsLinks = ({ links }: { links: ProjectLink[] }) => {
  return (
    <div className="flex flex-col md:flex-row flex-wrap items-center justify-start gap-3 my-3 mb-8">
      {links.map((link) => (
        <Link
          key={link.href + link.label}
          className="font-mono underline flex gap-2"
          rel="noopener"
          target="_new"
          href={link.href}
        >
          <Button variant={"default"} size={"sm"}>
            {link.label}
            <ArrowUpRight className="ml-3 w-5 h-5" />
          </Button>
        </Link>
      ))}
    </div>
  );
};

/** Little "GitHub → Jenkins → Docker → Kubernetes" style flow shown inside each project */
const PipelineFlow = ({ steps }: { steps: string[] }) => (
  <div className="flex flex-wrap items-center justify-center gap-2 my-6 font-mono text-xs md:text-sm">
    {steps.map((step, i) => (
      <div key={step} className="flex items-center gap-2">
        <span className="px-3 py-1 rounded-full border border-zinc-500/50 bg-zinc-500/10">
          {step}
        </span>
        {i < steps.length - 1 && <span className="opacity-60">→</span>}
      </div>
    ))}
  </div>
);

const Bullets = ({ items }: { items: ReactNode[] }) => (
  <ul className="list-disc ml-6">
    {items.map((item, i) => (
      <li key={i} className="font-mono mb-2">
        {item}
      </li>
    ))}
  </ul>
);

export type Skill = {
  title: string;
  bg: string;
  fg: string;
  icon: ReactNode;
};
const PROJECT_SKILLS = {
  terraform: { title: "Terraform", bg: "black", fg: "white", icon: <SiTerraform /> },
  ansible: { title: "Ansible", bg: "black", fg: "white", icon: <SiAnsible /> },
  docker: { title: "Docker", bg: "black", fg: "white", icon: <SiDocker /> },
  kubernetes: { title: "Kubernetes", bg: "black", fg: "white", icon: <SiKubernetes /> },
  jenkins: { title: "Jenkins", bg: "black", fg: "white", icon: <SiJenkins /> },
  github: { title: "GitHub", bg: "black", fg: "white", icon: <SiGithub /> },
  linux: { title: "Linux", bg: "black", fg: "white", icon: <SiLinux /> },
  python: { title: "Python", bg: "black", fg: "white", icon: <SiPython /> },
  bash: { title: "Bash", bg: "black", fg: "white", icon: <SiGnubash /> },
  sonarqube: { title: "SonarQube", bg: "black", fg: "white", icon: <TbShieldCheck /> },
  trivy: { title: "Trivy", bg: "black", fg: "white", icon: <SiTrivy /> },
  smtp: { title: "SMTP", bg: "black", fg: "white", icon: <Mail /> },
  yolo: {
    title: "YOLOv8",
    bg: "black",
    fg: "white",
    icon: <span className="text-[10px] font-bold">YOLO</span>,
  },
};

export type Project = {
  id: string;
  category: string;
  title: string;
  src: string;
  screenshots: string[];
  /**
   * "frontend" = CI/CD & automation group, "backend" = platform & infra group.
   * (keys kept so the rest of the UI keeps working; labels are set in sections/projects.tsx)
   */
  skills: { frontend: Skill[]; backend: Skill[] };
  content: React.ReactNode | any;
  github?: string;
  live: string;
};

const projects: Project[] = [
  {
    id: "roadguard-ai",
    category: "DevOps & IaC",
    title: "RoadGuard AI",
    src: `${BASE_PATH}/roadguard-ai/cover.png`,
    screenshots: ROADGUARD_SLIDES.map((slide) => slide.src.split("/").pop()!),
    skills: {
      frontend: [
        PROJECT_SKILLS.jenkins,
        PROJECT_SKILLS.github,
        PROJECT_SKILLS.ansible,
        PROJECT_SKILLS.terraform,
      ],
      backend: [
        PROJECT_SKILLS.docker,
        PROJECT_SKILLS.kubernetes,
        PROJECT_SKILLS.linux,
        PROJECT_SKILLS.python,
      ],
    },
    live: `${GH}/RoadGuardAI-Nitin`,
    github: `${GH}/RoadGuardAI-Nitin`,
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Cloud-Native DevOps &amp; IaC Platform
          </TypographyP>
          <RoadGuardCarousel slides={ROADGUARD_SLIDES} />
          <PipelineFlow
            steps={["GitHub", "Jenkins", "Docker Hub", "Kubernetes"]}
          />
          <TypographyP className="font-mono">
            RoadGuard AI is delivered through a fully automated
            GitHub → Jenkins → Docker → Kubernetes workflow, with the
            infrastructure and server setup defined as code.
          </TypographyP>
          <ProjectsLinks
            links={[
              { label: "App & CI/CD Repo", href: `${GH}/RoadGuardAI-Nitin` },
              { label: "K8s Manifests Repo", href: `${GH}/RoadGuardAI-k8s` },
              {
                label: "Terraform / Ansible Repo",
                href: `${GH}/roadguard-iac-ansible-automation`,
              },
            ]}
          />
          <TypographyH3 className="my-4 mt-8">Containers &amp; CI/CD</TypographyH3>
          <Bullets
            items={[
              "Containerized RoadGuard AI with multi-stage Dockerfiles and automated build, verification, and Docker Hub image publishing via Jenkins CI/CD pipelines.",
            ]}
          />
          <TypographyH3 className="my-4 mt-8">Infrastructure as Code</TypographyH3>
          <Bullets
            items={[
              "Provisioned cloud infrastructure as code with Terraform.",
              "Automated server configuration and environment setup using reusable Ansible Playbooks & Roles.",
            ]}
          />
          <TypographyH3 className="my-4 mt-8">Kubernetes</TypographyH3>
          <Bullets
            items={[
              "Authored declarative Kubernetes manifests (Deployments, Services, Ingress) to deliver repeatable GitHub → Jenkins → Docker → Kubernetes deployment workflows.",
            ]}
          />
        </div>
      );
    },
  },
  {
    id: "hazardlens",
    category: "Real-time detection",
    title: "HazardLens",
    src: `${BASE_PATH}/hazardlens/cover.png`,
    screenshots: ["cover.png"],
    skills: {
      frontend: [
        PROJECT_SKILLS.jenkins,
        PROJECT_SKILLS.github,
        PROJECT_SKILLS.ansible,
        PROJECT_SKILLS.terraform,
      ],
      backend: [
        PROJECT_SKILLS.docker,
        PROJECT_SKILLS.kubernetes,
        PROJECT_SKILLS.linux,
        PROJECT_SKILLS.python,
        PROJECT_SKILLS.yolo,
      ],
    },
    live: `${GH}/hazardlens`,
    github: `${GH}/hazardlens`,
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Real-Time Fire Detection &amp; Surveillance System
          </TypographyP>
          <PipelineFlow
            steps={["GitHub", "Jenkins", "Docker", "Kubernetes"]}
          />
          <TypographyP className="font-mono">
            HazardLens detects fire and other hazards in real time using
            YOLOv8, wrapped in a web application and shipped end-to-end through
            an automated DevOps pipeline.
          </TypographyP>
          <ProjectsLinks
            links={[
              { label: "HazardLens Repo", href: `${GH}/hazardlens` },
              { label: "Terraform / Ansible Repo", href: `${GH}/hazardlens-terraform-ansible` },
            ]}
          />
          <TypographyH3 className="my-4 mt-8">Application</TypographyH3>
          <Bullets
            items={[
              "Developed a real-time fire and hazard detection web application using Python and YOLOv8, containerized with Docker, and automated end-to-end via Jenkins CI/CD.",
            ]}
          />
          <TypographyH3 className="my-4 mt-8">Infrastructure</TypographyH3>
          <Bullets
            items={[
              "Provisioned cloud infrastructure with Terraform.",
              "Standardized host setup using Ansible Playbooks & Roles.",
              "Orchestrated containerized workloads on Kubernetes.",
            ]}
          />
        </div>
      );
    },
  },
  {
    id: "jurix-ai",
    category: "DevSecOps",
    title: "Jurix AI & Log Analyzer",
    src: `${BASE_PATH}/jurix/cover.png`,
    screenshots: ["cover.png"],
    skills: {
      frontend: [
        PROJECT_SKILLS.jenkins,
        PROJECT_SKILLS.sonarqube,
        PROJECT_SKILLS.trivy,
      ],
      backend: [
        PROJECT_SKILLS.docker,
        PROJECT_SKILLS.kubernetes,
        PROJECT_SKILLS.python,
        PROJECT_SKILLS.bash,
        PROJECT_SKILLS.smtp,
      ],
    },
    live: `${GH}/Nitin-Jurix-AI`,
    github: `${GH}/Nitin-Jurix-AI`,
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Automated DevSecOps &amp; Root-Cause Diagnosis
          </TypographyP>
          <PipelineFlow
            steps={["Jenkins", "SonarQube", "Trivy", "Kubernetes", "Alerts"]}
          />
          <TypographyP className="font-mono">
            Jurix AI pairs a security-gated CI/CD pipeline with Jurix Log
            Analyzer, a failure-detection engine that explains what broke and
            how to fix it.
          </TypographyP>
          <ProjectsLinks
            links={[
              {
                label: "Jurix Log Analyzer Repo",
                href: `${GH}/jurix-log-anlyzer`,
              },
              { label: "Jurix AI Repo", href: `${GH}/Nitin-Jurix-AI` },
            ]}
          />
          <TypographyH3 className="my-4 mt-8">DevSecOps pipeline</TypographyH3>
          <Bullets
            items={[
              "Integrated SonarQube static code-quality gates and Trivy container vulnerability scanning into Jenkins CI/CD.",
              "Managed Deployments, Services, Ingress, HPA, and VPA on Kubernetes.",
            ]}
          />
          <TypographyH3 className="my-4 mt-8">Root-cause analysis engine</TypographyH3>
          <Bullets
            items={[
              "Built a Python/Bash failure-detection and root-cause analysis engine.",
              "Generates automated PDF diagnostic reports with actionable remediation steps.",
              "Sends SMTP alerts to lower MTTR.",
            ]}
          />
        </div>
      );
    },
  },
];

export default projects;


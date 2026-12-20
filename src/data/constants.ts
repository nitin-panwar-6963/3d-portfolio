// NOTE: enum values are just stable ids for each skill node in the 3D scene.
export enum SkillNames {
  PYTHON = "python",
  JAVA = "java",
  BASH = "bash",
  FASTAPI = "fastapi",
  LINUX = "linux",
  AWS = "aws",
  AZURE = "azure",
  DOCKER = "docker",
  KUBERNETES = "kubernetes",
  HELM = "helm",
  JENKINS = "jenkins",
  GITHUB_ACTIONS = "github-actions",
  TERRAFORM = "terraform",
  ANSIBLE = "ansible",
  GIT = "git",
  GITHUB = "github",
  SONARQUBE = "sonarqube",
  TRIVY = "trivy",
  PROMETHEUS = "prometheus",
  GRAFANA = "grafana",
  LOKI = "loki",
  MYSQL = "mysql",
  SUPABASE = "supabase",
  POSTGRESQL = "postgresql",
}
export type Skill = {
  id: number;
  name: string;
  label: string;
  category: string;
  shortDescription: string;
  color: string;
  icon: string;
};

const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";
const SIMPLE = "https://cdn.simpleicons.org";

export const SKILLS: Record<SkillNames, Skill> = {
  [SkillNames.PYTHON]: {
    id: 1,
    name: "python",
    label: "Python",
    category: "Languages & APIs",
    shortDescription: "automation glue for pipelines, scripts and APIs 🐍",
    color: "#3776ab",
    icon: `${DEVICON}/python/python-original.svg`,
  },
  [SkillNames.JAVA]: {
    id: 2,
    name: "java",
    label: "Java",
    category: "Languages & APIs",
    shortDescription: "the enterprise classic I keep in my toolbox ☕",
    color: "#f89820",
    icon: `${DEVICON}/java/java-original.svg`,
  },
  [SkillNames.BASH]: {
    id: 3,
    name: "bash",
    label: "Bash",
    category: "Languages & APIs",
    shortDescription: "one-liners that save hours of clicking ⚡",
    color: "#4eaa25",
    icon: `${DEVICON}/bash/bash-original.svg`,
  },
  [SkillNames.FASTAPI]: {
    id: 4,
    name: "fastapi",
    label: "FastAPI",
    category: "Languages & APIs",
    shortDescription: "fast Python APIs with automatic docs 🚀",
    color: "#009688",
    icon: `${DEVICON}/fastapi/fastapi-original.svg`,
  },
  [SkillNames.LINUX]: {
    id: 5,
    name: "linux",
    label: "Linux",
    category: "Cloud & OS",
    shortDescription: "where servers live and chmod 777 is never the answer 🐧",
    color: "#d1d5db",
    icon: `${DEVICON}/linux/linux-original.svg`,
  },
  [SkillNames.AWS]: {
    id: 6,
    name: "aws",
    label: "AWS",
    category: "Cloud & OS",
    shortDescription: "EC2, EKS, Lambda, S3, IAM, VPC: the whole cloud buffet ☁️",
    color: "#ff9900",
    icon: `${DEVICON}/amazonwebservices/amazonwebservices-original-wordmark.svg`,
  },
  [SkillNames.AZURE]: {
    id: 7,
    name: "azure",
    label: "Microsoft Azure",
    category: "Cloud & OS",
    shortDescription: "Microsoft's cloud, the other big player in my toolbox 🌐",
    color: "#0078d4",
    icon: `${DEVICON}/microsoftazure/microsoftazure-original.svg`,
  },
  [SkillNames.DOCKER]: {
    id: 8,
    name: "docker",
    label: "Docker",
    category: "Containers",
    shortDescription: "multi-stage builds, images shipped to Docker Hub 🐳",
    color: "#2496ed",
    icon: `${DEVICON}/docker/docker-original.svg`,
  },
  [SkillNames.KUBERNETES]: {
    id: 9,
    name: "kubernetes",
    label: "Kubernetes",
    category: "Containers",
    shortDescription: "Deployments, Ingress, HPA and VPA, orchestrated ☸️",
    color: "#326ce5",
    icon: `${DEVICON}/kubernetes/kubernetes-plain.svg`,
  },
  [SkillNames.HELM]: {
    id: 10,
    name: "helm",
    label: "Helm",
    category: "Containers",
    shortDescription: "packaging Kubernetes apps into reusable charts ⛵",
    color: "#0f1689",
    icon: `${DEVICON}/helm/helm-original.svg`,
  },
  [SkillNames.JENKINS]: {
    id: 11,
    name: "jenkins",
    label: "Jenkins",
    category: "CI/CD & IaC",
    shortDescription: "GitHub → Jenkins → Docker → K8s, the pipeline that never sleeps 🤵",
    color: "#d24939",
    icon: `${DEVICON}/jenkins/jenkins-original.svg`,
  },
  [SkillNames.GITHUB_ACTIONS]: {
    id: 12,
    name: "github-actions",
    label: "GitHub Actions",
    category: "CI/CD & IaC",
    shortDescription: "push code, let the workflow do the boring parts ✅",
    color: "#2088ff",
    icon: `${DEVICON}/githubactions/githubactions-original.svg`,
  },
  [SkillNames.TERRAFORM]: {
    id: 13,
    name: "terraform",
    label: "Terraform",
    category: "CI/CD & IaC",
    shortDescription: "infra as code, cloud provisioned straight from a repo 🏗️",
    color: "#7b42bc",
    icon: `${DEVICON}/terraform/terraform-original.svg`,
  },
  [SkillNames.ANSIBLE]: {
    id: 14,
    name: "ansible",
    label: "Ansible",
    category: "CI/CD & IaC",
    shortDescription: "reusable playbooks and roles, servers configured while I sip chai ☕",
    color: "#ee0000",
    icon: `${DEVICON}/ansible/ansible-original.svg`,
  },
  [SkillNames.GIT]: {
    id: 15,
    name: "git",
    label: "Git",
    category: "CI/CD & IaC",
    shortDescription: "the code's personal bodyguard 🕵️",
    color: "#f1502f",
    icon: `${DEVICON}/git/git-original.svg`,
  },
  [SkillNames.GITHUB]: {
    id: 16,
    name: "github",
    label: "GitHub",
    category: "CI/CD & IaC",
    shortDescription: "where every pipeline begins 🐙",
    color: "#000000",
    icon: `${DEVICON}/github/github-original.svg`,
  },
  [SkillNames.SONARQUBE]: {
    id: 17,
    name: "sonarqube",
    label: "SonarQube",
    category: "Security & Quality",
    shortDescription: "code-quality gates: bad code shall not pass 🚧",
    color: "#4e9bcd",
    icon: `${DEVICON}/sonarqube/sonarqube-original.svg`,
  },
  [SkillNames.TRIVY]: {
    id: 18,
    name: "trivy",
    label: "Trivy",
    category: "Security & Quality",
    shortDescription: "container vulnerability scans inside CI/CD 🛡️",
    color: "#1904da",
    icon: `${SIMPLE}/trivy/1904da`,
  },
  [SkillNames.PROMETHEUS]: {
    id: 19,
    name: "prometheus",
    label: "Prometheus",
    category: "Observability",
    shortDescription: "metrics and alerts that tell me before users do 📈",
    color: "#e6522c",
    icon: `${DEVICON}/prometheus/prometheus-original.svg`,
  },
  [SkillNames.GRAFANA]: {
    id: 20,
    name: "grafana",
    label: "Grafana",
    category: "Observability",
    shortDescription: "dashboards that make metrics look good 📊",
    color: "#f46800",
    icon: `${DEVICON}/grafana/grafana-original.svg`,
  },
  [SkillNames.LOKI]: {
    id: 21,
    name: "loki",
    label: "Loki",
    category: "Observability",
    shortDescription: "log aggregation without the heavy indexing bill 🪵",
    color: "#e8a317",
    icon: `${SIMPLE}/loki/e8a317`,
  },
  [SkillNames.MYSQL]: {
    id: 22,
    name: "mysql",
    label: "MySQL",
    category: "Data",
    shortDescription: "the relational workhorse 🐬",
    color: "#4479a1",
    icon: `${DEVICON}/mysql/mysql-original.svg`,
  },
  [SkillNames.SUPABASE]: {
    id: 23,
    name: "supabase",
    label: "Supabase",
    category: "Data",
    shortDescription: "Postgres with auth and APIs out of the box 🔋",
    color: "#3ecf8e",
    icon: `${DEVICON}/supabase/supabase-original.svg`,
  },
  [SkillNames.POSTGRESQL]: {
    id: 24,
    name: "postgresql",
    label: "PostgreSQL",
    category: "Data",
    shortDescription: "the database I trust with real data 🐘",
    color: "#336791",
    icon: `${DEVICON}/postgresql/postgresql-original.svg`,
  },
};

export type Experience = {
  id: number;
  startDate: string;
  endDate: string;
  title: string;
  company: string;
  description: string[];
  skills: SkillNames[];
};

export const EXPERIENCE: Experience[] = [
  {
    id: 1,
    startDate: "Jul 2026",
    endDate: "Oct 2026",
    title: "DevOps Engineer Intern",
    company: "HustleGrad Pvt Ltd",
    description: [
      "Engineered and maintained automated CI/CD pipelines using Jenkins and GitHub Actions to streamline release workflows, enforce build quality, and reduce manual intervention.",
      "Containerized application workloads with Docker, provisioned infrastructure using AWS, Terraform, and Ansible, and deployed scalable services on Kubernetes.",
      "Delivered DevSecOps security workflows for reliable cloud infrastructure and high-availability deployments.",
    ],
    skills: [
      SkillNames.JENKINS,
      SkillNames.GITHUB_ACTIONS,
      SkillNames.DOCKER,
      SkillNames.KUBERNETES,
      SkillNames.TERRAFORM,
      SkillNames.ANSIBLE,
      SkillNames.AWS,
    ],
  },
];

export const themeDisclaimers = {
  light: [
    "Warning: Light mode emits a gazillion lumens of pure radiance!",
    "Caution: Light mode ahead! Please don't try this at home.",
    "Only trained professionals can handle this much brightness. Proceed with sunglasses!",
    "Brace yourself! Light mode is about to make everything shine brighter than your future.",
    "Flipping the switch to light mode... Are you sure your eyes are ready for this?",
  ],
  dark: [
    "Light mode? I thought you went insane... but welcome back to the dark side!",
    "Switching to dark mode... How was life on the bright side?",
    "Dark mode activated! Thanks you from the bottom of my heart, and my eyes too.",
    "Welcome back to the shadows. How was life out there in the light?",
    "Dark mode on! Finally, someone who understands true sophistication.",
  ],
};


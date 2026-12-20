import { config } from "@/data/config";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { Mail } from "lucide-react";

export const Avatar = ({ size = 40, className = "" }: { size?: number; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src="/assets/nitin-avatar.jpg"
    alt={config.author}
    width={size}
    height={size}
    className={`rounded-full object-cover bg-black ${className}`}
    style={{ width: size, height: size }}
  />
);

export const AuthorCard = () => (
  <div className="mt-16 rounded-2xl bg-gradient-to-br from-cyan-400/40 via-slate-300/20 to-violet-500/40 dark:via-white/5 p-px">
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 rounded-[15px] bg-white/80 dark:bg-slate-950/80 p-6 backdrop-blur-md">
      <Avatar size={96} className="ring-2 ring-cyan-400/50 shadow-[0_0_24px_rgba(34,211,238,.35)]" />
      <div className="text-center sm:text-left">
        <p className="text-xs uppercase tracking-wider text-cyan-700 dark:text-cyan-300/80">Written by</p>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{config.author}</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {config.role}. I build automated CI/CD pipelines, containerized workloads and secure cloud infrastructure with AWS, Kubernetes, Docker, Terraform and Jenkins.
        </p>
        <div className="mt-4 flex items-center justify-center sm:justify-start gap-4 text-slate-700 dark:text-slate-300">
          <a href={config.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"><FaLinkedin size={20} /></a>
          <a href={config.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"><FaGithub size={20} /></a>
          <a href={`mailto:${config.email}`} aria-label="Email" className="hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"><Mail size={20} /></a>
        </div>
      </div>
    </div>
  </div>
);

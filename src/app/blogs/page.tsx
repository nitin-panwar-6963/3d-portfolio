import React from "react";
import Link from "next/link";
import { getBlogPosts } from "@/lib/mdx";
import { formatDate, readingTime } from "@/lib/blog-utils";
import { config } from "@/data/config";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CalendarDays, Clock, PenLine } from "lucide-react";
import RevealAnimation from "@/components/reveal-animations";
import { Avatar } from "@/components/blog/author-bits";

export const metadata = {
  title: `Blog | ${config.author}`,
  description: "Notes on Cloud, DevOps, CI/CD, Kubernetes and AWS from Nitin Panwar.",
};

export default function BlogPage() {
  const posts = getBlogPosts().sort((a, b) => new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime());
  const [featured, ...rest] = posts;

  return (
    <div className="container mx-auto px-4 py-24 min-h-screen font-sans max-w-5xl">
      <RevealAnimation>
        <div className="flex flex-col items-center text-center mb-14">
          <Avatar size={104} className="ring-2 ring-cyan-400/50 shadow-[0_0_32px_rgba(34,211,238,.35)]" />
          <h1 className="mt-6 text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 via-sky-600 to-violet-600 dark:from-cyan-300 dark:via-sky-300 dark:to-violet-400">
            Notes from the pipeline
          </h1>
          <p className="mt-4 max-w-2xl text-slate-600 dark:text-zinc-400">
            Cloud, DevOps and the things I learn while building and automating, by {config.author}.
          </p>
        </div>
      </RevealAnimation>

      {featured && (
        <RevealAnimation delay={0.1}>
          <Link href={`/blogs/${featured.slug}`} className="group block">
            <div className="rounded-2xl bg-gradient-to-br from-cyan-400/40 via-slate-300/20 to-violet-500/40 dark:via-white/5 p-px transition-shadow duration-300 group-hover:shadow-[0_0_36px_rgba(99,102,241,.3)]">
              <div className="rounded-[15px] bg-white/80 dark:bg-slate-950/80 p-6 md:p-10 backdrop-blur-md">
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge className="bg-cyan-400/15 text-cyan-700 dark:text-cyan-300 border border-cyan-400/30 hover:bg-cyan-400/15">Latest</Badge>
                  {featured.metadata.tags?.slice(0, 3).map((t) => (
                    <Badge key={t} variant="outline" className="border-slate-300 dark:border-white/15 text-slate-700 dark:text-zinc-300">{t}</Badge>
                  ))}
                </div>
                <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white group-hover:text-cyan-700 dark:group-hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors">{featured.metadata.title}</h2>
                <p className="mt-3 text-slate-600 dark:text-zinc-400 text-base md:text-lg max-w-3xl">{featured.metadata.summary}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-zinc-500">
                  <span className="flex items-center gap-2"><Avatar size={24} />{featured.metadata.author ?? config.author}</span>
                  <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />{formatDate(featured.metadata.publishedAt)}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{readingTime(featured.content)} min read</span>
                  <span className="ml-auto flex items-center gap-1 text-cyan-700 dark:text-cyan-300 font-medium">Read article <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </div>
            </div>
          </Link>
        </RevealAnimation>
      )}

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {rest.map((post, i) => (
          <RevealAnimation key={post.slug} delay={0.15 + i * 0.08}>
            <Link href={`/blogs/${post.slug}`} className="group block h-full">
              <div className="h-full rounded-2xl border border-slate-300/70 dark:border-white/10 bg-white/70 dark:bg-slate-950/60 p-6 backdrop-blur-md transition-colors hover:border-cyan-400/40">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="outline" className="border-cyan-400/30 text-cyan-700 dark:text-cyan-300">{post.metadata.tags?.[0] ?? "Blog"}</Badge>
                  <span className="text-xs text-slate-500 dark:text-zinc-500 flex items-center gap-1"><CalendarDays className="w-3 h-3" />{formatDate(post.metadata.publishedAt)}</span>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white group-hover:text-cyan-700 dark:group-hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors">{post.metadata.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 line-clamp-3">{post.metadata.summary}</p>
                <p className="mt-4 text-xs text-slate-500 dark:text-zinc-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{readingTime(post.content)} min read</p>
              </div>
            </Link>
          </RevealAnimation>
        ))}
        <RevealAnimation delay={0.2}>
          <div className="h-full min-h-[150px] rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-6 flex flex-col items-center justify-center text-center text-slate-500 dark:text-zinc-500">
            <PenLine className="w-6 h-6 mb-2 text-zinc-600" />
            <p className="text-sm">More posts are on the way.</p>
          </div>
        </RevealAnimation>
      </div>
    </div>
  );
}

import React from "react";
import { getBlogPost, getBlogPosts } from "@/lib/mdx";
import { MDXRemote } from "next-mdx-remote/rsc";
import ScrollProgress from "@/components/ui/scroll-progress";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import { config } from "@/data/config";
import { formatDate, readingTime } from "@/lib/blog-utils";
import { Avatar, AuthorCard } from "@/components/blog/author-bits";
import { Badge } from "@/components/ui/badge";
import RevealAnimation from "@/components/reveal-animations";

export async function generateStaticParams() {
  const posts = getBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = getBlogPost(params.slug);
  return {
    title: `${post.metadata.title} | ${config.author}`,
    description: post.metadata.summary,
  };
}

const components = {
  h1: (props: any) => (
    <h1 className="text-3xl md:text-5xl font-bold mt-12 mb-6 text-slate-900 dark:text-zinc-100" {...props} />
  ),
  h2: (props: any) => (
    <h2 className="text-2xl md:text-3xl font-semibold mt-12 mb-4 text-slate-900 dark:text-zinc-100 border-l-4 border-cyan-400 pl-4" {...props} />
  ),
  h3: (props: any) => (
    <h3 className="text-xl md:text-2xl font-semibold mt-8 mb-3 text-slate-700 dark:text-zinc-300" {...props} />
  ),
  p: (props: any) => (
    <p className="text-slate-700 dark:text-zinc-300 leading-relaxed mb-6 text-lg" {...props} />
  ),
  ul: (props: any) => (
    <ul className="list-disc list-outside pl-6 mb-6 text-slate-700 dark:text-zinc-300 space-y-2 marker:text-cyan-400 text-lg" {...props} />
  ),
  ol: (props: any) => (
    <ol className="list-decimal list-outside pl-6 mb-6 text-slate-700 dark:text-zinc-300 space-y-2 marker:text-cyan-400 text-lg" {...props} />
  ),
  li: (props: any) => <li className="pl-1" {...props} />,
  strong: (props: any) => <strong className="text-slate-900 dark:text-zinc-100 font-semibold" {...props} />,
  blockquote: (props: any) => (
    <blockquote
      className="border-l-4 border-cyan-400 pl-4 italic text-slate-600 dark:text-zinc-400 my-6 bg-zinc-900/50 py-2 pr-4 rounded-r"
      {...props}
    />
  ),
  code: (props: any) => (
    <code className="bg-zinc-900 text-cyan-700 dark:text-cyan-300 px-1.5 py-0.5 rounded text-sm font-mono" {...props} />
  ),
  pre: (props: any) => (
    <pre className="bg-zinc-950 p-4 rounded-lg overflow-x-auto mb-6 border border-zinc-800" {...props} />
  ),
  a: (props: any) => (
    <a className="text-cyan-700 dark:text-cyan-300 hover:text-cyan-200 underline underline-offset-4 transition-colors" {...props} />
  ),
};

export default function BlogPost({ params }: { params: { slug: string } }) {
  const post = getBlogPost(params.slug);

  return (
    <div className="min-h-screen relative font-sans">
      <ScrollProgress className="bg-gradient-to-r from-cyan-400 to-violet-500" />

      <div className="container mx-auto px-4 py-24 max-w-3xl">
        <RevealAnimation>
          <Link
            href="/blogs"
            className="inline-flex items-center text-slate-500 dark:text-zinc-500 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors mb-8 group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Blogs
          </Link>
        </RevealAnimation>

        <RevealAnimation delay={0.1}>
          <div className="mb-10">
            <div className="flex gap-2 mb-4 flex-wrap">
              {post.metadata.tags?.map((tag) => (
                <Badge key={tag} variant="outline" className="border-cyan-400/30 text-cyan-700 dark:text-cyan-300">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-5 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-zinc-400">
              {post.metadata.title}
            </h1>
            <p className="text-lg md:text-xl text-slate-600 dark:text-zinc-400 mb-8">{post.metadata.summary}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-slate-500 dark:text-zinc-500 text-sm border-y border-slate-300/70 dark:border-white/10 py-5">
              <div className="flex items-center gap-3">
                <Avatar size={40} className="ring-2 ring-cyan-400/40" />
                <div className="leading-tight">
                  <div className="text-slate-800 dark:text-zinc-200 font-medium">{post.metadata.author ?? config.author}</div>
                  <div className="text-xs text-slate-500 dark:text-zinc-500">{config.role}</div>
                </div>
              </div>
              <div className="flex items-center gap-2"><CalendarDays className="w-4 h-4" />{formatDate(post.metadata.publishedAt)}</div>
              <div className="flex items-center gap-2"><Clock className="w-4 h-4" />{readingTime(post.content)} min read</div>
            </div>
          </div>
        </RevealAnimation>

        <RevealAnimation delay={0.2}>
          <article className="prose prose-invert max-w-none">
            <MDXRemote source={post.content} components={components} />
          </article>
          <AuthorCard />
        </RevealAnimation>
      </div>
    </div>
  );
}

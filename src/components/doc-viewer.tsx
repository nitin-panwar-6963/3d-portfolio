"use client";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Download, ExternalLink, FileText, Loader2, X } from "lucide-react";
import { MouseEvent, ReactNode, createContext, useCallback, useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Doc = { title: string; href: string; download?: string };

const DocCtx = createContext<{ openDoc: (doc: Doc) => void } | null>(null);

export const useDocViewer = () => {
  const ctx = useContext(DocCtx);
  if (!ctx) throw new Error("useDocViewer must be used inside <DocViewerProvider>");
  return ctx;
};

// Google Drive links are shown through their /preview page, everything else is embedded as is
const driveId = (href: string) => href.match(/drive\.google\.com\/file\/d\/([^/?#]+)/)?.[1];
const embedUrl = (href: string) => {
  const id = driveId(href);
  return id ? `https://drive.google.com/file/d/${id}/preview` : `${href.split("#")[0]}#toolbar=1&navpanes=0&pagemode=none&view=FitH`;
};
const downloadUrl = (href: string) => {
  const id = driveId(href);
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : href;
};

/** Opens resume / certificate in a pop-up on top of the page instead of a new browser tab. */
export function DocViewerProvider({ children }: { children: ReactNode }) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const openDoc = useCallback((d: Doc) => { setLoaded(false); setDoc(d); }, []);
  const close = useCallback(() => setDoc(null), []);

  // some browsers never fire onLoad for an embedded PDF, so stop the spinner after a few seconds
  useEffect(() => {
    if (!doc) return;
    const t = setTimeout(() => setLoaded(true), 4000);
    return () => clearTimeout(t);
  }, [doc]);

  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden"; // keep the page behind still
    document.documentElement.classList.add("doc-open"); // the 3D scene and particles pause while a document is open
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
      document.documentElement.classList.remove("doc-open");
    };
  }, [doc, close]);

  const isCert = doc ? /certificate/i.test(doc.title) : false;
  const Icon = isCert ? Award : FileText;
  const btn = "inline-flex h-9 items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10";

  return (
    <DocCtx.Provider value={{ openDoc }}>
      {children}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {doc && (
              <motion.div
                key="doc-viewer"
                data-lenis-prevent
                className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={close}
              >
                <div className="pointer-events-none absolute inset-0 bg-slate-900/50 backdrop-blur-sm dark:bg-black/60" aria-hidden="true" />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={doc.title}
                  className="relative flex h-[84vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-950"
                  initial={{ opacity: 0, y: 30, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-cyan-500/10 to-violet-500/10 px-4 py-3 dark:border-white/10">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="min-w-0 flex-1 truncate text-base font-semibold text-slate-900 dark:text-white">{doc.title}</h2>
                    <a href={doc.href} target="_blank" rel="noopener noreferrer" className={btn} title="Open in a new tab">
                      <ExternalLink className="h-4 w-4" /> <span className="hidden sm:inline">Open</span>
                    </a>
                    <a href={downloadUrl(doc.href)} download={doc.download} target="_blank" rel="noopener noreferrer" className={btn} title="Download">
                      <Download className="h-4 w-4" /> <span className="hidden sm:inline">Download</span>
                    </a>
                    <button type="button" onClick={close} aria-label="Close" className={cn(btn, "w-9 justify-center px-0")}>
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="relative flex-1 bg-slate-100 dark:bg-slate-900">
                    {!loaded && (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-500">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    )}
                    <iframe key={doc.href} src={embedUrl(doc.href)} title={doc.title} className="relative h-full w-full border-0" onLoad={() => setLoaded(true)} />
                  </div>

                  <p className="border-t border-slate-200 px-4 py-2 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                    Preview not loading? Use <b>Open</b> or <b>Download</b> above. Press <kbd className="rounded border border-slate-300 px-1 dark:border-white/20">Esc</kbd> to close.
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </DocCtx.Provider>
  );
}

/** Drop-in replacement for an <a> that opens the document in the viewer (Ctrl/Cmd+click still opens a tab). */
export function DocLink({ href, title, download, className, children }: { href: string; title: string; download?: string; className?: string; children: ReactNode }) {
  const { openDoc } = useDocViewer();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openDoc({ title, href, download });
      }}
    >
      {children}
    </a>
  );
}

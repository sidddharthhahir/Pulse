"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Public read-only demo only (rendered by layout.tsx when PULSE_DEMO=1):
// a one-time welcome card explaining what Pulse is and where to look.
const PORTFOLIO = "https://claude.ai/artifact/X82yznqKVPJRT4dsMwK7ae";
const KEY = "pulse_demo_welcome";

const STOPS = [
  { href: "/", title: "Dashboard", text: "posts published, cost per run, what each content pillar got" },
  { href: "/drafts", title: "Drafts", text: "every post the agents wrote that I approved and published" },
  { href: "/idea-bank", title: "Idea Bank", text: "topics and drafts I rejected, kept for later" },
];

export default function DemoWelcome() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(KEY) === "1";
    } catch {}
    if (!seen) setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="ml-2 underline underline-offset-2 text-amber-100 hover:text-white"
      >
        What is this?
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center p-5 bg-black/70 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dw-title"
            className="w-full max-w-[540px] rounded-xl border border-amber-500/35 bg-[oklch(0.17_0.01_150)] p-7 shadow-2xl text-term-text"
          >
            <div className="mono-label mb-2 text-amber-300">Live demo · read-only</div>
            <h2 id="dw-title" className="text-[22px] font-bold leading-snug mb-2.5">
              The AI pipeline I use to write my LinkedIn posts
            </h2>
            <p className="text-[14.5px] text-term-muted leading-relaxed mb-5">
              Five agents find the latest AI news, rank what&apos;s worth a post and write a draft in my voice.
              I pick the topics and approve every post by hand. Everything here is from my real runs, and
              nothing can be run or posted from this demo.
            </p>
            <div className="mono-label mb-2.5 text-amber-300">Where to look</div>
            <ol className="space-y-2 mb-6">
              {STOPS.map((s, i) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    onClick={close}
                    className="flex gap-3 items-baseline rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 no-underline hover:no-underline hover:border-amber-400/60"
                  >
                    <span className="font-mono text-[12px] text-amber-300">0{i + 1}</span>
                    <span className="text-[14px]">
                      <b className="text-term-text">{s.title}</b>
                      <span className="text-term-muted"> · {s.text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <a href={PORTFOLIO} className="text-[13px] text-term-muted">
                ← Back to Sid&apos;s portfolio
              </a>
              <button
                type="button"
                onClick={close}
                className="rounded-full bg-amber-400 px-5 py-2 text-[14px] font-semibold text-black hover:bg-amber-300"
              >
                Start
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

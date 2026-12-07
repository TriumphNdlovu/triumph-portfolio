"use client";

import { marked } from "marked";
import { useEffect, useMemo, useState } from "react";
import { IoChevronBack, IoChevronForward, IoLockClosed, IoLogoGithub, IoLogoLinkedin, IoReload, IoShareOutline } from "react-icons/io5";
import { PROFILE } from "../data";
import { openExternal, useOS, useWindow } from "../store";
import AppIcon from "../system/AppIcon";
import { PhoneBackButton, useControlsInset } from "../ui";

type Page = { post: string | null };

export default function Blog() {
  const os = useOS();
  const { args, argsKey } = useWindow();
  const [history, setHistory] = useState<Page[]>([{ post: null }]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const page = history[index];

  const navigate = (p: Page) => {
    setHistory((h) => [...h.slice(0, index + 1), p]);
    setIndex((i) => i + 1);
  };

  useEffect(() => {
    if (typeof args?.post === "string") navigate({ post: args.post });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [argsKey]);

  const post = os.posts.find((p) => p.slug === page.post) ?? null;
  // Posts are Markdown files from this repository, so their HTML is trusted.
  const html = useMemo(() => (post ? (marked.parse(post.readmeContent, { async: false }) as string) : ""), [post]);

  const host = typeof window !== "undefined" ? window.location.host : "localhost";
  const path = page.post ? `/blog/${page.post}` : "/blog";

  const reload = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 500);
  };

  const share = async () => {
    const url = `${window.location.origin}/?open=blog`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  const favourites = [
    { label: "Commit Log", sub: "My blog", icon: <AppIcon id="blog" size={56} />, run: () => openExternal(PROFILE.links.blog) },
    {
      label: "GitHub",
      sub: PROFILE.githubUser,
      icon: (
        <span className="flex h-[48px] w-[48px] items-center justify-center rounded-[11px] bg-[#1f2328] text-[28px] text-white">
          <IoLogoGithub />
        </span>
      ),
      run: () => openExternal(PROFILE.links.github),
    },
    {
      label: "LinkedIn",
      sub: PROFILE.name,
      icon: (
        <span className="flex h-[48px] w-[48px] items-center justify-center rounded-[11px] bg-[#0a66c2] text-[28px] text-white">
          <IoLogoLinkedin />
        </span>
      ),
      run: () => openExternal(PROFILE.links.linkedin),
    },
    { label: "Projects", sub: os.isMobile ? "On this iPhone" : "On this Mac", icon: <AppIcon id="projects" size={56} />, run: () => os.openApp("projects") },
  ];

  const inset = useControlsInset();

  return (
    <div className="flex h-full flex-col bg-content">
      <div data-drag className="flex h-[52px] shrink-0 items-center gap-2 border-b border-separator bg-toolbar pr-3" style={{ paddingLeft: inset }}>
        <PhoneBackButton className="-ml-[46px] mr-1" />
        <div className="flex">
          <button type="button" className="tb-btn !min-w-[28px]" aria-label="Back" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            <IoChevronBack />
          </button>
          <button
            type="button"
            className="tb-btn !min-w-[28px]"
            aria-label="Forward"
            disabled={index >= history.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            <IoChevronForward />
          </button>
        </div>
        <div className="mx-auto flex h-[30px] w-full max-w-[520px] items-center gap-2 rounded-[8px] bg-fill px-3 text-mac-body" data-no-drag>
          <IoLockClosed size={11} className="shrink-0 text-label-2" />
          <span className="flex-1 truncate text-center">
            <span className="text-label">{host}</span>
            <span className="text-label-2">{path}</span>
          </span>
          <button type="button" aria-label="Reload" onClick={reload} className="text-label-2 hover:text-label">
            <IoReload size={13} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
        <button type="button" className="tb-btn" aria-label="Copy link" title={copied ? "Link copied" : "Copy link"} onClick={share}>
          <IoShareOutline />
        </button>
      </div>
      <div className="relative h-[2px] shrink-0">
        {loading && <div className="absolute inset-y-0 left-0 w-2/3 animate-pulse bg-accent" />}
      </div>

      <div className="mac-scroll flex-1">
        {post ? (
          <article className="mx-auto max-w-[680px] px-6 py-10 select-text">
            <div className="text-mac-callout text-label-2">
              {post.date} · {post.author}
            </div>
            <h1 className="mb-6 mt-2 font-display text-[32px] font-bold leading-[38px] text-label">{post.title}</h1>
            <div className="mac-prose" dangerouslySetInnerHTML={{ __html: html }} />
          </article>
        ) : page.post ? (
          <div className="mt-24 text-center">
            <div className="text-mac-title2 font-semibold text-label">Page not found</div>
            <p className="mt-2 text-mac-body text-label-2">That post doesn&apos;t exist (yet).</p>
          </div>
        ) : (
          <div className="mx-auto max-w-[760px] px-6 py-10">
            <h2 className="mb-4 text-mac-title2 font-bold text-label">Favourites</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-4">
              {favourites.map((f) => (
                <button key={f.label} type="button" onClick={f.run} className="group flex flex-col items-center gap-2 rounded-[10px] p-2 hover:bg-fill">
                  <span className="flex h-[64px] w-[64px] items-center justify-center rounded-[14px] bg-fill shadow-sm">{f.icon}</span>
                  <span className="text-center leading-tight">
                    <span className="block text-mac-callout text-label">{f.label}</span>
                    <span className="block text-mac-sub text-label-2">{f.sub}</span>
                  </span>
                </button>
              ))}
            </div>

            <h2 className="mb-3 mt-10 text-mac-title2 font-bold text-label">Posts</h2>
            {os.posts.length === 0 && <p className="text-mac-body text-label-2">Loading posts…</p>}
            <div className="space-y-3">
              {os.posts.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => navigate({ post: p.slug })}
                  className="block w-full rounded-[12px] bg-fill p-4 text-left transition-colors hover:bg-fill-2"
                >
                  <div className="text-mac-sub text-label-2">{p.date}</div>
                  <div className="mt-1 text-mac-title3 font-semibold text-label">{p.title}</div>
                  {p.description && <div className="mt-1 text-mac-body text-label-2">{p.description}</div>}
                  <div className="mt-2 text-mac-callout text-accent">Read post →</div>
                </button>
              ))}
            </div>

            <div className="mt-10 rounded-[14px] bg-gradient-to-br from-[#ffbf47] to-[#ff7a00] p-5 text-white">
              <div className="text-mac-title3 font-bold">~ commit log ~</div>
              <p className="mt-1 text-mac-body opacity-90">More writing on my blog: thoughts, experiments and adventures in the tech world.</p>
              <button type="button" className="mt-3 rounded-[6px] bg-white/25 px-3 py-[5px] text-mac-body font-semibold hover:bg-white/35" onClick={() => openExternal(PROFILE.links.blog)}>
                Visit Commit Log
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

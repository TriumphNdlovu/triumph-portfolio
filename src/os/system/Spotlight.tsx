"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  IoCalculator,
  IoDownloadOutline,
  IoLockClosed,
  IoLogoGithub,
  IoLogoLinkedin,
  IoMoon,
  IoNewspaperOutline,
  IoRefresh,
  IoSearch,
  IoSunny,
} from "react-icons/io5";
import { APP_META, LAUNCHABLE, type AppId } from "../appMeta";
import { PROFILE, PROJECTS, SKILLS } from "../data";
import { openExternal, useOS } from "../store";
import { downloadResume } from "./Widgets";
import AppIcon from "./AppIcon";

interface Result {
  key: string;
  group: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  preview: ReactNode;
  run: () => void;
  score: number;
}

/** Hook: close when clicking outside `ref` (ignores the menu-bar toggle buttons). */
export function useOutsideClose(ref: React.RefObject<HTMLElement | null>, onClose: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (ref.current?.contains(t) || t.closest("[data-overlay-toggle]")) return;
      onClose();
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, [ref, onClose, enabled]);
}

function score(q: string, ...fields: (string | undefined)[]) {
  let best = 0;
  for (const f of fields) {
    if (!f) continue;
    const s = f.toLowerCase();
    if (s === q) best = Math.max(best, 100);
    else if (s.startsWith(q)) best = Math.max(best, 80);
    else if (s.split(/[\s\-_.]+/).some((w) => w.startsWith(q))) best = Math.max(best, 60);
    else if (s.includes(q)) best = Math.max(best, 30);
  }
  return best;
}

function calculate(q: string): string | null {
  const expr = q.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/\^/g, "**");
  if (!/^[\d+\-*/().%]+$/.test(expr) || !/\d[+\-*/%]/.test(expr)) return null;
  try {
    // Input is restricted to digits and arithmetic operators by the regex above.
    const v = Function(`"use strict";return (${expr})`)() as unknown;
    if (typeof v !== "number" || !Number.isFinite(v)) return null;
    return Number.isInteger(v) ? v.toLocaleString() : Number(v.toPrecision(12)).toLocaleString(undefined, { maximumFractionDigits: 10 });
  } catch {
    return null;
  }
}

export function Spotlight() {
  const os = useOS();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const close = () => os.setOverlay(null);
  useOutsideClose(ref, close);

  const results = useMemo<Result[]>(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    const out: Result[] = [];

    const calc = calculate(query);
    if (calc !== null)
      out.push({
        key: "calc",
        group: "Calculator",
        title: `= ${calc}`,
        subtitle: q.trim(),
        icon: <IoCalculator size={18} className="text-sys-orange" />,
        preview: (
          <div className="text-center">
            <div className="text-mac-title3 text-label-2">{q.trim()}</div>
            <div className="mt-2 font-display text-[40px] font-light leading-tight text-label">{calc}</div>
          </div>
        ),
        run: () => navigator.clipboard?.writeText(calc.replace(/,/g, "")),
        score: 200,
      });

    for (const id of LAUNCHABLE) {
      const m = APP_META[id];
      const s = score(query, m.name, ...(m.keywords ?? []));
      if (s)
        out.push({
          key: `app-${id}`,
          group: "Applications",
          title: m.name,
          subtitle: m.blurb,
          icon: <AppIcon id={id} size={22} />,
          preview: (
            <div className="flex flex-col items-center text-center">
              <AppIcon id={id} size={96} />
              <div className="mt-3 text-mac-title2 font-semibold text-label">{m.name}</div>
              <div className="mt-1 text-mac-body text-label-2">{m.blurb}</div>
            </div>
          ),
          run: () => os.openApp(id),
          score: s + 5,
        });
    }

    for (const p of PROJECTS) {
      const s = score(query, p.title, p.kind, ...p.techStack);
      if (s)
        out.push({
          key: `proj-${p.id}`,
          group: "Projects",
          title: p.title,
          subtitle: p.techStack.slice(0, 3).join(" · "),
          icon: <AppIcon id="projects" size={22} />,
          preview: (
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.imageUrl} alt="" className="aspect-video w-full rounded-[8px] object-cover shadow" />
              <div className="mt-3 text-mac-title3 font-semibold text-label">{p.title}</div>
              <div className="mt-1 line-clamp-4 text-mac-callout text-label-2">{p.description}</div>
            </div>
          ),
          run: () => os.openApp("projects", { select: p.id }),
          score: s,
        });
    }

    for (const skill of SKILLS) {
      const s = score(query, skill.name);
      if (s >= 60)
        out.push({
          key: `skill-${skill.name}`,
          group: "Skills",
          title: skill.name,
          subtitle: skill.category,
          icon: <AppIcon id="skills" size={22} />,
          preview: (
            <div className="flex flex-col items-center text-center">
              <AppIcon id="skills" size={80} />
              <div className="mt-3 text-mac-title2 font-semibold text-label">{skill.name}</div>
              <div className="mt-1 text-mac-body text-label-2">{skill.category} skill</div>
              <div className="mt-3 text-mac-callout text-label-2">
                {PROJECTS.filter((p) => p.techStack.some((t) => t.toLowerCase() === skill.name.toLowerCase() || t.toLowerCase().startsWith(skill.name.toLowerCase() + " "))).map((p) => p.title).join(", ")}
              </div>
            </div>
          ),
          run: () => os.openApp("skills"),
          score: s - 2,
        });
    }

    for (const post of os.posts) {
      const s = score(query, post.title, post.description);
      if (s)
        out.push({
          key: `post-${post.slug}`,
          group: "Blog Posts",
          title: post.title,
          subtitle: post.date,
          icon: <IoNewspaperOutline size={18} className="text-sys-orange" />,
          preview: (
            <div>
              <div className="text-mac-title3 font-semibold text-label">{post.title}</div>
              <div className="mt-1 text-mac-sub text-label-2">{post.date}</div>
              <div className="mt-2 text-mac-callout text-label-2">{post.description}</div>
            </div>
          ),
          run: () => os.openApp("blog", { post: post.slug }),
          score: s - 5,
        });
    }

    const actions: { title: string; keys: string[]; icon: ReactNode; run: () => void }[] = [
      {
        title: os.dark ? "Turn Dark Mode Off" : "Turn Dark Mode On",
        keys: ["dark mode", "light mode", "theme", "appearance"],
        icon: os.dark ? <IoSunny size={18} className="text-sys-yellow" /> : <IoMoon size={18} className="text-sys-indigo" />,
        run: () => os.updateSettings({ appearance: os.dark ? "light" : "dark" }),
      },
      { title: "Download Resume (PDF)", keys: ["download", "resume", "cv", "pdf"], icon: <IoDownloadOutline size={18} className="text-sys-blue" />, run: downloadResume },
      { title: "Open GitHub Profile", keys: ["github", "code", "repos"], icon: <IoLogoGithub size={18} />, run: () => openExternal(PROFILE.links.github) },
      { title: "Open LinkedIn Profile", keys: ["linkedin", "hire", "connect"], icon: <IoLogoLinkedin size={18} className="text-[#0a66c2]" />, run: () => openExternal(PROFILE.links.linkedin) },
      { title: "Lock Screen", keys: ["lock", "sleep"], icon: <IoLockClosed size={18} />, run: () => os.setPhase("lock") },
      { title: "Restart", keys: ["restart", "reboot"], icon: <IoRefresh size={18} />, run: os.restart },
    ];
    for (const a of actions) {
      const s = score(query, a.title, ...a.keys);
      if (s)
        out.push({
          key: `act-${a.title}`,
          group: "Actions",
          title: a.title,
          icon: a.icon,
          preview: (
            <div className="flex flex-col items-center text-center">
              <div className="scale-[2.6] py-6">{a.icon}</div>
              <div className="text-mac-title3 font-semibold text-label">{a.title}</div>
            </div>
          ),
          run: a.run,
          score: s - 10,
        });
    }

    out.sort((a, b) => b.score - a.score);
    // Top hit first, then grouped
    if (out.length === 0) return out;
    const [top, ...rest] = out;
    const order = ["Calculator", "Applications", "Skills", "Projects", "Blog Posts", "Actions"];
    rest.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
    return [{ ...top, group: "Top Hit" }, ...rest];
  }, [q, os]);

  useEffect(() => setSel(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const run = (r?: Result) => {
    if (!r) return;
    close();
    r.run();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(s + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(s - 1, 0));
    } else if (e.key === "Enter") {
      run(results[sel]);
    } else if (e.key === "Escape") {
      close();
    }
  };

  const showPreview = results.length > 0 && !os.isMobile;
  let lastGroup = "";

  return (
    <div
      ref={ref}
      className="material-panel animate-pop-in fixed left-1/2 top-[18vh] z-[2500] w-[min(680px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[14px]"
    >
      <div className="flex h-[52px] items-center gap-3 px-4">
        <IoSearch size={22} className="shrink-0 text-label-2" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          placeholder="Spotlight Search"
          spellCheck={false}
          aria-label="Spotlight Search"
          className="h-full w-full bg-transparent font-display text-[22px] font-light text-label outline-none placeholder:text-label-3"
        />
        {results[sel] && !os.isMobile && <span className="shrink-0 text-mac-body text-label-3">— {results[sel].title.slice(0, 22)}</span>}
      </div>
      {q.trim() && (
        <div className="flex h-[min(380px,50vh)] border-t border-separator">
          <div ref={listRef} className={`mac-scroll py-1 ${showPreview ? "w-[46%] border-r border-separator" : "w-full"}`}>
            {results.length === 0 && <div className="px-4 py-6 text-center text-mac-body text-label-2">No Results</div>}
            {results.map((r, i) => {
              const header = r.group !== lastGroup ? r.group : null;
              lastGroup = r.group;
              return (
                <div key={r.key}>
                  {header && <div className="px-4 pb-[2px] pt-[7px] text-mac-sub font-semibold text-label-2">{header}</div>}
                  <button
                    type="button"
                    data-idx={i}
                    onPointerMove={() => setSel(i)}
                    onClick={() => run(r)}
                    className={`mx-[6px] flex h-[28px] w-[calc(100%-12px)] items-center gap-[9px] rounded-[6px] px-[10px] text-left text-mac-body ${i === sel ? "bg-accent text-white" : "text-label"}`}
                  >
                    <span className="flex w-[22px] shrink-0 justify-center">{r.icon}</span>
                    <span className="truncate">{r.title}</span>
                  </button>
                </div>
              );
            })}
          </div>
          {showPreview && <div className="mac-scroll flex flex-1 items-center justify-center p-6">{results[sel]?.preview}</div>}
        </div>
      )}
    </div>
  );
}

export function Launchpad() {
  const os = useOS();
  const [q, setQ] = useState("");
  const apps = LAUNCHABLE.filter((id) => !q || score(q.toLowerCase(), APP_META[id].name, ...(APP_META[id].keywords ?? [])));
  const iconSize = os.isMobile ? 60 : 84;

  return (
    <div
      className="animate-launchpad-in fixed inset-0 z-[2400] flex flex-col items-center overflow-auto pb-28 pt-12"
      style={{ background: "rgba(0,0,0,0.28)", backdropFilter: "blur(40px) saturate(150%)", WebkitBackdropFilter: "blur(40px) saturate(150%)" }}
      onClick={(e) => e.target === e.currentTarget && os.setOverlay(null)}
    >
      <label className="flex h-[28px] w-[240px] items-center gap-1.5 rounded-[8px] px-2 text-mac-body text-white" style={{ background: "rgba(255,255,255,0.18)", boxShadow: "inset 0 0 0 0.5px rgba(255,255,255,0.25)" }}>
        <IoSearch size={13} className="opacity-70" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && apps[0]) {
              os.setOverlay(null);
              os.openApp(apps[0]);
            }
          }}
          placeholder="Search"
          className="w-full bg-transparent outline-none placeholder:text-white/60"
        />
      </label>
      <div
        className="mt-12 grid w-full max-w-[1100px] justify-items-center gap-y-10 px-6"
        style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${iconSize + 46}px, 1fr))` }}
        onClick={(e) => e.target === e.currentTarget && os.setOverlay(null)}
      >
        {apps.map((id: AppId) => (
          <button
            key={id}
            type="button"
            className="flex flex-col items-center gap-2 active:brightness-75"
            onClick={() => {
              os.setOverlay(null);
              os.openApp(id);
            }}
          >
            <AppIcon id={id} size={iconSize} trashFull={!os.trashEmpty} />
            <span className="max-w-[120px] truncate text-mac-callout text-white" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}>
              {APP_META[id].name}
            </span>
          </button>
        ))}
      </div>
      {apps.length === 0 && <div className="mt-20 text-mac-title3 text-white/70">No Results</div>}
    </div>
  );
}

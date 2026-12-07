"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  IoAppsOutline,
  IoBrowsersOutline,
  IoChevronBack,
  IoChevronForward,
  IoClose,
  IoDesktopOutline,
  IoEyeOutline,
  IoGlobeOutline,
  IoGridOutline,
  IoLogoGithub,
  IoListOutline,
  IoPhonePortraitOutline,
  IoSparklesOutline,
} from "react-icons/io5";
import { PROFILE, PROJECTS, type Project } from "../data";
import { openExternal, useWindow } from "../store";
import { PhoneBackButton, SearchField, Segmented, Sidebar, SidebarHeading, SidebarItem, ToolbarTitle, useControlsInset, useWidth } from "../ui";

type Filter = { kind: "all" } | { kind: "type"; value: Project["kind"] | "AI" } | { kind: "tag"; value: string };

const TAGS: { name: string; color: string }[] = [
  { name: "TypeScript", color: "#007aff" },
  { name: "React", color: "#5ac8fa" },
  { name: "Angular", color: "#ff3b30" },
  { name: "Java", color: "#ff9500" },
  { name: "Python", color: "#ffcc00" },
  { name: "Firebase", color: "#af52de" },
  { name: "Tailwind CSS", color: "#28cd41" },
];

const hasTech = (p: Project, tech: string) =>
  p.techStack.some((t) => t.toLowerCase() === tech.toLowerCase() || t.toLowerCase().startsWith(tech.toLowerCase() + " "));

function matches(p: Project, f: Filter) {
  if (f.kind === "all") return true;
  if (f.kind === "tag") return hasTech(p, f.value);
  if (f.value === "AI") return !!p.ai;
  return p.kind === f.value;
}

function filterName(f: Filter) {
  if (f.kind === "all") return "All Projects";
  if (f.kind === "tag") return f.value;
  return f.value === "AI" ? "AI-powered" : `${f.value}s`;
}

export default function Projects() {
  const { args, argsKey, active } = useWindow();
  const [filter, setFilter] = useState<Filter>({ kind: "all" });
  const [history, setHistory] = useState<Filter[]>([{ kind: "all" }]);
  const [hIndex, setHIndex] = useState(0);
  const [view, setView] = useState<"icons" | "list">("icons");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [quickLook, setQuickLook] = useState<string | null>(null);
  const [rootRef, width] = useWidth<HTMLDivElement>();
  const controlsInset = useControlsInset();

  const go = (f: Filter) => {
    const next = [...history.slice(0, hIndex + 1), f];
    setHistory(next);
    setHIndex(next.length - 1);
    setFilter(f);
  };

  // Launched with ?select=<project>
  useEffect(() => {
    if (typeof args?.select === "string") {
      setFilter({ kind: "all" });
      setSel(args.select);
      setQuickLook(args.select);
    }
  }, [argsKey, args]);

  const items = useMemo(
    () =>
      PROJECTS.filter(
        (p) => matches(p, filter) && (!q || (p.title + " " + p.techStack.join(" ") + " " + p.kind).toLowerCase().includes(q.toLowerCase())),
      ),
    [filter, q],
  );

  const selected = PROJECTS.find((p) => p.id === sel) ?? null;
  const ql = PROJECTS.find((p) => p.id === quickLook) ?? null;
  const showPreview = width > 820 && view === "icons";
  const narrow = width > 0 && width < 640;

  // Keyboard: Space = Quick Look, arrows move selection, Enter opens GitHub
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.code === "Space" && sel) {
        e.preventDefault();
        setQuickLook((v) => (v ? null : sel));
      } else if (e.key === "Escape" && quickLook) {
        e.stopPropagation();
        setQuickLook(null);
      } else if (e.key === "Enter" && selected) {
        openExternal(selected.github);
      } else if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key) && items.length) {
        e.preventDefault();
        const i = items.findIndex((p) => p.id === sel);
        const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
        const next = items[Math.min(items.length - 1, Math.max(0, i + delta))];
        setSel(next.id);
        if (quickLook) setQuickLook(next.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, sel, selected, quickLook, items]);

  const isSel = (f: Filter) => JSON.stringify(f) === JSON.stringify(filter);
  const typeFilters: { f: Filter; icon: React.ReactNode }[] = [
    { f: { kind: "all" }, icon: <IoAppsOutline className="text-accent" /> },
    { f: { kind: "type", value: "Web App" }, icon: <IoGlobeOutline className="text-accent" /> },
    { f: { kind: "type", value: "Website" }, icon: <IoBrowsersOutline className="text-accent" /> },
    { f: { kind: "type", value: "Mobile App" }, icon: <IoPhonePortraitOutline className="text-accent" /> },
    { f: { kind: "type", value: "Desktop App" }, icon: <IoDesktopOutline className="text-accent" /> },
    { f: { kind: "type", value: "AI" }, icon: <IoSparklesOutline className="text-accent" /> },
  ];

  return (
    <div
      ref={rootRef}
      className="relative flex h-full"
    >
      {!narrow && (
        <Sidebar width={190}>
          <SidebarHeading>Favourites</SidebarHeading>
          {typeFilters.map(({ f, icon }) => (
            <SidebarItem key={filterName(f)} icon={icon} label={filterName(f)} selected={isSel(f)} onClick={() => go(f)} />
          ))}
          <SidebarHeading>Locations</SidebarHeading>
          <SidebarItem icon={<IoLogoGithub />} label="GitHub" onClick={() => openExternal(PROFILE.links.github)} />
          <SidebarHeading>Tags</SidebarHeading>
          {TAGS.map((t) => (
            <SidebarItem
              key={t.name}
              icon={<span className="h-[10px] w-[10px] rounded-full" style={{ background: t.color }} />}
              label={t.name}
              selected={isSel({ kind: "tag", value: t.name })}
              onClick={() => go({ kind: "tag", value: t.name })}
            />
          ))}
        </Sidebar>
      )}

      <div className="flex min-w-0 flex-1 flex-col bg-content">
        <div
          data-drag
          className="flex h-[52px] shrink-0 items-center gap-2 border-b border-separator bg-toolbar pr-3"
          style={{ paddingLeft: narrow ? controlsInset : 8 }}
        >
          {narrow && <PhoneBackButton className="-ml-[46px] mr-1" />}
          <div className={narrow ? "hidden" : "flex"}>
            <button
              type="button"
              className="tb-btn !min-w-[26px]"
              aria-label="Back"
              disabled={hIndex === 0}
              onClick={() => {
                setHIndex(hIndex - 1);
                setFilter(history[hIndex - 1]);
              }}
            >
              <IoChevronBack />
            </button>
            <button
              type="button"
              className="tb-btn !min-w-[26px]"
              aria-label="Forward"
              disabled={hIndex >= history.length - 1}
              onClick={() => {
                setHIndex(hIndex + 1);
                setFilter(history[hIndex + 1]);
              }}
            >
              <IoChevronForward />
            </button>
          </div>
          {!narrow && <ToolbarTitle title={filterName(filter)} />}
          <div className="ml-auto flex items-center gap-2">
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { value: "icons", label: <IoGridOutline size={14} />, title: "as Icons" },
                { value: "list", label: <IoListOutline size={15} />, title: "as List" },
              ]}
            />
            {!narrow && quickLookButton(selected, () => selected && setQuickLook(selected.id))}
            <SearchField value={q} onChange={setQ} className={narrow ? "w-[110px]" : "w-[170px]"} />
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="mac-scroll min-w-0 flex-1" onPointerDown={(e) => e.target === e.currentTarget && setSel(null)}>
            {items.length === 0 && <div className="mt-20 text-center text-mac-title3 text-label-3">No Results</div>}

            {view === "icons" ? (
              <div
                className="grid gap-x-2 gap-y-4 p-4"
                style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}
                onPointerDown={(e) => e.target === e.currentTarget && setSel(null)}
              >
                {items.map((p) => {
                  const s = sel === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="flex flex-col items-center gap-[6px] outline-none"
                      onPointerDown={() => setSel(p.id)}
                      onDoubleClick={() => setQuickLook(p.id)}
                    >
                      <span className="rounded-[8px] p-[5px]" style={{ background: s ? "var(--fill-2)" : undefined }}>
                        <span className="relative block h-[90px] w-[132px] overflow-hidden rounded-[5px] shadow-[0_1px_4px_rgba(0,0,0,0.25)] ring-1 ring-black/5">
                          <Image src={p.imageUrl} alt={p.title} fill sizes="132px" className="object-cover" />
                        </span>
                      </span>
                      <span
                        className="line-clamp-2 max-w-[140px] rounded-[4px] px-[5px] text-center text-mac-callout leading-[15px]"
                        style={{ background: s ? "rgb(var(--accent))" : undefined, color: s ? "#fff" : "var(--label)" }}
                      >
                        {p.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <table className="w-full text-mac-body">
                <thead className="sticky top-0 bg-content">
                  <tr className="h-[26px] border-b border-separator text-left text-mac-sub text-label-2">
                    <th className="pl-4 font-normal">Name</th>
                    <th className="font-normal">Kind</th>
                    {!narrow && <th className="pr-4 font-normal">Stack</th>}
                  </tr>
                </thead>
                <tbody>
                  {items.map((p, i) => {
                    const s = sel === p.id;
                    return (
                      <tr
                        key={p.id}
                        className="h-[26px]"
                        style={{
                          background: s ? "rgb(var(--accent))" : i % 2 ? "var(--fill)" : undefined,
                          color: s ? "#fff" : undefined,
                        }}
                        onPointerDown={() => setSel(p.id)}
                        onDoubleClick={() => setQuickLook(p.id)}
                      >
                        <td className="pl-4">
                          <span className="flex items-center gap-2">
                            <span className="relative h-[16px] w-[22px] shrink-0 overflow-hidden rounded-[2px]">
                              <Image src={p.imageUrl} alt="" fill sizes="22px" className="object-cover" />
                            </span>
                            <span className="truncate">{p.title}</span>
                          </span>
                        </td>
                        <td className={s ? "" : "text-label-2"}>{p.kind}</td>
                        {!narrow && <td className={`truncate pr-4 ${s ? "" : "text-label-2"}`}>{p.techStack.slice(0, 3).join(", ")}</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {showPreview && (
            <div className="mac-scroll w-[270px] shrink-0 border-l border-separator bg-content p-4">
              {selected ? (
                <div className="select-text">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px] shadow ring-1 ring-black/5">
                    <Image src={selected.imageUrl} alt={selected.title} fill sizes="240px" className="object-cover" />
                  </div>
                  <div className="mt-3 text-mac-title3 font-bold text-label">{selected.title}</div>
                  <div className="text-mac-sub text-label-2">{selected.kind}</div>
                  <div className="mt-4 text-mac-sub font-semibold text-label">Information</div>
                  <p className="mt-1 text-mac-callout leading-[17px] text-label-2">{selected.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {selected.techStack.map((t) => (
                      <span key={t} className="token">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button type="button" className="btn" onClick={() => setQuickLook(selected.id)}>
                      <IoEyeOutline /> Quick Look
                    </button>
                    <button type="button" className="btn btn-primary" onClick={() => openExternal(selected.github)}>
                      <IoLogoGithub /> GitHub
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-center text-mac-body text-label-3">
                  Select a project to preview it.
                  <br />
                  Double-click or press Space for Quick Look.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex h-[24px] shrink-0 items-center justify-center border-t border-separator bg-toolbar text-mac-sub text-label-2">
          {items.length} item{items.length === 1 ? "" : "s"}
          {selected && items.some((p) => p.id === selected.id) ? ` · “${selected.title}” selected` : ""}
        </div>
      </div>

      {ql && (
        <div
          className="absolute inset-0 z-30 flex animate-fade-in items-center justify-center bg-black/30 p-6"
          onPointerDown={(e) => e.target === e.currentTarget && setQuickLook(null)}
        >
          <div className="material-panel flex max-h-full w-full max-w-[720px] flex-col overflow-hidden rounded-[12px] animate-pop-in">
            <div className="flex h-[38px] shrink-0 items-center gap-2 px-3">
              <button type="button" aria-label="Close Quick Look" className="tb-btn !h-[24px] !min-w-[24px]" onClick={() => setQuickLook(null)}>
                <IoClose />
              </button>
              <span className="flex-1 truncate text-center text-mac-body font-semibold text-label">{ql.title}</span>
              <button type="button" className="btn btn-primary" onClick={() => openExternal(ql.github)}>
                Open on GitHub
              </button>
            </div>
            <div className="mac-scroll min-h-0 flex-1">
              <div className="relative aspect-video w-full bg-black/40">
                <Image src={ql.imageUrl} alt={ql.title} fill sizes="720px" className="object-contain" />
              </div>
              <div className="p-5 select-text">
                <div className="text-mac-sub uppercase tracking-wide text-label-2">{ql.kind}</div>
                <p className="mt-2 text-mac-body leading-[20px] text-label">{ql.description}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {ql.techStack.map((t) => (
                    <span key={t} className="token">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function quickLookButton(selected: Project | null, onClick: () => void) {
  return (
    <button type="button" className="tb-btn" aria-label="Quick Look" title="Quick Look (Space)" disabled={!selected} onClick={onClick}>
      <IoEyeOutline />
    </button>
  );
}

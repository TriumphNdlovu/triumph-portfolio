"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IoArrowDownCircle, IoChatbubbleEllipses, IoLogoGithub, IoNewspaper } from "react-icons/io5";
import type { ContributionDay } from "../../app/api/github/route";
import { NOW, PROFILE, RESUME_FILENAME, RESUME_PDF } from "../data";
import { openExternal, useNow, useOS } from "../store";
import { useWidth } from "../ui";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

export function downloadResume() {
  const a = document.createElement("a");
  a.href = RESUME_PDF;
  a.download = RESUME_FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

interface Contributions {
  total: number;
  days: ContributionDay[];
  error?: boolean;
}

// One request per page load, shared by every widget that shows the graph.
let contributionsPromise: Promise<Contributions> | null = null;
function loadContributions() {
  contributionsPromise ??= fetch("/api/github")
    .then((r) => r.json() as Promise<Contributions>)
    .catch(() => ({ total: 0, days: [], error: true }));
  return contributionsPromise;
}

export function useContributions() {
  const [data, setData] = useState<Contributions | null>(null);
  useEffect(() => {
    let alive = true;
    loadContributions().then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

/** Hours and minutes in Triumph's time zone, plus the difference from the visitor's. */
function useRemoteTime() {
  const now = useNow(1000);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: NOW.timeZone, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const h = Number(parts.hour);
  const m = Number(parts.minute);
  const s = Number(parts.second);
  const there = Date.parse(now.toLocaleString("en-US", { timeZone: NOW.timeZone }));
  const here = Date.parse(now.toLocaleString("en-US"));
  const diff = Math.round((there - here) / 3_600_000);
  const offset = diff === 0 ? "Same time as you" : `${diff > 0 ? "+" : "−"}${Math.abs(diff)} hr${Math.abs(diff) === 1 ? "" : "s"} from you`;
  return { h, m, s, offset };
}

/* ------------------------------------------------------------------ */
/* Widget faces (styled through --w-* variables set by the frame)      */
/* ------------------------------------------------------------------ */

export function WidgetFrame({
  children,
  className = "",
  variant,
  dim = false,
  onClick,
  label,
  style,
}: {
  children: ReactNode;
  className?: string;
  variant: "mac" | "ios";
  dim?: boolean;
  onClick?: () => void;
  label: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      role={onClick ? "button" : "group"}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      data-dim={dim ? "true" : "false"}
      className={`widget widget-${variant} ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={style}
      onClick={onClick}
      onKeyDown={(e) => onClick && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick())}
    >
      {children}
    </div>
  );
}

const GH_LEVELS = ["var(--w-cell0)", "#0e4429", "#006d32", "#26a641", "#39d353"];
const GH_LEVELS_LIGHT = ["var(--w-cell0)", "#9be9a8", "#40c463", "#30a14e", "#216e39"];

export function GithubFace() {
  const { dark } = useOS();
  const data = useContributions();
  const [ref, width] = useWidth<HTMLDivElement>();
  const cell = 10;
  const gap = 3;
  const weeks = Math.max(8, Math.floor((width + gap) / (cell + gap)));

  // Columns of 7 days (Sunday first), most recent week last.
  const columns: (ContributionDay | null)[][] = [];
  if (data?.days.length) {
    const first = new Date(data.days[0].date + "T00:00:00").getDay();
    data.days.forEach((d, i) => {
      const col = Math.floor((i + first) / 7);
      (columns[col] ??= Array(7).fill(null))[(i + first) % 7] = d;
    });
  }
  const shown = columns.slice(-weeks);
  const levels = dark ? GH_LEVELS : GH_LEVELS_LIGHT;
  const recent = shown.flat().reduce((s, d) => s + (d?.count ?? 0), 0);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-[6px]">
        <IoLogoGithub size={17} />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{PROFILE.githubUser}</span>
        {data && !data.error && <span className="shrink-0 text-[11px] font-medium text-[color:var(--w-fg2)]">{data.total} this year</span>}
      </div>
      <div ref={ref} className="mt-auto flex justify-end" style={{ gap }} aria-hidden>
        {(shown.length ? shown : Array.from({ length: weeks }, () => Array(7).fill(null))).map((col, i) => (
          <div key={i} className="flex flex-col" style={{ gap }}>
            {col.map((d, j) => (
              <span
                key={j}
                className="rounded-[2.5px]"
                style={{
                  width: cell,
                  height: cell,
                  background: d ? levels[d.level] : "var(--w-cell0)",
                  opacity: d || !data ? 1 : 0.35,
                }}
                title={d ? `${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}` : undefined}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-[7px] text-[11px] font-medium text-[color:var(--w-fg2)]">
        {!data ? "Loading contributions…" : data.error ? "Tap to open GitHub" : `${recent} contributions in the last ${shown.length} weeks`}
      </div>
    </div>
  );
}

export function ClockFace() {
  const { h, m, s, offset } = useRemoteTime();
  const day = h >= 6 && h < 18;
  const handRot = (deg: number) => `rotate(${deg} 50 50)`;
  return (
    <div className="flex h-full flex-col items-center justify-between">
      <svg viewBox="0 0 100 100" className="w-[74%]" aria-hidden>
        <circle cx="50" cy="50" r="49" fill={day ? "#ffffff" : "#1c1c1e"} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = ((i + 1) * 30 * Math.PI) / 180;
          return (
            <text
              key={i}
              x={50 + Math.sin(a) * 38}
              y={50 - Math.cos(a) * 38 + 4.6}
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="600"
              fill={day ? "#1d1d1f" : "#ffffff"}
              fontFamily="var(--font-display)"
            >
              {i + 1}
            </text>
          );
        })}
        <line x1="50" y1="50" x2="50" y2="27" stroke={day ? "#1d1d1f" : "#ffffff"} strokeWidth="3.6" strokeLinecap="round" transform={handRot((h % 12) * 30 + m * 0.5)} />
        <line x1="50" y1="50" x2="50" y2="15" stroke={day ? "#1d1d1f" : "#ffffff"} strokeWidth="2.6" strokeLinecap="round" transform={handRot(m * 6 + s * 0.1)} />
        <line x1="50" y1="58" x2="50" y2="12" stroke="#ff9500" strokeWidth="1.2" strokeLinecap="round" transform={handRot(s * 6)} />
        <circle cx="50" cy="50" r="2.6" fill="#ff9500" />
        <circle cx="50" cy="50" r="1.1" fill={day ? "#ffffff" : "#1c1c1e"} />
      </svg>
      <div className="w-full text-center leading-tight">
        <div className="text-[13px] font-semibold">{NOW.city}</div>
        <div className="truncate text-[11px] text-[color:var(--w-fg2)]">{offset}</div>
      </div>
    </div>
  );
}

export function LatestPostFace() {
  const { posts } = useOS();
  const post = posts[0];
  const date = post ? new Date(post.date) : null;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-[6px] text-[#ff9500]">
        <IoNewspaper size={15} />
        <span className="text-[12px] font-semibold uppercase tracking-[0.02em]">Latest post</span>
      </div>
      {post ? (
        <>
          <div className="mt-[8px] line-clamp-3 text-[15px] font-semibold leading-[19px]">{post.title}</div>
          <div className="mt-auto text-[11px] text-[color:var(--w-fg2)]">
            {date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : post.date}
          </div>
        </>
      ) : (
        <div className="mt-[8px] text-[13px] text-[color:var(--w-fg2)]">Loading…</div>
      )}
    </div>
  );
}

export function NowFace({ compact = false }: { compact?: boolean }) {
  const os = useOS();
  if (compact) {
    // Small (square) widget: photo, headline, one action
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PROFILE.avatar} alt="" className="h-[44px] w-[44px] rounded-full object-cover" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--w-fg2)]">Now</span>
        </div>
        <div className="mt-[8px] line-clamp-2 text-[15px] font-semibold leading-[19px]">{NOW.headline}</div>
        <button
          type="button"
          className="widget-btn mt-auto self-start"
          onClick={(e) => {
            e.stopPropagation();
            downloadResume();
          }}
        >
          <IoArrowDownCircle size={15} /> Résumé
        </button>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-[10px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PROFILE.avatar} alt="" className="h-[38px] w-[38px] shrink-0 rounded-full object-cover" />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--w-fg2)]">Now</div>
          <div className="truncate text-[15px] font-semibold">{NOW.headline}</div>
        </div>
      </div>
      <p className="mt-[8px] line-clamp-2 text-[12px] leading-[16px] text-[color:var(--w-fg2)]">{NOW.detail}</p>
      <div className="mt-auto flex gap-[8px] pt-[8px]">
        <button
          type="button"
          className="widget-btn"
          onClick={(e) => {
            e.stopPropagation();
            downloadResume();
          }}
        >
          <IoArrowDownCircle size={15} /> Résumé
        </button>
        <button
          type="button"
          className="widget-btn"
          onClick={(e) => {
            e.stopPropagation();
            os.openApp("contact");
          }}
        >
          <IoChatbubbleEllipses size={14} /> Message
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* macOS desktop widgets                                               */
/* ------------------------------------------------------------------ */

const SMALL = 164;
const GAP = 16;
const MEDIUM = SMALL * 2 + GAP;

/**
 * Sonoma-style desktop widgets in the top-left corner. Like macOS, they fade to
 * monochrome while an app window is in front and regain colour on hover.
 */
export function DesktopWidgets() {
  const os = useOS();
  if (!os.settings.showWidgets || os.viewport.w < 1000) return null;

  const dim = os.focusedId !== null;
  const rows = Math.floor((os.workArea.h - 24 + GAP) / (SMALL + GAP));
  if (rows < 1) return null;

  const openPost = () => {
    const post = os.posts[0];
    os.openApp("blog", post ? { post: post.slug } : undefined);
  };

  const all = [
    <WidgetFrame key="now" variant="mac" dim={dim} label="Now" onClick={() => os.openApp("about")} style={{ width: MEDIUM, height: SMALL }}>
      <NowFace />
    </WidgetFrame>,
    <div key="row2" className="flex" style={{ gap: GAP }}>
      <WidgetFrame variant="mac" dim={dim} label={`Clock, ${NOW.city}`} style={{ width: SMALL, height: SMALL }}>
        <ClockFace />
      </WidgetFrame>
      <WidgetFrame variant="mac" dim={dim} label="Latest blog post" onClick={openPost} style={{ width: SMALL, height: SMALL }}>
        <LatestPostFace />
      </WidgetFrame>
    </div>,
    <WidgetFrame
      key="github"
      variant="mac"
      dim={dim}
      label="GitHub contributions"
      onClick={() => openExternal(PROFILE.links.github)}
      style={{ width: MEDIUM, height: SMALL }}
    >
      <GithubFace />
    </WidgetFrame>,
  ];

  return (
    <div className="pointer-events-auto absolute left-[18px] top-[14px] flex flex-col" style={{ gap: GAP }} data-widgets>
      {all.slice(0, rows)}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IoClose, IoContract, IoExpand, IoLockClosed, IoMoon, IoSunny, IoVolumeHigh, IoVolumeMute, IoWifi } from "react-icons/io5";
import { APP_META } from "../appMeta";
import { PROFILE, PROJECTS } from "../data";
import { useNow, useOS } from "../store";
import { WALLPAPERS, wallpaperCss } from "../wallpapers";
import AppIcon from "./AppIcon";
import { useOutsideClose } from "./Spotlight";

/* ------------------------------------------------------------------ */
/* Control Center                                                      */
/* ------------------------------------------------------------------ */

function CircleToggle({ on, icon, onClick, label }: { on: boolean; icon: ReactNode; onClick?: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onClick}
      className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[14px] transition-colors"
      style={{ background: on ? "rgb(var(--accent))" : "var(--fill-2)", color: on ? "#fff" : "var(--label)" }}
    >
      {icon}
    </button>
  );
}

export function ControlCenter() {
  const os = useOS();
  const { settings, updateSettings } = os;
  const ref = useRef<HTMLDivElement>(null);
  const [online, setOnline] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  useOutsideClose(ref, () => os.setOverlay(null));

  useEffect(() => {
    setOnline(navigator.onLine);
    setFullscreen(!!document.fullscreenElement);
  }, []);

  const wpIndex = WALLPAPERS.findIndex((w) => w.id === settings.wallpaper);
  const wp = WALLPAPERS[Math.max(0, wpIndex)];

  return (
    <div
      ref={ref}
      className="material-panel animate-pop-in fixed right-[8px] top-[28px] z-[2500] grid w-[min(320px,calc(100vw-16px))] grid-cols-2 gap-[10px] rounded-[18px] p-[10px] text-mac-body"
    >
      {/* Connectivity / appearance module */}
      <div className="module flex flex-col justify-between gap-3 p-[10px]">
        <div className="flex items-center gap-2">
          <CircleToggle on={online} icon={<IoWifi />} label="Wi-Fi" />
          <div className="min-w-0 leading-tight">
            <div className="font-semibold">Wi-Fi</div>
            <div className="truncate text-mac-sub text-label-2">{online ? "Connected" : "Off"}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CircleToggle
            on={os.dark}
            icon={<IoMoon />}
            label="Dark Mode"
            onClick={() => updateSettings({ appearance: os.dark ? "light" : "dark" })}
          />
          <div className="leading-tight">
            <div className="font-semibold">Dark Mode</div>
            <div className="text-mac-sub text-label-2">{os.dark ? "On" : "Off"}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CircleToggle
            on={settings.nightShift}
            icon={<IoSunny />}
            label="Night Shift"
            onClick={() => updateSettings({ nightShift: !settings.nightShift })}
          />
          <div className="leading-tight">
            <div className="font-semibold">Night Shift</div>
            <div className="text-mac-sub text-label-2">{settings.nightShift ? "On" : "Off"}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-[10px]">
        <button
          type="button"
          className="module flex flex-1 items-center gap-2 p-[10px] text-left"
          onClick={() => updateSettings({ dnd: !settings.dnd })}
        >
          <span
            className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full"
            style={{ background: settings.dnd ? "#5e5ce6" : "var(--fill-2)", color: settings.dnd ? "#fff" : "var(--label)" }}
          >
            <IoMoon size={14} />
          </span>
          <span className="leading-tight">
            <span className="block font-semibold">Focus</span>
            <span className="block text-mac-sub text-label-2">{settings.dnd ? "Do Not Disturb" : "Off"}</span>
          </span>
        </button>
        <div className="grid flex-1 grid-cols-2 gap-[10px]">
          <button
            type="button"
            aria-label="Lock Screen"
            className="module flex flex-col items-center justify-center gap-1 p-1 text-mac-foot"
            onClick={() => {
              os.setOverlay(null);
              os.setPhase("lock");
            }}
          >
            <IoLockClosed size={16} />
            Lock
          </button>
          <button
            type="button"
            aria-label="Full Screen"
            className="module flex flex-col items-center justify-center gap-1 p-1 text-mac-foot"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen?.().catch(() => {});
              setFullscreen((f) => !f);
            }}
          >
            {fullscreen ? <IoContract size={16} /> : <IoExpand size={16} />}
            {fullscreen ? "Exit" : "Full Screen"}
          </button>
        </div>
      </div>

      <div className="module col-span-2 p-[10px]">
        <div className="mb-2 font-semibold">Display</div>
        <div className="flex items-center gap-2">
          <IoSunny size={13} className="shrink-0 text-label-2" />
          <input
            type="range"
            aria-label="Brightness"
            min={30}
            max={100}
            value={settings.brightness}
            onChange={(e) => updateSettings({ brightness: Number(e.target.value) })}
            className="cc-slider"
            style={{ ["--val" as string]: `${((settings.brightness - 30) / 70) * 100}%` }}
          />
        </div>
      </div>

      <div className="module col-span-2 p-[10px]">
        <div className="mb-2 font-semibold">Sound</div>
        <div className="flex items-center gap-2">
          {settings.volume === 0 ? <IoVolumeMute size={14} className="shrink-0 text-label-2" /> : <IoVolumeHigh size={14} className="shrink-0 text-label-2" />}
          <input
            type="range"
            aria-label="Volume"
            min={0}
            max={100}
            value={settings.volume}
            onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
            onPointerUp={() => os.sound("pop")}
            className="cc-slider"
            style={{ ["--val" as string]: `${settings.volume}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        className="module col-span-2 flex items-center gap-3 p-[10px] text-left"
        onClick={() => updateSettings({ wallpaper: WALLPAPERS[(wpIndex + 1) % WALLPAPERS.length].id })}
      >
        <span
          className="h-[38px] w-[60px] shrink-0 rounded-[6px] bg-cover bg-center"
          style={{ backgroundImage: wallpaperCss(wp.id, os.dark), boxShadow: "0 0 0 0.5px rgba(0,0,0,0.2)" }}
        />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-semibold">Wallpaper</span>
          <span className="block truncate text-mac-sub text-label-2">{wp.name} — click for next</span>
        </span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Notification Center                                                 */
/* ------------------------------------------------------------------ */

function timeAgo(t: number) {
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return "now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function Widget({ children, className = "", onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag type={onClick ? "button" : undefined} onClick={onClick} className={`material-panel block rounded-[22px] p-[14px] text-left ${className}`}>
      {children}
    </Tag>
  );
}

function ClockWidget() {
  const now = useNow(1000);
  const h = now.getHours() % 12;
  const m = now.getMinutes();
  const s = now.getSeconds();
  return (
    <Widget className="flex aspect-square items-center justify-center !p-[12px]">
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <circle cx="50" cy="50" r="49" fill="var(--content-bg)" />
        {Array.from({ length: 12 }, (_, i) => (
          <text
            key={i}
            x={50 + 37 * Math.sin(((i + 1) * Math.PI) / 6)}
            y={50 - 37 * Math.cos(((i + 1) * Math.PI) / 6) + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="var(--label)"
            fontFamily="var(--font-display)"
          >
            {i + 1}
          </text>
        ))}
        <line x1="50" y1="50" x2={50 + 22 * Math.sin(((h + m / 60) * Math.PI) / 6)} y2={50 - 22 * Math.cos(((h + m / 60) * Math.PI) / 6)} stroke="var(--label)" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="50" y1="50" x2={50 + 32 * Math.sin(((m + s / 60) * Math.PI) / 30)} y2={50 - 32 * Math.cos(((m + s / 60) * Math.PI) / 30)} stroke="var(--label)" strokeWidth="2.5" strokeLinecap="round" />
        <line x1={50 - 8 * Math.sin((s * Math.PI) / 30)} y1={50 + 8 * Math.cos((s * Math.PI) / 30)} x2={50 + 36 * Math.sin((s * Math.PI) / 30)} y2={50 - 36 * Math.cos((s * Math.PI) / 30)} stroke="#ff9500" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="50" cy="50" r="2.6" fill="#ff9500" />
      </svg>
    </Widget>
  );
}

function CalendarWidget() {
  const now = useNow(60_000);
  const y = now.getFullYear();
  const mo = now.getMonth();
  const first = new Date(y, mo, 1).getDay();
  const days = new Date(y, mo + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <Widget className="aspect-square !p-[12px]">
      <div className="text-mac-foot font-bold uppercase tracking-wide text-sys-red">{now.toLocaleDateString(undefined, { month: "long" })}</div>
      <div className="mt-1 grid grid-cols-7 gap-y-[1px] text-center text-[9px] leading-[13px]">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="font-semibold text-label-2">
            {d}
          </span>
        ))}
        {cells.map((d, i) => (
          <span
            key={i}
            className={`mx-auto flex h-[13px] w-[13px] items-center justify-center rounded-full ${d === now.getDate() ? "bg-sys-red font-bold text-white" : "text-label"}`}
          >
            {d ?? ""}
          </span>
        ))}
      </div>
    </Widget>
  );
}

export function NotificationCenter() {
  const os = useOS();
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClose(ref, () => os.setOverlay(null));
  const go = (fn: () => void) => () => {
    os.setOverlay(null);
    fn();
  };

  return (
    <div ref={ref} className="mac-scroll animate-slide-in-right fixed bottom-2 right-2 top-[28px] z-[2500] w-[min(344px,calc(100vw-16px))] space-y-[10px] pb-2 text-mac-body">
      {os.notifications.length > 0 && (
        <>
          <div className="flex items-center justify-between px-1 pt-1">
            <span className="text-mac-title3 font-semibold text-white" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.4)" }}>
              Notifications
            </span>
            <button type="button" className="material-panel rounded-full px-[10px] py-[2px] text-mac-sub font-medium" onClick={os.clearNotifications}>
              Clear
            </button>
          </div>
          {os.notifications.slice(0, 5).map((n) => (
            <button
              key={n.id}
              type="button"
              className="material-panel flex w-full gap-[10px] rounded-[16px] p-[10px] text-left"
              onClick={go(() => n.open && os.openApp(n.open.app, n.open.args))}
            >
              <AppIcon id={n.appId} size={36} />
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2">
                  <span className="truncate font-semibold">{n.title}</span>
                  <span className="shrink-0 text-mac-sub text-label-2">{timeAgo(n.time)}</span>
                </span>
                <span className="line-clamp-2 text-label">{n.body}</span>
              </span>
            </button>
          ))}
        </>
      )}

      <div className="grid grid-cols-2 gap-[10px]">
        <ClockWidget />
        <CalendarWidget />
      </div>

      <Widget onClick={go(() => os.openApp("about"))} className="w-full">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PROFILE.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
          <div className="min-w-0">
            <div className="text-mac-sub font-semibold uppercase tracking-wide text-label-2">Currently</div>
            <div className="text-mac-title3 font-semibold">{PROFILE.role}</div>
            <div className="text-label-2">{PROFILE.company} · Sanlam Individual Life</div>
          </div>
        </div>
      </Widget>

      <Widget className="w-full">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-mac-sub font-semibold uppercase tracking-wide text-label-2">GitHub Contributions</span>
          <a href={PROFILE.links.github} target="_blank" rel="noreferrer" className="text-mac-sub text-accent">
            @{PROFILE.githubUser}
          </a>
        </div>
        <div className="overflow-hidden rounded-[8px] bg-white p-[6px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://ghchart.rshah.org/30a14e/${PROFILE.githubUser}`} alt="GitHub contribution chart" className="w-full" />
        </div>
      </Widget>

      <Widget className="w-full">
        <div className="mb-2 text-mac-sub font-semibold uppercase tracking-wide text-label-2">Recent Projects</div>
        <div className="grid grid-cols-3 gap-2">
          {PROJECTS.slice(0, 3).map((p) => (
            <button key={p.id} type="button" className="text-left" onClick={go(() => os.openApp("projects", { select: p.id }))}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.imageUrl} alt="" className="aspect-square w-full rounded-[10px] object-cover" />
              <div className="mt-1 truncate text-mac-sub">{p.title}</div>
            </button>
          ))}
        </div>
      </Widget>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Notification banners                                                */
/* ------------------------------------------------------------------ */

export function Toasts() {
  const os = useOS();
  const shown = os.toasts.map((id) => os.notifications.find((n) => n.id === id)).filter(Boolean);
  // banners would cover Control Center / Notification Center / Launchpad
  if (os.overlay && os.overlay !== "spotlight") return null;
  return (
    <div className="fixed right-[10px] top-[32px] z-[2600] flex w-[min(344px,calc(100vw-20px))] flex-col gap-2">
      {shown.map((n) => (
        <div key={n!.id} className="group relative animate-slide-in-right">
          <button
            type="button"
            className="material-panel flex w-full gap-[10px] rounded-[16px] p-[10px] text-left text-mac-body"
            onClick={() => {
              os.dismissToast(n!.id);
              if (n!.open) os.openApp(n!.open.app, n!.open.args);
            }}
          >
            <AppIcon id={n!.appId} size={36} />
            <span className="min-w-0 flex-1">
              <span className="flex justify-between gap-2">
                <span className="truncate font-semibold">{n!.title}</span>
                <span className="shrink-0 text-mac-sub text-label-2">now</span>
              </span>
              <span className="line-clamp-2 text-label">{n!.body}</span>
            </span>
          </button>
          <button
            type="button"
            aria-label={`Dismiss ${APP_META[n!.appId].name} notification`}
            onClick={() => os.dismissToast(n!.id)}
            className="material-menu absolute -left-[7px] -top-[7px] hidden h-[20px] w-[20px] items-center justify-center rounded-full text-label-2 group-hover:flex"
          >
            <IoClose size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}

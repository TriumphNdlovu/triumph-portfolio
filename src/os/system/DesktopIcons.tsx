"use client";

import { useRef, useState, type ReactNode } from "react";
import { IoLogoGithub } from "react-icons/io5";
import { PROFILE } from "../data";
import { openExternal, useOS } from "../store";
import { useContextMenu, type MenuEntry } from "./Menu";
import { DesktopWidgets } from "./Widgets";

export function FolderIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 64 52" aria-hidden>
      <defs>
        <linearGradient id="fold-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5aaef0" />
          <stop offset="1" stopColor="#3a8fe0" />
        </linearGradient>
        <linearGradient id="fold-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#92d2ff" />
          <stop offset="1" stopColor="#5db4f7" />
        </linearGradient>
      </defs>
      <path d="M3 6a3 3 0 0 1 3-3h15.5a3 3 0 0 1 2.2 1l3.3 3.6H58a3 3 0 0 1 3 3V46a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill="url(#fold-back)" />
      <path d="M3 14.5a3 3 0 0 1 3-3h52a3 3 0 0 1 3 3V46a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill="url(#fold-front)" />
      <path d="M3 14.5a3 3 0 0 1 3-3h52a3 3 0 0 1 3 3v.8H3Z" fill="#ffffff" opacity="0.35" />
    </svg>
  );
}

export function DocIcon({ size = 64, badge, badgeColor, children }: { size?: number; badge?: string; badgeColor?: string; children?: ReactNode }) {
  return (
    <div className="relative" style={{ width: size * 0.78, height: size }}>
      <svg width={size * 0.78} height={size} viewBox="0 0 50 64" className="absolute inset-0" aria-hidden>
        <path d="M4 2h30l12 12v46a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#ffffff" stroke="rgba(0,0,0,0.16)" strokeWidth="0.8" />
        <path d="M34 2v10a2 2 0 0 0 2 2h10" fill="#e9ebef" stroke="rgba(0,0,0,0.16)" strokeWidth="0.8" />
        {!children &&
          [24, 30, 36, 42].map((y) => <rect key={y} x="9" y={y} width={y === 42 ? 18 : 32} height="2" rx="1" fill="#d5d8de" />)}
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center pt-1">{children}</div>}
      {badge && (
        <span
          className="absolute bottom-[12%] left-1/2 -translate-x-1/2 rounded-[3px] px-[5px] text-[9px] font-bold leading-[13px] text-white"
          style={{ background: badgeColor }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

interface DesktopItem {
  key: string;
  label: string;
  icon: ReactNode;
  open: () => void;
}

export default function DesktopIcons() {
  const os = useOS();
  const openMenu = useContextMenu();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [band, setBand] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const iconRefs = useRef<Map<string, HTMLElement>>(new Map());

  const items: DesktopItem[] = [
    { key: "projects", label: "Projects", icon: <FolderIcon />, open: () => os.openApp("projects") },
    { key: "resume", label: "Resume.pdf", icon: <DocIcon badge="PDF" badgeColor="#e0383e" />, open: () => os.openApp("resume") },
    { key: "readme", label: "Read Me.txt", icon: <DocIcon />, open: () => os.openApp("notes", { note: "welcome" }) },
    {
      key: "github",
      label: "GitHub",
      icon: (
        <DocIcon>
          <IoLogoGithub size={26} color="#1f2328" />
        </DocIcon>
      ),
      open: () => openExternal(PROFILE.links.github),
    },
  ];

  const desktopMenu: MenuEntry[] = [
    { label: "New Folder", disabled: true },
    { separator: true },
    { label: "Get Info", action: () => os.openApp("aboutmac") },
    { separator: true },
    { label: "Change Wallpaper…", action: () => os.openApp("settings", { pane: "wallpaper" }) },
    { label: os.dark ? "Use Light Appearance" : "Use Dark Appearance", action: () => os.updateSettings({ appearance: os.dark ? "light" : "dark" }) },
    { separator: true },
    { label: "Open Terminal Here", action: () => os.openApp("terminal") },
    { label: "Show View Options", disabled: true },
    {
      label: os.settings.showDesktopIcons ? "Hide Desktop Icons" : "Show Desktop Icons",
      action: () => os.updateSettings({ showDesktopIcons: !os.settings.showDesktopIcons }),
    },
    {
      label: os.settings.showWidgets ? "Hide Widgets" : "Show Widgets",
      action: () => os.updateSettings({ showWidgets: !os.settings.showWidgets }),
    },
  ];

  /** Rubber-band selection on the empty desktop. */
  const onSurfaceDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return;
    os.setOverlay(null);
    setSelected(new Set());
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const y0 = e.clientY;
    const move = (ev: PointerEvent) => {
      const b = { x0, y0, x1: ev.clientX, y1: ev.clientY };
      setBand(b);
      const left = Math.min(b.x0, b.x1);
      const right = Math.max(b.x0, b.x1);
      const top = Math.min(b.y0, b.y1);
      const bottom = Math.max(b.y0, b.y1);
      const hit = new Set<string>();
      iconRefs.current.forEach((node, key) => {
        const r = node.getBoundingClientRect();
        if (r.left < right && r.right > left && r.top < bottom && r.bottom > top) hit.add(key);
      });
      setSelected(hit);
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      setBand(null);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  return (
    <div
      className="absolute inset-0 top-[24px]"
      onPointerDown={onSurfaceDown}
      onContextMenu={(e) => {
        e.preventDefault();
        if (e.target === e.currentTarget) openMenu(e.clientX, e.clientY, desktopMenu);
      }}
    >
      <DesktopWidgets />
      {os.settings.showDesktopIcons && (
        <div className="pointer-events-none absolute right-[10px] top-[10px] flex flex-col items-center gap-[6px]">
          {items.map((it) => {
            const sel = selected.has(it.key);
            return (
              <button
                key={it.key}
                type="button"
                ref={(el) => {
                  if (el) iconRefs.current.set(it.key, el);
                  else iconRefs.current.delete(it.key);
                }}
                className="pointer-events-auto flex w-[86px] flex-col items-center gap-[3px] outline-none"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (e.pointerType !== "mouse") return;
                  setSelected(new Set([it.key]));
                }}
                onClick={(e) => {
                  // touch devices: single tap opens
                  if ((e.nativeEvent as PointerEvent).pointerType && (e.nativeEvent as PointerEvent).pointerType !== "mouse") it.open();
                }}
                onDoubleClick={it.open}
                onKeyDown={(e) => e.key === "Enter" && it.open()}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelected(new Set([it.key]));
                  openMenu(e.clientX, e.clientY, [
                    { label: "Open", action: it.open },
                    { separator: true },
                    { label: "Get Info", action: () => os.openApp("aboutmac") },
                  ]);
                }}
              >
                <span className="flex h-[68px] w-[72px] items-center justify-center rounded-[5px]" style={{ background: sel ? "rgba(0,0,0,0.22)" : undefined, boxShadow: sel ? "inset 0 0 0 1px rgba(255,255,255,0.18)" : undefined }}>
                  {it.icon}
                </span>
                <span
                  className="max-w-full break-words rounded-[3px] px-[4px] text-center text-mac-callout font-medium leading-[15px] text-white"
                  style={{ background: sel ? "rgb(var(--accent))" : undefined, textShadow: sel ? "none" : "0 1px 2px rgba(0,0,0,0.6), 0 0 1px rgba(0,0,0,0.5)" }}
                >
                  {it.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {band && (
        <div
          className="pointer-events-none fixed z-[5] rounded-[2px]"
          style={{
            left: Math.min(band.x0, band.x1),
            top: Math.min(band.y0, band.y1),
            width: Math.abs(band.x1 - band.x0),
            height: Math.abs(band.y1 - band.y0),
            background: "rgba(160,160,160,0.25)",
            boxShadow: "inset 0 0 0 1px rgba(220,220,220,0.7)",
          }}
        />
      )}
    </div>
  );
}

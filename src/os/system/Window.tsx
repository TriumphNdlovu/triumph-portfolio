"use client";

import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { APP_META } from "../appMeta";
import { MENUBAR_H, WindowContext, useOS, type Rect, type WinState } from "../store";

const INTERACTIVE = "button, a, input, textarea, select, label, [data-no-drag], [contenteditable='true']";

type Dir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const HANDLES: { dir: Dir; className: string; cursor: string }[] = [
  { dir: "n", className: "left-2 right-2 -top-[3px] h-[6px]", cursor: "ns-resize" },
  { dir: "s", className: "left-2 right-2 -bottom-[3px] h-[6px]", cursor: "ns-resize" },
  { dir: "e", className: "top-2 bottom-2 -right-[3px] w-[6px]", cursor: "ew-resize" },
  { dir: "w", className: "top-2 bottom-2 -left-[3px] w-[6px]", cursor: "ew-resize" },
  { dir: "ne", className: "-top-[4px] -right-[4px] h-[12px] w-[12px]", cursor: "nesw-resize" },
  { dir: "nw", className: "-top-[4px] -left-[4px] h-[12px] w-[12px]", cursor: "nwse-resize" },
  { dir: "se", className: "-bottom-[4px] -right-[4px] h-[12px] w-[12px]", cursor: "nwse-resize" },
  { dir: "sw", className: "-bottom-[4px] -left-[4px] h-[12px] w-[12px]", cursor: "nesw-resize" },
];

export function TrafficLights({
  active,
  top,
  onClose,
  onMinimize,
  onZoom,
  canMinimize = true,
  canZoom = true,
}: {
  active: boolean;
  top: number;
  onClose: () => void;
  onMinimize: () => void;
  onZoom: () => void;
  canMinimize?: boolean;
  canZoom?: boolean;
}) {
  return (
    <div className="tl-group absolute left-[13px] z-50 flex gap-2" style={{ top }} data-active={active ? "true" : "false"} data-no-drag>
      <button type="button" aria-label="Close" className="tl tl-close" onClick={onClose}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path d="M3.8 3.8 8.2 8.2M8.2 3.8 3.8 8.2" stroke="rgba(77,0,0,0.75)" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      </button>
      <button type="button" aria-label="Minimise" className="tl tl-min" onClick={onMinimize} disabled={!canMinimize}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path d="M3.2 6h5.6" stroke="rgba(120,60,0,0.85)" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </button>
      <button type="button" aria-label="Zoom" className="tl tl-zoom" onClick={onZoom} disabled={!canZoom}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path d="M3.6 8.4V5.1l3.3 3.3zM8.4 3.6v3.3L5.1 3.6z" fill="rgba(0,80,0,0.8)" />
        </svg>
      </button>
    </div>
  );
}

export default function Window({
  win,
  zIndex,
  active,
  children,
}: {
  win: WinState;
  zIndex: number;
  active: boolean;
  children: ReactNode;
}) {
  const { closeApp, minimizeApp, toggleMaximize, focusApp, setWindowRect, isMobile } = useOS();
  const meta = APP_META[win.id];
  const resizable = meta.resizable !== false && !isMobile;
  const [live, setLive] = useState<Rect | null>(null);
  const liveRef = useRef<Rect | null>(null);
  const rect = live ?? win;

  /** Shared pointer-capture tracking for drag and resize. */
  const track = (e: RPointerEvent<HTMLElement>, compute: (dx: number, dy: number) => Rect) => {
    const el = e.currentTarget;
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 3) return;
      moved = true;
      const next = compute(dx, dy);
      liveRef.current = next;
      setLive(next);
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      if (moved && liveRef.current) setWindowRect(win.id, liveRef.current);
      liveRef.current = null;
      setLive(null);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || isMobile) return;
    const t = e.target as HTMLElement;
    if (!t.closest("[data-drag]") || t.closest(INTERACTIVE)) return;
    e.preventDefault();
    const base = { x: win.x, y: win.y, w: win.w, h: win.h };
    const maxY = window.innerHeight - 40;
    track(e, (dx, dy) => ({
      ...base,
      x: base.x + dx,
      y: Math.min(Math.max(base.y + dy, MENUBAR_H), maxY),
    }));
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("[data-drag]") && !t.closest(INTERACTIVE)) toggleMaximize(win.id);
  };

  const startResize = (dir: Dir) => (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    focusApp(win.id);
    const base = { x: win.x, y: win.y, w: win.w, h: win.h };
    const { w: minW, h: minH } = meta.minSize;
    track(e, (dx, dy) => {
      let { x, y, w, h } = base;
      if (dir.includes("e")) w = Math.max(minW, base.w + dx);
      if (dir.includes("w")) {
        w = Math.max(minW, base.w - dx);
        x = base.x + base.w - w;
      }
      if (dir.includes("s")) h = Math.max(minH, base.h + dy);
      if (dir.includes("n")) {
        h = Math.max(minH, base.h - dy);
        y = base.y + base.h - h;
        if (y < MENUBAR_H) {
          y = MENUBAR_H;
          h = base.y + base.h - y;
        }
      }
      return { x, y, w, h };
    });
  };

  // Minimise: shrink toward the Dock icon
  let transform: string | undefined;
  if (win.minimized && win.dockTarget) {
    const dx = win.dockTarget.x - (rect.x + rect.w / 2);
    const dy = win.dockTarget.y - (rect.y + rect.h / 2);
    transform = `translate(${dx}px, ${dy}px) scale(0.04)`;
  }

  const animating = live === null;
  const radius = isMobile ? 0 : 10;

  return (
    <WindowContext.Provider value={{ id: win.id, active, args: win.args, argsKey: win.argsKey }}>
      <div
        role="dialog"
        aria-label={meta.name}
        data-window={win.id}
        data-active={active ? "true" : "false"}
        className={`window-frame absolute ${win.closing ? "pointer-events-none animate-window-close" : "animate-window-open"}`}
        style={{
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          zIndex,
          borderRadius: radius,
          transform,
          transformOrigin: "center",
          opacity: win.minimized ? 0 : 1,
          pointerEvents: win.minimized ? "none" : undefined,
          boxShadow: active ? "var(--window-shadow)" : "var(--window-shadow-inactive)",
          transition: animating
            ? "left 280ms cubic-bezier(.2,.8,.2,1), top 280ms cubic-bezier(.2,.8,.2,1), width 280ms cubic-bezier(.2,.8,.2,1), height 280ms cubic-bezier(.2,.8,.2,1), transform 480ms cubic-bezier(.5,0,.2,1), opacity 480ms ease, box-shadow 150ms"
            : "none",
        }}
        onPointerDownCapture={() => focusApp(win.id)}
        onPointerDown={onPointerDown}
        onDoubleClick={onDoubleClick}
      >
        <div className="relative flex h-full w-full flex-col overflow-hidden" style={{ borderRadius: radius }}>
          {children}
        </div>

        <TrafficLights
          active={active}
          top={meta.chrome === "titlebar" ? 8 : 20}
          onClose={() => closeApp(win.id)}
          onMinimize={() => minimizeApp(win.id)}
          onZoom={() => toggleMaximize(win.id)}
          canMinimize={meta.minimizable !== false}
          canZoom={resizable}
        />

        {resizable &&
          HANDLES.map((h) => (
            <div
              key={h.dir}
              className={`absolute z-[45] ${h.className}`}
              style={{ cursor: h.cursor }}
              onPointerDown={startResize(h.dir)}
            />
          ))}
      </div>
    </WindowContext.Provider>
  );
}

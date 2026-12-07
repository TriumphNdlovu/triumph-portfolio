"use client";

import { useRef, useState } from "react";
import { APP_META, DOCK_APPS, type AppId } from "../appMeta";
import { useOS } from "../store";
import AppIcon, { type IconId } from "./AppIcon";
import { useContextMenu, type MenuEntry } from "./Menu";

type DockEntry = { kind: "icon"; id: IconId } | { kind: "sep"; key: string };

export default function Dock() {
  const os = useOS();
  const { settings, windows, launching, isMobile } = os;
  const openMenu = useContextMenu();
  const [mouseX, setMouseX] = useState<number | null>(null);
  const [hovered, setHovered] = useState<IconId | null>(null);
  const [revealed, setRevealed] = useState(false);
  const centers = useRef<Map<string, number>>(new Map());
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());

  const base = isMobile ? 40 : settings.dockSize;
  const max = settings.magnification && !isMobile ? Math.max(base, settings.magnifySize) : base;
  const range = base * 3.2;

  // Running apps that are not pinned (e.g. About This Mac) appear after the pinned ones.
  const runningExtra = (Object.keys(windows) as AppId[]).filter(
    (id) => !DOCK_APPS.includes(id) && id !== "trash" && !windows[id]!.closing,
  );

  const entries: DockEntry[] = [
    { kind: "icon", id: "launchpad" },
    ...DOCK_APPS.map((id): DockEntry => ({ kind: "icon", id })),
    ...runningExtra.map((id): DockEntry => ({ kind: "icon", id })),
    { kind: "sep", key: "sep" },
    { kind: "icon", id: "trash" },
  ];

  const sizeFor = (id: string) => {
    if (mouseX === null || max === base) return base;
    const c = centers.current.get(id);
    if (c === undefined) return base;
    const d = Math.abs(mouseX - c);
    if (d > range) return base;
    return base + (max - base) * ((Math.cos((d / range) * Math.PI) + 1) / 2);
  };

  const measure = () => {
    centers.current.clear();
    itemRefs.current.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      centers.current.set(id, r.left + r.width / 2);
    });
  };

  const isRunning = (id: IconId) => id !== "launchpad" && id !== "trash" && !!windows[id as AppId] && !windows[id as AppId]!.closing;

  const click = (id: IconId) => {
    if (id === "launchpad") os.toggleOverlay("launchpad");
    else os.openApp(id);
  };

  const contextFor = (id: IconId): MenuEntry[] => {
    if (id === "launchpad") return [{ label: "Open Launchpad", action: () => os.setOverlay("launchpad") }];
    if (id === "trash")
      return [
        { label: "Open", action: () => os.openApp("trash") },
        { separator: true },
        { label: "Empty Trash", action: os.trashEmpty ? undefined : () => { os.setTrashEmpty(true); os.sound("trash"); } },
      ];
    const running = isRunning(id);
    return [
      { header: APP_META[id].name },
      { label: running ? "Show" : "Open", action: () => os.openApp(id) },
      { separator: true },
      { label: "Hide", action: running ? () => os.minimizeApp(id) : undefined },
      { label: "Quit", action: running ? () => os.closeApp(id) : undefined },
    ];
  };

  const hidden = settings.autohideDock && !revealed;

  return (
    <>
      {settings.autohideDock && (
        <div className="fixed inset-x-0 bottom-0 z-[1500] h-[6px]" onPointerEnter={() => setRevealed(true)} />
      )}
      <div
        data-dock-root
        className="fixed bottom-[4px] left-1/2 z-[1500] flex max-w-[calc(100vw-8px)] items-end rounded-[18px] px-[5px] transition-transform duration-300 ease-out"
        style={{
          height: base + 12,
          paddingBottom: 6,
          gap: isMobile ? 4 : 2,
          transform: `translateX(-50%) translateY(${hidden ? base + 30 : 0}px)`,
          background: "var(--dock-bg)",
          backdropFilter: "blur(30px) saturate(180%)",
          WebkitBackdropFilter: "blur(30px) saturate(180%)",
          boxShadow: "inset 0 0 0 0.5px var(--dock-border), 0 0 0 0.5px rgba(0,0,0,0.18), 0 8px 30px rgba(0,0,0,0.25)",
          overflowX: isMobile ? "auto" : "visible",
          overflowY: "visible",
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          measure();
          setMouseX(e.clientX);
        }}
        onPointerMove={(e) => e.pointerType === "mouse" && setMouseX(e.clientX)}
        onPointerLeave={() => {
          setMouseX(null);
          setHovered(null);
          if (settings.autohideDock) setRevealed(false);
        }}
      >
        {entries.map((entry) => {
          if (entry.kind === "sep")
            return <div key={entry.key} className="mx-[5px] w-px shrink-0 self-center bg-label-3" style={{ height: base * 0.82, marginBottom: 2 }} />;
          const id = entry.id;
          const s = sizeFor(id);
          const running = isRunning(id);
          const label = id === "launchpad" ? "Launchpad" : APP_META[id].name;
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              data-dock-icon={id}
              ref={(el) => {
                if (el) itemRefs.current.set(id, el);
                else itemRefs.current.delete(id);
              }}
              className="relative flex shrink-0 items-end justify-center outline-none"
              style={{ width: s, height: s, transition: mouseX === null ? "width 200ms, height 200ms" : "width 60ms linear, height 60ms linear" }}
              onClick={() => click(id)}
              onPointerEnter={() => setHovered(id)}
              onPointerLeave={() => setHovered((h) => (h === id ? null : h))}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const r = e.currentTarget.getBoundingClientRect();
                // placed above the icon (the menu flips upward when it would overflow)
                openMenu(r.left, r.top - 8, contextFor(id));
              }}
            >
              <div className={launching.includes(id as AppId) ? "animate-dock-bounce" : ""}>
                <AppIcon id={id} size={s} trashFull={!os.trashEmpty} />
              </div>
              {running && settings.showIndicators && (
                <span className="absolute -bottom-[5px] left-1/2 h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-label opacity-80" />
              )}
              {hovered === id && !isMobile && (
                <span
                  className="material-menu pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[6px] px-[10px] py-[3px] text-mac-body text-label"
                  style={{ bottom: s + 12 }}
                >
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FaFrog } from "react-icons/fa";
import { IoBatteryCharging, IoBatteryFull, IoBatteryHalf, IoDocumentTextOutline, IoSearch, IoWifi } from "react-icons/io5";
import { APP_META, type AppId } from "../appMeta";
import { PROFILE, RESUME_PDF } from "../data";
import { openExternal, useNow, useOS } from "../store";
import { wallpaperIsDark } from "../wallpapers";
import { MenuList, type MenuEntry } from "./Menu";
import { downloadResume } from "./Widgets";

function ControlCenterGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <rect x="1" y="2.5" width="14" height="5" rx="2.5" fillOpacity="0.35" />
      <circle cx="12.5" cy="5" r="2" />
      <rect x="1" y="8.5" width="14" height="5" rx="2.5" fillOpacity="0.35" />
      <circle cx="3.5" cy="11" r="2" />
    </svg>
  );
}

export function useBattery() {
  const [battery, setBattery] = useState<{ level: number; charging: boolean } | null>(null);
  useEffect(() => {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number; charging: boolean; addEventListener: (e: string, f: () => void) => void }>;
    };
    if (!nav.getBattery) return;
    let alive = true;
    nav.getBattery().then((b) => {
      const update = () => alive && setBattery({ level: Math.round(b.level * 100), charging: b.charging });
      update();
      b.addEventListener("levelchange", update);
      b.addEventListener("chargingchange", update);
    });
    return () => {
      alive = false;
    };
  }, []);
  return battery;
}

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

export default function MenuBar() {
  const os = useOS();
  const { focusedId, windows, order, settings, isMobile } = os;
  const [open, setOpen] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const now = useNow(1000);
  const battery = useBattery();
  const online = useOnline();
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const appName = focusedId ? APP_META[focusedId].name : "Finder";
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const openWindows = order.filter((id) => windows[id] && !windows[id]!.closing);

  const menus: { key: string; label: ReactNode; bold?: boolean; items: MenuEntry[] }[] = [
    {
      key: "system",
      label: <FaFrog size={15} aria-label="System menu" />,
      items: [
        { label: "About This Mac", action: () => os.openApp("aboutmac") },
        { separator: true },
        { label: "System Settings…", action: () => os.openApp("settings") },
        { label: "Launchpad", action: () => os.setOverlay("launchpad") },
        { separator: true },
        { label: "Force Quit All Apps", action: os.closeAll, disabled: openWindows.length === 0 },
        { separator: true },
        { label: "Sleep", action: () => os.setPhase("sleep") },
        { label: "Restart…", action: os.restart },
        { label: "Shut Down…", action: () => os.setPhase("off") },
        { separator: true },
        { label: "Lock Screen", shortcut: "⌥L", action: () => os.setPhase("lock") },
        { label: "Log Out Guest…", action: os.restart },
      ],
    },
    {
      key: "app",
      label: appName,
      bold: true,
      items: focusedId
        ? [
            {
              label: `About ${appName}`,
              action: () => os.notify({ appId: focusedId, title: appName, body: APP_META[focusedId].blurb }),
            },
            { separator: true },
            { label: "Settings…", shortcut: "⌥,", action: () => os.openApp("settings") },
            { separator: true },
            { label: `Hide ${appName}`, shortcut: "⌥M", action: () => os.minimizeApp(focusedId) },
            { label: `Quit ${appName}`, shortcut: "⌥Q", action: () => os.closeApp(focusedId) },
          ]
        : [
            { label: "About Finder", action: () => os.openApp("aboutmac") },
            { separator: true },
            { label: "Settings…", shortcut: "⌥,", action: () => os.openApp("settings") },
            { separator: true },
            { label: "Empty Trash…", action: () => os.openApp("trash"), disabled: os.trashEmpty },
          ],
    },
    {
      key: "file",
      label: "File",
      items: [
        { label: "New Window", disabled: true },
        { label: "Open…", shortcut: "⌘K", action: () => os.setOverlay("spotlight") },
        { label: "Open Recent", disabled: true },
        { separator: true },
        { label: "Close Window", shortcut: "⌥W", action: focusedId ? () => os.closeApp(focusedId) : undefined },
        { separator: true },
        { label: "Download Résumé (PDF)", action: downloadResume },
      ],
    },
    {
      key: "edit",
      label: "Edit",
      items: [
        { label: "Undo", disabled: true },
        { label: "Redo", disabled: true },
        { separator: true },
        { label: "Cut", disabled: true },
        { label: "Copy", action: () => document.execCommand("copy") },
        { label: "Paste", disabled: true },
        { label: "Select All", action: () => document.execCommand("selectAll") },
        { separator: true },
        { label: "Emoji & Symbols", disabled: true },
      ],
    },
    {
      key: "view",
      label: "View",
      items: [
        { label: fullscreen ? "Exit Full Screen" : "Enter Full Screen", action: toggleFullscreen },
        { separator: true },
        {
          label: "Dark Mode",
          checked: os.dark,
          action: () => os.updateSettings({ appearance: os.dark ? "light" : "dark" }),
        },
        {
          label: "Show Desktop Icons",
          checked: settings.showDesktopIcons,
          action: () => os.updateSettings({ showDesktopIcons: !settings.showDesktopIcons }),
        },
        {
          label: "Automatically Hide Dock",
          checked: settings.autohideDock,
          action: () => os.updateSettings({ autohideDock: !settings.autohideDock }),
        },
      ],
    },
    {
      key: "window",
      label: "Window",
      items: [
        { label: "Minimise", shortcut: "⌥M", action: focusedId ? () => os.minimizeApp(focusedId) : undefined },
        { label: "Zoom", action: focusedId ? () => os.toggleMaximize(focusedId) : undefined },
        { separator: true },
        {
          label: "Bring All to Front",
          action: openWindows.length ? () => openWindows.forEach((id) => os.openApp(id)) : undefined,
        },
        ...(openWindows.length ? ([{ separator: true }] as MenuEntry[]) : []),
        ...openWindows.map(
          (id: AppId): MenuEntry => ({ label: APP_META[id].name, checked: id === focusedId, action: () => os.openApp(id) }),
        ),
      ],
    },
    {
      key: "help",
      label: "Help",
      items: [
        { label: "Search…", shortcut: "⌘K", action: () => os.setOverlay("spotlight") },
        { separator: true },
        { label: "Welcome Guide", action: () => os.openApp("notes", { note: "welcome" }) },
        { label: "Keyboard Shortcuts", action: () => os.openApp("notes", { note: "shortcuts" }) },
        { separator: true },
        { label: "View Source on GitHub", action: () => openExternal(PROFILE.links.source) },
      ],
    },
  ];

  const visibleMenus = isMobile ? menus.slice(0, 2) : menus;
  const wallpaperDark = wallpaperIsDark(settings.wallpaper, os.dark);
  const fg = wallpaperDark ? "#ffffff" : "#000000";
  const hl = wallpaperDark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.1)";

  const BatteryIcon = battery?.charging ? IoBatteryCharging : battery && battery.level < 50 ? IoBatteryHalf : IoBatteryFull;

  const dateStr = now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const timeStr = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  const statusBtn = "flex h-[22px] items-center rounded-[4px] px-[7px]";

  return (
    <div
      ref={barRef}
      className="fixed inset-x-0 top-0 z-[2000] flex h-[24px] items-center px-[6px] text-mac-body"
      style={{
        color: fg,
        background: wallpaperDark ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.3)",
        backdropFilter: "blur(40px) saturate(180%)",
        WebkitBackdropFilter: "blur(40px) saturate(180%)",
        textShadow: wallpaperDark ? "0 0 6px rgba(0,0,0,0.25)" : undefined,
      }}
    >
      <nav className="flex h-full items-center" aria-label="Menu bar">
        {visibleMenus.map((m) => (
          <div key={m.key} className="relative h-full">
            <button
              type="button"
              className={`flex h-[22px] mt-px items-center rounded-[4px] ${m.key === "system" ? "px-[11px]" : "px-[9px]"} ${m.bold ? "font-bold" : ""}`}
              style={{ background: open === m.key ? hl : undefined }}
              onPointerDown={(e) => {
                e.preventDefault();
                setOpen((o) => (o === m.key ? null : m.key));
              }}
              onPointerEnter={() => open && open !== m.key && setOpen(m.key)}
            >
              {m.label}
            </button>
            {open === m.key && (
              <div className="absolute left-0 top-[25px]" style={{ color: "var(--label)", textShadow: "none" }}>
                <MenuList items={m.items} onDone={() => setOpen(null)} />
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="ml-auto flex h-full items-center gap-[2px]">
        {!isMobile && (
          <>
            {/* Menu bar extra for visitors who only want the résumé or a way to get in touch */}
            <div className="relative">
              <button
                type="button"
                className={`${statusBtn} gap-[5px]`}
                style={{ background: open === "resume" ? hl : undefined }}
                aria-label="Résumé and contact"
                title="Résumé and contact"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setOpen((o) => (o === "resume" ? null : "resume"));
                }}
              >
                <IoDocumentTextOutline size={15} />
                <span className="text-mac-callout font-medium">Résumé</span>
              </button>
              {open === "resume" && (
                <div className="absolute right-0 top-[25px]" style={{ color: "var(--label)", textShadow: "none" }}>
                  <MenuList
                    onDone={() => setOpen(null)}
                    items={[
                      { header: PROFILE.name },
                      { label: "Download Résumé (PDF)", action: downloadResume },
                      { label: "Open Résumé", action: () => os.openApp("resume") },
                      { label: "Open PDF in New Tab", action: () => openExternal(RESUME_PDF) },
                      { separator: true },
                      { label: "Send a Message…", action: () => os.openApp("contact") },
                      { label: `Email ${PROFILE.firstName}`, action: () => (window.location.href = `mailto:${PROFILE.email}`) },
                      { label: "LinkedIn", action: () => openExternal(PROFILE.links.linkedin) },
                      { label: "GitHub", action: () => openExternal(PROFILE.links.github) },
                    ]}
                  />
                </div>
              )}
            </div>
            <div className="relative">
              <button
                type="button"
                className={statusBtn}
                style={{ background: open === "battery" ? hl : undefined }}
                aria-label="Battery"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setOpen((o) => (o === "battery" ? null : "battery"));
                }}
              >
                {battery && <span className="mr-[5px] text-mac-callout">{battery.level}%</span>}
                <BatteryIcon size={21} />
              </button>
              {open === "battery" && (
                <div className="absolute right-0 top-[25px]" style={{ color: "var(--label)", textShadow: "none" }}>
                  <MenuList
                    onDone={() => setOpen(null)}
                    items={[
                      { header: battery ? `Battery  ${battery.level}%` : "Battery" },
                      {
                        label: battery
                          ? battery.charging
                            ? "Power Source: Power Adapter"
                            : "Power Source: Battery"
                          : "Battery info unavailable in this browser",
                      },
                      { separator: true },
                      { label: "Battery Settings…", action: () => os.openApp("settings", { pane: "displays" }) },
                    ]}
                  />
                </div>
              )}
            </div>
            <div className="relative">
              <button
                type="button"
                className={statusBtn}
                style={{ background: open === "wifi" ? hl : undefined, opacity: online ? 1 : 0.45 }}
                aria-label="Wi-Fi"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setOpen((o) => (o === "wifi" ? null : "wifi"));
                }}
              >
                <IoWifi size={17} />
              </button>
              {open === "wifi" && (
                <div className="absolute right-0 top-[25px]" style={{ color: "var(--label)", textShadow: "none" }}>
                  <MenuList
                    onDone={() => setOpen(null)}
                    items={[
                      { header: "Wi-Fi" },
                      { label: online ? "Connected to the internet" : "Not connected", checked: online },
                      { separator: true },
                      { label: "Network Settings…", disabled: true },
                    ]}
                  />
                </div>
              )}
            </div>
          </>
        )}
        <button type="button" className={statusBtn} data-overlay-toggle aria-label="Spotlight" onClick={() => os.toggleOverlay("spotlight")}>
          <IoSearch size={15} />
        </button>
        <button
          type="button"
          className={statusBtn}
          aria-label="Control Center"
          data-overlay-toggle
          style={{ background: os.overlay === "controlCenter" ? hl : undefined }}
          onClick={() => os.toggleOverlay("controlCenter")}
        >
          <ControlCenterGlyph />
        </button>
        <button
          type="button"
          className={`${statusBtn} gap-[6px] whitespace-nowrap`}
          aria-label="Notification Center"
          data-overlay-toggle
          style={{ background: os.overlay === "notificationCenter" ? hl : undefined }}
          onClick={() => os.toggleOverlay("notificationCenter")}
        >
          {!isMobile && <span>{dateStr}</span>}
          <span>{timeStr}</span>
        </button>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa";
import {
  IoAirplane,
  IoBluetooth,
  IoCellular,
  IoCloseCircle,
  IoDocumentText,
  IoFlashlight,
  IoImage,
  IoLockClosed,
  IoLogoGithub,
  IoLogoLinkedin,
  IoMail,
  IoMoon,
  IoSearch,
  IoSettingsSharp,
  IoSunny,
  IoVolumeHigh,
  IoWifi,
} from "react-icons/io5";
import { APP_META, type AppId } from "../appMeta";
import { renderApp } from "../apps";
import { NOW, PROFILE } from "../data";
import { WindowContext, openExternal, useNow, useOS } from "../store";
import { ChromeContext } from "../ui";
import { WALLPAPERS } from "../wallpapers";
import AppIcon from "../system/AppIcon";
import { useBattery } from "../system/MenuBar";
import { BootScreen, DisplayFilters, OffScreen, SleepScreen, Wallpaper } from "../system/Screens";
import { Spotlight } from "../system/Spotlight";
import { ClockFace, GithubFace, LatestPostFace, NowFace, WidgetFrame, downloadResume } from "../system/Widgets";

/*
 * The phone version of the site, styled after iOS 27: Liquid Glass dock,
 * search pill, controls and notifications, a lock screen you swipe up, and
 * apps that open full screen from their icon.
 */

const SPRING = "cubic-bezier(0.2, 0.9, 0.25, 1)";

/** Icon labels as they would read on an iPhone. */
const IOS_NAMES: Partial<Record<AppId, string>> = { settings: "Settings", game: "Frog Game", notes: "Welcome", about: "About Me" };
const iosName = (id: AppId) => IOS_NAMES[id] ?? APP_META[id].name;

function timeString(d: Date) {
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M$/i, "");
}

/* ------------------------------------------------------------------ */
/* Status bar                                                          */
/* ------------------------------------------------------------------ */

function SignalBars() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden>
      {[3, 5.5, 8, 11].map((h, i) => (
        <rect key={i} x={i * 4.8} y={12 - h} width="3.2" height={h} rx="1" />
      ))}
    </svg>
  );
}

function Battery() {
  const battery = useBattery();
  const level = battery?.level ?? 100;
  return (
    <span className="relative flex items-center" aria-label={`Battery ${level}%`}>
      <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden>
        <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity="0.4" />
        <rect x="2" y="2" width={Math.max(2, (20 * level) / 100)} height="9" rx="2.4" fill={level <= 20 && !battery?.charging ? "#ff3b30" : "currentColor"} />
        <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" fillOpacity="0.45" />
      </svg>
    </span>
  );
}

function StatusBar({ tone, island }: { tone: "light" | "dark"; island: boolean }) {
  const os = useOS();
  const now = useNow(1000);
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-[95] flex h-[50px] items-start transition-colors duration-300"
      style={{ color: tone === "light" ? "#ffffff" : "#000000" }}
    >
      <div className="flex h-full flex-1 items-center justify-center pl-[6px] text-[17px] font-semibold tracking-[-0.4px]">{timeString(now)}</div>
      {island && <div className="mt-[11px] h-[35px] w-[122px] shrink-0 rounded-full bg-black" aria-hidden />}
      <button
        type="button"
        aria-label="Control Center"
        className="pointer-events-auto flex h-full flex-1 items-center justify-center gap-[6px] pr-[6px]"
        onClick={() => os.toggleOverlay("controlCenter")}
      >
        <SignalBars />
        <IoWifi size={17} />
        <Battery />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

type LinkIcon = "github" | "linkedin" | "whatsapp";

function LinkTile({ kind, size }: { kind: LinkIcon; size: number }) {
  const inner = size * 0.86;
  const map = {
    github: { bg: "linear-gradient(180deg,#3d3d3f,#0d1117)", icon: <IoLogoGithub size={inner * 0.6} color="#fff" /> },
    linkedin: { bg: "linear-gradient(180deg,#2b8ae0,#0a66c2)", icon: <IoLogoLinkedin size={inner * 0.58} color="#fff" /> },
    whatsapp: { bg: "linear-gradient(180deg,#5af07f,#1fb855)", icon: <FaWhatsapp size={inner * 0.6} color="#fff" /> },
  }[kind];
  return (
    <div className="flex items-center justify-center" style={{ width: size, height: size }}>
      <div
        className="relative flex items-center justify-center overflow-hidden"
        style={{ width: inner, height: inner, borderRadius: inner * 0.225, background: map.bg, boxShadow: "0 1px 3px rgba(0,0,0,0.25), inset 0 0 0 0.5px rgba(255,255,255,0.2)" }}
      >
        {map.icon}
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.22), rgba(255,255,255,0) 45%)" }} />
      </div>
    </div>
  );
}

type HomeItem = { kind: "app"; id: AppId } | { kind: "link"; icon: LinkIcon; label: string; url: string };

function HomeIcon({ item, onOpen, showLabel = true, size = 70 }: { item: HomeItem; onOpen: (id: AppId, el: HTMLElement) => void; showLabel?: boolean; size?: number }) {
  const label = item.kind === "app" ? iosName(item.id) : item.label;
  return (
    <button
      type="button"
      aria-label={label}
      className="ios-press flex flex-col items-center overflow-visible"
      onClick={(e) => (item.kind === "app" ? onOpen(item.id, e.currentTarget) : openExternal(item.url))}
    >
      <span className="block" style={{ margin: -(size - 60) / 2 }}>
        {item.kind === "app" ? <AppIcon id={item.id} size={size} /> : <LinkTile kind={item.icon} size={size} />}
      </span>
      {showLabel && <span className="ios-label mt-[6px] block max-w-[76px] truncate">{label}</span>}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Home screen                                                         */
/* ------------------------------------------------------------------ */

const DOCK: AppId[] = ["about", "projects", "resume", "contact"];

const LINKS: Record<LinkIcon, HomeItem> = {
  github: { kind: "link", icon: "github", label: "GitHub", url: PROFILE.links.github },
  linkedin: { kind: "link", icon: "linkedin", label: "LinkedIn", url: PROFILE.links.linkedin },
  whatsapp: { kind: "link", icon: "whatsapp", label: "WhatsApp", url: PROFILE.links.whatsapp },
};

const PAGE_ICONS: HomeItem[] = [
  { kind: "app", id: "skills" },
  { kind: "app", id: "blog" },
  { kind: "app", id: "terminal" },
  { kind: "app", id: "notes" },
  { kind: "app", id: "game" },
  { kind: "app", id: "settings" },
  LINKS.github,
  LINKS.linkedin,
];

function HomeScreen({ onOpen, appOpen }: { onOpen: (id: AppId, el: HTMLElement) => void; appOpen: boolean }) {
  const os = useOS();
  const pagesRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const tall = os.viewport.h >= 760;

  const widget = (key: string, label: string, face: ReactNode, span: string, onClick?: () => void) => (
    <WidgetFrame key={key} variant="ios" label={label} onClick={onClick} className={`glass-strong ${span}`}>
      {face}
    </WidgetFrame>
  );

  const nowWidget = widget("w-now", "Now", <NowFace compact />, "col-span-2 row-span-2", () => onOpen("about", pagesRef.current!));
  const clockWidget = widget("w-clock", `Clock, ${NOW.city}`, <ClockFace />, "col-span-2 row-span-2");
  const githubWidget = widget("w-github", "GitHub contributions", <GithubFace />, "col-span-4 row-span-2", () => openExternal(PROFILE.links.github));
  const postWidget = widget("w-post", "Latest blog post", <LatestPostFace />, "col-span-2 row-span-2", () => {
    const post = os.posts[0];
    os.openApp("blog", post ? { post: post.slug } : undefined);
  });

  const icons = (items: HomeItem[]) =>
    items.map((it) => (
      <div key={it.kind === "app" ? it.id : it.icon} className="flex items-start justify-center">
        <HomeIcon item={it} onOpen={onOpen} />
      </div>
    ));

  const pages: ReactNode[][] = [
    [nowWidget, clockWidget, ...icons(PAGE_ICONS), ...(tall ? [githubWidget] : [])],
    [...(tall ? [] : [githubWidget]), postWidget, ...icons([LINKS.whatsapp, { kind: "app", id: "trash" }, { kind: "app", id: "aboutmac" }])],
  ];

  return (
    <div
      className="absolute inset-0 flex flex-col"
      style={{
        transform: appOpen ? "scale(0.92)" : "none",
        opacity: appOpen ? 0.4 : 1,
        filter: appOpen ? "blur(2px)" : "none",
        transition: `transform 420ms ${SPRING}, opacity 420ms ease, filter 420ms ease`,
        animation: `ios-home-in 500ms ${SPRING}`,
      }}
      aria-hidden={appOpen}
    >
      <div
        ref={pagesRef}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden pt-[58px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {pages.map((items, i) => (
          <div key={i} className="h-full w-full shrink-0 snap-start overflow-y-auto px-[22px] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="mx-auto grid max-w-[400px] grid-cols-4 gap-x-[14px] gap-y-[12px]" style={{ gridAutoRows: 82 }}>
              {items}
            </div>
          </div>
        ))}
      </div>

      {/* Search pill with page dots (iOS 26+) */}
      <div className="flex shrink-0 justify-center pb-[12px] pt-[6px]">
        <button
          type="button"
          onClick={() => os.setOverlay("spotlight")}
          className="glass ios-press flex h-[32px] items-center gap-[6px] rounded-full px-[14px] text-[15px] font-medium text-white"
          aria-label="Search"
        >
          <IoSearch size={14} />
          Search
          <span className="ml-[4px] flex gap-[5px]" aria-hidden>
            {pages.map((_, i) => (
              <span key={i} className="h-[6px] w-[6px] rounded-full bg-white transition-opacity" style={{ opacity: i === page ? 1 : 0.4 }} />
            ))}
          </span>
        </button>
      </div>

      {/* Dock */}
      <div className="shrink-0 px-[10px] pb-[10px]">
        <div className="glass mx-auto flex h-[90px] max-w-[420px] items-center justify-around rounded-[36px] px-[10px]">
          {DOCK.map((id) => (
            <HomeIcon key={id} item={{ kind: "app", id }} onOpen={onOpen} showLabel={false} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Apps                                                                */
/* ------------------------------------------------------------------ */

function HomeIndicator({ onHome, color }: { onHome: () => void; color: string }) {
  const start = useRef<number | null>(null);
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Go to Home Screen"
      className="absolute inset-x-0 bottom-0 z-[55] flex h-[26px] touch-none items-end justify-center pb-[8px]"
      onPointerDown={(e) => {
        start.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={(e) => {
        const dy = start.current === null ? 0 : e.clientY - start.current;
        start.current = null;
        // a tap or an upward swipe goes home
        if (dy < 12) onHome();
      }}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onHome()}
    >
      <span className="h-[5px] w-[134px] rounded-full" style={{ background: color }} />
    </div>
  );
}

function AppLayer({ origins, goHome, leaving }: { origins: Partial<Record<AppId, { x: number; y: number }>>; goHome: () => void; leaving: AppId | null }) {
  const os = useOS();
  const { windows, focusedId, dark } = os;
  const shown = leaving ?? focusedId;

  return (
    <>
      {(Object.keys(windows) as AppId[]).map((id) => {
        const w = windows[id]!;
        const visible = id === shown && !w.closing;
        const o = origins[id] ?? { x: 0, y: 0 };
        const style: CSSProperties & Record<string, string> = {
          display: visible ? "flex" : "none",
          "--from-x": `${o.x}px`,
          "--from-y": `${o.y}px`,
          animation: id === leaving ? `ios-app-close 320ms cubic-bezier(0.4, 0, 0.6, 1) forwards` : `ios-app-open 460ms ${SPRING}`,
        };
        return (
          <ChromeContext.Provider key={id} value={{ phone: true, goHome, title: iosName(id) }}>
          <WindowContext.Provider value={{ id, active: visible, args: w.args, argsKey: w.argsKey }}>
            <div
              role="dialog"
              aria-label={APP_META[id].name}
              data-window={id}
              className="absolute inset-0 z-[40] flex-col overflow-hidden bg-[var(--toolbar-bg)]"
              style={style}
            >
              <div className="h-[50px] shrink-0" />
              <div className="relative flex min-h-0 flex-1 flex-col">{renderApp(id)}</div>
              <div className="h-[22px] shrink-0 bg-[var(--content-bg)]" />
              <HomeIndicator onHome={goHome} color={dark ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.85)"} />
            </div>
          </WindowContext.Provider>
          </ChromeContext.Provider>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Lock screen                                                         */
/* ------------------------------------------------------------------ */

function LockNotification({ icon, app, title, body, onClick }: { icon: ReactNode; app: string; title: string; body: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      // keep taps on a notification from unlocking the phone
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="glass ios-press flex w-full items-start gap-[10px] rounded-[22px] p-[12px] text-left text-white"
    >
      <span className="mt-[1px] shrink-0">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="flex-1 truncate text-[15px] font-semibold leading-[20px]">{title}</span>
          <span className="shrink-0 text-[13px] opacity-60">{app}</span>
        </span>
        <span className="block text-[15px] leading-[20px] opacity-90">{body}</span>
      </span>
    </button>
  );
}

function PhoneLock() {
  const os = useOS();
  const now = useNow(1000);
  const [drag, setDrag] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [torch, setTorch] = useState(false);
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  const after = useRef<(() => void) | null>(null);

  const unlock = useCallback(
    (then?: () => void) => {
      if (leaving) return;
      after.current = then ?? null;
      setLeaving(true);
      setTimeout(() => {
        os.unlock();
        if (after.current) setTimeout(after.current, 80);
      }, 380);
    },
    [leaving, os],
  );

  return (
    <div
      className="absolute inset-0 z-[70] touch-none overflow-hidden text-white"
      style={{
        transform: leaving ? "translateY(-100%)" : `translateY(${Math.min(0, drag)}px)`,
        transition: start.current === null ? `transform 380ms ${SPRING}` : "none",
      }}
      onPointerDown={(e) => {
        start.current = e.clientY;
        moved.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const dy = e.clientY - start.current;
        if (Math.abs(dy) > 6) moved.current = true;
        setDrag(dy);
      }}
      onPointerUp={(e) => {
        const dy = start.current === null ? 0 : e.clientY - start.current;
        start.current = null;
        setDrag(0);
        if (dy < -90 || !moved.current) unlock();
      }}
      onPointerCancel={() => {
        start.current = null;
        setDrag(0);
      }}
    >
      <div className="absolute inset-0">
        <Wallpaper />
      </div>
      <div className="absolute inset-0 bg-black/10" />
      {torch && <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 50% 0%, rgba(255,255,240,0.55), transparent 60%)" }} />}

      <div className="relative flex h-full flex-col items-center px-[14px]" style={{ textShadow: "0 1px 10px rgba(0,0,0,0.18)" }}>
        <IoLockClosed size={18} className="mt-[54px] opacity-90" aria-hidden />
        <div className="mt-[8px] text-[20px] font-semibold opacity-90">
          {now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
        </div>
        <div
          className="font-display font-bold leading-[0.95] tracking-[-3px]"
          style={{
            fontSize: "clamp(84px, 26vw, 112px)",
            background: "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.72))",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {timeString(now)}
        </div>

        <div className="mt-auto flex w-full max-w-[420px] flex-col gap-[8px]">
          <LockNotification
            icon={<AppIcon id="notes" size={42} />}
            app="now"
            title={`Hi, I'm ${PROFILE.firstName} 👋`}
            body="Swipe up to explore my portfolio."
          />
          <LockNotification
            icon={<AppIcon id="resume" size={42} />}
            app="Résumé"
            title="Just need the CV?"
            body="Tap here to download it as a PDF."
            onClick={downloadResume}
          />
        </div>

        <div className="mb-[14px] mt-[26px] flex w-full max-w-[420px] items-center justify-between px-[32px]">
          <button
            type="button"
            aria-label={torch ? "Turn torch off" : "Turn torch on"}
            aria-pressed={torch}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={() => setTorch((t) => !t)}
            className="glass ios-press flex h-[50px] w-[50px] items-center justify-center rounded-full"
            style={torch ? { background: "rgba(255,255,255,0.92)", color: "#000" } : undefined}
          >
            <IoFlashlight size={20} />
          </button>
          <span className="text-[13px] font-medium opacity-80">Swipe up to open</span>
          <button
            type="button"
            aria-label="Send me a message"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={() => unlock(() => os.openApp("contact"))}
            className="glass ios-press flex h-[50px] w-[50px] items-center justify-center rounded-full"
          >
            <IoMail size={20} />
          </button>
        </div>
        <span className="mb-[8px] h-[5px] w-[134px] rounded-full bg-white" aria-hidden />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Notification banners                                                */
/* ------------------------------------------------------------------ */

function Banners({ onOpen }: { onOpen: (id: AppId) => void }) {
  const os = useOS();
  const id = os.toasts[os.toasts.length - 1];
  const n = os.notifications.find((x) => x.id === id);
  if (!n || os.overlay) return null;
  return (
    <div className="absolute inset-x-[8px] top-[8px] z-[97] mx-auto max-w-[440px]" style={{ animation: `ios-banner-in 480ms ${SPRING}` }} key={n.id}>
      <div
        role="button"
        tabIndex={0}
        className="glass-strong ios-press flex items-start gap-[10px] rounded-[24px] p-[12px] text-left"
        onClick={() => {
          os.dismissToast(n.id);
          if (n.open) {
            os.openApp(n.open.app, n.open.args);
            onOpen(n.open.app);
          }
        }}
      >
        <span className="shrink-0">
          <AppIcon id={n.appId} size={44} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="flex-1 truncate text-[15px] font-semibold leading-[20px]">{n.title}</span>
            <span className="shrink-0 text-[13px] opacity-50">now</span>
          </span>
          <span className="line-clamp-3 block text-[15px] leading-[20px] opacity-90">{n.body}</span>
        </span>
        <button
          type="button"
          aria-label="Dismiss"
          className="-mr-[2px] -mt-[2px] shrink-0 opacity-40"
          onClick={(e) => {
            e.stopPropagation();
            os.dismissToast(n.id);
          }}
        >
          <IoCloseCircle size={20} />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Control Center                                                      */
/* ------------------------------------------------------------------ */

function RoundToggle({ on, color, label, onClick, children }: { on: boolean; color: string; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onClick}
      className="ios-press flex h-[52px] w-[52px] items-center justify-center rounded-full transition-colors"
      style={{ background: on ? color : "rgba(255,255,255,0.16)", color: "#fff" }}
    >
      {children}
    </button>
  );
}

function Tile({ className = "", children, style }: { className?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`glass rounded-[30px] ${className}`} style={style}>
      {children}
    </div>
  );
}

function TileButton({ on, label, onClick, children, onColor = "#ffffff" }: { on?: boolean; label: string; onClick: () => void; children: ReactNode; onColor?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onClick}
      className="glass ios-press flex aspect-square items-center justify-center rounded-full transition-colors"
      style={on ? { background: onColor, color: onColor === "#ffffff" ? "#000" : "#fff" } : { color: "#fff" }}
    >
      {children}
    </button>
  );
}

/** Vertical slider like the iOS brightness and volume controls. */
function TallSlider({ value, onChange, icon, label }: { value: number; onChange: (v: number) => void; icon: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (clientY: number) => {
    const r = ref.current!.getBoundingClientRect();
    onChange(Math.round(Math.min(100, Math.max(0, ((r.bottom - clientY) / r.height) * 100))));
  };
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="glass relative row-span-2 touch-none overflow-hidden rounded-[30px]"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(e.clientY);
      }}
      onPointerMove={(e) => e.buttons && set(e.clientY)}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp") onChange(Math.min(100, value + 10));
        if (e.key === "ArrowDown") onChange(Math.max(0, value - 10));
      }}
    >
      <div className="absolute inset-x-0 bottom-0 bg-white" style={{ height: `${value}%` }} />
      <div className="absolute inset-x-0 bottom-[14px] flex justify-center" style={{ color: value > 18 ? "#555" : "#fff" }}>
        {icon}
      </div>
    </div>
  );
}

function PhoneControlCenter() {
  const os = useOS();
  const { settings, updateSettings } = os;
  const [airplane, setAirplane] = useState(false);
  const [cellular, setCellular] = useState(true);
  const [wifi, setWifi] = useState(true);
  const [bt, setBt] = useState(true);
  const close = () => os.setOverlay(null);
  const wpIndex = WALLPAPERS.findIndex((w) => w.id === settings.wallpaper);

  return (
    <div
      className="absolute inset-0 z-[90] overflow-y-auto"
      style={{ background: "rgba(0,0,0,0.32)", backdropFilter: "blur(28px) saturate(160%)", WebkitBackdropFilter: "blur(28px) saturate(160%)", animation: "fade-in 220ms ease-out" }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="mx-auto grid max-w-[380px] grid-cols-4 gap-[14px] px-[24px] pb-10 pt-[70px]" style={{ gridAutoRows: 74, animation: `ios-sheet-in 360ms ${SPRING}` }} onClick={(e) => e.target === e.currentTarget && close()}>
        {/* Connectivity */}
        <Tile className="col-span-2 row-span-2 grid grid-cols-2 place-items-center p-[12px]">
          <RoundToggle on={airplane} color="#ff9500" label="Aeroplane Mode" onClick={() => setAirplane((v) => !v)}>
            <IoAirplane size={22} />
          </RoundToggle>
          <RoundToggle on={cellular && !airplane} color="#34c759" label="Mobile Data" onClick={() => setCellular((v) => !v)}>
            <IoCellular size={20} />
          </RoundToggle>
          <RoundToggle on={wifi} color="#0a84ff" label="Wi-Fi" onClick={() => setWifi((v) => !v)}>
            <IoWifi size={22} />
          </RoundToggle>
          <RoundToggle on={bt} color="#0a84ff" label="Bluetooth" onClick={() => setBt((v) => !v)}>
            <IoBluetooth size={22} />
          </RoundToggle>
        </Tile>

        <TileButton on={os.dark} label="Dark Mode" onClick={() => updateSettings({ appearance: os.dark ? "light" : "dark" })}>
          <IoMoon size={24} />
        </TileButton>
        <TileButton on={settings.nightShift} onColor="#ff9f0a" label="Night Shift" onClick={() => updateSettings({ nightShift: !settings.nightShift })}>
          <IoSunny size={24} />
        </TileButton>

        <button
          type="button"
          aria-pressed={settings.dnd}
          onClick={() => updateSettings({ dnd: !settings.dnd })}
          className="glass ios-press col-span-2 flex items-center gap-[10px] rounded-full px-[10px] text-left text-white"
        >
          <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full" style={{ background: settings.dnd ? "#5e5ce6" : "rgba(255,255,255,0.16)" }}>
            <IoMoon size={20} />
          </span>
          <span className="text-[15px] font-semibold leading-tight">
            Focus
            <span className="block text-[12px] font-normal opacity-70">{settings.dnd ? "Do Not Disturb" : "Off"}</span>
          </span>
        </button>

        <TallSlider value={settings.brightness} onChange={(v) => updateSettings({ brightness: Math.max(20, v) })} icon={<IoSunny size={24} />} label="Brightness" />
        <TallSlider value={settings.volume} onChange={(v) => updateSettings({ volume: v })} icon={<IoVolumeHigh size={24} />} label="Volume" />

        <TileButton
          label="Lock Screen"
          onClick={() => {
            close();
            os.setPhase("lock");
          }}
        >
          <IoLockClosed size={22} />
        </TileButton>
        <TileButton label="Download résumé" onClick={downloadResume}>
          <IoDocumentText size={22} />
        </TileButton>
        <TileButton label="Next wallpaper" onClick={() => updateSettings({ wallpaper: WALLPAPERS[(wpIndex + 1) % WALLPAPERS.length].id })}>
          <IoImage size={22} />
        </TileButton>
        <TileButton
          label="Settings"
          onClick={() => {
            close();
            os.openApp("settings");
          }}
        >
          <IoSettingsSharp size={22} />
        </TileButton>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Phone shell                                                         */
/* ------------------------------------------------------------------ */

export default function Phone() {
  const os = useOS();
  const { phase, focusedId, overlay, minimizeApp, windows } = os;
  const [origins, setOrigins] = useState<Partial<Record<AppId, { x: number; y: number }>>>({});
  const [leaving, setLeaving] = useState<AppId | null>(null);
  const [island] = useState(() => !window.matchMedia("(pointer: coarse)").matches);
  const pushed = useRef(false);

  const openFromIcon = useCallback(
    (id: AppId, el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      setOrigins((o) => ({ ...o, [id]: { x: r.left + r.width / 2 - window.innerWidth / 2, y: r.top + r.height / 2 - window.innerHeight / 2 } }));
      os.openApp(id);
    },
    [os],
  );

  const closeCurrent = useCallback(() => {
    const id = focusedId;
    if (!id || leaving) return;
    setLeaving(id);
    setTimeout(() => {
      minimizeApp(id);
      setLeaving(null);
    }, 300);
  }, [focusedId, leaving, minimizeApp]);

  // The browser's back button (or Android back gesture) closes the open app.
  useEffect(() => {
    if (focusedId && !pushed.current) {
      history.pushState({ iosApp: true }, "");
      pushed.current = true;
    }
  }, [focusedId]);

  useEffect(() => {
    const onPop = () => {
      if (!pushed.current) return;
      pushed.current = false;
      closeCurrent();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [closeCurrent]);

  const goHome = useCallback(() => {
    if (pushed.current) history.back();
    else closeCurrent();
  }, [closeCurrent]);

  const appShown = !!(leaving ?? focusedId) && !!windows[(leaving ?? focusedId)!];
  const onHomeLike = phase !== "desktop" || !appShown || overlay === "controlCenter";
  const tone: "light" | "dark" = onHomeLike || os.dark ? "light" : "dark";
  const showShell = phase === "desktop" || phase === "lock";

  return (
    <div className="ios fixed inset-0 select-none overflow-hidden bg-black">
      <Wallpaper />

      {phase === "desktop" && (
        <>
          <HomeScreen onOpen={openFromIcon} appOpen={appShown && !leaving} />
          <AppLayer origins={origins} goHome={goHome} leaving={leaving} />
          <Banners onOpen={(id) => setOrigins((o) => ({ ...o, [id]: { x: 0, y: -window.innerHeight / 2 + 50 } }))} />
          {overlay === "controlCenter" && <PhoneControlCenter />}
          {overlay === "spotlight" && <Spotlight />}
        </>
      )}

      {phase === "lock" && <PhoneLock />}
      {showShell && <StatusBar tone={tone} island={island} />}

      {phase === "boot" && <BootScreen />}
      {phase === "sleep" && <SleepScreen />}
      {phase === "off" && <OffScreen />}
      <DisplayFilters />
    </div>
  );
}

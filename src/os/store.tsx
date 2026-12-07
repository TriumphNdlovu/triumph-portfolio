"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { APP_META, type AppId } from "./appMeta";
import { playSound, type SoundName } from "./sound";
import { DEFAULT_WALLPAPER } from "./wallpapers";

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export type Appearance = "light" | "dark" | "auto";

/** macOS accent colours as "r g b" (light, dark) */
export const ACCENTS = {
  multicolor: { name: "Multicolour", light: "0 122 255", dark: "10 132 255", swatch: "conic-gradient(#e0383e, #f7821b, #ffc600, #62ba46, #007aff, #953d96, #f74f9e, #e0383e)" },
  blue: { name: "Blue", light: "0 122 255", dark: "10 132 255", swatch: "#007aff" },
  purple: { name: "Purple", light: "149 61 150", dark: "165 80 167", swatch: "#953d96" },
  pink: { name: "Pink", light: "247 79 158", dark: "247 79 158", swatch: "#f74f9e" },
  red: { name: "Red", light: "224 56 62", dark: "255 82 87", swatch: "#e0383e" },
  orange: { name: "Orange", light: "247 130 27", dark: "247 130 27", swatch: "#f7821b" },
  yellow: { name: "Yellow", light: "255 198 0", dark: "255 198 0", swatch: "#ffc600" },
  green: { name: "Green", light: "98 186 70", dark: "98 186 70", swatch: "#62ba46" },
  graphite: { name: "Graphite", light: "152 152 152", dark: "140 140 140", swatch: "#989898" },
} as const;

export type AccentId = keyof typeof ACCENTS;

export interface Settings {
  appearance: Appearance;
  accent: AccentId;
  wallpaper: string;
  dockSize: number;
  magnification: boolean;
  magnifySize: number;
  autohideDock: boolean;
  showIndicators: boolean;
  showDesktopIcons: boolean;
  showWidgets: boolean;
  brightness: number;
  nightShift: boolean;
  volume: number;
  dnd: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  appearance: "dark",
  accent: "multicolor",
  wallpaper: DEFAULT_WALLPAPER,
  dockSize: 50,
  magnification: true,
  magnifySize: 80,
  autohideDock: false,
  showIndicators: true,
  showDesktopIcons: true,
  showWidgets: true,
  brightness: 100,
  nightShift: false,
  volume: 60,
  dnd: false,
};

// v2: default appearance changed to dark (old saved settings had "auto" baked in)
const SETTINGS_KEY = "tn-mac-settings-v2";
const SESSION_KEY = "tn-mac-session";
/** Set after the first login so returning visitors skip the boot animation. */
const VISITED_KEY = "tn-mac-visited";

/* ------------------------------------------------------------------ */
/* Window manager                                                      */
/* ------------------------------------------------------------------ */

export const MENUBAR_H = 24;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type AppArgs = Record<string, string | number | boolean | undefined>;

export interface WinState extends Rect {
  id: AppId;
  minimized: boolean;
  maximized: boolean;
  restore?: Rect;
  closing: boolean;
  args?: AppArgs;
  /** increments every time the app is (re)launched with arguments */
  argsKey: number;
  /** screen point the window shrinks toward when minimised */
  dockTarget?: { x: number; y: number };
}

interface WMState {
  windows: Partial<Record<AppId, WinState>>;
  order: AppId[]; // back -> front
}

type WMAction =
  | { type: "open"; win: WinState }
  | { type: "activate"; id: AppId; args?: AppArgs }
  | { type: "focus"; id: AppId }
  | { type: "close"; id: AppId }
  | { type: "remove"; id: AppId }
  | { type: "minimize"; id: AppId; target?: { x: number; y: number } }
  | { type: "maximize"; id: AppId; area: Rect }
  | { type: "unmaximize"; id: AppId }
  | { type: "refit"; area: Rect; mobile: boolean }
  | { type: "rect"; id: AppId; rect: Rect }
  | { type: "closeAll" };

function toFront(order: AppId[], id: AppId) {
  return [...order.filter((o) => o !== id), id];
}

function wmReducer(state: WMState, action: WMAction): WMState {
  const patch = (id: AppId, p: Partial<WinState>): WMState => {
    const w = state.windows[id];
    if (!w) return state;
    return { ...state, windows: { ...state.windows, [id]: { ...w, ...p } } };
  };

  switch (action.type) {
    case "open":
      return {
        windows: { ...state.windows, [action.win.id]: action.win },
        order: toFront(state.order, action.win.id),
      };
    case "activate": {
      const w = state.windows[action.id];
      if (!w) return state;
      const next: WinState = { ...w, minimized: false, closing: false };
      if (action.args) {
        next.args = action.args;
        next.argsKey = w.argsKey + 1;
      }
      return { windows: { ...state.windows, [action.id]: next }, order: toFront(state.order, action.id) };
    }
    case "focus":
      if (state.order[state.order.length - 1] === action.id) return state;
      return { ...state, order: toFront(state.order, action.id) };
    case "close":
      return patch(action.id, { closing: true });
    case "remove": {
      const windows = { ...state.windows };
      delete windows[action.id];
      return { windows, order: state.order.filter((o) => o !== action.id) };
    }
    case "minimize": {
      const s = patch(action.id, { minimized: true, dockTarget: action.target });
      // move to back so focus passes to the next window
      return { ...s, order: [action.id, ...s.order.filter((o) => o !== action.id)] };
    }
    case "maximize": {
      const w = state.windows[action.id];
      if (!w) return state;
      return patch(action.id, {
        maximized: true,
        restore: { x: w.x, y: w.y, w: w.w, h: w.h },
        ...action.area,
      });
    }
    case "unmaximize": {
      const w = state.windows[action.id];
      if (!w || !w.restore) return patch(action.id, { maximized: false });
      return patch(action.id, { maximized: false, ...w.restore, restore: undefined });
    }
    case "refit": {
      const windows = { ...state.windows };
      for (const id of Object.keys(windows) as AppId[]) {
        const w = windows[id]!;
        if (w.maximized || action.mobile) {
          windows[id] = { ...w, ...action.area, maximized: true, restore: w.restore ?? { x: w.x, y: w.y, w: w.w, h: w.h } };
        } else {
          // keep the title bar reachable
          const x = Math.min(Math.max(w.x, -w.w + 120), action.area.w - 120);
          const y = Math.min(Math.max(w.y, MENUBAR_H), action.area.y + action.area.h - 40);
          windows[id] = { ...w, x, y };
        }
      }
      return { ...state, windows };
    }
    case "rect":
      return patch(action.id, { ...action.rect, maximized: false });
    case "closeAll": {
      const windows = { ...state.windows };
      for (const id of Object.keys(windows) as AppId[]) windows[id] = { ...windows[id]!, closing: true };
      return { ...state, windows };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Notifications, blog posts, misc                                     */
/* ------------------------------------------------------------------ */

export interface OSNotification {
  id: number;
  appId: AppId;
  title: string;
  body: string;
  time: number;
  open?: { app: AppId; args?: AppArgs };
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  author: string;
  description?: string;
  readmeContent: string;
}

export type Phase = "boot" | "lock" | "desktop" | "sleep" | "off";
export type Overlay = null | "spotlight" | "launchpad" | "controlCenter" | "notificationCenter";

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

interface OSContextValue {
  // environment
  viewport: { w: number; h: number };
  isMobile: boolean;
  dark: boolean;
  workArea: Rect;

  // lifecycle
  phase: Phase;
  setPhase: (p: Phase) => void;
  unlock: () => void;
  restart: () => void;

  // settings
  settings: Settings;
  updateSettings: (p: Partial<Settings>) => void;
  resetSettings: () => void;

  // windows
  windows: Partial<Record<AppId, WinState>>;
  order: AppId[];
  focusedId: AppId | null;
  launching: AppId[];
  openApp: (id: AppId, args?: AppArgs) => void;
  closeApp: (id: AppId) => void;
  removeWindow: (id: AppId) => void;
  focusApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  setWindowRect: (id: AppId, rect: Rect) => void;
  closeAll: () => void;

  // overlays
  overlay: Overlay;
  setOverlay: (o: Overlay) => void;
  toggleOverlay: (o: Exclude<Overlay, null>) => void;

  // notifications
  notifications: OSNotification[];
  toasts: number[];
  notify: (n: Omit<OSNotification, "id" | "time">) => void;
  dismissToast: (id: number) => void;
  clearNotifications: () => void;

  // misc
  sound: (name: SoundName) => void;
  posts: BlogPost[];
  trashEmpty: boolean;
  setTrashEmpty: (v: boolean) => void;
}

const OSContext = createContext<OSContextValue | null>(null);

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error("useOS must be used inside <OSProvider>");
  return ctx;
}

function readSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    /* ignore corrupted storage */
  }
  return DEFAULT_SETTINGS;
}

function readViewport() {
  return { w: window.innerWidth, h: window.innerHeight };
}

/** Deep link: /?open=projects (or ?app=) skips boot + lock and opens an app. */
function readDeepLink(): AppId | null {
  const params = new URLSearchParams(window.location.search);
  const v = (params.get("open") ?? params.get("app"))?.toLowerCase();
  if (!v) return null;
  const alias: Record<string, AppId> = { info: "notes", welcome: "notes", mail: "contact", cv: "resume", triumph: "about", game: "game" };
  const id = (alias[v] ?? v) as AppId;
  return id in APP_META ? id : null;
}

export function OSProvider({ children }: { children: ReactNode }) {
  const [viewport, setViewport] = useState(readViewport);
  const [settings, setSettings] = useState<Settings>(readSettings);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const deepLink = useRef(readDeepLink());
  const [phase, setPhase] = useState<Phase>(() => {
    if (deepLink.current || sessionStorage.getItem(SESSION_KEY)) return "desktop";
    try {
      if (localStorage.getItem(VISITED_KEY)) return "lock";
    } catch {
      /* storage disabled */
    }
    return "boot";
  });
  const [wm, dispatch] = useReducer(wmReducer, { windows: {}, order: [] });
  const [launching, setLaunching] = useState<AppId[]>([]);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [notifications, setNotifications] = useState<OSNotification[]>([]);
  const [toasts, setToasts] = useState<number[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [trashEmpty, setTrashEmpty] = useState(false);
  const noteId = useRef(1);

  // Phones get the iOS home screen: narrow screens, and touch screens in landscape.
  const [coarse] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const isMobile = viewport.w < 768 || (coarse && Math.min(viewport.w, viewport.h) < 600);
  const dark = settings.appearance === "dark" || (settings.appearance === "auto" && systemDark);

  const workArea = useMemo<Rect>(() => {
    const dockReserve = settings.autohideDock ? 8 : settings.dockSize + (isMobile ? 18 : 22);
    return { x: 0, y: MENUBAR_H, w: viewport.w, h: viewport.h - MENUBAR_H - dockReserve };
  }, [viewport, settings.autohideDock, settings.dockSize, isMobile]);

  /* ---- environment listeners ---- */
  useEffect(() => {
    const onResize = () => setViewport(readViewport());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onScheme);
    return () => {
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onScheme);
    };
  }, []);

  useEffect(() => {
    dispatch({ type: "refit", area: workArea, mobile: isMobile });
  }, [workArea, isMobile]);

  /* ---- apply appearance ---- */
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = dark ? "dark" : "light";
    const accent = ACCENTS[settings.accent] ?? ACCENTS.blue;
    root.style.setProperty("--accent", dark ? accent.dark : accent.light);
  }, [dark, settings.accent]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* storage full / disabled */
    }
  }, [settings]);

  /* ---- blog posts ---- */
  useEffect(() => {
    fetch("/api/blogs")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: BlogPost[]) => setPosts(Array.isArray(data) ? data : []))
      .catch(() => setPosts([]));
  }, []);

  const updateSettings = useCallback((p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p })), []);
  const resetSettings = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  const volumeRef = useRef(settings.volume);
  volumeRef.current = settings.volume;
  const sound = useCallback((name: SoundName) => playSound(name, volumeRef.current), []);

  /* ---- windows ---- */
  const wmRef = useRef(wm);
  wmRef.current = wm;
  const areaRef = useRef(workArea);
  areaRef.current = workArea;
  const mobileRef = useRef(isMobile);
  mobileRef.current = isMobile;

  const openApp = useCallback((id: AppId, args?: AppArgs) => {
    const existing = wmRef.current.windows[id];
    if (existing && !existing.closing) {
      dispatch({ type: "activate", id, args });
      return;
    }
    const meta = APP_META[id];
    const area = areaRef.current;
    let win: WinState;
    if (mobileRef.current) {
      win = { id, ...area, minimized: false, maximized: true, closing: false, args, argsKey: 0 };
    } else {
      const w = Math.min(meta.size.w, area.w - 40);
      const h = Math.min(meta.size.h, area.h - 24);
      const n = Object.values(wmRef.current.windows).filter((x) => x && !x.minimized && !x.closing).length;
      const step = (n % 5) * 26 - 26;
      const x = Math.round(Math.max(12, Math.min((area.w - w) / 2 + step, area.w - w - 12)));
      const y = Math.round(Math.max(area.y + 10, Math.min(area.y + (area.h - h) / 2 - 20 + step, area.y + area.h - h)));
      win = { id, x, y, w, h, minimized: false, maximized: false, closing: false, args, argsKey: 0 };
    }
    dispatch({ type: "open", win });
    setLaunching((l) => [...l, id]);
    setTimeout(() => setLaunching((l) => l.filter((x) => x !== id)), 1100);
  }, []);

  const removeWindow = useCallback((id: AppId) => dispatch({ type: "remove", id }), []);
  const closeApp = useCallback((id: AppId) => {
    dispatch({ type: "close", id });
    setTimeout(() => dispatch({ type: "remove", id }), 170);
  }, []);
  const focusApp = useCallback((id: AppId) => dispatch({ type: "focus", id }), []);

  const minimizeApp = useCallback((id: AppId) => {
    if (APP_META[id].minimizable === false) return;
    const el = document.querySelector(`[data-dock-icon="${id}"]`) ?? document.querySelector("[data-dock-root]");
    const r = el?.getBoundingClientRect();
    const target = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight };
    dispatch({ type: "minimize", id, target });
  }, []);

  const toggleMaximize = useCallback((id: AppId) => {
    const w = wmRef.current.windows[id];
    if (!w || APP_META[id].resizable === false || mobileRef.current) return;
    dispatch(w.maximized ? { type: "unmaximize", id } : { type: "maximize", id, area: areaRef.current });
  }, []);

  const setWindowRect = useCallback((id: AppId, rect: Rect) => dispatch({ type: "rect", id, rect }), []);

  const closeAll = useCallback(() => {
    dispatch({ type: "closeAll" });
    setTimeout(() => {
      for (const id of Object.keys(wmRef.current.windows) as AppId[]) dispatch({ type: "remove", id });
    }, 170);
  }, []);

  const focusedId = useMemo(() => {
    for (let i = wm.order.length - 1; i >= 0; i--) {
      const w = wm.windows[wm.order[i]];
      if (w && !w.minimized && !w.closing) return w.id;
    }
    return null;
  }, [wm]);

  /* ---- overlays ---- */
  const toggleOverlay = useCallback(
    (o: Exclude<Overlay, null>) => setOverlay((cur) => (cur === o ? null : o)),
    [],
  );

  /* ---- notifications ---- */
  const dndRef = useRef(settings.dnd);
  dndRef.current = settings.dnd;

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x !== id)), []);

  const notify = useCallback(
    (n: Omit<OSNotification, "id" | "time">) => {
      const id = noteId.current++;
      setNotifications((list) => [{ ...n, id, time: Date.now() }, ...list].slice(0, 20));
      if (dndRef.current) return;
      setToasts((t) => [...t, id]);
      playSound("notify", volumeRef.current);
      setTimeout(() => dismissToast(id), 6500);
    },
    [dismissToast],
  );

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setToasts([]);
  }, []);

  /* ---- lifecycle ---- */
  const welcomed = useRef(false);
  const unlock = useCallback(() => {
    sessionStorage.setItem(SESSION_KEY, "1");
    try {
      localStorage.setItem(VISITED_KEY, "1");
    } catch {
      /* storage disabled */
    }
    setPhase("desktop");
    playSound("login", volumeRef.current);
  }, []);

  const restart = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setOverlay(null);
    closeAll();
    welcomed.current = false;
    setPhase("boot");
  }, [closeAll]);

  // First arrival on the desktop: open deep-linked app (or About Me) and say hello.
  // Phones land on the home screen instead, like a real iPhone.
  useEffect(() => {
    if (phase !== "desktop" || welcomed.current) return;
    welcomed.current = true;
    const first = deepLink.current;
    deepLink.current = null;
    // No cleanup on purpose: the ref guard makes this run once, even under
    // StrictMode's double effect invocation.
    const phone = mobileRef.current;
    if (first || !phone) setTimeout(() => openApp(first ?? "about"), first ? 0 : 350);
    setTimeout(
      () =>
        notify(
          phone
            ? {
                appId: "notes",
                title: "Welcome to Triumph's iPhone",
                body: "Tap an app to open it. Swipe up from the bottom, or tap the bar, to go home.",
                open: { app: "notes" },
              }
            : {
                appId: "notes",
                title: "Welcome to Triumph's Mac",
                body: "Click the Dock to open apps, or press ⌘K to search. Click here for a quick tour.",
                open: { app: "notes" },
              },
        ),
      1600,
    );
  }, [phase, openApp, notify]);

  const value: OSContextValue = {
    viewport,
    isMobile,
    dark,
    workArea,
    phase,
    setPhase,
    unlock,
    restart,
    settings,
    updateSettings,
    resetSettings,
    windows: wm.windows,
    order: wm.order,
    focusedId,
    launching,
    openApp,
    closeApp,
    removeWindow,
    focusApp,
    minimizeApp,
    toggleMaximize,
    setWindowRect,
    closeAll,
    overlay,
    setOverlay,
    toggleOverlay,
    notifications,
    toasts,
    notify,
    dismissToast,
    clearNotifications,
    sound,
    posts,
    trashEmpty,
    setTrashEmpty,
  };

  return <OSContext.Provider value={value}>{children}</OSContext.Provider>;
}

/* ------------------------------------------------------------------ */
/* Per-window context for apps                                         */
/* ------------------------------------------------------------------ */

interface WindowContextValue {
  id: AppId;
  active: boolean;
  args?: AppArgs;
  argsKey: number;
}

export const WindowContext = createContext<WindowContextValue | null>(null);

export function useWindow() {
  const ctx = useContext(WindowContext);
  if (!ctx) throw new Error("useWindow must be used inside a window");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function openExternal(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

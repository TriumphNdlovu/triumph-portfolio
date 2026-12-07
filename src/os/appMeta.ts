export type AppId =
  | "about"
  | "projects"
  | "skills"
  | "resume"
  | "blog"
  | "contact"
  | "terminal"
  | "notes"
  | "settings"
  | "game"
  | "trash"
  | "aboutmac";

export interface AppMeta {
  id: AppId;
  name: string;
  /** Short description used in Spotlight / Launchpad */
  blurb: string;
  size: { w: number; h: number };
  minSize: { w: number; h: number };
  resizable?: boolean;
  minimizable?: boolean;
  /** Shown in the Dock (permanently pinned) */
  pinned?: boolean;
  /** Window chrome height: 28px title bar or 52px unified toolbar. Positions the traffic lights. */
  chrome: "titlebar" | "toolbar";
  /** Extra keywords for Spotlight */
  keywords?: string[];
}

export const APP_META: Record<AppId, AppMeta> = {
  about: {
    id: "about",
    name: "About Me",
    blurb: "Who I am and what I do",
    size: { w: 780, h: 560 },
    minSize: { w: 420, h: 380 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["triumph", "profile", "bio", "me", "contact card"],
  },
  projects: {
    id: "projects",
    name: "Projects",
    blurb: "Things I've built",
    size: { w: 960, h: 600 },
    minSize: { w: 560, h: 380 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["finder", "work", "portfolio", "github"],
  },
  skills: {
    id: "skills",
    name: "Skills",
    blurb: "Languages, frameworks and tools",
    size: { w: 740, h: 540 },
    minSize: { w: 520, h: 360 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["tech", "stack", "languages"],
  },
  resume: {
    id: "resume",
    name: "Resume",
    blurb: "Experience, education and certificates",
    size: { w: 860, h: 680 },
    minSize: { w: 520, h: 420 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["cv", "preview", "pdf", "experience", "education"],
  },
  blog: {
    id: "blog",
    name: "Blog",
    blurb: "Posts and writing",
    size: { w: 1000, h: 660 },
    minSize: { w: 520, h: 400 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["browser", "safari", "posts", "commit log", "writing"],
  },
  contact: {
    id: "contact",
    name: "Contact",
    blurb: "Send me a message",
    size: { w: 660, h: 560 },
    minSize: { w: 460, h: 420 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["mail", "email", "message", "hire", "whatsapp", "phone"],
  },
  terminal: {
    id: "terminal",
    name: "Terminal",
    blurb: "zsh for the curious",
    size: { w: 700, h: 440 },
    minSize: { w: 380, h: 220 },
    pinned: true,
    chrome: "titlebar",
    keywords: ["shell", "zsh", "command", "cli"],
  },
  notes: {
    id: "notes",
    name: "Welcome",
    blurb: "Read me first — how this Mac works",
    size: { w: 780, h: 520 },
    minSize: { w: 480, h: 340 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["notes", "help", "guide", "readme", "info", "shortcuts"],
  },
  game: {
    id: "game",
    name: "Whack-a-Frog",
    blurb: "Catch as many frogs as you can",
    size: { w: 440, h: 580 },
    minSize: { w: 360, h: 500 },
    pinned: true,
    chrome: "titlebar",
    keywords: ["game", "play", "frog", "fun"],
  },
  settings: {
    id: "settings",
    name: "System Settings",
    blurb: "Appearance, wallpaper, Dock and more",
    size: { w: 760, h: 580 },
    minSize: { w: 620, h: 420 },
    pinned: true,
    chrome: "toolbar",
    keywords: ["preferences", "theme", "dark mode", "wallpaper", "dock", "accent"],
  },
  trash: {
    id: "trash",
    name: "Trash",
    blurb: "Things I've thrown away",
    size: { w: 640, h: 400 },
    minSize: { w: 400, h: 260 },
    chrome: "toolbar",
    keywords: ["bin", "old", "retro"],
  },
  aboutmac: {
    id: "aboutmac",
    name: "About This Mac",
    blurb: "Specs of the person behind this Mac",
    size: { w: 280, h: 420 },
    minSize: { w: 280, h: 420 },
    resizable: false,
    minimizable: false,
    chrome: "titlebar",
    keywords: ["about this mac", "specs", "version"],
  },
};

/** Apps pinned to the Dock, in order */
export const DOCK_APPS: AppId[] = [
  "about",
  "projects",
  "skills",
  "resume",
  "blog",
  "contact",
  "terminal",
  "notes",
  "game",
  "settings",
];

/** Apps shown in Launchpad / Spotlight */
export const LAUNCHABLE: AppId[] = [...DOCK_APPS, "trash"];

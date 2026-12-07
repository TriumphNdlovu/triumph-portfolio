export interface Wallpaper {
  id: string;
  name: string;
  /** Dynamic wallpapers have a light and a dark variant that follow the appearance. */
  light: string;
  dark?: string;
  kind: "dynamic" | "picture" | "color";
  /** Brightness behind the menu bar, for static wallpapers (dynamic ones follow the appearance). */
  tone?: "light" | "dark";
}

export const WALLPAPERS: Wallpaper[] = [
  { id: "hills", name: "Rolling Hills", light: "/wallpapers/hills-light.svg", dark: "/wallpapers/hills-dark.svg", kind: "dynamic" },
  { id: "aurora", name: "Aurora", light: "/wallpapers/aurora-light.svg", dark: "/wallpapers/aurora-dark.svg", kind: "dynamic" },
  { id: "dunes", name: "Dunes", light: "/wallpapers/dunes-light.svg", dark: "/wallpapers/dunes-dark.svg", kind: "dynamic" },
  { id: "bloom", name: "Bloom", light: "/wallpapers/bloom-light.svg", dark: "/wallpapers/bloom-dark.svg", kind: "dynamic" },
  { id: "beach", name: "Pebbles", light: "/beach.jpg", kind: "picture", tone: "dark" },
  { id: "space", name: "Astronaut", light: "/space.jpg", kind: "picture", tone: "dark" },
  { id: "c-blue", name: "Blue", light: "linear-gradient(180deg,#1f6fd6,#0a3f99)", kind: "color", tone: "dark" },
  { id: "c-teal", name: "Teal", light: "linear-gradient(180deg,#3a9a9e,#17595f)", kind: "color", tone: "dark" },
  { id: "c-purple", name: "Purple", light: "linear-gradient(180deg,#7a4bc4,#3d2275)", kind: "color", tone: "dark" },
  { id: "c-stone", name: "Stone", light: "linear-gradient(180deg,#b7b2a8,#8a857c)", kind: "color", tone: "light" },
  { id: "c-graphite", name: "Space Gray", light: "linear-gradient(180deg,#4a4a4f,#222225)", kind: "color", tone: "dark" },
];

export const DEFAULT_WALLPAPER = "hills";

export function wallpaperCss(id: string, dark: boolean): string {
  const wp = WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0];
  const src = dark && wp.dark ? wp.dark : wp.light;
  return wp.kind === "color" ? src : `url("${src}")`;
}

/** Whether the top of the wallpaper is dark (menu bar text should be white). */
export function wallpaperIsDark(id: string, dark: boolean): boolean {
  const wp = WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0];
  return wp.tone ? wp.tone === "dark" : dark;
}

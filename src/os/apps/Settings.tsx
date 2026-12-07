"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IoCheckmark, IoChevronBack, IoChevronForward, IoColorPalette, IoDesktop, IoImage, IoInformationCircle, IoMoon, IoNotifications, IoSunny, IoVolumeHigh } from "react-icons/io5";
import { MdOutlineDock } from "react-icons/md";
import { PROFILE } from "../data";
import { ACCENTS, type AccentId, type Appearance, openExternal, useOS, useWindow } from "../store";
import { WALLPAPERS, wallpaperCss } from "../wallpapers";
import { Group, IconBadge, Row, SearchField, Sidebar, Slider, Switch, ToolbarTitle, useChrome } from "../ui";

type PaneId = "general" | "appearance" | "dock" | "displays" | "wallpaper" | "sound" | "focus";

const PANES: { id: PaneId; label: string; icon: ReactNode; color: string; keywords: string }[] = [
  { id: "general", label: "General", icon: <IoInformationCircle />, color: "#8e8e93", keywords: "about version reset restart" },
  { id: "appearance", label: "Appearance", icon: <IoColorPalette />, color: "#1c1c1e", keywords: "dark light auto accent colour color theme" },
  { id: "dock", label: "Desktop & Dock", icon: <MdOutlineDock />, color: "#1c1c1e", keywords: "dock size magnification hide indicators desktop icons" },
  { id: "displays", label: "Displays", icon: <IoDesktop />, color: "#007aff", keywords: "brightness night shift screen" },
  { id: "wallpaper", label: "Wallpaper", icon: <IoImage />, color: "#32ade6", keywords: "background picture desktop" },
  { id: "sound", label: "Sound", icon: <IoVolumeHigh />, color: "#ff2d55", keywords: "volume alert" },
  { id: "focus", label: "Notifications & Focus", icon: <IoNotifications />, color: "#5856d6", keywords: "do not disturb dnd alerts" },
];

/** Mini window drawing for the appearance picker. */
function AppearanceThumb({ mode }: { mode: Appearance }) {
  const half = (dark: boolean) => (
    <div className="relative h-full w-full" style={{ background: dark ? "#3b3b3d" : "#e9e9ea" }}>
      <div className="absolute left-[10%] top-[16%] h-[62%] w-[80%] overflow-hidden rounded-[4px]" style={{ background: dark ? "#1e1e1e" : "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }}>
        <div className="flex gap-[2px] p-[3px]">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} className="h-[4px] w-[4px] rounded-full" style={{ background: c }} />
          ))}
        </div>
        <div className="mx-[4px] mt-[2px] h-[4px] w-1/2 rounded-full bg-accent" />
        <div className="mx-[4px] mt-[3px] h-[3px] w-3/4 rounded-full" style={{ background: dark ? "#555" : "#ddd" }} />
      </div>
    </div>
  );
  return (
    <div className="flex h-[52px] w-[78px] overflow-hidden rounded-[6px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.25)]">
      {mode === "auto" ? (
        <>
          <div className="w-1/2 overflow-hidden">{half(false)}</div>
          <div className="w-1/2 overflow-hidden [&>div]:-ml-[100%] [&>div]:w-[200%]">{half(true)}</div>
        </>
      ) : (
        half(mode === "dark")
      )}
    </div>
  );
}

export default function Settings() {
  const os = useOS();
  const { settings, updateSettings } = os;
  const { args, argsKey } = useWindow();
  const [pane, setPane] = useState<PaneId>(((args?.pane as PaneId) ?? "appearance") as PaneId);
  const [hist, setHist] = useState<PaneId[]>([]);
  const [q, setQ] = useState("");
  // Phone: iOS-style list of panes, then the pane full screen.
  const { phone } = useChrome();
  const [list, setList] = useState(!args?.pane);

  useEffect(() => {
    if (typeof args?.pane === "string" && PANES.some((p) => p.id === args.pane)) {
      setPane(args.pane as PaneId);
      setList(false);
    }
  }, [argsKey, args]);

  const go = (p: PaneId) => {
    setList(false);
    if (p === pane) return;
    setHist((h) => [...h, pane]);
    setPane(p);
  };

  const query = q.trim().toLowerCase();
  const panes = PANES.filter((p) => !query || (p.label + " " + p.keywords).toLowerCase().includes(query));
  const current = PANES.find((p) => p.id === pane)!;
  const wpGroups: { title: string; kind: "dynamic" | "picture" | "color" }[] = [
    { title: "Dynamic Wallpapers", kind: "dynamic" },
    { title: "Pictures", kind: "picture" },
    { title: "Colours", kind: "color" },
  ];

  return (
    <div className="flex h-full">
      {(!phone || list) && (
      <Sidebar width={phone ? "100%" : 215}>
        <SearchField value={q} onChange={setQ} className="mb-3" />
        <button type="button" onClick={() => os.openApp("about")} className="mb-3 flex items-center gap-[10px] rounded-[8px] px-2 py-[6px] text-left hover:bg-fill">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PROFILE.avatar} alt="" className="h-[36px] w-[36px] rounded-full object-cover" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-mac-body font-semibold text-label">{PROFILE.name}</span>
            <span className="block truncate text-mac-sub text-label-2">Guest Account</span>
          </span>
        </button>
        {panes.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => go(p.id)}
            data-selected={pane === p.id && !phone ? "true" : "false"}
            className="side-item accent-select mb-[2px] w-full text-left"
          >
            <IconBadge color={p.color}>{p.icon}</IconBadge>
            <span className="truncate">{p.label}</span>
          </button>
        ))}
        {panes.length === 0 && <div className="px-2 py-4 text-center text-mac-callout text-label-3">No Results</div>}
      </Sidebar>
      )}

      {(!phone || !list) && (
      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <div data-drag className="flex h-[52px] shrink-0 items-center gap-1 px-3">
          {phone ? (
            <button type="button" aria-label="Back" onClick={() => setList(true)} className="glass-strong ios-press mr-1 flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full">
              <IoChevronBack size={20} className="-ml-[2px]" />
            </button>
          ) : (
          <>
          <button
            type="button"
            className="tb-btn !min-w-[26px]"
            aria-label="Back"
            disabled={!hist.length}
            onClick={() => {
              setPane(hist[hist.length - 1]);
              setHist((h) => h.slice(0, -1));
            }}
          >
            <IoChevronBack />
          </button>
          <span className="tb-btn !min-w-[26px] opacity-35" aria-hidden>
            <IoChevronForward />
          </span>
          </>
          )}
          <ToolbarTitle title={current.label} />
        </div>

        <div className="mac-scroll flex-1 px-5 pb-6 pt-1">
          {pane === "general" && (
            <>
              <div className="mb-5 flex flex-col items-center py-3 text-center">
                <IconBadge color="#8e8e93" size={56}>
                  <IoInformationCircle />
                </IconBadge>
                <div className="mt-2 text-mac-title2 font-bold text-label">About</div>
                <div className="text-mac-callout text-label-2">Information about this portfolio</div>
              </div>
              <Group>
                <Row label="Name">
                  <span className="text-label-2">Triumph&apos;s Mac</span>
                </Row>
                <Row label="Portfolio version">
                  <span className="text-label-2">2.0</span>
                </Row>
                <Row label="Built with">
                  <span className="text-label-2">Next.js · React · Tailwind CSS</span>
                </Row>
                <Row label="Source code">
                  <button type="button" className="btn" onClick={() => openExternal(PROFILE.links.source)}>
                    View on GitHub
                  </button>
                </Row>
              </Group>
              <Group footer="Restores appearance, wallpaper, Dock and display settings to their defaults.">
                <Row label="Reset all settings">
                  <button type="button" className="btn" onClick={os.resetSettings}>
                    Reset…
                  </button>
                </Row>
                <Row label="Restart this Mac">
                  <button type="button" className="btn" onClick={os.restart}>
                    Restart…
                  </button>
                </Row>
              </Group>
            </>
          )}

          {pane === "appearance" && (
            <>
              <Group>
                <Row label="Appearance">
                  <div className="flex gap-4">
                    {(["light", "dark", "auto"] as Appearance[]).map((m) => (
                      <button key={m} type="button" onClick={() => updateSettings({ appearance: m })} className="flex flex-col items-center gap-[6px]">
                        <span className="rounded-[8px] p-[2px]" style={{ boxShadow: settings.appearance === m ? "0 0 0 3px rgb(var(--accent))" : undefined }}>
                          <AppearanceThumb mode={m} />
                        </span>
                        <span className={`text-mac-sub ${settings.appearance === m ? "font-semibold text-label" : "text-label-2"}`}>
                          {m === "auto" ? "Auto" : m === "dark" ? "Dark" : "Light"}
                        </span>
                      </button>
                    ))}
                  </div>
                </Row>
                <Row label="Accent colour" detail={ACCENTS[settings.accent].name}>
                  <div className="flex flex-wrap justify-end gap-[7px]">
                    {(Object.keys(ACCENTS) as AccentId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        aria-label={ACCENTS[id].name}
                        title={ACCENTS[id].name}
                        onClick={() => updateSettings({ accent: id })}
                        className="flex h-[16px] w-[16px] items-center justify-center rounded-full"
                        style={{ background: ACCENTS[id].swatch, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.15)" }}
                      >
                        {settings.accent === id && <span className="h-[6px] w-[6px] rounded-full bg-white" />}
                      </button>
                    ))}
                  </div>
                </Row>
              </Group>
              <Group footer="Auto switches between light and dark to match your device's setting.">
                <Row label="Quick toggle" detail="Also available in Control Center and the View menu">
                  <button type="button" className="btn" onClick={() => updateSettings({ appearance: os.dark ? "light" : "dark" })}>
                    {os.dark ? <IoSunny /> : <IoMoon />} Switch to {os.dark ? "Light" : "Dark"}
                  </button>
                </Row>
              </Group>
            </>
          )}

          {pane === "dock" && (
            <>
              <Group title="Dock">
                <Row label="Size">
                  <div className="flex w-[220px] items-center gap-2 text-mac-sub text-label-2">
                    Small
                    <Slider value={settings.dockSize} min={36} max={72} onChange={(v) => updateSettings({ dockSize: v })} label="Dock size" />
                    Large
                  </div>
                </Row>
                <Row label="Magnification">
                  <div className="flex items-center gap-3">
                    <div className="flex w-[180px] items-center gap-2 text-mac-sub text-label-2" style={{ opacity: settings.magnification ? 1 : 0.4 }}>
                      Off
                      <Slider
                        value={settings.magnifySize}
                        min={Math.max(48, settings.dockSize)}
                        max={128}
                        onChange={(v) => updateSettings({ magnifySize: v })}
                        label="Magnification size"
                      />
                      Max
                    </div>
                    <Switch checked={settings.magnification} onChange={(v) => updateSettings({ magnification: v })} label="Magnification" />
                  </div>
                </Row>
                <Row label="Automatically hide and show the Dock">
                  <Switch checked={settings.autohideDock} onChange={(v) => updateSettings({ autohideDock: v })} label="Auto-hide Dock" />
                </Row>
                <Row label="Show indicators for open applications">
                  <Switch checked={settings.showIndicators} onChange={(v) => updateSettings({ showIndicators: v })} label="Show indicators" />
                </Row>
              </Group>
              <Group title="Desktop">
                <Row label="Show items on Desktop">
                  <Switch checked={settings.showDesktopIcons} onChange={(v) => updateSettings({ showDesktopIcons: v })} label="Show desktop items" />
                </Row>
              </Group>
              <Group title="Widgets" footer="Widgets turn monochrome while an app is in front, like macOS Sonoma. They need a window at least 1000 pixels wide.">
                <Row label="Show widgets on Desktop">
                  <Switch checked={settings.showWidgets} onChange={(v) => updateSettings({ showWidgets: v })} label="Show widgets" />
                </Row>
              </Group>
            </>
          )}

          {pane === "displays" && (
            <Group>
              <Row label="Brightness">
                <div className="flex w-[240px] items-center gap-2 text-label-2">
                  <IoSunny size={11} />
                  <Slider value={settings.brightness} min={30} max={100} onChange={(v) => updateSettings({ brightness: v })} label="Brightness" />
                  <IoSunny size={16} />
                </div>
              </Row>
              <Row label="Night Shift" detail="Warmer colours that are easier on the eyes at night">
                <Switch checked={settings.nightShift} onChange={(v) => updateSettings({ nightShift: v })} label="Night Shift" />
              </Row>
              <Row label="Resolution">
                <span className="text-label-2">
                  {os.viewport.w} × {os.viewport.h}
                </span>
              </Row>
            </Group>
          )}

          {pane === "wallpaper" && (
            <>
              <div className="mb-5 flex items-center gap-4">
                <div
                  className="h-[88px] w-[140px] shrink-0 rounded-[8px] bg-cover bg-center shadow-md"
                  style={{ backgroundImage: wallpaperCss(settings.wallpaper, os.dark) }}
                />
                <div>
                  <div className="text-mac-title3 font-semibold text-label">{WALLPAPERS.find((w) => w.id === settings.wallpaper)?.name}</div>
                  <div className="text-mac-callout text-label-2">
                    {WALLPAPERS.find((w) => w.id === settings.wallpaper)?.kind === "dynamic" ? "Dynamic — changes with light and dark appearance" : "Still"}
                  </div>
                </div>
              </div>
              {wpGroups.map((g) => (
                <section key={g.kind} className="mb-5">
                  <h3 className="mb-2 text-mac-body font-semibold text-label">{g.title}</h3>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-3">
                    {WALLPAPERS.filter((w) => w.kind === g.kind).map((w) => (
                      <button key={w.id} type="button" onClick={() => updateSettings({ wallpaper: w.id })} className="flex flex-col items-center gap-1" title={w.name}>
                        <span
                          className="relative block aspect-[16/10] w-full rounded-[6px] bg-cover bg-center"
                          style={{
                            backgroundImage: wallpaperCss(w.id, os.dark),
                            boxShadow: settings.wallpaper === w.id ? "0 0 0 3px rgb(var(--accent))" : "0 0 0 0.5px rgba(0,0,0,0.2)",
                          }}
                        >
                          {settings.wallpaper === w.id && (
                            <span className="absolute bottom-1 right-1 flex h-[16px] w-[16px] items-center justify-center rounded-full bg-accent text-white">
                              <IoCheckmark size={11} />
                            </span>
                          )}
                        </span>
                        <span className="text-mac-sub text-label-2">{w.name}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </>
          )}

          {pane === "sound" && (
            <Group footer="Used for notifications, the login chime and Whack-a-Frog.">
              <Row label="Alert volume">
                <div className="flex w-[240px] items-center gap-2">
                  <Slider value={settings.volume} onChange={(v) => updateSettings({ volume: v })} label="Volume" />
                </div>
              </Row>
              <Row label="Play a test sound">
                <button type="button" className="btn" onClick={() => os.sound("notify")}>
                  Play
                </button>
              </Row>
            </Group>
          )}

          {pane === "focus" && (
            <>
              <Group footer="Notifications still appear in Notification Center while Do Not Disturb is on.">
                <Row label="Do Not Disturb" icon={<IconBadge color="#5856d6" size={28}><IoMoon /></IconBadge>}>
                  <Switch checked={settings.dnd} onChange={(v) => updateSettings({ dnd: v })} label="Do Not Disturb" />
                </Row>
              </Group>
              <Group>
                <Row label="Notifications" detail={`${os.notifications.length} in Notification Center`}>
                  <button type="button" className="btn" disabled={!os.notifications.length} onClick={os.clearNotifications}>
                    Clear All
                  </button>
                </Row>
                <Row label="Send a test notification">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => os.notify({ appId: "settings", title: "Test notification", body: "Notifications are working. 🐸" })}
                  >
                    Send
                  </button>
                </Row>
              </Group>
            </>
          )}
        </div>
      </div>
      )}
    </div>
  );
}

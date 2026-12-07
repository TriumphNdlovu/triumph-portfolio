"use client";

import { useEffect } from "react";
import type { AppId } from "./appMeta";
import { renderApp } from "./apps";
import { OSProvider, useOS } from "./store";
import DesktopIcons from "./system/DesktopIcons";
import Dock from "./system/Dock";
import { ContextMenuProvider } from "./system/Menu";
import MenuBar from "./system/MenuBar";
import { ControlCenter, NotificationCenter, Toasts } from "./system/Panels";
import { BootScreen, DisplayFilters, LockScreen, OffScreen, SleepScreen, Wallpaper } from "./system/Screens";
import { Launchpad, Spotlight } from "./system/Spotlight";
import Window from "./system/Window";
import Phone from "./phone/Phone";

function useShortcuts() {
  const os = useOS();
  const { phase, focusedId, setOverlay, toggleOverlay, closeApp, minimizeApp, openApp, setPhase } = os;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== "desktop") return;
      const typing = (e.target as HTMLElement).closest?.("input, textarea, [contenteditable='true']");

      if ((e.metaKey || e.ctrlKey) && e.code === "KeyK") {
        e.preventDefault();
        toggleOverlay("spotlight");
        return;
      }
      if (e.key === "Escape") {
        setOverlay(null);
        return;
      }
      if (!e.altKey || e.metaKey || e.ctrlKey || typing) return;
      switch (e.code) {
        case "KeyW":
        case "KeyQ":
          if (focusedId) {
            e.preventDefault();
            closeApp(focusedId);
          }
          break;
        case "KeyM":
          if (focusedId) {
            e.preventDefault();
            minimizeApp(focusedId);
          }
          break;
        case "KeyL":
          e.preventDefault();
          setPhase("lock");
          break;
        case "Comma":
          e.preventDefault();
          openApp("settings");
          break;
        case "Space":
          e.preventDefault();
          toggleOverlay("spotlight");
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, focusedId, setOverlay, toggleOverlay, closeApp, minimizeApp, openApp, setPhase]);
}

/** Phones get the iOS version; everything else gets the Mac. */
function Root() {
  const { isMobile } = useOS();
  return isMobile ? <Phone /> : <Shell />;
}

function Shell() {
  const os = useOS();
  const { phase, windows, order, focusedId, overlay } = os;
  useShortcuts();

  const showDesktop = phase === "desktop" || phase === "sleep";

  return (
    <div className="fixed inset-0 select-none overflow-hidden" onContextMenu={(e) => e.preventDefault()}>
      <Wallpaper />

      {showDesktop && (
        <>
          <DesktopIcons />
          <div className="pointer-events-none absolute inset-0">
            <div className="pointer-events-auto">
              {/* Stable DOM order (insertion order); stacking is done with z-index only.
                  Re-ordering DOM nodes on focus would make the browser drop the click
                  that focused a background window. */}
              {(Object.keys(windows) as AppId[]).map((id) => {
                const w = windows[id];
                if (!w) return null;
                return (
                  <Window key={id} win={w} zIndex={10 + order.indexOf(id)} active={id === focusedId && !overlay}>
                    {renderApp(id)}
                  </Window>
                );
              })}
            </div>
          </div>
          <MenuBar />
          <Dock />
          {overlay === "spotlight" && <Spotlight />}
          {overlay === "launchpad" && <Launchpad />}
          {overlay === "controlCenter" && <ControlCenter />}
          {overlay === "notificationCenter" && <NotificationCenter />}
          <Toasts />
        </>
      )}

      {phase === "boot" && <BootScreen />}
      {phase === "lock" && <LockScreen />}
      {phase === "sleep" && <SleepScreen />}
      {phase === "off" && <OffScreen />}
      <DisplayFilters />
    </div>
  );
}

export default function Desktop() {
  return (
    <OSProvider>
      <ContextMenuProvider>
        <Root />
      </ContextMenuProvider>
    </OSProvider>
  );
}

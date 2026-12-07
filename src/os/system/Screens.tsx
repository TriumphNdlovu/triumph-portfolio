"use client";

import { useEffect, useRef, useState } from "react";
import { FaFrog } from "react-icons/fa";
import { IoArrowForwardCircleOutline, IoPower } from "react-icons/io5";
import { PROFILE, RESUME_PDF } from "../data";
import { useNow, useOS } from "../store";
import { wallpaperCss } from "../wallpapers";
import { downloadResume } from "./Widgets";

/** Wallpaper with a cross-fade whenever it (or the appearance) changes. */
export function Wallpaper() {
  const { settings, dark } = useOS();
  const css = wallpaperCss(settings.wallpaper, dark);
  const [layers, setLayers] = useState([{ css, key: 0 }]);
  const n = useRef(0);

  useEffect(() => {
    setLayers((l) => (l[l.length - 1].css === css ? l : [...l, { css, key: ++n.current }]));
    const t = setTimeout(() => setLayers((l) => l.slice(-1)), 900);
    return () => clearTimeout(t);
  }, [css]);

  return (
    <div className="absolute inset-0" aria-hidden>
      {layers.map((l, i) => (
        <div
          key={l.key}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: l.css, animation: i > 0 ? "fade-in 800ms ease" : undefined }}
        />
      ))}
    </div>
  );
}

/** Brightness + Night Shift overlay above everything. */
export function DisplayFilters() {
  const { settings } = useOS();
  return (
    <>
      {settings.nightShift && (
        <div className="pointer-events-none fixed inset-0 z-[9000]" style={{ background: "rgba(255,140,30,0.16)", mixBlendMode: "multiply" }} />
      )}
      {settings.brightness < 100 && (
        <div className="pointer-events-none fixed inset-0 z-[9001] bg-black" style={{ opacity: ((100 - settings.brightness) / 100) * 0.85 }} />
      )}
    </>
  );
}

export function BootScreen() {
  const { setPhase } = useOS();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let p = 0;
    const t = setInterval(() => {
      // eased, slightly irregular progress like a real boot
      p = Math.min(100, p + Math.random() * 9 + (p > 70 ? 6 : 2));
      setProgress(p);
      if (p >= 100) {
        clearInterval(t);
        setTimeout(() => setPhase("lock"), 350);
      }
    }, 90);
    return () => clearInterval(t);
  }, [setPhase]);

  return (
    <div className="fixed inset-0 z-[8000] flex flex-col items-center justify-center bg-black">
      <FaFrog size={76} color="#ffffff" aria-label="Starting up" />
      <div className="mt-[64px] h-[5px] w-[180px] overflow-hidden rounded-full bg-white/25">
        <div className="h-full rounded-full bg-white transition-[width] duration-100" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export function LockScreen() {
  const { unlock } = useOS();
  const now = useNow(1000);
  const [leaving, setLeaving] = useState(false);
  const [pw, setPw] = useState("");

  const leavingRef = useRef(false);
  const go = () => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
    setTimeout(unlock, 420);
  };

  return (
    <div
      className="fixed inset-0 z-[8000] flex flex-col items-center text-white transition-all duration-[420ms]"
      style={{
        opacity: leaving ? 0 : 1,
        transform: leaving ? "scale(1.04)" : "none",
        background: "rgba(0,0,0,0.12)",
        textShadow: "0 1px 8px rgba(0,0,0,0.25)",
      }}
      onClick={go}
    >
      <div className="mt-[9vh] text-[22px] font-semibold opacity-90">
        {now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
      </div>
      <div className="font-display font-semibold leading-none tracking-[-2px] opacity-85" style={{ fontSize: "clamp(80px, 13vw, 132px)" }}>
        {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M$/i, "")}
      </div>

      <div className="mt-auto mb-[9vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PROFILE.avatar} alt="" className="h-[64px] w-[64px] rounded-full object-cover shadow-lg ring-1 ring-white/30" />
        <div className="mt-[10px] text-[15px] font-semibold">{PROFILE.name}</div>
        <form
          className="mt-[10px] flex h-[30px] w-[200px] items-center rounded-full pl-3 pr-1"
          style={{ background: "rgba(255,255,255,0.22)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <input
            autoFocus
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Enter Password"
            aria-label="Password (any value works)"
            className="w-full bg-transparent text-mac-body text-white outline-none placeholder:text-white/70"
          />
          <button type="submit" aria-label="Log in" className="text-white/80 hover:text-white">
            <IoArrowForwardCircleOutline size={22} />
          </button>
        </form>
        <div className="mt-3 text-mac-callout opacity-80">Press Enter or click anywhere to log in as Guest</div>
        {/* Shortcut for visitors who only need the résumé */}
        <div className="mt-6 flex items-center gap-2 text-mac-callout">
          <span className="opacity-70">Just here for the résumé?</span>
          <button
            type="button"
            onClick={downloadResume}
            className="rounded-full px-3 py-[3px] font-medium transition-colors hover:bg-white/30"
            style={{ background: "rgba(255,255,255,0.18)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
          >
            Download PDF
          </button>
          <a
            href={RESUME_PDF}
            target="_blank"
            rel="noreferrer"
            className="rounded-full px-3 py-[3px] font-medium transition-colors hover:bg-white/30"
            style={{ background: "rgba(255,255,255,0.18)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
          >
            View
          </a>
        </div>
      </div>
    </div>
  );
}

export function SleepScreen() {
  const { setPhase } = useOS();
  useEffect(() => {
    // ignore the click that put the Mac to sleep
    const wake = () => setPhase("lock");
    const t = setTimeout(() => {
      window.addEventListener("pointerdown", wake);
      window.addEventListener("keydown", wake);
    }, 400);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
    };
  }, [setPhase]);
  return <div className="fixed inset-0 z-[8500] animate-fade-in cursor-none bg-black" />;
}

export function OffScreen() {
  const { setPhase } = useOS();
  return (
    <div className="fixed inset-0 z-[8500] flex animate-fade-in items-center justify-center bg-black">
      <button
        type="button"
        onClick={() => setPhase("boot")}
        className="flex flex-col items-center gap-3 text-white/40 transition-colors hover:text-white/80"
      >
        <IoPower size={34} />
        <span className="text-mac-body">Press to turn on</span>
      </button>
    </div>
  );
}

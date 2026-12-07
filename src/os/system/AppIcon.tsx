"use client";

import type { CSSProperties, ReactNode } from "react";
import { FaFrog } from "react-icons/fa";
import { IoCodeSlash, IoDocumentText, IoFolder, IoInformation, IoMail, IoNewspaper, IoSettingsSharp } from "react-icons/io5";
import type { AppId } from "../appMeta";
import { PROFILE } from "../data";

export type IconId = AppId | "launchpad";

/** Big Sur–style squircle tile: gradient fill, soft drop shadow, subtle top sheen. */
function Tile({ size, bg, children, style }: { size: number; bg: string; children?: ReactNode; style?: CSSProperties }) {
  const inner = size * 0.86;
  return (
    <div className="flex items-center justify-center" style={{ width: size, height: size }}>
      <div
        className="relative flex items-center justify-center overflow-hidden"
        style={{
          width: inner,
          height: inner,
          borderRadius: inner * 0.225,
          background: bg,
          boxShadow: `0 ${size * 0.02}px ${size * 0.05}px rgba(0,0,0,0.28), inset 0 0 0 0.5px rgba(255,255,255,0.18)`,
          ...style,
        }}
      >
        {children}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.22), rgba(255,255,255,0) 45%)" }}
        />
      </div>
    </div>
  );
}

function TrashCan({ size, full }: { size: number; full: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="trash-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6f8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#c9ced6" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="58" rx="17" ry="2.5" fill="rgba(0,0,0,0.25)" />
      {full && (
        <g>
          <path d="M20 16 l8 -6 l6 7 z" fill="#ffffff" stroke="#c4c8cf" strokeWidth="0.6" />
          <path d="M30 15 l10 -7 l5 9 z" fill="#f2f4f7" stroke="#c4c8cf" strokeWidth="0.6" />
          <rect x="22" y="12" width="12" height="8" rx="1" transform="rotate(-14 28 16)" fill="#fdfdfd" stroke="#c4c8cf" strokeWidth="0.6" />
        </g>
      )}
      <path d="M14 14 h36 l-3.6 42 a3 3 0 0 1 -3 2.7 H20.6 a3 3 0 0 1 -3 -2.7 Z" fill="url(#trash-body)" stroke="#9aa1ab" strokeWidth="0.8" />
      {[21, 26.5, 32, 37.5, 43].map((x) => (
        <line key={x} x1={x} y1="18" x2={x + (x - 32) * 0.06} y2="54" stroke="#9aa1ab" strokeWidth="1" opacity="0.7" />
      ))}
      <ellipse cx="32" cy="14" rx="18" ry="3" fill="#e8ebef" stroke="#9aa1ab" strokeWidth="0.8" />
    </svg>
  );
}

export default function AppIcon({ id, size, trashFull = true }: { id: IconId; size: number; trashFull?: boolean }) {
  const g = size * 0.86 * 0.56; // glyph size

  switch (id) {
    case "about":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#f2f2f7,#d1d1d6)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PROFILE.avatar} alt="" draggable={false} className="h-full w-full object-cover" />
        </Tile>
      );
    case "projects":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#6cc6ff,#1a7ff0)">
          <IoFolder size={g} color="#ffffff" style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.2))" }} />
        </Tile>
      );
    case "skills":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#48484a,#1c1c1e)">
          <IoCodeSlash size={g} color="#5ee0a0" />
        </Tile>
      );
    case "resume":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#ffffff,#e3e7ee)">
          <IoDocumentText size={g} color="#e0383e" />
        </Tile>
      );
    case "blog":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#ffbf47,#ff7a00)">
          <IoNewspaper size={g * 0.92} color="#ffffff" />
        </Tile>
      );
    case "contact":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#5ccbff,#0a6cf0)">
          <IoMail size={g} color="#ffffff" />
        </Tile>
      );
    case "terminal":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#3a3a3c,#0b0b0c)" style={{ boxShadow: `0 ${size * 0.02}px ${size * 0.05}px rgba(0,0,0,0.3), inset 0 0 0 ${Math.max(1, size * 0.025)}px #8e8e93` }}>
          <span className="absolute font-mono font-semibold text-white" style={{ fontSize: size * 0.24, left: size * 0.14, top: size * 0.1 }}>
            &gt;_
          </span>
        </Tile>
      );
    case "notes":
      return (
        <Tile size={size} bg="#ffffff">
          <div className="absolute inset-x-0 top-0" style={{ height: "30%", background: "linear-gradient(180deg,#ffe167,#ffc800)" }} />
          {[0.48, 0.62, 0.76].map((t) => (
            <div key={t} className="absolute inset-x-[12%]" style={{ top: `${t * 100}%`, height: Math.max(1, size * 0.02), background: "#d8d8dc" }} />
          ))}
        </Tile>
      );
    case "game":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#8ee26b,#2a9d4a)">
          <FaFrog size={g * 0.9} color="#ffffff" style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.25))" }} />
        </Tile>
      );
    case "settings":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#c7c7cc,#8e8e93)">
          <IoSettingsSharp size={g * 1.15} color="#3a3a3c" />
        </Tile>
      );
    case "aboutmac":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#8e8e93,#48484a)">
          <IoInformation size={g} color="#ffffff" />
        </Tile>
      );
    case "trash":
      return (
        <div className="flex items-center justify-center" style={{ width: size, height: size }}>
          <TrashCan size={size * 0.92} full={trashFull} />
        </div>
      );
    case "launchpad":
      return (
        <Tile size={size} bg="linear-gradient(180deg,#5b5b60,#2c2c2e)">
          <div className="grid grid-cols-3" style={{ gap: size * 0.06 }}>
            {["#ff5f57", "#febc2e", "#28c840", "#0a84ff", "#bf5af2", "#ff375f", "#64d2ff", "#ff9f0a", "#30d158"].map((c) => (
              <span key={c} className="rounded-[25%]" style={{ width: size * 0.13, height: size * 0.13, background: c }} />
            ))}
          </div>
        </Tile>
      );
  }
}

"use client";

import { PROFILE } from "../data";
import { useOS } from "../store";
import { TitleBar } from "../ui";

export default function AboutMac() {
  const os = useOS();
  const rows: [string, string][] = [
    ["Chip", "BSc Computer Science"],
    ["Memory", "Java · TypeScript · Python"],
    ["Startup disk", PROFILE.university],
    ["Currently", `${PROFILE.role}, ${PROFILE.company}`],
    ["macOS", "Portfolio 2.0"],
  ];
  return (
    <div className="flex h-full flex-col bg-window">
      <TitleBar title="" />
      <div className="flex flex-1 flex-col items-center px-5 pb-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PROFILE.avatar} alt="" className="mt-3 h-[110px] w-[110px] rounded-full object-cover shadow-lg" />
        <div className="mt-4 font-display text-mac-large font-bold text-label">{PROFILE.firstName}</div>
        <div className="text-mac-callout text-label-2">Software Engineer, 2025</div>
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-2 gap-y-[3px] text-left text-mac-sub">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-right font-semibold text-label">{k}</dt>
              <dd className="text-label-2">{v}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="btn mt-5" onClick={() => os.openApp("about")}>
          More Info…
        </button>
        <div className="mt-auto text-mac-foot text-label-3">
          ™ and © 2020–{new Date().getFullYear()} {PROFILE.name}.
          <br />
          All Rights Reserved.
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import { useOS } from "../store";
import { DocIcon, FolderIcon } from "../system/DesktopIcons";
import { Toolbar, ToolbarTitle } from "../ui";

interface TrashItem {
  id: string;
  name: string;
  icon: ReactNode;
  info: string;
}

const ITEMS: TrashItem[] = [
  {
    id: "v1",
    name: "portfolio-v1",
    icon: <FolderIcon size={60} />,
    info: "My first portfolio: a retro desktop with a Start menu, a taskbar and pixel fonts everywhere. It served me well. Rest in peace, little guy.",
  },
  {
    id: "xp",
    name: "backgroundXP.webp",
    icon: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/backgroundXP.webp" alt="" className="h-[48px] w-[64px] rounded-[3px] object-cover shadow ring-1 ring-black/10" />
    ),
    info: "The rolling-green-hill wallpaper from version 1. Replaced by a new set of dynamic wallpapers that follow light and dark mode.",
  },
  {
    id: "font",
    name: "PressStart2P.ttf",
    icon: <DocIcon size={60} badge="TTF" badgeColor="#8e8e93" />,
    info: "The pixel font that made every heading look like an arcade game. Swapped for SF Pro (or Inter on non-Apple devices).",
  },
  {
    id: "start",
    name: "StartMenu.tsx",
    icon: <DocIcon size={60} badge="TSX" badgeColor="#3178c6" />,
    info: "The old Start menu. Its job is now done by the Dock, Launchpad and Spotlight (press ⌘K).",
  },
];

export default function Trash() {
  const os = useOS();
  const [sel, setSel] = useState<string | null>(null);
  const items = os.trashEmpty ? [] : ITEMS;
  const selected = items.find((i) => i.id === sel);

  return (
    <div className="flex h-full flex-col bg-content">
      <Toolbar inset>
        <ToolbarTitle title="Trash" subtitle={`${items.length} item${items.length === 1 ? "" : "s"}`} />
        <button
          type="button"
          className="btn ml-auto"
          disabled={os.trashEmpty}
          onClick={() => {
            os.setTrashEmpty(true);
            os.sound("trash");
            setSel(null);
          }}
        >
          Empty
        </button>
      </Toolbar>
      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-mac-title3 text-label-3">Trash is empty</div>
      ) : (
        <>
          <div className="flex h-[30px] items-center border-b border-separator bg-window px-3 text-mac-sub text-label-2">
            Items in the Trash are from the previous version of this portfolio.
          </div>
          <div className="mac-scroll flex flex-1 flex-wrap content-start gap-2 p-4" onPointerDown={(e) => e.target === e.currentTarget && setSel(null)}>
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                className="flex w-[104px] flex-col items-center gap-1"
                onPointerDown={() => setSel(it.id)}
              >
                <span className="flex h-[72px] w-[80px] items-center justify-center rounded-[5px]" style={{ background: sel === it.id ? "var(--fill-2)" : undefined }}>
                  {it.icon}
                </span>
                <span
                  className="max-w-full break-all rounded-[3px] px-1 text-center text-mac-callout"
                  style={{ background: sel === it.id ? "rgb(var(--accent))" : undefined, color: sel === it.id ? "#fff" : "var(--label)" }}
                >
                  {it.name}
                </span>
              </button>
            ))}
          </div>
          <div className="min-h-[44px] border-t border-separator bg-window px-4 py-[10px] text-mac-callout text-label-2">
            {selected ? selected.info : "Select an item to see what it was."}
          </div>
        </>
      )}
    </div>
  );
}

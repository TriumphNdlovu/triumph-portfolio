"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { IoCheckmark } from "react-icons/io5";

export type MenuEntry =
  | {
      label: string;
      shortcut?: string;
      action?: () => void;
      disabled?: boolean;
      checked?: boolean;
      icon?: ReactNode;
    }
  | { separator: true }
  | { header: string };

export function MenuList({ items, onDone, minWidth = 220 }: { items: MenuEntry[]; onDone: () => void; minWidth?: number }) {
  const hasChecks = items.some((i) => "label" in i && i.checked !== undefined);
  return (
    <div role="menu" className="material-menu animate-pop-in rounded-menu p-[5px]" style={{ minWidth }}>
      {items.map((item, idx) => {
        if ("separator" in item) return <div key={idx} className="menu-separator" />;
        if ("header" in item)
          return (
            <div key={idx} className="px-[9px] pb-[2px] pt-[4px] text-mac-sub font-semibold text-label-2">
              {item.header}
            </div>
          );
        const disabled = item.disabled || !item.action;
        return (
          <div
            key={idx}
            role="menuitem"
            aria-disabled={disabled ? "true" : "false"}
            className="menu-item"
            onPointerUp={(e) => {
              e.stopPropagation();
              if (disabled || e.button !== 0) return;
              onDone();
              item.action?.();
            }}
          >
            {hasChecks && (
              <span className="-ml-[2px] mr-[4px] flex w-[13px] justify-center">{item.checked && <IoCheckmark size={13} />}</span>
            )}
            {item.icon && <span className="mr-2 flex w-4 justify-center">{item.icon}</span>}
            <span>{item.label}</span>
            {item.shortcut && <span className="menu-shortcut">{item.shortcut}</span>}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Context menus (right-click)                                         */
/* ------------------------------------------------------------------ */

interface CtxMenuState {
  x: number;
  y: number;
  items: MenuEntry[];
}

const CtxMenuContext = createContext<(x: number, y: number, items: MenuEntry[]) => void>(() => {});

export function useContextMenu() {
  return useContext(CtxMenuContext);
}

export function ContextMenuProvider({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState<CtxMenuState | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const open = useCallback((x: number, y: number, items: MenuEntry[]) => {
    setPos(null);
    setMenu({ x, y, items });
  }, []);
  const close = useCallback(() => setMenu(null), []);

  // keep the menu on-screen
  useLayoutEffect(() => {
    if (!menu || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = Math.min(menu.x, window.innerWidth - r.width - 6);
    const y = menu.y + r.height > window.innerHeight - 6 ? Math.max(28, menu.y - r.height) : menu.y;
    setPos({ x, y });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", close);
    };
  }, [menu, close]);

  return (
    <CtxMenuContext.Provider value={open}>
      {children}
      {menu && (
        <div
          ref={ref}
          className="fixed z-[3000]"
          style={{ left: pos?.x ?? menu.x, top: pos?.y ?? menu.y, visibility: pos ? "visible" : "hidden" }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <MenuList items={menu.items} onDone={close} minWidth={200} />
        </div>
      )}
    </CtxMenuContext.Provider>
  );
}

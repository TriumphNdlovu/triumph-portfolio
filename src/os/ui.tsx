"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { IoChevronBack, IoSearch, IoCloseCircle } from "react-icons/io5";

/** Space reserved for the traffic lights at the left of a title bar / toolbar. */
export const TRAFFIC_INSET = 78;

/**
 * How the current app is presented. On the phone there are no traffic lights,
 * so toolbars drop their inset and show an iOS back button that goes home.
 */
export const ChromeContext = createContext<{ phone: boolean; goHome?: () => void; title?: string }>({ phone: false });

export function useChrome() {
  return useContext(ChromeContext);
}

/** Space to leave for the window controls: traffic lights on the Mac, the back button on the phone. */
export function useControlsInset() {
  return useChrome().phone ? 56 : TRAFFIC_INSET;
}

/** iOS 27 Liquid Glass back button (phone only). */
export function PhoneBackButton({ className = "" }: { className?: string }) {
  const { phone, goHome } = useChrome();
  if (!phone) return null;
  return (
    <button
      type="button"
      aria-label="Home"
      onClick={goHome}
      className={`glass-strong ios-press flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full ${className}`}
      data-no-drag
    >
      <IoChevronBack size={20} className="-ml-[2px]" />
    </button>
  );
}

/** 52px unified toolbar. `data-drag` makes it a window drag region. */
export function Toolbar({
  children,
  inset = false,
  className = "",
  style,
}: {
  children?: ReactNode;
  inset?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const { phone } = useChrome();
  return (
    <div
      data-drag
      className={`flex h-[52px] shrink-0 items-center gap-2 border-b border-separator bg-toolbar pr-3 ${className}`}
      style={{ paddingLeft: phone ? 10 : inset ? TRAFFIC_INSET : 12, ...style }}
    >
      {phone && inset && <PhoneBackButton />}
      {children}
    </div>
  );
}

/** Big Sur–style toolbar title: left aligned, 15px bold, optional subtitle. */
export function ToolbarTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="min-w-0 leading-none">
      <div className="win-title truncate text-mac-title3 font-bold text-label">{title}</div>
      {subtitle && <div className="mt-[3px] truncate text-mac-sub text-label-2">{subtitle}</div>}
    </div>
  );
}

/** Classic 28px title bar with a centred title. */
export function TitleBar({ title, className = "", children }: { title: string; className?: string; children?: ReactNode }) {
  const { phone } = useChrome();
  return (
    <div data-drag className={`relative flex ${phone ? "h-[48px]" : "h-[28px]"} shrink-0 items-center justify-center ${className}`}>
      {phone && <PhoneBackButton className="absolute left-[8px] top-[6px]" />}
      <span className={`win-title truncate px-20 font-semibold text-label ${phone ? "text-[17px]" : "text-mac-body"}`}>{title}</span>
      {children}
    </div>
  );
}

/** Full-height translucent sidebar. Leaves room at the top for the traffic lights. */
export function Sidebar({ children, width = 200, className = "" }: { children: ReactNode; width?: number | string; className?: string }) {
  const { phone, title } = useChrome();
  return (
    <aside
      className={`material-sidebar mac-scroll flex shrink-0 flex-col border-r border-separator px-[10px] pb-3 ${className}`}
      style={{ width }}
    >
      <div data-drag className="flex h-[52px] shrink-0 items-center">
        <PhoneBackButton />
      </div>
      {phone && title && <h1 className="mb-[10px] px-[6px] font-display text-[34px] font-bold leading-[41px] tracking-[0.4px] text-label">{title}</h1>}
      {children}
    </aside>
  );
}

export function SidebarHeading({ children }: { children: ReactNode }) {
  return <div className="side-heading">{children}</div>;
}

export function SidebarItem({
  icon,
  label,
  selected,
  onClick,
  accentSelect = false,
  trailing,
}: {
  icon?: ReactNode;
  label: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  accentSelect?: boolean;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-selected={selected ? "true" : "false"}
      className={`side-item w-full text-left ${accentSelect ? "accent-select" : ""}`}
    >
      {icon && <span className="flex w-[18px] shrink-0 items-center justify-center text-[15px]">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </button>
  );
}

/** Small coloured rounded square used for System Settings–style sidebar icons. */
export function IconBadge({ color, children, size = 20 }: { color: string; children: ReactNode; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center text-white"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.26,
        background: `linear-gradient(180deg, color-mix(in srgb, ${color} 80%, white), ${color})`,
        fontSize: size * 0.62,
        boxShadow: "0 0.5px 1px rgba(0,0,0,0.2)",
      }}
    >
      {children}
    </span>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-on={checked ? "true" : "false"}
      className="switch focus-ring outline-none"
      onClick={() => onChange(!checked)}
    />
  );
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  className = "slider",
  label,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
  className?: string;
  label?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={className}
      style={{ ["--val" as string]: `${pct}%` }}
    />
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: ReactNode; title?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          title={o.title}
          aria-selected={o.value === value}
          data-on={o.value === value ? "true" : "false"}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search",
  className = "",
  autoFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className={`search ${className}`} data-no-drag>
      <IoSearch className="shrink-0 text-label-2" size={13} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoFocus={autoFocus} spellCheck={false} />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="text-label-3 hover:text-label-2">
          <IoCloseCircle size={14} />
        </button>
      )}
    </label>
  );
}

/** System Settings–style grouped box with a heading. */
export function Group({ title, children, footer }: { title?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="mb-5">
      {title && <h3 className="mb-[6px] px-[10px] text-mac-body font-semibold text-label">{title}</h3>}
      <div className="group-box">{children}</div>
      {footer && <p className="mt-[6px] px-[10px] text-mac-sub text-label-2">{footer}</p>}
    </section>
  );
}

export function Row({ label, detail, children, icon }: { label: ReactNode; detail?: ReactNode; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="group-row">
      {icon}
      <div className="min-w-0 flex-1">
        <div className="text-label">{label}</div>
        {detail && <div className="mt-[2px] text-mac-sub text-label-2">{detail}</div>}
      </div>
      {children}
    </div>
  );
}

/** Width of an element, kept up to date with a ResizeObserver. */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

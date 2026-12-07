"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IoCreateOutline, IoListOutline, IoShareOutline } from "react-icons/io5";
import { PROFILE } from "../data";
import { useOS, useWindow } from "../store";
import { SearchField, Toolbar } from "../ui";

interface Note {
  id: string;
  title: string;
  preview: string;
  body: ReactNode;
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[20px] min-w-[22px] items-center justify-center rounded-[5px] bg-fill-2 px-[6px] font-sans text-mac-callout text-label">
      {children}
    </kbd>
  );
}

function useNotes(): Note[] {
  const os = useOS();
  const A = ({ app, children }: { app: Parameters<typeof os.openApp>[0]; children: ReactNode }) => (
    <button type="button" className="text-accent hover:underline" onClick={() => os.openApp(app)}>
      {children}
    </button>
  );

  const device = os.isMobile ? "iPhone" : "Mac";

  return [
    {
      id: "welcome",
      title: `Welcome to my ${device} 👋`,
      preview: `Hi, I'm Triumph. This portfolio is a little ${device}…`,
      body: (
        <>
          <p>
            Hi, I&apos;m <b>{PROFILE.name}</b> — a software engineer from South Africa. This portfolio works like {os.isMobile ? "an" : "a"}{" "}
            {device}, so explore it the way you would explore a real one.
          </p>
          <h3>Start here</h3>
          <ul>
            <li>
              <A app="about">About Me</A> — who I am and what I&apos;m working on.
            </li>
            <li>
              <A app="projects">Projects</A> — things I&apos;ve built.{" "}
              {os.isMobile ? "Tap one for a closer look." : <>Press <Kbd>Space</Kbd> to Quick Look one.</>}
            </li>
            <li>
              <A app="resume">Resume</A> — experience, education and a downloadable PDF.
            </li>
            <li>
              <A app="contact">Contact</A> — send me a message straight from here.
            </li>
          </ul>
          <p>
            Want something lighter? Try <A app="terminal">Terminal</A> (type <code>help</code>) or a round of{" "}
            <A app="game">Whack-a-Frog</A>.
          </p>
        </>
      ),
    },
    {
      id: "tour",
      title: "Getting around",
      preview: "The Dock, windows, Spotlight and more",
      body: (
        <>
          <h3>Windows</h3>
          <ul>
            <li>Drag a window by its title bar; resize from any edge or corner.</li>
            <li>The red, yellow and green buttons close, minimise to the Dock and zoom.</li>
            <li>Double-click a title bar to zoom.</li>
          </ul>
          <h3>Dock</h3>
          <ul>
            <li>Click an icon to open an app; a dot shows it&apos;s running.</li>
            <li>Right-click an icon for more options.</li>
            <li>Change size, magnification and auto-hide in System Settings → Desktop &amp; Dock.</li>
          </ul>
          <h3>Menu bar</h3>
          <ul>
            <li>The 🐸 menu has About This Mac, Sleep, Restart, Shut Down and Lock Screen.</li>
            <li>The two-switch icon opens Control Center: Dark Mode, Focus, brightness, volume and wallpaper.</li>
            <li>Click the date and time for Notification Center and widgets.</li>
          </ul>
          <h3>Desktop</h3>
          <ul>
            <li>Double-click desktop icons to open them; drag on the desktop to select.</li>
            <li>Right-click the desktop to change the wallpaper.</li>
          </ul>
          <p>
            Tip: share a link that opens straight into an app, e.g. <code>?open=projects</code> or <code>?open=resume</code>.
          </p>
        </>
      ),
    },
    {
      id: "shortcuts",
      title: "Keyboard shortcuts",
      preview: "⌘K Spotlight, ⌥W close window…",
      body: (
        <>
          <p>Browsers reserve most ⌘ shortcuts, so this Mac uses ⌥ (Option / Alt) instead.</p>
          <table className="w-full max-w-[420px]">
            <tbody>
              {(
                [
                  [["⌘", "K"], "Spotlight Search (Ctrl K on Windows)"],
                  [["⌥", "Space"], "Spotlight Search"],
                  [["⌥", "W"], "Close window"],
                  [["⌥", "Q"], "Quit app"],
                  [["⌥", "M"], "Minimise window"],
                  [["⌥", ","], "System Settings"],
                  [["⌥", "L"], "Lock Screen"],
                  [["Esc"], "Close Spotlight, Launchpad or panels"],
                  [["Space"], "Quick Look (in Projects)"],
                  [["↑", "↓"], "Command history (in Terminal)"],
                  [["Tab"], "Autocomplete (in Terminal)"],
                ] as [string[], string][]
              ).map(([keys, label]) => (
                <tr key={label} className="border-b border-separator last:border-0">
                  <td className="w-[130px] py-[6px]">
                    <span className="flex gap-1">
                      {keys.map((k) => (
                        <Kbd key={k}>{k}</Kbd>
                      ))}
                    </span>
                  </td>
                  <td className="py-[6px]">{label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ),
    },
    {
      id: "site",
      title: "About this site",
      preview: "Built with Next.js, React and Tailwind CSS",
      body: (
        <>
          <p>
            This site is built with <b>Next.js</b>, <b>React</b>, <b>TypeScript</b> and <b>Tailwind CSS</b>. Everything you see — the window
            manager, Dock, menu bar, Spotlight and apps — is plain React with no UI libraries.
          </p>
          <p>
            Colours, type sizes and controls follow Apple&apos;s macOS Human Interface Guidelines, and the site opens in dark mode —
            switch to Light or Auto in System Settings → Appearance. The wallpapers are original artwork made for this site.
          </p>
          <p>
            The source is on{" "}
            <a href={PROFILE.links.source} target="_blank" rel="noreferrer">
              GitHub
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "changelog",
      title: "What's new in 2.0",
      preview: "Goodbye Start menu, hello Dock",
      body: (
        <>
          <p>Version 1 of this portfolio was a retro desktop with a Start menu and pixel fonts. Version 2 is a full rewrite:</p>
          <ul>
            <li>A Mac-style desktop: menu bar, Dock with magnification, Launchpad and Spotlight.</li>
            <li>Real windows: drag, resize, zoom and minimise into the Dock.</li>
            <li>Control Center, Notification Center with widgets, and notifications.</li>
            <li>Light, dark and automatic appearance with nine accent colours.</li>
            <li>New apps: Projects with Quick Look, Resume viewer, a browser-style Blog, and a Mail-style contact form.</li>
            <li>A much smarter Terminal.</li>
          </ul>
          <p>
            Curious about the old one? Have a look in the{" "}
            <button type="button" className="text-accent hover:underline" onClick={() => os.openApp("trash")}>
              Trash
            </button>
            .
          </p>
        </>
      ),
    },
  ];
}

export default function Notes() {
  const notes = useNotes();
  const { args, argsKey } = useWindow();
  const [selected, setSelected] = useState((args?.note as string) ?? "welcome");
  const [q, setQ] = useState("");
  const os = useOS();

  useEffect(() => {
    if (args?.note) setSelected(String(args.note));
  }, [argsKey, args]);

  const visible = notes.filter((n) => !q || (n.title + n.preview).toLowerCase().includes(q.toLowerCase()));
  const note = notes.find((n) => n.id === selected) ?? notes[0];
  const narrow = os.isMobile;
  const date = new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="flex h-full bg-content">
      {!narrow && (
        <aside className="material-sidebar flex w-[250px] shrink-0 flex-col border-r border-separator">
          <div data-drag className="flex h-[52px] shrink-0 items-center justify-end pr-2">
            <span className="tb-btn" aria-hidden>
              <IoListOutline />
            </span>
          </div>
          <div className="px-[10px] pb-2">
            <SearchField value={q} onChange={setQ} />
          </div>
          <div className="px-[10px] pb-1 pt-2 text-mac-sub font-semibold text-label-2">Pinned</div>
          <div className="mac-scroll flex-1 px-[10px]">
            {visible.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelected(n.id)}
                className="mb-[2px] block w-full rounded-[7px] px-[10px] py-[7px] text-left"
                style={{ background: n.id === note.id ? "rgba(255, 204, 0, 0.42)" : undefined }}
              >
                <div className="truncate text-mac-body font-bold text-label">{n.title}</div>
                <div className="mt-[2px] truncate text-mac-sub text-label-2">{n.preview}</div>
              </button>
            ))}
          </div>
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Toolbar inset={narrow} className="!bg-content !border-transparent">
          {narrow && (
            <select
              value={note.id}
              onChange={(e) => setSelected(e.target.value)}
              className="field max-w-[200px]"
              aria-label="Choose note"
            >
              {notes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
            </select>
          )}
          <div className="ml-auto flex gap-1 text-[#d9a300]">
            <span className="tb-btn" aria-hidden>
              <IoShareOutline />
            </span>
            <span className="tb-btn" aria-hidden>
              <IoCreateOutline />
            </span>
          </div>
        </Toolbar>
        <div className="mac-scroll flex-1 px-8 pb-10 select-text">
          <div className="pb-3 text-center text-mac-sub text-label-2">{date}</div>
          <h1 className="mb-3 font-display text-mac-title1 font-bold text-label">{note.title}</h1>
          <div className="mac-prose !text-[13px] !leading-[20px]">{note.body}</div>
        </div>
      </div>
    </div>
  );
}

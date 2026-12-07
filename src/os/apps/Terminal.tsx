"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { APP_META, LAUNCHABLE, type AppId } from "../appMeta";
import { PROFILE, PROJECTS, SKILLS, SOFT_SKILLS } from "../data";
import { ACCENTS, openExternal, useOS, useWindow } from "../store";
import { WALLPAPERS } from "../wallpapers";
import { TitleBar, useWidth } from "../ui";

type Dir = "~" | "Projects" | "Blog";
interface Line {
  id: number;
  node: ReactNode;
}

const ROOT_FILES = ["About.txt", "Contact.txt", "Skills.txt", "Resume.pdf"];
const ROOT_DIRS = ["Projects", "Blog"];

const COMMANDS = [
  "help", "ls", "cd", "pwd", "cat", "open", "whoami", "uname", "date", "echo", "clear", "history",
  "neofetch", "projects", "skills", "contact", "resume", "theme", "wallpaper", "github", "linkedin",
  "email", "sudo", "exit",
];

const HELP: [string, string][] = [
  ["ls [dir]", "list files"],
  ["cd <dir>", "change directory (Projects, Blog, ~)"],
  ["cat <file>", "print a file, e.g. cat About.txt"],
  ["open <app|file>", "open an app, file or URL, e.g. open Projects"],
  ["projects", "list my projects"],
  ["skills", "list my skills"],
  ["contact", "how to reach me"],
  ["resume", "open my resume"],
  ["neofetch", "system information"],
  ["theme <light|dark|auto>", "change appearance"],
  ["wallpaper [next|name]", "change wallpaper"],
  ["github | linkedin | email", "open a profile"],
  ["whoami, date, echo, history, clear, exit", ""],
];

const startedAt = Date.now();

export default function Terminal() {
  const os = useOS();
  const { active } = useWindow();
  const [cwd, setCwd] = useState<Dir>("~");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState(-1);
  const [lines, setLines] = useState<Line[]>(() => [
    {
      id: 0,
      node: `Last login: ${new Date().toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })} on ttys000`,
    },
    { id: 1, node: <span className="text-label-2">Type &apos;help&apos; to see what you can do.</span> },
  ]);
  const nextId = useRef(2);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [sizeRef, width] = useWidth<HTMLDivElement>();

  const cols = Math.max(20, Math.floor((width - 20) / 7.22));
  const rows = Math.max(5, Math.floor(((os.windows.terminal?.h ?? 440) - 48) / 16));

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active]);

  const prompt = (dir: Dir = cwd) => `guest@Triumphs-Mac ${dir} % `;
  const print = (...nodes: ReactNode[]) =>
    setLines((l) => [...l, ...nodes.map((node) => ({ id: nextId.current++, node }))]);

  const filesIn = (dir: Dir): string[] => {
    if (dir === "Projects") return PROJECTS.map((p) => `${p.id}.md`);
    if (dir === "Blog") return os.posts.map((p) => `${p.slug}.md`);
    return [...ROOT_DIRS.map((d) => d + "/"), ...ROOT_FILES];
  };

  const resolveDir = (arg: string): Dir | null => {
    const a = arg.replace(/\/$/, "").replace(/^~\/?/, "");
    if (!a || a === "~" || a === ".." || arg === "~") return "~";
    const match = ROOT_DIRS.find((d) => d.toLowerCase() === a.toLowerCase());
    return match ? (match as Dir) : null;
  };

  const appFor = (name: string): AppId | null => {
    const n = name.toLowerCase().replace(/\.app$/, "").replace(/\/$/, "");
    const files: Record<string, AppId> = {
      "resume.pdf": "resume",
      "about.txt": "about",
      "contact.txt": "contact",
      "skills.txt": "skills",
      projects: "projects",
      blog: "blog",
      finder: "projects",
      mail: "contact",
      safari: "blog",
      notes: "notes",
      preview: "resume",
    };
    if (files[n]) return files[n];
    return LAUNCHABLE.find((id) => id === n || APP_META[id].name.toLowerCase() === n || APP_META[id].name.toLowerCase().replace(/\s/g, "") === n) ?? null;
  };

  const cat = (file: string): ReactNode => {
    const f = file.replace(/^~\//, "");
    const lower = f.toLowerCase();
    if (cwd === "~") {
      if (lower === "about.txt") return PROFILE.bio.join("\n\n");
      if (lower === "contact.txt")
        return `Email     ${PROFILE.email}\nPhone     ${PROFILE.phone}\nGitHub    ${PROFILE.links.github}\nLinkedIn  ${PROFILE.links.linkedin}`;
      if (lower === "skills.txt")
        return ["Frontend", "Backend", "Tools"]
          .map((c) => `${c.padEnd(10)}${SKILLS.filter((s) => s.category === c).map((s) => s.name).join(", ")}`)
          .concat(`${"Soft".padEnd(10)}${SOFT_SKILLS.join(", ")}`)
          .join("\n");
      if (lower === "resume.pdf") return "cat: Resume.pdf: binary file — try: open Resume.pdf";
      if (ROOT_DIRS.some((d) => d.toLowerCase() === lower.replace(/\/$/, ""))) return `cat: ${f}: Is a directory`;
    }
    if (cwd === "Projects") {
      const p = PROJECTS.find((x) => `${x.id}.md` === lower || x.id === lower);
      if (p) return `# ${p.title}\n${p.kind}\n\n${p.description}\n\nStack:  ${p.techStack.join(", ")}\nSource: ${p.github}`;
    }
    if (cwd === "Blog") {
      const post = os.posts.find((x) => `${x.slug}.md` === lower || x.slug === lower);
      if (post) return `# ${post.title}\n${post.date}\n\n${post.readmeContent.trim().slice(0, 700)}${post.readmeContent.length > 700 ? "\n…\n(open Blog to read more)" : ""}`;
    }
    return `cat: ${f}: No such file or directory`;
  };

  const neofetch = () => {
    const frog = [
      "        @..@        ",
      "       (----)       ",
      "      ( >__< )      ",
      "      ^^ ~~ ^^      ",
      "                    ",
      "   triumph's  mac   ",
    ];
    const uptime = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    const info: [string, string][] = [
      ["OS", "PortfolioOS 2.0 (macOS-style)"],
      ["Host", "Next.js 15"],
      ["Kernel", "React 19"],
      ["Uptime", `${uptime} min${uptime === 1 ? "" : "s"}`],
      ["Shell", "zsh (simulated)"],
      ["Resolution", `${os.viewport.w}x${os.viewport.h}`],
      ["Theme", `${os.dark ? "Dark" : "Light"} (${ACCENTS[os.settings.accent].name})`],
      ["Font", "SF Pro / SF Mono"],
      ["User", PROFILE.name],
      ["Role", `${PROFILE.role} @ ${PROFILE.company}`],
    ];
    return (
      <div className="flex gap-4">
        <pre className="text-sys-green">{frog.join("\n")}</pre>
        <div>
          <div>
            <span className="font-bold text-sys-green">guest</span>@<span className="font-bold text-sys-green">Triumphs-Mac</span>
          </div>
          <div>---------------------</div>
          {info.map(([k, v]) => (
            <div key={k}>
              <span className="font-bold text-sys-green">{k}</span>: {v}
            </div>
          ))}
          <div className="mt-1 flex">
            {["--sys-red", "--sys-orange", "--sys-yellow", "--sys-green", "--sys-teal", "--sys-blue", "--sys-purple", "--sys-pink"].map((c) => (
              <span key={c} className="inline-block h-[14px] w-[22px]" style={{ background: `var(${c})` }} />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const run = (raw: string) => {
    const echoLine = (
      <span>
        {prompt()}
        {raw}
      </span>
    );
    const line = raw.trim();
    if (!line) {
      print(echoLine);
      return;
    }
    const [cmd, ...rest] = line.split(/\s+/);
    const arg = rest.join(" ");
    const out: ReactNode[] = [echoLine];
    const err = (msg: string) => out.push(<span className="text-sys-red">{msg}</span>);

    switch (cmd.toLowerCase()) {
      case "help":
        out.push(
          <div>
            <div className="mb-1">Available commands:</div>
            {HELP.map(([c, d]) => (
              <div key={c}>
                <span className="inline-block min-w-[220px] text-sys-blue">{c}</span>
                <span className="text-label-2">{d}</span>
              </div>
            ))}
          </div>,
        );
        break;
      case "ls": {
        const target = rest.filter((r) => !r.startsWith("-"))[0];
        const dir = target ? resolveDir(target) : cwd;
        if (!dir) {
          err(`ls: ${target}: No such file or directory`);
          break;
        }
        out.push(
          <div className="flex flex-wrap gap-x-6">
            {filesIn(dir).map((f) => (
              <span key={f} className={f.endsWith("/") ? "font-bold text-sys-blue" : ""}>
                {f}
              </span>
            ))}
          </div>,
        );
        break;
      }
      case "cd": {
        const dir = resolveDir(arg || "~");
        if (dir && (cwd === "~" || dir === "~" || dir === cwd)) setCwd(dir);
        else err(`cd: no such file or directory: ${arg}`);
        break;
      }
      case "pwd":
        out.push(cwd === "~" ? "/Users/guest" : `/Users/guest/${cwd}`);
        break;
      case "cat":
        if (!arg) err("usage: cat <file>");
        else out.push(<pre className="whitespace-pre-wrap">{cat(arg)}</pre>);
        break;
      case "open": {
        const target = rest.filter((r) => r !== "-a").join(" ");
        if (!target) {
          err("usage: open <app|file|url>");
          break;
        }
        if (/^https?:\/\//i.test(target)) {
          openExternal(target);
          break;
        }
        if (cwd === "Projects") {
          const p = PROJECTS.find((x) => `${x.id}.md` === target.toLowerCase() || x.id === target.toLowerCase());
          if (p) {
            os.openApp("projects", { select: p.id });
            break;
          }
        }
        if (cwd === "Blog") {
          const post = os.posts.find((x) => `${x.slug}.md` === target.toLowerCase() || x.slug === target.toLowerCase());
          if (post) {
            os.openApp("blog", { post: post.slug });
            break;
          }
        }
        const app = appFor(target);
        if (app) os.openApp(app);
        else err(`The file /Users/guest/${target} does not exist.`);
        break;
      }
      case "whoami":
        out.push("guest");
        break;
      case "uname":
        out.push(arg.includes("-a") ? "PortfolioOS 2.0 Triumphs-Mac Next.js-15 React-19 web" : "PortfolioOS");
        break;
      case "date":
        out.push(new Date().toString());
        break;
      case "echo":
        out.push(arg.replace(/^["']|["']$/g, ""));
        break;
      case "history":
        out.push(<pre>{[...history, line].map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join("\n")}</pre>);
        break;
      case "clear":
        setLines([]);
        return;
      case "neofetch":
        out.push(neofetch());
        break;
      case "projects":
        out.push(
          <div>
            {PROJECTS.map((p) => (
              <div key={p.id}>
                <span className="inline-block min-w-[220px] font-bold">{p.title}</span>
                <span className="text-label-2">{p.techStack.slice(0, 3).join(", ")}</span>
              </div>
            ))}
            <div className="mt-1 text-label-2">Tip: cd Projects, then cat or open a file.</div>
          </div>,
        );
        break;
      case "skills":
        out.push(<pre className="whitespace-pre-wrap">{cat("Skills.txt")}</pre>);
        break;
      case "contact":
        out.push(<pre className="whitespace-pre-wrap">{cat("Contact.txt")}</pre>, "Or run: open Contact");
        break;
      case "resume":
        os.openApp("resume");
        break;
      case "theme":
        if (["light", "dark", "auto"].includes(arg)) {
          os.updateSettings({ appearance: arg as "light" | "dark" | "auto" });
          out.push(`Appearance set to ${arg}.`);
        } else err("usage: theme <light|dark|auto>");
        break;
      case "wallpaper": {
        const i = WALLPAPERS.findIndex((w) => w.id === os.settings.wallpaper);
        const wp = !arg || arg === "next" ? WALLPAPERS[(i + 1) % WALLPAPERS.length] : WALLPAPERS.find((w) => w.name.toLowerCase() === arg.toLowerCase() || w.id === arg);
        if (wp) {
          os.updateSettings({ wallpaper: wp.id });
          out.push(`Wallpaper set to ${wp.name}.`);
        } else err(`wallpaper: unknown wallpaper. Try one of: ${WALLPAPERS.map((w) => w.name).join(", ")}`);
        break;
      }
      case "github":
        openExternal(PROFILE.links.github);
        break;
      case "linkedin":
        openExternal(PROFILE.links.linkedin);
        break;
      case "email":
        window.location.href = `mailto:${PROFILE.email}`;
        break;
      case "sudo":
        err("guest is not in the sudoers file. This incident will be reported. 🐸");
        break;
      case "rm":
        err(arg.includes("-rf") ? "Nice try. Everything here is read-only." : "rm: permission denied");
        break;
      case "vim":
      case "nano":
      case "emacs":
        out.push("Editors are a bit much for a portfolio — try open Welcome instead.");
        break;
      case "hi":
      case "hello":
        out.push(`Hello! 👋 I'm ${PROFILE.firstName}. Type 'help' to look around.`);
        break;
      case "exit":
        os.closeApp("terminal");
        return;
      default:
        err(`zsh: command not found: ${cmd}`);
    }
    print(...out);
  };

  const complete = () => {
    const parts = input.split(" ");
    if (parts.length === 1) {
      const m = COMMANDS.filter((c) => c.startsWith(parts[0].toLowerCase()));
      if (m.length === 1) setInput(m[0] + " ");
      else if (m.length > 1) print(<span>{prompt()}{input}</span>, m.join("  "));
      return;
    }
    const last = parts[parts.length - 1].toLowerCase();
    const candidates = [
      ...filesIn(cwd),
      ...(parts[0] === "open" ? LAUNCHABLE.map((id) => APP_META[id].name.replace(/\s/g, "")) : []),
    ];
    const m = candidates.filter((c) => c.toLowerCase().startsWith(last));
    if (m.length === 1) setInput([...parts.slice(0, -1), m[0]].join(" "));
    else if (m.length > 1) print(<span>{prompt()}{input}</span>, m.join("  "));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      run(input);
      if (input.trim()) setHistory((h) => [...h, input.trim()]);
      setHIndex(-1);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const i = hIndex === -1 ? history.length - 1 : Math.max(0, hIndex - 1);
      setHIndex(i);
      setInput(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIndex === -1) return;
      const i = hIndex + 1;
      if (i >= history.length) {
        setHIndex(-1);
        setInput("");
      } else {
        setHIndex(i);
        setInput(history[i]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && !window.getSelection()?.toString()) {
      e.preventDefault();
      print(<span>{prompt()}{input}^C</span>);
      setInput("");
    }
  };

  return (
    <div ref={sizeRef} className="flex h-full flex-col bg-content">
      <TitleBar title={`guest — -zsh — ${cols}×${rows}`} className="border-b border-separator bg-toolbar" />
      <div
        ref={scrollRef}
        className="mac-scroll flex-1 px-[6px] py-[4px] font-mono text-[12px] leading-[16px] text-label select-text"
        onMouseUp={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        {lines.map((l) => (
          <div key={l.id} className="whitespace-pre-wrap break-words">
            {l.node}
          </div>
        ))}
        <div className="flex">
          <span className="whitespace-pre">{prompt()}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal input"
            className="min-w-0 flex-1 bg-transparent font-mono text-[12px] text-label caret-[var(--label)] outline-none"
          />
        </div>
      </div>
    </div>
  );
}

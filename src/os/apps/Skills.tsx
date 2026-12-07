"use client";

import { useState, type ReactNode } from "react";
import { IoChevronBack } from "react-icons/io5";
import { FaJava } from "react-icons/fa";
import {
  IoBrowsersOutline,
  IoBulb,
  IoChatbubbles,
  IoConstruct,
  IoExtensionPuzzle,
  IoGitNetwork,
  IoPeople,
  IoServer,
  IoShuffle,
  IoTime,
  IoGrid,
} from "react-icons/io5";
import {
  SiAngular,
  SiApachemaven,
  SiFirebase,
  SiGit,
  SiJavascript,
  SiLinux,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSpringboot,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import { PROJECTS, SKILLS, SOFT_SKILLS, type Skill, type SkillCategory } from "../data";
import { IconBadge, Row, SearchField, Sidebar, ToolbarTitle, useChrome } from "../ui";

const ICONS: Record<string, ReactNode> = {
  js: <SiJavascript />,
  ts: <SiTypescript />,
  react: <SiReact />,
  next: <SiNextdotjs />,
  angular: <SiAngular />,
  tailwind: <SiTailwindcss />,
  node: <SiNodedotjs />,
  java: <FaJava />,
  spring: <SiSpringboot />,
  python: <SiPython />,
  firebase: <SiFirebase />,
  supabase: <SiSupabase />,
  postgres: <SiPostgresql />,
  git: <SiGit />,
  maven: <SiApachemaven />,
  npm: <SiNpm />,
  linux: <SiLinux />,
  vercel: <SiVercel />,
};

const SOFT_ICONS: Record<string, [ReactNode, string]> = {
  Communication: [<IoChatbubbles key="c" />, "#34c759"],
  "Problem Solving": [<IoExtensionPuzzle key="p" />, "#007aff"],
  "Time Management": [<IoTime key="t" />, "#ff9500"],
  Creativity: [<IoBulb key="b" />, "#ffcc00"],
  Teamwork: [<IoPeople key="w" />, "#5856d6"],
  Adaptability: [<IoShuffle key="a" />, "#ff2d55"],
  "Critical Thinking": [<IoGitNetwork key="g" />, "#af52de"],
};

type Pane = "all" | SkillCategory | "soft";

const PANES: { id: Pane; label: string; icon: ReactNode; color: string }[] = [
  { id: "all", label: "All Skills", icon: <IoGrid />, color: "#8e8e93" },
  { id: "Frontend", label: "Frontend", icon: <IoBrowsersOutline />, color: "#007aff" },
  { id: "Backend", label: "Backend", icon: <IoServer />, color: "#34c759" },
  { id: "Tools", label: "Tools", icon: <IoConstruct />, color: "#ff9500" },
  { id: "soft", label: "Soft Skills", icon: <IoPeople />, color: "#ff2d55" },
];

/** Projects that use a skill, matched on whole words ("Java" ≠ "JavaScript"). */
function usedIn(skill: Skill) {
  const tokens = skill.name.toLowerCase().split(" & ");
  return PROJECTS.filter((p) =>
    p.techStack.some((t) => {
      const tl = t.toLowerCase();
      return tokens.some((tok) => tl === tok || tl.startsWith(tok + " "));
    }),
  ).map((p) => p.title);
}

function SkillTile({ skill }: { skill: Skill }) {
  const darkBrand = ["#000000", "#333333"].includes(skill.color);
  return (
    <span
      className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] text-[17px]"
      style={{
        background: skill.color,
        color: skill.icon === "js" ? "#000" : "#fff",
        boxShadow: darkBrand ? "inset 0 0 0 0.5px rgba(255,255,255,0.25)" : "0 0.5px 1px rgba(0,0,0,0.2)",
      }}
    >
      {ICONS[skill.icon]}
    </span>
  );
}

export default function Skills() {
  const [pane, setPane] = useState<Pane>("all");
  const [q, setQ] = useState("");
  // Phone: iOS-style list of categories, then the category full screen.
  const { phone } = useChrome();
  const [list, setList] = useState(true);
  const query = q.trim().toLowerCase();

  const categories: SkillCategory[] = pane === "all" ? ["Frontend", "Backend", "Tools"] : pane === "soft" ? [] : [pane];
  const showSoft = pane === "soft" || pane === "all";
  const current = PANES.find((p) => p.id === pane)!;

  return (
    <div className="flex h-full">
      {(!phone || list) && (
      <Sidebar width={phone ? "100%" : 210}>
        <SearchField value={q} onChange={setQ} className="mb-3" />
        {PANES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPane(p.id);
              setList(false);
            }}
            data-selected={pane === p.id && !phone ? "true" : "false"}
            className="side-item accent-select mb-[2px] w-full text-left"
          >
            <IconBadge color={p.color}>{p.icon}</IconBadge>
            <span className="flex-1">{p.label}</span>
          </button>
        ))}
      </Sidebar>
      )}

      {(!phone || !list) && (
      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <div data-drag className={`flex h-[52px] shrink-0 items-center ${phone ? "px-[10px]" : "px-5"}`}>
          {phone && (
            <button type="button" aria-label="Back" onClick={() => setList(true)} className="glass-strong ios-press mr-1 flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full">
              <IoChevronBack size={20} className="-ml-[2px]" />
            </button>
          )}
          <ToolbarTitle title={current.label} />
        </div>
        <div className="mac-scroll flex-1 px-5 pb-6">
          {categories.map((cat) => {
            const list = SKILLS.filter((s) => s.category === cat && (!query || s.name.toLowerCase().includes(query)));
            if (!list.length) return null;
            return (
              <section key={cat} className="mb-5">
                {pane === "all" && <h3 className="mb-[6px] px-[10px] text-mac-body font-semibold text-label">{cat}</h3>}
                <div className="group-box">
                  {list.map((s) => {
                    const used = usedIn(s);
                    return (
                      <Row
                        key={s.name}
                        icon={<SkillTile skill={s} />}
                        label={s.name}
                        detail={used.length ? `Used in ${used.join(", ")}` : cat}
                      >
                        {used.length > 0 && (
                          <span className="rounded-full bg-fill-2 px-2 text-mac-sub text-label-2">
                            {used.length} project{used.length === 1 ? "" : "s"}
                          </span>
                        )}
                      </Row>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {showSoft && (
            <section className="mb-5">
              {pane === "all" && <h3 className="mb-[6px] px-[10px] text-mac-body font-semibold text-label">Soft Skills</h3>}
              <div className="group-box">
                {SOFT_SKILLS.filter((s) => !query || s.toLowerCase().includes(query)).map((s) => (
                  <Row
                    key={s}
                    icon={
                      <IconBadge color={SOFT_ICONS[s][1]} size={30}>
                        {SOFT_ICONS[s][0]}
                      </IconBadge>
                    }
                    label={s}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
      )}
    </div>
  );
}

"use client";

import type { ReactNode } from "react";
import { IoBriefcase, IoChevronForward, IoSchool, IoDocumentText, IoLogoGithub, IoLogoLinkedin, IoLogoWhatsapp, IoMail } from "react-icons/io5";
import { EDUCATION, EXPERIENCE, PROFILE } from "../data";
import { openExternal, useOS } from "../store";
import AppIcon from "../system/AppIcon";
import { Group, IconBadge, Toolbar, ToolbarTitle } from "../ui";
import type { AppId } from "../appMeta";

function Action({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="group flex w-[64px] flex-col items-center gap-[5px]">
      <span className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-fill-2 text-[17px] text-accent transition-colors group-hover:bg-accent group-hover:text-white">
        {icon}
      </span>
      <span className="text-mac-sub text-accent">{label}</span>
    </button>
  );
}

export default function About() {
  const os = useOS();
  const job = EXPERIENCE[0];
  const edu = EDUCATION[0];

  const links: { app: AppId; label: string; detail: string }[] = [
    { app: "projects", label: "Projects", detail: "Things I've built" },
    { app: "skills", label: "Skills", detail: "Languages, frameworks and tools" },
    { app: "resume", label: "Resume", detail: "Experience, education and certificates" },
    { app: "blog", label: "Blog", detail: "Posts and writing" },
  ];

  return (
    <div className="flex h-full flex-col bg-content">
      <Toolbar inset>
        <ToolbarTitle title="About Me" />
      </Toolbar>
      <div className="mac-scroll flex-1">
        <div className="mx-auto max-w-[620px] px-6 pb-8 pt-7">
          <div className="flex flex-col items-center text-center">
            <div className="group relative h-[112px] w-[112px] overflow-hidden rounded-full shadow-md ring-1 ring-black/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PROFILE.avatar} alt={PROFILE.name} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PROFILE.avatarAlt} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            </div>
            <h1 className="mt-4 font-display text-mac-large font-bold text-label">{PROFILE.name}</h1>
            <p className="mt-1 text-mac-title3 text-label-2">
              {PROFILE.role} at {PROFILE.company}
            </p>
            <p className="mt-[2px] text-mac-body text-label-3">
              {PROFILE.degree} · {PROFILE.university}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-1">
              <Action icon={<IoMail />} label="message" onClick={() => os.openApp("contact")} />
              <Action icon={<IoLogoWhatsapp />} label="whatsapp" onClick={() => openExternal(PROFILE.links.whatsapp)} />
              <Action icon={<IoLogoLinkedin />} label="linkedin" onClick={() => openExternal(PROFILE.links.linkedin)} />
              <Action icon={<IoLogoGithub />} label="github" onClick={() => openExternal(PROFILE.links.github)} />
              <Action icon={<IoDocumentText />} label="resume" onClick={() => os.openApp("resume")} />
            </div>
          </div>

          <div className="mt-7">
            <Group title="About">
              <div className="space-y-3 px-[14px] py-3 text-mac-body leading-[19px] text-label select-text">
                {PROFILE.bio.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Group>

            <Group title="Currently">
              <div className="group-row">
                <IconBadge color="#007aff" size={28}><IoBriefcase /></IconBadge>
                <div className="flex-1">
                  <div>{job.title}</div>
                  <div className="text-mac-sub text-label-2">
                    {job.company} · {job.duration}
                  </div>
                </div>
              </div>
              <div className="group-row">
                <IconBadge color="#ff9500" size={28}><IoSchool /></IconBadge>
                <div className="flex-1">
                  <div>{edu.degree}</div>
                  <div className="text-mac-sub text-label-2">
                    {edu.school} · {edu.duration}
                  </div>
                </div>
              </div>
            </Group>

            <Group title="Explore">
              {links.map((l) => (
                <button key={l.app} type="button" className="group-row w-full text-left hover:bg-fill" onClick={() => os.openApp(l.app)}>
                  <AppIcon id={l.app} size={30} />
                  <div className="flex-1">
                    <div>{l.label}</div>
                    <div className="text-mac-sub text-label-2">{l.detail}</div>
                  </div>
                  <IoChevronForward className="text-label-3" />
                </button>
              ))}
            </Group>

            <Group title="GitHub Contributions" footer={`github.com/${PROFILE.githubUser}`}>
              <div className="bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`https://ghchart.rshah.org/30a14e/${PROFILE.githubUser}`} alt="GitHub contribution chart" className="w-full" />
              </div>
            </Group>
          </div>
        </div>
      </div>
    </div>
  );
}

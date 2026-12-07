"use client";

import { useRef, useState } from "react";
import { IoAddOutline, IoDownloadOutline, IoOpenOutline, IoRemoveOutline } from "react-icons/io5";
import { TbLayoutSidebar } from "react-icons/tb";
import { CERTIFICATES, EDUCATION, EXPERIENCE, PROFILE, RESUME_FILENAME, RESUME_PDF, SKILLS, SOFT_SKILLS } from "../data";
import { Segmented, Toolbar, ToolbarTitle, useChrome } from "../ui";

const SECTIONS = [
  { id: "summary", label: "Summary" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "certificates", label: "Certificates" },
  { id: "skills", label: "Skills" },
];

function H({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 data-section={id} className="mb-3 mt-7 border-b border-black/15 pb-1 text-[13px] font-bold uppercase tracking-[0.08em] text-[#1d4ed8]">
      {children}
    </h2>
  );
}

export default function Resume() {
  const [mode, setMode] = useState<"doc" | "pdf">("doc");
  const [zoom, setZoom] = useState(1);
  // Phone: no thumbnail sidebar, zoom or embedded PDF (mobile browsers can't show one inline)
  const { phone } = useChrome();
  const [sidebar, setSidebar] = useState(!phone);
  const [active, setActive] = useState("summary");
  const scroller = useRef<HTMLDivElement>(null);

  const jump = (id: string) => {
    setActive(id);
    const el = scroller.current?.querySelector(`[data-section="${id}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex h-full flex-col bg-window">
      <Toolbar inset>
        {!phone && (
          <button type="button" className="tb-btn" aria-label="Toggle sidebar" data-on={sidebar && mode === "doc"} disabled={mode === "pdf"} onClick={() => setSidebar((s) => !s)}>
            <TbLayoutSidebar />
          </button>
        )}
        <ToolbarTitle title="Resume.pdf" subtitle={PROFILE.name} />
        <div className="ml-auto flex items-center gap-1">
          {!phone && (
          <>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: "doc", label: "Document" },
              { value: "pdf", label: "PDF" },
            ]}
          />
          <button type="button" className="tb-btn" aria-label="Zoom out" disabled={mode === "pdf" || zoom <= 0.7} onClick={() => setZoom((z) => +(z - 0.1).toFixed(1))}>
            <IoRemoveOutline />
          </button>
          <button type="button" className="tb-btn" aria-label="Zoom in" disabled={mode === "pdf" || zoom >= 1.5} onClick={() => setZoom((z) => +(z + 0.1).toFixed(1))}>
            <IoAddOutline />
          </button>
          </>
          )}
          <a className="tb-btn" href={RESUME_PDF} target="_blank" rel="noreferrer" aria-label="Open PDF in new tab" title="Open in new tab">
            <IoOpenOutline />
          </a>
          <a className="tb-btn" href={RESUME_PDF} download={RESUME_FILENAME} aria-label="Download PDF" title="Download">
            <IoDownloadOutline />
          </a>
        </div>
      </Toolbar>

      {mode === "pdf" ? (
        <iframe src={`${RESUME_PDF}#view=FitH`} title="Resume PDF" className="h-full w-full flex-1 border-0 bg-[#525659]" />
      ) : (
        <div className="flex min-h-0 flex-1">
          {sidebar && (
            <nav className="mac-scroll w-[150px] shrink-0 border-r border-separator bg-window p-2" aria-label="Sections">
              {SECTIONS.map((s, i) => (
                <button key={s.id} type="button" onClick={() => jump(s.id)} className="mb-2 flex w-full flex-col items-center gap-1">
                  <span
                    className="flex h-[70px] w-[54px] flex-col gap-[3px] rounded-[2px] bg-white p-[6px] shadow"
                    style={{ outline: active === s.id ? "3px solid rgb(var(--accent))" : undefined, outlineOffset: 2 }}
                  >
                    <span className="h-[4px] w-3/4 rounded bg-[#1d4ed8]/70" />
                    {Array.from({ length: 6 }, (_, j) => (
                      <span key={j} className="h-[2px] rounded bg-black/15" style={{ width: `${60 + ((i + j) * 13) % 40}%` }} />
                    ))}
                  </span>
                  <span className="text-mac-sub text-label">{s.label}</span>
                </button>
              ))}
            </nav>
          )}

          <div ref={scroller} className={`mac-scroll flex-1 bg-window ${phone ? "p-3" : "p-6"}`}>
            <article
              className={`mx-auto bg-white ${phone ? "px-5 py-6" : "px-12 py-11"} text-[#1d1d1f] shadow-[0_2px_12px_rgba(0,0,0,0.3)] select-text`}
              style={{ width: "100%", maxWidth: 720, zoom }}
            >
              <header>
                <h1 className="font-display text-[30px] font-bold leading-tight tracking-tight">{PROFILE.name}</h1>
                <p className="mt-1 text-[15px] text-[#424245]">
                  {PROFILE.role} · {PROFILE.degree}, {PROFILE.university}
                </p>
                <p className="mt-2 flex flex-wrap gap-x-3 text-[12px] text-[#1d4ed8]">
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                  <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
                  <a href={PROFILE.links.github} target="_blank" rel="noreferrer">
                    github.com/{PROFILE.githubUser}
                  </a>
                  <a href={PROFILE.links.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                </p>
              </header>

              <H id="summary">Summary</H>
              <p className="text-[13px] leading-[20px] text-[#333]">
                I&apos;m a software engineer with a solid background in web and backend development. I focus on writing clean, scalable code and
                love finding creative solutions to complex problems.
              </p>

              <H id="experience">Experience</H>
              <div className="space-y-4">
                {EXPERIENCE.map((j) => (
                  <div key={j.title + j.company}>
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="text-[14px] font-semibold">
                        {j.title} <span className="font-normal text-[#6e6e73]">· {j.company}</span>
                      </div>
                      <div className="shrink-0 text-[12px] text-[#6e6e73]">{j.duration}</div>
                    </div>
                    <p className="mt-1 text-[13px] leading-[19px] text-[#333]">{j.description}</p>
                  </div>
                ))}
              </div>

              <H id="education">Education</H>
              <div className="space-y-4">
                {EDUCATION.map((e) => (
                  <div key={e.degree}>
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="text-[14px] font-semibold">
                        {e.degree} <span className="font-normal text-[#6e6e73]">· {e.school}</span>
                      </div>
                      <div className="shrink-0 text-[12px] text-[#6e6e73]">{e.duration}</div>
                    </div>
                    <ul className="mt-1 list-disc pl-5 text-[13px] leading-[19px] text-[#333]">
                      {e.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <H id="certificates">Licences &amp; Certificates</H>
              <ul className="space-y-[6px] text-[13px]">
                {CERTIFICATES.map((c) => (
                  <li key={c.name} className="flex items-baseline justify-between gap-4">
                    <a href={c.url} target="_blank" rel="noreferrer" className="text-[#1d4ed8] hover:underline">
                      {c.name}
                    </a>
                    <span className="shrink-0 text-[12px] text-[#6e6e73]">{c.issuer}</span>
                  </li>
                ))}
              </ul>

              <H id="skills">Skills</H>
              <p className="text-[13px] leading-[20px] text-[#333]">
                <b>Technical:</b> {SKILLS.map((s) => s.name).join(", ")}
              </p>
              <p className="mt-2 text-[13px] leading-[20px] text-[#333]">
                <b>Soft skills:</b> {SOFT_SKILLS.join(", ")}
              </p>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}

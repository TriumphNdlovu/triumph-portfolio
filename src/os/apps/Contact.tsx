"use client";

import { useState, type ReactNode } from "react";
import { IoCall, IoLogoGithub, IoLogoLinkedin, IoLogoWhatsapp, IoMail, IoPaperPlane } from "react-icons/io5";
import { PROFILE } from "../data";
import { useOS } from "../store";
import { Toolbar, ToolbarTitle } from "../ui";

type Status = "idle" | "sending" | "sent" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex h-[34px] items-center gap-2 border-b border-separator px-4 text-mac-body">
      <span className="w-[58px] shrink-0 text-right text-label-2">{label}</span>
      {children}
    </label>
  );
}

function Channel({ href, icon, label, color }: { href: string; icon: ReactNode; label: string; color: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="flex items-center gap-2 rounded-[8px] px-2 py-[6px] text-mac-callout text-label hover:bg-fill"
    >
      <span className="flex h-[24px] w-[24px] items-center justify-center rounded-[6px] text-[14px] text-white" style={{ background: color }}>
        {icon}
      </span>
      <span className="truncate">{label}</span>
    </a>
  );
}

export default function Contact() {
  const os = useOS();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [shake, setShake] = useState(false);

  const valid = name.trim() && EMAIL_RE.test(email.trim()) && message.trim();

  const send = async () => {
    if (!valid || status === "sending") {
      setShake(true);
      os.sound("error");
      setTimeout(() => setShake(false), 400);
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/sendMail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      os.sound("send");
      os.notify({ appId: "contact", title: "Message sent", body: `Thanks ${name.trim().split(" ")[0]}! I'll get back to you at ${email.trim()}.` });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      os.sound("error");
    }
  };

  const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject || "Hello from your portfolio")}&body=${encodeURIComponent(message)}`;

  return (
    <div className={`relative flex h-full flex-col bg-content ${shake ? "animate-shake" : ""}`}>
      <Toolbar inset>
        <ToolbarTitle title={subject.trim() || "New Message"} />
        <button
          type="button"
          className="tb-btn ml-auto"
          aria-label="Send"
          title="Send"
          onClick={send}
          style={{ color: valid ? "rgb(var(--accent))" : undefined }}
        >
          <IoPaperPlane />
        </button>
      </Toolbar>

      <div className="flex min-h-0 flex-1 flex-col">
        <Field label="To:">
          <span className="inline-flex h-[20px] items-center rounded-full bg-accent/15 px-2 text-mac-callout text-accent">{PROFILE.name}</span>
        </Field>
        <Field label="From:">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full bg-transparent text-label outline-none placeholder:text-label-3" autoComplete="name" />
        </Field>
        <Field label="Reply-To:">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-transparent text-label outline-none placeholder:text-label-3"
            autoComplete="email"
          />
          {email && !EMAIL_RE.test(email.trim()) && <span className="shrink-0 text-mac-sub text-sys-red">Check address</span>}
        </Field>
        <Field label="Subject:">
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What's it about?" className="w-full bg-transparent text-label outline-none placeholder:text-label-3" />
        </Field>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message…"
          aria-label="Message"
          className="mac-scroll min-h-[120px] w-full flex-1 resize-none bg-transparent px-5 py-4 text-mac-body leading-[20px] text-label outline-none placeholder:text-label-3"
        />
      </div>

      <div className="shrink-0 border-t border-separator bg-window px-3 py-2">
        <div className="mb-1 px-2 text-mac-sub font-semibold text-label-2">Or reach me directly</div>
        <div className="grid grid-cols-2 gap-x-2 sm:grid-cols-3">
          <Channel href={`mailto:${PROFILE.email}`} icon={<IoMail />} label={PROFILE.email} color="#0a84ff" />
          <Channel href={PROFILE.phoneHref} icon={<IoCall />} label={PROFILE.phone} color="#34c759" />
          <Channel href={PROFILE.links.whatsapp} icon={<IoLogoWhatsapp />} label="WhatsApp" color="#25d366" />
          <Channel href={PROFILE.links.linkedin} icon={<IoLogoLinkedin />} label="LinkedIn" color="#0a66c2" />
          <Channel href={PROFILE.links.github} icon={<IoLogoGithub />} label="GitHub" color="#1f2328" />
        </div>
      </div>

      {status !== "idle" && (
        <div className="absolute inset-0 z-20 flex items-start justify-center bg-black/10 pt-[52px]">
          <div className="material-panel w-[300px] animate-pop-in rounded-b-[12px] p-5 text-center">
            {status === "sending" && (
              <>
                <IoPaperPlane size={30} className="mx-auto animate-pulse text-accent" />
                <div className="mt-3 text-mac-body font-semibold text-label">Sending…</div>
              </>
            )}
            {status === "sent" && (
              <>
                <IoPaperPlane size={30} className="mx-auto text-sys-green" />
                <div className="mt-3 text-mac-body font-semibold text-label">Message sent</div>
                <p className="mt-1 text-mac-callout text-label-2">Thanks for reaching out — I&apos;ll reply as soon as I can.</p>
                <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => setStatus("idle")}>
                  Done
                </button>
              </>
            )}
            {status === "error" && (
              <>
                <div className="text-mac-body font-semibold text-label">The message couldn&apos;t be sent</div>
                <p className="mt-1 text-mac-callout text-label-2">Something went wrong on the server. You can email me directly instead.</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" className="btn flex-1" onClick={() => setStatus("idle")}>
                    Edit
                  </button>
                  <a href={mailto} className="btn btn-primary flex-1">
                    Open Mail
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import ClientRoot from "@/os/ClientRoot";
import { PROFILE, PROJECTS } from "@/os/data";

export default function Home() {
  return (
    <>
      {/* Server-rendered summary for search engines and screen readers.
          The interactive desktop below is client-only. */}
      <div className="sr-only">
        <h1>
          {PROFILE.name} — {PROFILE.role}
        </h1>
        <p>{PROFILE.bio.join(" ")}</p>
        <h2>Projects</h2>
        <ul>
          {PROJECTS.map((p) => (
            <li key={p.id}>
              <a href={p.github}>{p.title}</a>: {p.description}
            </li>
          ))}
        </ul>
        <a href={PROFILE.links.github}>GitHub</a> <a href={PROFILE.links.linkedin}>LinkedIn</a>{" "}
        <a href="/resume.pdf">Resume (PDF)</a>
      </div>
      <ClientRoot />
    </>
  );
}

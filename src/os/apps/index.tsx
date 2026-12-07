"use client";

import type { AppId } from "../appMeta";
import About from "./About";
import AboutMac from "./AboutMac";
import Blog from "./Blog";
import Contact from "./Contact";
import Game from "./Game";
import Notes from "./Notes";
import Projects from "./Projects";
import Resume from "./Resume";
import Settings from "./Settings";
import Skills from "./Skills";
import Terminal from "./Terminal";
import Trash from "./Trash";

const APPS: Record<AppId, () => React.ReactElement> = {
  about: About,
  aboutmac: AboutMac,
  blog: Blog,
  contact: Contact,
  game: Game,
  notes: Notes,
  projects: Projects,
  resume: Resume,
  settings: Settings,
  skills: Skills,
  terminal: Terminal,
  trash: Trash,
};

export function renderApp(id: AppId) {
  const App = APPS[id];
  return <App />;
}

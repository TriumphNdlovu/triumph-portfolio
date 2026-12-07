"use client";

import { useEffect, useRef, useState } from "react";
import { useOS } from "../store";
import { TitleBar } from "../ui";

const BEST_KEY = "tn-frog-best";
const START_TIME = 20;

type State = "ready" | "playing" | "over";

export default function Game() {
  const os = useOS();
  const [state, setState] = useState<State>("ready");
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(START_TIME);
  const [frog, setFrog] = useState<number | null>(null);
  const [hit, setHit] = useState<number | null>(null);
  const [bonus, setBonus] = useState(false);
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const scoreRef = useRef(0);

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY) ?? 0));
  }, []);

  const randomHole = (not: number | null) => {
    let n = Math.floor(Math.random() * 9);
    if (n === not) n = (n + 1 + Math.floor(Math.random() * 8)) % 9;
    return n;
  };

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setTime(START_TIME);
    setNewBest(false);
    setFrog(randomHole(null));
    setState("playing");
  };

  // countdown
  useEffect(() => {
    if (state !== "playing") return;
    const t = setInterval(() => setTime((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  // game over
  useEffect(() => {
    if (state !== "playing" || time > 0) return;
    setState("over");
    setFrog(null);
    const final = scoreRef.current;
    if (final > best) {
      setBest(final);
      setNewBest(true);
      localStorage.setItem(BEST_KEY, String(final));
      if (final > 0) os.notify({ appId: "game", title: "New high score! 🐸", body: `You caught ${final} frogs.`, open: { app: "game" } });
    }
  }, [time, state, best, os]);

  // the frog hops around, faster as the score grows (restarts after every hit)
  useEffect(() => {
    if (state !== "playing") return;
    const delay = Math.max(1400 - Math.floor(score / 5) * 120, 650);
    const t = setInterval(() => setFrog((f) => randomHole(f)), delay);
    return () => clearInterval(t);
  }, [state, score]);

  const whack = (i: number) => {
    if (state !== "playing" || i !== frog) return;
    const s = scoreRef.current + 1;
    scoreRef.current = s;
    setScore(s);
    setHit(i);
    setTimeout(() => setHit(null), 160);
    os.sound("pop");
    setFrog(randomHole(i));
    if (s % 10 === 0) {
      setTime((t) => t + 5);
      setBonus(true);
      setTimeout(() => setBonus(false), 1500);
    }
  };

  return (
    <div className="flex h-full flex-col bg-window">
      <TitleBar title="Whack-a-Frog" />
      <div className="flex flex-1 flex-col items-center px-5 pb-5">
        <div className="mt-2 grid w-full grid-cols-3 gap-2">
          {[
            ["Score", score],
            ["Time", `${time}s`],
            ["Best", best],
          ].map(([k, v]) => (
            <div key={k} className="group-box px-3 py-2 text-center">
              <div className="text-mac-sub text-label-2">{k}</div>
              <div className={`font-display text-mac-title1 font-semibold tabular-nums ${k === "Time" && time <= 5 && state === "playing" ? "text-sys-red" : "text-label"}`}>{v}</div>
            </div>
          ))}
        </div>
        <div className="h-[22px] pt-1 text-mac-callout font-semibold text-sys-green">{bonus ? "+5 seconds bonus!" : ""}</div>

        <div
          className="grid aspect-square w-full max-w-[360px] grid-cols-3 gap-3 rounded-[16px] p-4"
          style={{ background: "linear-gradient(180deg,#7fcf5f,#4ea844)", boxShadow: "inset 0 2px 8px rgba(0,0,0,0.2)" }}
        >
          {Array.from({ length: 9 }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={i === frog ? "Frog!" : "Empty hole"}
              onPointerDown={() => whack(i)}
              disabled={state !== "playing"}
              className="relative flex items-end justify-center overflow-hidden"
            >
              <span className="absolute bottom-[8%] h-[38%] w-[86%] rounded-[50%]" style={{ background: "radial-gradient(ellipse at center, #2b1d0e 55%, #4a3418 100%)" }} />
              {i === frog && (
                <span
                  key={`${i}-${score}`}
                  className="relative mb-[14%] animate-frog-pop select-none text-[min(48px,9vw)] leading-none"
                  style={{ transform: hit === i ? "scale(0.85)" : undefined }}
                >
                  🐸
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-auto pt-4 text-center">
          {state === "ready" && (
            <>
              <p className="mb-3 text-mac-body text-label-2">Catch as many frogs as you can in {START_TIME} seconds. Every 10 frogs earns 5 bonus seconds.</p>
              <button type="button" className="btn btn-primary btn-lg" onClick={start}>
                Start Game
              </button>
            </>
          )}
          {state === "playing" && <p className="text-mac-body text-label-2">Click the frog!</p>}
          {state === "over" && (
            <>
              <p className="mb-3 text-mac-body text-label">
                <b>Game over!</b> You caught {score} frog{score === 1 ? "" : "s"}.{newBest && score > 0 ? " That's a new best! 🎉" : ""}
              </p>
              <button type="button" className="btn btn-primary btn-lg" onClick={start}>
                Play Again
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

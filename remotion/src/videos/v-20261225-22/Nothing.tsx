// Nothing: "and the first fire pushes nothing." (the hook's sentence, run on: the same continuous shot)
// Still close on the powerhead where the hook ended. "and": both small flames flare together. "first": both turbopumps
// spin up faster and the dark nozzle shivers. "nothing" (easing back to medium on the whole engine): the thrust gauge
// beside the bell still reads zero, "THRUST ?" writing on over it.
// Drawn by the hook's own shot (HookShot) on the hook's clock: this beat's frames and events are shifted by the hook's
// length, and the camera carries on from the hook's keys, so nothing jumps between the two beats.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { WordCam } from "../../three/index";
import { HookShot } from "./Hook";

const Nothing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const beats = p.tl.beats;
  const hook = beats.find((b) => b.id === "hook");
  const mine = beats.find((b) => b.id === p.beat.id);
  // the hook's length on this beat's clock
  const H = hook ? Math.round(hook.frames * (mine && mine.frames > 0 ? p.beat.frames / mine.frames : 1)) : 0;
  const shift = (ev: Record<string, number>) => Object.fromEntries(Object.entries(ev).map(([k, v]) => [k, v + H]));
  const hookCams = ((hook?.params as { camera?: WordCam[] } | undefined)?.camera ?? []) as WordCam[];
  // the ease back to the whole engine starts on "first" (it began on "nothing" and landed after the line), so "pushes
  // nothing" plays over the dark bell and its NO THRUST label
  const myCams = (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[])
    .filter((c) => c.at !== undefined).map((c) => (c.at === "nothing" ? { ...c, at: "first" } : c));
  const events = { ...(hook ? hook.events : {}), ...shift(p.beat.events) };
  const q: SceneProps = {
    ...p,
    frame: p.frame + H,
    beat: { ...p.beat, events, frames: p.beat.frames + H, params: { ...(hook?.params ?? {}), camera: [...hookCams, ...myCams] } },
  };
  return <HookShot {...q} hit={[m.at("and", 2) + H, m.at("first", 10) + H, m.at("first", 10) + H + 8]} />;
};
export default Nothing;

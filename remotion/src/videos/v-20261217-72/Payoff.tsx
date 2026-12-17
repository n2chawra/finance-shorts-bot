// Payoff: "पूरी ताक़त पर मिनट में {fact2} चक्कर, धमाके सेकंड में दर्जनों।"
// A medium shot by the tea stall, the milestone board big in the foreground. "पूरी": the rider twists the grip and the bike
// surges in from the left, front lifting a little. "मिनट": as it passes, the blank plate on the board slides away to show
// the crank's turns a minute. "चक्कर": the camera glides in beside the engine as the case turns see-through: the flywheel
// a blur with its yellow trail. "धमाके": orange flashes blink in the cylinder on every second turn, fast. "सेकंड": the camera
// eases back to the 3/4 view of the rider on the bike: the hook's first frame (loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { kick, Milestone, Motorcycle, Puffs, strokeOf, strokeK } from "../../three/daylight/bike";
import type { V3 } from "../../three/daylight/stage";
import { BikeEngine, figOf, k01, RoadWorld } from "./props";

const BOARD: V3 = [14.25, 0, 3.6];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const full = m.at("पूरी", 3);
  const crank = m.at("मिनट", 30);
  const turns = m.at("चक्कर", 75);
  const bang = m.at("धमाके", 100);
  const sec = m.at("सेकंड", 120);
  const rpm = figOf(p, "rpm");
  const surge = k01(f, full, 20);
  const x = 10 + f * 0.08 + 0.05 * Math.max(0, f - full) * surge;
  // after the board, the camera pans and trucks with the bike so the move in to the engine is short
  const pan = Math.max(0, x - 13.8) * k01(f, crank + 20, 24);
  // three poses: by the board (world), beside the engine and the hook's 3/4 view (both riding with the bike)
  const A = { pos: [15.6 + 0.85 * pan, 1.15, 6.2], look: [13.4 + pan, 0.75, 1.0], fov: 40 };
  const B = { pos: [x + 0.55, 0.58, 1.05], look: [x + 0.12, 0.52, 0], fov: 36 };
  const C = { pos: [x + 2.3, 1.0, 2.5], look: [x + 0.05, 0.75, 0], fov: 40 };
  const kb = k01(f, turns + 8, 30), kc = k01(f, sec, 34);
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i]! - v) * t);
  const pos = mix(mix(A.pos, B.pos, kb), C.pos, kc) as V3;
  const look = mix(mix(A.look, B.look, kb), C.look, kc) as V3;
  const fov = A.fov + (B.fov - A.fov) * kb + (C.fov - (A.fov + (B.fov - A.fov) * kb)) * kc;
  const ghost = kb * (1 - kc);
  // the engine at full speed: shown slowed for the eye, but every bang still flashes
  const th = f * 0.42;
  const flash = f >= bang && strokeOf(th) === 2 ? 1 - strokeK(th) : 0;
  return (
    <RoadWorld f={f} pose={{ pos, look, fov }} focus={kb < 0.5 ? [BOARD[0], 0.8, BOARD[2]] : [x + 0.12, 0.6, 0]}>
      <Milestone at={BOARD} yaw={0.35} top="चक्कर / मिनट" text={rpm} hit={kick(f, crank + 8, 18)} reveal={k01(f, full, 8)} />
      <group position={[0, 0.02 * kick(f, full, 14), 0]}>
        <Motorcycle at={[x, 0, 0]} f={f} roll={x} ghost={0.85 * ghost} engineGhost={ghost} glow={0.7 * flash} throttle={surge} pitch={0.05 * kick(f, full, 22)} label="SPLENDOR" />
        <group position={[x, 0, 0]}><BikeEngine f={f} th={th} o={ghost} flyK={1} spin={k01(f, turns, 12)} boom={0.8 * flash} heat={0.5} flyGlow={0.5 * flash} /></group>
      </group>
      <Puffs at={[x - 0.8, 0.34, 0.16]} f={f} on={0.6 + 0.4 * surge} />
    </RoadWorld>
  );
};
export default Payoff;

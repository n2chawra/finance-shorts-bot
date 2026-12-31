// Harm: "Back in the bedroom, the paint bubbles, the ceiling sags, and the bed is dragged off the soaked wall."
// The bedroom at noon, sun on the floor. "bedroom" water sheets down the whole wall by the wet corner; "paint" the
// paint swells into blisters down the wall; "ceiling" the camera goes up to a seam of the ceiling sagging into a wet
// belly that drips onto the floor; "bed" a man leans back and drags the bed away from the wall, then throws a towel down
// on the spreading puddle (he crouches and lays it flat); "soaked" the towel darkens as it soaks it up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { I, IceRoom } from "../../flat/home/icedam";
import { Wash } from "../../flat/home/light";
import { Shot, cam } from "./props";

const MAN = { top: "#3a7f5a", pants: "#3a4a6a", hair: "side", hairColor: "#2f2836", outfit: "tee" } as const;

const Harm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const be = m.at("bedroom", 35), pa = m.at("paint", 51), ce = m.at("ceiling", 77), bd = m.at("bed", 110), so = m.at("soaked", 152);
  const drag = m.lerp([bd - 2, bd + 26], [0, 130]);
  const crouch = m.lerp([bd + 26, bd + 40], [0, 1]);
  const soak = m.lerp([so - 4, so + 12], [0, 1]);
  const manX = m.lerp([be - 10, bd - 2], [I.streak - 60, I.bed.x + I.bed.w + 70]) - drag;
  const towelX = manX + 150;   // he crouches and lays the towel flat on the puddle in front of him
  const c = cam(m, [
    { f: 0, z: 1.05, cx: 560, cy: 1080 },
    { f: ce - 14, z: 1.6, cx: 680, cy: I.ceil + 260 },
    { f: bd - 18, z: 1.25, cx: 560, cy: 1220 },
  ], 36);
  return (
    <Stage p={p} bg="#efe3cf">
      <Shot c={c}>
        <IceRoom t={f} streak={1} soak={m.lerp([be - 8, be + 24], [0.3, 1])} bubbles={m.lerp([pa - 2, pa + 26], [0, 1])} sag={m.lerp([ce - 4, ce + 30], [0.1, 0.72])}
          puddle={m.lerp([0, m.end], [0.55, 1])} bed={drag} icicles={1} dam={1}
          over={<g>
            {f < bd - 4 ? <Actor x={manX} y={I.floor + 40} s={180} pose="walk" p={(f / 22) % 1} t={f} dir={-1} face="worried" look={[-1, 0.2]} {...MAN} />
              : f < bd + 26 ? <Actor x={manX} y={I.floor + 40 - 4 * Math.abs(Math.sin(f / 4))} s={180} pose="bail" p={1} hold="none" t={f} dir={-1} face="worried" look={[-1, 0.3]} {...MAN} />
              : <Actor x={manX + 20} y={I.floor + 40} s={180} pose="crouch" p={crouch} t={f} face="worried" look={[1, 0.6]} hold={crouch < 0.95 ? "towel" : "none"} {...MAN} />}
            {crouch > 0.9 ? <Alive x={towelX + 95} y={I.floor + 70} hit={so} idle={0} punch={0.1}>
              <path d={`M${towelX},${I.floor + 56} L${towelX + 190},${I.floor + 50} L${towelX + 200},${I.floor + 86} L${towelX - 8},${I.floor + 92} Z`} fill={`rgb(${Math.round(242 - 90 * soak)},${Math.round(209 - 80 * soak)},${Math.round(107 - 30 * soak)})`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              {[0, 1, 2].map((i) => <line key={i} x1={towelX + 30 + i * 60} y1={I.floor + 54} x2={towelX + 28 + i * 62} y2={I.floor + 90} stroke="#d9b24c" strokeWidth={5} />)}
            </Alive> : null}
          </g>} />
      </Shot>
      <Wash color="#fff4c8" o={0.1} from="top" />
    </Stage>
  );
};
export default Harm;

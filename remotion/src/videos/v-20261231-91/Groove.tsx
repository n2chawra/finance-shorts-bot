// Groove: "So while it was wet, a finisher ran a steel groover across it,"
// Yesterday, at the wet walk: "wet" a glossy sheen slides along the fresh slab; "finisher" he steps up on the verge
// with a walking groover on its long pole and a straight board drops onto the forms as his guide; "ran" he sets the
// steel tool down at the back edge and presses it in; "groover" he draws it across toward himself, stepping back, and
// a clean, deep groove opens behind the tool, wet slurry curling up along both its sides.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight, jointAt } from "../../flat/home/street";
import { Actor, actorHand, actorHead } from "../../flat/home/acting";
import { HardHat, cam, lp } from "./props";

const Groove: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const we = m.at("wet", 38), fi = m.at("finisher", 53), ra = m.at("ran", 61), gr = m.at("groover", 91);
  const u = lp(m, [ra + 4, gr, m.end], [0, 0.5, 1]);
  const board = lp(m, [fi - 8, fi + 6], [0, 1]);
  const [ax, ay] = jointAt(2, 0), [ex, ey] = jointAt(2, 1);
  const [bx, by] = jointAt(2, u);
  const press = lp(m, [ra - 2, ra + 6], [0, 1]);
  const set = lp(m, [fi - 6, ra], [0, 1]);         // the tool coming down onto the back edge
  const wx = lp(m, [0, fi - 6, ra, m.end], [140, 330, 360, 320]);
  const worker = { x: wx, y: 1322, s: 140, pose: (f < fi - 6 ? "walk" : "reach") as "walk" | "reach", p: f < fi - 6 ? undefined : 0.15 + 0.15 * set - 0.08 * u, t: f, top: "#f2a23a", pants: "#4a5a70", face: "neutral" as const };
  const [hx, hy] = actorHand(worker);
  const [kx, ky] = actorHead(worker);
  const tx = set < 1 ? hx + (bx - hx) * set + 120 * (1 - set) : bx, ty = set < 1 ? hy + (by - 60 - hy) * set + 60 * set * set : by - 6 * press;
  const c = cam(m, [{ f: 0, z: 1.12, cx: 520, cy: 1100 }, { f: fi - 6, z: 1.3, cx: 540, cy: 1140 }], 30);
  return (
    <Stage p={p} bg="#f6e0b8">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <FrontWalk t={f} wet={1} joints={0} forms={1} over={(
          <g>
            {/* the straight board across the slab, dropped on the forms as a guide */}
            <g opacity={board} transform={`translate(0 ${-50 * (1 - board)})`}>
              <line x1={ax + 50} y1={ay - 24} x2={ex + 50} y2={ey + 24} stroke="#b8874f" strokeWidth={30} />
              <line x1={ax + 50} y1={ay - 24} x2={ex + 50} y2={ey + 24} stroke={INK} strokeWidth={4} opacity={0.6} />
            </g>
            {/* the groove behind the tool, slurry curled up on both sides */}
            {u > 0.01 ? (
              <g>
                <line x1={ax - 20} y1={ay} x2={bx - 20} y2={by} stroke="#b9b6ae" strokeWidth={12} strokeLinecap="round" />
                <line x1={ax + 20} y1={ay} x2={bx + 20} y2={by} stroke="#b9b6ae" strokeWidth={12} strokeLinecap="round" />
                <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#33312e" strokeWidth={26} strokeLinecap="round" />
                <line x1={ax + 7} y1={ay} x2={bx + 7} y2={by} stroke="#d6d2ca" strokeWidth={4} />
              </g>
            ) : null}
            {/* "wet": a glossy sheen slides along the fresh slab */}
            <rect x={-200 + 1500 * m.lerp([0, we + 20], [0, 1])} y={1046} width={200} height={196} fill="#ffffff" opacity={0.3 * (1 - m.lerp([we + 14, we + 26], [0, 1]))} transform="skewX(-20)" />
            {/* the pole from his hands to the steel groover */}
            <path d={`M${hx},${hy} L${tx},${ty - 20}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
            <path d={`M${hx},${hy} L${tx},${ty - 20}`} stroke="#c9a15f" strokeWidth={8} strokeLinecap="round" />
            <Alive x={tx} y={ty} hit={ra} idle={0}>
              <g transform={`translate(${tx} ${ty})`}>
                <rect x={-80} y={-18} width={160} height={32} rx={8} fill="#c8ced6" stroke={INK} strokeWidth={5} />
                <rect x={-70} y={-14} width={70} height={8} rx={4} fill="#ffffff" opacity={0.65} />
                <path d="M-16,14 l16,18 l16,-18 z" fill="#8a9098" stroke={INK} strokeWidth={4} />
                {u > 0.02 && u < 0.99 ? [0, 1, 2].map((i) => <circle key={i} cx={-86 + 8 * Math.sin(f / 3 + i)} cy={-4 - 9 * ((f / 3 + i) % 3)} r={7} fill="#8d8a84" stroke={INK} strokeWidth={2} />) : null}
              </g>
            </Alive>
            <Actor {...worker} />
            <HardHat x={kx} y={ky - 28} s={140} />
          </g>
        )} />
        <StreetLight dusk={1} />
      </View>
    </Stage>
  );
};
export default Groove;

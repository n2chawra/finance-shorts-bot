// Build: "Asia's: the Maldives, {fact4}." The Indian Ocean below India: Asia tints on "Asia's" with the Maldives'
// beacon already rippling below the tip of India; on "Maldives" the camera dives onto the chain, and the coral atolls
// (rings of reef round turquoise lagoons, islets on the rim) surface one after another down the chain, each with a
// splash, then pulse as the area counts up; three chips on the shelf.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, rng } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { Ring } from "../../flat/life";
import { Lens, On, SEA, Spot, type LL } from "./props";

/** One coral atoll: a ring of pale reef round a turquoise lagoon with green islets on its rim. It surfaces on `k`
 * (rising from a splash ring), its lagoon shimmers while on screen, and it brightens on `hit`. */
const Atoll: React.FC<{ at: LL; k: number; t: number; i: number; glow: number }> = ({ at, k, t, i, glow }) => (
  <On at={at} draw={(x, y) => {
    if (k <= 0) return null;
    const r = rng(`atoll${i}`), rx = 44 + r() * 18, ry = 58 + r() * 22, s = Math.min(1.12, k), splash = Math.max(0, 1 - k) ;
    const isl = Array.from({ length: 6 }, () => r() * Math.PI * 2);
    return (
      <g>
        {splash > 0 ? <ellipse cx={x} cy={y} rx={rx * (1.8 - splash)} ry={ry * (1.8 - splash)} fill="none" stroke="#ffffff" strokeWidth={6} opacity={splash} /> : null}
        <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-12 + r() * 24})`}>
          <ellipse cx={4} cy={7} rx={rx + 8} ry={ry + 8} fill={INK} opacity={0.18} />
          <ellipse cx={0} cy={0} rx={rx + 6} ry={ry + 6} fill="#9fe3da" opacity={0.9} />
          <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="#4fc1c8" stroke="#f3ead0" strokeWidth={11} />
          <ellipse cx={-rx * 0.25} cy={-ry * 0.3 + Math.sin(t / 11 + i) * 4} rx={rx * 0.35} ry={ry * 0.12} fill="#ffffff" opacity={0.35 + 0.2 * glow} />
          {isl.map((a, j) => <ellipse key={j} cx={Math.cos(a) * rx} cy={Math.sin(a) * ry} rx={9} ry={6} fill="#3d9447" stroke={INK} strokeWidth={3} />)}
          {glow > 0 ? <ellipse cx={0} cy={0} rx={rx + 16} ry={ry + 16} fill="none" stroke="#ffe46b" strokeWidth={7} opacity={glow} /> : null}
        </g>
      </g>
    );
  }} />
);

const ATOLLS: LL[] = [[73.0, 6.9], [73.2, 5.8], [72.9, 4.9], [72.9, 2.95], [73.0, 2.0], [73.2, 0.5], [73.1, -0.6]];

const Maldives: React.FC<SceneProps> = (p) => (
  <Stage p={p} bg={SEA} vignette={0.3}>
    <Spot p={p} c={{
      from: { center: [77, 10], scale: 1700 }, to: { center: [73.25, 3.2], scale: 7600 }, zoomAt: "maldives", zoomDur: 32, early: true,
      name: "Maldives", flag: "Maldives", fill: "#d21034", nameAt: "maldives", contAt: "asia", cont: ["India", "Sri Lanka", "Pakistan", "China", "Myanmar", "Iran"], contFill: "#b0638c",
      mid: [73.4, 3.6], label: "MALDIVES", labelAt: [75.9, 3.3], signX: 330, signY: 640, chipAt: "chip", shelf: ["Vatican", "Nauru", "St. Kitts and Nevis"],
      extra: (m) => {
        const co = m.at("coral", 30), sp = m.at("specks", 40);
        return <g><On at={[73.3, 3.2]} draw={(x, y) => <Ring x={x} y={y} r={200} ry={560} k={m.lerp([co, co + 16], [0, 1])} hit={sp} color="#ffffff" width={8} seed="ml" />} />{ATOLLS.map((a, i) => <Atoll key={i} at={a} k={m.pop(co - 8 + i * 3)} t={m.t} i={i} glow={m.pulse(sp + i * 3, 7)} />)}{m.t >= sp - 6 ? <MapRoute via={[[73.6, 7.4], [73.45, 5.8], [73.3, 4.2], [73.25, 2.6], [73.4, 1.0], [73.3, -0.9]]} k={m.lerp([sp - 6, m.end], [0, 1], (x) => x)} color="#ffffff" width={6} dash
          mover={(x, y, a) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(1.7)`}><ellipse cx={6} cy={26} rx={40} ry={9} fill={INK} opacity={0.2} /><path d="M-34,-6 L30,-6 Q42,0 30,6 L-34,6 Z" fill="#ffffff" stroke={INK} strokeWidth={4} /><path d="M-4,-6 L-14,-40 L2,-40 L12,-6 Z M-4,6 L-14,40 L2,40 L12,6 Z" fill="#e8453c" stroke={INK} strokeWidth={4} /><path d="M-34,-6 L-42,-20 L-30,-20 L-24,-6 Z" fill="#e8453c" stroke={INK} strokeWidth={3} /><line x1={-6} y1={-30} x2={-6} y2={30} stroke={INK} strokeWidth={4} opacity={0.6} /></g>} /> : null}
          <Lens flag="Maldives" at={[73.46, 3.9]} x={260} y={1060} r={110} k={m.pop(m.at("maldives", 30) + 14)} t={m.t} seed={4} hit={sp + 4} /></g>;
      },
    }} />
  </Stage>
);
export default Maldives;

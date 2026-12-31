// Share: "Your dad pounds that post back down each spring, but dirt filled its hole, and the ice is back."
// The back yard in spring. "dad" a dad in a flannel shirt drives the tall post back down with a mallet; "spring" birds
// land on the rail as he steps back; "ice" close on the post's foot in the mud, a last glint of ice in the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, motion } from "../../flat/kit";
import { Actor, actorHand } from "../../flat/home/acting";
import { ThawFence } from "../../flat/home/frost";
import { Seabird } from "../../flat/nature";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const da = m.at("dad", 4), po = m.at("post", 25), sp = m.at("spring", 40), fi = m.at("filled", 70), ic = m.at("ice", 90);
  // the mallet: raised slowly (anticipation), brought down fast on the post's top, a short rest; the post sinks a
  // notch on each blow until "spring", then on "filled" it is shoved back up as the ice returns
  const STRIKE = 16, since = Math.max(0, f - da), n = Math.floor(since / STRIKE), u = (since % STRIKE) / STRIKE;
  const working = f >= da && f < sp;
  const swing = !working ? 0.15 : u < 0.6 ? Math.sin((u / 0.6) * Math.PI / 2) : u < 0.72 ? 1 - (u - 0.6) / 0.12 : 0;
  const blows = working ? n + (u >= 0.72 ? 1 : 0) : Math.floor(Math.max(0, sp - da) / STRIKE);
  const hit = working && u >= 0.72 && u < 0.85;
  const rise = 34 - Math.min(5, blows) * 4 + m.lerp([fi, fi + 14], [0, 18]);
  const a = { x: 560, y: 1200, s: 205, pose: "reach" as const, p: 0.75, t: f, top: "#b23b33", pants: "#3a4a6a", hair: "side" as const, hairColor: "#6b4a33", outfit: "shirt" as const };
  const [hx, hy] = actorHand(a);
  const c = cam(m, [{ f: 0, z: 1.6, cx: 640, cy: 1020 }, { f: sp - 2, z: 1.45, cx: 700, cy: 1000 }, { f: ic - 8, z: 1.75, cx: 700, cy: 1090 }], 30);
  return (
    <Stage p={p} bg="#bcd6ea">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <ThawFence t={f} melt={1} settle={0} rise={rise} mud={1}
          over={<g>
            <Actor {...a} face="neutral" />
            <Alive x={hx} y={hy} hit={da}>
              {(() => {
                // the handle runs from his hand to the post's top, where the head lands on each blow; raised, it swings back
                const tx = 720, ty = 1200 - 300 - rise - 30, L = Math.hypot(tx - hx, ty - hy), th = (Math.atan2(ty - hy, tx - hx) * 180) / Math.PI;
                return (
                  <g transform={`rotate(${th - 105 * swing} ${hx} ${hy})`}>
                    <line x1={hx} y1={hy} x2={hx + L} y2={hy} stroke={INK} strokeWidth={14} strokeLinecap="round" />
                    <line x1={hx} y1={hy} x2={hx + L} y2={hy} stroke="#b98a56" strokeWidth={7} strokeLinecap="round" />
                    <rect x={hx + L - 20} y={hy - 34} width={40} height={68} rx={6} fill="#5d6577" stroke={INK} strokeWidth={5} />
                  </g>
                );
              })()}
            </Alive>
            {f > sp ? <g><Seabird x={m.lerp([sp, sp + 24], [1100, 900])} y={m.lerp([sp, sp + 24], [700, 905])} s={0.5} t={f} land={m.lerp([sp + 14, sp + 24], [0, 1])} /></g> : null}
            {hit ? [0, 1, 2, 3].map((i) => <circle key={i} cx={720 + (i - 1.5) * 26} cy={1196 - 10 - 12 * (i % 2)} r={8} fill="#5a4636" opacity={0.8} />) : null}
            <Alive x={720} y={1196} hit={ic}>
              <ellipse cx={720} cy={1196} rx={14} ry={6} fill="#e9f6ff" opacity={m.lerp([ic, ic + 8], [0, 0.9]) * (0.6 + 0.4 * Math.sin(f / 4))} />
            </Alive>
          </g>} />
      </Shot>
      <Wash color="#fff2c8" o={0.12} from="top" />
    </Stage>
  );
};
export default Share;

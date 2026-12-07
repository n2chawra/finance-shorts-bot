// "So who drew it this way? Gerardus Mercator, a mapmaker who made it for sailors crossing the ocean." The camera swings
// north to the Low Countries; a map sheet unrolls on Flanders on "drew"; Mercator (his real head on our body) pops up
// beside it on his name and MERCATOR writes on; a quill draws the sheet's grid on "mapmaker"; a ship leaves the coast
// on "sailors" and heads into the open sea on "ocean" as the camera pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { At, GeoMap, NSEA, RUPELMONDE, SEA, Ship, between, mix } from "./props";


const WIDE = { center: [-2, 50] as [number, number], scale: 900 };

const Mercator: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dr = m.at("drew", 10), ge = m.at("gerardus", 30), me = m.at("mercator", 42), mm = m.at("mapmaker", 60), sa = m.at("sailors", 86), oc = m.at("ocean", 104);
  const cam = m.t < sa ? between({ center: [-6, 47], scale: 700 }, NSEA, m.lerp([0, ge + 6], [0, 1])) : between(NSEA, WIDE, m.lerp([sa, oc + 20], [0, 1]));
  const sheet = m.lerp([0, 14], [0, 1]);
  const grid = m.lerp([mm, mm + 30], [0, 1]);
  const ship = m.lerp([sa, m.end], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <GeoMap cam={cam} colors={{ Belgium: { fill: "#e8b04a", k: m.lerp([dr, dr + 12], [0.3, 1]), trace: m.lerp([dr, dr + 24], [0, 1]) } }}>
          <At ll={RUPELMONDE}>{(x, y) => (
            <g>
              {sheet > 0 ? (
                <g transform={`translate(${x + 40} ${y - 420})`}>
                  <rect x={0} y={0} width={360 * sheet} height={260} fill="#f4e6c4" stroke="#4a3218" strokeWidth={6} />
                  {grid > 0 ? [0, 1, 2, 3, 4, 5].map((i) => <line key={`v${i}`} x1={30 + i * 60} x2={30 + i * 60} y1={20} y2={20 + 220 * grid} stroke="#8a6a3a" strokeWidth={3} />) : null}
                  {grid > 0 ? [0, 1, 2, 3].map((i) => { const yy = 130 + Math.sign(i - 1.5) * Math.pow(Math.abs(i - 1.5), 1.4) * 52; return <line key={`h${i}`} x1={20} x2={20 + 320 * grid} y1={yy} y2={yy} stroke="#8a6a3a" strokeWidth={3} />; }) : null}
                  {grid > 0 && grid < 1 ? <g transform={`translate(${20 + 320 * grid} ${40 + 180 * grid}) rotate(30)`}><path d="M 0 0 L 12 -110 L 26 -104 Z" fill="#ffffff" stroke="#1d1a2b" strokeWidth={4} /></g> : null}
                </g>
              ) : null}
              <Char x={x - 60} y={y + 20 + m.wave(60, 3)} s={170 * Math.min(1, m.pop(ge))} photo="mercator" outfit="suit" top="#3a2e4a" armR={[mix(20, 70, grid), mix(10, 40, grid)]} />
              {m.t >= me ? <Txt x={x - 60} y={y + 110} size={58} fill="#ffffff" stroke="#1d1a2b">{"MERCATOR".slice(0, Math.ceil(8 * m.lerp([me, me + 14], [0, 1])))}</Txt> : null}
            </g>
          )}</At>
          <At ll={[3.2, 51.4]}>{(x0, y0) => <At ll={[-6, 51.5]}>{(x1, y1) => ship > 0 ? <Ship x={mix(x0, x1, ship)} y={mix(y0, y1, ship)} s={0.9} t={m.t} /> : null}</At>}</At>
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Mercator;

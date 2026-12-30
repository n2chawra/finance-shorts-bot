// Share: "So the kid who hops every line is skipping the spots it was told to crack."
// The walk on a sunny afternoon, the camera travelling with her: "kid" a kid with a backpack comes up the walk;
// "hops" she crouches and leaps a cut line with both feet, landing with a squash in the next square; "skipping" the
// next line, and the next, each hop on an arc; "told" as she clears the last line, the crack hidden under every line
// she skipped glows gold through the stone, one after another.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight, jointAt } from "../../flat/home/street";
import { Actor } from "../../flat/home/acting";
import { cam, lp } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ki = m.at("kid", 15), ho = m.at("hops", 30), sk = m.at("skipping", 66), cr = m.at("told", 96);
  // three hops, over joints 1, 2 and 3 (at the walk's middle row), the first on "hops"
  const J = [1, 2, 3].map((i) => jointAt(i, 0.6)[0]);
  const T = [ho - 4, Math.round((ho + sk) / 2) + 6, sk + 18];
  const H = 20;                                       // frames in the air
  const xs = [J[0]! - 260, J[0]! - 70, J[0]! + 70, J[1]! - 70, J[1]! + 70, J[2]! - 70, J[2]! + 70, J[2]! + 200];
  const ts = [0, T[0]!, T[0]! + H, T[1]!, T[1]! + H, T[2]!, T[2]! + H, m.end];
  const kx = lp(m, ts, xs);
  let air = 0, crouch = 0, land = 0;
  T.forEach((t0) => {
    const q = (f - t0) / H;
    if (q > 0 && q < 1) air = Math.sin(Math.PI * q);
    if (f > t0 - 6 && f <= t0) crouch = 1 - (t0 - f) / 6;
    if (q >= 1 && q < 1.35) land = 1 - (q - 1) / 0.35;
  });
  const ky = 1200 - 120 * air + 10 * crouch + 8 * land;
  const pose = air > 0.05 ? "run" : crouch > 0 || land > 0 ? "crouch" : "walk";
  const c = cam(m, [{ f: 0, z: 1.22, cx: 420, cy: 1060 }, { f: T[0]! + 4, z: 1.22, cx: 560, cy: 1060 }, { f: T[1]! + 4, z: 1.22, cx: 720, cy: 1060 }, { f: cr - 14, z: 1.08, cx: 800, cy: 1060 }], 36);
  return (
    <Stage p={p} bg="#cfe6f6">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <FrontWalk t={f} over={(
          <g>
            {[1, 2, 3].map((i, n) => {
              const g = lp(m, [cr - 4 + n * 6, cr + 4 + n * 6, m.end + 10], [0, 1, 0.6]);
              const [gx, gy] = jointAt(i, 0.5);
              return g > 0.01 ? <g key={i}><Glow x={gx} y={gy} r={56} ry={140} color="#ffd36b" o={0.8 * g} /></g> : null;
            })}
            <Alive x={kx} y={ky} hit={ki} idle={0}>
              <g transform={`translate(${kx} ${ky}) scale(${1 + 0.06 * land} ${1 - 0.08 * land}) translate(${-kx} ${-ky})`}>
                <Actor x={kx} y={ky} s={126} pose={pose} p={pose === "crouch" ? Math.max(crouch, land) : undefined} t={f} top="#e8505b" pants="#3b5b9a" hair="long" face="happy" hold="none" />
              </g>
            </Alive>
            <ellipse cx={kx} cy={1204} rx={60 - 24 * air} ry={10} fill="#1d1a2b" opacity={0.2} />
          </g>
        )} glowCracks={lp(m, [cr - 4, cr + 8, m.end + 10], [0, 1, 0.8])} />
        <StreetLight dusk={0.6} />
      </View>
    </Stage>
  );
};
export default Share;

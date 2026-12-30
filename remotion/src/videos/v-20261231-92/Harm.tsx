// Harm: "So it lifts, snapping the pipe from the house, while the man on the porch drags the picnic table clear."
// Back in the yard, wide: "lifts" the concrete box shoulders a foot out of the lawn, tilting (the harm, large); "snapping"
// the trench over the house's sewer pipe rips open and the pipe snaps at the tank's wall, what was in it pouring out;
// "man" a man runs down the porch steps; "drags" he hauls the picnic table back from the tilting tank.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Stage, View, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { FloorWater } from "../../flat/home/effects";
import { Clods, Gush, PicnicTable } from "../../flat/home/septic";
import { HOUSE_PIPE, SoakedYard, TANK, cam, flash } from "./props";

const Harm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const li = m.at("lifts", 18), sn = m.at("snapping", 25), hs = m.at("house", 50), ma = m.at("man", 80), dr = m.at("drags", 107), cr = m.at("clear", 135);
  const lift = 165 + m.lerp([li - 2, li + 22], [0, 105], (x) => 1 - Math.pow(1 - x, 2)) + 3 * Math.sin(f / 3.5);
  const tilt = -4 - m.lerp([li, li + 30], [0, 6]);
  const snap = m.lerp([sn, sn + 8], [0, 1]);
  const run = m.lerp([ma - 6, dr - 4], [0, 1]);
  const drag = m.lerp([dr, cr], [0, 1]);
  const manX = run < 1 ? 650 + 395 * run : 1045 + 90 * drag;
  const manY = run < 1 ? (run < 0.18 ? 970 + run * 120 : 990 + (run - 0.18) / 0.82 * 450) : 1440;
  const c = cam(m, [{ f: 0, z: 1.06, cx: 440, cy: 1100 }, { f: sn - 6, z: 1.18, cx: 300, cy: 1110 }, { f: ma - 14, z: 1.08, cx: 660, cy: 1170 }], 46);
  // where the sewer pipe breaks off at the tank's wall
  // the inlet stub on the tank's back wall (the kit's own pipe point), carried by the lift and the tilt
  const D = TANK.w * 0.36, px = TANK.x, py = TANK.y + D / 2 - lift, a = (tilt * Math.PI) / 180;
  const lx = TANK.x - TANK.w * 0.3 - px, ly = TANK.y - D / 2 + 6 - lift - py;
  const stub: [number, number] = [px + lx * Math.cos(a) - ly * Math.sin(a), py + lx * Math.sin(a) + ly * Math.cos(a)];
  const brk: [number, number] = [stub[0] + 30, stub[1] - 70];
  const gush = m.lerp([sn + 4, sn + 12], [0, 1]) * m.lerp([cr, m.end], [1, 0.6]);
  return (
    <Stage p={p} bg="#8e9aab">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SoakedYard t={f} rain={0.35} tank={{ lift, tilt, sod: 0, well: 1, open: 1.3, sheet: 1, pipe: { from: HOUSE_PIPE, k: m.lerp([li, sn + 6], [0.2, 1]), snap } }}
          over={<g>
            <Clods x={TANK.x} y={TANK.y - 60} p={m.lerp([li, li + 26], [0, 1], (x) => x)} n={9} spread={260} height={240} seed="harm-clods" />
            {/* "snapping": brown water bursts out of the broken pipe end */}
            {snap > 0.01 ? <g>
              <line x1={stub[0]} y1={stub[1]} x2={brk[0]} y2={brk[1]} stroke="#1d1a2b" strokeWidth={34} strokeLinecap="round" />
              <line x1={stub[0]} y1={stub[1]} x2={brk[0]} y2={brk[1]} stroke="#eef0ec" strokeWidth={22} strokeLinecap="round" />
              <path d={`M${brk[0] - 16},${brk[1] + 4} l8,-12 l8,8 l8,-12 l8,10`} fill="#eef0ec" stroke="#1d1a2b" strokeWidth={4} strokeLinejoin="round" />
            </g> : null}
            <Gush x={brk[0]} y={brk[1]} k={gush} t={f} spread={70} drop={120} up={30} jets={4} color="#7a6440" />
            {/* "house": what was in the pipe gushes out across the torn lawn */}
            <Alive x={180} y={1150} hit={hs}>
              <FloorWater x={190} y={1160} rx={190} ry={44} k={m.lerp([hs - 4, hs + 24], [0.15, 1])} t={f} seed="harm-gush" color="#7a6440" glint="#c9b48a" />
            </Alive>
            {/* the furrows its legs plough as he drags it */}
            {drag > 0 ? [-150, 150].map((dx) => <line key={dx} x1={800 + dx * 0.85} y1={1444} x2={800 + dx * 0.85 + 90 * drag} y2={1444} stroke="#4a3424" strokeWidth={12} strokeLinecap="round" />) : null}
            <Alive x={800 + 90 * drag} y={1300} hit={cr}>
              <PicnicTable x={800 + 90 * drag} y={1440 - m.pulse(cr + 3, 4) * 6} s={0.85} k={drag > 0 && drag < 1 ? 1 : 0} />
            </Alive>
            {f >= ma - 6 ? (
              <Actor x={manX} y={manY} s={run < 1 ? 110 + 30 * run : 140} pose={run < 1 ? "run" : "skid"} p={run < 1 ? undefined : 1} t={f}
                dir={run < 1 ? 1 : -1} face="worried" top="#4a6a8a" pants="#3b3f52" hair="cap" />
            ) : null}
          </g>} />
      </View>
      <Flash k={0.35 * flash(f, li + 2, 4)} />
    </Stage>
  );
};
export default Harm;

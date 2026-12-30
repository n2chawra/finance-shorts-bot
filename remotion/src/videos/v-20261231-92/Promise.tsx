// Promise: "Under the torn lawn is tons of concrete, and for years, full, it never moved."
// The same yard from standing height, the box still rising: "lawn" the torn sod rolls further back like a rug off its
// wet shoulder; "concrete" the whole top is out, muddy water sheeting off it; "full" the stepping stones beside it tip and
// the patio slab cracks up at its corner; "moved" the camera pulls wide: a man on the back steps grabs the dog by its
// collar and pulls it back from the heaving lawn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, INK, Stage, View, motion } from "../../flat/kit";
import { Grade } from "../../flat/home/light";
import { Actor, actorHand } from "../../flat/home/acting";
import { Dog, SoakedYard, cam, flash } from "./props";

const Promise_: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const un = m.at("under", 10), la = m.at("lawn", 26), co = m.at("concrete", 50), fu = m.at("full", 89), mo = m.at("moved", 112);
  const lift = 108 + m.lerp([un - 2, un + 8], [0, 14]) + m.lerp([un + 8, m.end], [0, 40]) + 3 * Math.sin(f / 4);
  const open = 1 + m.lerp([la, la + 22], [0, 0.55]);
  const sheet = Math.max(m.pulse(un + 6, 10), m.lerp([co - 4, co + 8], [0.4, 1]));
  const tip = m.lerp([fu, fu + 14], [0, 1]);
  const grab = m.lerp([mo - 8, mo + 4], [0, 1]), pull = m.lerp([mo + 2, mo + 20], [0, 1]);
  // "years": the same yard on a dry summer day years ago, the tank buried flat under the lawn, only its two lids
  // showing, the sprinkler ticking over it; "moved": back to today, wide, the man pulling the dog clear
  const yr = fu - 16, now = mo - 4, past = f >= yr && f < now;
  const c = past
    ? { zoom: 1.04 + 0.0015 * (f - yr), cx: 420, cy: 1120 }
    : cam(m, [{ f: 0, z: 1.16, cx: 330, cy: 1200 }, { f: la, z: 1.16, cx: 360, cy: 1170 }, { f: now, z: 1.02, cx: 520, cy: 1080 }], f >= now ? 16 : 22);
  const man = { x: 690 + 40 * pull, y: 986, s: 118, pose: "crouch" as const, p: 0.3 + 0.7 * grab, t: f, dir: -1 as const, face: "worried" as const, top: "#4a6a8a", pants: "#3b3f52", hair: "cap" as const };
  const [hx, hy] = actorHand({ ...man, p: 1 });
  const stones = [[600, 1232, 72, -14], [566, 1384, 92, 18]] as const;
  return (
    <Stage p={p} bg="#8e9aab">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {past ? <SoakedYard t={f} rain={0} grey={0} tank={{ lift: 0, tilt: 0, sod: 1, well: 0, open: 0 }}
          over={<g>
            {/* the sprinkler on the summer lawn, its arc of spray sweeping over the buried tank */}
            <rect x={690} y={1330} width={14} height={40} fill="#59606e" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 7 }, (_, i) => { const a = -150 + 120 * (0.5 + 0.5 * Math.sin((f - yr) / 8)) + i * 3; const r = 120 + i * 40; return <circle key={i} cx={697 + r * Math.cos((a * Math.PI) / 180)} cy={1330 + r * 0.6 * Math.sin((a * Math.PI) / 180)} r={7} fill="#dff2ff" opacity={0.85} data-probe="skip" />; })}
            <Grade color="#ffcf8a" k={0.22} />
          </g>} /> :
        <SoakedYard t={f} rain={0.3} tank={{ lift, tilt: -4, sod: 0, well: 1, open, sheet }}
          under={<g>
            {/* "full": the stepping stones beside it tip up out of the mud, the patio's corner cracks and lifts */}
            {stones.map(([x, y, r, a], i) => (
              <g key={i}>
                <ellipse cx={x} cy={y} rx={r + 10} ry={r * 0.34} fill="#3a2a1e" opacity={0.9 * tip} />
                <g transform={`translate(${-10 * tip} ${-14 * tip}) rotate(${a * tip} ${x} ${y})`}>
                  <ellipse cx={x} cy={y + 10} rx={r} ry={r * 0.28} fill="#7d766a" stroke={INK} strokeWidth={5} opacity={tip} />
                  <ellipse cx={x} cy={y} rx={r} ry={r * 0.28} fill="#bdb5a6" stroke={INK} strokeWidth={5} />
                </g>
              </g>
            ))}
            <g transform={`translate(0 ${-16 * tip})`} opacity={tip > 0.01 ? 1 : 0}>
              <path d="M378,1142 L418,1060 L480,1142 Z" fill="#cfc7b8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <rect x={376} y={1142} width={104} height={16 * tip} fill="#9b9284" stroke={INK} strokeWidth={4} />
            </g>
            {tip > 0.01 ? <path d="M418,1060 L440,1090 L432,1112 L480,1142" fill="none" stroke={INK} strokeWidth={5} /> : null}
          </g>}
          over={<g>
            <Alive x={hx} y={hy} hit={mo}>
              <g transform={`translate(${hx - 30} 986) scale(-0.72 0.72)`}>
                <Dog x={0} y={0} t={f} pull={pull} />
              </g>
            </Alive>
            <Actor {...man} />
          </g>} />}
      </View>
      <Flash k={0.5 * Math.max(flash(f, yr, 3), flash(f, now, 3))} />
    </Stage>
  );
};
export default Promise_;

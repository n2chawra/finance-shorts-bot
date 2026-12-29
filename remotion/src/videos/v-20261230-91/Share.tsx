// Share: "When your daughter hears that hum in a storm, it's the house bailing itself out."
// The kitchen of the same house at night, rain on the window over the sink: on "daughter" a girl in pajamas holds her
// glass under the tap; on "hum" she stops still and the water in her glass trembles in rings, the pendant lamp quivering;
// on "storm" lightning flashes in the window; on "bailing" the camera comes to the window, where the sump's pipe throws a
// thick arc of water out onto the lawn in the rain.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, INK, Stage, View, motion } from "../../flat/kit";
import { Kitchen, KitchenLight, K } from "../../flat/home/kitchen";
import { Actor, actorHand } from "../../flat/home/acting";
import { Rain } from "../../flat/nature";
import { Jet, Spray } from "../../flat/home/effects";
import { cam } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dau = m.at("daughter", 4), hum = m.at("hum", 30), storm = m.at("storm", 50), bail = m.at("bailing", 70);
  const girl = { x: 820, y: K.floor + 60, s: 175, pose: "reach" as const, p: m.lerp([0, dau + 10], [0.4, 1]), t: f, dir: -1 as const, hold: "none" as const };
  const [hx, hy] = actorHand(girl);
  const shiver = m.lerp([hum, hum + 6], [0, 1]);
  const w = K.win;
  const gush = m.lerp([bail - 4, bail + 8], [0.45, 1]);
  const c = cam(m, [{ f: 0, z: 1.12, cx: 620, cy: 960 }, { f: hum, z: 1.34, cx: 700, cy: 980 }, { f: bail, z: 1.3, cx: 540, cy: 560 }], 26);
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Kitchen t={f} snow={0} faucet={{ run: m.lerp([dau, dau + 8], [0, 1]) * (1 - m.lerp([hum - 6, hum], [0, 1])) }} hours={3.4} />
        {/* outside the window: the dark lawn, the rain */}
        <defs><clipPath id="v91-win"><rect x={w.x} y={w.y} width={w.w} height={w.h} /></clipPath></defs>
        <g clipPath="url(#v91-win)">
          <rect x={w.x} y={w.y + w.h * 0.6} width={w.w} height={w.h * 0.4} fill="#30452f" />
          <Rain x={w.x - 30} y={w.y - 30} w={w.w + 60} h={w.h + 60} t={f} k={1} slant={0.3} />
        </g>
        <Actor {...girl} outfit="tee" top="#e58fb3" pants="#c9a0dc" hair="bun" face="neutral" look={[-1, -0.2 - 0.3 * shiver]} />
        {/* her glass, the water in it trembling in rings with the hum */}
        <Alive x={hx} y={hy + 10} hit={hum}><g transform={`translate(${hx - 30 + 1.5 * shiver * Math.sin(f * 3.1)} ${hy - 86})`}>
          <path d="M0,0 L60,0 L52,100 L8,100 Z" fill="#dff0ff" opacity={0.55} stroke={INK} strokeWidth={5} />
          <rect x={6} y={30 + 3 * shiver * Math.sin(f * 2.5)} width={48} height={66} fill="#5fc0ff" opacity={0.75} />
          {[0, 1, 2].map((i) => { const u = (f / 5 + i / 3) % 1; return <ellipse key={i} cx={30} cy={32} rx={4 + 22 * u} ry={2 + 5 * u} fill="none" stroke="#ffffff" strokeWidth={3} opacity={shiver * (1 - u)} />; })}
        </g></Alive>
        <KitchenLight night={0.85} moon={0.6} lamp={0.45 + 0.05 * shiver * Math.sin(f * 2.7)} />
        {/* the sump's pipe on the back wall outside, throwing water onto the lawn (bright: after the light) */}
        <g clipPath="url(#v91-win)">
          <rect x={w.x + 20} y={w.y + w.h * 0.3} width={22} height={w.h * 0.32} fill="#d9dcd6" stroke={INK} strokeWidth={4} />
          <Jet x={w.x + 40} y={w.y + w.h * 0.62} angle={12} reach={260 * gush} drop={70} w={26} k={gush} t={f} />
          <Spray x={w.x + 40 + 250 * gush} y={w.y + w.h * 0.8} angle={-90} spread={70} reach={60} k={gush * 0.8} t={f} />
        </g>
      </View>
      <Flash k={0.5 * m.pulse(storm + 2, 4)} color="#dfe8ff" />
    </Stage>
  );
};
export default Share;

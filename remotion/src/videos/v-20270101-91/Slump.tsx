// Slump: "No. Dirt slumps into the hole under it, so it climbs higher every winter."
// The ground round the fence post in the thaw. "dirt" the post's foot hangs over an empty pocket where the ice was;
// "slumps" wet loose dirt slides down into it; "climbs" winters pass, the post rising a notch each time.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { F, FrostGround } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

const Slump: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const di = m.at("dirt", 4), sl = m.at("slumps", 24), ho = m.at("hole", 40), cl = m.at("climbs", 60), wi = m.at("winter", 80);
  const winters = Math.max(0, Math.min(3, Math.floor((f - cl) / 12) + 1));
  const lift = 48 + (f > cl ? winters * 16 : 0);
  const px = 700;
  const c = cam(m, [{ f: 0, z: 1.6, cx: px, cy: F.ground + 300 }, { f: sl, z: 1.5, cx: px, cy: F.ground + 320 }, { f: cl - 2, z: 1.3, cx: px - 20, cy: F.ground + 140 }], 20);
  return (
    <Stage p={p} bg="#5a4636">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <rect x={-200} y={F.ground - 1400} width={1480} height={1400} fill="#bcd6ea" />
        <rect x={-200} y={F.ground - 260} width={1480} height={240} fill="#8fae7a" opacity={0.5} />
        {[-120, 160, 440, 980, 1220].map((x) => <rect key={x} x={x - 16} y={F.ground - 260} width={32} height={260} fill="#a77b4c" stroke="#1d1a2b" strokeWidth={5} />)}
        <line x1={-200} y1={F.ground - 200} x2={1280} y2={F.ground - 200} stroke="#a77b4c" strokeWidth={14} />
        <line x1={-200} y1={F.ground - 90} x2={1280} y2={F.ground - 90} stroke="#a77b4c" strokeWidth={14} />
        <rect x={-200} y={F.ground - 40} width={1480} height={40} fill="#7aa860" />
        <Alive x={px} y={F.ground + 300} hit={cl}>
          <FrostGround t={f} post={{ x: px, lift, void: m.lerp([di - 4, di + 8], [0.4, 1]), slump: (m.lerp([sl, sl + 12], [0, 0.6]) + m.lerp([ho, ho + 8], [0, 0.4])) * (f > cl ? 0 : 1) }} freeze={m.lerp([wi - 2, wi + 16], [20, 220])} thaw={m.lerp([wi - 2, wi + 16], [1, 0])} />
        </Alive>
      </Shot>
      <Wash color="#fff2c8" o={0.1} from="top" />
    </Stage>
  );
};
export default Slump;

// "River boat or plane? Which would you pick? Either way, today you can't drive into Iquitos." Iquitos alone in the jungle again: a river boat
// pops up on the left and a plane on the right, each with a pick box; the camera pulls back over the jungle; the car rolls
// up to the red barrier again; the city's lights glow and IQUITOS writes on, the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, Txt, View, motion } from "../../flat/kit";
import { HOOK_WIDE, HookMap } from "./Hook";
import { IQUITOS, Plane, RiverBoat, mix, on } from "./props";

const NEAR = on(IQUITOS, 12500, 180);

const Pick: React.FC<{ x: number; y: number; k: number; label: string; children: React.ReactNode }> = ({ x, y, k, label, children }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q}) translate(${-x} ${-y})`}>
      <Block x={x - 170} y={y - 150} w={340} h={300} fill="#f4e6c4" r={24} />
      {children}
      <Txt x={x} y={y + 115} size={52} fill="#3a2a1a">{label}</Txt>
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const rv = m.at("river", 0), pl = m.at("plane", 12), ei = m.at("either", 24), dr = m.at("drive", 40), pk = m.at("pick", 20), iq = m.at("iquitos", 54);
  const f = mix(NEAR, HOOK_WIDE, m.lerp([ei - 4, ei + 18], [0, 1]));
  const out = 1 - m.lerp([ei, ei + 12], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)} cy={960 + m.wave(120, 6)}>
        <HookMap t={m.t} f={f} peru={1} lights={m.lerp([iq - 6, iq + 8], [0.6, 1])} name={m.lerp([iq, iq + 14], [0.3, 1])} crowd={1}
          car={m.lerp([dr - 18, dr + 8], [0, 1])} stop={m.lerp([dr + 6, iq + 10], [0, 1])} blink={m.t >= dr ? (Math.floor((m.t - dr) / 7) % 2 === 0 ? 1 : 0) : 0} flag={1} />
      </View>
      <g opacity={out}>
        <Pick x={310} y={420} k={m.pop(rv, 11) * (1 + 0.1 * m.pulse(pk + 3, 6))} label="BOAT"><RiverBoat x={310} y={410} s={130} t={m.t} dir={-1} /></Pick>
        <Pick x={760} y={420} k={m.pop(pl, 11) * (1 + 0.1 * m.pulse(pk + 5, 6))} label="PLANE"><Plane x={760} y={360} s={110} angle={-12 + 4 * Math.sin(m.t / 9)} /></Pick>
      </g>
    </Stage>
  );
};
export default Loop;

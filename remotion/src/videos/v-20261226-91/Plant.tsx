// Plant: "Not even close: it's {fact3} plain water, and the treatment plant is built for the last sliver."
// "even" the thought cloud bursts and the main pours into a giant glass; "its" the glass's gauge drops in and rolls to
// the percentage as the glass fills with water, a thin brown band settling at its bottom; "plain" the water clears and
// shines; "plant" the camera pulls back: the glass stands in the treatment plant, its round tanks turning behind;
// "built" the tanks light and a TREATMENT PLANT sign drops onto the building; "last" close on the brown band, ringed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Block, Glow, INK, Ring, Sign, Stage, Ticker, View, motion } from "../../flat/kit";
import { Clarifier, Pipe, Soil } from "../../flat/house";
import { Chevrons, cam } from "./props";

type Params = { fig?: { water?: string } };

const Plant: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const water = (p.beat.params as Params).fig?.water ?? "";
  const even = m.at("even", 20), its = m.at("its", 38), plain = m.at("plain", 92), plant = m.at("plant", 137), built = m.at("built", 156), last = m.at("last", 183), sliver = m.at("sliver", 192);
  const c = cam(m, [{ f: 0, z: 1.15, cx: 540, cy: 900 }, { f: plant - 14, z: 0.9, cx: 560, cy: 900 }, { f: last - 16, z: 1.25, cx: 540, cy: 1150 }], 34);
  const fill = m.lerp([even + 2, plain], [0, 1]);
  const burst = m.lerp([even - 6, even + 8], [0, 1]);
  const clear = m.lerp([plain, plain + 16], [0, 1]);
  const gx = 540, gy = 1260, gw = 380, gh = 560;
  const top = gy - gh * 0.92 * fill;
  const band = 10 + 8 * m.lerp([last, last + 8], [0, 1]);
  const PIPE: [number, number][] = [[-500, 520], [440, 520], [440, 640]];
  const pour = fill > 0 && fill < 1;
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <rect x={-500} y={-300} width={2100} height={1000} fill="#a8dcf5" />
        <Soil x={-500} y={700} w={2100} h={1400} t={f} seed="pl91" />
        <rect x={-500} y={690} width={2100} height={600} fill="#7cc06a" />
        {/* the plant's building */}
        <Block x={880} y={420} w={380} h={280} fill="#d8d2c6" shadow="right" />
        {[0, 1, 2].map((i) => <Block key={i} x={910 + i * 110} y={470} w={70} h={70} fill="#bfe8ff" shadow={false} sw={5} />)}
        <Block x={1150} y={300} w={50} h={130} fill="#9aa3b2" shadow="right" sw={5} />
        <Clarifier x={240} y={830} r={250} t={f} glow={m.lerp([built, built + 10], [0, 1])} />
        <Clarifier x={900} y={800} r={170} t={f + 40} glow={m.lerp([built + 6, built + 16], [0, 1])} />
        <Sign x={890} y={700} text="TREATMENT PLANT" w={420} h={90} pole={150} k={m.pop(built - 4)} out={last - 22} />
        <Pipe points={PIPE} w={70} k={1} flow={2} t={f} round={30} />
        <Chevrons pts={PIPE} k={1} t={f} speed={0.5} n={5} size={34} />
        {/* the pour from the main into the glass */}
        {pour ? <rect x={428} y={660} width={24} height={Math.max(0, top - 660)} fill="#7fc6f2" stroke={INK} strokeWidth={4} /> : null}
        {/* the giant glass of what arrives */}
        <path d={`M${gx - gw / 2},${gy - gh} L${gx - gw * 0.42},${gy} L${gx + gw * 0.42},${gy} L${gx + gw / 2},${gy - gh} Z`} fill="#eaf6ff" stroke={INK} strokeWidth={7} />
        {fill > 0 ? <path d={`M${gx - gw * 0.42 - (gw * 0.08 * (gy - top)) / gh},${top + Math.sin(f / 5) * 4} L${gx - gw * 0.42},${gy - 5} L${gx + gw * 0.42},${gy - 5} L${gx + gw * 0.42 + (gw * 0.08 * (gy - top)) / gh},${top - Math.sin(f / 5) * 4} Z`}
          fill={clear > 0.5 ? "#7cc8f5" : "#a9c9c4"} opacity={0.92} /> : null}
        {clear > 0 ? <rect x={gx - gw * 0.3} y={top + 20} width={30} height={(gy - top) * 0.7} rx={14} fill="#ffffff" opacity={0.45 * clear} /> : null}
        {fill > 0.15 ? <rect x={gx - gw * 0.42 + 4} y={gy - 6 - band} width={gw * 0.84 - 8} height={band} fill="#7a5a2a" /> : null}
        <Glow x={gx} y={gy - gh / 2} r={gw * 0.6} color="#ffffff" o={0.12 + 0.2 * clear} />
        <Ticker x={gx - 220} y={gy - gh - 200} w={440} h={170} label="PLAIN WATER" value={water} from={water.replace(/[0-9]/g, "0")} at={its + 8} roll={30} k={m.pop(its)} hit={plain} color="#7fd0ff" />
        <Ring x={gx} y={gy - 12} r={190} ry={44} k={m.lerp([last, last + 14], [0, 1])} color="#ffd84a" width={10} hit={sliver} />
        {/* the cloud bursting */}
        {burst < 1 ? <g opacity={1 - burst} transform={`translate(540 ${640}) scale(${1 + 0.8 * burst})`}>{[[-180, 0, 120], [0, -60, 150], [180, 0, 120], [0, 60, 150]].map(([x, y, r], i) => <Ball key={i} x={x!} y={y!} r={r!} fill="#ffffff" sw={6} />)}</g> : null}
      </View>
    </Stage>
  );
};
export default Plant;

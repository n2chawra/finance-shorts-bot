// Dharwad: "और सबसे पुराना, कर्नाटक का धारवाड़ पेड़ा, {fact1} में।" A light sweeps the map on "सबसे", a gold rosette
// flips over Karnataka on "पुराना", Karnataka paints and lifts highest on "कर्नाटक", the peda tag's year pops on "धारवाड़".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Txt, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { At, F, FillBeat, PIN } from "./props";

const Rosette: React.FC<{ x: number; y: number; k: number; flip: number; hit?: number }> = ({ x, y, k, flip, hit }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.5}>
      <g transform={`translate(${x} ${y}) scale(${Math.max(0.05, Math.abs(Math.cos((1 - flip) * Math.PI)))} 1)`}>
        <path d="M-40 40 L-70 150 L-20 120 L0 160 L20 120 L70 150 L40 40 Z" fill="#c0392b" stroke="#1d1d2b" strokeWidth={5} />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={Math.cos((i / 16) * Math.PI * 2) * 84} cy={Math.sin((i / 16) * Math.PI * 2) * 84} r={24} fill="#f5c542" stroke="#1d1d2b" strokeWidth={4} />)}
        <circle cx={0} cy={0} r={86} fill="#ffd84a" stroke="#1d1d2b" strokeWidth={6} />
        <Txt x={0} y={4} size={46} fill="#1d1d2b" weight={800}>सबसे</Txt>
        <Txt x={0} y={50} size={30} fill="#1d1d2b" weight={800} deco>पुराना</Txt>
      </g>
    </Alive>
  );
};

const Dharwad: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sb = m.at("sabse", 2), pr = m.at("purana", 12), kt = m.at("karnataka", 26);
  const sweep = m.lerp([sb, sb + 24], [-200, 1300]);
  return (
    <FillBeat p={p} before={["West Bengal", "Madhya Pradesh", "Bihar", "Telangana", "Andhra Pradesh", "Goa", "Tamil Nadu"]} keys={[[0, F.south], ["karnataka", F.karnataka]]}
      extra={() => ({ Karnataka: { fill: "#8fbf3f", paint: m.lerp([kt, kt + 14], [0, 1]), from: PIN.Karnataka, lift: m.lerp([kt, kt + 12], [0.1, 0.7]), trace: m.lerp([kt, kt + 20], [0, 1]) } })}
      items={[{ state: "Karnataka", at: "karnataka", tagAt: "dharwad", figKey: "year", fallback: 26, dish: "peda", dishAt: "dharwad", ddx: -200, ddy: 160, dx: 200, dy: 120 }]}
      children={() => <At at={[76.2, 13.6]}>{(x, y) => <Rosette x={x} y={y - 60} k={m.pop(pr - 2, 8)} flip={m.lerp([pr, pr + 14], [0, 1])} hit={kt + 4} />}</At>}
      over={() => (sweep > -150 && sweep < 1250 ? <rect data-probe="skip" x={sweep - 120} y={0} width={240} height={1920} fill="#fff6d0" opacity={0.18} /> : null)}
    />
  );
};
export default Dharwad;

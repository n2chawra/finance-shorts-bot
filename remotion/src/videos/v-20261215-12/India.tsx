// "India, which then took in today's Pakistan, Bangladesh and Myanmar." Close on South Asia inside the red, framed so all
// four places fit with room for their flags. The region stays ONE red fill (no inner border, so no disputed line is
// drawn); today's countries are only marked by flags on poles. "India": India's flag springs up on its pole with a
// thud ring; "then": the red pulses and glows across the whole region; "Pakistan", "Bangladesh", "Myanmar": each flag
// springs up on its name, the camera drifting east with the names and easing in a little.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, ImpactRing, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapLabel } from "../../flat/map";
import { EMap, Empire, On, SEA } from "./props";

const FW = 170, FH = 113, POLE = 210;

const India: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const indA = m.at("india", 11), th = m.at("then", 26), pk = m.at("pakistan", 50), bd = m.at("bangladesh", 76), mm = m.at("myanmar", 97);
  const cam = { center: [81 + m.lerp([pk - 6, mm + 8], [0, 1.5]), 22] as [number, number], scale: 1380 + m.lerp([0, m.end], [0, 160]) };
  const Pole: React.FC<{ at: [number, number]; f: number; left?: boolean; children: React.ReactNode }> = ({ at, f, left, children }) => (
    <On at={at} draw={(x, y) => {
      const k = m.pop(f, 9, 160);
      if (k <= 0) return null;
      const since = m.t - f;
      // the pole rises from the ground with overshoot; the flag unfurls after it and keeps waving (follow-through)
      const rise = Math.min(1.08, k);
      const unfurl = m.lerp([f + 4, f + 14], [0.1, 1]);
      const wave = Math.sin((m.t + x * 0.05) / 6) * (4 + 6 * Math.exp(-Math.max(0, since - 10) / 20));
      const dir = left ? -1 : 1;
      return <g>
        <ImpactRing x={x} y={y} r={46} p={Math.min(1, Math.max(0, since / 16))} flat={0.35} color="#ffffff" />
        <ellipse cx={x} cy={y + 4} rx={26} ry={8} fill="#1d1a2b" opacity={0.3} />
        <g transform={`translate(${x} ${y}) scale(1 ${rise})`}>
          <line x1={0} y1={0} x2={0} y2={-POLE} stroke="#1d1a2b" strokeWidth={12} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={-POLE} stroke="#d9c7a0" strokeWidth={5} strokeLinecap="round" />
          <g transform={`translate(${dir * 3} ${-POLE + 4}) scale(${dir * unfurl} 1) skewY(${wave})`}>
            <rect x={3} y={3} width={FW} height={FH} fill="#1d1a2b" opacity={0.25} />
            {children}
          </g>
          <circle cx={0} cy={-POLE} r={10} fill="#f2b134" stroke="#1d1a2b" strokeWidth={4} />
        </g>
      </g>;
    }} />
  );
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008) + 0.02 * m.pulse(th + 3, 8)}>
        <EMap cam={cam}>
          <Empire k={1} hit={th} />
          <On at={[80, 22]} draw={(x, y) => <Glow x={x} y={y} r={420} color="#ff8a6a" o={0.45 * m.pulse(th + 6, 14)} />} />
          <Pole at={[78.5, 21]} f={indA}><FlagArt name="India" x={0} y={0} w={FW} h={FH} /></Pole>
          <Pole at={[69.5, 29]} f={pk}><FlagArt name="Pakistan" x={0} y={0} w={FW} h={FH} /></Pole>
          <Pole at={[90.2, 24.6]} f={bd}><FlagArt name="Bangladesh" x={0} y={0} w={FW} h={FH} /></Pole>
          <Pole at={[96.5, 16.5]} f={mm} left><FlagArt name="Myanmar" x={0} y={0} w={FW} h={FH} /></Pole>
          <MapLabel at={[78.5, 19.3]} text="INDIA" size={56} k={m.pop(indA + 6)} />
          <MapLabel at={[69.5, 27.3]} text="PAKISTAN" size={50} k={m.pop(pk + 4)} />
          <MapLabel at={[93.4, 33.4]} text="BANGLADESH" size={46} k={m.pop(bd + 4)} />
          <MapLabel at={[96.5, 14.8]} text="MYANMAR" size={50} k={m.pop(mm + 4)} />
        </EMap>
      </View>
    </Stage>
  );
};
export default India;

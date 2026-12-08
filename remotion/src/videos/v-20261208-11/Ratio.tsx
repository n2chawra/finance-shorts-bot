// "That makes Chile {ratio_ratio} longer than it is wide: a ribbon, not a block." Square tiles exactly as wide as the
// strip stamp along it one by one to the far tip; the times sign stamps over the US; the strip ripples like a ribbon;
// a chunky block outline flashes and is crossed out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Stamp } from "../../flat/life";
import { ChileShape, Map, OVER_US, SEA, US, US_NAME, mix, num, useSidewaysTips } from "./props";

type Params = { fig?: { ratio?: string } };

const Tiles: React.FC<{ n: number; k: number; first: number }> = ({ n, k, first }) => {
  const { c, west, east } = useSidewaysTips();
  const cnt = Math.max(1, Math.round(n));
  const s = (east - west) / cnt;
  return (
    <g>
      {Array.from({ length: cnt }).map((_, i) => {
        const q = i === 0 ? first : Math.max(0, Math.min(1, k * cnt - i + 1));
        if (q <= 0) return null;
        const sc = 0.6 + 0.4 * Math.min(1, q);
        const x = west + i * s + s / 2;
        return <rect key={i} x={x - (s * sc) / 2 + 2} y={c[1] - (s * sc) / 2} width={s * sc - 4} height={s * sc} fill={i % 2 ? "#fff2b0" : "#ffd166"} opacity={0.85} stroke="#3a2a1a" strokeWidth={3} />;
      })}
    </g>
  );
};

const Block: React.FC<{ k: number; x: number }> = ({ k, x }) => {
  if (k <= 0) return null;
  const { c, west, east } = useSidewaysTips();
  const side = Math.sqrt((east - west) * 40);
  const cx = (west + east) / 2 + 0 * x, cy = c[1] - side * 0.75 - 40;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill="none" stroke="#3a2a1a" strokeWidth={8} strokeDasharray="22 12" />
      {x > 0 ? <g stroke="#d8323c" strokeWidth={16} strokeLinecap="round">
        <line x1={cx - side * 0.45} y1={cy - side * 0.45} x2={cx - side * 0.45 + side * 0.9 * Math.min(1, x)} y2={cy - side * 0.45 + side * 0.9 * Math.min(1, x)} />
        <line x1={cx + side * 0.45} y1={cy - side * 0.45} x2={cx + side * 0.45 - side * 0.9 * Math.min(1, x)} y2={cy - side * 0.45 + side * 0.9 * Math.min(1, x)} />
      </g> : null}
    </g>
  );
};

const Ratio: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const th = m.at("that", 2), ma = m.at("makes", 10), ch = m.at("chile", 20), lo = m.at("longer", 40), wi = m.at("wide", 56), ri = m.at("ribbon", 72), bl = m.at("block", 86);
  const f = mix({ center: [-96.5, 38.6], scale: 1900 }, US, m.lerp([lo, lo + 24], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ [US_NAME]: { fill: "#a9c1e2", k: 1 } }}>
          <g transform={`translate(0 ${Math.sin(m.t / 4) * 6 * m.pulse(ri, 26)})`}><ChileShape /></g>
          <Tiles n={num(fig.ratio)} k={m.lerp([ma, lo + 14], [0, 1])} first={m.pop(th)} />
          <MapLabel at={[OVER_US[0] - 4, OVER_US[1] + 3.2]} text="CHILE" size={58} hit={ch} />
          <Block k={m.pop(bl - 4)} x={m.lerp([bl + 4, bl + 14], [0, 1])} />
        </Map>
      </View>
      <Stamp x={540} y={1250} text={`${fig.ratio ?? ""} LONGER`} size={72} k={m.pop(wi - 4)} hit={wi} rot={-6} />
    </Stage>
  );
};
export default Ratio;

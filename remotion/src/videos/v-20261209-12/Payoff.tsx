// Payoff: "Monaco would bring just {fact3} of land, smaller than many airports." Monaco close on the Riviera, traced in
// its flag, lifting off the coast; a sign drops with its area; an airport (runways, taxiways, terminal) drops beside it,
// its fence bigger than Monaco, and a small plane rolls down the runway.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alive, Sign } from "../../flat/life";
import { Map, Rooftops, SEA } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { monaco?: string } }).fig ?? {};
  const mo = m.at("monaco", 2), br = m.at("bring", 10), ju = m.at("just", 20), la = m.at("land", 30), sm = m.at("smaller", 40), ai = m.at("airports", 52);
  const ax = 560, ay = 1040, aw = 420, ah = 300;
  const plane = m.lerp([ai, m.end], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([0, sm], [1.08, 1.0])}>
        <Map w={p.tl.width} h={p.tl.height} center={[7.42, 43.735]} scale={650000} only={["France", "Italy", "Monaco"]}
          colors={{ Monaco: { fill: "#ce1126", k: 1, flag: "Monaco", trace: m.lerp([mo, mo + 16], [0, 1]), lift: m.lerp([br, br + 10], [0, 0.6]) } }}>
          <Rooftops k={1} seed="pay" />
          <MapLabel at={[7.42, 43.752]} text="MONACO" size={54} hit={mo} />
        </Map>
        <Sign x={330} y={560} text={fig.monaco ?? ""} size={72} w={380} h={130} pole={140} k={m.pop(mo)} hit={m.t < la ? ju : la} />
        <Alive x={ax + aw / 2} y={ay + ah / 2} k={m.pop(sm)} hit={ai} seed="airport" shadow={aw}>
          <rect x={ax} y={ay} width={aw} height={ah} rx={10} fill="#b9c79a" stroke={INK} strokeWidth={STROKE} strokeDasharray="18 10" />
          <rect x={ax + 30} y={ay + 60} width={aw - 60} height={44} fill="#55575f" stroke={INK} strokeWidth={4} />
          <rect x={ax + 30} y={ay + 190} width={aw - 60} height={44} fill="#55575f" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={ax + 50 + i * 38} y={ay + 80} width={22} height={5} fill="#ffffff" />)}
          {Array.from({ length: 9 }, (_, i) => <rect key={`b${i}`} x={ax + 50 + i * 38} y={ay + 210} width={22} height={5} fill="#ffffff" />)}
          <rect x={ax + 150} y={ay + 118} width={120} height={58} rx={6} fill="#e8eef5" stroke={INK} strokeWidth={4} />
          <line x1={ax + 120} y1={ay + 104} x2={ax + 120} y2={ay + 190} stroke="#7a7c84" strokeWidth={14} />
          <line x1={ax + 300} y1={ay + 104} x2={ax + 300} y2={ay + 190} stroke="#7a7c84" strokeWidth={14} />
          <g transform={`translate(${ax + 50 + (aw - 100) * plane} ${ay + 82})`}>
            <path d="M -26 0 L 26 0 M 0 -22 L 4 22 M -22 -8 L -22 8" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" />
            <path d="M -26 0 L 26 0 M 0 -22 L 4 22 M -22 -8 L -22 8" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          </g>
        </Alive>
      </View>
    </Stage>
  );
};
export default Payoff;

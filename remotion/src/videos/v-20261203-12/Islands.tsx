// "France gets the strangest new shape of all: its islands in the Caribbean, the Indian Ocean and the Pacific each
// spread out into a new piece of France." The world map: French flags pop up on far islands; dotted lines run out from
// France to them; the Caribbean, Indian Ocean and Pacific islands swell with land in France's flag, each on its name.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { FR_CARIB, FR_INDIAN, FR_PACIFIC, Map, On, Pole, Rings, mix, type LL } from "./props";

const PARIS: LL = [2.35, 48.85];

const Islands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fr = m.at("france", 2), sc = m.at("strangest", 14), sh = m.at("shape", 30), is = m.at("islands", 44), ca = m.at("caribbean", 60), io = m.at("indian", 76), pa = m.at("pacific", 96), sp = m.at("spread", 112), pi = m.at("piece", 136); const ev = sp;
  const f = mix({ center: [-30, 5], scale: 240 }, { center: [-160, -15], scale: 330 }, m.lerp([pa - 6, pa + 24], [0, 1]));
  const grow = (at: number) => Math.min(1, m.lerp([at, at + 16], [0, 0.6]) + m.lerp([sp, sp + 20], [0, 0.4]));
  const fk = (at: number) => Math.max(m.lerp([at + 6, at + 18], [0, 1]), m.lerp([ev, ev + 12], [0, 1]));
  const groups: { pts: LL[]; at: number; id: string; label: LL }[] = [
    { pts: FR_CARIB, at: ca, id: "c", label: [-58, 21.5] }, { pts: FR_INDIAN, at: io, id: "i", label: [62, -30] }, { pts: FR_PACIFIC, at: pa, id: "p", label: [-146, -28] },
  ];
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} lon0={-30} colors={{ France: { fill: "#3f6fb5", k: m.lerp([fr, fr + 10], [0.4, 1]), flag: "France", trace: m.lerp([fr, fr + 26], [0, 1]) } }}>
          {groups.map((g) => g.pts.map((pt, i) => <MapRoute key={`${g.id}${i}`} via={[PARIS, pt]} k={m.lerp([sc + i * 2, sc + 24 + i * 2], [0, 1]) * (1 - m.lerp([ev, ev + 12], [0, 0.7]))} color="#fff6c8" width={4} />))}
          {groups.map((g) => <Rings key={g.id} id={`fr${g.id}`} pts={g.pts} look={{ dots: m.lerp([is, is + 10], [0, 1]), land: grow(g.at), flag: "France", flagK: fk(g.at), glow: m.pulse(g.at, 14) }} />)}
          {groups.map((g) => <On key={`f${g.id}`} at={g.pts[0]!} draw={(x, y) => <Pole x={x} y={y - 6} flag="France" k={m.pop(sh + (g.id === "c" ? 0 : g.id === "i" ? 4 : 8), 10)} t={m.t} s={0.8} />} />)}
          {m.t < pa - 6 ? <MapLabel at={[-62, 25]} text="CARIBBEAN" size={46} k={m.pop(ca, 12)} /> : null}
          {m.t < pa - 6 ? <MapLabel at={[52, -32]} text="INDIAN OCEAN" size={46} k={m.pop(io, 12)} /> : null}
          <MapLabel at={[-150, -3]} text="PACIFIC" size={50} k={m.pop(pa + 10, 12)} />
          {groups.map((g) => <MapLabel key={`l${g.id}`} at={g.label} text="FRANCE" size={46} k={m.pop(pi + (g.id === "c" ? 0 : g.id === "i" ? 3 : 6), 10)} />)}
        </Map>
      </View>
    </Stage>
  );
};
export default Islands;

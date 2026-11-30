// "The rest were small kingdoms and duchies: Piedmont with Sardinia, Parma, Modena, Tuscany, and the Two Sicilies down
// south." Small crowns pop over the pieces; each state lifts, traces and writes its name on its own word; the camera
// slides down the boot to the south.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BOOT, Crown, Map, Old, On, ORDER, STATES, mix, type StateId, type StateLook } from "./props";

const WORDS: [StateId, string][] = [["piedmont", "piedmont"], ["sardinia", "sardinia"], ["parma", "parma"], ["modena", "modena"], ["tuscany", "tuscany"], ["south", "sicilies"]];

const Pieces: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ki = m.at("rest", 4), pi = m.at("piedmont", 30), tu = m.at("tuscany", 90), si = m.at("sicilies", 120), so = m.at("south", 140);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1 }; });
  for (const [id, w] of WORDS) {
    const a = m.at(w, 0);
    st[id] = { k: 1, lift: m.lerp([a, a + 8], [0, 1]), trace: m.lerp([a, a + 20], [0, 1]), glow: m.pulse(a + 4, 10) };
  }
  const N: { center: [number, number]; scale: number } = { center: [9.6, 43.0], scale: 6200 };
  const f = mix(mix(BOOT, N, m.lerp([pi - 4, pi + 18], [0, 1])), { center: [12.6, 42.7], scale: 3500 }, m.lerp([si - 8, si + 10], [0, 1]));
  const lab = (id: StateId, w: string, size = 52) => {
    const a = m.at(w, 0);
    const wideK = m.lerp([si - 8, si + 10], [0, 1]);
    const pos: Partial<Record<StateId, [number, number]>> = wideK > 0.5 ? { piedmont: [7.45, 45.5], parma: [10.05, 44.85], modena: [11.15, 44.3], tuscany: [11.0, 43.5], south: [15.7, 40.3] } : { piedmont: [7.7, 45.35], parma: [9.85, 45.0], modena: [10.95, 44.25] };
    return <MapLabel key={id} at={pos[id] ?? STATES[id].at} text={STATES[id].label} size={size} k={m.pop(a, 12)} type={m.lerp([a, a + 8], [0, 1])} />;
  };
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          {(["piedmont", "parma", "tuscany", "south"] as StateId[]).map((id, i) => (
            <On key={id} at={STATES[id].at} draw={(x, y) => <Crown x={x} y={y - 70} s={64} k={m.pop(ki + i * 4, 12) * (1 - m.lerp([pi - 4, pi + 4], [0, 1]))} />} />
          ))}
          {WORDS.map(([id, w]) => lab(id, w, id === "south" ? 52 : 46))}
          <MapLabel at={[12.0, 46.2]} text="AUSTRIA" size={46} k={1} />
          <MapLabel at={[12.9, 42.6]} text="THE POPE" size={46} k={m.lerp([tu, tu + 12], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Pieces;

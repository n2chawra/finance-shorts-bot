// "China adds only about {fact5} of the river's water. Most of the rest falls as rain over Laos, Thailand and Cambodia."
// A small stream pours in from China; a sign shows China's share, a jar filling a little; rain clouds roll in over the
// south and rain falls into the river; Laos, Thailand and Cambodia glow under the rain in turn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Cloud, Map, On, River, Signpost, mix, type Frame } from "./props";

const A: Frame = { center: [101.5, 20.5], scale: 2700 };
const B: Frame = { center: [103.5, 16.3], scale: 2700 };
const CLOUDS: { at: [number, number]; ev: string }[] = [{ at: [102.3, 19.6], ev: "laos" }, { at: [101.6, 16.4], ev: "thailand" }, { at: [104.6, 13.4], ev: "cambodia" }];
type Params = { fig?: { share?: string } };

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ch = m.at("china", 2), on = m.at("only", 14), wa = m.at("water", 30), re = m.at("rest", 56), ra = m.at("rain", 76);
  const la = m.at("laos", 96), th = m.at("thailand", 106), ca = m.at("cambodia", 118);
  const f = mix(A, B, m.lerp([re - 4, re + 24], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={{
          China: { fill: "#de2910", k: m.lerp([ch, ch + 10], [0.2, 0.8]) },
          Laos: { fill: "#002868", k: 0.2 + 0.6 * m.lerp([la, la + 10], [0, 1]), flag: m.t >= la ? "Laos" : undefined },
          Thailand: { fill: "#a51931", k: 0.2 + 0.6 * m.lerp([th, th + 10], [0, 1]), flag: m.t >= th ? "Thailand" : undefined },
          Cambodia: { fill: "#032ea1", k: 0.2 + 0.6 * m.lerp([ca, ca + 10], [0, 1]), flag: m.t >= ca ? "Cambodia" : undefined },
        }}>
          <River t={m.t} width={10 + 8 * m.lerp([ra, ra + 30], [0, 1])} glow={Math.max(m.pulse(Math.round(m.fps * 1.8), 14), m.pulse(wa + 4, 12))} />
          {CLOUDS.map((c, i) => <On key={c.ev} at={c.at} draw={(x, y) => <Cloud x={x} y={y - 120} s={170} k={m.lerp([re + i * 5, re + i * 5 + 14], [0, 1])} t={m.t + i * 11} />} />)}
        </Map>
      </View>
      <Signpost x={520} y={640} w={560} text={`CHINA ${fig.share ?? ""}`} size={58} k={m.pop(on, 11)} flag="China" />
    </Stage>
  );
};
export default Share;

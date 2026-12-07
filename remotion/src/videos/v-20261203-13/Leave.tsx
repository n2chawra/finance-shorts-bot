// "It keeps just {keep}. Almost everyone else has to pack up and leave." Close on India: most of its crowd dims and only
// a few stay lit as the KEEPS sign counts; the rest turn orange, suitcases pop up across the country, and on "leave"
// the crowd pours out over the borders and coasts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Case, Crowd, INDIA_F, INDIA_PEOPLE, Map, On, Sign, mix, type LL } from "./props";

type Params = { fig?: { keep?: string } };
const CASES: LL[] = [[77, 27], [74, 20], [86, 23], [79, 13], [82, 18], [75, 25], [89, 25], [77, 16]];

const Leave: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const keep = (p.beat.params as Params).fig?.keep ?? "";
  const it = m.at("it", 2), ke = m.at("keeps", 8), ju = m.at("just", 14), al = m.at("almost", 44), pa = m.at("pack", 66), le = m.at("leave", 76);
  const f = mix(INDIA_F, { center: [82, 18], scale: 700 }, m.lerp([al, le + 24], [0, 1]));
  const lit = 1 - 0.97 * m.lerp([it, ke + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.04 + m.wave(70, 0.008)}>
        <Map f={f} india="#f6a04d" detail="50m">
          <Crowd pts={INDIA_PEOPLE} s={16 * Math.pow(f.scale / 1350, 0.5)} t={m.t} lit={Math.max(0.03, lit)} dim={m.lerp([al, al + 10], [0.2, 0.85])} away={m.lerp([le, le + 50], [0, 1])} spread={700} tint={m.t >= al ? undefined : undefined} />
          {CASES.map((c, i) => <On key={i} at={c} draw={(x, y) => <Case x={x} y={y - 10 * m.pulse(pa + i * 2 + 6, 8)} s={44} k={m.pop(pa + i * 2, 12) * (1 - m.lerp([le + 10, le + 30], [0, 1]))} c={["#7a4a2a", "#2f6fb0", "#c0563a"][i % 3]} />} />)}
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={420} label="INDIA KEEPS" value={countText(keep, m.lerp([ju, ju + 30], [0, 1]))} k={m.pop(ke, 12)} pulse={m.pulse(al, 10)} w={520} />
      </svg>
    </Stage>
  );
};
export default Leave;

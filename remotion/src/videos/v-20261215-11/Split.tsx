// "Estonia to Kazakhstan: the real one split apart into {fact2} separate countries." It opens where the hook's camera
// landed, on the same red land. "Estonia": the camera eases to the Baltic, Estonia traces round in its flag and its flag
// springs up; "Kazakhstan": the camera glides south-east down the red land to the steppe and Kazakhstan does the same;
// "split": with a flash the red cracks into its fifteen pieces, which drift apart and each turns its own colour as the
// camera pulls out; "separate": the other thirteen flags spring up one after another on their pieces; "countries": a
// sign with the count drops in at the top.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Sign, SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { NAMES, Flags, PMap, SEA, Shards, Soviet, WEST, WHOLE, camMix, type Cam } from "./props";
import { HOOK_END } from "./Hook";

type Params = { fig?: { count?: string } };

const START = camMix(WHOLE, WEST, HOOK_END);
const EST: Cam = { center: [27, 57.5], scale: START.scale * 1.6 };
const KAZ2: Cam = { center: [64, 47], scale: START.scale * 1.6 };
export const WIDE: Cam = { center: [80, 59], scale: 690 };

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const count = (p.beat.params as Params).fig?.count ?? "";
  const es = m.at("estonia", 10), kz = m.at("kazakhstan", 28), sp = m.at("split", 74), se = m.at("separate", 107), co = m.at("countries", 116);
  const cam = camMix(camMix(camMix(START, EST, m.lerp([es - 6, es + 12], [0, 1])), KAZ2, m.lerp([kz - 4, kz + 22], [0, 1])), WIDE, m.lerp([sp, sp + 26], [0, 1]));
  const apartK = m.pop(sp, 9, 120);
  const apart = 0.09 * apartK;
  const shattered = m.t >= sp;
  const named = [...(m.t >= es ? ["Estonia"] : []), ...(m.t >= kz ? ["Kazakhstan"] : [])];
  const kOf = (i: number) => (i === 0 ? m.pop(es + 4) : i === 12 ? m.pop(kz + 4) : m.pop(se + (i > 12 ? i - 1 : i) * 1.6));
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.35}>
        <View zoom={1.02 + m.wave(80, 0.01)}>
          <PMap cam={cam} colors={shattered ? {} : {
            Estonia: { fill: "#4891d9", k: m.lerp([es, es + 6], [0, 1]), flag: "Estonia", trace: m.lerp([es, es + 16], [0, 1]) },
            Kazakhstan: { fill: "#00afca", k: m.lerp([kz, kz + 6], [0, 1]), flag: "Kazakhstan", trace: m.lerp([kz, kz + 20], [0, 1]) },
          }}>
            {shattered ? <Shards apart={apart} own={m.lerp([sp + 2, sp + 22], [0, 1])} lift={apartK} /> : <Soviet red={1} names={NAMES.filter((n) => !named.includes(n))} />}
            <Flags kOf={kOf} s={0.56} apart={shattered ? apart : 0} />
            <MapLabel at={[25.5, 57.6]} text="ESTONIA" size={50} k={m.pop(es + 2)} hit={es + 12} out={kz + 6} />
            <MapLabel at={[67, 46]} text="KAZAKHSTAN" size={54} k={m.pop(kz + 2)} hit={kz + 14} out={sp} />
          </PMap>
          <Sign x={540} y={720} text={count ? `${count} COUNTRIES` : ""} size={62} k={m.pop(co)} hit={co + 12} />
        </View>
        <Flash k={m.pulse(sp + 1, 5) * 0.35} />
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Split;

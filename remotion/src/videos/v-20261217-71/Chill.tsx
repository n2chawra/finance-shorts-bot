// Chill: "पहले सारे डिब्बे एक ठंडे टैंक में मिलते हैं, फिर टैंकर से डेयरी।"
// The society's chilling room. "डिब्बे": a worker tips the farmers' cans one after another into the steel dump trough, each
// can's own cream band showing through it, the milk pouring in a stream; the pipe carries it into the bulk cooler; "ठंडे":
// the cooler's front half fades away and its jacket glows cold blue, frost on the pipes; "टैंक": the camera glides in, the
// stirrer turning and the milk swirling into one, the green germ dots slowing; "टैंकर": cut to the highway at sunrise, the
// insulated tanker driving toward the camera and past it to the dairy.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BMC, BulkCooler, kick, mat, MilkCan, MilkTanker, Rod } from "../../three/daylight/dairy";
import { Person } from "../../three/daylight/models";
import type { V3 } from "../../three/daylight/stage";
import { camAt, ChillWorld, CutFlash, k01, RoadWorld } from "./props";

const TR: V3 = [-2.75, 1.0, 1.0];
const CANS = [{ z: 0.82, cream: 0.16 }, { z: 1.0, cream: 0.05 }, { z: 1.18, cream: 0.11 }];

const Chill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cans = m.at("डिब्बे", 27);
  const cold = m.at("ठंडे", 47);
  const tank = m.at("टैंक", 55);
  const truck = m.at("टैंकर", 89);
  if (f < truck) {
    const pose = camAt(f, [
      { at: 0, pos: [-4.4, 2.1, 4.9], look: [-2.2, 1.2, 0.8], fov: 44 },
      { at: cans, pos: [-4.3, 2.4, 5.2], look: [-1.8, 1.3, 0.5], fov: 44 },
      { at: tank, pos: [-1.39, 3.46, 6.21], look: [0.1, 1.3, 0], fov: 44 },
    ], 20);
    const steel = mat("trough", "#d4d8dc", 0.22, 0.92);
    // the worker pours one can at a time: up, held pouring, set down; the next follows
    const win = (i: number) => cans - 28 + i * 14;
    const tipOf = (i: number) => k01(f, win(i), 5) * (1 - k01(f, win(i) + 12, 3));
    const now = Math.max(0, Math.min(CANS.length - 1, Math.floor((f - win(0)) / 14)));
    return (
      <ChillWorld f={f} pose={pose} focus={f < tank ? [-2.6, 1.2, 1.0] : [0, BMC.y, 0]}>
        <BulkCooler f={f} cut={k01(f, cold, 12)} level={0.4 + 0.3 * k01(f, cans, 50)} stir={f * 0.12} cold={k01(f, cold, 14)} germs={1 - k01(f, tank, 30)} pour={f >= cans && f < truck ? 1 : 0} hit={cold} />
        {/* the dump trough on legs and its pipe to the cooler's inlet */}
        <mesh position={[TR[0], TR[1] - 0.18, TR[2]]} castShadow material={steel}><boxGeometry args={[0.9, 0.36, 0.62]} /></mesh>
        <mesh position={[TR[0], TR[1] - 0.02, TR[2]]} material={mat("troughmilk", "#f8f7f1", 0.35)}><boxGeometry args={[0.82, 0.02, 0.54]} /></mesh>
        {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[TR[0] + sx * 0.4, 0.33, TR[2] + sz * 0.26]} material={steel}><cylinderGeometry args={[0.025, 0.025, 0.66, 8]} /></mesh>))}
        <mesh position={[TR[0] + 0.7, 0.98, TR[2]]} castShadow material={steel}><boxGeometry args={[0.5, 0.04, 0.7]} /></mesh>
        <Rod a={[TR[0], 0.62, TR[2]]} b={[TR[0], 0.62, 0]} r={0.05} m={steel} />
        <Rod a={[TR[0], 0.62, 0]} b={[-BMC.len / 2 - 1.2, 0.62, 0]} r={0.05} m={steel} />
        <Rod a={[-BMC.len / 2 - 1.2, 0.62, 0]} b={[-BMC.len / 2 - 1.2, BMC.y + BMC.r + 0.2, 0]} r={0.05} m={steel} />
        {CANS.map((c, i) => {
          const live = i === now;
          const a = 1.35 * (live ? tipOf(i) : 0);
          const s = 0.95;
          const base: V3 = live ? [TR[0] + 0.62, 1.0, 1.0] : [TR[0] + 1.5 + (i - now) * 0.32, 0, 0.35 + 0.05 * i];
          const rot = (x: number, y: number): V3 => [base[0] + (x * Math.cos(a) - y * Math.sin(a)) * s, base[1] + (x * Math.sin(a) + y * Math.cos(a)) * s, base[2]];
          const mouth = rot(0, 0.63);
          const pouring = live && a > 1.0;
          return (
            <group key={i}>
              <MilkCan at={base} s={s} see={live ? 0.75 : 0} cream={c.cream} milk={live ? 0.8 - 0.55 * k01(f, win(i) + 4, 8) : 0.8} tip={a} hit={live ? kick(f, win(i), 10) : 0} />
              {pouring && <mesh position={[mouth[0] - 0.02, (mouth[1] + TR[1]) / 2, base[2]]} material={mat("canpour", "#fbfaf4", 0.3, 0, 0.95)}><cylinderGeometry args={[0.035, 0.045, Math.max(0.05, mouth[1] - TR[1]), 10]} /></mesh>}
              {live && f < win(CANS.length - 1) + 16 && (
                <Person feet={[TR[0] + 1.2, 0, 1.0]} yaw={Math.PI} shirt="#f4f6f7" lean={0.12 + 0.1 * tipOf(i)}
                  hands={[rot(0.02, 0.55), rot(0.19, 0.2)].map((h, j) => [h[0], h[1], h[2] + (j ? 0.14 : -0.14)] as V3) as [V3, V3]} />
              )}
            </group>
          );
        })}
      </ChillWorld>
    );
  }
  const g = f - truck;
  const x = -7 + g * 0.24;
  // the camera stands ahead of the tanker by the road and turns with it as it comes on and drives past
  const pose = { pos: [4.5 + g * 0.04, 2.6, 11.5] as V3, look: [x + 1.2, 1.8, -1.8] as V3, fov: 44 };
  return (
    <>
      <RoadWorld f={f} pose={pose}>
        <MilkTanker at={[x, 0, -1.8]} roll={g * 0.24} label="MILK" text="दूध" />
      </RoadWorld>
      <CutFlash f={f} at={truck} />
    </>
  );
};
export default Chill;

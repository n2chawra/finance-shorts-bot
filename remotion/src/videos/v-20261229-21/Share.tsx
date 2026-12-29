// Share: "That uncle who can never back a trailer up the driveway would love this plane."
// At the edge of the air base by the perimeter fence, a pickup tries to back a trailer through a narrow gate, the
// Galaxy beyond. "uncle": the pickup starts reversing toward the gate, its driver looking back; "trailer": the trailer
// swings the wrong way and jack-knifes; "driveway": the pickup stops, pulls forward and straightens out to try again;
// "plane": the camera pulls back over the fence: beyond it the Galaxy's trucks roll straight out of its open tail.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Galaxy, GAL, rampToes } from "../../three/Galaxy";
import { ArmyTruck, PerimeterFence, Pickup, PICKUP, UtilityTrailer } from "../../three/Convoy";
import { anchors, camKeys, Dawn3D, IllTag, k01, keys, onRamps, travelled } from "./props";

const FENCE_Z = 36;
const GATE: [number, number] = [-27.2, -22.8];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const uncle = m.at("uncle", 4);
  const trailer = m.at("trailer", 16);
  const driveway = m.at("driveway", 34);
  const plane = m.at("plane", 50);
  // the pickup faces away from the gate (+z) and backs toward it (-z); it stops and pulls forward on "driveway"
  const pz = keys(f, [[uncle - 2, 50], [driveway, 46.6], [driveway + 30, 49.5]]);
  const jack = keys(f, [[uncle, 0.05], [trailer - 2, 0.15], [trailer + 18, 0.85], [driveway + 6, 0.85], [driveway + 34, 0.25]]);
  const steer = keys(f, [[uncle, 0], [trailer, -0.35], [driveway + 4, 0.3], [driveway + 30, 0]]);
  const roll = 50 - pz;
  const look = keys(f, [[uncle - 4, 0], [uncle + 8, 1.2], [driveway + 6, 1.2], [driveway + 16, 0]]);
  const toes = rampToes(1);
  const s = travelled(f, () => 0.16);
  const A = anchors(1);
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />} line={60}>
      <Camera3D keys={camKeys(p, A)} seed="v2921-share" />
      <Focus at={f < plane ? A.trailer!.look : A.beyond!.look} range={f < plane ? 10 : 60} />
      <PerimeterFence position={[0, 0, FENCE_Z]} x0={-70} x1={50} gap={GATE} />
      <group position={[-25, 0, pz]} rotation-y={-Math.PI / 2}>
        <Pickup roll={-roll} steer={steer} reverse={f < driveway ? 1 : 0} turn={look} />
        <group position={PICKUP.hitch} rotation-y={jack}>
          <UtilityTrailer roll={-roll} />
        </group>
      </group>
      <Galaxy f={f} kneel={1} visor={1} ramp={1} aft={1} aftRamp={1} bayLit={1} hit={[plane]} />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = GAL.rearX + 6 - i * 11 - s;
        if (x < -70) return null;
        const r = onRamps(x, 1);
        return ([1, -1] as const).map((sd) => (
          <group key={`${i}${sd}`} position={[x, r.y, sd * 1.4]} rotation-z={r.pitch}>
            <ArmyTruck rotation-y={Math.PI} roll={-x} />
          </group>
        ));
      })}
      <Label3D at={[toes.rear - 10, 1.2, 1.4]} offset={[-2, 4, 4]} text="STRAIGHT OUT" start={plane - 4} px={54} color="#7dffb0" dot={0.12} />
      <Label3D at={[-25, 2.2, pz - 5]} offset={[3.5, 1.6, 1.5]} text="JACK-KNIFE" start={trailer + 12} end={driveway + 20} px={50} color={TECH.amber} dot={0.08} />
    </Dawn3D>
  );
};
export default Share;

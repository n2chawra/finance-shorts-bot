// Floor: "until its cargo floor sits at truck-bed height, and that tank never has to back out."
// Beside the lifted nose, a flatbed truck backed up to the open front, the tank beside it. "cargo": the side of the body
// behind the nose cuts away and the long floor glows; "floor": the jet settles its last bit and the floor lands level
// with the truck bed; "truck-bed": the front ramp lowers flat onto the bed, a cyan level line runs from the bed into the
// bay and the height pole's ring lands on its mark; "tank": the tank's gun swings toward the open nose; "back": the
// camera pulls out over the whole jet, the skin turns glassy and a dashed path draws from the nose straight through and
// out of the tail (the promise the tunnel beat keeps).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Galaxy, GAL, rampDown } from "../../three/Galaxy";
import { Abrams, ArmyTruck, HeightPole, TRUCK } from "../../three/Convoy";
import { POLE } from "./Hook";
import { KNEEL_END } from "./Kneel";
import { anchors, BED_MARK, DashPath, Dawn3D, floorAt, IllTag, k01, keys, shot, Strip } from "./props";

/** The front ramp's 0..1 value that holds it level (bridging to a truck bed). */
export const rampLevel = (kneel: number) => (Math.PI / 2) / (Math.PI / 2 + rampDown(GAL.frontRamp, kneel));

const Floor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cargo = m.at("cargo", 4);
  const floor = m.at("floor", 12);
  const bed = m.at("truck_bed", 24);
  const tank = m.at("tank", 44);
  const back = m.at("back", 58);
  const kneel = keys(f, [[floor - 2, KNEEL_END], [floor + 18, 1]]);
  const ramp = rampLevel(1) * k01(f, bed - 2, 18);
  const fy = floorAt(kneel);
  const A = anchors(1);
  // from the kneel's last framing, one glide round to the side of the open front: the cargo floor, the ramp and the
  // flatbed in profile, so floor and truck bed meet on one line; on "back" it rises out over the whole jet for the path.
  const FRONT: [number, number, number] = [36.5, 3.8, 1.5];
  const cam = [
    shot([10, 5.2, 0], [1, 0.16, 0.72], 82, 0),
    shot(FRONT, [0.3, 0.1, 1], 46, 30),
    shot(FRONT, [0.28, 0.1, 1], 42, tank - 8),
    shot([4, 3, 0], [0.75, 0.95, 0.75], 112, p.beat.frames),
  ];
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />}>
      <Camera3D keys={cam} seed="v2921-floor" />
      <Focus at={f < tank ? FRONT : A.whole!.look} range={f < tank ? 24 : 60} />
      <Galaxy f={f} kneel={kneel} visor={1} ramp={ramp} cut={k01(f, cargo - 2, 10) > 0.05 ? [12, 30] : null} bayLit={1} see={0.7 * k01(f, back, 18)} hit={[floor, bed]} />
      <ArmyTruck bed="flat" position={[GAL.front + GAL.frontRamp + 0.1 + TRUCK.len / 2 - 0.2, 0, 0]} color="#8a8560" />
      <HeightPole position={POLE} mark={BED_MARK} ring={floorAt(kneel)} h={4.5} />
      <Abrams position={[44, 0, 7.5]} rotation-y={Math.PI} turret={0.7 * (1 - k01(f, tank - 2, 16))} />
      <Strip a={[GAL.front + GAL.frontRamp + 4.5, TRUCK.bedY + 0.05, 1.3]} b={[10, fy + 0.05, 1.3]} k={k01(f, bed, 16)} color="#5fe3ff" w={0.3} />
      <Label3D at={[GAL.front + GAL.frontRamp + 2, TRUCK.bedY, 1.3]} offset={[1.5, 2.4, 2]} text="TRUCK BED" start={bed + 4} end={back + 6} px={50} color="#5fe3ff" dot={0.12} />
      <Label3D at={[20, fy, 2.5]} offset={[-1, 3.2, 2]} text="CARGO FLOOR" start={cargo + 6} end={back + 6} px={50} color={TECH.amber} dot={0.12} />
      <DashPath pts={[[GAL.front + 8, fy + 0.4, 0], [GAL.rearX, fy + 0.4, 0], [GAL.rearX - 30, 0.4, 0]]} k={k01(f, back + 4, 26)} f={f} color="#7dffb0" w={0.6} />
    </Dawn3D>
  );
};
export default Floor;

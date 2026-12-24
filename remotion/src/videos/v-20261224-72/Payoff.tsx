// Payoff: "यानी एक ही हवा के दो काम: नीचे हथौड़ा, और ऊपर पत्थर की लिफ़्ट।"
// The whole borehole in one tall section, wide from the trench: the rig and its compressor on the field above, the
// layers below, the pipe down to the hammer. "एक": one blue path of air lights from the compressor along the hose, up the
// mast and down inside the pipe; "नीचे": it reaches the hammer at the bottom, the camera following it down; "हथौड़ा":
// close at the bit: the piston slams it into the rock and chips burst; "ऊपर": the path turns at the bit and climbs back
// up outside the pipe in white, chips riding it, the camera rising with them; "लिफ़्ट": wide again: out of the top a
// cloud of chips and a spray of water shoot out of the mouth: the gap outside the pipe is a lift.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { AirPath, PathChips, BoreWorld, CamNow, camPath, DustCloud, EarthCut, Field, Fountain, HOLE, HX, K, k01, motion, rigAirPts, Spray, Villagers } from "./props";
import { CROWD, DEEP_D, DEEP_HOLE, DEEP_LAYERS, drillSpin, Hammer, pistonAt, Rig, strikes, TRENCH_W } from "./shots";

const HEAD = 0.4;
const WIDE = { pos: [-36, 0.2, 4.5] as [number, number, number], look: [-5, -0.8, 0] as [number, number, number] };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ek = m.at("एक", 17);
  const neeche = m.at("नीचे", 54);
  const hathoda = m.at("हथौड़ा", 62);
  const oopar = m.at("ऊपर", 84);
  const lift = m.at("लिफ़्ट", 102);
  const end = p.beat.frames;
  const spin = drillSpin(f + 1100);
  const down = k01(f, ek - 2, Math.max(16, neeche - ek + 2));
  const upK = k01(f, oopar - 2, Math.max(10, lift - oopar));
  const P = 9, s0 = hathoda - P;
  const out = k01(f, lift - 4, 8);
  // wide while the one air path lights all the way down; on "नीचे" a crane down to the lower half (the hammer flashing
  // at the bottom); on "ऊपर" a crane up with the dust stream at the same size; out to the whole well on "लिफ़्ट"
  const pose = camPath(f, [
    K(0, [-34, 1.2, 4.2], WIDE.look, 52),
    K(ek, WIDE.pos, [-5, -0.4, 0], 52, Math.max(20, neeche - ek - 8)),
    K(neeche - 6, [-21, -8.4, 3.4], [HX, -9.2, 0], 48, 16),
    K(oopar - 2, [-21, -3.4, 3.4], [HX, -3.6, 0], 48, Math.max(14, lift - oopar)),
    K(lift - 2, WIDE.pos, WIDE.look, 52, 18),
  ], 22, 0, 122);
  // the two jobs drawn bigger than life so a phone reads them: blue air down the middle, rock dust up both sides
  const upPts = (sd: number): [number, number, number][] => [[HX - 0.05, -DEEP_HOLE + 0.15, 0], [HX - 0.05, -DEEP_HOLE + 0.7, sd * 0.42], [HX - 0.05, -DEEP_HOLE * 0.5, sd * 0.42], [HX - 0.05, -0.2, sd * 0.42], [HX - 0.05, 0.8, sd * 0.9]];
  const since = f >= hathoda - 4 ? (f - (hathoda - 4)) % P : 99;
  const flash = f >= hathoda - 4 ? Math.max(0, 1 - since / 5) : 0;
  return (
    <BoreWorld f={f + 1100} look={pose.look} shadowBox={18}>
      <CamNow pose={pose} />
      <Field notch={{ W: TRENCH_W, D: DEEP_D, layers: DEEP_LAYERS }} />
      <Rig f={f + 1100} headY={HEAD} spin={spin} heap={0} />
      <Villagers f={f} at={CROWD} />
      <EarthCut D={DEEP_D} hole={DEEP_HOLE} W={TRENCH_W} layers={DEEP_LAYERS} spin={spin} f={f} bottom={<Hammer spin={spin} cut={1} piston={pistonAt(f, s0, P)} />} />
      <AirPath pts={rigAirPts(HEAD, DEEP_HOLE)} k={down} t={f / 30} r={0.17} speed={10} beads={120} />
      {[-1, 1].map((sd) => <AirPath key={sd} pts={upPts(sd)} k={upK} t={f / 30} r={0.11} col="#e8dccb" speed={8} beads={60} />)}
      {/* each strike flashes at the bit: big enough to see from the top of the well */}
      {flash > 0.01 && <group position={[HX - 0.1, -DEEP_HOLE + 0.1, 0]} rotation-y={-Math.PI / 2}>
        {/* an impact star: sharp rays out of the bit's face, not a glow */}
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} rotation-z={(i / 10) * Math.PI * 2 + 0.3} position={[0, 0, 0.02]}><planeGeometry args={[0.07, 0.25 + 0.75 * flash]} /><meshBasicMaterial color={i % 2 ? "#ffd36b" : "#fff6dc"} transparent opacity={0.95 * flash} toneMapped={false} depthWrite={false} side={2} /></mesh>)}
      </group>}
      {strikes(hathoda - 4, P, end).filter((h) => f >= h && f < h + 24).map((h) => <Spray key={h} f={f} at={[HX - 0.1, -DEEP_HOLE + 0.05, 0]} hit={h} s={0.09} len={14} color="#e2d9cc" />)}
      {/* the chips riding the dust stream: dark grit racing up both sides */}
      {[-1, 1].map((sd) => <PathChips key={`k${sd}`} pts={upPts(sd)} k={upK} t={f / 30} n={70} s={0.09} speed={6} spread={0.14} />)}
      <DustCloud f={f + 1100} at={HOLE} k={0.25 + 0.75 * out} col="#8f8b86" burst={lift} grains={out} size={1.8} />
      <Fountain f={f} at={HOLE} k={0.8 * out} h={6} />
    </BoreWorld>
  );
};
export default Payoff;

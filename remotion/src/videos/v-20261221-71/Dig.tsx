// Dig: "तल से {fact2} मीटर नीचे, मशीन नदी जितना ज़ोर लगाकर मिट्टी काटती थी।"
// The cut, back when it was dug: the tunnel ends at the boring machine; "तल": a depth staff draws from the bed down to
// the machine and its board shows the depth; "मशीन": the wheel spins up and the shield pushes on; "मिट्टी": the mud
// chamber fills and its arrows push back on the face; "काटती": clods fall in and the screw carries them away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BoringMachine, TunnelHalf, WallBoard } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { DepthStaff } from "../../three/daylight/narmada";
import { ForceArrows } from "../../three/Studied4";
import { Cam, camAt, Diorama, k01, MT } from "./props";

type Params = { fig?: { depth?: string } };

const Dig: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const tal = m.at("तल", 4);
  const mashin = m.at("मशीन", 50);
  const mitti = m.at("मिट्टी", 85);
  const katti = m.at("काटती", 105);
  const head = 20 + 1.2 * k01(f, mashin, 60) + 0.02 * Math.max(0, f - mashin);
  const pose = camAt(f, [
    { at: 0, pos: [26, -14, 46], look: [18, -17, 0], fov: 44 },
    { at: mashin, pos: [24, -21, 22], look: [17, -25, -1], fov: 44 },
    { at: mitti, pos: [head + 1.2, -24.2, 15], look: [head + 0.3, -25, -0.5], fov: 46 },
  ], 18);
  const spin = Math.max(0, f - mashin + 10) * 0.06 * k01(f, mashin - 4, 12);
  return (
    <Diorama overlay={<SourceLine p={p} />} f={f + 600} look={pose.look} tunnelTo={head}>
      <Cam pose={pose} />
      <TunnelHalf to={head - 10} lights={0} />
      <Punch f={f} hit={mashin} at={[head, MT.axis, 0]} amt={0.03}><BoringMachine head={head} f={f} spin={spin} mud={k01(f, mitti - 10, 14)} push={k01(f, mitti, 10)} clods={Math.max(0, f - katti + 6)} screw={Math.max(0, f - katti) * 0.25} /></Punch>
      {/* the soil and the river's water pressing on the face (blue), and from "मिट्टी" the chamber pushing back as hard (orange) */}
      <ForceArrows f={f} at={mashin + 6} grow={14} color="#3fb2ff" width={0.12} forces={[-1.65, -0.55, 0.55, 1.65].map((y, i) => ({ from: [head + 3.0, MT.axis + y, 0.8] as [number, number, number], dir: [-1, 0, 0] as [number, number, number], len: 1.7, delay: i * 3 }))} />
      <DepthStaff x={head + 3} top={MT.bed} bottom={MT.axis + MT.Ro} k={k01(f, tal, 24) * (1 - k01(f, mitti - 6, 12))} text={`${depth} m`} board={0} />
      <WallBoard at={[head - 1.5, -13, 0.8]} w={6} label="DEPTH" text={`${depth} m`} k={k01(f, tal + 16, 12)} />
    </Diorama>
  );
};
export default Dig;

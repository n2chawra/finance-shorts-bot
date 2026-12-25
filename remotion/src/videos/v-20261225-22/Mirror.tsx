// Mirror: "The other is its mirror: nearly all the oxygen, a dash of methane, spinning the oxygen pump."
// Medium on the powerhead. "other": the methane side dims and the oxygen side's preburner lights. "mirror" (close on
// it, from the other side): the same flow plays here in mirror colours. "oxygen": a thick stream of pale oxygen pours
// into the preburner. "dash": a thin trickle of blue methane joins it. "methane": it burns in a pale, oxygen-rich flame.
// "spinning" (close on the oxygen turbopump): the hot gas spins this side's turbine, its own shaft turning the other
// way. "pump": the oxygen pump's impeller whirls and the pale oxygen stream leaving it thickens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, HotDots, IllTag, k01, pulse, RaptorStage, spin, TURB_U, W } from "./props";

const Mirror: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const other = m.at("other", 15);
  const mirror = m.at("mirror", 32);
  const oxygen = m.at("oxygen", 74);
  const dash = m.at("dash", 94);
  const methane = m.at("methane", 106);
  const spinning = m.at("spinning", 125);
  const pump = m.at("pump", 154);
  const fuelFire = 0.62 - 0.32 * k01(f, other, 12);
  const oxFire = Math.min(0.7, 0.35 + 0.15 * k01(f, mirror, 10) + 0.16 * k01(f, methane, 8) + 0.15 * pulse(f, methane + 3, 6));
  const sf = spin(f + 520, 0.9);
  const so = spin(f + 520, 0.42, 0.9, spinning, 18);
  const streams = [
    ...(f >= oxygen ? ["oxMain" as const] : []),
    ...(f >= dash ? ["methaneToOxPreburner" as const] : []),
    ...(f >= pump ? ["oxIn" as const] : []),
  ];
  return (
    <RaptorStage f={f} hit={[mirror, methane, spinning, pump]} overlay={<IllTag />} bloom={f < mirror ? 0.5 : 0.3}
      engine={{
        cut: 1, fuelFire, oxFire, fuelSpin: sf, oxSpin: -so, mainFire: 0,
        highlight: f >= other && f < oxygen ? "oxPreburner" : undefined, highlightColor: "#3d6f8f",
        flow: f / 45, flowK: Math.max(k01(f, oxygen, 10), 0.01), streams,
        seed: "v2522",
      }}>
      <Camera3D keys={camKeys(p)} seed="v2522-mirror" />
      <HotDots side="ox" f={f} k={k01(f, methane, 10)} reach={TURB_U * (0.5 + 0.5 * k01(f, spinning, 10))} n={36} />
      <Focus at={f < mirror ? A.powerhead!.look : f < spinning ? A.oxBurner!.look : A.oxPump!.look} range={f < mirror ? 5 : 2.5} />
      <Label3D at={W(raptorPoint("oxPreburner"))} offset={[-0.1, 0.16, 0.06]} text="OXYGEN-RICH PREBURNER" sub="nearly all the oxygen" start={mirror + 4} end={spinning} px={50} color={TECH.cyan} />
      {/* "dash": the thin methane trickle into this preburner gets its own small tag under the preburner's */}
      <Label3D at={W(raptorPoint("oxPreburner"))} offset={[-0.1, -0.12, 0.06]} text="+ A DASH OF METHANE" start={dash + 2} end={spinning} px={50} color={TECH.cyan} />
      <Label3D at={W(raptorPoint("oxPump"))} offset={[-0.12, -0.04, 0.06]} text="OXYGEN PUMP" sub="its own shaft" start={spinning + 4} px={52} color={TECH.cyan} />
    </RaptorStage>
  );
};
export default Mirror;

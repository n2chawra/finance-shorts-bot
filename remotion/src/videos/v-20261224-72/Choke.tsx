// Choke: "सिर्फ़ बिट घुमाओ, तो ये पत्थर नीचे जमकर पूरी पाइप जकड़ ले।"
// The same rig cut open (first_ten beat 2, "bigger"): at the bottom of the hole in grey rock, the hammer standing on
// the hole floor, the hook's ? still in frame. "बिट": the camera pushes in on the button bit and it starts to turn;
// "घुमाओ": what-if it only spins: no hammer, the buttons scraping grey dust off the rock; "पत्थर": the crushed rock piles
// up round the bit; "जमकर": the grit packs up the gap round the hammer, climbing, and the bit slows and stops, buried in
// it; "जकड़": a cut to the whole rig over the ground cut open down to the jammed bottom: the pipe string locked, the rig
// shuddering, its head stalled, a red X slams over the bottom, the ? over the hole.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import {
  AirPath, BoreWorld, CamNow, camFront, camPath, CutFlash, DeepWorld, DTH_SCALE, EarthCut, faceYaw, Field, HOLE, HX, K, k01, motion,
  ChipBurst, ChipHeap, PackedGrit, QFace, RedX, RockFace, Shaft,
} from "./props";
import { Bottom, DRILL_D, DRILL_HOLE, DRILL_LAYERS, drillSpin, Hammer, Rig, TRENCH_W } from "./shots";

/** the bit's turn: starts on "बिट", up to speed by "घुमाओ", slowing to a stop as the grit packs from "जमकर" */
function spinAt(f: number, start: number, full: number, choke: number): number {
  let a = 0;
  for (let i = 0; i < f; i++) {
    const up = Math.min(1, Math.max(0, (i - start) / Math.max(1, full - start)));
    const down = 1 - Math.min(1, Math.max(0, (i - choke) / 20));
    a += 0.16 * up * down * (1 + 0.25 * Math.sin(i * 1.7) * Math.min(1, Math.max(0, (i - choke) / 6)));
  }
  return a;
}

const Choke: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bit = m.at("बिट", 17);
  const ghumao = m.at("घुमाओ", 23);
  const patthar = m.at("पत्थर", 48);
  const jamkar = m.at("जमकर", 65);
  const jakad = m.at("जकड़", 87);
  const spin = spinAt(f, bit - 1, ghumao, jamkar + 4);
  if (f >= jakad) {
    // the whole string locked: the rig on top straining against it
    const pose = camPath(f, [K(jakad, [-30, 1.4, 4.2], [-5.2, 0.4, 0], 50), K(jakad + 1, [-33.5, 1.2, 4.0], [-5.0, 0.6, 0], 50, 30)], 22, 0, 40);
    const judder = Math.sin(f * 2.3) * 0.004 + Math.sin(f * 3.9) * 0.002;
    const s0 = drillSpin(jakad);
    return (
      <BoreWorld f={f + 200} look={pose.look} shadowBox={18} overlay={<CutFlash f={f} at={jakad} len={5} />}>
        <CamNow pose={pose} />
        <Field notch={{ W: TRENCH_W, D: DRILL_D, layers: DRILL_LAYERS }} />
        <group rotation-x={judder} position={[0, Math.abs(judder) * 2, 0]}>
          <Rig f={jakad} spin={s0 + judder * 4} heap={0} />
        </group>
        <EarthCut D={DRILL_D} hole={DRILL_HOLE} W={TRENCH_W} layers={DRILL_LAYERS} spin={s0} grit={1.6} bottom={<Hammer spin={0} />} />
        {/* the packed grit gripping the bottom of the string, drawn big, and the whole locked string pulsing red */}
        <mesh position={[HX - 0.06, -DRILL_HOLE + 1.1, 0]}><boxGeometry args={[0.03, 2.2, 0.62]} /><meshStandardMaterial color="#b9ae9f" roughness={1} flatShading /></mesh>
        <AirPath pts={[[HX - 0.02, 0.9, 0], [HX - 0.02, -DRILL_HOLE * 0.5, 0], [HX - 0.02, -DRILL_HOLE + 0.4, 0]]} k={k01(f, jakad + 2, 10)} t={0} r={0.1} col="#ff3b2b" beads={0} fade={0.55 + 0.45 * Math.sin((f - jakad) * 0.5)} />
        <RedX at={[HX - 0.4, -DRILL_HOLE + 1.1, 0]} ry={faceYaw([HX, -8.6, 0], pose.pos)} s={3.4} f={f} hit={jakad + 6} />
        <QFace at={[HX - 0.2, 2.6, 0]} yaw={faceYaw(HOLE, pose.pos)} k={1} s={1.8} t={f} />
      </BoreWorld>
    );
  }
  const pose = camPath(f, [
    K(0, [5.2, 6.4, 13.5], [0, 4.6, 0], 42),
    K(bit - 3, [1.9, 1.35, 4.3], [0, 0.7, 0], 40, 16),
    K(patthar - 2, [2.5, 1.7, 3.8], [0, 0.9, 0], 40, 18),
    K(jamkar - 2, [2.4, 1.9, 5.4], [0, 1.2, 0], 42, 22),
  ], 22, 0, 118);
  const heap = k01(f, patthar - 4, 16);
  const fill = 1.15 * k01(f, jamkar - 4, 24);
  const scrape = k01(f, ghumao - 2, 6) * (1 - k01(f, jamkar + 10, 12));
  const q = camFront(pose, 2.2, 0.32, 0.62);
  return (
    <DeepWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <group scale={DTH_SCALE}>
        <RockFace />
        <Shaft spin={spin} />
        <PackedGrit fill={fill} heap={heap} s={1.9} col="#6e655b" />
      </group>
      {/* the buttons scraping: fine grit flicked off the rock floor as the bit only turns */}
      {scrape > 0.05 && Array.from({ length: 6 }, (_, i) => ghumao - 2 + i * 7).map((h) => <ChipBurst key={h} f={f} at={[(h % 2 ? 1 : -1) * 0.72, 0.08, 0.35]} hit={h} s={0.45} n={12} len={16} />)}
      <ChipHeap k={heap} h={0.4 + 0.9 * k01(f, jamkar - 4, 20)} x1={1.2} />
      <Bottom spin={spin} t={f / 30} />
      <QFace at={q.at} yaw={q.yaw} k={1} s={0.42} t={f + 133} />
    </DeepWorld>
  );
};
export default Choke;

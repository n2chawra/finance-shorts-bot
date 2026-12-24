// Promise: "तो कंप्रेसर पाइप में हवा ठूँसता है, और इसका दूसरा काम सबसे अजीब है।"
// Beside the rig, the compressor truck, the hook's ? still in frame. "कंप्रेसर": it starts, its canopy shuddering, the
// fan spinning and the rain cap flapping as the camera slides along the truck; "पाइप": close at its outlet, blue air
// shoots into the red hose and runs along it to the rig, the hose jerking and kicking up dust; "हवा": a white flash and the ground in front of the hole is cut
// open: wide, the blue air racing up the mast's standpipe, round the gooseneck and down inside the drill pipe;
// "ठूँसता": the camera dives with it through the brown soil into the grey rock; "दूसरा": the air reaches the bottom of
// the pipe; "अजीब": the empty gap outside the pipe glows faintly and a big ? lands over it: the second job, not yet shown.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { AirPath, BoreWorld, ChipBurst, Spray, CamNow, camFront, camPath, CutFlash, EarthCut, faceYaw, Field, HX, K, k01, motion, QFace, rigAirPts } from "./props";
import { DRILL_D, DRILL_HOLE, DRILL_LAYERS, drillSpin, Hammer, pistonAt, Rig, TRENCH_W } from "./shots";

const HEAD = 0.4;

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const komp = m.at("कंप्रेसर", 13);
  const paip = m.at("पाइप", 27);
  const hava = m.at("हवा", 46);
  const thoons = m.at("ठूँसता", 52);
  const doosra = m.at("दूसरा", 86);
  const ajeeb = m.at("अजीब", 116);
  const cut = f >= hava;
  const pose = camPath(f, [
    K(0, [-0.2, 2.7, -12.8], [-0.4, 1.9, -3.7], 44),
    K(komp - 2, [-3.4, 2.5, -10.6], [-2.6, 1.9, -3.7], 44, 24),
    K(paip - 2, [-6.4, 1.6, -5.4], [-4.5, 0.7, -2.4], 42, 14),
    K(hava, [-25, 5.5, 6.5], [-5.4, 2.4, 0], 48, 1),
    K(hava + 1, [-24, 6.5, 6.0], [-5.6, 4.0, 0], 48, Math.max(6, thoons - hava - 1)),
    K(thoons, [-8.2, -8.55, 0.95], [HX, -8.75, 0], 42, Math.max(24, doosra - thoons + 4)),
  ], 22, 0, 144);
  const spin = drillSpin(f + 220);
  const air = 0.42 * k01(f, paip - 2, Math.max(10, hava - paip)) + 0.58 * k01(f, hava, Math.max(12, doosra - hava));
  const glow = k01(f, ajeeb - 2, 10);
  const q = camFront(pose, 2.2, 0.17, 0.55);
  return (
    <BoreWorld f={f + 220} look={pose.look} shadowBox={cut ? 18 : 8} overlay={<CutFlash f={f} at={hava} />}>
      <CamNow pose={pose} />
      <Field notch={cut ? { W: TRENCH_W, D: DRILL_D, layers: DRILL_LAYERS } : undefined} />
      <Rig f={f + 220} headY={HEAD} spin={spin} heap={cut ? 0 : 0.6} on={f >= komp} />
      {cut && <EarthCut D={DRILL_D} hole={DRILL_HOLE} W={TRENCH_W} layers={DRILL_LAYERS} spin={spin} glowGap={glow} f={f} bottom={<Hammer spin={spin} piston={f >= doosra - 2 ? pistonAt(f, doosra - 2, 11) : 0} />} />}
      {/* the hose jerks as the air hits it: dust kicked up off the dry ground along it */}
      {([[-4.5, 0.05, -2.3], [-4.7, 0.05, -1.3], [-4.95, 0.05, -0.5]] as [number, number, number][]).map((at, i) => <Spray key={i} f={f} at={at} hit={paip + i * 3} s={0.12} len={20} color="#c9b08c" />)}
      <AirPath pts={rigAirPts(HEAD, DRILL_HOLE)} k={air} t={f / 30} r={cut ? 0.07 : 0.05} speed={9} beads={70} />
      {/* the air arrives: the hammer starts, each blow knocking chips off the rock under the bit */}
      {cut && f >= doosra - 2 && Array.from({ length: 6 }, (_, i) => doosra - 2 + i * 11).filter((h) => f >= h && f < h + 18).map((h) => <ChipBurst key={h} f={f} at={[HX - 0.12, -DRILL_HOLE + 0.03, 0]} hit={h} s={0.2} n={14} len={18} />)}
      {/* the empty gap outside the pipe lights up either side, ghost air drifting up it: a job not yet shown */}
      {cut && glow > 0.01 && [-1, 1].map((sd) => (
        <group key={`g${sd}`}>
          <mesh position={[HX - 0.03, -DRILL_HOLE + 3.2, sd * 0.072]}><boxGeometry args={[0.01, 5.4, 0.05]} /><meshBasicMaterial color="#9fe0ff" transparent opacity={glow * (0.6 + 0.2 * Math.sin(f * 0.35))} toneMapped={false} depthWrite={false} /></mesh>
          <AirPath pts={[[HX - 0.04, -DRILL_HOLE + 1.2, sd * 0.072], [HX - 0.04, -DRILL_HOLE + 3.5, sd * 0.072], [HX - 0.04, -DRILL_HOLE + 5.8, sd * 0.072]]} k={glow} t={f / 30} r={0.012} col="#d6f3ff" speed={1.5} beads={14} fade={0.85 * glow} />
        </group>
      ))}
      <QFace at={[HX - 0.2, -8.42 + 0.1 * (1 - glow), 0.22]} yaw={faceYaw([HX, -8.42, 0], pose.pos)} k={glow} s={0.24} t={f} />
      {/* the hook's ? held in frame until the gap's own ? lands */}
      {f < ajeeb + 6 && <QFace at={q.at} yaw={q.yaw} k={1 - k01(f, ajeeb - 2, 8)} s={0.42} t={f + 251} />}
    </BoreWorld>
  );
};
export default Promise;

// Slabs: "दीवार टिकी, क्योंकि वो भारी, बराबर कटे पत्थरों की है, ऊँचे चबूतरे पर।"
// The same night at the temple, the flood piling at its back and running past its sides. Only what the sources say:
// heavy, evenly cut grey stone slabs on a raised platform (no inside of the wall is drawn). "टिकी": after the hits the
// wall stands; the camera slides round the back corner to the temple's west side, big grey slabs course on course,
// none moved, warm lines tracing the courses up the wall. "भारी": one slab glows and a yellow arrow presses it down on
// the course below while red arrows of the water push at the back wall: nothing moves. "कटे": the lines run along the
// joints from corner to corner, straight and even, and pulse. "चबूतरे": low beside the temple, the raised platform under
// it glows warm, the brown water running past at its edge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BACK, CamNow, camPath, CourseLines, DropArrow, flashAt, ImpactBurst, k01, KedarWorld, KT, Lightning, motion, templeAt, WEST } from "./props";
import { Carried, KedarSet, KN, NEAR, WALL_FLOOD, SWEPT } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Slabs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const tiki = m.at("टिकी", 17);
  const bhari = Math.max(m.at("भारी", 41), tiki + 12);
  const kate = Math.max(m.at("कटे", 57), bhari + 10);
  const chabutre = Math.max(m.at("चबूतरे", 97), kate + 16);
  // the glowing slab on the west face, in the valley's frame
  const lit: V3 = templeAt(KT.litAt);
  const pose = camPath(f, [
    KN(0, [6, 6.6, -28.5], [0.6, 4.1, -15], 41),
    // "टिकी": round the back corner to the west side: the whole side wall, slab on slab, none moved
    KN(Math.max(1, tiki - 8), [-19, 7.5, -22], [lit[0], lit[1] - 0.6, lit[2] + 1], 42, 24),
    // "भारी" .. "कटे": a slow slide along the wall toward the lit slab, the joints running past
    KN(bhari - 2, [lit[0] - 9.5, lit[1] + 0.6, lit[2] - 1.5], [lit[0], lit[1] - 0.3, lit[2] + 1.2], 41, Math.max(24, kate - bhari + 18)),
    // "चबूतरे": down low beside the platform, the water running past at its edge
    KN(chabutre - 6, [-36, 4.2, 20], [-3, 4.5, -7], 48, Math.max(16, end - chabutre)),
  ], 18, 0.02, end);
  const bolts = [tiki + 2, chabutre + 10];
  const push = k01(f, bhari - 2, 10);
  const beat = Math.sin(f * 0.35);
  return (
    <KedarWorld f={f} look={pose.look} focus={pose.look} night={1} s={NEAR} flash={flashAt(f, bolts)} shadowBox={8}>
      <CamNow pose={pose} />
      <KedarSet gone={SWEPT} f={f + 640} s={NEAR} night={1} rain={0.9} flood={{ ...WALL_FLOOD, level: 0.8, boulders: 0, debris: 0.4 }} rainAt={[-6, 14, -12]} rainBox={[50, 30, 50]}
        temple={{ wet: 1, lit: k01(f, bhari - 2, 8) * (1 - k01(f, chabutre - 6, 10)), plinthLit: k01(f, chabutre - 2, 10) }}>
        {/* "टिकी": one more boulder rides in and slams the west face by the back corner; chips fly, no slab moves */}
        <Carried f={f} seed="sl1" size={2.2} from={[-30, -44]} to={[WEST.x - 1.1, -11.5]} hit={tiki + 2} len={30} flood={WALL_FLOOD} floor={KT.platformH + 1.6} back={1.8} />
        <ImpactBurst f={f} hits={[tiki + 2]} at={[WEST.x - 0.1, KT.platformH + 1.8, -11.5]} dir={[-1, 0.5, -0.2]} n={30} spread={1} speed={5} floor={KT.platformH} size={0.1} seed="slabhit" dust dustColor="#8d8174" />
        {/* the slab courses of the west face, traced from the bottom up on "टिकी", pulsing on "कटे" */}
        <CourseLines a={[WEST.x, 0, WEST.z0 + 0.2]} dir={[0, 0, 1]} nrm={[-1, 0, 0]} w={WEST.z1 - WEST.z0 - 0.4} y0={KT.platformH + 0.5} step={KT.course} n={9}
          k={k01(f, tiki - 4, 24) * (1 - k01(f, chabutre - 4, 12))} f={f} hit={kate} off={0.12} />
        {/* "भारी": the slab's weight pressing down on the course below */}
        <DropArrow a={[lit[0] - 0.6, lit[1] + 2.4, lit[2]]} b={[lit[0] - 0.6, lit[1] + 0.45, lit[2]]} k={push * (1 - k01(f, kate + 14, 10))} r={0.09} color="#ffd23a" f={f} />
        {/* the water's push on the back wall: red arrows striking it and stopping dead */}
        {[-3.5, 0, 3.5].map((x, i) => (
          <DropArrow key={x} a={[x, 3.6 + 0.6 * i, BACK.z - 9 - 0.6 * beat]} b={[x, 3.6 + 0.6 * i, BACK.z - 0.4]} k={push * (1 - k01(f, chabutre - 6, 10))} r={0.12} color="#ff4a30" f={f + i * 3} />
        ))}
        <Lightning f={f} hits={bolts} at={[-200, 520, -900]} len={420} width={4} seed="slabs" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Slabs;

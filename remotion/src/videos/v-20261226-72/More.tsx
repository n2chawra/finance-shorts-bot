// More: "पर पत्थर आते जा रहे थे, तो दीवार कब तक टिकती?"
// The same night behind the temple. "पत्थर": from beside the platform the camera turns to look up the valley over the
// temple's back: rock after rock tumbles into view in the brown water. "आते": rising wide, they come down one behind
// another toward the temple's back. "दीवार": back on the back wall: the fresh pale chip the last hit knocked out, a
// hairline crack beside it, grit still crumbling from it. "टिकती": close on the chipped slab as the next boulder looms
// out of the dark water toward it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BACK, CamNow, camPath, ChipScar, flashAt, ImpactBurst, KedarWorld, KT, Lightning, motion } from "./props";
import { Carried, KedarSet, KN, NEAR, WALL_FLOOD, SWEPT } from "./shots";

const CHIP = { x: 3.2, y: KT.platformH + 2.0 };
/** the rocks the water keeps throwing at the back wall: seed, size, where they start (x, z), where on the wall they strike */
const ROCKS = [
  { seed: "m1", size: 2.9, from: [-6, -90] as [number, number], x: -2.6 },
  { seed: "m2", size: 2.5, from: [7, -96] as [number, number], x: 4.4 },
  { seed: "m3", size: 2.6, from: [1, -112] as [number, number], x: CHIP.x - 0.2 },
  { seed: "m4", size: 1.5, from: [-9, -120] as [number, number], x: -4.6 },
];

const More: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const patthar = m.at("पत्थर", 11);
  const aate = Math.max(m.at("आते", 19), patthar + 6);
  const deewar = Math.max(m.at("दीवार", 59), aate + 20);
  const tikti = Math.max(m.at("टिकती", 83), deewar + 12);
  // one after another on "आते जा रहे थे": a strike every ~2/3 s, the third one knocks the chip out just before "दीवार"
  const hits = [aate + 16, aate + 30, deewar - 4, deewar + 12];
  const pose = camPath(f, [
    KN(0, [-27, 4.6, 4], [-8, 1.6, -3], 44),
    // turning to look up the valley past the temple's back corner: rock after rock riding the water at the wall
    KN(Math.max(1, patthar - 4), [13, 7, -11], [-1, 2.5, -38], 44, 24),
    // "दीवार" .. "टिकती": one slow push onto the fresh chip in the wall, the next boulder looming out of the water
    KN(deewar - 6, [9, 6.4, -27], [CHIP.x, CHIP.y - 0.3, BACK.z], 40, Math.max(24, end - deewar)),
  ], 18, 0.02, end);
  const bolts = [patthar + 2, deewar - 3];
  return (
    <KedarWorld f={f} look={pose.look} focus={pose.look} night={1} s={NEAR} flash={flashAt(f, bolts)} shadowBox={pose.pos[1] > 4 ? 14 : 8}>
      <CamNow pose={pose} />
      <KedarSet gone={SWEPT} f={f + 760} s={NEAR} night={1} rain={0.9} flood={WALL_FLOOD} rainAt={[0, 16, -40]} rainBox={[60, 40, 80]}>
        {ROCKS.map((r, i) => (
          <Carried key={r.seed} f={f} seed={r.seed} size={r.size} from={r.from} to={[r.x, BACK.z - r.size * 0.45]} hit={hits[i]!} len={40} flood={WALL_FLOOD} floor={KT.platformH + r.size * 0.75} />
        ))}
        <ImpactBurst f={f} hits={hits.slice(0, 2)} at={[0, KT.platformH + 2, BACK.z - 0.1]} dir={[0.1, 0.55, -1]} n={22} spread={1.6} speed={5} floor={KT.platformH} size={0.1} seed="more-h" dust dustColor="#8d8174" />
        {/* the chip the third strike knocks out, grit crumbling from it on "दीवार" */}
        <ChipScar at={[CHIP.x, CHIP.y, BACK.z - 0.02]} yaw={Math.PI} f={f} hit={hits[2]!} s={0.6} />
        <ImpactBurst f={f} hits={[hits[2]!]} at={[CHIP.x, CHIP.y - 0.1, BACK.z - 0.08]} dir={[0, 0.3, -1]} n={26} spread={0.8} speed={4} floor={KT.platformH} size={0.08} seed="crumble" dust dustColor="#9a9084" />
        {/* the next boulder, looming toward the chipped slab (it strikes after the line, never seen landing) */}
        <Carried f={f} seed="m-next" size={2.4} from={[1, -80]} to={[CHIP.x, BACK.z - 1.1]} hit={end + 12} len={Math.max(30, end + 12 - deewar)} flood={WALL_FLOOD} floor={KT.platformH + 1.8} />
        <Lightning f={f} hits={bolts} at={[100, 540, -950]} len={440} width={4} seed="more" />
      </KedarSet>
    </KedarWorld>
  );
};
export default More;

// Even: "समंदर ज़ोर बढ़ाए, तो बुलबुले में हवा बढ़ती है, घोल बराबर धकेलता है,"
// Opens on Pump's last framing (wide: bubble, chambers and face), easing in to medium on the face: the slurry's push
// arrows on it from inside, the creek's blue push arrows on it from the ground ahead, the same size, the face flat.
// "ज़ोर": the creek presses harder: its arrows thicken and shove, the bubble is squeezed a little and the face starts to
// bulge toward the cutter.
// "हवा": close on the air line behind the bulkhead: the red handwheel spins the valve open and air hisses out of the
// line into the bubble, which grows.
// "बराबर": the slurry's arrows thicken and turn yellow to match the creek's blue, a soft glow lighting where they meet; the bulge is pushed back flat.
// "धकेलता": pulling back wide, the two pushes meet head to head at the face and hold it still.
import React from "react";
import { TermPin } from "../../three/daylight/termpin";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  AirBubble, AirValve, bump, GAP, Bulge, ChamberWorld, chamberCam, chamberLevel, CREEK_ARROWS, CREEK_BLUE, cushionLevel, GapSlurry, k01, Level, Pour, PushArrows, Skin, SLURRY_ARROWS, SLURRY_TAN, PUSH_YELLOW, mixHex, MeetGlow,
  Stream, T0, VIEW,
} from "./chamber";

const Even: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ts = T0.even + f / 30;
  const jor = Math.max(m.at("ज़ोर", 10), 6);
  const hawa = Math.max(m.at("हवा", 55), jor + 14);
  const barabar = Math.max(m.at("बराबर", 90), hawa + 12);
  const dhakel = Math.max(m.at("धकेलता", 100), barabar + 8);
  const pose = chamberCam(f, [
    { at: 0, ...VIEW.pumpEnd },
    // out to the medium that holds the creek's arrows, the face, the cutter and the bubble, and held there while the
    // air goes in and the two pushes meet; one pull out on "धकेलता"
    { at: 2, ...VIEW.evenMed, glide: 26 },
    { at: hawa - 2, look: [-2.0, 1.2, -0.5], dir: [0.02, 0.08, 1], d: 31, glide: 28 },
    { at: dhakel, ...VIEW.evenWide, glide: 32 },
  ]);
  // the bubble: squeezed a little as the creek presses ("ज़ोर"), then air in and it grows ("हवा")
  const slurry = 0.84 + 0.05 * k01(f, jor + 2, 16) - 0.09 * k01(f, hawa + 2, 22);
  const lv = chamberLevel(slurry);
  const creekW = 0.2 + 0.15 * k01(f, jor, 14);
  const slurryW = 0.2 + 0.15 * k01(f, barabar, 14);
  const jet = k01(f, hawa, 6) * (1 - k01(f, barabar + 12, 16));
  return (
    <ChamberWorld f={f} pose={pose} t0={T0.even} cut={1} slurry={slurry}>
      <Pour f={f} k={0.75} level={lv} />
      <GapSlurry level={lv} />
      <Level level={lv} t={f / 30} k={0.5} />
      <Stream f={f} k={1} top={cushionLevel(slurry, ts)} speed={0.018} />
      <AirBubble level={cushionLevel(slurry, ts)} k={1} t={ts} swell={0.9 * bump(f, hawa + 4, 34) - 0.3 * bump(f, jor + 2, 20)} />
      {/* "हवा": the valve's handwheel spins open, air hisses into the bubble */}
      <AirValve f={f} turn={2.4 * Math.PI * k01(f, hawa - 2, 16)} jet={jet} />
      {/* the creek's push from the ground ahead (thickens on "ज़ोर"), the slurry's from inside (matches on "बराबर") */}
      <PushArrows f={f} list={CREEK_ARROWS} k={k01(f, 0, 10)} w={creekW} color={CREEK_BLUE} hit={[jor + 4, dhakel]} seed={1.7} />
      <PushArrows f={f} list={SLURRY_ARROWS} k={1} w={slurryW} xray color={mixHex(SLURRY_TAN, PUSH_YELLOW, k01(f, barabar, 12))} hit={[barabar + 4, dhakel]} />
      <TermPin at={[-5.6, 6.0, -0.6]} term="हवा" start={hawa} end={barabar} f={f} offset={[1.0, 1.6, 0.4]} px={56} badge={0.35} color="#9fd3f2" />
      {/* what the two sets of arrows are, pinned on their words */}
      <TermPin at={[GAP + 3.2, 4.4, 0.6]} term="समंदर का ज़ोर" start={jor} f={f} offset={[-1.6, 1.7, 0]} px={52} badge={0.4} color="#3d9be0" />
      <TermPin at={[-1.6, -4.4, 0.6]} term="घोल का ज़ोर" start={barabar} f={f} offset={[0.4, -1.8, 0]} px={52} badge={0.4} color="#d08f45" />
      {/* "बराबर" / "धकेलता": yellow meets blue head-on at the face, a soft glowing core where they meet */}
      <MeetGlow f={f} k={k01(f, barabar + 6, 10)} hit={dhakel} />
      <Bulge b={0.3 * k01(f, jor + 4, 16) * (1 - k01(f, barabar + 2, 14))} f={f} shake={k01(f, jor + 4, 8) * (1 - k01(f, barabar, 10))} />
      <Skin k={1} glow={0.6 * bump(f, dhakel, 18)} />
    </ChamberWorld>
  );
};
export default Even;

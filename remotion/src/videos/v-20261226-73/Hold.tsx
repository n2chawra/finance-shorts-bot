// Hold: "तो न मिट्टी गिरती है, न पानी घुसता है।"
// Opens on Even's last framing (wide, the two pushes meeting at the face) and pushes in close on the clay face at the
// cutter, the slurry skin glistening on it, the push arrows dimmed behind.
// "मिट्टी": a clod on the face loosens: a dark crack opens round it and it eases out toward the cutter.
// "गिरती": it sags, small slurry pushes press on it, and it hangs there: it springs back and stays put.
// "पानी": extreme close on the clay ahead of the face: a bead of creek water swells out of a pore and seeps along a
// dark wet trail toward the face.
// "घुसता": it stops dead at the slurry skin, squashing flat against it with a glint; the camera pulls back to medium:
// the face held between the two pushes, nothing falling, nothing coming in.
import React from "react";
import { TermPin } from "../../three/daylight/termpin";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  AirBubble, BEAD_PATH, Bead, bump, ChamberWorld, chamberCam, chamberLevel, Clod, CREEK_ARROWS, CREEK_BLUE, cushionLevel, Flash, GAP, GapSlurry, k01, Level, Pour, PushArrows, Skin,
  SLURRY_ARROWS, PUSH_YELLOW, MeetGlow, springIn, Stream, T0, VIEW, clamp01,
} from "./chamber";

const CLOD: [number, number] = [GAP - 0.04, 3.3];

const Hold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ts = T0.hold + f / 30;
  const mitti = Math.max(m.at("मिट्टी", 14), 4);
  const girti = Math.max(m.at("गिरती", 24), mitti + 8);
  const pani = Math.max(m.at("पानी", 46), girti + 10);
  const ghusta = Math.max(m.at("घुसता", 56), pani + 10);
  const pose = chamberCam(f, [
    { at: 0, ...VIEW.evenWide },
    // one push in to a close that keeps the cutter's rim, the face, the clod and the bead's way all whole, held
    // through both halves of the line, then one pull back to the medium on "घुसता"
    { at: 1, look: [GAP + 0.6, 2.2, -0.2], dir: [0.3, 0.06, 1], d: 16, glide: 20 },
    { at: ghusta + 4, ...VIEW.holdMed, glide: 26 },
  ]);
  const slurry = 0.8;
  const lv = chamberLevel(slurry);
  const loose = k01(f, mitti, 10);
  // "गिरती": it drops, overshoots and is caught: a damped spring that settles a hand's width down
  const sag = 0.3 * (k01(f, girti - 2, 6) - 0.9 * k01(f, girti + 7, 10)); // it starts to drop, the slurry's push shoves it back
  // "पानी" → "घुसता": the bead runs on at an even pace and stops dead when it reaches the skin
  const run = clamp01((f - pani - 2) / Math.max(6, ghusta + 3 - pani - 2));
  const stop = ghusta + 3;
  const squash = k01(f, stop, 4) * (1 - 0.6 * k01(f, stop + 8, 14));
  // the big pushes: dimmed while the camera is close on the face, solid again when it pulls back
  const arrowsA = 1 - k01(f, 1, 10) + k01(f, ghusta + 4, 14);
  return (
    <ChamberWorld f={f} pose={pose} t0={T0.hold} cut={1} slurry={slurry} bokeh={2.8}>
      <Pour f={f} k={0.75} level={lv} />
      <GapSlurry level={lv} />
      <Level level={lv} t={f / 30} k={0.5} />
      <Stream f={f} k={1} top={cushionLevel(slurry, ts)} speed={0.018 - 0.004 * k01(f, 0, 40)} />
      <AirBubble level={cushionLevel(slurry, ts)} k={1} t={ts} />
      {/* the big pushes leave the close (the clod and the bead are the line), and come back with the pull out */}
      {arrowsA > 0.2 ? <PushArrows f={f} list={CREEK_ARROWS} k={1} w={0.35} color={CREEK_BLUE} alpha={arrowsA} seed={1.7} /> : null}
      {arrowsA > 0.2 ? <PushArrows f={f} list={SLURRY_ARROWS} k={1} w={0.35} color={PUSH_YELLOW} alpha={arrowsA} hit={ghusta + 4} /> : null}
      <MeetGlow f={f} k={0.6 * arrowsA} hit={ghusta + 4} />
      <group position={[GAP - 0.05, 0, 0.05]} scale={[2.4, 1, 1]} ><group position={[-(GAP - 0.05), 0, 0]}><Skin k={1} glow={0.4 + bump(f, stop, 16)} /></group></group>
      {/* "मिट्टी" / "गिरती": the clod loosens, sags and is held by the slurry pressing on it */}
      {/* drawn at phone size: a clod you can see (about a metre) */}
      <group position={[CLOD[0], CLOD[1], 0]} scale={2.6}>
        <Clod at={[0, 0]} loose={loose} sag={sag} tilt={0.1 * loose + 0.6 * sag} />
      </group>
      <PushArrows f={f} list={[{ from: [-1.05, CLOD[1] + 0.5], to: [CLOD[0] - 0.75, CLOD[1] + 0.2] }, { from: [-1.05, CLOD[1] - 0.6], to: [CLOD[0] - 0.75, CLOD[1] - 0.45] }]}
        k={k01(f, girti, 8)} w={0.2} color={PUSH_YELLOW} hit={girti + 6} z={0.5} seed={0.6} xray />
      <TermPin at={[CLOD[0] + 0.6, CLOD[1] + 0.6, 0.6]} term="मिट्टी" start={mitti} f={f} offset={[1.4, 1.2, 0]} px={56} badge={0.3} color="#b0875a" />
      <TermPin at={[GAP + 0.6, BEAD_PATH[BEAD_PATH.length - 1]![1] - 0.3, 0.6]} term="पानी" start={pani + 4} f={f} offset={[1.6, -1.4, 0]} px={56} badge={0.3} color="#3d9be0" />
      {/* "पानी" / "घुसता": the bead seeps to the face and stops dead at the skin */}
      {/* the bead and its wet trail, drawn at phone size about the point where it stops */}
      <group position={[GAP + 0.13, BEAD_PATH[BEAD_PATH.length - 1]![1], 0]} scale={1.9}>
        <group position={[-(GAP + 0.13), -BEAD_PATH[BEAD_PATH.length - 1]![1], 0]}>
          <Bead f={f} born={k01(f, pani, 8)} u={run} squash={squash} />
        </group>
      </group>
      <Flash at={[GAP + 0.03, BEAD_PATH[BEAD_PATH.length - 1]![1], 0.2]} k={0.95 * bump(f, stop, 12)} s={1.4} />
    </ChamberWorld>
  );
};
export default Hold;

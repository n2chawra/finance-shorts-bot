// Hook: "केदारनाथ की बाढ़ दो हिस्सों में बँट गई, ठीक मंदिर के पीछे,"
// Frame 0 is the hits beat's moment (story.json first_ten): close behind the temple at night in the rain, the brown
// flood piling against the grey back wall, a boulder already slamming into the stone with chips flying, a second one
// on "केदारनाथ", lightning. To the first word's end: cut to the hook's own shot, the whole valley from above at night
// under the snow peaks, the flood's front pouring down toward the town. "बाढ़": the front races down at the temple
// with boulders tumbling in it. "हिस्सों": it parts in two behind the temple, spray boiling at the parting point under a
// big '?'. "बँट": the two streams run on past both sides of the temple into the lanes. "मंदिर": the camera starts down
// over the temple's roof toward its back. "पीछे": it reaches the parting point a few steps behind the temple: spray and
// the '?' hide what splits it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, DebrisFront, flashAt, floodAt, floodFrontZ, FlowArrows, kedarGround, k01, KedarWorld, kickAt, Lightning, motion, Query, SprayVeil } from "./props";
import { frontFor, KedarSet, KN, KW, NEAR, SHILA_SPLIT, SWEPT, WALL_FLOOD, WallHits, waterY, WIDE } from "./shots";
import type { V3 } from "../../three/daylight/stage";

/** the hook's wide: high over the lower town, looking up the valley at the peaks, the flood coming down at the camera */
const TOP = { pos: [45, 75, 170] as V3, look: [0, 8, -160] as V3, fov: 46 };
/** "मंदिर": over the temple's roof, starting down toward its back */
const ROOF = { pos: [45, 80, 60] as V3, look: [0, 8, -25] as V3, fov: 44 };
/** "पीछे": medium on the parting point a few steps behind the temple */
const PART = { pos: [26, 66, -118] as V3, look: [0, 0, 18] as V3, fov: 44 };
const PART_AT: V3 = [0, 4, -30];
/** the two streams the flood splits into behind the temple, past its sides (valley metres), the same lines as Split's */
const STREAM: [number, number][] = [[0, -52], [14, -38], [26, -14], [30, 12], [32, 42], [38, 80], [46, 130], [56, 180]];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const kedar = m.at("केदारनाथ", 12);
  const cut = Math.max(kedar + 14, 22);
  const baadh = Math.max(m.at("बाढ़", 32), cut + 4);
  const hisson = Math.max(m.at("हिस्सों", 52), baadh + 10);
  const bant = Math.max(m.at("बँट", 70), hisson + 8);
  const mandir = Math.max(m.at("मंदिर", 98), bant + 10);
  const peeche = Math.max(m.at("पीछे", 120), mandir + 8);
  // frame 0 is lit by a lightning strike as the boulder hits
  const bolts = [0, cut + 30, hisson + 4];
  const flash = flashAt(f, bolts);

  if (f < cut) {
    // frame 0: the boulders already hitting the back wall, close, the water piling against the stone
    const pose = camPath(f, [
      KN(0, [9, 6.5, -24], [0.5, 3.8, -15.5], 40),
      KN(kedar - 2, [8, 6.2, -22.5], [0.5, 3.8, -15.5], 38, 14),
    ], 18, 0.02, cut);
    return (
      <KedarWorld f={f} look={pose.look} focus={pose.look} night={1} s={NEAR} flash={flash} shadowBox={6}>
        <CamNow pose={pose} />
        <KedarSet gone={SWEPT} f={f + 40} s={NEAR} night={1} rain={0.9} flood={WALL_FLOOD} rainAt={[0, 14, -24]} rainBox={[50, 30, 40]}>
          <WallHits f={f} hit={[-4, kedar]} len={26} />
          <Lightning f={f} hits={bolts} at={[-120, 520, -900]} len={420} width={4} />
        </KedarSet>
      </KedarWorld>
    );
  }

  // the hook's own shot: the flood's front comes down the valley and parts behind the temple
  const front = frontFor(-260) + (frontFor(250) - frontFor(-260)) * k01(f, cut, Math.max(30, end - cut));
  const pose = camPath(f, [
    KW(cut, TOP.pos, TOP.look, TOP.fov),
    KW(baadh, [50, 110, 150], [0, 5, -60], 46, 34),
    KW(mandir - 4, ROOF.pos, ROOF.look, ROOF.fov, 22),
    KW(peeche - 6, PART.pos, PART.look, PART.fov, Math.max(14, end - peeche + 8)),
  ], 22, 0.02, end);
  const fl = { front, split: SHILA_SPLIT, level: 6 };
  const camM: V3 = [pose.pos[0] / WIDE, pose.pos[1] / WIDE, pose.pos[2] / WIDE];
  const dist = Math.hypot(camM[0] - PART_AT[0], camM[1] - PART_AT[1], camM[2] - PART_AT[2]);
  const blink = f < cut + 5 ? Math.sin(((f - cut) / 5) * Math.PI) : 0;
  // the parting point: spray boils up as the front reaches it, the '?' pops over it on "हिस्सों" and swells on "पीछे"
  const reach = k01(f, hisson - 8, 12);
  return (
    <KedarWorld f={f} look={pose.look} night={1} s={WIDE} flash={Math.max(flash, 0.6 * blink)} shadowBox={pose.pos[1] > 12 ? 26 : 10}>
      <CamNow pose={pose} />
      <KedarSet f={f + 40} s={WIDE} night={1} rain={0.85} flood={{ front, split: SHILA_SPLIT, level: 6, debris: 1, boulders: 1 }}>
        {/* "हिस्सों": the two streams, drawn as chevrons running past both sides of the temple from the parting point */}
        {[-1, 1].map((side) => (
          <FlowArrows key={side} f={f + (side > 0 ? 17 : 0)} path={STREAM.map(([x, z]) => [side * x, waterY(side * x, z, f + 40, fl) + 0.6, z] as V3)}
            k={k01(f, bant - 4, 14)} n={10} s={9} speed={0.012} hit={bant} lift={1.5} />
        ))}
        {/* the flood's front: a churning lip of mud and foam rolling down the valley (not the flat water's sheer edge) */}
        <DebrisFront f={f} x0={-170} x1={170} zAt={(x) => floodFrontZ(fl.front, x)} groundAt={kedarGround} topAt={(x) => floodAt(x, floodFrontZ(fl.front, x) - 10, { t: f + 40, front: fl.front, split: fl.split, level: fl.level }).y} h={3} rocks={8} seed="Hook" />
        <SprayVeil t={f} at={PART_AT} k={reach} s={12} hit={hisson} />
        <Query at={[PART_AT[0], PART_AT[1] + 26 + 0.04 * dist, PART_AT[2]]} k={k01(f, hisson, 8) * (1 + 0.25 * kickAt(f, peeche, 14))} s={0.16 * dist} t={f} hit={peeche} />
        <Lightning f={f} hits={bolts} at={[-260, 1100, -1250]} len={760} width={7} />
      </KedarSet>
    </KedarWorld>
  );
};
export default Hook;

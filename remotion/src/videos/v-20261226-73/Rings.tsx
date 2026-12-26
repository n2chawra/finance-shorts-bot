// Rings: "और आगे का धक्का? मशीन पीछे के कंक्रीट छल्ले को धकेलकर खिसकती है।"
// Matched from Pipe's last view down the tunnel, the camera turns onto the machine's tail: the newest ring stands
// with six of its seven concrete segments placed, the red erector at the invert with the key segment on the yellow
// feeder; "धक्का": the arm lifts it off, the deck springs up and drops away while the cutter turns and the slurry streams on.
// "कंक्रीट": the erector swings the curved segment up the far side to the crown. "छल्ले": close on the crown, it
// pushes the key in between its neighbours and the ring closes with a jolt and a puff of concrete dust.
// "धकेलकर": the thrust cylinders' shoes bite onto the new ring, dust squeezing out under each. "खिसकती": wide from
// behind the rings, the chrome rods run out and the whole machine slides forward off the ring that stays put, the
// cutterhead biting deeper into the clay, clods spilling from the face.
import React from "react";
import { TermPin } from "../../three/daylight/termpin";
import { PushArrows } from "./chamber";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import {
  A, anchorAt, camsFrom, su, DIS_PATH, DIS_R, DIS_Z, ease, FaceSpill, Feeder, k01, KEY, KeySeg, MS, mw, OX, PIPE_END, polar, poseAt,
  Puffs, REACH0, RINGS_OPEN, SectionPipe, shaken, SHOES, spinAt, TailHoses, TailMachine, TailWorld, TP, TUNNEL_PATH, WorkLamp,
} from "./tail";

const PI = Math.PI;

const Rings: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = m.end;
  const kon = Math.max(m.at("कंक्रीट", Math.round(end * 0.55)), 30);
  const chhalle = Math.max(m.at("छल्ले", Math.round(end * 0.64)), kon + 6);
  const dhakel0 = Math.max(m.at("धकेलकर", Math.round(end * 0.75)), chhalle + 6);
  const khisak0 = Math.max(m.at("खिसकती", Math.round(end * 0.86)), dhakel0 + 6);

  // ---- the erector: lift off the feeder, swing up the far side to the crown, push the key in
  // "धक्का": the arm lifts the key off the feeder deck, which springs up unloaded and then drops away
  const g1 = m.at("धक्का", Math.max(8, Math.round(kon * 0.35)));
  const s0 = kon, s1 = Math.max(kon + 18, chhalle + 2);
  const r0 = Math.max(chhalle, s1 - 2), land = r0 + 9;
  const placed = f >= land;
  let ang = PI / 2, reach = REACH0;
  if (f < s0) reach = REACH0 * (1 - k01(f, g1, 14));
  else if (f < r0) { ang = PI / 2 + PI * ease((f - s0) / (s1 - s0)); reach = 0.08 * Math.sin(clamp((f - s0) / (s1 - s0)) * PI); }
  else if (f < land) { ang = 1.5 * PI; reach = ease((f - r0) / (land - r0)); }
  else { ang = 1.5 * PI; reach = 1 - 0.65 * k01(f, land + 3, 12); }
  const deckDrop = 0.18 * k01(f, g1 + 5, 16);

  // ---- the thrust: shoes bite on "धकेलकर", the machine slides one ring forward on "खिसकती"
  const dhakel = Math.max(dhakel0, land + 3);
  const khisak = Math.max(khisak0, dhakel + 6);
  const slide = Math.max(24, end - khisak - 2);
  const push = placed ? 0.04 * k01(f, dhakel, 6) + 0.96 * k01(f, khisak, slide) : 0;
  const adv = push * MS.ringW;
  // the model draws the rods closed (push 1) while a ring is being built, and from push 0 again once it is closed
  const modelPush = placed ? push : 1;
  const rings = placed ? 3 : RINGS_OPEN;

  // ---- the camera: from Pipe's last view onto the tail (medium), close on the crown, wide behind the rings
  const ev = { कंक्रीट: kon, छल्ले: chhalle, धकेलकर: dhakel, खिसकती: khisak };
  const anchors = {
    tail: anchorAt([-10.6, 7.6, -1.5], [-2.6, 10.6, 19.5], "medium"),
    crown: anchorAt([-10.2, 12.0, -1.1], [-8.5, 9.6, 4.6], "close"),
    side: anchorAt([-4.0, 6.5, -1.5], [-17.5, 13.0, 25.0], "wide"),
  };
  // one medium that holds the whole ring being built (the erector, the key, the cylinders), then one pull out on
  // "खिसकती" to see the whole machine slide forward off it
  const cams = camsFrom(p.beat.params, ["tail", "side"], [
    { sec: 0, size: "medium" }, { at: "खिसकती", size: "wide" },
  ]);
  // the pull out to the side wide is eased by hand over about 1.2 s from just before "खिसकती" (the word camera's
  // 24-frame glide jumped); the medium on the tail holds until then
  const parked = poseAt(f, ev, cams.slice(0, 1), anchors, PIPE_END, 22);
  const side = { pos: su([-17.5, 13.0, 25.0]), look: su([-4.0, 6.5, -1.5]) };
  const pe = (() => { const x = clamp((f - (khisak - 8)) / 36); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; })();
  const lp = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * pe, a[1] + (b[1] - a[1]) * pe, a[2] + (b[2] - a[2]) * pe];
  const pose = shaken({ pos: lp(parked.pos, side.pos), look: lp(parked.look, side.look), fov: parked.fov }, f, land, 0.01, 10);

  // ---- puffs: concrete dust at the key's seams as it seats, then under each shoe as they bite
  const seam = (side: number, dx: number): V3 => mw(polar(MS.erectorX + dx, MS.ringRi + 0.05, 1.5 * PI + side * (KEY / 2)));
  const bursts = [
    ...[-0.7, 0, 0.7].map((dx) => ({ at: seam(-1, dx), f0: land - 1, n: 4, size: 0.16, spread: 0.5, color: "#cfc8ba", life: 22 })),
    ...SHOES.map((c, i) => ({ at: mw(polar(MS.shoeX - 0.05, 6.25, c)), f0: dhakel + 3 + (i % 3), n: 3, size: 0.12, spread: 0.35, color: "#c4bdb0", life: 18 })),
  ];
  const spin = spinAt(f, 0.05 * Math.max(0, f - khisak) * k01(f, khisak, 10));
  // the face line in creek metres as the cutterhead moves into the clay
  const faceAt = (ff: number) => OX + 0.55 + MS.ringW * (0.04 + 0.96 * k01(ff, khisak, slide));
  return (
    <TailWorld f={f} pose={pose} focus={pose.look} bokeh={1.8}>
      <TailMachine adv={adv} spin={spin} crush={0.15 + 0.12 * Math.sin(f * 0.35)} push={modelPush} ringsBuilt={rings} erector={ang} reach={reach} t={f / 30 + 9}>
        <SectionPipe id="dis" path={DIS_PATH} z={DIS_Z} r={DIS_R} front={1e6} t={f + 200} flow={0.4} bits={44} bitSize={1.2} />
        <Feeder drop={deckDrop} f={f} hit={g1} />
        {!placed ? <KeySeg ang={ang} reach={reach} glow={0.55 * k01(f, g1, 10)} /> : null}
        <WorkLamp at={[-9.0, 9.5, 3.5]} k={1} reach={20} />
        <WorkLamp at={[-11.0, 3.0, 3.0]} k={0.7} reach={12} />
        {/* "खिसकती": one thick arrow over the machine shows which way it slides, off the ring that stays put */}
        <PushArrows f={f} list={[{ from: [-13.5, A + 6.2], to: [-3.5, A + 6.2] }]} k={k01(f, khisak - 2, 12)} w={0.42} color="#f2c21b" hit={khisak + 10} z={3.2} xray />
        {/* the ring the line names, pinned as it closes */}
        <TermPin at={polar(MS.erectorX - 0.4, MS.ringRo + 0.05, 1.35 * PI)} term="कंक्रीट छल्ला" start={chhalle} f={f} offset={[-1.6, 1.4, 1.2]} px={52} badge={0.35} color="#e0892e" />
      </TailMachine>
      <TailHoses adv={adv} />
      <SectionPipe id="tun" path={TUNNEL_PATH} z={TP.z + TP.r + 0.02} r={TP.r} front={1e6} t={f + 200} flow={1.1} bits={150} />
      <Puffs f={f} seed="rg" bursts={bursts} />
      {placed ? <FaceSpill f={f} t0={khisak} t1={khisak + slide} faceAt={faceAt} /> : null}
      <pointLight position={mw([-20, 9.5, 3])} intensity={0.4} distance={2.5} decay={2} color="#ffe9c4" />
      {/* a light on the face so the cutterhead's bite reads in the wide */}
      <pointLight position={mw([2.5, A, 6])} intensity={0.5 * k01(f, khisak - 10, 10)} distance={2.2} decay={2} color="#ffe4bc" />
    </TailWorld>
  );
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export default Rings;

// Pump: "मिट्टी-पानी का घोल, जिसे दीवार के पार बुलबुला दबाता है।"
// Opens on Wall's last framing (medium on the full chamber), the slurry still running in from the nozzle and the
// chamber behind the wall filling in the dark.
// "दीवार": the camera slips down and under the submerged wall's open bottom into the chamber behind it, following the
// slurry grains that drift through the opening.
// "बुलबुला": it looks up to the top of that chamber: the dark lifts and the air cushion is there, a big silver bubble
// over the slurry; the '?' punches and pops.
// "दबाता": pulling back wide, the bubble swells and presses: the slurry streams down, under the wall and forward through
// the cutter onto the face, push arrows run to the face, the face's bulge flattens and a slurry skin forms on it.
import React from "react";
import { TermPin } from "../../three/daylight/termpin";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  AirBubble, Flash, bump, Bulge, ChamberWorld, chamberCam, chamberLevel, cushionLevel, GapSlurry, Glint, k01, Level, Pour, PushArrows, Query, Shade, Skin, SLURRY_ARROWS, SLURRY_TAN, springIn,
  Stream, T0, VIEW,
} from "./chamber";

const Pump: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ts = T0.pump + f / 30;
  const deewar = Math.max(m.at("दीवार", 40), 8);
  const bulbula = Math.max(m.at("बुलबुला", 65), deewar + 12);
  const dabata = Math.max(m.at("दबाता", 78), bulbula + 8);
  const pose = chamberCam(f, [
    { at: 0, ...VIEW.wallEnd },
    // "बुलबुला": up to the bubble, framed so the chamber and the face stay in; held while it presses ("दबाता")
    { at: bulbula - 12, ...VIEW.pumpEnd, glide: 36 },
  ]);
  // the cushion's chamber fills to its level under the dark, then the bubble swells and pushes the level down
  const slurry = 0.8 + 0.2 * k01(f, 0, Math.max(24, deewar)) - 0.16 * k01(f, dabata, 22);
  const lv = chamberLevel(slurry);
  const reveal = k01(f, bulbula, 10);
  const press = k01(f, dabata, 12);
  return (
    <ChamberWorld f={f} pose={pose} t0={T0.pump} cut={1} slurry={slurry}>
      <Pour f={f} k={0.75 + 0.25 * (1 - k01(f, 0, 30))} level={lv} />
      <GapSlurry level={lv} />
      <Level level={lv} t={f / 30} k={0.6} />
      {/* "दीवार": a thin drift of grains under the wall; "दबाता": the full stream to the face */}
      <Stream f={f} k={Math.max(0.35 * k01(f, deewar - 4, 10), press)} top={cushionLevel(slurry, ts)} speed={0.008 + 0.01 * press} />
      {/* "बुलबुला": the dark lifts off the silver bubble */}
      <AirBubble level={cushionLevel(slurry, ts)} k={Math.min(1, springIn(f, bulbula, 0.34, 0.13))} t={ts} swell={bump(f, dabata, 30)} />
      <Shade k={1 - reveal} />
      {/* the reveal: a flash of light off the silver bubble as the dark lifts */}
      <Flash at={[-3.85, 3.6, 0.9]} k={0.9 * bump(f, bulbula - 2, 24)} s={4.2} color="#ffffff" />
      <Glint f={f} at={[-3.85, 4.3, 0.6]} k={1 - reveal} s={0.8} />
      <Query at={[-3.85, 6.0, 0.8]} k={1 - k01(f, bulbula + 6, 9)} s={1.9} t={f} hit={bulbula} />
      <TermPin at={[-3.85, -3.0, 0.8]} term="घोल" start={m.at("घोल", 30)} end={bulbula} f={f} offset={[-1.6, -1.8, 0]} px={56} badge={0.4} color="#c8822e" />
      <TermPin at={[-3.85, 2.2, 1.0]} term="हवा का बुलबुला" start={bulbula + 6} f={f} offset={[-1.2, 2.6, 0]} px={52} badge={0.4} color="#3d9be0" />
      {/* "दबाता": the slurry's push runs to the face and the face's bulge goes flat */}
      <PushArrows f={f} list={SLURRY_ARROWS} k={k01(f, dabata + 2, 14)} w={0.3} color={SLURRY_TAN} hit={dabata + 16} xray />
      <Bulge b={0.24 * (1 - k01(f, dabata + 6, 20))} f={f} shake={1 - press} />
      <Skin k={k01(f, dabata + 14, 14)} />
    </ChamberWorld>
  );
};
export default Pump;

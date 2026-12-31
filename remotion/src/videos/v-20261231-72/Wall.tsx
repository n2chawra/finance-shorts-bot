// Wall: "टांगें दीवार जैसी भरी होतीं, तो हर लहर इसे धक्का मारती,"
// The hook's last framing of the legs at the waterline (match). "टांगें": the camera swings round them to the west face, the
// open frame of legs and braces with the swell slopping through it. "दीवार": what-if: steel plating grows up out of the sea on every face of the
// jacket, up to the cellar deck: a solid wall. "लहर": wide, a breaking crest runs in from the west and slams flat into
// the plated west face: it stops dead and piles up the wall in a white burst. "धक्का": the whole platform is shoved east
// and heels over, the deck and the cranes tipping, the crew on the deck grabbing the rail.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, kickAt, KS, motion, SeaWorld, WaterBurst } from "./props";
import { LEGS, Platform, seaT, type View } from "./shots";

const IN: View = { pos: [-35, 11, 54], look: [-4, 4, 0], fov: 44 };
/** side-on from the south-south-west: the crest runs left to right into the plated west face */
const WIDE: View = { pos: [-44, 22, 118], look: [-10, 9, 0], fov: 46 };
/** far enough back that the deck's tilt reads against the horizon */
const SHOVE: View = { pos: [-58, 24, 92], look: [4, 15, 0], fov: 44 };

const Wall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const taangen = m.at("टांगें", 3);
  const deewar = Math.max(m.at("दीवार", 16), taangen + 6);
  const lahar = Math.max(m.at("लहर", 62), deewar + 18);
  const dhakka = Math.max(m.at("धक्का", 86), lahar + 10);
  const pose = camPath(f, [
    KS(0, LEGS.pos, LEGS.look, LEGS.fov),
    // the hook's last framing, then round the legs to the west face (same size) as the line names them
    KS(taangen, IN.pos, IN.look, IN.fov, Math.max(20, deewar - taangen + 10)),
    // wide before the crest arrives, so it is seen running in and slamming into the wall on "लहर"
    KS(lahar - 14, WIDE.pos, WIDE.look, WIDE.fov, 20),
    KS(dhakka, SHOVE.pos, SHOVE.look, SHOVE.fov, 26),
  ], 22, 0.02, p.beat.frames);
  // the crest runs in at the swell's own speed and stops dead at the plated west face 6 frames after "लहर"
  const hit = lahar + 6;
  // "धक्का": shoved east and heeled over, a little overshoot, then held
  const shove = k01(f, dhakka - 3, 12);
  const roll = -0.14 * shove - 0.035 * kickAt(f, dhakka + 6, 20);
  return (
    <SeaWorld f={f} look={pose.look} shadowBox={pose.pos[2] > 100 ? 80 : 50}>
      <CamNow pose={pose} />
      <Platform f={f} t={t} wave={1} crestH={7.5} wall={k01(f, deewar - 2, 16)} hit={hit} stops roll={roll} shift={0.8 * shove} sway={Math.max(-1, Math.min(1, roll / 0.12))}
        slew={[1.9 + 0.3 * shove * Math.sin(f * 0.2), -1.3 + 0.25 * shove * Math.sin(f * 0.17 + 1)]}>
        {/* the wave piles up the wall: bursts all along the west face, a second surge after */}
        {f >= hit && [-9, -3, 3, 9, 11.6].map((z, i) => (
          <WaterBurst key={i} at={[-20.8, 1, z]} t={Math.max(0, f - hit - i * 2) / p.fps} size={17} dir={[-0.35, 1, 0.15]} seed={10 + i} count={380} mist={0.15} murk={0.1} />
        ))}
        {f >= hit + 12 && [-6, 0, 6].map((z, i) => (
          <WaterBurst key={`b${i}`} at={[-20.6, 2, z]} t={(f - hit - 12) / p.fps} size={11} dir={[-0.6, 1, 0.1]} seed={20 + i} count={260} mist={0.1} murk={0.15} />
        ))}
      </Platform>
    </SeaWorld>
  );
};
export default Wall;

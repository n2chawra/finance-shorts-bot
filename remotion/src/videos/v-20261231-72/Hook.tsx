// Hook: "मुंबई हाई पर चाय का कप नहीं हिलता, जबकि मानसून की लहरें टांगें पीटती हैं।"
// Frame 0 is the rock beat's what-if (story.json first_ten): the platform with its jacket plated in solid like a wall,
// rolling like a boat in the swell, the cranes' booms swinging, a wave bursting white up the plating; on "मुंबई" it rolls
// back hard. Then the hook's own shot: close on a worker's chai cup on the flat rail cap of the catwalk along the legs,
// the open jacket and the sea behind it out of focus; "कप": the focus pulls onto the cup and the camera eases in, the tea
// flat; "हिलता": spray bursts up off the legs behind it, the tea still flat. "लहरें": cut wide, the whole platform alone in
// the monsoon sea, a breaking crest running into its open legs and bursting white on them. "पीटती": in to the legs at
// the waterline as the crest breaks through them into foam; the deck above never moves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, KS, motion, railTop, SeaWorld, TeaCup, WaterBurst, legAt } from "./props";
import { FLASH, LEGS, Platform, WIDE, seaT, add } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const CUP: V3 = railTop(15.6);
/** close on the cup from just outside the rail, looking west along the face and down at the legs in the water */
// from outside the rail and above the cup, looking down past it at the legs in the swell inside the jacket, so the cup
// (its flat tea seen from above) and the beaten legs share the frame
const CUP_FAR = { pos: add(CUP, [0.42, 0.36, 0.62]) as V3, look: add(CUP, [-4.6, -1.7, -6.2]) as V3, fov: 46 };
const CUP_NEAR = { pos: add(CUP, [0.3, 0.26, 0.44]) as V3, look: add(CUP, [-4.6, -1.8, -6.2]) as V3, fov: 46 };
/** the legs behind the cup at the waterline, along its line of sight (the spray bursts off them on "हिलता") */
const SPRAY: V3[] = [legAt(2, 0), legAt(1, 0), legAt(6, 0)];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const mumbai = m.at("मुंबई", 2);
  const kap = Math.max(m.at("कप", 34), mumbai + 12);
  const hilta = Math.max(m.at("हिलता", 52), kap + 8);
  const lahren = Math.max(m.at("लहरें", 92), hilta + 12);
  const peet = Math.max(m.at("पीटती", 118), lahren + 10);
  const flashEnd = Math.min(kap - 6, Math.max(16, mumbai + 14));

  if (f < flashEnd) {
    // frame 0: the what-if already happening: the plated platform rolled over, the cranes swinging; it rolls back on "मुंबई"
    const roll = -0.1 + 0.04 * Math.sin(f * 0.22) + 0.05 * k01(f, mumbai, 10);
    const pose = camPath(f, [KS(0, FLASH.pos, FLASH.look, FLASH.fov), KS(mumbai, [58, 25, 76], [0, 13, 0], FLASH.fov, 18)], 22, 0.03, flashEnd);
    return (
      <SeaWorld f={f} look={pose.look}>
        <CamNow pose={pose} />
        <Platform f={f} t={t} roll={roll} shift={0.8} wall={1} sway={roll / 0.1} slew={[1.9 + 0.45 * Math.sin(f * 0.2), -1.3 + 0.35 * Math.sin(f * 0.17 + 1)]}>
          {[-9, -3, 3, 9].map((z, i) => (
            <WaterBurst key={i} at={[-20.6, 1, z]} t={(f + 14 + i * 3) / p.fps} size={11} dir={[-0.5, 1, 0]} seed={70 + i} count={260} mist={0.1} murk={0.15} />
          ))}
        </Platform>
      </SeaWorld>
    );
  }

  if (f < lahren) {
    // the cup on the rail, the legs and the sea behind it; the focus pulls onto it on "कप"
    const pose = camPath(f, [KS(flashEnd, CUP_FAR.pos, CUP_FAR.look, CUP_FAR.fov), KS(kap, CUP_NEAR.pos, CUP_NEAR.look, CUP_NEAR.fov, 26)], 22, 0.02, lahren);
    const behind = legAt(5, 0);
    const focus: V3 = f < kap ? behind : CUP;
    return (
      <SeaWorld f={f} look={CUP} shadowBox={6} focus={focus}>
        <CamNow pose={pose} />
        <Platform f={f} t={t} hit={lahren} wave={1}>
          <TeaCup at={CUP} f={f} />
          {/* "हिलता": spray bursts up off the legs behind the cup */}
          {SPRAY.map((at, i) => f >= hilta + i * 4 && (
            <WaterBurst key={i} at={add(at, [-0.8, 0.3, 0.9])} t={(f - hilta - i * 4) / p.fps} size={10 - i} dir={[0.25, 1, 0.45]} seed={81 + i} count={360} mist={0.12} murk={0.12} />
          ))}
        </Platform>
      </SeaWorld>
    );
  }

  // wide on "लहरें": the crest reaches the west legs on the word; in to the legs on "पीटती"
  const pose = camPath(f, [
    KS(lahren, [WIDE.pos[0] * 0.72 + 6, WIDE.pos[1] * 0.7 + 2, WIDE.pos[2] * 0.72 + 6], WIDE.look, WIDE.fov),
    KS(lahren + 1, [WIDE.pos[0] * 0.72, WIDE.pos[1] * 0.7, WIDE.pos[2] * 0.72], WIDE.look, WIDE.fov, Math.max(12, peet - lahren - 2)),
    KS(peet, LEGS.pos, LEGS.look, LEGS.fov, 24),
  ], 22, 0.02, p.beat.frames);
  // the crest bursts white up each column of legs as it passes it (9 m/s from the west legs at "लहरें")
  const cols = [-19.2, -6, 6, 19.2];
  return (
    <SeaWorld f={f} look={pose.look} shadowBox={pose.pos[2] > 120 ? 90 : 50}>
      <CamNow pose={pose} />
      <Platform f={f} t={t} hit={lahren} wave={1} crestH={7.5}>
        {cols.map((x, i) => {
          const at = lahren + Math.round(((x + 21) / 9) * p.fps);
          return f >= at && [11.4, -11.4].map((z, j) => (
            <WaterBurst key={`${i}${j}`} at={[x - 0.6, 1, z]} t={(f - at) / p.fps} size={17 - 2 * i} dir={[0.7, 1, 0.15 * Math.sign(z)]} seed={90 + i * 2 + j} count={380} mist={0.12} murk={0.12} />
          ));
        })}
      </Platform>
    </SeaWorld>
  );
};
export default Hook;

// Slip: "ये ज़रा-सा भी फिसलता, तो नीचे खड़ा हर इंसान कुचल जाता।"  A what-if on the hook's own stone, bigger.
// It opens on the hook's last view (the tower with nothing beside it, the stone at its resting place). "ज़रा-सा": a
// steep earth wedge rises against the tower's west face and the stone is hauled up it in a rush, men on the ropes above,
// two elephants at the rope's head near the top, ropes creaking taut. "फिसलता": close on the stone: the ropes go slack,
// it lurches back and starts to run down, its rollers spinning backwards. "कुचल": wide on the foot: it slides down the
// wedge onto the flat toward the men and the camp's huts below, dust bursting as it ploughs to a stop a few metres short
// of them while they run (harm, seen, nobody touched). Then the what-if runs back in plain sight: the stone slides back
// to its resting place, the wedge and its people sink into the ground, the men walk back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import {
  addV, mixV, CAMP_MEN, camPath, CK, DONE, Dust, footX, HaulTeam, k01, Labourer, lerp, Plain, Puff, Ramp, restHands, shapeOf, SiteWorld,
  smooth, STEEP, STEEP_L, stoneAt, STONE_REST, TOP, Vimana,
} from "./siteset";

const Slip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const za = m.at("ज़रा-सा", 17);
  const fis = Math.max(m.at("फिसलता", 33), za + 10);
  const kuc = Math.max(m.at("कुचल", 81), fis + 20);
  const back0 = kuc + 10, back1 = Math.max(back0 + 6, end - 3);

  const foot = footX(STEEP);
  const restX = STONE_REST[0] - foot;
  // the wedge rises on "ज़रा-सा" and sinks again as the what-if runs back
  const reset = k01(f, back0, back1 - back0);
  const rise = k01(f, za - 3, 12) * (1 - reset);
  const s = shapeOf(STEEP_L, TOP, 0, Math.max(0.001, rise));
  // the stone: hauled up in a rush, then the slip: a lurch, then a run down that gathers speed to the flat
  const top = 26;
  const up = lerp(restX, top + 1, k01(f, za - 3, fis - za + 2));
  const lurch = 0.9 * k01(f, fis, 5);
  const runU = Math.min(1, Math.max(0, (f - fis - 5) / Math.max(1, kuc - fis - 5)));
  const low = -12;
  const slideTo = up - lurch - (up - lurch - low) * runU * runU;
  const sx = f < fis ? up : f <= kuc ? slideTo : lerp(low, restX, reset);
  const slack = k01(f, fis, 5);
  const untie = f >= fis + 5;
  const menX = (f < fis ? up : top + 1) + 8.5;
  const sink = -(1 - rise) * 6;

  // the camera: the hook's last view; a pan to the wedge; close with the stone as it goes; wide on the foot
  const c = stoneAt(STEEP, Math.max(sx, restX));
  // on "फिसलता" the camera stays where the stone was and only turns after it, so the run back down reads as motion
  const c0 = stoneAt(STEEP, top + 1);
  const chase = mixV(c0, c, 0.55);
  const cam = camPath(f, [
    CK(0, [-114, 14, 20], [-20, 33, 0], 42),
    CK(za, [-104, 30, 58], [-44, 22, 0], 42, 14),
    CK(fis - 4, addV(c0, [3, 12, 30]), addV(f < fis ? c : chase, [0, -0.5, 0]), 46, 10),
    CK(kuc - 6, [-64, 6.5, 24], [-84, 1.8, 0], 46, 16),
    // the what-if runs back: the camera follows the stone home to its resting place, the men by it
    CK(back0 + 2, [-90, 8, 30], [-68, 2.6, 0], 44, Math.max(10, back1 - back0)),
  ], 14, 0, end);

  // the camp men below: they turn and run as it comes, and walk back as it runs back
  const run = smooth(kuc - 16, kuc + 4, f) * (1 - reset);
  const shake = f >= kuc && f < kuc + 8 ? Math.sin((f - kuc) * 2.4) * 0.12 * (1 - (f - kuc) / 8) : 0;
  const pose = { ...cam, pos: [cam.pos[0], cam.pos[1] + shake * 0.2, cam.pos[2]] as V3 };
  const sliding = f > fis && f < kuc;
  return (
    <SiteWorld f={f} pose={pose}>
      <Plain />
      <Vimana built={DONE} court={false} />
      <group position={[foot, 0, 0]}>
        {rise > 0.005 && <Ramp {...s} />}
        {/* the stone and its sledge (it never sinks) */}
        <HaulTeam s={s} at={sx} f={f} men={false} eleX={null} />
        {/* the team on the wedge: it rises and sinks with it */}
        {rise > 0.02 && (
          <group position={[0, sink, 0]}>
            <HaulTeam s={s} at={sx} f={f} sledge={false} menX={menX} rows={7} eleX={58.2} walk={up / 0.7} ewalk={0.3 + 0.02 * f} pull={1 - 0.6 * slack} slack={slack} untie={untie} />
          </group>
        )}
        {sliding && <Dust at={[sx - 6, Math.max(0, s.height * rise * Math.max(0, sx - 6) / s.length), 4]} t={f / 20} amount={1} spread={6} seed="sl1" />}
        <Puff at={[low - 6.5, 0, 0]} f={f} hit={kuc - 2} r={7} seed="slp" len={46} />
      </group>
      {CAMP_MEN.map((mn, i) => {
        const away: V3 = [-(2 + i) * 1.4 * run, 0, (i % 2 ? 1 : -1) * 3.5 * run];
        const at = addV(mn.at, away);
        const yaw = lerp(mn.yaw, Math.PI + (i % 2 ? -0.6 : 0.6), smooth(kuc - 18, kuc - 8, f) * (1 - reset));
        return <Labourer key={i} feet={at} yaw={yaw} walk={run * 3 + i * 0.3} hands={restHands(at, yaw, 0.6 * run)} lean={0.05 + 0.25 * run} turban={mn.turban} />;
      })}
    </SiteWorld>
  );
};
export default Slip;

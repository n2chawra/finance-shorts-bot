// Down: "पर इतनी ऊँचाई पर बाँस कहाँ बँधते? नीचे की बिना कटी चट्टान ही उनका मचान थी।"
// The same block (match), on its south side. "ऊँचाई": pulled out wide: the carvers small on the rough rock beside the
// new tower, the long drop of rough block under them to the trench floor; "बाँस": a ghost bamboo scaffold flickers up
// the block's side from the trench floor, the old way the eye expects; "नीचे": in to medium, the carved line steps down
// the block tier by tier, halls and walls coming out, the carvers stepping down with it; "चट्टान": they kneel on the
// uncut rock just under the line they carve; "मचान": close at their feet, a red X slams over the scaffold, it sags red
// and fades, and the uncut rock under their feet glows: that rock was the platform.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { blowsOf, CamNow, camPath, Carver, carveLevel, ChipBurst, GhostScaffold, GlowPath, hammerAt, K, KS, Kailasa, KailasaScale, KailasaWorld, k01, motion, RedX, TopGlow } from "./props";
import type { V3 } from "../../three/daylight/stage";

/** n tiers: the carved line holds, then drops a step, n times as u goes 0..1 */
const tiers = (u: number, n: number) => {
  const x = Math.min(0.9999, Math.max(0, u)) * n, i = Math.floor(x), fr = x - i;
  return (i + Math.min(1, fr * 2.5) * Math.min(1, fr * 2.5) * (3 - 2 * Math.min(1, fr * 2.5))) / n;
};
/** the carvers kneel on the strip of uncut rock between the temple's wall and the block's south face */
const CREW: [number, number][] = [[6, -16.6], [13, -16.9], [20, -16.6]];
const SCAF_Z = -18.3;

const Down: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const uchai = m.at("ऊँचाई", 19);
  const baans = Math.max(m.at("बाँस", 35), uchai + 8);
  const neeche = Math.max(m.at("नीचे", 59), baans + 12);
  const chattan = Math.max(m.at("चट्टान", 91), neeche + 12);
  const machan = Math.max(m.at("मचान", 115), chattan + 10);
  const carve = 0.3 + 0.28 * tiers(k01(f, neeche - 4, chattan - neeche + 14), 4);
  const L = carveLevel(carve);
  const Lm = carveLevel(0.3 + 0.28 * tiers(k01(machan, neeche - 4, chattan - neeche + 14), 4));
  // down inside the south trench (between the block's face and the south cliff): looking up the long drop to the
  // carvers on the top edge, the ghost scaffold climbing the face; then up to watch the line step down; then in at
  // their knees for the red X and the rock that held them
  const pose = camPath(f, [
    K(0, [-6, 26, -21.2], [12, 12, -15], 46),
    K(uchai - 6, [-2, 3.5, -21.4], [13, Math.max(L, 16) + 1, -17], 48, 18),
    K(neeche - 2, [2, 24, -21.4], [13, 12, -16], 46, 18),
    K(chattan - 6, [7, Lm + 3.2, -21.6], [13, Lm + 0.2, -16.5], 44, 16),
    K(machan + 2, [5, Lm + 4.4, -21.7], [13, Lm - 0.6, -17], 46, 14),
  ], 22, 0.02, end);
  const camM: V3 = [pose.pos[0] / KS, pose.pos[1] / KS, pose.pos[2] / KS];
  const glowY = Math.min(L, Lm);
  return (
    <KailasaWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 8 ? 22 : 5}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={carve} />
        {CREW.map(([x, z], i) => {
          const tip: V3 = [x, L + 0.35, z + 0.85];
          const per = 17 + i * 3, ph = i * 6;
          return (
            <group key={i}>
              <Carver feet={[x, L, z]} yaw={-Math.PI / 2} tip={tip} swing={hammerAt(f, per, ph)} crouch={0.95} tilt={0.5} shirt={["#e9dcc0", "#d6c7a5", "#efe6d2"][i]} cloth={["#a3361f", "#d8a336", "#b5402a"][i]} />
              <ChipBurst f={f} at={tip} hits={blowsOf(0, end, per, ph)} n={5} dir={[0, 0.8, -0.8]} spread={1.1} speed={2.4} floor={L - 0.05} size={0.06} seed={`dn${i}`} />
            </group>
          );
        })}
        <GhostScaffold x0={2} x1={26} z={SCAF_Z} y0={0} y1={Math.max(L, Lm) + 1.5} k={k01(f, baans - 2, 14)} gone={k01(f, machan + 4, 16)} f={f} step={3} out={-1.4} />
        <RedX at={[11.5, Lm - 2.6, SCAF_Z - 0.7]} ry={Math.atan2(camM[0] - 11.5, camM[2] - SCAF_Z)} s={3.4} f={f} hit={machan} out={end - 4} />
        {/* the carved line along the block's south face: it steps down tier by tier with the carvers */}
        <GlowPath pts={[[2, L + 0.06, -17.96], [14, L + 0.06, -17.96], [26, L + 0.06, -17.96]]} k={k01(f, neeche - 6, 10)} r={0.14} color="#ffc878" opacity={1 - k01(f, machan, 12)} head={false} />
        <TopGlow x0={3} x1={23} z0={-17.9} z1={-15.2} y={glowY} k={0.4 * k01(f, machan, 10)} rim={0.35} f={f} hit={machan + 6} />
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Down;

// TooRich: "तो बंद टैंक में? भाप इससे कहीं ज़्यादा, और हवा बहुत कम।"  The turn, on the same tank and gauge. "बंद": the cap
// on the filler head comes down and twists shut with a jolt: the tank is closed. "ज़्यादा": close on the gauge and the
// vapour: the haze inside thickens and darkens, and the needle shoots up past the blue band to the top of the scale, where
// it jams red against its stop (turn: the mix is far too rich to burn). "हवा": back to medium: the few air specks are
// crowded out to the walls by the thick vapour, and the blue glow of the pocket goes out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirSpecks, bandOf, BurnGauge, camPath, CK, GAUGE_AT, GAUGE_H, kick, k01, lerp, LiftedTank, MixPocket, numOf, POCKET_AT, TANK, TankWorld, tankW, TV, Vapour as Haze, vapourBox, type V3 } from "./tankset";

type Params = { fig?: { low?: string; high?: string } };

/** the vapour space's front slice behind the cut (deeper, the roof hides what is drawn from a camera looking down) */
const VB = vapourBox(0.6);
const FRONT: [V3, V3] = [[VB[0][0], VB[0][1], VB[1][2] - 0.05], [VB[1][0], VB[1][1], VB[1][2] - 0.004]];
const NEAR_POCKET: V3 = [POCKET_AT[0], POCKET_AT[1], VB[1][2] - 0.016];

const TooRich: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const low = fig.low ?? "", high = fig.high ?? "";
  const band = m.at("बंद", 6);
  const zy = Math.max(m.at("ज़्यादा", 42), band + 12);
  const hawa = Math.max(m.at("हवा", 72), zy + 12);
  const { lo, hi } = bandOf(numOf(low, 1), numOf(high, 8));
  const needle = lerp((lo + hi) / 2, 1.12, k01(f, zy - 2, 10));
  const thick = k01(f, zy - 2, 18);
  const squeeze = k01(f, hawa - 2, 18);
  const lit = 1 - k01(f, zy, 10);
  // the cap over the filler head: it comes down 2 cm and turns shut on "बंद"
  const cap = tankW(TANK.cap);
  const down = k01(f, band - 6, 8);
  const turn = k01(f, band, 6);
  const cam = camPath(f, [
    CK(0, [-0.68, 0.6, 2.62], [-0.72, 0.22, 1.7], 38),
    // "बंद": over to the filler head as the cap shuts
    // (2026-12-28: wider, so the cap shutting reads on the whole tank, its packed vapour below)
    CK(band - 8, [-0.64, 0.86, 2.74], [-0.66, 0.24, 1.7], 38, 16),
    // "ज़्यादा": close on the gauge and the haze
    CK(zy, [GAUGE_AT[0] + 0.06, GAUGE_AT[1] + 0.06, GAUGE_AT[2] + 0.5], [GAUGE_AT[0] - 0.02, GAUGE_AT[1] - 0.06, GAUGE_AT[2]], 36, 14),
    // "हवा": back to medium on the whole vapour space
    CK(hawa - 2, [-0.78, 0.5, 2.6], [-0.82, 0.16, 1.7], 38, 18),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={f < zy ? cap : GAUGE_AT} shadowBox={1.4}>
      <LiftedTank f={f} vapour={1} air={0.25 * (1 - 0.6 * squeeze)}>
        <Haze box={FRONT} k={1} rise={1} t={f + 400} n={40} seed="vp1" tint="#a97f2a" o={0.5} puff />
        <Haze box={FRONT} k={thick} rise={1} t={f + 50} n={44} seed="vp2" tint="#8f6a22" o={0.7} puff />
        <AirSpecks box={FRONT} n={12 - Math.round(9 * squeeze)} k={1} t={f} toward={NEAR_POCKET} gather={1 - squeeze} squeeze={squeeze} seed="as1" s={2.6} front />
        <MixPocket at={NEAR_POCKET} r={0.045} k={1 - squeeze} lit={lit} t={f} />
        <BurnGauge at={GAUGE_AT} h={GAUGE_H} low={low} high={high} lo={lo} hi={hi} needle={needle} k={1} glow={1 - thick * 0.7} f={f} hit={zy + 8} />
        {/* the cap coming down onto the filler head and turning shut */}
        <group position={[cap[0], cap[1] + 0.03 * (1 - down) + 0.012, cap[2]]} rotation-y={turn * 1.6} scale={1 + 0.06 * kick(f, band, 8)}>
          <mesh castShadow>
            <cylinderGeometry args={[0.036, 0.038, 0.022, 20]} />
            <meshStandardMaterial color="#1e1f21" roughness={0.45} metalness={0.2} />
          </mesh>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh key={i} position={[Math.cos((i / 10) * Math.PI * 2) * 0.037, 0, Math.sin((i / 10) * Math.PI * 2) * 0.037]} rotation-y={-(i / 10) * Math.PI * 2}>
              <boxGeometry args={[0.004, 0.02, 0.008]} />
              <meshStandardMaterial color="#2a2b2e" roughness={0.5} />
            </mesh>
          ))}
        </group>
      </LiftedTank>
    </TankWorld>
  );
};
export default TooRich;

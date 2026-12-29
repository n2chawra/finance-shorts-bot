// Triangle: "पर भाप अकेले नहीं जलती, उसे हवा में घुलना पड़ता है,"  On the same tank, close on the packed vapour. "भाप":
// one wisp of it drifts forward out of the haze toward us. "हवा": close on the vent corner: a few pale-blue specks of air
// drift in from the vent into the haze. "घुलना": back to medium: vapour and those specks swirl together in one small pocket
// by the vent, the only place they mix.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirSpecks, camPath, CK, k01, LiftedTank, mixV, MixPocket, POCKET_AT, Soft, Spark, TankWorld, TV, Vapour as Haze, vapourBox, VENT_AT, type V3 } from "./tankset";

/** where vapour and air meet by the vent, brought to the front slice behind the cut */
const NEAR_POCKET: V3 = [POCKET_AT[0], POCKET_AT[1], vapourBox(0.6)[1][2] - 0.016];

const Triangle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bhap = m.at("भाप", 6);
  const hawa = Math.max(m.at("हवा", 36), bhap + 12);
  const ghul = Math.max(m.at("घुलना", 62), hawa + 12);
  const jal = Math.max(m.at("जलती", 26), bhap + 6);
  const box = vapourBox(0.6);
  // the wisp: out of the haze toward the camera, then back in
  const w = k01(f, bhap, 26) * (1 - k01(f, hawa + 6, 16));
  const wispAt: V3 = mixV([-0.86, 0.17, 1.745], [-0.84, 0.18, 1.772], w); // in the front slice, so the roof never hides it
  // the air: in from the vent, spreading a little, then gathered into the pocket
  const inK = k01(f, hawa - 8, 12);
  const spread = k01(f, hawa - 6, 24);
  const gather = k01(f, ghul - 2, 18);
  // 2026-12-28: the air and the pocket sit in the front slice of the vapour space, just behind the cut, so the roof never
  // hides them from a camera looking down into the section
  const front = box[1][2];
  const vent: V3 = [VENT_AT[0], VENT_AT[1], front - 0.012];
  const airBox: [V3, V3] = [mixV(vent, [box[0][0], box[0][1], front - 0.03], 0.35 * spread), mixV(vent, [box[1][0], box[1][1], front - 0.004], 0.35 * spread)];
  const cam = camPath(f, [
    // from the vapour beat's last view: the whole vapour space under the roof, the fizzling spark in its middle
    CK(0, [-0.8, 0.5, 2.45], [-0.83, 0.18, 1.7], 36),
    // "हवा": one eased move over to the vent corner as the air comes in (no extra push on "भाप": the wisp comes to us)
    CK(hawa - 4, TV.vent.pos, TV.vent.look, 34, 20),
    // "घुलना": back to medium on the pocket
    CK(ghul, [-0.66, 0.5, 2.45], [-0.7, 0.18, 1.68], 38, 20),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={f < hawa ? wispAt : NEAR_POCKET} shadowBox={1.4}>
      <LiftedTank f={f} vapour={1} air={0.25 * inK}>
        <Haze box={[[box[0][0], box[0][1], box[1][2] - 0.05], [box[1][0], box[1][1], box[1][2] - 0.004]]} k={1} rise={1} t={f + 200} n={44} seed="vp1" f={f} hit={bhap} tint="#a97f2a" o={0.6} puff />
        <Soft at={wispAt} s={[0.16, 0.09]} color="#a97f2a" o={0.9 * w} rot={f * 0.02} order={6} />
        {/* "जलती": a spark in the vapour alone fizzles out: nothing catches */}
        <Spark at={[-0.84, 0.175, 1.8]} f={f} hit={jal} len={16} s={2.2} seed="ndsp" solid />
        {/* the ember itself: a hot bead that flares in the vapour and dies without catching (drawn over the cut face) */}
        {/* the ember itself, big and hot: it flares in the packed vapour, then chokes to a dull red bead and a wisp of smoke:
            nothing catches (drawn over the cut face so it reads on the cream) */}
        {f >= jal - 1 && f < jal + 26 && (() => {
          const u = k01(f, jal - 1, 6), d = k01(f, jal + 8, 16);
          return (
            <group position={[-0.84, 0.175 - 0.012 * d, 1.8]}>
              <mesh scale={0.018 * u * (1 - 0.55 * d)} renderOrder={9}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshBasicMaterial color={d < 0.3 ? "#ffd24a" : "#b8401a"} depthTest={false} transparent opacity={1 - 0.6 * d} toneMapped={false} />
              </mesh>
              <mesh scale={0.045 * u * (1 - 0.8 * d)} renderOrder={8}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshBasicMaterial color="#ff6a10" depthTest={false} transparent opacity={0.45 * (1 - d)} toneMapped={false} />
              </mesh>
              {d > 0.2 && <mesh position={[0, 0.02 * d, 0]} scale={[0.02, 0.03 * d, 0.01]} renderOrder={8}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshBasicMaterial color="#3a3430" depthTest={false} transparent opacity={0.55 * d * (1 - k01(f, jal + 20, 6))} />
              </mesh>}
            </group>
          );
        })()}
        <AirSpecks box={airBox} n={9} k={inK} t={f} toward={NEAR_POCKET} gather={gather} seed="as1" s={2.2} />
        <MixPocket at={NEAR_POCKET} r={0.05} k={gather} t={f} />
      </LiftedTank>
    </TankWorld>
  );
};
export default Triangle;

// Hook: "Apple's iPhone stays sharp in shaky hands. How?" A night street; an iPhone held
// up in a clay hand, its back and camera bump toward us (medium), already trembling at frame 0. "Apple's": the Apple
// logo over it; "sharp": a sharp photo card of street lights pops out beside it; "night": the lamps brighten; "shaky":
// red wobble arrows at its sides; "hands": the hand trembles harder; "How": the camera pushes in on the bump as it turns
// see-through and the sensor glows, sliding against the shake.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, Focus, IPhonePro, NightStreet, PhoneHand, PhotoCard, Stage3D } from "../../three/index";
import { Arrow, BUMP, BUMPSHOT, counterOf, glide, k01, NIGHT, OPEN, P, Punch, RecTag, shakeOf } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const apple = m.at("apples", 0);
  const sharp = m.at("sharp", 16);
  const night = m.at("night", 22);
  const shakes = m.at("shakes", 40);
  const hand = m.at("hand", 50);
  const moving = m.at("moving", 80);
  const tilt = shakeOf(f, 0.6 + 0.8 * k01(f, hand, 10));
  const see = k01(f, moving, 14);
  const flick = k01(f, shakes, 8) * (1 - k01(f, moving + 4, 12));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1} dof={1} blur={1} light={0.8} fog={{ near: 9, far: 24 }}
        overlay={<>
          <RecTag />
          {f >= apple && (
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: (f < 2 ? 1 : k01(f, apple, 8)) * (1 - k01(f, moving, 10)) }}>
              <g transform={`translate(540, ${420 + 4 * Math.sin(f * 0.08)})`}><Photo name="apple" s={150} t={f / 30} /></g>
            </svg>
          )}
        </>}>
        {/* one eased push from the phone in the hand onto its bump, started just after "shaky" and landing on the last frame exactly
            where the next beat's shot begins, which carries the push on to the sensor (no jump at the cut) */}
        <Camera3D keys={glide([OPEN, { ...BUMPSHOT, at: shakes + 8, d: 3.6, dur: Math.max(16, p.beat.frames - 1 - (shakes + 8)) }])} seed="v2021-hook" />
        <Focus at={f < hand + 4 ? P : BUMP} range={f < hand + 4 ? 3 : 1.4} />
        <NightStreet position={[0, 0, -5]} span={10} on={0.55 + 0.45 * k01(f, night, 10)} />
        <group position={P}>
          <Punch f={f} hit={[shakes, sharp]} amount={0.03}>
            <group rotation={[tilt[0], 0, tilt[1]]}>
              <IPhonePro see={see} shift={counterOf(tilt, 1.2)} sensorLit={0.3 + 0.6 * see} f={f} hit={[moving]} />
              <PhoneHand />
            </group>
          </Punch>
          <Arrow at={[-0.72, 0.75, 0.25]} dir={[-1, 0.25 * Math.sin(f * 0.6)]} len={0.36} k={flick} />
          <Arrow at={[0.72, 0.75, 0.25]} dir={[1, -0.25 * Math.sin(f * 0.6)]} len={0.36} k={flick} />
          {/* the sharp night photo it takes, held up in front of the phone's back on "sharp", gone as the push begins */}
          <PhotoCard position={[-0.12 - 1.6 * k01(f, shakes, 10, Easing.in(Easing.cubic)), -0.2, 0.42]} rotation-y={0.12} rotation-z={0.06 * Math.sin(f * 0.2) + 0.5 * k01(f, shakes, 10)} k={f >= shakes + 10 ? 0 : k01(f, sharp, 12, Easing.out(Easing.back(1.5)))} w={0.82} />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Hook;

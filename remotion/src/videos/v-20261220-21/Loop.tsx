// Loop: "Lens or sensor: which would you rather move? In your iPhone, it's the sensor, every time your hand shakes."
// The night street from the hook, wide. "Lens": a small lens barrel floats up at the left of the phone; "sensor": a
// sensor chip at the right; "move": both rock, the lens dimming; "iPhone" (medium): the camera glides in to the phone
// in the hand as the two fold into the bump; "every": the sensor glows inside the see-through bump; "hand": the hand
// trembles; "shakes": the bump turns solid again on the hook's frame.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CameraModule, Focus, IPhonePro, Label3D, NightStreet, PhoneHand, SensorChip, Stage3D, TECH } from "../../three/index";
import { BUMP, counterOf, glide, IllTag, k01, NIGHT, OPEN, P, shakeOf } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lens = m.at("lens", 2);
  const sensor = m.at("sensor", 16);
  const move = m.at("move", 36);
  const iphone = m.at("iphone", 56);
  const every = m.at("every", 76);
  const hand = m.at("hand", 90);
  const shakes = m.at("shakes", 100);
  const fold = k01(f, iphone, 22);
  const tilt = shakeOf(f, 0.25 + 0.9 * k01(f, hand, 10));
  const see = k01(f, every - 6, 10) * (1 - k01(f, shakes, 12));
  const rockA = 0.25 * Math.sin(Math.max(0, f - move) * 0.3) * k01(f, move, 6) * (1 - fold);
  const toBump = (x: number, y: number): [number, number, number] => [x + (BUMP[0] - x) * fold, y + (BUMP[1] - y) * fold, 0.9 * (1 - fold) + BUMP[2] * fold];
  const inL = k01(f, lens, 14, Easing.out(Easing.back(1.6)));
  const inS = k01(f, sensor, 14, Easing.out(Easing.back(1.6)));
  const bob = (ph: number) => 0.04 * Math.sin(f * 0.12 + ph);
  const sz = 1 - 0.9 * fold;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1} dof={1} blur={1} light={0.8} fog={{ near: 9, far: 24 }} overlay={<IllTag />}>
        <Camera3D keys={glide([{ ...OPEN, d: 8.2 }, { ...OPEN, at: iphone, dur: 26 }])} seed="v2021-loop" />
        <Focus at={f < iphone ? [0, P[1], 0] : BUMP} range={3} />
        <NightStreet position={[0, 0, -5]} span={10} />
        <group position={P}>
          <group rotation={[tilt[0], 0, tilt[1]]}>
            <IPhonePro see={see} shift={counterOf(tilt, 1.2)} sensorLit={0.4 + 0.5 * see} f={f} hit={[every, shakes]} />
            <PhoneHand />
          </group>
        </group>
        {/* a cool key light on the floating lens module so its barrel and coils read against the night */}
        <pointLight position={[-1.3, P[1] + 1.1, 1.8]} intensity={Math.round(2.2 * (1 - fold) * 10) / 10} distance={2.4} color="#cfe3ff" />
        {fold < 0.97 && f >= lens && (
          <group position={toBump(-0.88, P[1] + 0.8 + bob(0))} rotation-z={rockA} scale={0.42 * sz * inL}>
            <CameraModule kind="lens" shift={0.12 * Math.sin(f * 0.3)} coils={0.6 * (1 - k01(f, move, 12))} lit={0.7} dim={k01(f, move, 12) * 0.8} f={f} hit={[lens, move]} />
          </group>
        )}
        {fold < 0.97 && f >= sensor && (
          <group position={toBump(1.0, P[1] + 1.0 + bob(1.5))} rotation-z={-rockA} scale={sz * inS}>
            <SensorChip w={0.62} lit={0.5 + 0.4 * k01(f, move, 10)} f={f} hit={[sensor, move]} bayer={0.8} />
          </group>
        )}
        <Label3D at={[-0.88, P[1] + 0.5, 0.9]} offset={[0, -0.35, 0]} text="LENS" start={lens + 4} end={iphone} px={50} color={TECH.white} align="center" />
        <Label3D at={[1.0, P[1] + 0.65, 0.9]} offset={[0, -0.35, 0]} text="SENSOR" start={sensor + 4} end={iphone} px={50} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;

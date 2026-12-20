// Sensor: "The sensor itself. The chip that catches the light floats free and slides the other way, against every
// wobble of your hand." Close on the see-through bump of the same phone (the hook's shot). "sensor": the sensor under
// the main lens lights and SENSOR writes on; "light": a beam of street light runs in through the lens onto it;
// "slides": the phone tips one way and the sensor slides the other; "other": a red arrow on the phone, a cyan one on the
// sensor, opposite; "wobble": the camera pulls back to the phone in the hand, the sensor countering every wobble.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, IPhonePro, Label3D, LightBeam, NightStreet, PhoneHand, Stage3D, TECH } from "../../three/index";
import { Arrow, BUMP, BUMPSHOT, counterOf, glide, IllTag, k01, NIGHT, OPEN, P, SENSOR_W, shakeOf } from "./props";

const Sensor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sensor = m.at("sensor", 2);
  const chip = m.at("chip", 22);
  const light = m.at("light", 40);
  const slides = m.at("slides", 64);
  const other = m.at("other", 80);
  const wobble = m.at("wobble", 100);
  const hand = m.at("hand", 120);
  // one big deliberate tip on "slides", then the hand's usual shake grows back from "wobble"
  const big = 0.09 * Math.sin(Math.PI * k01(f, slides, 26));
  const base = shakeOf(f, 0.35 + 0.9 * k01(f, wobble, 12));
  const tilt: [number, number] = [base[0], base[1] + big];
  const lit = k01(f, sensor, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1} dof={1} blur={1} light={0.8} fog={{ near: 9, far: 24 }}
        overlay={<IllTag />}>
        {/* the hook's push carried on: from where the hook landed in to the sensor, then one slow pull back to the hand */}
        <Camera3D keys={glide([{ ...BUMPSHOT, d: 3.6 }, { ...BUMPSHOT, at: 1, d: 2.6, dur: Math.max(12, sensor + 10) }, { ...OPEN, at: wobble - 14, d: 6.3, dur: 40 }])} seed="v2021-sensor" />
        <Focus at={f < wobble + 6 ? BUMP : P} range={f < wobble + 6 ? 1.4 : 3} />
        <NightStreet position={[0, 0, -5]} span={10} />
        <group position={P}>
          <group rotation={[tilt[0], 0, tilt[1]]}>
            <IPhonePro see={1} shift={counterOf(tilt, 1.4)} sensorLit={0.35 + 0.6 * lit + 0.3 * k01(f, chip, 8) * (1 - k01(f, chip + 14, 10))} f={f} hit={[sensor, chip, slides]} />
            <PhoneHand />
          </group>
          <Arrow at={[0.75, 1.3, 0.2]} dir={[1, 0]} len={0.5} k={k01(f, other, 8) * (1 - k01(f, wobble + 10, 10))} />
        </group>
        <Arrow at={[SENSOR_W[0] + 0.12, SENSOR_W[1] + 0.16, SENSOR_W[2] + 0.1]} dir={[-1, 0]} len={0.32} r={0.018} color={TECH.cyan} k={k01(f, other, 8) * (1 - k01(f, wobble + 10, 10))} />
        {/* a narrow shaft of street light from the upper left, in through the main lens onto the sensor */}
        <LightBeam from={[SENSOR_W[0] - 1.1, SENSOR_W[1] + 1.5, 1.4]} to={[SENSOR_W[0], SENSOR_W[1], SENSOR_W[2] + 0.05]} k={k01(f, light - 4, 14) * (1 - k01(f, wobble, 12))} r0={0.1} r1={0.035} opacity={0.4} />
        <Label3D at={[SENSOR_W[0], SENSOR_W[1], SENSOR_W[2] + 0.05]} offset={[-0.55, 0.45, 0.1]} text="SENSOR" sub="the chip that catches light" start={sensor + 2} end={wobble} px={50} color={TECH.cyan} />
        <Label3D at={[0.9, P[1] - 0.6, 0.2]} offset={[0.2, -0.5, 0.2]} text="your hand" start={hand} px={46} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Sensor;

// Flap: "Its front flap swings steep for the corner, and the air rushing over it shoves the nose down."
// The same night circuit, braking for the corner, from the hook's last framing (close on "heroNear", whole car).
// "front": the camera eases straight in on the front wing (close, the whole wing, nose and front wheels) and its
// flap lights; "steep": the flap swings up steep; "corner": the car turns in, the corner's kerb
// sweeping into frame; "air": glowing air streams flow over the wing and are thrown upward off the flap; "shoves":
// blue arrows push down on the wing; "nose" (medium, 3/4 on the nose, lower so the dip reads): the nose dips toward the track.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, F1, Focus, ForceArrows, NightTrack, Stage3D } from "../../three/index";
import { AirOver, camKeys, Car, k01, NIGHT, Pulse, RecTag } from "./props";
import { Trackside } from "./props";

const Flap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fr = m.at("front", 2);
  const steep = m.at("steep", 12);
  const corner = m.at("corner", 24);
  const air = m.at("air", 34);
  const shoves = m.at("shoves", 50);
  const down = m.at("down", 62);
  const open = 1 - k01(f, steep, 12);
  let shift = 0;
  for (let x = 0; x < f; x++) shift += 0.7 - 0.35 * k01(x, steep, 30);
  const turn = 0.18 * k01(f, corner, 24);
  const dip = -0.06 * k01(f, shoves, 14, Easing.out(Easing.back(1.4))) - 0.02 * k01(f, down, 8) + 0.015 * k01(f, down + 10, 14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={0.8} dof={0.6} blur={1} light={0.85} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-flap" />
        <Focus at={[2.5, 0.3, 0]} range={5} />
        <directionalLight position={[4, 9, 6]} intensity={1.4} color="#fff2de" castShadow />
        <pointLight position={[3.5, 2, 2.5]} intensity={6} color="#ffe2b0" />
        <group rotation-y={-turn}>
          <Trackside shift={shift} />
        <NightTrack shift={shift} kerbZ={-1.2 + 0.6 * k01(f, corner, 20)} />
        </group>
        <Car f={f} hit={[steep, down]} pos={[0, dip * 0.5, 0]} pitch={dip} front={open} rear={1 - k01(f, steep + 4, 12)} steer={0.22 * k01(f, corner, 12)} brake={k01(f, fr, 10)} frontLit={k01(f, fr, 6) * (1 - 0.6 * k01(f, shoves, 12))} spin={-shift / 0.36} />
        <Pulse f={f} at={fr} c={[2.7, 0.3, 0]} r1={1.4} />
        <Pulse f={f} at={steep} c={[2.7, 0.3, 0]} r1={1.4} color="#ffffff" />
        <AirOver from={[3.6, F1.frontWing[1], 0]} tail={2.32} ys={[0.04, 0.14, 0.26]} zs={[-0.55, 0, 0.55]} up={1 - open} k={k01(f, air, 14)} flow={f * 0.05} len={2.8} width={5} color="#bff4ff" />
        <ForceArrows f={f} at={shoves} color="#4aa8ff" width={0.05} forces={[-0.6, 0, 0.6].map((z, i) => ({ from: [2.75, 1.0, z] as [number, number, number], dir: [0, -1, 0] as [number, number, number], len: 0.62, delay: i * 3 }))} />
      </Stage3D>
    </Freeze>
  );
};
export default Flap;

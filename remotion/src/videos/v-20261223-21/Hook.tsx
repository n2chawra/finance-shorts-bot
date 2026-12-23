// Hook: "Apple's M-Five never copies your photo to the GPU."
// One calm shot of the whole M5 stage (animator, round 1): the M5 package lies open and lit, its memory pool in front,
// and on the left the gaming PC's glass copy pipe running to its separate graphics card. Frame 0 is already moving:
// the M5's photo is sinking toward its pool and the PC's photo is filing into its pipe block by block.
// "Apple's": the M5's name writes on, its die brightens. "never": the PC's side is named. "copies": the PC's photo jams
// half-way down its pipe, a red ring on the jam. "photo": the M5's photo lands in its one pool, a ripple, the pool
// lights. "GPU": the graphics block lights brightest and three beams reach down from its cores into that same photo;
// the camera eases in a little from "photo" (the next beat starts on that pose).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH } from "../../three/index";
import { A_M5, ArcBeam, camKeys, coreA, GPU_A, k01, M5World, PHOTO_A, PIPE_X, POOL, Punch, q, RecTag, RED, Studio } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const apples = m.at("apples", 16);
  const never = m.at("never", 55);
  const copies = m.at("copies", 64);
  const photo = m.at("photo", 82);
  const graphics = m.at("gpu", 101);

  // the M5's photo sinks from frame 0 and lands on "photo" (eased, a small bob after it lands)
  const sink = k01(f, 0, photo, (x) => 1 - (1 - x) * (1 - x) * (1 - 0.35 * x));
  const bob = f >= photo ? 0.05 * Math.sin((f - photo) * 0.35) * Math.exp(-(f - photo) / 10) : 0;
  const landed = f >= photo;
  const g = k01(f, graphics, 10);
  const die = 0.35 + 0.45 * k01(f, apples, 12);
  const jam = k01(f, copies, 10);
  return (
    <Studio f={f} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, A_M5)} seed="v2321-hook" />
      <Focus at={f < graphics ? [-0.6, 0.3, 1.0] : POOL} range={3.5} />
      <Punch f={f} hit={[apples, photo, graphics]} at={[0, 0.2, 0.8]} amount={0.02}><M5World f={f} lid={1} cpu={die * (1 - 0.4 * g)} gpu={die + 0.25 * g} ne={die * (1 - 0.4 * g)} mem={0.4 + 0.4 * k01(f, photo, 10)}
        coreLit={(b, i) => (b === "gpu" ? 0.7 + 0.3 * k01(f, graphics + i * 2, 6) : 1)}
        photo={{ up: 1.6 * (1 - sink) + bob, spin: 0.6 * (1 - sink), bright: 0.25 }}
        rippleAt={landed ? [0, 0, 0] : undefined} rippleF={photo} ripple={0.4} poolLit={0.45 + 0.4 * k01(f, photo + 2, 10)}
        pipe={{ flow: 0.12 + 0.004 * f + 0.25 * k01(f, never, 20), jam, stuck: 0.6 + 0.4 * k01(f, copies, 10) }} ram={0.7} vram={0.25} /></Punch>
      {/* the jam: a red ring round the pipe where the PC's photo is stuck */}
      {jam > 0.02 && (
        <mesh position={[PIPE_X, 0.38, 0.4]} rotation-x={Math.PI / 2} scale={1 + 0.15 * Math.sin((f - copies) * 0.4)} material={glow(RED, q(0.85 * jam))}>
          <torusGeometry args={[0.3, 0.025, 8, 40]} />
        </mesh>
      )}
      {/* the graphics cores reach down into the photo that is already there */}
      {[1, 5, 9].map((i, n) => (
        <ArcBeam key={i} a={coreA("gpu", i)} b={[PHOTO_A[0] + (1 - n) * 0.22, PHOTO_A[1], PHOTO_A[2] - 0.1]} k={k01(f, graphics + 4 + n * 3, 16)} color={TECH.lime} lift={0.7} r={0.024} opacity={0.8} />
      ))}
      <Label3D at={[0.55, 0.45, -0.5]} offset={[0.25, 0.8, 0.2]} text="APPLE M5" start={apples} px={64} color={TECH.white} />
      <Label3D at={[PIPE_X + 0.15, 0.6, -0.9]} offset={[0.45, 0.55, -0.2]} text="GAMING PC" sub="copies to its card" start={never} px={54} color={TECH.amber} />
      <Label3D at={GPU_A} offset={[0.45, 0.55, 0.1]} text="GPU" start={graphics + 2} px={60} color={TECH.lime} />
    </Studio>
  );
};
export default Hook;

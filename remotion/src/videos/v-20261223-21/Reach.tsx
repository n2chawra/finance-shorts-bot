// Reach: "Its graphics cores reach in and edit it where the processor left it, and that shortcut hides a catch."
// Starts on the hook's last pose (the M5, its pool and the photo lying in it). "graphics": the GPU block lights;
// "cores": its cores pulse one after another; "reach": three thin lime beams arc from those cores down onto the photo;
// "edit" (the camera eases toward the pool): a bright band sweeps across the photo where the beams touch it, in place,
// and the photo brightens; "processor": the CPU block lights and its amber beam draws onto the same photo; "left": the
// photo's outline glows amber, where the processor left it; "shortcut": a white path runs along the substrate from the
// die straight into the pool; "catch": the beams dim, the pool's single outlet turns red and a red "?" rises over it.
// The PC's pipe stays dim at the left edge: it plays no part in this line.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CoreBeam, Focus, glow, Label3D, TECH } from "../../three/index";
import { A_M5, ArcBeam, camKeys, coreA, CPU_A, GPU_A, k01, M5World, OUTLET, PHOTO_A, POOL, q, RecTag, RED, Studio, UNI_DIE_FRONT, Punch } from "./props";

const PW = 1.05, PH = PW / 1.5;

const Reach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const graphics = m.at("graphics", 14);
  const cores = m.at("cores", 26);
  const reach = m.at("reach", 37);
  const edit = m.at("edit", 56);
  const processor = m.at("processor", 73);
  const left = m.at("left", 88);
  const shortcut = m.at("shortcut", 119);
  const catchF = m.at("catch", 144);
  const g = 0.75 + 0.25 * k01(f, graphics, 8);
  const dim = q(1 - 0.55 * k01(f, catchF, 10), 10);   // quantised: beams take cached materials (a new one a frame lost the GL context)
  const sweep = k01(f, edit, 34, (x) => x);          // the edit band, left to right across the photo
  const ask = k01(f, catchF, 8);
  const rise = 1 - Math.pow(1 - ask, 3);
  const outline = k01(f, left, 8) * dim;
  return (
    <Studio f={f} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, A_M5)} seed="v2321-reach" />
      <Focus at={f < edit ? [-0.2, 0.3, 1.3] : POOL} range={3.5} />
      <Punch f={f} hit={[graphics, edit, catchF]} at={GPU_A} amount={0.02}><M5World f={f + 137} lid={1} cpu={0.2 + 0.7 * k01(f, processor, 10)} gpu={g} ne={0.25} mem={0.8}
        coreLit={(b, i) => (b === "gpu" ? 0.35 + 0.65 * Math.max(k01(f, cores + i * 2, 4) * (1 - 0.5 * k01(f, cores + i * 2 + 8, 6)), k01(f, reach, 6)) : 1)}
        photo={{ up: 0, bright: 0.25 + 0.6 * sweep }} ripple={0.3 + 0.4 * k01(f, edit, 10)} poolLit={0.75}
        pipe={{ flow: 0.5 + 0.002 * f, jam: 1, stuck: 1, opacity: 0.35 }} ram={0.4} vram={0.15} ask={ask} /></Punch>
      {/* three beams from the GPU cores down onto the photo */}
      {[1, 5, 9].map((i, n) => (
        <ArcBeam key={i} a={coreA("gpu", i)} b={[PHOTO_A[0] + (1 - n) * 0.22, PHOTO_A[1], PHOTO_A[2] - 0.1]} k={k01(f, reach + n * 3, 16)} color={TECH.lime} lift={0.7} r={0.024}
          opacity={0.8 * dim} />
      ))}
      {/* the edit: a bright band sweeping across the photo, in place */}
      {sweep > 0.01 && sweep < 0.99 && (
        <mesh position={[PHOTO_A[0] - PW / 2 + PW * sweep, PHOTO_A[1] + 0.02, PHOTO_A[2]]} rotation-x={-Math.PI / 2} material={glow(TECH.lime, 0.75)}>
          <planeGeometry args={[0.06, PH * 1.04]} />
        </mesh>
      )}
      <ArcBeam a={CPU_A} b={[PHOTO_A[0] + 0.32, PHOTO_A[1], PHOTO_A[2] + 0.12]} k={k01(f, processor, 14)} color={TECH.amber} lift={0.9} r={0.026} opacity={0.85 * dim} />
      {/* where the processor left it: the photo's outline glows amber */}
      {outline > 0.02 && ([[0, -PH / 2, PW, 0.025], [0, PH / 2, PW, 0.025], [-PW / 2, 0, 0.025, PH], [PW / 2, 0, 0.025, PH]] as const).map(([x, z, w, d], i) => (
        <mesh key={i} position={[PHOTO_A[0] + x, PHOTO_A[1] + 0.025, PHOTO_A[2] + z]} material={glow(TECH.amber, q(outline))}><boxGeometry args={[w, 0.012, d]} /></mesh>
      ))}
      {/* the short path: die → memory → pool, along the substrate */}
      <CoreBeam from={UNI_DIE_FRONT} to={[0, 0.36, POOL[2] - 0.9]} k={k01(f, shortcut, 16)} color={TECH.white} r={0.04} opacity={dim} />
      {/* the catch: a red ring pulsing on the pool's single outlet */}
      {ask > 0.02 && (
        <mesh position={[OUTLET[0], OUTLET[1], OUTLET[2] + 0.12]} scale={1 + 0.25 * Math.sin((f - catchF) * 0.35)} material={glow(RED, q(0.9 * ask))}>
          <torusGeometry args={[0.2, 0.025, 8, 40]} />
        </mesh>
      )}
      <Label3D at={GPU_A} offset={[0.45, 0.55, 0.1]} text="GRAPHICS CORES" start={graphics} end={processor} px={56} color={TECH.lime} />
      <Label3D at={CPU_A} offset={[-0.9, 0.6, 0.2]} text="PROCESSOR" start={processor} end={shortcut} px={54} color={TECH.amber} />
      <Label3D at={[PHOTO_A[0] + 0.45, PHOTO_A[1], PHOTO_A[2]]} offset={[0.55, 0.4, 0.2]} text="EDITED IN PLACE" start={edit + 8} end={catchF} px={52} color={TECH.white} />
      <Label3D at={[0.05, 0.36, POOL[2] - 1.3]} offset={[0.7, 0.45, 0.2]} text="SHORTCUT" start={shortcut + 4} end={catchF + 6} px={54} color={TECH.white} />
      {ask > 0.02 && <Label3D at={[OUTLET[0], OUTLET[1] + 0.25 * rise, OUTLET[2]]} offset={[0.0, 0.45, 0.2]} text="?" start={catchF} px={110} color={RED} align="center" />}
    </Studio>
  );
};
export default Reach;

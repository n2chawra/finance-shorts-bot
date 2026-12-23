// Loop: "Shared pool or separate memory: which would you build? On the M-Five, the next photo drops in."
// Back on the M5 stage (wide): the package, its pool, and on the left the PC's pipe running to its separate card.
// "Shared": the M5's pool lights up; "separate": the PC card's own memory chips light at the far end of its pipe;
// "build": both hold, pulsing; "M-Five" (medium, the chip): the camera glides back toward the hook's view of the M5;
// "next": a new photo falls from above; "photo": it spins as it falls; "in" (close): it drops into the pool and ripples,
// the hook's own picture.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, PhotoTile, TECH } from "../../three/index";
import { A_M5, camKeys, CARD_A, k01, M5World, PHOTO_A, POOL, RecTag, Studio, Punch } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shared = m.at("shared", 11);
  const separate = m.at("separate", 38);
  const build = m.at("build", 83);
  const mfive = m.at("mfive", 109);
  const next = m.at("next", 127);
  const photo = m.at("photo", 136);
  const inF = m.at("in", 154);
  const hold = f >= build ? 0.8 + 0.2 * Math.sin((f - build) * 0.3) : 1;
  const pool = (0.4 + 0.6 * k01(f, shared, 10)) * hold;
  const vram = k01(f, separate, 10) * hold;
  const fall = k01(f, next, inF - next, (x) => x * x);
  const spin = k01(f, photo, inF - photo) * 2.4;
  return (
    <Studio f={f} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, A_M5)} seed="v2321-loop" />
      <Focus at={f < mfive ? A_M5.both!.look : POOL} range={3.5} />
      <Punch f={f} hit={[shared, mfive, inF]} at={POOL}><M5World f={f + 600} lid={1} cpu={0.7} gpu={0.7} ne={0.7} mem={pool} poolLit={pool}
        photo={{ up: 0, bright: 0.6, opacity: 1 - k01(f, next, 14) }} rippleAt={f >= inF ? [0, 0, 0] : undefined} rippleF={inF} ripple={0.4}
        pipe={{ flow: 0.15 + 0.3 * k01(f, separate, 40), jam: 0 }} ram={0.6} vram={vram} /></Punch>
      {f >= next && f < inF + 2 && (
        <group position={[PHOTO_A[0], PHOTO_A[1] + 2.6 * (1 - fall), PHOTO_A[2]]} rotation-y={spin} rotation-x={0.4 * (1 - fall)}>
          <PhotoTile w={1.05} bright={0.2} people />
        </group>
      )}
      {f >= inF && <group position={PHOTO_A}><PhotoTile w={1.05} bright={0.2} people /></group>}
      <Label3D at={[POOL[0] + 0.6, 0.4, POOL[2]]} offset={[0.6, -0.55, 0.9]} text="SHARED POOL" start={shared} end={mfive} px={54} color={TECH.cyan} />
      <Label3D at={[CARD_A[0], 0.4, CARD_A[2]]} offset={[-0.2, 1.1, 0.0]} text="SEPARATE MEMORY" start={separate} end={mfive} px={54} color={TECH.pink} />
    </Studio>
  );
};
export default Loop;

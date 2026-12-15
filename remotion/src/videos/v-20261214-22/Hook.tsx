// Hook: "How did IBM's first hard drive search {fact1} disks?"
// The stack is already spinning inside the IBM cabinet at frame 0, its fifty disks read one by one (aluminium rims,
// dark air between them), speed streaks riding on the top disk. "IBM's": it spins up harder; "hard": one disk near the
// top lights amber; "search" (the camera glides in on the upper stack): the arm climbs its rail, overshoots a hair and
// settles level with the lit disk, and the count plate drops on its rods with the number as it is spoken; "disks": the
// fork eases in toward the lit disk as the camera glides back to the whole stack (the pose line 2 opens on).
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, diskY, FigLabel3D, Focus, RAMAC, Stage3D, TECH } from "../../three/index";
import { ANCH, armAt, camKeys, HangPlate, HOT, k01, RecTag, Rig, SpeedArcs, WARM } from "./props";

const PLATE: [number, number, number] = [0.3, 0.84, 0.33];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { disks?: string } }).fig ?? {};
  const how = m.at("how", 14);
  const ibm = m.at("ibm", 30);
  const hard = m.at("hard", 60);
  const search = m.at("search", 83);
  const disks = m.at("disks", 105);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.16 + 0.05 * k01(x, how, 10) + 0.12 * k01(x, ibm, 14);
  const rate = 0.55 + 0.2 * k01(f, how, 10) + 0.25 * k01(f, ibm, 14);
  const climb = k01(f, search, 26, Easing.out(Easing.back(0.7)));
  const armY = 0.04 + (armAt(HOT) - 0.04) * climb;
  const plate = k01(f, search + 2, 12, Easing.out(Easing.back(1.4)));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={0.45} dof={0.5} blur={0.5} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at, { ...ANCH, cabinet: ANCH.stack3q! }, 30)} seed="v1422-hook" blur={0.4} />
        <Focus at={f >= search && f < disks + 10 ? [0.3, 0.55, 0.1] : [0.15, 0.3, 0]} range={3} />
        <directionalLight position={[3, 6, 5]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[0.9, 1.0, 1.4]} intensity={2.4} color="#ffe6c2" />
        <Rig f={f} see={0.7 + 0.3 * k01(f, how, 16)} spin={spin} hot={HOT} lit={k01(f, hard, 8)} armY={armY}
          reach={0.35 * k01(f, disks, 20)} armLit={k01(f, search, 6)} hit={[hard, disks]} />
        <SpeedArcs y={diskY(RAMAC.n - 1) + RAMAC.thick / 2 + 0.002} spin={spin} k={rate} />
        <HangPlate at={PLATE} drop={plate} />
        {fig.disks && plate > 0.5 && <FigLabel3D fig={fig.disks} caption="disks" at={[PLATE[0], 0.84 + (1 - plate) * 0.16, PLATE[2] + 0.007]} start={search + 6} count={14} face="front" height={0.07} color={TECH.amber} plate={false} />}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;

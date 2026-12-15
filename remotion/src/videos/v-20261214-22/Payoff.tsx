// Payoff: "IBM's stack held {fact4} million characters, and that one arm could fetch any of them."
// Back at the cabinet, the camera far enough back to hold the card on its top and the spinning stack under it. "stack":
// the card flips up on the cap; "held": the capacity lands on it; "characters": the disk rims light amber, disk after
// disk down the stack (the data on every face); "arm" (medium, the whole cabinet): the arm drops down its rail with a
// small settle; "fetch" (3/4 on the stack): its fork slides in at a low disk; "them": it pulls out, darts up to a high
// disk and slides in again.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, diskY, FigLabel3D, Focus, glow, RAMAC, Stage3D, TECH } from "../../three/index";
import { ANCH, armAt, camKeys, k01, RecTag, Rig, WARM } from "./props";

const LOW = 8, HIGH = 44;
const CARD: [number, number, number] = [0.2, 1.21, 0.24];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { chars?: string } }).fig ?? {};
  const stack = m.at("stack", 24);
  const held = m.at("held", 34);
  const chars = m.at("characters", 66);
  const arm = m.at("arm", 109);
  const fetch = m.at("fetch", 130);
  const them = m.at("them", 162);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.2 + 0.14 * k01(x, stack, 10);
  const drop = k01(f, arm, 18, Easing.out(Easing.back(0.8)));
  const jump = k01(f, them + 5, 10, Easing.inOut(Easing.cubic));
  const armY = (1 - drop) * armAt(41) + drop * ((1 - jump) * armAt(LOW) + jump * armAt(HIGH));
  const reach = k01(f, fetch, 10, Easing.out(Easing.cubic)) * (1 - k01(f, them, 5)) + k01(f, them + 15, 8, Easing.out(Easing.cubic));
  const flip = k01(f, stack - 6, 14, Easing.out(Easing.back(1.2)));
  const anchors = { ...ANCH, cabinet: { look: [0.25, 0.3, 0.02] as [number, number, number], dir: [0.6, 0.22, 1] as [number, number, number], d: 3.2 }, card: { look: [0.2, 0.98, 0.14] as [number, number, number], dir: [0.35, 0.14, 1] as [number, number, number], d: 3.0 } };
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={0.45} dof={0.5} blur={0.5} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at, anchors)} seed="v1422-payoff" blur={0.4} />
        <Focus at={f < arm ? [0.2, 0.95, 0.2] : [0.2, 0.3, 0]} range={3} />
        <directionalLight position={[3, 6, 5]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[0.6, 1.6, 1.4]} intensity={2.4} color="#ffe6c2" />
        <Rig f={f} see={1} spin={spin} armY={armY} reach={reach} armLit={0.8} hit={[held, fetch, them + 15]} />
        {/* the rims light disk after disk down the stack */}
        {Array.from({ length: 12 }, (_, i) => {
          const d = 49 - i * 4;
          const k = k01(f, chars + i * 3, 6);
          return k > 0.02 ? <mesh key={i} position={[0, diskY(d), 0]} material={glow(TECH.amber, 0.75 * k)}><cylinderGeometry args={[RAMAC.r + 0.005, RAMAC.r + 0.005, RAMAC.thick * 1.6, 64, 1, true]} /></mesh> : null;
        })}
        {/* the card standing on the cabinet's cap, flipping up on "stack" */}
        <group position={[CARD[0], 1.1, CARD[2]]} rotation-x={-1.45 + 1.33 * flip}>
          <mesh position={[0, 0.11, 0]}><boxGeometry args={[0.44, 0.22, 0.01]} /><meshStandardMaterial color="#1c2430" roughness={0.6} /></mesh>
          {fig.chars && <FigLabel3D fig={`${fig.chars} million`} caption="characters" at={[0, 0.12, 0.007]} start={held} count={14} face="front" height={0.06} color={TECH.amber} plate={false} />}
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;

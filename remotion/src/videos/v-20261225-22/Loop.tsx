// Loop: "Next time a friend shows you Starship lifting off, you'll know each flame started as two fires inside."
// Dawn at the pad. "friend": Starship on Super Heavy stands on its mount by the tower, its 33 engines lighting.
// "Starship": the full stack rises off the mount on a ring of flames. "lifting": it climbs past the tower, the flames
// lighting the pad. "each" (medium, from under the base): the engine rings and their single flames. "flame": the centre
// engines' flames brighten. "two" (cut close to one Raptor's powerhead in the night stand): its casing clears to show
// the two small fires inside. "fires": both flare. "inside": the main flame fades out and only the two small fires burn
// with the bell dark: the hook's first frame.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CatchTower, Focus, LaunchMount, Motes, PadGround, SH, Stage3D, SuperHeavy, type CamAnchor } from "../../three/index";
import { A, camKeys, IllTag, k01, pulse, RaptorStage, StarshipShip } from "./props";
import { HOOK0 } from "./Hook";

const DAWN = { top: "#2a3a6a", bottom: "#f0a46a", glow: "rgba(255,190,120,0.18)" };
const MOUNT_H = 4;

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const friend = m.at("friend", 26);
  const starship = m.at("starship", 45);
  const lifting = m.at("lifting", 59);
  const each = m.at("each", 100);
  const flame = m.at("flame", 107);
  const two = m.at("two", 132);
  const fires = m.at("fires", 140);
  const inside = m.at("inside", 151);
  const end = m.end;
  const liftAt = (t: number) => 16 * k01(t, starship, two - starship + 20, Easing.in(Easing.quad));
  const baseY = (t: number) => MOUNT_H + 0.6 + liftAt(t);
  // the stack's anchors follow where it is when the camera lands on it
  const LA: Record<string, CamAnchor> = {
    ...A,
    stack: { look: [0, 20, 0], dir: [0.45, 0.04, 1], d: 25 },
    base: { look: [0, baseY(each + 24) + 0.4, 0], dir: [0.3, -0.38, 1], d: 8.5 },
    // close on it (0.5 × d) is exactly the hook's frame-0 framing
    powerhead: { look: A.engine!.look, dir: A.engine!.dir, d: A.engine!.d * 2 },
  };
  const keys = camKeys(p, LA);
  if (f < two) {
    const light = k01(f, friend, 12);
    return (
      <Freeze frame={f}>
        <Stage3D backdrop={DAWN} floor={false} bloom={0.75} dof={0} blur={0.6} light={1} threshold={0.9} overlay={<IllTag />}>
          <directionalLight position={[-20, 10, -12]} intensity={1.8} color="#ffc98f" castShadow />
          <directionalLight position={[10, 14, 18]} intensity={0.9} color="#aabbee" />
          <hemisphereLight args={["#8fa0d0", "#3a3028", 0.6]} />
          <Camera3D keys={keys} seed="v2522-loop" />
          <PadGround f={f} seed="v2522pad" />
          <LaunchMount h={MOUNT_H} />
          {/* set back from the stack (it stood close to it), arms open */}
          <group position={[-1.8, 0, -1.4]}><CatchTower f={f} armY={22} close={0} /></group>
          <group position={[0, baseY(f), 0]}>
            <SuperHeavy f={f} engines="all" plume={0.35 * light + 0.65 * k01(f, starship, 10)} centreLit={0.6 * pulse(f, flame + 6, 14)} hit={[starship, flame]} />
            <group position={[0, SH.h, 0]}><StarshipShip /></group>
          </group>
          {light > 0.02 && <pointLight position={[0, MOUNT_H, 3]} intensity={260 * light} distance={60} color="#ffb070" />}
          <Motes f={f} spec={{ c: [0, 4, 0], r0: 6, r1: 18, size: 0.12, n: 80, color: "#ffd2a0" }} />
          <Focus at={f < each ? LA.stack!.look : LA.base!.look} range={20} />
        </Stage3D>
      </Freeze>
    );
  }
  // the hook's engine: the casing clears, the main flame dies away, the two small fires and both pumps turn on
  const s = HOOK0.spin * (f - end);
  const reveal = k01(f, two, 10);
  const mainFire = 1 - k01(f, inside, Math.max(8, end - 6 - inside));
  return (
    <RaptorStage f={f} hit={[two, fires]} overlay={<IllTag />}
      engine={{
        cut: HOOK0.cut * reveal, fuelFire: Math.min(1, HOOK0.fire + 0.3 * pulse(f, fires + 3, 7)), oxFire: Math.min(1, HOOK0.fire + 0.3 * pulse(f, fires + 3, 7)),
        fuelSpin: s, oxSpin: -s, mainFire, plume: mainFire > 0.05, plumeLen: 4.2 * mainFire,
        seed: "v2522",
      }}
      stand={{ fire: mainFire }}>
      <Camera3D keys={keys} seed="v2522-loop" />
      <Focus at={A.engine!.look} range={6} />
    </RaptorStage>
  );
};
export default Loop;

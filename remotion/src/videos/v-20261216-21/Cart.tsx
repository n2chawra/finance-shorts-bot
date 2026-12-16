// Cart: "Each step is a little cart on four wheels: one pair at the front, one at the back."
// One step lifted out of the escalator onto a turntable in the workshop (medium, the whole step and turntable): on
// "cart" it rises off the turntable and turns square to us, wheels down; "wheels": the camera settles at its front
// corner, close enough to count all four wheels, and they spin up; "front": the front pair glows cyan and FRONT WHEELS writes
// on; "back": the back pair glows amber and BACK WHEELS writes on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ESC, EscStep, Focus, Label3D, Stage3D, steel, paintedMetal, type CamAnchor } from "../../three/index";
import { anc, glideKeys, IllTag, k01, BackWall } from "./props";

const S = 2.0;
/** the turntable turns with the step once it is set down on it */
const turnK = (f: number) => f * 0.004;

const Cart: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cart = m.at("cart", 36);
  const wheels = m.at("wheels", 59);
  const front = m.at("front", 101);
  const back = m.at("back", 124);
  const lift = k01(f, cart - 6, 20, (t) => 1 - (1 - t) ** 3);
  const turn = -0.7 + 0.7 * k01(f, cart - 2, 24);
  const spinV = k01(f, wheels - 2, 14);
  const spin = -0.3 * Math.max(0, f - wheels + 2) * spinV;
  const y0 = 0.4 + 0.25 * lift;
  const yAx = y0 + S * ESC.wheel;
  // once it is side-on the step keeps turning slowly, so its wheels and frame show their depth
  const yaw = turn + Math.max(0, f - cart - 20) * 0.0028;
  const at = (x: number, z: number): [number, number, number] => [x * Math.cos(yaw) + z * Math.sin(yaw), yAx, -x * Math.sin(yaw) + z * Math.cos(yaw)];
  const A: Record<string, CamAnchor> = {
    step: anc([2.9, 4.1, 8.7], [0, 0.8, 0]),
    wheels: anc([2, 3, 6], [0, 0.8, 0], "close"),
  };
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={0.5} dof={0.15} light={1} overlay={<IllTag />}>
        <BackWall z={-4.5} x0={-12} x1={12} y0={0} y1={12} />
        <Camera3D keys={glideKeys(p, m.at, A, m.end)} seed="v1621-cart" drift={0.015} />
        <Focus at={[0, 0.85, 0.5]} range={4} />
        <pointLight position={[-2.2, 3.2, 2.4]} intensity={22} distance={10} color="#ffe6c6" />
        {/* the turntable */}
        <group rotation-y={turnK(f)}>
          <mesh position={[0, 0.06, 0]} material={paintedMetal("#262a31")} receiveShadow><cylinderGeometry args={[2.1, 2.2, 0.12, 64]} /></mesh>
          <mesh position={[0, 0.125, 0]} material={steel("#8a919b")}><torusGeometry args={[2.0, 0.015, 6, 64]} /></mesh>
        </group>
        <group position={[0, y0, 0]} rotation-y={yaw} scale={S}>
          <group position={[ESC.D / 2, ESC.wheel, 0]}>
            <EscStep spin={spin} frontLit={k01(f, front, 8)} backLit={k01(f, back, 8)} see={0.5 * k01(f, wheels, 10)} f={f} hit={[cart, wheels, front, back]} />
          </group>
        </group>
        <Label3D at={at((ESC.D / 2) * S, -ESC.zFront * S)} offset={[0.35, 0.75, 0]} text="FRONT WHEELS" start={front} px={56} color={ESC.colors.front} />
        <Label3D at={at((-ESC.D / 2) * S, -ESC.zBack * S)} offset={[-0.3, 0.75, 0]} text="BACK WHEELS" start={back} px={56} color={ESC.colors.back} align="right" />
      </Stage3D>
    </Freeze>
  );
};
export default Cart;

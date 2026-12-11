// Steer: "So how does it steer with no keel in the water? Rudders in that blast of air."
// Animator (2026-12-11): high behind the stern, the whole craft with its two ducted propellers and the rudders
// behind them in view (medium on "sternHigh"), the sea sliding under it. "keel": a red ghost keel shows under the
// hull, seen through it, then fades (there is none); "water": the sea speeds under the craft; "rudders" (close on
// "rudderNear": the ducts and their rudders, the cabin roof behind them so the craft stays nameable): the rudders
// light; "blast": the air jet streams back through the ducts and over them, the rudders swing and the craft
// starts to curve, its wake bending; "air" (medium on "sternHigh"): the camera eases back as the turn finishes.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, HOVER, Stage3D } from "../../three/index";
import { camKeys, Craft, k01, OpenSea, SKY, RecTag } from "./props";

const Steer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const keel = m.at("keel", 4);
  const water = m.at("water", 14);
  const rudders = m.at("rudders", 26);
  const blast = m.at("blast", 40);
  const airW = m.at("air", 52);
  // the rudders swing first (anticipation), the hull follows a few frames later, heavier and slower
  const rud = -0.5 * k01(f, blast + 2, 10) + 0.12 * k01(f, airW + 8, 14);
  const turn = k01(f, blast + 8, Math.max(24, m.end - blast - 8));
  const yaw = 0.4 * turn;
  const keelK = k01(f, keel, 8) * (1 - k01(f, keel + 18, 14));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.7} dof={0.5} blur={1} light={0.9} threshold={0.92} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-steer" />
        <Focus at={f < rudders ? [-0.6, 0.6, 0] : [-2.1, 1.1, 0]} range={5} />
        <directionalLight position={[-5, 9, 6]} intensity={1.4} color="#fff6e6" />
        <OpenSea f={f} travel={0.03 * f + 0.05 * Math.max(0, f - water)} />
        <group rotation-y={yaw}>
          <Craft f={f} hit={[rudders, blast]} fan={f * 1.1} props={f * 1.2} rudder={rud} propLit={0.8 * k01(f, rudders, 6) * (1 - k01(f, airW + 6, 10))} spray={0.7} air={1} />
          {keelK > 0.02 && (
            <mesh position={[0, 0.05, 0]} renderOrder={5}>
              <boxGeometry args={[HOVER.L * 0.8, 0.7, 0.06]} />
              <meshBasicMaterial color="#ff5a5a" transparent opacity={0.55 * keelK} depthTest={false} toneMapped={false} />
            </mesh>
          )}
          {f >= blast && HOVER.props.map((pp, i) => Array.from({ length: 12 }, (_, j) => {
            const u = ((f - blast) * 0.05 + j / 12) % 1;
            const a = rud * 0.9 * Math.min(1, u * 3);
            return <mesh key={`${i}-${j}`} position={[pp[0] - 0.35 - u * 3 * Math.cos(a), 1.3 + 0.05 * Math.sin(j * 2.1), pp[2] + u * 3 * Math.sin(a)]} material={glow("#bfe8ff", 0.5 * (1 - u))}><sphereGeometry args={[0.05 + 0.1 * u, 8, 6]} /></mesh>;
          }))}
        </group>
        {Array.from({ length: 10 }, (_, j) => {
          const d = 2.4 + j * 0.7;
          const bend = 0.1 * turn * j * j;
          return <mesh key={`w${j}`} position={[-d, 0.06, bend]} rotation-x={-Math.PI / 2} material={glow("#ffffff", 0.3 * (1 - j / 10))}><planeGeometry args={[0.6, HOVER.W * (0.8 + j * 0.12)]} /></mesh>;
        })}
      </Stage3D>
    </Freeze>
  );
};
export default Steer;

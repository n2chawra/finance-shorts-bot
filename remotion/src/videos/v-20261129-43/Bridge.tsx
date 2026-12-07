// Bridge: "And the captain? He had no light on the bridge to tell him."
// The ferry's bridge at dusk, seen from the side: the captain stands whole at the console, facing it, the dark harbour
// mouth beyond the windows ("captain"); every system's lamp lit but the bow doors' slot is empty, its red ring blinking,
// and BOW DOORS: NO LAMP on the console's front panel under it ("light", "tell").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Focus, glow, useDLook } from "../../three/index";
import { Console, CREAM, Person, Sea, Shot3D } from "./World";

export const BridgeRoom: React.FC<{ f: number }> = ({ f }) => {
  const { paint } = useDLook();
  const frame = paint("body", "#e8e3d8"), dark = paint("dark", "#22262d");
  return (
    <group>
      <mesh position={[0, 0, 0]} material={paint("ground", "#3a3f47")} receiveShadow><boxGeometry args={[6, 0.04, 3]} /></mesh>
      <mesh position={[0, 2.2, 0]} material={dark}><boxGeometry args={[6, 0.06, 3]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-3 + i, 1.4, -1.5]} material={frame}><boxGeometry args={[0.08, 1.6, 0.08]} /></mesh>)}
      <mesh position={[0, 0.6, -1.5]} material={frame}><boxGeometry args={[6, 0.08, 0.1]} /></mesh>
      <mesh position={[0, 2.18, -1.5]} material={frame}><boxGeometry args={[6, 0.08, 0.1]} /></mesh>
      <mesh position={[0, 0.3, -1.52]} material={paint("body", "#c9c2b4")}><boxGeometry args={[6, 0.6, 0.05]} /></mesh>
      <group position={[0, -1.2, -12]} scale={0.6}><Sea f={f} size={60} /></group>
      <mesh position={[0, 3, -30]}><planeGeometry args={[80, 14]} /><meshBasicMaterial color="#3a4a66" /></mesh>
      <pointLight position={[0, 1.9, 0.4]} intensity={1.2} distance={5} color="#ffe2b8" />
    </group>
  );
};

const Bridge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const captain = m.at("captain", 15), light = m.at("light", 35), tell = m.at("tell", 50);
  // one framing, seen from the side and a little above: the captain whole at the console, facing it, the console's
  // lamps, the empty bow-doors slot with its red ring, and the label on the console's own front panel under the slot
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.35, 0.55, -0.3], dir: [0.45, 0.32, 1], from: 4.0, to: 3.7, dur: Math.max(10, light), fov: 44 },
    { at: light, move: "push", look: [0.38, 0.58, -0.3], dir: [0.42, 0.34, 1], from: 3.7, to: 3.4, dur: Math.max(10, m.end - light) },
  ]);
  return (
    <Shot3D f={f}>
      <Camera3D keys={keys} seed="hfe-bridge" drift={0.006} />
      <Focus at={[0.2, 0.7, -0.4]} range={2.5} />
      <BridgeRoom f={f} />
      <group position={[0, 0, -0.6]}><Console f={f} slot={0} blink={m.lerp([light - 6, light], [0, 1])} /></group>
      <mesh position={[-1.05, 1.02, -0.62]} rotation-x={-0.6} material={glow("#3ddc84", 0.35 + 0.2 * Math.max(0, Math.sin(f * 0.25)))}><circleGeometry args={[0.18, 28]} /></mesh>
      {/* the label, painted on a solid plate on the console's front panel, right under the empty slot */}
      <mesh position={[0.5, 0.66, -0.295]} material={glow("#141820", 1)}><planeGeometry args={[0.92, 0.13]} /></mesh>
      {f >= light ? <FigLabel3D fig="BOW DOORS: NO LAMP" at={[0.5, 0.66, -0.29]} face="front" height={0.075} start={light} count={0} color={CREAM} plate={false} /> : null}
      <Person at={[0.05, 0, 0.2]} yaw={Math.PI / 2 + 0.35} s={m.lerp([captain - 6, captain], [0.98, 1])} uniform="#1b2433" />
    </Shot3D>
  );
};
export default Bridge;

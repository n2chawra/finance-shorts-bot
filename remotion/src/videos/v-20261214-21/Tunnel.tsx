// Tunnel: "That push is grip. But a steep wing also catches air like a sail: drag, and drag eats top speed."
// A wind tunnel's test section: one wing section, upside down, on a strut in smoke streams flowing right to left.
// "push": the smoke lines bend over it; "grip": a blue push arrow grows down out of the wing; "steep": it tilts
// steeper; "catches" (close on its trailing edge): the smoke is thrown up and swirls behind it; "sail": the swirls
// balloon out; "drag" (medium): a red
// drag arrow grows backward off it; second "drag": the arrow thickens and the wing shudders back on its strut;
// "speed": the tunnel's speed dial needle sags.
import React, { useMemo } from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Airfoil, Camera3D, Focus, ForceArrows, GlowLine, mat, Stage3D, streamlines, TUNNEL_DIAL, WindTunnel, type V3 } from "../../three/index";
import { camKeys, k01, RecTag, ROOM } from "./props";
import { punch } from "../../three/index";

/** The wing's strut mount: it jolts on its hit frames (the drag words). */
const Mount: React.FC<{ f: number; hit: number[]; children: React.ReactNode }> = ({ f, hit, children }) => {
  const s = 1 + 0.03 * punch(f, hit);
  return <group scale={[s, s, s]}>{children}</group>;
};

/** The tunnel slid along so its speed dial sits in the portrait frame, above and behind the wing. */
const DX = 1.7;

const YS = [-1.1, -0.75, -0.45, -0.2, 0.2, 0.45, 0.75, 1.1];

const Tunnel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const push = m.at("push", 2);
  const grip = m.at("grip", 14);
  const steep = m.at("steep", 30);
  const catches = m.at("catches", 40);
  const sail = m.at("sail", 52);
  const drag = m.at("drag", 62);
  const drag2 = m.at("drag2", 74);
  const speed = m.at("speed", 90);
  // inverted wing: negative angle = trailing edge up (pushes down)
  const aoa = -(0.22 + 0.26 * k01(f, steep, 14));
  const aq = Math.round(aoa * 50) / 50;
  const lines = useMemo(() => streamlines(YS, { chord: 2, camber: -0.07, thick: 0.12, aoa: aq, lift: 1.2 }), [aq]);
  const shudder = -0.05 * k01(f, drag2, 6) * (1 - k01(f, drag2 + 8, 12)) + 0.012 * Math.sin(f / 1.6) * k01(f, drag2, 6);
  const flow = f * 0.06;
  // flow toward -x: mirror the section's frame
  const pts = lines.map((l) => l.map(([x, y]) => [-x, y, 0.62] as V3));
  const swirl = k01(f, catches, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.75} dof={0.5} blur={1} light={0.9} overlay={<RecTag text="ILLUSTRATION" />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-tunnel" />
        <Focus at={f >= catches && f < drag ? [-0.7, 0.15, 0] : [0, 0, 0]} range={4} />
        <directionalLight position={[2, 8, 6]} intensity={1.5} color="#eef4ff" />
        <WindTunnel position={[DX, 0, 0]} speed={0.85 - 0.6 * k01(f, speed, 16, Easing.out(Easing.back(1.3)))} />
        <group position={[shudder, 0, 0]}>
          <Mount f={f} hit={[m.at("drag", 62), m.at("drag2", 74)]}>
          <mesh position={[0, 1.6, 0]} material={mat("brushed", "#6b717c")}>
            <cylinderGeometry args={[0.04, 0.04, 3.0, 10]} />
          </mesh>
          <group rotation-y={Math.PI}>
            <Airfoil chord={2} span={1.2} camber={-0.07} thick={0.12} aoa={aoa} color="#30343d" />
          </group>
          </Mount>
        </group>
        {pts.map((l, i) => (
          <GlowLine key={i} points={l} k={k01(f, push, 16)} color="#cfe6ff" width={3} dashed dash={0.3} gap={0.14} flow={flow} opacity={0.8} />
        ))}
        {/* the swirl thrown up behind the steep flap */}
        {Array.from({ length: 4 }, (_, i) => {
          const cx = -1.4 - i * 0.55;
          const r = (0.17 + 0.07 * i) * (1 + 0.7 * k01(f, sail, 12));
          const ring: V3[] = Array.from({ length: 25 }, (_, j) => {
            const a = (j / 24) * Math.PI * 2 + f * 0.25 + i;
            return [cx + r * Math.cos(a), 0.35 + 0.1 * i + r * Math.sin(a), 0.62];
          });
          return <GlowLine key={`s${i}`} points={ring} k={swirl} color="#ffd18a" width={4} opacity={0.9 * swirl} />;
        })}
        <ForceArrows f={f} at={grip} color="#4aa8ff" width={0.06} forces={[{ from: [0, -0.15, 0.7], dir: [0, -1, 0], len: 1.0 }]} />
        <ForceArrows f={f} at={drag} color="#ff4a3d" width={0.05 + 0.03 * k01(f, drag2, 8)} forces={[{ from: [-1.0, 0.1, 0.7], dir: [-1, 0, 0], len: 0.7 + 0.3 * k01(f, drag2, 8) }]} />
        <pointLight position={[TUNNEL_DIAL[0] + DX, TUNNEL_DIAL[1], TUNNEL_DIAL[2] + 1]} intensity={2} color="#ffffff" />
      </Stage3D>
    </Freeze>
  );
};
export default Tunnel;

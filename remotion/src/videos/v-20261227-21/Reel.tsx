// Reel: "Your friend who fishes feels the same brake on every big catch: a reel's drag."
// The stern of a small fishing boat at sea, a friend holding a spinning rod out over the water. "friend": the rod
// bends hard as the line pulls out. "fishes": the spool spins, line paying off it. "brake": the drag knob lights: the
// spool still turns but slower, the rod bent against it. "catch" (wide, from behind the friend): a big tuna breaks the
// surface far out at the end of the line, spray flying. "drag" (close on the reel): the drag knob turns tighter and the
// spool slows.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, mat, paintedMetal, PersonRig, Stage3D, steel, type CamAnchor, type V3 } from "../../three/index";
import { FishingReel, GameFish, Sea } from "../../three/Carrier";
import { Box, camKeys, IllTag, k01, pulse } from "./props";

/** The rod's reel seat in the world and its tilt (radians up from level, toward +x). */
const SEAT: V3 = [0.45, 2.15, 0];
const TILT = 0.6;
const toWorld = (l: V3): V3 => {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  return [SEAT[0] + l[0] * c - l[1] * s, SEAT[1] + l[0] * s + l[1] * c, SEAT[2] + l[2]];
};
const toLocal = (w: V3): V3 => {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  const d: V3 = [w[0] - SEAT[0], w[1] - SEAT[1], w[2] - SEAT[2]];
  return [d[0] * c + d[1] * s, -d[0] * s + d[1] * c, d[2]];
};

const A: Record<string, CamAnchor> = {
  /** the friend from the side, chest up, both hands on the rod, the reel near the middle and the bent rod running out */
  reel: { look: toWorld([0.25, 0.05, 0]), dir: [0.3, 0.22, -1], d: 4.4 },
  knob: { look: toWorld([0.1, -0.088, 0]), dir: [0.5, 0.2, -1], d: 2.4 },
  rod: { look: [5, 1.8, -1.0], dir: [-1, 0.38, 0.32], d: 6.0 },
};

const Reel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const friend = m.at("friend", 14);
  const fishes = m.at("fishes", 26);
  const brake = m.at("brake", 56);
  const catchW = m.at("catch", 85);
  const drag = m.at("drag", 118);
  const bend = 0.25 + 0.55 * k01(f, friend, 10) + 0.08 * Math.sin(f / 5) * k01(f, friend, 10);
  // the spool's speed: line running out fast, slower once the drag bites, slower again when it's turned up
  let spool = 0;
  for (let i = 0; i < f; i++) spool += 0.05 + 0.5 * k01(i, fishes, 6) - 0.22 * k01(i, brake, 10) - 0.18 * k01(i, drag, 8);
  // the fish far out on the line: under the surface, then breaking it on "catch"
  const leap = k01(f, catchW - 4, 34, (t) => t);
  const fy = -0.7 + Math.sin(Math.PI * leap) * 1.9 * (leap > 0 && leap < 1 ? 1 : 0);
  const fish: V3 = [24 - 0.04 * f, fy, -3.5];
  const lineTo = toLocal([fish[0] - 0.6, fish[1] + 0.1, fish[2]]);
  const deck = paintedMetal("#e9ece8");
  const hull = paintedMetal("#2f5c8a");
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#3f73b0", bottom: "#d8c9a8", glow: "rgba(255,220,170,0.1)" }} floor={false} bloom={0.5} dof={f < catchW || f >= drag ? 0.25 : 0.08} blur={0.6}
        light={0.55} keyFrom={[8, 12, 6]} shadowBox={4} threshold={0.96} fog={{ color: "#c9cdc4", near: 60, far: 300 }} overlay={<IllTag text="LIKE A REEL" />}>
        <directionalLight position={[20, 30, 14]} intensity={0.9} color="#fff0d8" />
        <hemisphereLight args={["#b9d2ee", "#2b4258", 0.5]} />
        <Camera3D keys={camKeys(p, A)} seed="v2721-reel" />
        <Focus at={f < catchW ? A.reel!.look : f < drag ? fish : A.knob!.look} range={f < catchW || f >= drag ? 0.6 : 12} />
        <Sea t={f * 4} speed={1} />
        {/* the boat's stern: deck, transom, gunwales, a rod holder and a cooler */}
        <group position={[-1.2, 0, 0]}>
          <Box args={[4.2, 0.12, 2.8]} radius={0.04} position={[0, 0.94, 0]} material={deck} receiveShadow />
          <Box args={[4.4, 0.9, 3.0]} radius={0.1} position={[0, 0.45, 0]} material={hull} />
          {[-1, 1].map((s) => <Box key={s} args={[4.4, 0.4, 0.12]} radius={0.03} position={[0, 1.2, s * 1.45]} material={deck} castShadow />)}
          <Box args={[0.12, 0.45, 3.0]} radius={0.03} position={[2.15, 1.2, 0]} material={deck} castShadow />
          <mesh position={[2.15, 1.5, 1.2]} rotation-z={-0.5} material={steel("#b8bec6")}><cylinderGeometry args={[0.04, 0.04, 0.4, 10]} /></mesh>
          <Box args={[0.7, 0.45, 0.45]} radius={0.06} position={[-1.2, 1.22, -0.9]} material={mat("glossy", "#d8d2c4")} castShadow />
        </group>
        {/* the friend, holding the rod out over the stern */}
        <group position={[-0.1, 1.0, 0]} rotation-y={Math.PI / 2}>
          <PersonRig hands={[[-0.08, 1.15, 0.5], [0.06, 1.28, 0.68]]} shirt="#c8513d" trousers="#3a4252" waist={0.05 * Math.sin(f / 9)} turn={0.1} />
        </group>
        <group position={SEAT} rotation-z={TILT}>
          <FishingReel f={f} hit={[brake, drag]} bend={bend} spool={-spool} drag={0.15 + 0.2 * k01(f, drag, 10)} crank={0} dragLit={k01(f, brake, 6) * 0.9 + 0.3 * pulse(f, drag, 10)} lineLit={0.3} lineTo={lineTo} lineR={0.0016} />
        </group>
        <group position={fish} rotation={[0, 0, 0.6 * Math.cos(Math.PI * leap) * (leap > 0 && leap < 1 ? 1 : 0)]}>
          <GameFish len={1.5} wag={0.4 * Math.sin(f / 3)} spray={leap > 0.02 ? 1 - Math.abs(leap - 0.2) : 0} f={f} />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Reel;

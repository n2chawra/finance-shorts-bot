// Reach: "Each dock covers homes up to {fact2} miles away, and its droid carries up to {fact1} pounds."
// High over the town (medium on "town"): "Each": the dock's pin lights; "dock": a ring starts spreading out from it;
// "covers" (close on the sign at the ring's edge): the ring sweeps out, the distance sign on its edge; "homes": roofs
// inside light; "away" (medium): the ring settles. "droid" (cut to the loading hatch): the droid hangs under it, belly
// open; "carries" (close): the bag lowers into it with its weight tag; "pounds" (medium): the door shuts, it swings.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, ParcelBag, Stage3D, Suburb, TECH, ZIP_SKY, Tether, ZipDroid, type CamAnchor } from "../../three/index";
import { camKeys, IllTag, k01, pulse } from "./props";

type Params = { fig?: { radius?: string; payload?: string } };
const HATCH: [number, number, number] = [400, 0, 0];
const RING = 12;
const TOWN_S = 0.3; // the town drawn small, so the whole service ring fits in a vertical frame

const Reach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const each = m.at("each", 2);
  const dock = m.at("dock", 8);
  const covers = m.at("covers", 16);
  const homes = m.at("homes", 26);
  const away = m.at("away", 40);
  const droid = m.at("droid", 56);
  const carries = m.at("carries", 66);
  const pounds = m.at("pounds", 84);
  // the ring sweeps out from the dock from "dock" and settles on "away" (eased out: fast, then slowing to rest)
  const r = 0.6 + (RING - 0.6) * k01(f, dock, Math.max(14, away - dock + 4), Easing.out(Easing.cubic));
  const town = f < droid;
  const A: Record<string, CamAnchor> = {
    town: { look: [0, 0, 1.5], dir: [0.22, 1.7, 1], d: 60 },
    sign: { look: [0, 0.6, 7.5], dir: [0.22, 1.5, 1], d: 46 },
    hatchWide: { look: [HATCH[0] + 0.25, 4.4, 0], dir: [0.35, 0.15, 1], d: 6.5 },
    hatch: { look: [HATCH[0] + 0.15, 4.3, 0], dir: [0.3, 0.12, 1], d: 7.5 },
  };
  // the droid hangs under the hood's hatch; the bag lowers out of the hatch into its open top
  const clipY = 4.35;
  const bagY = 5.0 - 0.95 * k01(f, carries, 22, Easing.inOut(Easing.cubic));
  const door = town ? 1 : 1 - k01(f, pounds - 4, 10);
  const strips = [-21, -7, 7, 21];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ZIP_SKY} floor={false} bloom={0.5} dof={town ? 0 : 0.22} blur={1} light={1.05} threshold={0.95} fog={{ color: "#c9b6a8", near: 90, far: 300 }} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-reach" />
        <directionalLight position={[-14, 22, 18]} intensity={1.7} color="#ffe2bf" castShadow />
        <hemisphereLight args={["#bcd3ff", "#4a5a3a", 0.5]} />
        {town && (
          <group>
            {strips.map((z, i) => (
              <group key={z} position={[i % 2 ? 2 : -1.5, 0, z * TOWN_S * 3]} scale={TOWN_S}>
                <Suburb seed={`zip-t${i}`} n={8} lights={k01(f, homes + 4 * Math.abs(i - 1.5), 18)} />
              </group>
            ))}
            {/* the store with its dock, and the pin over it */}
            <mesh position={[0, 0.9, 0]}><boxGeometry args={[2.6, 1.8, 1.8]} /><meshStandardMaterial color="#8d949e" /></mesh>
            <mesh position={[0, 2.9, 0]}><cylinderGeometry args={[0.1, 0.1, 2.2, 10]} /><meshBasicMaterial color="#7fe6ff" /></mesh>
            <group position={[0, 4.4, 0]} scale={1 + 0.35 * pulse(f, each + 6, 12) + 0.15 * pulse(f, dock + 4, 10)}>
              <mesh><sphereGeometry args={[0.75, 24, 16]} /><meshBasicMaterial color="#7fe6ff" /></mesh>
            </group>
            {/* the service ring on the ground: a bright edge sweeping out over the roofs, the area inside tinted */}
            <mesh position={[0, 2.6, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[Math.max(0.05, r - 0.9), r, 128]} /><meshBasicMaterial color="#7fe6ff" transparent opacity={0.95} depthWrite={false} /></mesh>
            <mesh position={[0, 0.25, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[r, 128]} /><meshBasicMaterial color="#7fe6ff" transparent opacity={0.22} depthWrite={false} /></mesh>
            {fig.radius && <FigLabel3D fig={fig.radius} caption="miles away" at={[0, 3.2, r]} start={covers - 2} count={16} end={droid} px={110} color={TECH.cyan} />}
          </group>
        )}
        {!town && (
          <group position={HATCH}>
            <Focus at={[HATCH[0], 3.9, 0]} range={3} />
            {/* the store's back wall: panels, a status light, the loading hood with its hatch underneath */}
            <mesh position={[0, 3.0, -0.6]} receiveShadow><boxGeometry args={[12, 6, 0.3]} /><meshStandardMaterial color="#9c5a44" roughness={0.8} /></mesh>
            {[1.4, 3.2].map((x) => <group key={x} position={[x, 3.4, -0.42]}><mesh><boxGeometry args={[1.2, 1.4, 0.06]} /><meshStandardMaterial color="#3d4048" /></mesh><mesh position={[0, 0, 0.04]}><planeGeometry args={[1.0, 1.2]} /><meshBasicMaterial color="#ffd9a0" /></mesh></group>)}
            <mesh position={[0, 5.6, -0.2]}><boxGeometry args={[9, 0.5, 0.6]} /><meshStandardMaterial color="#2f6fd0" /></mesh>
            {[[-3.4, 0.35, 0.4], [-2.6, 0.35, 0.6], [-3.0, 1.0, 0.5], [3.3, 0.35, 0.5]].map(([x, y, z], i) => <mesh key={i} position={[x!, y!, z!]} castShadow><boxGeometry args={[0.7, 0.65, 0.6]} /><meshStandardMaterial color="#c99a62" /></mesh>)}
            <mesh position={[0, 6.08, -0.5]}><boxGeometry args={[12.2, 0.16, 0.5]} /><meshStandardMaterial color="#6f7782" /></mesh>
            {[-3, -1.5, 1.5, 3].map((x) => <mesh key={x} position={[x, 3.0, -0.44]}><boxGeometry args={[0.04, 6, 0.02]} /><meshStandardMaterial color="#7d858f" /></mesh>)}
            <mesh position={[-1.25, 3.4, -0.45]}><boxGeometry args={[1.3, 1.5, 0.06]} /><meshStandardMaterial color="#4b525c" /></mesh>
            <mesh position={[-1.25, 3.4, -0.41]}><planeGeometry args={[1.1, 1.3]} /><meshBasicMaterial color="#ffd9a0" /></mesh>
            <mesh position={[-1.25, 3.4, -0.4]}><planeGeometry args={[0.05, 1.3]} /><meshBasicMaterial color="#4b525c" /></mesh>
            <group position={[-40, -0.02, -30]}><Suburb seed="zip-h" lights={0.7} n={5} /></group>
            <mesh position={[0, 0, 2]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[14, 8]} /><meshStandardMaterial color="#6a6d72" roughness={0.9} /></mesh>
            <mesh position={[0, 5.12, -0.05]} castShadow><boxGeometry args={[1.1, 0.34, 1.0]} /><meshStandardMaterial color="#e6e8ec" roughness={0.5} /></mesh>
            <mesh position={[0, 4.94, -0.05]} rotation-x={Math.PI / 2}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial color="#1b2330" emissive="#ffc56a" emissiveIntensity={0.25 + 0.9 * pulse(f, carries, 16)} side={2} /></mesh>
            {/* the droid hangs on its clip under the hatch; the bag lowers out of the hatch into it */}
            <Tether top={[0, 4.94, -0.05]} bottom={[0, clipY, -0.05]} />
            <group position={[0, clipY, -0.05]} rotation-z={0.05 * Math.sin((f - pounds) / 9) * k01(f, pounds, 6)}>
              <ZipDroid f={f} hit={[droid, pounds]} fans={0.3} door={door} bag={f < pounds ? 0 : 1} lit={pulse(f, droid + 4, 12)} spin={0.5} />
            </group>
            {f < pounds && <group position={[0, bagY - 0.4, -0.05]}><ParcelBag s={0.85} /></group>}
            {fig.payload && <FigLabel3D fig={fig.payload} caption="pounds at most" at={[0.75, 3.7, 0.3]} start={carries} count={14} px={100} color={TECH.amber} />}
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Reach;

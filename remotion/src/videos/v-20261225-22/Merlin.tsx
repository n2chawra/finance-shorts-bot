// Merlin: "Falcon Nine's Merlins dump theirs overboard: that dark stream beside the flame barely pushes."
// "Falcon": a Falcon Nine first stage climbs through a daylight sky on its engines' flame, clouds falling away below.
// "Merlins" (cut close to one Merlin under the rocket): its small turbine-exhaust pipe beside the bell lights up.
// "dump": dark gas shoots out of the pipe, overboard. "overboard": the dark stream trails off and away, never joining
// the main flame. "dark": it curls out beside the bright flame. "flame" (medium on the Merlin): the bright main flame
// and the dark side stream run side by side. "barely": the side stream thins and drifts off, pushing almost nothing.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, mat, Label3D, paintedMetal, Stage3D, TECH, type CamAnchor } from "../../three/index";
import { FalconNine } from "../../three/disaster/Falcon";
import { MerlinEngine, merlinPoint } from "../../three/Raptor";
import { camKeys, IllTag, k01 } from "./props";

/** This beat's anchors: the whole climbing rocket, and one Merlin under it (metres, exit at the origin). */
const MA: Record<string, CamAnchor> = {
  falcon: { look: [0, 13, 0], dir: [0.5, -0.12, 1], d: 30 },
  merlin: { look: [0.42, 0.35, 0], dir: [0.5, -0.06, 1], d: 4.4 },
};
const SKY = { top: "#3f7fd0", bottom: "#cfe3f6", glow: "rgba(255,255,255,0.12)" };

/** Clouds sliding down past the rocket (it climbs). */
const Clouds: React.FC<{ f: number }> = ({ f }) => {
  const m = mat("clay", "#f4f6fa");
  const puffs = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    x: ((i * 37) % 11 - 5) * 7, z: -20 - ((i * 53) % 7) * 6, y0: (i * 29) % 60, s: 3 + ((i * 17) % 5),
  })), []);
  return (
    <group>
      {puffs.map((c, i) => {
        const y = ((c.y0 - f * 0.35) % 60 + 60) % 60 - 18;
        return (
          <group key={i} position={[c.x, y, c.z]}>
            <mesh material={m} scale={[c.s * 1.6, c.s * 0.7, c.s]}><sphereGeometry args={[1, 18, 12]} /></mesh>
            <mesh material={m} position={[c.s * 0.9, -c.s * 0.1, 0]} scale={[c.s, c.s * 0.55, c.s * 0.8]}><sphereGeometry args={[1, 16, 10]} /></mesh>
            <mesh material={m} position={[-c.s * 0.8, -c.s * 0.15, 0.4]} scale={[c.s * 0.9, c.s * 0.5, c.s * 0.8]}><sphereGeometry args={[1, 16, 10]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

const Merlin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const falcon = m.at("falcon", 10);
  const merlin = m.at("merlin", 35);
  const dump = m.at("dump", 49);
  const overboard = m.at("overboard", 67);
  const dark = m.at("dark", 100);
  const flame = m.at("flame", 130);
  const barely = m.at("barely", 141);
  const keys = camKeys(p, MA);
  const close = f >= merlin;
  const dumpK = Math.min(1, 0.15 + 0.85 * k01(f, dump, 8)) * (1 - 0.35 * k01(f, barely, 20));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.6} dof={close ? 0.3 : 0} blur={0.6} light={1.1} threshold={0.95} overlay={<IllTag />}>
        <directionalLight position={[8, 12, 10]} intensity={3.0} color="#fff6e6" castShadow />
        <hemisphereLight args={["#bcd8ff", "#7a8696", 0.9]} />
        <Camera3D keys={keys} seed="v2522-merlin" />
        {!close && (
          <group>
            <Clouds f={f} />
            <group rotation-z={0.04 * k01(f, falcon, 30)}><FalconNine f={f} engines={1} trail /></group>
          </group>
        )}
        {close && (
          <group>
            {/* the octaweb's underside over the engines, and two neighbours with their flames */}
            <mesh position={[0, 2.5, -0.6]} material={paintedMetal("#2b2d31")}><cylinderGeometry args={[2.2, 2.2, 0.18, 40]} /></mesh>
            {([[-1.15, -0.7], [1.1, -1.5]] as [number, number][]).map(([x, z], i) => (
              <group key={i} position={[x, 0, z]}><MerlinEngine f={f + 9 * i} mainFire={1} ggFire={1} dump={0.9} spin={f * 0.8} seed={`m${i}`} /></group>
            ))}
            {/* the engine steers on its gimbal as the stage climbs (a slow, small swing about its mount) */}
            <group position={[0, 2.3, 0]} rotation-z={0.025 * Math.sin(f / 22)} rotation-x={0.015 * Math.sin(f / 31 + 1)}>
              <group position={[0, -2.3, 0]}>
                <MerlinEngine f={f} cut={0} mainFire={1} ggFire={1} dump={dumpK} spin={f * 0.8}
                  highlight={f < dump + 20 ? "exhaust" : undefined} hit={[merlin, dump, dark]} sootLen={2 + 2 * k01(f, overboard, 24)} />
              </group>
            </group>
            <Focus at={merlinPoint(f < flame ? "exhaustExit" : "plume")} range={3} />
            <Label3D at={merlinPoint("exhaustExit")} offset={[-0.14, 0.12, 0.08]} text="TURBINE EXHAUST" sub="dumped overboard" start={dump + 4} end={flame} px={50} color={TECH.amber} />
            <Label3D at={[0.66, -0.12, 0.12]} offset={[0.08, 0.95, 0.1]} text="BARELY PUSHES" start={barely} px={50} color={TECH.white} />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Merlin;

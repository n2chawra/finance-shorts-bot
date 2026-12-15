// Drs: "So how did older cars get past? DRS: a slot in the rear wing that opened only within a second of the car ahead."
// A day-lit straight from behind and above (medium on "chase"): an older-rules car in another's wake. "older": it slides
// in behind the leader; "past": it pulls out of the wake; "DRS": the trackside DRS board lights; "slot" (close on its
// rear wing from behind and above, the whole wing and rear wheels in shot): the flap lifts and the slot opens;
// "opened": air streams pour through the slot; "only" (medium, back on both cars): the chaser drops back into the leader's wake;
// "second": the stretch of track just behind the car ahead lights amber, the chaser's nose inside it; "ahead": the
// chaser closes in along it, its slot still open.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, F1, FigLabel3D, Focus, GlowLine, glow, mat, NightTrack, Stage3D, TECH, BevelGeometry } from "../../three/index";
import { AirOver, camKeys, Car, DAY, k01, Pulse, RecTag } from "./props";
import { Trackside } from "./props";

const Drs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const older = m.at("older", 2);
  const past = m.at("past", 18);
  const drs = m.at("drs", 34);
  const slot = m.at("slot", 44);
  const opened = m.at("opened", 70);
  const only = m.at("only", 78);
  const second = m.at("second", 84);
  const ahead = m.at("ahead", 95);
  let shift = 0;
  for (let x = 0; x < f; x++) shift += 0.75;
  const z = 0.9 - 0.9 * k01(f, older, 14) + 0.55 * k01(f, past, 14) - 0.55 * k01(f, only, 16);
  const gap = 6.3 + 0.5 * k01(f, only, 16) - 0.9 * k01(f, ahead, 24);
  // the detection zone: the stretch of track behind the car ahead (within a second of it)
  const zoneEnd = gap - 2.55, zoneStart = zoneEnd - 3.4;
  const zone = k01(f, second - 8, 12);
  const open = k01(f, slot, 10);
  const boardX = 5.2 - 0.05 * (f - drs);
  const board = k01(f, drs - 10, 12, Easing.out(Easing.back(1.5))) * (1 - k01(f, only, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAY} floor={false} bloom={0.55} dof={0.5} blur={1} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-drs" />
        <Focus at={f >= slot && f < only ? [-2.3, 1.0, z] : [1.5, 0.5, 0]} range={6} />
        <directionalLight position={[3, 10, 5]} intensity={2.0} color="#fffaf0" castShadow />
        <Trackside shift={shift} />
        <NightTrack shift={shift} lights={0} />
        {/* the car ahead */}
        <Car f={f} pos={[gap, 0, 0]} old body="#6a2fa0" accent="#ffd23a" rear={0} spin={-shift / 0.36} />
        {/* the older car chasing */}
        <Car f={f} hit={[slot]} pos={[0, 0, z]} old body="#1f6f8b" accent="#f4f4f4" rear={open} rearLit={k01(f, slot, 4) * (1 - 0.5 * k01(f, only, 10))} spin={-shift / 0.36} />
        <Pulse f={f} at={slot} c={[-2.3, 1.12, z]} r1={1.0} />
        <group position={[0, 0, z]}>
          <AirOver from={[-1.5, F1.rearWing[1] - 0.05, 0]} tail={-2.4} ys={[0.0, 0.1]} zs={[-0.3, 0.3]} up={0.05} k={k01(f, opened, 12)} flow={f * 0.06} color="#bff3ff" len={2.2} />
        </group>
        {/* the trackside DRS board */}
        <group position={[boardX, 0, -1.9]} rotation-y={-1.1} scale={[Math.max(0.001, board), Math.max(0.001, board), Math.max(0.001, board)]}>
          <mesh position={[0, 0.55, 0]} material={mat("brushed", "#555b66")}>
            <cylinderGeometry args={[0.05, 0.05, 1.1, 10]} />
          </mesh>
          <mesh position={[0, 1.4, 0]} material={k01(f, drs, 6) > 0.5 ? glow(TECH.lime, 0.9) : mat("blackPlastic", "#14161a")}>
            <BevelGeometry args={[1.6, 0.8, 0.08]} />
          </mesh>
          {board > 0.3 && <FigLabel3D fig="DRS" at={[0, 1.4, 0.09]} start={drs} count={0} px={110} height={0.36} color="#0b0f14" plate={false} face="front" />}
        </group>
        {/* the gap to the car ahead */}
        {zone > 0.01 && (
          <group>
            <mesh rotation-x={-Math.PI / 2} position={[(zoneStart + zoneEnd) / 2, 0.025, 0]} material={glow(TECH.amber, 0.25 + 0.25 * zone)}>
              <planeGeometry args={[(zoneEnd - zoneStart) * zone, 1.7]} />
            </mesh>
            {[-0.85, 0.85].map((zz) => (
              <GlowLine key={zz} points={[[zoneEnd, 0.03, zz], [zoneStart, 0.03, zz]]} k={zone} color={TECH.amber} width={6} />
            ))}
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Drs;

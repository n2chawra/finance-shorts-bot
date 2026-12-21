// Gauges: "That turnaround is the violent part. The wafer's table takes {fact2} times gravity, and the mask's holder
// {fact1}, like a race car hitting {fact5} kilometres an hour in {fact6} seconds." The two stages, a dial on each
// (medium). "turnaround": both slam to a stop and reverse; "violent": the mask track shudders; "wafer's"/"table"
// (close on the wafer table): its dial swings up; "gravity": the wafer figure lands; "holder" (close on the mask): its
// dial whips round to the mask figure; "car" (wide): a race car streaks along beside the mask track; "kilometres": its
// speed figure lands; "seconds": a stopwatch at the track's end clicks to its time.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, GDial, glow, LITHO, mat, Stage3D, TECH } from "../../three/index";
import { atStop, faceY, FRONT, glide, IllTag, k01, Scanner, slam, StopFlare } from "./props";

type Params = { fig?: { mask?: string; wafer?: string; car_speed?: string; car_time?: string } };

/** A low race car silhouette along +x (nose +x), about 1.6 long. */
const RaceCar: React.FC<{ x: number; y: number; z: number; streak: number }> = ({ x, y, z, streak }) => (
  <group position={[x, y, z]}>
    <mesh position={[0, 0.12, 0]} material={mat("glossy", "#c62f2f")}><BevelGeometry args={[1.6, 0.16, 0.5]} radius={0.05} /></mesh>
    <mesh position={[0.05, 0.25, 0]} material={mat("glossy", "#1a1c22")}><BevelGeometry args={[0.5, 0.12, 0.3]} radius={0.04} /></mesh>
    <mesh position={[-0.75, 0.32, 0]} material={mat("glossy", "#c62f2f")}><BevelGeometry args={[0.18, 0.06, 0.6]} radius={0.02} /></mesh>
    {[-0.55, 0.55].map((wx) => [-0.3, 0.3].map((wz) => (
      <mesh key={`${wx}${wz}`} position={[wx, 0.1, wz]} rotation-x={Math.PI / 2} material={mat("rubber")}><cylinderGeometry args={[0.12, 0.12, 0.1, 18]} /></mesh>
    )))}
    {streak > 0.05 && <mesh position={[-1.4, 0.15, 0]} material={glow("#ffd27a", Math.round(0.4 * streak * 10) / 10)}><boxGeometry args={[1.4 * streak, 0.05, 0.4]} /></mesh>}
  </group>
);

const LANE_Z = 2.4;

const Gauges: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const turn = m.at("turnaround", 6);
  const violent = m.at("violent", 22);
  const wafers = m.at("wafers", 40);
  const table = m.at("table", 48);
  const gravity = m.at("gravity", 60);
  const holder = m.at("holder", 80);
  const car = m.at("car", 110);
  const km = m.at("kilometres", 130);
  const secs = m.at("seconds", 160);
  const takes = m.at("takes", 50);
  const hitting = m.at("hitting", 120);
  const hour = m.at("hour", 145);
  const point = m.at("point", 160);
  const period = 46;
  const mx = LITHO.track * slam(f + 10, period);
  const near = atStop(f + 10, period, 1), far = atStop(f + 10, period, -1);
  const shake = 0.03 * Math.max(near, far) * k01(f, violent - 4, 6) * Math.sin(f * 3);
  const yaw = faceY(FRONT.dir);
  // the car launches from a standstill on "hitting" and is at speed by "seconds" (accelerating all the way)
  const carK = k01(f, hitting, Math.max(20, secs - hitting), Easing.in(Easing.quad));
  const lane = k01(f, car - 4, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor bloom={0.45} dof={1} blur={0} light={0.72} overlay={<IllTag />}>
        <Camera3D keys={glide([
          FRONT,
          { at: table, look: [-0.3, LITHO.waferY + 0.5, 1.0], dir: FRONT.dir, d: 5.6, dur: 22 },
          { at: holder, look: [-0.3, LITHO.maskY + 0.6, 0.9], dir: FRONT.dir, d: 5.6, dur: 24 },
          { at: car, look: [0.4, 2.0, 1.4], dir: [0.3, 0.32, 1], d: 12.0, dur: 26 },
        ])} seed="v2022-gauges" />
        <Focus at={f < holder ? [0, LITHO.waferY + 0.5, 1.2] : f < car ? [0, LITHO.maskY + 0.6, 1.1] : [0.4, 2.0, 1.4]} range={4} />
        <Scanner housing={false} mx={mx} wx={-0.25 * mx} slit={1} beam={1} printed={((f + 10) % period) / period} maskLit={0.7} shake={shake} wshake={-0.25 * shake} f={f} hit={[turn, violent]} whit={[turn, table]} />
        <StopFlare k={near} />
        <StopFlare k={far} side={-1} />
        {/* a g dial on each stage, turned to the camera */}
        <group position={[0.35, LITHO.waferY + 0.75, 1.35]} rotation-y={yaw}><GDial r={0.4} k={0.12 * k01(f, wafers, 8) + 0.13 * k01(f, takes, 10)} color={TECH.cyan} f={f} hit={gravity} /></group>
        <group position={[0.35, LITHO.maskY + 1.0, 1.2]} rotation-y={yaw}><GDial r={0.4} k={k01(f, holder, 14, Easing.out(Easing.back(1.6))) * (0.97 + 0.03 * Math.sin(f * 1.9))} f={f} hit={holder + 14} /></group>
        {fig.wafer && <FigLabel3D fig={fig.wafer} caption="times gravity, wafer table" at={[-0.75, LITHO.waferY + 1.1, 1.5]} start={gravity} end={holder - 4} count={12} px={96} color={TECH.cyan} />}
        {fig.mask && <FigLabel3D fig={fig.mask} caption="times gravity, mask holder" at={[-0.75, LITHO.maskY + 1.35, 1.3]} start={holder + 6} end={car} count={14} px={96} color={TECH.amber} />}
        {/* the race car's lane on the floor in front of the scanner, a start line far, the car coming at us */}
        {lane > 0.02 && (
          <group position={[0, 0.01, LANE_Z]}>
            <mesh material={mat("rubber", "#1b1e25")}><boxGeometry args={[9 * lane, 0.02, 1.0]} /></mesh>
            {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((x) => <mesh key={x} position={[x * lane, 0.015, 0]} material={glow("#ffffff", 0.5)}><boxGeometry args={[0.5, 0.01, 0.05]} /></mesh>)}
            <mesh position={[-3.9 * lane, 0.016, 0]} material={glow("#ffffff", 0.8)}><boxGeometry args={[0.08, 0.01, 1.0]} /></mesh>
          </group>
        )}
        {f >= car - 2 && <RaceCar x={-3.6 + 7.0 * carK} y={0.0} z={LANE_Z} streak={carK > 0.05 && carK < 0.99 ? Math.min(1, carK * 2) : 0} />}
        {fig.car_speed && <FigLabel3D fig={fig.car_speed} caption="km/h" at={[-1.6, 2.4, LANE_Z]} start={km} count={16} px={90} color={TECH.white} />}
        {f >= hour && (
          <group position={[-0.2, 1.25, LANE_Z + 0.7]} rotation-y={yaw}>
            <GDial r={0.32} k={k01(f, hour, Math.max(10, secs - hour))} color={TECH.white} f={f} hit={[point, secs]} />
          </group>
        )}
        {fig.car_time && <FigLabel3D fig={fig.car_time} caption="seconds" at={[-0.2, 1.95, LANE_Z + 0.7]} start={secs} count={0} px={90} color={TECH.white} />}
      </Stage3D>
    </Freeze>
  );
};
export default Gauges;

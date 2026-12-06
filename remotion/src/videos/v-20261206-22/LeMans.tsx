// LeMans: "Mazda stacked four of these in its race car, and in {fact6} it won Le Mans after {fact5} laps."
// The pit straight at dawn (wide): the Mazda race car on the left of a chequered line, a timing tower behind.
// "Mazda": dawn light rises; "stacked"/"four"/"these": four rotary units hang big above the car, lighting in turn;
// "car"/"and": the stack drops into the engine bay; "in"/"it": the tower flickers on, the bay pulses; "won" (medium):
// the car crosses the line and the chequered flag waves; "Le"/"Mans": the year lands on the tower; "after": the car
// punches; "laps" (close): the laps figure on the tower.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, ChequeredFlag, direct, FigLabel3D, FinishLine, PROTO, RaceProto, RotorStack, Stage3D, TECH, TimingTower } from "../../three/index";
import { DAWN, FOG, k01 } from "./props";

type Params = { fig?: { year?: string; laps?: string } };

const LeMans: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const mazda = m.at("mazda", 0);
  const stacked = m.at("stacked", 8);
  const four = m.at("four", 14);
  const these = m.at("these", 20);
  const car = m.at("car", 30);
  const andW = m.at("and", 38);
  const in2 = m.at("in2", 42);
  const it = m.at("it", 48);
  const won = m.at("won", 52);
  const le = m.at("le", 58);
  const mans = m.at("mans", 62);
  const after = m.at("after", 68);
  const laps = m.at("laps", 84);
  const end = Math.max(m.end, laps + 16);
  const carX = -1.6 + 3.2 * k01(f, won - 6, 22);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.6, 1.2, 0.4], dir: [0.45, 0.16, 0.88], from: 10.4, to: 10.0, dur: Math.max(8, won), fov: 40 },
    { at: won, move: "push", look: [1.2, 1.0, 0], dir: [0.4, 0.14, 0.9], from: 10.0, to: 9.0, dur: Math.max(10, laps - won) },
    { at: laps, move: "push", look: [2.4, 1.6, -1.4], dir: [0.25, 0.08, 0.96], from: 9.0, to: 6.6, dur: Math.max(10, end - laps) },
  ]);
  const slide = k01(f, stacked, 14);
  const drop = k01(f, car, 16);
  const bay: [number, number, number] = [carX + PROTO.engine[0], PROTO.engine[1] + 0.2, 0.4];
  const flag = k01(f, won, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} light={0.6 + 0.5 * k01(f, mazda, 16)} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ ...FOG, color: "#120c12" }} overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v0622-lemans" />
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, -2]} receiveShadow>
          <planeGeometry args={[40, 20]} />
          <meshStandardMaterial color="#2c2a30" roughness={0.9} />
        </mesh>
        <FinishLine position={[0.6, 0, 0.4]} w={4} />
        <RaceProto f={f} hit={[after, it]} position={[carX, 0, 0.4]} spin={f >= won - 6 ? (f - won) * 0.5 : 0} engine={f >= it && f < it + 10 ? 1 : drop * 0.8} name="MAZDA" />
        {drop < 0.98 && (
          <group position={[bay[0] * drop + -0.6 * (1 - drop), 2.7 - (2.7 - bay[1]) * drop, 0.4 + 0.5 * (1 - drop)]} scale={(0.5 + 0.06 * slide) * (1 - 0.7 * drop)} rotation-y={0.55}>
            <RotorStack angle={f * 0.08} n={4} gap={0.75} f={f} hit={[these, andW]} fire={(i) => (f >= four + i * 4 ? 1 : 0)} />
          </group>
        )}
        {flag > 0.02 && <ChequeredFlag position={[1.0, 0, -1.2]} scale={flag} t={f} />}
        <TimingTower position={[2.6, 0, -1.8]} lit={f >= won ? k01(f, won, 8) : f >= in2 ? 0.35 : 0} />
        {f >= mans && fig.year && <FigLabel3D fig={fig.year} caption="Le Mans winner" at={[2.6, 2.75, -1.4]} start={mans} count={0} px={76} color={TECH.white} />}
        {f >= laps && fig.laps && <FigLabel3D fig={fig.laps} caption="laps" at={[2.6, 1.75, -1.4]} start={laps} count={14} px={92} />}
      </Stage3D>
    </Freeze>
  );
};
export default LeMans;

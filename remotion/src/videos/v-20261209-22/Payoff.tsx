// Payoff: "Required in new US cars since {fact3}, front airbags have saved {fact1} lives."
// The dash at night (medium). "required": a model-year badge shows the year; "cars": it stamps down; "front": the
// spent bag hangs from the wheel; "saved" (close on the dash screen): the counter climbs; "lives": it lands, labelled.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { AirbagBag, Camera3D, FigLabel3D, glow, mat, Stage3D, SteeringWheel, TECH } from "../../three/index";
import { BACK, camKeys, Dash, k01 } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { year?: string; lives?: string } }).fig ?? {};
  const req = m.at("required", 4);
  const cars = m.at("cars", 16);
  const front = m.at("front", 50);
  const saved = m.at("saved", 70);
  const lives = m.at("lives", 100);
  const airbags = m.at("airbags", 60);
  const nineteen = m.at("nineteen", 120);
  const since = m.at("since", 30);
  const stamp = k01(f, since, 6);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={5} overlay={<SourceLine p={p} />}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-payoff" />
        <Dash f={f} />
        <SteeringWheel f={f} hit={[front, nineteen]} open={1} folded={0} />
        <AirbagBag fill={1} soft={0.7 + 0.25 * k01(f, airbags, 14)} press={0.4} />
        {/* the dash screen */}
        <mesh position={[1.1, 2.95, -0.72]} rotation={[-0.15, 0, 0]} material={f >= req ? mat("glossy", "#0f2546") : mat("glossy", "#0c1424")}>
          <boxGeometry args={[1.3, 0.75, 0.04]} />
        </mesh>
        {/* on the screen: a scan line sweeping down while the counter runs (no data in it) */}
        {f >= req && [0, 1, 2].map((i) => {
          const u = (((f - req) * 0.035 + i / 3) % 1);
          return (
            <mesh key={i} position={[1.1, 3.28 - u * 0.66, -0.68 + u * 0.1]} rotation={[-0.15, 0, 0]} material={glow("#4fa3ff", 0.6 - 0.4 * u)}>
              <boxGeometry args={[1.26, 0.035, 0.01]} />
            </mesh>
          );
        })}
        {fig.year && f >= cars && <FigLabel3D fig={fig.year} caption="model year" at={[0.2, 3.3 + 0.25 * (1 - stamp), -0.66]} start={req} count={0} px={78} color={TECH.white} />}
        {fig.lives && f >= saved && <FigLabel3D fig={fig.lives} caption="lives saved" at={[1.1, 2.95, -0.66]} start={saved} count={Math.max(12, lives - saved)} px={100} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;

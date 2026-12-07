// Payoff: "That's each valve shoved open and yanked shut about {open_years} times every second."
// The desmo valve in slow motion under one spotlight, a counter on a steel plate beside it (close). "each"/"valve":
// the valve singled out, punching; "shoved": the top rocker shoves it down; "open": a cyan flash in the opening;
// "yanked" (medium): the forked rocker yanks it up; "shut": an amber flash at the seat; "times": the counter counts
// up; "every": the cams spin up to a blur of motion; "second" (wide): the camera pulls back to the whole head.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DESMO, DesmoHead, direct, FigLabel3D, Stage3D, TECH } from "../../three/index";
import { BACK, FOG, k01 } from "./props";

type Params = { fig?: { opens?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const each = m.at("each", 2);
  const valve = m.at("valve", 8);
  const shoved = m.at("shoved", 16);
  const open = m.at("open", 24);
  const yanked = m.at("yanked", 30);
  const shut = m.at("shut", 38);
  const times = m.at("times", 62);
  const every = m.at("every", 70);
  const second = m.at("second", 80);
  const end = Math.max(m.end, second + 16);
  // slow motion: open on "shoved"→"open", shut on "yanked"→"shut", then spin up from "every"
  const base = -1.5 + 1.5 * k01(f, shoved, Math.max(6, open - shoved)) + 1.5 * k01(f, yanked, Math.max(6, shut - yanked));
  let extra = 0;
  for (let i = every; i < f; i++) extra += 0.35 * k01(i, every, 14);
  const angle = base + extra;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.2, -0.15, 0], dir: [0.3, 0.12, 0.95], from: 4.4, to: 4.0, dur: Math.max(8, yanked), fov: 40 },
    { at: yanked, move: "pullback", look: [-0.15, -0.4, 0], dir: [0.3, 0.12, 0.95], from: 4.0, to: 6.0, dur: Math.max(10, second - yanked) },
    { at: second, move: "pullback", look: [-0.45, -0.7, 0], dir: [0.24, 0.14, 0.96], from: 6.0, to: 8.4, dur: Math.max(12, end - second) },
  ]);
  const openF = f >= open && f < open + 18 ? 1 : 0;
  const shutF = f >= shut ? 1 - k01(f, shut + 4, 18) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-payoff" />
        <DesmoHead f={f} hit={[each, valve, shoved, yanked]} angle={angle} gap={openF} flash={shutF} piston={0.3}
          openLit={f >= shoved && f < yanked ? 0.85 : 0.2} closeLit={f >= yanked ? 0.85 : 0.2} valveLit={f >= each && f < shoved ? 0.5 : 0} />
        {f >= times && fig.opens && <FigLabel3D fig={fig.opens} caption="times a second" at={[1.05, 0.35, 0.2]} start={times} count={20} px={104} color={DESMO.close} />}
        <mesh position={[0.2, 3.2, 1]}>
          <coneGeometry args={[0.1, 0.2, 12]} />
          <meshBasicMaterial color={TECH.white} />
        </mesh>
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;

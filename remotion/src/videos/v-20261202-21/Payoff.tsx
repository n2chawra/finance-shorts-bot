// Payoff: "That's how MSC Irina carries {fact1} twenty-foot boxes across an ocean, each held only by its corners, as
// this ship rolls in the waves." High over the ship at dawn: "MSC": the camera flies along it bow to stern; "carries":
// the bridge's cargo screen counts up, landing on "boxes"; "ocean": the camera rises over the sea; "held": every box's
// corners light like a grid; "corners" (close): one lit corner; "ship" (wide): the sky darkens to night as it pulls
// back; "rolls": the ship heels as at the start; "waves": a wave lifts the bow, framed like the opening (the loop).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ContainerShip, direct, FigLabel3D, NightSky, Ocean, oceanHeight, Stage3D } from "../../three/index";
import { DUSK, NIGHT, SHIP, k01, roll, topOuter } from "./props";
import { HOOK_DIR, HOOK_LOOK } from "./Hook";

type Params = { fig?: { boxes?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const carries = m.at("carries", 24);
  const boxes = m.at("boxes", 60);
  const ocean = m.at("each", 80);
  const held = m.at("held", 92);
  const corners = m.at("corners", 104);
  const ship = m.at("ship", 122);
  const rolls = m.at("rolls", 130);
  const end = Math.max(m.end, rolls + 20);
  const night = k01(f, ship, 16);
  const amp = 0.03 + 0.08 * k01(f, rolls, 12);
  // match the hook's roll phase at the loop point
  const r = roll(f - end + 10, amp);
  const heave = oceanHeight(0, 0, f, { amp: 0.25, length: 9, speed: 0.04 }) * 0.4;
  const T = topOuter();
  const keys = direct({}, [
    { at: 0, move: "fly", path: [[14, 9, 8], [4, 8.5, 9], [-8, 8, 9]], look: [-4, 2.5, 0], dur: Math.max(10, ocean), fov: 40 },
    { at: ocean, move: "crane", look: [0, 2, 0], base: [-6, 8, 12], from: 0, to: 4, dur: Math.max(10, corners - ocean) },
    { at: corners, move: "push", look: [T.p[0] + SHIP.box[0] / 2, T.p[1], T.p[2] + SHIP.box[2] / 2], dir: [0.4, 0.5, 0.77], to: 2.6, dur: Math.max(10, ship - corners) },
    { at: ship, move: "pullback", look: HOOK_LOOK, dir: HOOK_DIR, to: 15, dur: Math.max(12, end - ship) },
  ]);
  const bridgeX = -24 * 0.42, bridgeY = 24 * 0.06 + 24 * 0.022 * 7 + 0.9;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={night > 0.5 ? NIGHT : DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={14} fog={{ color: night > 0.5 ? "#04070f" : "#0b0a14", near: 22, far: 70 }}>
        <Camera3D keys={keys} seed="v120221-payoff" />
        {night > 0.3 && <NightSky cx={0} f={f} />}
        <Ocean frame={f} size={140} segments={160} color="#0c2236" waves={{ amp: 0.25, length: 9, speed: 0.04 }} />
        <group position={[0, heave, 0]} rotation-x={r}>
          <ContainerShip length={24} corners={k01(f, held, 10) * (1 - 0.7 * night)} />
        </group>
        {f >= carries && f < ocean + 10 && (
          <FigLabel3D fig={fig.boxes ?? ""} caption="twenty-foot boxes" at={[bridgeX, bridgeY + 1.2, 0]} start={carries + 2} count={Math.max(10, boxes - carries)} px={110} end={ocean + 8} />
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;

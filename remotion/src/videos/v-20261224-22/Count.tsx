// Count: "Count the flashes and the computer knows how far you went, but a flash can't tell left from right."
// From behind the mouse: the mouse and the hand's outline big in front, its cord running back to an early Apple screen.
// "Count": each flash becomes a pulse that runs down the cord. "computer": the cursor steps right, one step per pulse
// that arrives. "far": the hand pushes on, the cursor runs on in step.
// "went": the hand stops, the cursor stops. "flash": the hand pulls the mouse back, yet the pulses look the same and the
// cursor steps right again. "left" (wide on the desk): a left and a right arrow light round the cursor, a "?" between
// them. "right": the cursor wobbles between the two. "left" (close on the cursor): the two arrows and the "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AppleScreen, BallMouse, Camera3D, cordPoints, FormicaDesk, Focus, FreeCord, MouseHand, MOUSE, screenPt, TECH } from "../../three/index";
import { Arrow3, Ask, camKeys, CORD, DESK, DESK_TINT, DeskStage, k01, keys, onScreen, Pulses, RecTag, SCREEN_AT, SCREEN_S } from "./props";

const EVERY = 7;
const SPEED = 1.1;

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const count = m.at("count", 10);
  const computer = m.at("computer", 43);
  const far = m.at("far", 71);
  const went = m.at("went", 80);
  const flash = m.at("flash", 105);
  const left = m.at("left", 131);
  const right = m.at("right", 145);
  const path = cordPoints(CORD, 60);
  const travel = Math.ceil(60 / SPEED);
  // the hand: forward until "went", still, then back from "flash"
  const dx = keys(f, [[0, 0], [count, 6], [went, 34], [flash, 34], [left + 6, 14]]);
  // pulses leave the mouse while it moves; each arriving pulse steps the cursor right
  const sent = (t: number) => (t < count ? 0 : t < went ? Math.floor((t - count) / EVERY) + 1 : Math.floor((went - count) / EVERY) + 1 + (t < flash ? 0 : Math.floor((Math.min(t, left) - flash) / EVERY) + 1));
  const arrived = sent(f - travel);
  const wobble = f >= right ? 0.012 * Math.sin((f - right) * 0.5) : 0;
  const cu = Math.min(0.62, 0.14 + 0.022 * arrived) + wobble;
  const cursor = onScreen(cu, 0.48, screenPt);
  // the close shot frames the cursor where it stands when "left" is said, both arrows in frame
  const cuLeft = Math.min(0.62, 0.14 + 0.022 * sent(left - travel));
  const atLeft = onScreen(cuLeft, 0.48, screenPt);
  const anchors = { ...DESK, runIn: { ...DESK.runIn!, look: [atLeft[0] - 0.4, atLeft[1] - 0.9, atLeft[2] + 1.5] as [number, number, number] }, cursor: { ...DESK.cursor!, look: [atLeft[0] + 0.15, atLeft[1] - 0.15, atLeft[2]] as [number, number, number], d: 19 } };
  const ask = k01(f, left, 8);
  return (
    <DeskStage f={f} overlay={<RecTag />} shadow={14} light={0.62} bloom={0.5}>
      <Camera3D keys={camKeys(p, anchors)} seed="v2422-count" drift={0.004} />
      <Focus at={[1.6, 1.4, -2]} range={14} />
      <FormicaDesk position={[-dx * MOUSE.S, 0, 0]} size={[80, 50]} tint={DESK_TINT} />
      <BallMouse see={0.5} detSee={0.5} beam={1} travel={[dx, 0]} cable={false} f={f} hit={[count, far, flash]} flare={2} />
      <MouseHand lift={0.4 + 0.6 * Math.sin(f * 0.21)} curl={0.3} />
      <FreeCord points={CORD} />
      <Pulses path={path} f={f} from={count} to={went} every={EVERY} speed={SPEED} r={0.13} />
      <Pulses path={path} f={f} from={flash} to={left} every={EVERY} speed={SPEED} r={0.13} />
      <AppleScreen position={SCREEN_AT} scale={SCREEN_S} cursor={[cu, 0.48]} />
      <Arrow3 at={[cursor[0] - 0.35, cursor[1] - 0.35, cursor[2] + 0.05]} dir={[-1, 0, 0]} len={1.2} k={ask} color={TECH.cyan} r={0.11} />
      <Arrow3 at={[cursor[0] + 0.7, cursor[1] - 0.35, cursor[2] + 0.05]} dir={[1, 0, 0]} len={1.2} k={ask} color={TECH.amber} r={0.11} />
      <Ask at={[cursor[0] + 0.2, cursor[1] + 0.45, cursor[2] + 0.1]} start={left} px={150} />
    </DeskStage>
  );
};
export default Count;

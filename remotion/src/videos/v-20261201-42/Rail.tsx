// Rail (3D, portrait, night): the Grayrigg points and the Pendolino-type tilting train. Modes (params.mode): hook (low by
// the points as the train races in, the moving rail already amber), speed (beside the train crossing the points, speed
// and coach plates, the train lurching off), how (over the points before the train: the moving rails slide across, the
// bars light), turn (the loose rail, it drifts across and the wheels run the wrong side of it, the coaches roll down the bank), payoff (the coaches on
// the bank, rescuers with lamps, the toll; then the broken points by lamplight, the days counter, the missed weekly
// check), loop (the hook's first framing, the headlights far off). Figures only from params.fig.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, CloudDeck, cue, DisasterStage, Focus, Rescuers, Track, Train, type CamKey, type CarPose } from "../../three/index";
import { HonestyTag } from "../../disaster/index";
import { Headlights, Land, Points, RescueLights, Sparks } from "./world";
import { AMBER, Chip, figOf, INK, kitClock, moments, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
const CARS = 8, CAR_LEN = 3.2, TRAIN_Y = 0.08;
const LIVERY = { body: "#c9ced3", stripe: "#3a4a5c", window: "#16202c", roof: "#7d858c", nose: "#d6dadd" };

/** Each vehicle's pose as it leaves the line (k 0..1 for the whole train, front first). */
function derail(k: number, t: number): CarPose[] {
  return Array.from({ length: CARS + 1 }, (_, i) => {
    const ki = Math.max(0, Math.min(1, k * 1.6 - i * 0.07));
    const e = ki * ki * (3 - 2 * ki);
    const sway = Math.sin(t / 5 + i) * 0.02 * ki;
    return i === 0
      ? { dz: 0.3 * e, yaw: -0.12 * e, roll: 0.1 * e + sway }
      : { dz: e * (0.9 + 0.12 * i), dy: -e * 0.85, roll: e * (0.9 + 0.05 * (i % 3)) + sway, yaw: e * 0.18 * (i % 2 ? 1 : -1) };
  });
}

const Rail: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const K = kitClock(p, useCurrentFrame());
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  let front = -1e3, poses: CarPose[] = [], shift = 0, hot = 0.4, barsLit: number[] = [], broken = 0, loose = 0, lightsK = 0;
  let keys: CamKey[];
  const lamp = mode === "payoff" && t >= e("points");
  if (mode === "hook" || mode === "loop") {
    front = mode === "hook" ? -5.5 + 0.07 * t : -6.5 + 0.04 * t;
    const pt = e("points");
    keys = mode === "hook" ? [
      { f: 0, pos: [3.0, 0.6, 0.95], look: [-4, 0.3, -0.2], fov: 46 },
      { f: Math.max(1, pt - 4), pos: [2.8, 0.6, 0.9], look: [-3, 0.3, -0.2], fov: 46 },
      { f: pt + 14, pos: [1.6, 0.55, 1.1], look: [1.0, 0.08, 0], fov: 44 },
      { f: end + 10, pos: [1.5, 0.5, 1.0], look: [1.0, 0.08, 0], fov: 44 },
    ] : [
      { f: 0, pos: [3.2, 0.6, 1.0], look: [-4, 0.3, -0.2], fov: 46 },
      { f: end + 10, pos: [3.0, 0.6, 0.95], look: [-4, 0.3, -0.2], fov: 46 },
    ];
    if (mode === "hook") { hot = 0.4 + 0.2 * cue(t, pt, 10); loose = cue(t, pt, 10) * 0.5; }
  } else if (mode === "speed") {
    front = 2 + 0.07 * t;
    poses = derail(0.45 * cue(t, e("left"), 40), t);
    keys = [
      { f: 0, pos: [3.5, 1.4, 6.5], look: [1, 0.6, 0], fov: 46 },
      { f: Math.max(1, e("coaches") - 4), pos: [4.5, 1.5, 6.8], look: [2, 0.6, 0], fov: 46 },
      { f: e("coaches") + 20, pos: [6, 4.2, 15], look: [-6, 0.4, 0], fov: 48 },
      { f: Math.max(e("coaches") + 21, e("rails") - 4), pos: [6.5, 4.2, 15.5], look: [-5, 0.4, 0], fov: 48 },
      { f: e("rails") + 18, pos: [5, 2.2, 10], look: [-6, 0.0, 0.6], fov: 46 },
      { f: end + 10, pos: [5.4, 2.2, 10.2], look: [-5.5, 0.0, 0.6], fov: 46 },
    ];
  } else if (mode === "how") {
    hot = 0.25 * cue(t, e("moving"), 10);
    shift = 0.2 * cue(t, e("slide"), 22);
    barsLit = [0, 1, 2].map((i) => cue(t, e("steel") + i * 5, 6));
    keys = [
      { f: 0, pos: [3.0, 1.6, 2.2], look: [0.8, 0.05, 0], fov: 46 },
      { f: Math.max(1, e("moving") - 4), pos: [2.8, 1.5, 2.1], look: [0.9, 0.05, 0], fov: 46 },
      { f: e("moving") + 16, pos: [1.9, 1.3, 1.5], look: [1.2, 0.05, 0], fov: 44 },
      { f: Math.max(e("moving") + 17, e("bars") - 4), pos: [1.8, 1.3, 1.45], look: [1.2, 0.05, 0], fov: 44 },
      { f: e("bars") + 16, pos: [2.2, 2.0, 2.3], look: [1.2, 0.05, 0], fov: 46 },
      { f: end + 10, pos: [2.3, 2.0, 2.4], look: [1.2, 0.05, 0], fov: 46 },
    ];
  } else if (mode === "turn") {
    hot = 1; broken = 1; loose = 1 - cue(t, e("drifted"), 10);
    front = -1.2 + 0.26 * Math.max(0, t - e("wheels") + 6) * cue(t, e("wheels") - 6, 1);
    if (t < e("wheels") - 6) front = Math.max(-2.8, -1.2 - 0.04 * (e("wheels") - 6 - t));
    shift = -0.07 * cue(t, e("drifted"), 24);
    poses = derail(cue(t, e("wrong") + 6, 50), t);
    const ck = e("coaches");
    keys = [
      { f: 0, pos: [3.2, 1.0, 2.2], look: [-0.6, 0.2, 0], fov: 46 },
      { f: Math.max(1, e("wheels") - 4), pos: [3.0, 0.95, 2.1], look: [-0.4, 0.2, 0], fov: 46 },
      { f: e("wheels") + 8, pos: [1.5, 0.45, 1.3], look: [0.4, 0.12, 0], fov: 42 },
      { f: Math.max(e("wheels") + 9, ck - 1), pos: [1.5, 0.45, 1.25], look: [0.6, 0.12, 0], fov: 42 },
      { f: ck, pos: [8, 3.6, 12], look: [-8, -0.4, 1.5], fov: 48 },
      { f: end + 10, pos: [7.5, 3.0, 11], look: [-8, -0.6, 1.8], fov: 48 },
    ];
  } else {
    // payoff: the coaches on the bank with rescuers, then the broken points by lamplight
    poses = derail(1, 0);
    front = 10;
    broken = 1; hot = 0.6; lightsK = 1;
    keys = lamp ? [
      { f: e("points"), pos: [2.6, 1.4, 2.4], look: [1.2, 0.05, 0], fov: 46 },
      { f: Math.max(e("points") + 1, e("weekly") - 4), pos: [2.3, 1.2, 2.0], look: [1.2, 0.05, 0], fov: 46 },
      { f: e("weekly") + 16, pos: [2.6, 1.6, 2.8], look: [1.2, 0.1, 0], fov: 46 },
      { f: end + 10, pos: [2.7, 1.6, 2.9], look: [1.2, 0.1, 0], fov: 46 },
    ] : [
      { f: 0, pos: [-2.2, 0.4, 6.4], look: [-6, -0.9, 3.0], fov: 46 },
      { f: end + 10, pos: [-2.6, 0.35, 6.0], look: [-6, -0.9, 3.0], fov: 46 },
    ];
  }
  const train = front > -900;
  const sparkAt = mode === "turn" ? e("wrong") : mode === "speed" ? e("miles") : -1e3;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.6} shadowBox={30} light={0.6}
      backdrop={{ top: "#0b1220", bottom: "#1d2a3a" }} fog={{ color: "#121b28", near: 10, far: 70 }} vignette={0.5} bloom={0.8}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="FEBRUARY · GRAYRIGG, CUMBRIA" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={e("Pendolino")} text="PENDOLINO EXPRESS" top={390} size={50} color={AMBER} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("question")} text="WHAT HELD THE RAIL?" top={390} size={50} color={AMBER} border={AMBER} />}
          {mode === "speed" && <Readout x={70} y={300} label="SPEED BOARD · MPH" k={cue(t, e("reached"), 6)} value={countText(fig("speed"), cue(t, e("reached"), 14))} color={AMBER} />}
          {mode === "speed" && <Readout x={70} y={540} label="COACHES OFF THE RAILS" k={cue(t, e("coaches") - 4, 6)} value={countText(fig("cars"), cue(t, e("coaches") - 4, 12))} color={RED} />}
          {mode === "how" && <Chip t={t} at={e("Points")} text="POINTS" top={300} size={56} color={INK} border={AMBER} />}
          {mode === "how" && <Chip t={t} at={e("moving")} text="MOVING RAILS" top={400} size={46} color={AMBER} border={AMBER} />}
          {mode === "how" && <Chip t={t} at={e("bars")} text="STRETCHER BARS" top={490} size={46} color={INK} border={INK} />}
          {mode === "turn" && <Chip t={t} at={e("nothing")} text="NOTHING HOLDS IT" top={300} size={50} color={RED} border={RED} />}
          {mode === "turn" && t < e("coaches") && <Chip t={t} at={e("drifted")} text="IT DRIFTS ACROSS" top={390} size={46} color={AMBER} border={AMBER} />}
          {mode === "turn" && t < e("coaches") && <Chip t={t} at={e("wrong")} text="WHEELS: WRONG SIDE" top={480} size={46} color={RED} border={RED} />}
          {mode === "turn" && <Readout x={70} y={400} label="LINESIDE BOARD · DOWN THE BANK" k={cue(t, e("embankment") - 6, 6)} value={countText(fig("down"), cue(t, e("embankment") - 6, 12))} color={RED} />}
          {mode === "payoff" && !lamp && <Readout x={70} y={300} label="RESCUE BOARD · PASSENGERS KILLED" k={cue(t, e("died") - 8, 6)} value={countText(fig("toll"), 1)} />}
          {lamp && <Readout x={70} y={300} label="DAYS COMING APART" k={cue(t, e("apart") - 4, 6)} value={countText(fig("days"), cue(t, e("apart"), Math.max(8, e("days") - e("apart"))))} color={AMBER} />}
          {lamp && <Chip t={t} at={e("weekly")} text="WEEKLY CHECK: [   ]" top={560} size={50} color={INK} border={INK} />}
          {lamp && t >= e("done") && <StampHtml t={t} at={e("done")} text="NOT DONE" x={140} y={660} size={84} />}
        </AbsoluteFill>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={mode === "payoff" && !lamp ? [-6, -0.6, 2] : mode === "speed" ? [0, 0.5, 0] : [1.2, 0.1, 0]} range={mode === "payoff" && !lamp ? 20 : 4} />
      <directionalLight position={[-8, 14, 10]} intensity={0.35} color="#9fb4d8" castShadow />
      <ambientLight intensity={0.22} color="#5a6f8f" />
      <pointLight position={[1.4, 1.6, 1.2]} intensity={lamp ? 5 : 2} distance={8} color={lamp ? "#ffe9c0" : "#9fb4d8"} />
      <Land />
      <CloudDeck frame={t} y={9} size={160} cover={0.75} puffs={50} wind={[-0.2, 0.02]} seed="night" color="#2a3648" shade="#141c28" />
      <Track length={160} />
      <Points shift={shift} hot={hot} barsLit={barsLit} broken={broken} loose={loose} frame={t} />
      {train && <Train cars={CARS} carLength={CAR_LEN} nose="highSpeed" livery={LIVERY} poses={poses} travelled={front} position={[front - 1.6, TRAIN_Y, 0]} />}
      {train && (mode === "hook" || mode === "speed" || mode === "loop" || (mode === "turn" && t < e("wrong") + 10)) && <Headlights x={front} />}
      <Sparks frame={t} at={sparkAt} pos={[mode === "turn" ? 0.6 : front - 0.6, 0.1, 0.05]} n={mode === "turn" ? 40 : 24} />
      {mode === "payoff" && !lamp && (
        <>
          <RescueLights frame={t} at={[-6, -1.2, 4.2]} k={lightsK} />
          <Rescuers position={[-6, -1.25, 3.4]} spots={[[-1.6, 0, 0.2], [-0.6, 0, -0.3], [0.5, 0, 0.3], [1.5, 0, -0.1]]} height={0.42} enterAt={K(e("passenger") - 6)} enterFrom={-4} lamps />
        </>
      )}
    </DisasterStage>
  );
};
export default Rail;

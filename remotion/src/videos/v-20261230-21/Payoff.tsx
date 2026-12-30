// Payoff: "None of it waits on the pilot, and over {fact1} people are alive because of that one pull."
// A long seat workshop: finished seats on stands in a row under the roof lamps, a tally board standing at the far end.
// The camera looks down the row and dollies along it, so it never sweeps sideways past the seats.
// "waits": the nearest seat, empty, runs its sequence on its own: its handle lifts, then the gun tube, the rocket pack
// and the head box light in turn. "pilot": the camera slides down the long row, the lamps coming on above it. "over":
// the tally board's figure starts rolling up. "people": another finished seat rolls past behind the row on its
// trolley. "alive": it lands on the lives figure. "alive" to "pull": a gentle push in on the yellow-and-black handle of a seat near the board, which lifts on "pull".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { BaseBoard, EjectSeat, Glow } from "../../three/daylight/ejection";
import { SeatStand } from "../../three/daylight/seaair";
import { Workshop, camFlow, k01 } from "./props";
import type { V3 } from "./props";

type Params = { fig?: { lives?: string } };
const ROW = Array.from({ length: 5 }, (_, i) => -3 * i);
const PAN = 1.08; // a seat's pan on its stand
/** the tally board stands at the far end of the row, facing back down it */
const BOARD: V3 = [-14.6, 0, -1.7];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lives = (p.beat.params as Params).fig?.lives ?? "";
  const waits = m.at("waits", 32);
  const pilot = m.at("pilot", 55);
  const over = m.at("over", 100);
  const people = m.at("people", 110);
  const alive = m.at("alive", 124);
  const pull = m.at("pull", 163);
  /** the seat whose handle closes the line: the one before the last, so the board stays behind it, not over it */
  const last = ROW[ROW.length - 2]!;
  // the first seat whole on its stand; from "waits" one long, slow move turns the camera down the row as the lamps
  // come on and dollies along it toward the tally board at its end, its figure rolling up from "over"; from "alive" it
  // pushes on to a seat near the board, whose handle lifts and lights on "pull"
  const pose = camFlow(f, [
    { at: 0, pos: [2.6, 2.0, 3.3], look: [-0.9, 1.5, -0.25], fov: 42 },
    { at: waits, pos: [-2.0, 3.6, 1.2], look: [BOARD[0], 2.95, BOARD[2]], fov: 38, glide: 100 },
    { at: alive, pos: [last + 1.8, 2.1, 2.4], look: [last + 0.4, 1.3, 0], fov: 38, glide: 50 },
  ], 22, 0.1);
  // the first seat's sequence, each stage lighting on its own a beat after the last
  const stage = (i: number) => { const t = f - waits - 6 - i * 9; return t < 0 ? 0 : Math.max(0, 1 - t / 16); };
  const stages: V3[] = [[0.42, 0.06, 0], [-0.42, 0.45, 0], [-0.05, -0.26, 0], [-0.26, 1.3, 0]];
  const colors = ["#ffd23a", "#ffb05a", "#ff8a2a", "#9fe0ff"];
  const lit = 0.25 + 0.75 * k01(f, pilot, 40);
  return (
    <Workshop f={f} pose={pose} lit={lit} focus={f < pilot ? [0.42, PAN + 0.06, 0] : f > alive + 20 ? [last + 0.42, PAN + 0.06, 0] : null} overlay={<SourceLine p={p} />}>
      {ROW.map((x, i) => (
        <group key={x} position={[x, 0, 0]} rotation-y={0.08 * (i % 2 ? 1 : -1)}>
          <SeatStand />
          <group position={[0, PAN, 0]}>
            <Punch f={f} hit={i === ROW.length - 2 ? pull : i === 0 ? waits : -99} at={[0.42, 0.05, 0]} amt={0.08}>
              <EjectSeat detail f={f} pilot={false} pull={i === 0 ? k01(f, waits, 8) : i === ROW.length - 2 ? 0.4 * k01(f, pull, 8) : 0} gun={i === 0 ? stage(1) : 0} rocket={i === 0 ? 0.6 * stage(2) : 0} />
            </Punch>
            {i === 0 && stages.map((q, j) => stage(j) > 0.02 && <Glow key={j} at={q} s={0.26 + 0.22 * stage(j)} color={colors[j]!} o={0.9 * stage(j)} />)}
          </group>
        </group>
      ))}
      {/* another finished seat rolling past behind the row on its trolley */}
      <group position={[-4 - 6 * k01(f, people, Math.max(30, (p.beat.frames ?? 183) - people)), 0, -3.6]}>
        <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[1.2, 0.08, 0.9]} /><meshStandardMaterial color="#3d4248" roughness={0.5} metalness={0.5} /></mesh>
        {[[-0.5, 0.38], [0.5, 0.38], [-0.5, -0.38], [0.5, -0.38]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x!, 0.12, z!]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.12, 0.12, 0.06, 14]} /><meshStandardMaterial color="#1d1e20" roughness={0.9} /></mesh>)}
        {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.3, 0]}><boxGeometry args={[0.05, 0.36, 0.05]} /><meshStandardMaterial color="#3d4248" roughness={0.5} metalness={0.5} /></mesh>)}
        <group position={[0, 0.8, 0]}><EjectSeat detail f={f} pilot={false} /></group>
      </group>
      {f > pull && <Glow at={[last + 0.42, PAN + 0.06, 0]} s={0.35 + 0.05 * Math.sin(f * 0.5)} color="#ffd23a" o={0.8 * k01(f, pull, 6)} />}
      <Punch f={f} hit={alive} at={[BOARD[0], 2.8, BOARD[2]]} amt={0.06}>
        <BaseBoard at={BOARD} yaw={Math.PI / 2 - 0.3} label="LIVES SAVED" text={countText(`${lives}+`, k01(f, over, Math.max(10, alive - over)))} k={k01(f, over - 2, 6)} />
      </Punch>
    </Workshop>
  );
};
export default Payoff;

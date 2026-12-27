// Reset: "Then the piston pushes back, and in as little as {fact4} seconds the wire is tight again."
// The landing deck seen from behind the wire, the Hornet stopped far down the lane. "piston": its hook lifts off the
// wire and the jet rolls on clear. "pushes": the wire's long V starts sliding back toward its rest line. "back": the
// purchase cable streams back into both slots. "little": a deck stopwatch by the port slot starts running. "seconds"
// (close on it): it counts up to the reset figure. "wire": the wire's middle reaches its rest line. "tight": it snaps
// straight across the deck onto its supports and lights.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, FigLabel3D, Focus, glow, mat, paintedMetal, steel, TECH, type CamAnchor, type V3 } from "../../three/index";
import { Box, camKeys, DECK, DeckWorld, flowDots, IllTag, Jet, jetX, k01, pulse, WIRE, WIRE_X } from "./props";

type Params = { fig?: { reset?: string } };

/** The stopwatch board's place on the deck (deck frame = world here: the deck still). */
const CLOCK: V3 = [WIRE_X + 4, 0, -DECK.endZ - 1.5];

const A: Record<string, CamAnchor> = {
  wire: { look: [WIRE_X + 24, 0.8, -1], dir: [-0.75, 0.7, -0.6], d: 26 },
  /** the stopwatch board with the wire's port end and slot behind it on the left */
  /** the wire's rest line across the lane, straight again */
  rest: { look: [WIRE_X + 2, 0.3, -3], dir: [-0.6, 0.7, -0.7], d: 30 },
  clock: { look: [CLOCK[0] - 1.3, 2.0, CLOCK[2]], dir: [-0.35, 0.25, -1], d: 19 },
};

const Reset: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const piston = m.at("piston", 12);
  const pushes = m.at("pushes", 24);
  const back = m.at("back", 34);
  const little = m.at("little", 65);
  const seconds = m.at("seconds", 96);
  const wireW = m.at("wire", 111);
  const tight = m.at("tight", 125);
  const runout = 36;  // metres the hook ended up from the rest line (drawn short so the jet stays in frame; no figure)
  const pull = runout * (1 - k01(f, pushes, Math.max(10, wireW - pushes), (t) => t * t * (3 - 2 * t)));
  const done = f >= wireW;
  // the jet: stopped at its runout, then rolling on clear once its hook lifts
  const jx = jetX(runout) + 6 * k01(f, piston + 4, 70);
  const lit = pulse(f, tight, 14);
  const backK = k01(f, back, 6) * (1 - k01(f, wireW, 6));
  const slots: V3[] = [[WIRE_X, DECK.wireY, -DECK.endZ], [WIRE_X, DECK.wireY, DECK.endZ]];
  const apex: V3 = [WIRE_X + pull, DECK.wireY, 0];
  // the stopwatch: the reset seconds as a number from params (for the hand's sweep only)
  const secs = parseFloat((fig.reset ?? "").replace(/,/g, "")) || 1;
  const run = k01(f, little, Math.max(8, seconds - little), (t) => t);
  return (
    <DeckWorld f={f} X={0} hit={[pushes, tight]} overlay={<IllTag />}
      deck={{ catchWire: done ? -1 : WIRE, hookAt: done ? undefined : apex, wireLit: done ? lit : 0.5, cableLit: 0.4 + 0.6 * backK }}
      under={<group>
        {/* the stopwatch board on two posts by the port deck edge */}
        <group position={CLOCK} rotation-y={Math.PI}>
          {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 1.0, 0]} material={steel("#8b9298")}><cylinderGeometry args={[0.06, 0.06, 2.0, 10]} /></mesh>)}
          <Box args={[2.6, 1.9, 0.16]} radius={0.05} position={[0, 2.6, 0]} material={paintedMetal("#2d3238")} castShadow />
          <group position={[0, 2.6, 0.09]}>
            <mesh material={mat("white", "#efece3", { roughness: 0.6 })}><circleGeometry args={[0.8, 40]} /></mesh>
            {Array.from({ length: 12 }, (_, i) => (
              <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * 0.7, Math.cos((i / 12) * Math.PI * 2) * 0.7, 0.005]} rotation-z={-(i / 12) * Math.PI * 2} material={paintedMetal("#1b1d20")}>
                <boxGeometry args={[0.03, i % 3 ? 0.08 : 0.14, 0.004]} />
              </mesh>
            ))}
            {run > 0 && <mesh position={[0, 0, 0.006]} rotation-z={Math.PI / 2 - (secs / 60) * Math.PI * 2 * run} material={glow("#ffb340", 0.7)}>
              <ringGeometry args={[0.2, 0.6, 48, 1, 0, Math.max(0.01, (secs / 60) * Math.PI * 2 * run)]} />
            </mesh>}
            <group position={[0, 0, 0.012]} rotation-z={-(secs / 60) * Math.PI * 2 * run}>
              <mesh position={[0, 0.3, 0]} material={paintedMetal("#c2372d")}><boxGeometry args={[0.035, 0.62, 0.006]} /></mesh>
            </group>
          </group>
        </group>
      </group>}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-reset" />
      <Focus at={f < seconds - 4 ? A.wire!.look : f < wireW ? A.clock!.look : A.rest!.look} range={14} />
      <Jet f={f} x={jx} hook={1 - k01(f, piston, 12)} burn={0.15} wheelSpin={-jx} />
      {backK > 0.02 && slots.map((s, i) => <Dots3D key={i} points={flowDots([s, apex], f, 26, -0.03, i)} color="#bff3ff" size={0.35} bright={1.5} show={backK} />)}
      {fig.reset && <FigLabel3D fig={fig.reset} caption="seconds to reset" at={[CLOCK[0] + 26 * (1 - k01(f, seconds - 6, 10)), 6.6 + 2.6 * k01(f, wireW, 12), CLOCK[2] - 0.4 + 15 * (1 - k01(f, seconds - 6, 10))]} start={little} count={Math.max(10, seconds - little)} px={96} color={TECH.amber} />}
    </DeckWorld>
  );
};
export default Reset;

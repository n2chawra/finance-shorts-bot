// Spread (payoff): "while the pulleys pay out {fact1} feet of cable above it."
// Opens close on the crosshead's sheave banks near the end of the stroke. "pulleys": they spin fast, the cable
// streaming round them. "pay": cut up to high over the deck behind the stern end of the landing lane: the Hornet rolls
// the last metres far down the deck, the wire's V long behind it, and a glowing tape unrolls along the deck from the
// wire's rest line to the hook. "feet": the runout figure lands at the tape's end as the jet halts. "cable": the V's
// legs and the purchase cable out of both slots glow, dots running along them. "above": the deck round the port slot
// turns see-through, the cable running down from it toward the engine below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, FigLabel3D, Focus, glow, TECH, type CamAnchor } from "../../three/index";
import { DeckSheaveSpin } from "../../three/Carrier";
import {
  add, camKeys, cablePath, DECK, DECK_A, DeckWorld, Engine, ENG_A, EngineRoom, Flash, flowDots, HOOK_W, IllTag, Jet, jetX, k01, pulse, SET_MARK, SetDial,
  WIRE, WIRE_X,
} from "./props";

type Params = { fig?: { runout?: string } };

/** Feet to metres: the tape is drawn as long as the fact's runout (read from params.fig, never typed here). */
const FT = 0.3048;

const Spread: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const RUNOUT_M = (parseFloat((fig.runout ?? "").replace(/,/g, "")) || 100 / FT) * FT;
  const pulleys = m.at("pulleys", 16);
  const pay = m.at("pay", 24);
  const feet = m.at("feet", 63);
  const cable = m.at("cable", 79);
  const above = m.at("above", 87);
  if (f < pay) {
    return (
      <EngineRoom f={f} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, ENG_A)} seed="v2721-spread-eng" />
        <Focus at={ENG_A.sheaves!.look} range={4} />
        <Engine f={f} stroke={0.9 + 0.04 * (f / 24)} see={1} flow={0.4} valve={0.25} cableLit={0.6 + 0.4 * k01(f, pulleys, 6)}
          spin={-(f * (0.25 + 0.55 * k01(f, pulleys, 8)))} meter={0.8} meterLit={0.6} />
        <SetDial needle={SET_MARK} lit={0.15} />
      </EngineRoom>
    );
  }
  const g = f - pay;
  const pull = RUNOUT_M - 12 * Math.pow(1 - k01(f, pay, Math.max(10, feet - pay), (t) => t), 2);
  const X = jetX(pull);
  const tape = k01(f, pay + 2, Math.max(8, feet - pay - 4), (t) => t);
  const tapeEnd = WIRE_X + pull * tape;            // deck frame
  const lit = k01(f, cable, 8);
  const see = k01(f, above, 10);
  const slot: [number, number, number] = [WIRE_X - X, DECK.wireY, -DECK.endZ];
  const slotS: [number, number, number] = [WIRE_X - X, DECK.wireY, DECK.endZ];
  const path = cablePath(-1).map((q) => add(q, [-X, 0, 0]));
  const A: Record<string, CamAnchor> = {
    ...DECK_A,
    /** high behind the wire's rest line looking down the lane: the tape and the long V run up the frame to the jet */
    deck: { look: [-26, 0, -2], dir: [-0.75, 1.0, -0.3], d: 26 },
  };
  return (
    <DeckWorld f={f} X={X} deck={{ catchWire: WIRE, hookAt: [WIRE_X + pull, DECK.wireY, 0], wireLit: 0.6 + 0.4 * lit, cableLit: 0.5 + 0.5 * lit, see, seeWire: WIRE, seeSide: -1 }}
      under={<>
        {/* the runout tape, painted on the deck from the wire's rest line to the hook */}
        {tape > 0.01 && (
          <mesh position={[(WIRE_X + tapeEnd) / 2, 0.03, -3]} rotation-x={-Math.PI / 2} material={glow("#ffb340", 0.9)}>
            <planeGeometry args={[Math.max(0.1, tapeEnd - WIRE_X), 1.2]} />
          </mesh>
        )}
        {tape > 0.01 && Array.from({ length: Math.floor((tapeEnd - WIRE_X) / 10) + 1 }, (_, i) => (
          <mesh key={i} position={[WIRE_X + i * 10, 0.035, -3]} rotation-x={-Math.PI / 2} material={glow("#fff2c8", 0.9)}><planeGeometry args={[0.35, 2.2]} /></mesh>
        ))}
        {see > 0.02 && <DeckSheaveSpin wire={WIRE} side={-1} angle={-f * 0.6} lit={0.6} />}
      </>}
      overlay={<><IllTag /><Flash k={pulse(f, pay, 6)} /></>} dof={0.06}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-spread" />
      <Focus at={A.deck!.look} range={60} />
      <Jet f={f} hit={[feet]} hook={1} pitch={-0.03 * (1 - k01(f, feet, 20))} burn={0.2 * (1 - k01(f, feet, 15))} wheelSpin={-pull * 1.1} />
      {lit > 0.02 && <Dots3D points={flowDots([slot, HOOK_W], g, 30, -0.02)} color="#bff3ff" size={0.5} bright={1.5} show={lit} />}
      {lit > 0.02 && <Dots3D points={flowDots([slotS, HOOK_W], g, 30, -0.02, 2)} color="#bff3ff" size={0.5} bright={1.5} show={lit} />}
      {see > 0.02 && <Dots3D points={flowDots(path, g, 20, 0.04)} color="#bff3ff" size={0.3} bright={1.5} show={see} />}
      {fig.runout && <FigLabel3D fig={fig.runout} caption="feet of cable paid out" at={[HOOK_W[0] - 14, 5, 9]} start={pay + 12} count={26} px={110} color={TECH.amber} />}
    </DeckWorld>
  );
};
export default Spread;

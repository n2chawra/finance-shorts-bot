// Hook: "This carrier wire isn't tied down, yet it stops a landing Navy F-A-eighteen."
// Frame 0 (first_ten.frame0, the flash from the payoff): close on the arresting engine's sheave banks below deck,
// spinning fast, the cable streaming round them and up toward the deck. "carrier": cut (a white flash) to the Hornet low on
// the landing deck, its hook already on the wire, the wire bowed back into a long V, its port end sliding out of its
// dark slot under a big "?". "wire": the caught wire lights amber as it stretches. "tied": a NOT TIED tag lands on the
// wire's end as it keeps paying out. "stops": the camera pulls back to the whole jet, the V still growing. "landing":
// the jet's legs squash onto the deck. "Navy": the nose dips as the wire pulls back on the hook.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { arrestPull, camKeys, DECK, DECK_A, DeckWorld, Engine, ENG_A, EngineRoom, engPoint, Flash, flowDots, HOOK_W, IllTag, Jet, jetX, k01, pulse, WIRE, WIRE_X } from "./props";

const LEAD: [number, number, number][] = [engPoint("fixedSheaves"), engPoint("fairlead"), [engPoint("leadOut")[0], 5.6, engPoint("leadOut")[2]]];


/** The jet's state at a story frame g from the hook's frame 0 (the grab carries it on). */
export function arrestState(g: number) {
  const pull = arrestPull(g);
  return { pull, X: jetX(pull), hookAt: [WIRE_X + pull, DECK.wireY, 0] as [number, number, number] };
}

/** The port terminal (where the wire meets the purchase cable) in the world: 15 m of wire from the hook along the leg. */
export function terminalW(X: number, side: 1 | -1 = -1): [number, number, number] {
  const S: [number, number, number] = [WIRE_X - X, DECK.wireY, side * DECK.endZ];
  const dx = S[0] - HOOK_W[0], dz = S[2];
  const len = Math.hypot(dx, dz) || 1;
  const k = Math.min(1, DECK.termZ / len);
  return [HOOK_W[0] + dx * k, DECK.wireY, dz * k];
}

/** A point `k` of the way from the hook to a terminal `t` (world). */
const legPoint = (t: [number, number, number], k: number): [number, number, number] => [HOOK_W[0] + (t[0] - HOOK_W[0]) * k, DECK.wireY, t[2] * k];

/** A framing along the port leg of the V at the jet's deck x `X`: from high behind the port slot looking up the leg to
 * the hook, so the slot (and its "?") sits in the lower part of the frame and the hook and the jet's tail at the top. */
export function legAnchor(X: number, extra = 0, toward = 0.55): CamAnchor {
  const sx = WIRE_X - X, sz = -DECK.endZ;
  const vx = sx - HOOK_W[0], vz = sz, L = Math.hypot(vx, vz) || 1;
  const look: [number, number, number] = [HOOK_W[0] + vx * toward, 0.6, vz * toward];
  return { look, dir: [(vx / L) * 0.8, 0.95, (vz / L) * 0.8], d: 0.9 * L + 14 + extra };
}

/** A high framing from behind the port slot up the leg to the jet's nose: the jet and its hook big in the upper half,
 * the slot (and its "?") in the lower half. `X` the jet's deck x at the time it frames; `lead` shifts the look forward. */
export function spanAnchor(X: number, extra = 0, lead = 0.5): CamAnchor {
  const S: [number, number, number] = [WIRE_X - X, 0, -DECK.endZ];
  const N: [number, number, number] = [8.6, 0, 0];
  const vx = S[0] - N[0], vz = S[2] - N[2], L = Math.hypot(vx, vz) || 1;
  const look: [number, number, number] = [S[0] + (N[0] - S[0]) * lead, 0.5, S[2] + (N[2] - S[2]) * lead];
  return { look, dir: [(vx / L) * 0.42, 0.91, (vz / L) * 0.42], d: 1.05 * L + extra };
}

/** The big "?" over the port slot (world): stays until the deck turns see-through in the dive. */
export const SlotQuestion: React.FC<{ X: number; start: number; k?: number }> = ({ X, start, k = 0 }) => (
  <Label3D at={[WIRE_X - X, 0.3, -DECK.endZ]} offset={[5.0 + 0.6 * k, 1.5, 7.0 + 0.8 * k]} text="?" sub="where does it go?" start={start} px={Math.round(100 + 40 * k)} color={TECH.amber} dot={0.25} />
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const carrier = m.at("carrier", 20);
  const wire = m.at("wire", 33);
  const tied = m.at("tied", 50);
  const stops = m.at("stops", 92);
  const landing = m.at("stops", 108) + 12;
  const navy = m.at("jet", 121);
  const cut = carrier;
  const s = arrestState(f);
  if (f < cut) {
    // the flash (from the payoff): close on the arresting engine's sheave banks below deck, spinning fast, the
    // cable streaming round them
    return (
      <EngineRoom f={f} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, { flash: { look: [4.4, 1.4, 0.4], dir: [0.7, 0.6, 1], d: 13 } }, [{ sec: 0, size: "close", on: "flash" }])} seed="v2721-flash" />
        <Focus at={ENG_A.sheaves!.look} range={4} />
        <Engine f={f} hit={[0]} stroke={0.86 + 0.002 * f} see={1} flow={0.5} valve={0.3} cableLit={1} spin={-f * 0.8} meter={0.8} meterLit={0.7} />
        <Dots3D points={flowDots(LEAD, f, 16, 0.07)} color="#bff3ff" size={0.09} bright={1.5} />
      </EngineRoom>
    );
  }
  const squash = -0.16 * k01(f, landing, 5) * (1 - k01(f, landing + 8, 14));
  const pitch = -0.035 * k01(f, navy, 10) + 0.012 * Math.sin(f / 7) * (1 - k01(f, navy, 10));
  const termW = terminalW(s.X);
  return (
    <DeckWorld f={f} X={s.X} deck={{ catchWire: WIRE, hookAt: s.hookAt, wireLit: 0.25 + 0.75 * k01(f, wire, 8), cableLit: 0.5 * k01(f, tied, 10) }}
      overlay={<><IllTag /><Flash k={pulse(f, cut, 6)} /></>}>
      <Camera3D keys={camKeys(p, { ...DECK_A, leg1: { ...spanAnchor(arrestState(cut + 40).X), d: 2 * spanAnchor(arrestState(cut + 40).X).d }, leg2: spanAnchor(arrestState(stops + 50).X, 6) })} seed="v2721-hook" />
      <Focus at={HOOK_W} range={40} />
      <Jet f={f} hook={1} hookLit={0.4 * pulse(f, wire, 14)} dy={squash} pitch={pitch} burn={0.5} hit={[landing, navy]} wheelSpin={-f * 0.5} />
      <SlotQuestion X={s.X} start={cut + 2} />
      {/* the wire running out toward the hook along both legs from "tied": it is paying out, not tied */}
      {k01(f, tied, 8) > 0.02 && [termW, terminalW(s.X, 1)].map((t, i) => (
        <Dots3D key={i} points={flowDots([t, HOOK_W], f, 22, 0.035, i)} color="#fff2c8" size={0.3} bright={1.6} show={k01(f, tied, 8)} />
      ))}
      <Label3D at={legPoint(termW, 0.3)} offset={[-1.6, 2.0, -0.6]} text="NOT TIED" sub="it pays out" start={tied} px={60} color={TECH.white} dot={0.15} />
    </DeckWorld>
  );
};
export default Hook;

// Dive: "down through pulleys, to a machine below that was set for this exact jet."
// Opens on the grab's last framing over the port slot (match). "pulleys": the deck round the slot turns see-through:
// the purchase cable runs down over the deck-edge sheave and the gallery sheave, both spinning, dots streaming down.
// "machine": cut below deck to the engine room: the cable comes down through the deckhead into a long steel engine
// whose sheave banks turn. "below": the cable's glow runs along the reeving into the engine. "set": the camera goes to
// the setting dial by the control valve: its needle is already locked on a mark. "exact": the mark glows. "jet": a
// HORNET tag with a small model of the jet swings onto the dial.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { DeckSheaveSpin, Hornet } from "../../three/Carrier";
import {
  add, camKeys, cablePath, DECK, DECK_A, DeckWorld, DIAL_FACE, Engine, ENG_A, EngineRoom, engPoint, Flash, flowDots, HOOK_LEN, IllTag, Jet,
  k01, pulse, SET_MARK, SetDial, WIRE, WIRE_X,
} from "./props";
import { arrestState, SlotQuestion } from "./Hook";

const GRAB_LEN = 131;

export const DIAL_A: CamAnchor = { look: [DIAL_FACE[0], DIAL_FACE[1] + 0.15, DIAL_FACE[2]], dir: [0.3, 0.28, 1], d: 8.4 };

const Dive: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pulleys = m.at("pulleys", 16);
  const machine = m.at("machine", 40);
  const below = m.at("below", 48);
  const set = m.at("set", 72);
  const exact = m.at("exact", 97);
  const jet = m.at("jet", 105);
  if (f < machine) {
    const s = arrestState(HOOK_LEN + GRAB_LEN + f);
    const e = arrestState(HOOK_LEN + GRAB_LEN);
    const see = k01(f, pulleys, 10);
    const path = cablePath(-1).map((q) => add(q, [-s.X, 0, 0]));
    const A: Record<string, CamAnchor> = {
      ...DECK_A,
      slot: { look: [WIRE_X - e.X + 5, 0.4, -DECK.endZ + 4], dir: [-0.5, 0.75, -0.75], d: 22 },
      sheave: { look: [WIRE_X - s.X - 0.8, -1.8, -DECK.endZ - 0.3], dir: [-0.3, 0.8, -0.75], d: 18 },
    };
    return (
      <DeckWorld f={f} X={s.X} deck={{ catchWire: WIRE, hookAt: s.hookAt, wireLit: 1, cableLit: 1, see, seeWire: WIRE, seeSide: -1 }}
        under={<DeckSheaveSpin wire={WIRE} side={-1} angle={-f * 0.9} lit={0.4 + 0.5 * see} />} overlay={<IllTag />} dof={0.14}>
        <Camera3D keys={camKeys(p, A)} seed="v2721-dive" />
        <Focus at={A.sheave!.look} range={10} />
        <Jet f={f} hook={1} pitch={-0.03} burn={0.3} />
        {see > 0.05 && <Dots3D points={flowDots(path, f, 30, 0.045)} color="#bff3ff" size={0.2} bright={1.5} show={see} />}
        {see < 0.9 && <SlotQuestion X={s.X} start={-20} k={1 - see} />}
      </DeckWorld>
    );
  }
  // below deck: the engine room
  const lead: [number, number, number][] = [[engPoint("leadOut")[0], 5.6, engPoint("leadOut")[2]], engPoint("fairlead"), engPoint("fixedSheaves")];
  const runK = k01(f, below, 10);
  const A: Record<string, CamAnchor> = { ...ENG_A, dial: DIAL_A };
  const needle = SET_MARK;
  return (
    // bloom off here: with the small Hornet model on the tag in frame, the bloom pass blacked the frame out
    <EngineRoom f={f} bloom={0} overlay={<><IllTag /><Flash k={pulse(f, machine, 6)} /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-dive-room" />
      <Focus at={f < set ? ENG_A.room!.look : DIAL_A.look} range={f < set ? 9 : 2.5} />
      <Engine f={f} stroke={0.05 + 0.08 * k01(f, machine, 60)} cableLit={0.5 + 0.5 * runK} hit={[below]} meterOn={false} />
      <Dots3D points={flowDots(lead, f, 16, 0.05)} color="#bff3ff" size={0.09} bright={1.5} show={0.5 + 0.5 * runK} />
      <SetDial needle={needle} lit={0.4 + 0.6 * pulse(f, exact, 16)} />
      <Label3D at={add(DIAL_FACE, [0.42, 0.1, 0])} offset={[0.9, 0.7, 0.4]} text="SET" sub="before the landing" start={set + 2} px={56} color={TECH.cyan} dot={0.04} />
      {f >= jet - 2 && (
        <group position={add(DIAL_FACE, [-0.75, 0.62 + 0.25 * (1 - k01(f, jet, 10, (t) => 1 - Math.pow(1 - t, 3))), 0.1])} rotation-z={0.08 * Math.sin((f - jet) / 4) * (1 - k01(f, jet + 6, 20))}>
          {/* the tag: a card on a string from the dial's rim, with a small model of the jet on it */}
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.006, 0.006, 0.4, 6]} /><meshStandardMaterial color="#d8d2c4" /></mesh>
          <mesh><boxGeometry args={[0.62, 0.36, 0.02]} /><meshStandardMaterial color="#f1ead6" roughness={0.8} /></mesh>
          <group position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0.35]} scale={0.03}><Hornet f={0} gear={0} crew={false} /></group>
        </group>
      )}
      <Label3D at={add(DIAL_FACE, [-0.75, 0.62, 0.1])} offset={[-0.7, 0.55, 0.3]} text="HORNET" sub="this jet's setting" start={jet + 4} px={54} color={TECH.amber} dot={0.03} align="right" />
    </EngineRoom>
  );
};
export default Dive;

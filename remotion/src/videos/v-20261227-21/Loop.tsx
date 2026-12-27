// Loop: "And the next jet's hook is already coming down."
// Behind the next Hornet on final approach over the sea, the carrier's landing deck and its four wires ahead and below.
// "next": the jet sweeps in low toward the stern. "hook" (close behind the tail): its tailhook swings down. "coming":
// the deck and the wires rush up toward the hook. "down": the hook drops onto the deck just short of the third wire,
// the camera landing on the hook's framing from the first shot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { camKeys, DECK_A, DeckWorld, HOOK_W, IllTag, Jet, k01, WIRE, WIRE_X } from "./props";

const A: Record<string, CamAnchor> = {
  ...DECK_A,
  chase: { look: [2, 0.5, 0], dir: [-1, 0.32, -0.28], d: 30 },
  tail: { look: [-6.5, 1.2, 0], dir: [-0.9, 0.35, -0.55], d: 20 },
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const next = m.at("next", 10);
  const hook = m.at("hook", 27);
  const coming = m.at("coming", 51);
  const end = m.end;
  // the glide: about 3.5 degrees down to the deck, the hook ending just short of the wire
  const xEnd = WIRE_X - HOOK_W[0] - 2.5;
  const speed = 2.1 * (1 - 0.15 * k01(f, coming, 20));
  const X = xEnd - Math.max(0, end - f) * speed;
  const Y = Math.max(0.05, (xEnd - X) * 0.061);
  const hookK = 0.25 + 0.75 * k01(f, hook, 12);
  return (
    <DeckWorld f={f} X={X} Y={Y} deck={{ catchWire: WIRE, hit: [coming] }} overlay={<IllTag />} dof={0.08}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-loop" />
      <Focus at={f < hook ? A.chase!.look : HOOK_W} range={14} />
      <Jet f={f} hook={hookK} hookSwing={4 * Math.sin(f / 4) * (1 - k01(f, coming, 14))} pitch={0.06} burn={0.6} hit={[next, hook]} />
    </DeckWorld>
  );
};
export default Loop;

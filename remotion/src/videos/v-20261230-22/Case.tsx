// Case: "That grip can't let go, or the case would spin along, so the loop has to slip past it."
// The bobbin case alone on a dark stage, lit on the hook's axis, the hook as a faint glass shell round it, the finger
// dim at its top. "grip": the finger glows amber, holding. "let": it lifts straight up out of its notch (IF IT LET GO).
// "spin": with nothing holding it, the case whirls round with the hook and its white thread winds round it in a
// tangle. "slip": a flash, the finger is back in the notch, the case stops dead and the red loop comes round to the
// finger. "past": close on the red loop pressed against the finger.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { hookAngleFor } from "../../three/Sewing";
import { camKeys, Flash, HOOK, HookAlone, k01, keys, pulse, S, SpotStage } from "./props";

/** The case alone, its centre here (world). */
export const C: V3 = [0, 1, 0];
const pol = (x: number, r: number, phi: number): V3 => [C[0] + x * S, C[1] + r * S * Math.cos(phi), C[2] + r * S * Math.sin(phi)];
export const C_FINGER = pol(-0.005, HOOK.fingerTipR, HOOK.fingerPhi);
export const CASE_A: Record<string, CamAnchor> = {
  case: { look: [C[0] - 0.04, C[1] + 0.01, C[2]], dir: [-0.92, 0.22, 0.34], d: 1.05 },
  orbit: { look: [C[0] - 0.04, C[1] + 0.01, C[2]], dir: [-0.6, 0.3, 0.8], d: 1.05 },
  shadow: { look: C_FINGER, dir: [-0.9, 0.2, 0.38], d: 0.9 },
};

const TAU = Math.PI * 2;

const Case: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const grip = m.at("grip", 16);
  const letw = m.at("let", 32);
  const spin = m.at("spin", 78);
  const slip = m.at("slip", 132);
  const what = f >= letw && f < slip;
  // the what-if: the finger lifts, the case whirls one and a half turns with the hook, then it all snaps back
  const lift = what ? 0.012 * k01(f, letw, 12) : 0;
  const so = m.at("so", 93);
  // half a turn on "spin", then faster from "so" as the white thread winds into a tangle
  const whirl = what ? 0.6 * Math.PI * k01(f, spin, Math.max(6, so - spin)) + 3.4 * Math.PI * k01(f, so, Math.max(8, slip - so - 4), (t) => t) : 0;
  // the red loop: carried round before the what-if, back at the finger after it
  const l = f < letw ? keys(f, [[0, 0.36], [letw, 0.42]]) : keys(f, [[slip, 0.8], [slip + 14, 0.835]]);
  const angle = what ? hookAngleFor(0.42) + whirl : hookAngleFor(l);
  const flash = pulse(f, slip, 5) + 0.6 * pulse(f, spin, 4);
  const amber = 0.25 + 0.75 * pulse(f, grip, 12) + (what ? 0.5 : 0);
  return (
    <SpotStage f={f} at={C} overlay={<Flash k={flash} />}>
      <Camera3D keys={camKeys(p, CASE_A)} seed="v3022-case" drift={0.003} />
      <Focus at={f < spin || f >= slip + 6 ? C_FINGER : C} range={0.35} />
      <HookAlone at={C} angle={angle} loop={what ? undefined : l} spinCase={whirl} finger={0.15} stop={amber} fingerLift={lift} bobbinGlow={0.35} f={f} hit={[grip, slip]} />
      <Label3D at={[C_FINGER[0], C_FINGER[1] + 0.12, C_FINGER[2]]} offset={[-0.05, 0.12, 0.05]} text="IF IT LET GO" start={letw + 4} end={slip} px={54} color={TECH.amber} dot={0.005} />
    </SpotStage>
  );
};
export default Case;

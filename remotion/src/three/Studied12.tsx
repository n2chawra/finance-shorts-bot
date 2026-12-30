// Study-rule piece for the 3D kit (2026-12-30), How Tech Works: from the owner's study of 26 Dec ("How You
// Accidentally Invented the Mechanical Typewriter"). Technique only, on our own models. A pure function of the frame
// (`f`, default the Sequence's; timing in studied12Geo.ts); it types no figures: the tags come in as props from params.
import React, { useLayoutEffect, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { add3, TECH, type V3 } from "./core";
import { Label3D } from "./Label3D";
import { tintTree } from "./Studied8";
import { failFixState } from "./studied12Geo";

export { failFixState };

/** Failure first, then the fix (rule problem-first-mechanism-intro): when the line explains why an engineering
 * invention was needed, show the machine failing without it before the part that fixes it appears. `broken` is the
 * machine in its failure, moving (letters typed on one spot, arms jamming together, ink drying on the nib: the
 * video's own model, animated by its own code); from the word that names the problem (`failAt`) it pulses red and
 * jitters, with a red tag (`failLabel`, e.g. "JAMMED"). The fix (`fix`, the corrective part) spawns on the word that
 * names it (`fixAt`), held back until the failure has played at least `hold` frames (2.5 s by default), growing in
 * at `fixTo` with a green flash and its tag (`fixLabel`). `working`, if given, replaces `broken` once the part is in
 * (the same machine now running right). Put a jam or buzz sfx on `failAt` and a click on the fix's word. */
export const FailThenFix: React.FC<{
  broken: React.ReactNode;
  fix: React.ReactNode;
  working?: React.ReactNode;
  failAt: number;
  fixAt: number;
  hold?: number;
  fixTo?: V3;
  failLabel?: string;
  fixLabel?: string;
  labelAt?: V3;
  px?: number;
  f?: number;
}> = ({ broken, fix, working, failAt, fixAt, hold = 75, fixTo = [0, 0, 0], failLabel, fixLabel, labelAt, px = 50, f }) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const s = failFixState(frame, failAt, fixAt, hold);
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => tintTree(ref.current, "#ff2a2a", 0.3 * s.red, s.red > 0 ? "#ff2020" : s.ok > 0 ? TECH.lime : undefined, s.red > 0 ? 0.9 * s.red : 0.7 * s.ok));
  const tag = labelAt ?? add3(fixTo, [0, 1.1, 0]);
  return (
    <group>
      <group ref={ref} position={[s.jitter, 0, 0]} key={s.seen && working ? "working" : "broken"}>
        {s.seen && working ? working : broken}
        {s.part > 0 && <group position={fixTo} scale={Math.max(0.001, s.part)}>{fix}</group>}
      </group>
      {failLabel && s.failing && !s.seen && <Label3D at={tag} offset={[0.5, 0.5, 0]} text={failLabel} start={failAt + 2} color="#ff4d4d" px={px} dot={0.04} />}
      {fixLabel && s.part >= 1 && <Label3D at={tag} offset={[0.5, 0.5, 0]} text={fixLabel} start={s.fixFrame + 12} color={TECH.lime} px={px} dot={0.04} />}
    </group>
  );
};

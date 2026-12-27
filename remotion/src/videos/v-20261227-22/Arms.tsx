// Arms: "Why bother? Old typewriters swung an arm for every letter, and two fast keys jammed."
// An old black typebar typewriter on the next desk, its basket open (studied rule problem-first-mechanism-intro: the
// failure shown working for a few seconds before the fix comes back). "Why": it sits under the lamp; "Old": its half
// circle of typebars is traced in light; "swung": one bar swings up and strikes, the carriage stepping; "arm": another
// from the far side; "letter": bar after bar, a letter each; "fast": two neighbours swing up at once; "keys": they meet
// short of the paper and lock, drawn bold and shot close, sparks at the lock; "jammed": the lock flashes red and JAMMED drops on them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH, type CamAnchor, type WordCam } from "../../three/index";
import { FaultHighlight } from "../../three/daylight/study";
import { TYPEBAR, TypebarMachine, TypebarPair, typebarPoint } from "../../three/Selectric";
import { camKeys, DeskStage, k01, pulse } from "./props";

/** The camera (mirrored in script.json params.camera): the push toward the strike point starts on "letter", so it
 * glides in while the bars keep striking and lands as the two fast keys meet. */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "basket" }, { at: "letter", size: "medium", on: "strike" }, { at: "fast", size: "close", on: "jam" }];

const Arms: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const old = m.at("old", 39);
  const swung = m.at("swung", 61);
  const arm = m.at("arm", 73);
  const letter = m.at("letter", 93);
  const fast = m.at("fast", 115);
  const keys = m.at("keys", 126);
  const jammed = m.at("jammed", 136);
  const strikes: [number, number][] = [[8, swung], [31, arm], [14, letter - 8], [25, letter], [5, letter + 8], [33, letter + 15]];
  const swing = (i: number) => strikes.reduce((s, [b, t]) => (b === i ? Math.max(s, k01(f, t - 4, 4) * (1 - k01(f, t + 1, 7))) : s), 0);
  const done = strikes.filter(([, t]) => f >= t).length;
  const jam = k01(f, fast - 2, 9);
  const A: Record<string, CamAnchor> = {
    basket: { look: [0, 0.95, 0.25], dir: [0.3, 0.85, 1], d: 5.6 },
    strike: { look: typebarPoint("jam"), dir: [0.3, 0.6, 1], d: 4.4 },
    /** the two jammed bars big: the pair, where they cross, and the paper just beyond */
    jam: { look: [typebarPoint("jam")[0], typebarPoint("jam")[1] - 0.12, typebarPoint("jam")[2] + 0.12], dir: [0.55, 0.45, 1], d: 4.6 },
  };
  const c = TYPEBAR.centre, r = TYPEBAR.pivotR * TYPEBAR.S;
  const arcK = k01(f, old - 4, 14);
  return (
    <DeskStage f={f} lamp={0.9}>
      <Camera3D keys={camKeys(p, A, CAMS, 38, 60)} seed="v2722-arms" />
      <Focus at={f < fast ? A.basket!.look : A.strike!.look} range={f < fast ? 2.5 : 2} />
      <TypebarMachine f={f} swing={swing} jam={jam} printed={30 + done} lines={2} pressed={-1} flash={f >= jammed ? 0.6 + 0.4 * Math.sin(f * 0.8) : pulse(f, keys, 6)} hit={[swung, arm, keys]} />
      {arcK > 0.02 && (
        <group position={[c[0] * TYPEBAR.S, c[1] * TYPEBAR.S + 0.04, c[2] * TYPEBAR.S]} rotation-x={-Math.PI / 2} rotation-z={Math.PI * 0.08}>
          <mesh material={glow(TECH.cyan, Math.round((0.3 + 0.6 * arcK) * 10) / 10)} userData={{ noClip: true }}><torusGeometry args={[r, 0.012, 8, 80, Math.PI * 0.84 * arcK]} /></mesh>
        </group>
      )}
      {f >= fast - 3 && <TypebarPair jam={jam} thick={3} lit={k01(f, keys, 6)} f={f} hit={[keys, jammed]} />}
      <FaultHighlight kind="friction" at={typebarPoint("jam")} dir={[0, 0.6, 1]} start={keys} f={f} seed="v2722-jam" />
      <Label3D at={[0, c[1] * TYPEBAR.S, c[2] * TYPEBAR.S + 0.7]} offset={[-0.8, 0.6, 0.2]} text="TYPEBARS" sub="an arm per letter" start={old + 2} end={fast} px={52} color={TECH.cyan} dot={0.015} />
      <Label3D at={typebarPoint("jam")} offset={[-0.15, 0.3, 0.15]} text="JAMMED" start={jammed} px={66} color="#ff5a3c" dot={0.015} />
    </DeskStage>
  );
};
export default Arms;

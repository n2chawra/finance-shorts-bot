// Discs: "Each disc is {fact1} feet across, spinning opposite ways, and the strangest part is what keeps them in time."
// High over the hovering Chinook, both whole discs in frame. "disc": a yellow tape pulls out across the front disc from tip
// to tip; "feet": the diameter counts up on it; "spinning": both rotors blur into lit discs; "opposite": a big arrow runs
// round each rim, cyan one way over the front disc and red the other way over the rear; "strangest" (close over the
// overlap): the arrows fade and a big "?" rises over the spine between the hubs; "keeps"/"time": a faint line traces the
// hidden drive along the spine under the "?".
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, CHK, FigLabel3D, Focus, glow, Label3D, mat, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, Valley3D } from "./props";

type Params = { fig?: { dia?: string } };

/** An arrow running round a rim: an arc that draws on and keeps turning, with a head at its leading end. */
const RimArrow: React.FC<{ c: [number, number, number]; r: number; k: number; dir: 1 | -1; color: string; f: number; o: number }> = ({ c, r, k, dir, color, f, o }) => {
  if (k < 0.02 || o < 0.02) return null;
  const len = Math.PI * 1.2 * k, spin = dir * f * 0.035;
  // ring theta = blade angle about +y; a positive dir turns the same way as the front rotor (increasing angle)
  const head = dir > 0 ? spin + len : spin;
  return (
    <group position={c}>
      <group rotation-x={-Math.PI / 2}>
        <mesh rotation-z={spin} material={glow(color, 0.9 * o)}><torusGeometry args={[r, 0.09, 8, 64, len]} /></mesh>
      </group>
      <group rotation-y={head}>
        <mesh position={[r, 0, 0]} rotation-x={dir > 0 ? -Math.PI / 2 : Math.PI / 2} material={glow(color, 0.95 * o)}><coneGeometry args={[0.28, 0.6, 16]} /></mesh>
      </group>
    </group>
  );
};

const Discs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const disc = m.at("disc", 18);
  const feet = m.at("feet", 40);
  const spinning = m.at("spinning", 70);
  const opposite = m.at("opposite", 82);
  const strange = m.at("strangest", 120);
  const keeps = m.at("keeps", 157);
  const tape = k01(f, disc, 18);
  const spin = k01(f, spinning, 12);
  const arrows = 1 - k01(f, strange + 6, 12);
  const v = (t: number) => 0.05 + 0.06 * k01(t, spinning, 12);
  let psi = 0;
  for (let t = 0; t < f; t++) psi += v(t);
  const fh = at(CHK.front), rh = at(CHK.rear);
  const tapeOff = 1 - k01(f, spinning + 4, 10);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<><IllTag top={300} /><SourceLine p={p} /></>}
        heli={{ psi, blur: 0.6 * spin, frontLit: 0.3 + 0.6 * spin, rearLit: 0.3 + 0.6 * spin, overlap: 0.5 * k01(f, strange, 10), trail: 1 - spin, markFront: 0, markRear: 1 }} hit={[feet, spinning, opposite, strange]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 36)} seed="v2221-discs" />
        <Focus at={f < strange ? A.discSide!.look : A.near!.look} range={10} />
        {tape > 0.02 && tapeOff > 0.02 && (
          // a measuring tape pulled out across the front disc, square to the body, from one blade tip to the other
          <group position={[fh[0], fh[1] + 0.25, fh[2]]} rotation-y={0} scale={[1, tapeOff, 1]}>
            <mesh position={[-CHK.R + CHK.R * tape, 0, 0]} material={mat("glossy", "#ffcc1a", { emissive: "#ffb000", emissiveIntensity: 0.5 })}><boxGeometry args={[2 * CHK.R * tape, 0.04, 0.24]} /></mesh>
            {Array.from({ length: 12 }, (_, j) => -CHK.R + (j + 0.5) * (2 * CHK.R / 12)).filter((x) => x < -CHK.R + 2 * CHK.R * tape).map((x, j) => <mesh key={j} position={[x, 0.025, 0.05]} material={mat("blackPlastic", "#111")}><boxGeometry args={[0.03, 0.012, 0.12]} /></mesh>)}
            <mesh position={[-CHK.R + 2 * CHK.R * tape, 0.03, 0]} material={mat("brushed", "#c8ced6")}><boxGeometry args={[0.14, 0.16, 0.3]} /></mesh>
          </group>
        )}
        {fig.dia && <FigLabel3D fig={fig.dia} caption="feet across" at={at([CHK.front[0], CHK.front[1] + 1.1, 0.4])} start={feet} count={14} end={strange} px={100} color={TECH.amber} />}
        <RimArrow c={[fh[0], fh[1] + 0.35, 0]} r={CHK.R + 0.35} k={k01(f, opposite, 14)} dir={1} color={TECH.cyan} f={f} o={arrows} />
        <RimArrow c={[rh[0], rh[1] + 0.35, 0]} r={CHK.R + 0.35} k={k01(f, opposite + 6, 14)} dir={-1} color="#ff7a5a" f={f} o={arrows} />
        {k01(f, keeps, 8) > 0.02 && <mesh position={at([0, CHK.shaftY + 0.5, 0])} rotation-z={Math.PI / 2} material={glow("#ffe08a", 0.6 * k01(f, keeps, 8))}><cylinderGeometry args={[0.05, 0.05, (CHK.front[0] - CHK.rear[0]) * k01(f, keeps, 14), 8]} /></mesh>}
        <Label3D at={at([-1.6, CHK.shaftY + 1.2, 0])} offset={[-0.6, 0.3, -0.9]} text="?" start={0} px={Math.round(130 + 40 * k01(f, strange, 8) + 20 * Math.max(0, Math.sin((f - strange) / 9)) * k01(f, keeps, 8))} color={TECH.amber} />
      </Valley3D>
    </Freeze>
  );
};
export default Discs;

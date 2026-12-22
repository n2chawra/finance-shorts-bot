// Discs: "Each disc is {fact1} feet across, spinning opposite ways, and the strangest part is what keeps them in time."
// Beside the hovering Chinook. "disc": a tape unrolls across the front disc; "feet" (wide): the diameter lands on it;
// "opposite": turn arrows draw on above both hubs, cyan one way and red the other; "strangest": a big "?" lights over the
// spine between the hubs; "time" (medium on the overlap): the blades still crossing in turn.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, CHK, FigLabel3D, Focus, glow, Label3D, mat, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

type Params = { fig?: { dia?: string } };

const Arc: React.FC<{ c: [number, number, number]; k: number; dir: 1 | -1; color: string; f: number }> = ({ c, k, dir, color, f }) => k < 0.02 ? null : (
  <group position={c} rotation-x={-Math.PI / 2} rotation-z={dir * f * 0.05}>
    <mesh scale={[dir, 1, 1]} material={glow(color, 0.95)}><torusGeometry args={[1.3, 0.06, 8, 40, Math.PI * 1.4 * k]} /></mesh>
  </group>
);

const Discs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const rotor = m.at("disc", 4);
  const feet = m.at("feet", 30);
  const opposite = m.at("opposite", 50);
  const front = m.at("opposite", 50) + 4;
  const rear = front + 10;
  const strange = m.at("strangest", 70);
  const time = m.at("time", 90);
  const spinning = m.at("spinning", 40);
  const keeps = m.at("keeps", 80);
  const tape = k01(f, rotor, 16);
  const fh = at(CHK.front), rh = at(CHK.rear);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<><IllTag /><SourceLine p={p} /></>}
        heli={{ psi: f * 0.08 + 0.05 * Math.max(0, f - spinning) * k01(f, spinning, 10), blur: 0.2 + 0.4 * k01(f, spinning, 10), frontLit: 0.3 + 0.7 * pulse(f, front + 6, 16), rearLit: 0.3 + 0.7 * pulse(f, rear + 6, 16) }} hit={[feet, opposite, time]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v2221-discs" />
        <Focus at={fh} range={10} />
        {tape > 0.02 && (
          // a measuring tape pulled out across the front disc, square to the camera, from one tip to the other
          <group position={[fh[0], fh[1] + 0.3, fh[2]]} rotation-y={0.47}>
            <mesh position={[-CHK.R + CHK.R * tape, 0, 0]} material={mat("glossy", "#ffcc1a", { emissive: "#ffb000", emissiveIntensity: 0.5 })}><boxGeometry args={[2 * CHK.R * tape, 0.03, 0.16]} /></mesh>
            {Array.from({ length: 12 }, (_, j) => -CHK.R + (j + 0.5) * (2 * CHK.R / 12)).filter((x) => x < -CHK.R + 2 * CHK.R * tape).map((x, j) => <mesh key={j} position={[x, 0.02, 0.04]} material={mat("blackPlastic", "#111")}><boxGeometry args={[0.025, 0.012, 0.08]} /></mesh>)}
            <mesh position={[-CHK.R + 2 * CHK.R * tape, 0.02, 0]} material={mat("brushed", "#c8ced6")}><boxGeometry args={[0.1, 0.12, 0.22]} /></mesh>
          </group>
        )}
        {fig.dia && <FigLabel3D fig={fig.dia} caption="feet across" at={[fh[0] + 0.3, fh[1] + 1.4, 1.8]} start={feet} count={14} px={100} color={TECH.amber} />}
        {k01(f, keeps, 8) > 0.02 && <mesh position={at([0, CHK.shaftY + 1.0, 0])} rotation-z={Math.PI / 2} material={glow("#ffe08a", 0.7 * k01(f, keeps, 8))}><cylinderGeometry args={[0.04, 0.04, (CHK.front[0] - CHK.rear[0]) * k01(f, keeps, 12), 8]} /></mesh>}
        <Arc c={[fh[0], fh[1] + 0.6, 0]} k={k01(f, opposite, 12)} dir={1} color={TECH.cyan} f={f} />
        <Label3D at={at([-1.2, CHK.shaftY + 1.6, 0])} offset={[-0.8, 0.9, 0.6]} text="?" start={strange} px={140} color={TECH.amber} />
        <Arc c={[rh[0], rh[1] + 0.6, 0]} k={k01(f, opposite + 6, 12)} dir={-1} color="#ff7a5a" f={f} />
      </Valley3D>
    </Freeze>
  );
};
export default Discs;

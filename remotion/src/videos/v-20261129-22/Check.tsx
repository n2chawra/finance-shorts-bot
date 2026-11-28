// Check: "Then it checks that model against the one it saved when you set it up."
// A dark vault inside the chip, the saved face model glowing on a plinth (medium); "checks": the new model glides
// in from the left; "model": its 'now' label; "against" (close): the saved one lights, labelled; "saved": the two
// slide together and overlap; "set" (medium): matching points flash green and the padlock springs open.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, FaceMesh, faceDots, HEAD, k01, OK, Padlock, q } from "./Parts";

const Check: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const checks = m.at("checks", 4);
  const model = m.at("model", 14);
  const against = m.at("against", 24);
  const saved = m.at("saved", 40);
  const set = m.at("set", 56);
  const end = Math.max(m.end, set + 24);
  const pts = useMemo(() => faceDots(0.16, "match").slice(0, 40), []);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.4, 1.9, 0], dir: [0.1, 0.18, 0.98], from: 5.6, to: 5.1, dur: Math.max(10, against), fov: 40 },
    { at: against, move: "push", look: [0.2, 2.0, 0], dir: [0.18, 0.15, 0.97], to: 3.8, dur: Math.max(10, set - against) },
    { at: set, move: "pullback", look: [0.1, 1.85, 0], dir: [0.12, 0.2, 0.97], to: 4.6, dur: Math.max(10, end - set) },
  ]);
  const slide = k01(f, checks, Math.max(10, saved - checks + 10));
  const newX = -2.0 + 2.0 * slide;
  const match = k01(f, set, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#04060a", near: 6, far: 20 }}>
        <Camera3D keys={keys} seed="v2922-check" />
        {/* the vault: a dark back wall with lit seams, the plinth */}
        <Block size={[7, 5, 0.2]} preset="glossy" color="#101722" position={[0, 2.5, -1.6]} />
        {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => (
          <mesh key={x} position={[x, 2.5, -1.48]} material={glow(TECH.cyan, 0.18)}><boxGeometry args={[0.02, 5, 0.01]} /></mesh>
        ))}
        <Block size={[1.2, 0.9, 1.2]} preset="brushed" color="#5b6270" position={[0.2, 0.45, 0]} />
        <FaceMesh position={[0.2, 2.0, 0.1]} scale={0.85} color={TECH.violet} fill={0.4 + 0.6 * k01(f, against, 8)} />
        <FaceMesh position={[newX + 0.2, 2.0, 0.1]} scale={0.85} color={TECH.cyan} k={k01(f, checks, 6)} />
        {match > 0.01 && pts.map((d, i) => (
          <mesh key={i} position={[0.2 + d.p[0] * 0.85, 2.0 + (d.p[1] - HEAD[1]) * 0.85, 0.1 + (d.p[2] - HEAD[2]) * 0.85 - 0.02]} material={glow(OK, q(match * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.4 + i)))))}>
            <sphereGeometry args={[0.03, 8, 6]} />
          </mesh>
        ))}
        <Padlock position={[0.7, 2.75, 0.5]} scale={0.5} open={k01(f, set + 6, 10)} color={match > 0.5 ? OK : TECH.white} />
        <Label3D at={[newX + 0.2, 2.9, 0]} offset={[-0.2, 0.3, 0.2]} text="now" start={model} end={saved + 4} px={56} color={TECH.cyan} align="center" />
        <Label3D at={[0.2, 2.9, 0.1]} offset={[0.7, 0.4, 0.3]} text="saved at setup" start={against + 2} px={54} color={TECH.violet} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Check;

// Open: "Open one up, and inside, a long strip is rolled up tight. That's where the charge is stored."
// The single cell on a turntable in the studio (medium). "Open": the cap lifts, the front of the can slides away;
// "inside": the rolled layers show; "strip" (close): its label; "rolled": the roll turns; "tight": the camera pushes
// in; "charge": cyan dots sparkle in the layers; "stored" (medium): they settle and glow.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Cell, CELL, direct, Dots3D, Label3D, mat, rnd, Stage3D, TECH } from "../../three/index";
import type { V3 } from "../../three/index";
import { FOG, k01, STUDIO, Lab } from "./props";

const Open: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const open = m.at("open", 2);
  const strip = m.at("strip", 30);
  const rolled = m.at("rolled", 40);
  const charge = m.at("charge", 70);
  const stored = m.at("stored", 90);
  const end = Math.max(m.end, stored + 24);
  const cut = k01(f, open + 4, 18);
  const spin = 0.6 + 0.006 * f + 0.4 * k01(f, rolled, 30);
  const dots: V3[] = Array.from({ length: 140 }, (_, i) => {
    const a = rnd("od", i) * Math.PI * 0.95 - Math.PI * 0.47 + 0.15 * Math.sin(f / 9 + i);
    const r = CELL.r * (0.15 + 0.75 * rnd("od", i + 300));
    const y = 0.15 + rnd("od", i + 600) * CELL.h * 0.85;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.0, 0], dir: [0.3, 0.35, 0.89], from: 5.0, to: 4.6, dur: Math.max(10, strip), fov: 40 },
    { at: strip, move: "push", look: [0, 0.95, 0.2], dir: [0.2, 0.3, 0.93], to: 3.2, dur: Math.max(12, stored - strip) },
    { at: stored, move: "pullback", look: [0, 1.0, 0], dir: [0.3, 0.35, 0.89], to: 4.2, dur: Math.max(12, end - stored) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v120324-open" />
        <Lab f={f} seed="open" />
        {/* the turntable */}
        <mesh position={[0, 0.04, 0]} material={mat("brushed", "#2d323c")}><cylinderGeometry args={[1.1, 1.2, 0.08, 48]} /></mesh>
        <group position={[0, 0.08, 0]} rotation-y={-0.4 + 0.25 * Math.sin(spin)}>
          <Cell open={cut} lift={0.5 * k01(f, open, 12)} />
          {f >= charge && <Dots3D points={dots} color={TECH.cyan} size={0.05} show={k01(f, charge, 14)} bright={f >= stored ? 1.4 : 1} />}
        </group>
        <Label3D at={[0.25, 1.2, 0.3]} offset={[0.5, 0.7, 0.3]} text="rolled strip" start={strip} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[-0.2, 0.9, 0.3]} offset={[-0.5, -0.5, 0.3]} text="charge stored here" start={stored} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Open;

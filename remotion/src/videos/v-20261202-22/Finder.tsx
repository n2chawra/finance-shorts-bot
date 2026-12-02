// Finder: "It hunts for these three squares. Across each runs dark, light, three dark, light, dark, from any angle."
// Close on a QR code standing on a dark stage. "hunts": scan lines sweep; "three": the corner squares glow; "squares":
// the camera pushes into the top-left one; "across" (extreme): a red line cuts its middle; "dark"/"light": the runs
// under the line light in turn; "angle" (close): the code turns and the line crosses at a slant, the runs lighting
// again.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, QRCode3D, qrFinderAt, Stage3D, TECH } from "../../three/index";
import { COOL, k01 } from "./props";

const SIZE = 3;

const Finder: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hunts = m.at("hunts", 4);
  const three = m.at("three", 14);
  const squares = m.at("squares", 24);
  const across = m.at("across", 34);
  const dark = m.at("dark", 44);
  const light = m.at("light", 52);
  const angle = m.at("angle", 100);
  const end = Math.max(m.end, angle + 16);
  const turn = 0.55 * k01(f, angle, 14);
  const F = qrFinderAt(0, 25, SIZE);
  const q = SIZE / 33;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.6, 0], dir: [0.25, 0.1, 1], from: 6.2, to: 5.6, dur: Math.max(10, squares), fov: 40 },
    { at: squares, move: "push", look: [F[0], 1.6 + F[1], 0], dir: [0.2, 0.1, 1], to: 3.2, dur: Math.max(10, across - squares) },
    { at: across, move: "push", look: [F[0], 1.6 + F[1], 0], dir: [0.15, 0.05, 1], to: 2.0, dur: Math.max(10, angle - across) },
    { at: angle, move: "pullback", look: [F[0] * 0.6, 1.6 + F[1] * 0.6, 0], dir: [0.3, 0.12, 1], to: 3.4, dur: Math.max(10, end - angle) },
  ]);
  const sweep = f >= hunts && f < squares ? ((f - hunts) % 20) / 20 : -1;
  // the runs under the line: 1, 1, 3, 1, 1 modules, lighting in turn from "dark"
  const runs = [1, 1, 3, 1, 1];
  let x0 = F[0] - 3.5 * q;
  const runEls = runs.map((w, i) => {
    const at = i % 2 ? Math.max(light, dark + i * 4) + (i - 1) * 2 : dark + i * 4;
    const k = k01(f, at, 4);
    const el = k > 0 ? (
      <mesh key={i} position={[x0 + (w * q) / 2, F[1] - 0.6 * q, q * 1.3]} material={glow(i % 2 ? TECH.white : TECH.amber, k)}>
        <boxGeometry args={[w * q * 0.92, q * 0.22, q * 0.06]} />
      </mesh>
    ) : null;
    x0 += w * q;
    return el;
  });
  const cut = k01(f, across, 6);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={COOL} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={4} fog={{ color: "#03050b", near: 8, far: 22 }}>
        <Camera3D keys={keys} seed="v120222-finder" />
        {/* the code turns about the finder's own centre, so the level line still crosses its middle */}
        <group position={[F[0], 1.6 + F[1], 0]} rotation-z={turn}>
          <group position={[-F[0], -F[1], 0]}>
            <QRCode3D size={SIZE} finders={k01(f, three, 8)} scan={sweep} ratio={k01(f, dark, 8)} seed="finder" />
            {runEls}
          </group>
        </group>
        {/* the red line across the finder: stays level while the code turns */}
        {cut > 0 && (
          <mesh position={[F[0], 1.6 + F[1], q * 2]} material={glow("#ff3b3b", 0.9)}>
            <boxGeometry args={[SIZE * 0.42 * cut, q * 0.12, q * 0.05]} />
          </mesh>
        )}
        <Label3D at={[F[0], 1.6 + F[1] + 3.5 * q, q]} offset={[0.5, 0.6, 0.2]} text="finder square" start={three + 4} end={across} px={60} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Finder;

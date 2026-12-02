// Payoff: "Denso Wave released it in {fact1}, and it read more than {fact3} times faster than other codes." A scanner
// test bench: an older, unnamed matrix code and a QR code side by side under two scanners, a timer screen above each
// (medium). "Denso": a release stamp drops on the QR plate; "released": the year writes on it; "read" (wide): both
// scanners fire; "faster" (close): the QR screen flashes done while the other is still reading, and the times-faster
// figure lands; "codes": the other screen finally flashes done.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, FigLabel3D, glow, Label3D, mat, QRCode3D, rnd, Stage3D, TECH } from "../../three/index";
import { COOL, Tick, k01 } from "./props";

type Params = { fig?: { year?: string; faster?: string } };
const L: [number, number, number] = [-1.3, 1.3, 0];
const R: [number, number, number] = [1.3, 1.3, 0];

/** An older matrix code: a dense seeded checkerboard with a solid L border (unnamed, an illustration). */
const OldCode: React.FC<{ position: [number, number, number]; lit: number }> = ({ position, lit }) => {
  const n = 16, s = 1.4, q = s / n;
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.01]} material={mat("white", "#f3f1ea", { roughness: 0.8 })}><boxGeometry args={[s * 1.2, s * 1.2, 0.02]} /></mesh>
      {Array.from({ length: n * n }, (_, k) => {
        const i = k % n, j = Math.floor(k / n);
        const on = i === 0 || j === n - 1 || (j === 0 && i % 2 === 0) || (i === n - 1 && j % 2 === 0) || rnd("old", k) < 0.45;
        return on ? (
          <mesh key={k} position={[(i - (n - 1) / 2) * q, ((n - 1) / 2 - j) * q, q / 2]} material={lit > 0.02 ? glow("#ff6b3b", 0.5 * lit) : mat("blackPlastic", "#101318")}>
            <boxGeometry args={[q * 0.96, q * 0.96, q]} />
          </mesh>
        ) : null;
      })}
    </group>
  );
};

/** A scanner head over a code with a timer screen: `progress` 0..1 fills its bar, `done` flashes it green. */
const Station: React.FC<{ at: [number, number, number]; progress: number; done: number; firing: boolean }> = ({ at, progress, done, firing }) => (
  <group position={at}>
    <Block size={[1.2, 0.3, 0.6]} preset="blackPlastic" position={[0, 2.45, 0.5]} />
    {firing && <mesh position={[0, 1.85, 0.5]} material={glow("#ff3b3b", 0.18)}><coneGeometry args={[0.8, 1.0, 24, 1, true]} /></mesh>}
    <group position={[0, 3.35, -0.2]}>
      <mesh material={mat("blackPlastic", "#0b0e16")}><boxGeometry args={[1.6, 0.7, 0.08]} /></mesh>
      <mesh position={[-0.7 + 0.7 * progress, 0, 0.05]} material={glow(done > 0.5 ? "#3dff8a" : TECH.cyan, 0.9)}>
        <boxGeometry args={[Math.max(0.01, 1.4 * progress), 0.22, 0.02]} />
      </mesh>
    </group>
  </group>
);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const denso = m.at("denso", 2);
  const released = m.at("released", 14);
  const read = m.at("read", 50);
  const faster = m.at("faster", 84);
  const codes = m.at("codes", 104);
  const end = Math.max(m.end, codes + 16);
  const qrP = k01(f, read, Math.max(6, (faster - read) * 0.5));
  const oldP = k01(f, read, Math.max(12, codes - read), (t) => t);
  const keys = direct({}, [
    { at: 0, move: "push", look: [R[0], R[1], 0], dir: [0.2, 0.2, 1], from: 4.4, to: 4.0, dur: Math.max(10, read), fov: 40 },
    { at: read, move: "pullback", look: [0, 2.4, 0], dir: [0.1, 0.25, 1], to: 8.6, dur: Math.max(10, faster - read) },
    { at: faster, move: "push", look: [R[0], 2.9, 0], dir: [0.15, 0.2, 1], to: 5.4, dur: Math.max(10, end - faster) },
  ]);
  const stamp = 1 - k01(f, denso, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={COOL} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#03050b", near: 10, far: 26 }}>
        <Camera3D keys={keys} seed="v120222-payoff" />
        <Block size={[6, 0.3, 2.4]} preset="brushed" color="#3d434d" position={[0, 0.45, 0]} />
        <OldCode position={L} lit={f >= read && oldP < 1 ? 1 : 0} />
        <QRCode3D size={1.7} position={R} finders={f >= read ? 1 : 0.2} seed="payoff" />
        <Station at={[L[0], 0, 0]} progress={oldP} done={f >= codes ? 1 : 0} firing={f >= read && f < codes} />
        <Station at={[R[0], 0, 0]} progress={qrP} done={qrP >= 1 ? 1 : 0} firing={f >= read && qrP < 1} />
        <Tick k={k01(f, faster, 8)} position={[R[0] + 0.95, 4.0, 0]} s={1.2} />
        {/* the release stamp on the QR plate, with its year */}
        {f >= denso && (
          <mesh position={[R[0] + 0.6, R[1] - 0.75, 0.15 + stamp * 1.5]} rotation-z={-0.2} material={glow("#ff4d4d", 0.7)}>
            <torusGeometry args={[0.28, 0.03, 8, 32]} />
          </mesh>
        )}
        {f >= released && f < read + 6 && <FigLabel3D fig={fig.year ?? ""} caption="released" at={[R[0], R[1] + 1.4, 0.3]} start={released} count={0} px={110} end={read + 4} />}
        {f >= faster && <FigLabel3D fig={fig.faster ?? ""} caption="times faster" at={[R[0] - 0.2, 4.4, 0.3]} start={faster} count={8} px={110} end={end + 10} />}
        <Label3D at={[L[0], L[1] + 0.8, 0]} offset={[0, 0.5, 0.2]} text="older code" start={read - 6} end={end + 10} px={56} color={TECH.white} align="center" />
        <Label3D at={[R[0], R[1] + 0.9, 0]} offset={[0.5, -1.9, 0.4]} text="QR code" start={denso + 4} end={end + 10} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;

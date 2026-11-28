// Wave: "That plasma gives off extreme ultraviolet light, waves just {fact1} nanometres long, short enough to
// draw a chip's tiniest lines."
// Medium on the pulsing plasma; "gives": rings of violet light spread out; "extreme": its label; "waves" (close):
// cut to one light wave rippling along a ruler beside the chamber; "nanometres": the wavelength plate on the
// ruler; "short": the wave squeezes tighter; "draw" (medium): a pen of that light draws fine lines on a strip
// of silicon; "lines": the lines pack side by side.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, FigLabel3D, glow, GlowLine, Label3D, Stage3D, TECH, type V3 } from "../../three/index";
import { BACK, C, Chamber, Collector, k01, LightRings, PLASMA, PlasmaBall, q } from "./Parts";

type Params = { fig?: { wave?: string } };

/** the ruler bench, off to the right of the chamber */
const R: V3 = [7, 1.6, 0];

const Wave: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const gives = m.at("shines", 6);
  const extreme = m.at("extreme", 14);
  const waves = m.at("waves", 36);
  const nano = m.at("nanometres", 50);
  const short = m.at("fine", 64);
  const draw = m.at("chip's", 80);
  const light = m.at("light", 26);
  const long = m.at("long", 58);
  const lines = m.at("lines", 96);
  const just = m.at("just", 44);
  const enough = m.at("enough", 70);
  const end = Math.max(m.end, lines + 24);
  const keys = direct({}, [
    { at: 0, move: "push", look: C, dir: [0.2, 0.2, 0.96], from: 5.2, to: 4.6, dur: Math.max(10, waves), fov: 40 },
    { at: waves, move: "cut", pos: [R[0] + 0.3, R[1] + 0.9, 3.0], look: [R[0], R[1] + 0.35, 0] },
    { at: waves + 1, move: "push", look: [R[0], R[1] + 0.35, 0], dir: [0.1, 0.25, 0.96], from: 3.1, to: 2.9, dur: Math.max(10, 138 - waves - 1) },
    { at: Math.max(waves + 12, 138), move: "push", look: [R[0] + 0.3, R[1] + 0.3, 0], dir: [0.18, 0.25, 0.95], to: 2.8, dur: Math.max(10, draw - Math.max(waves + 12, 138)) },
    { at: draw, move: "pullback", look: [R[0], R[1] - 0.1, 0], dir: [0.1, 0.45, 0.89], to: 4.2, dur: Math.max(12, end - draw) },
  ]);
  // the wave: its length shrinks on "short", it flows to the right
  const lam = 0.9 - 0.45 * k01(f, short, 14);
  const pts: V3[] = Array.from({ length: 120 }, (_, i) => {
    const x = -1.6 + (3.2 * i) / 119;
    return [R[0] + x, R[1] + 0.45 + 0.22 * Math.sin(((x - f * 0.03) / lam) * Math.PI * 2), 0.05];
  });
  const nLines = Math.round(14 * k01(f, draw, Math.max(10, lines - draw + 12)));
  const pen = k01(f, draw, Math.max(10, lines - draw + 12));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#05070f", near: 6, far: 30 }}
        >
        <Camera3D keys={keys} seed="v2921-wave" />
        <Chamber lit={0.4} />
        <Collector lit={0.6} />
        <PlasmaBall k={0.7 + 0.2 * k01(f, m.at("plasma", 4), 6)} beat={Math.sin(f * 0.5)} />
        <LightRings t={f - gives} every={9} max={3.4} o={0.6 + 0.4 * k01(f, light, 8)} />
        {/* the optics bench behind the ruler: a dark wall with a lit grid */}
        <Block size={[7, 5, 0.1]} preset="glossy" color="#141b2b" position={[R[0], R[1] + 0.6, -1.2]} />
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={`v${i}`} position={[R[0] - 3.2 + i * 0.8, R[1] + 0.6, -1.14]} material={glow(i % 2 ? TECH.cyan : TECH.violet, 0.22)}>
            <boxGeometry args={[0.02, 5, 0.01]} />
          </mesh>
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={`h${i}`} position={[R[0], R[1] - 1.6 + i * 0.8, -1.14]} material={glow(TECH.cyan, 0.16)}>
            <boxGeometry args={[7, 0.02, 0.01]} />
          </mesh>
        ))}
        {/* the ruler bench */}
        <Block size={[3.6, 0.12, 0.5]} preset="aluminium" position={[R[0], R[1], 0]} />
        {Array.from({ length: 19 }, (_, i) => (
          <Block key={i} size={[0.02, i % 2 ? 0.06 : 0.12, 0.02]} preset={f >= long && i <= Math.round(18 * k01(f, long, 10)) ? "gold" : "glossy"} position={[R[0] - 1.6 + (3.2 * i) / 18, R[1] + 0.09, 0.24]} radius={0.005} />
        ))}
        <GlowLine points={pts} color={PLASMA} width={6} k={k01(f, waves, 10)} />
        {f >= just && Array.from({ length: Math.round(4 * k01(f, just, 14)) }, (_, i) => (
          <mesh key={i} position={[R[0] - 1.4 + i * 0.8, R[1] + 0.67, 0.05]} material={glow(TECH.amber, 0.9)}>
            <sphereGeometry args={[0.05, 12, 8]} />
          </mesh>
        ))}
        {/* the silicon strip with its fine lines, sliding in on "enough" */}
        <Block size={[3.4, 0.08, 1.2]} preset="silicon" position={[R[0] + 4 * (1 - k01(f, enough, 12)), R[1] - 0.45, 0.9]} />
        {Array.from({ length: nLines }, (_, i) => (
          <mesh key={i} position={[R[0] - 1.5 + i * 0.22, R[1] - 0.4, 0.9]} material={glow(TECH.violet, q(0.8))}>
            <boxGeometry args={[0.05, 0.02, 1.0]} />
          </mesh>
        ))}
        {f >= draw && f < lines + 20 && (
          <mesh position={[R[0] - 1.5 + pen * 14 * 0.22, R[1] - 0.15, 0.9]} material={glow("#ffffff", 1)}>
            <coneGeometry args={[0.06, 0.4, 16]} />
          </mesh>
        )}
        <Label3D at={[0, C[1] + 1.0, 0]} offset={[0.9, 1.0, 0.3]} text="extreme ultraviolet" sub="illustration" start={extreme} end={waves} px={54} color={PLASMA} align="center" />
        {f >= waves && <FigLabel3D fig={fig.wave ?? ""} caption="nanometres a wave" at={[R[0], R[1] + 1.25, 0]} start={nano} count={12} px={110} />}
        {f >= draw && <Label3D at={[R[0] + 1.3, R[1] - 0.4, 0.9]} offset={[-0.4, -0.5, 0.3]} text="a chip's tiniest lines" start={lines - 6} px={52} color={TECH.white} align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Wave;

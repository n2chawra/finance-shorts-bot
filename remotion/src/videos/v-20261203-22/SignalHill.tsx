// SignalHill: "And at Signal Hill? No masts at all, just a kite holding up a {fact2}-foot wire."
// A windy winter cliff over a grey sea (wide): "signal": the camera crosses the sea to the cliff; "hill": the hut
// lights; "newfoundland": snow streaks past; "masts": ghost masts flicker and vanish; "kite" (medium): a kite climbs
// off the cliff; "holding": its wire pulls taut; "wire" (wide): a length bracket runs up the wire to the kite.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, FigLabel3D, glow, Hut, Kite, mat, Ocean, SagWire, Stage3D, TECH, type V3 } from "../../three/index";
import { STORM, k01 } from "./props";

type Params = { fig?: { wire?: string } };

const SignalHill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const hill = m.at("hill", 8);
  const nf = m.at("and", 0);
  const masts = m.at("masts", 30);
  const kite = m.at("kite", 46);
  const holding = m.at("holding", 54);
  const wire = m.at("wire", 64);
  const end = Math.max(m.end, wire + 18);
  const climb = k01(f, kite, Math.max(14, wire + 8 - kite));
  const anchor: V3 = [0.8, 2.3, 0.4];
  const kp: V3 = [anchor[0] - 2 - 3 * climb, anchor[1] + 1 + 6 * climb, anchor[2] - 1 - 2 * climb];
  const keys = direct({}, [
    { at: 0, move: "fly", path: [[-12, 1.2, 14], [-7, 1.8, 10.5], [-4, 2.4, 9]], look: [0.5, 3.2, -0.5], dur: Math.max(10, kite), fov: 42 },
    { at: kite, move: "push", look: [kp[0] * 0.5, 4.5, -1], dir: [0.35, 0.05, 0.94], from: 9, to: 8.4, dur: Math.max(10, wire - kite) },
    { at: wire, move: "pullback", look: [-1.5, 5.5, -1.5], dir: [0.4, 0.05, 0.92], to: 13, dur: Math.max(10, end - wire) },
  ]);
  const ghost = f >= masts && f < masts + 20 ? Math.max(0, Math.sin(((f - masts) / 20) * Math.PI)) * (0.5 + 0.5 * Math.cos(f)) : 0;
  const snow = 0.5 + 0.5 * k01(f, nf, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STORM} floor={false} bloom={1} dof={0} blur={1} shadowBox={10} fog={{ color: "#3c4858", near: 12, far: 40 }}>
        <Camera3D keys={keys} seed="v120322-hill" />
        <Ocean frame={f} size={90} segments={90} color="#24303c" waves={{ amp: 0.2, length: 5, speed: 0.05 }} />
        {/* the cliff: stepped rock with a snowy top */}
        <Block size={[9, 2.2, 7]} preset="clay" color="#4a4640" position={[1, 1.1, 0]} />
        <Block size={[9.1, 0.12, 7.1]} preset="clay" color="#aeb7c2" position={[1, 2.24, 0]} />
        {/* boulders on the hilltop */}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={`b${i}`} position={[-3 + ((i * 2.3) % 8), 2.3, -2.8 + ((i * 1.7) % 6)]} scale={[0.35 + (i % 3) * 0.15, 0.25 + (i % 2) * 0.1, 0.3]} material={mat("clay", i % 2 ? "#6a655c" : "#57524a")}><sphereGeometry args={[1, 10, 8]} /></mesh>
        ))}
        <Hut light={0.15 + 0.6 * k01(f, hill, 8)} w={1.4} d={1.1} h={0.9} position={[2, 2.3, 0.5]} />
        {/* ghost masts: what Poldhu had and Signal Hill did not */}
        {ghost > 0 && [-1, 0, 1].map((i) => <mesh key={i} position={[i * 1.8 + 1, 4.3, -1.5]} material={glow("#9fdcff", 0.35 * ghost)}><boxGeometry args={[0.06, 4, 0.06]} /></mesh>)}
        {f >= kite - 2 && <SagWire a={anchor} b={kp} sag={0.6 - 0.4 * k01(f, holding, 8)} lit={0.5 * k01(f, wire, 8)} pulse={f >= wire ? k01(f, wire, 16, (t) => t) : -1} />}
        {f >= kite - 2 && <Kite t={f} tug={0.4 + 0.5 * k01(f, holding, 8)} size={0.9} position={kp} />}
        {/* low storm clouds rolling in from the sea */}
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={`c${i}`} position={[-14 + i * 2.2 + ((f * 0.02) % 2.2), 9 + ((i * 1.3) % 2.5), -6 - ((i * 2.7) % 6)]} scale={[2.4, 0.8, 1.4]} material={mat("clay", i % 2 ? "#4a5566" : "#5a6678")}><sphereGeometry args={[1, 14, 10]} /></mesh>
        ))}
        {/* snow streaks across the wind */}
        {snow > 0 && Array.from({ length: 110 }, (_, i) => {
          const x = ((i * 7.3 + f * 0.25) % 22) - 11, y = 1 + ((i * 3.7) % 9), z = ((i * 5.1) % 10) - 5;
          return <mesh key={i} position={[x, y - ((f * 0.04 + i) % 2), z]} material={glow("#ffffff", 0.7 * snow)}><sphereGeometry args={[0.045, 6, 5]} /></mesh>;
        })}
        {f >= wire && <FigLabel3D fig={fig.wire ?? ""} caption="feet of wire" at={[(anchor[0] + kp[0]) / 2 - 1.2, (anchor[1] + kp[1]) / 2, (anchor[2] + kp[2]) / 2]} start={wire} count={14} px={100} end={end + 10} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default SignalHill;

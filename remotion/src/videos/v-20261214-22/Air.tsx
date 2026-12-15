// Air: "But touch a disk spinning that fast and the coating scrapes away. So each head floats on a thin film of air."
// Right at one head over the disk's brown oxide surface (close on "head"), drawn big. "touch": the head dips toward
// the surface; "spinning": the surface streaks past; "coating": the oxide glows where the head nears it; "scrapes": a
// red scratch line and flakes spray; "away": flakes fly off behind the head; "head": it lifts clear; "floats" (extreme, low): the scratch vanishes and the head lifts back; "film": a
// thin blue layer of air appears under it; "air" (close): air streams out under it as the disk races by.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, Focus, glow, mat, Stage3D, TECH } from "../../three/index";
import { ANCH, camKeys, DARK, Hit, k01, RecTag } from "./props";

type V3 = [number, number, number];
const anchors = {
  ...ANCH,
  head: { look: [0.05, 0.1, 0] as V3, dir: [0.3, 0.32, 1] as V3, d: 2.4 },
  headLow: { look: [0.0, 0.05, 0] as V3, dir: [0.22, 0.1, 1] as V3, d: 3.8 },
};

const R = 6;

const Air: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const touch = m.at("touch", 2);
  const spinning = m.at("spinning", 12);
  const coating = m.at("coating", 30);
  const scrapes = m.at("scrapes", 42);
  const away = m.at("away", 52);
  const headW = m.at("head", 64);
  const floats = m.at("floats", 70);
  const film = m.at("film", 90);
  const air = m.at("air", 100);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.004 + 0.008 * k01(x, spinning, 10);
  // high → down onto the coating on "touch" → lifted clear on "head" → riding low on its air film from "floats"
  const down = k01(f, touch, 16, Easing.in(Easing.quad));
  const lift = k01(f, headW, 10, Easing.out(Easing.back(1.4)));
  const ride = k01(f, floats, 14, Easing.inOut(Easing.cubic));
  const headY = 0.16 - 0.135 * down + 0.08 * lift - 0.062 * ride + (ride > 0.5 ? 0.002 * Math.sin(f * 0.7) : 0);
  const scratch = k01(f, scrapes, 6) * (1 - k01(f, floats, 8));
  const filmK = k01(f, film, 10);
  const stream = k01(f, air, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DARK} floor={false} bloom={0.45} dof={0.55} blur={0.5} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at, anchors)} seed="v1422-air" blur={0.4} />
        <Focus at={[0, 0.06, 0]} range={1.2} />
        <directionalLight position={[2, 5, 4]} intensity={1.8} color="#fff1dc" castShadow />
        <pointLight position={[0.5, 0.6, 1]} intensity={3} color="#ffd7a8" />
        {/* the disk surface: a huge oxide disk, centre far behind, turning */}
        <group position={[0, -0.02, -R + 0.6]} rotation-y={spin}>
          <mesh material={mat("glossy", "#7a3f1e")} receiveShadow>
            <cylinderGeometry args={[R, R, 0.04, 128]} />
          </mesh>
          {Array.from({ length: 24 }, (_, i) => (
            <mesh key={i} position={[0, 0.021, 0]} rotation-x={-Math.PI / 2} material={mat("glossy", i % 2 ? "#8a4a26" : "#6c3618")}>
              <ringGeometry args={[R - 1.2 + i * 0.05, R - 1.2 + i * 0.05 + 0.02, 128]} />
            </mesh>
          ))}
        </group>
        {/* the coating heating round the head as it presses down: a halo that pulses, gone once it lifts */}
        {(() => {
          const k = k01(f, coating, 8) * (1 - lift);
          return k > 0.02 ? (
            <mesh position={[0.0, 0.003, 0]} rotation-x={-Math.PI / 2} scale={[1.5, 1, 1]} material={glow(TECH.amber, (0.55 + 0.2 * Math.sin(f * 0.9)) * k)}>
              <ringGeometry args={[0.085, 0.13, 40]} />
            </mesh>
          ) : null;
        })()}
        {/* the scratch: the oxide scraped off down to the bare aluminium, a bright groove trailing behind the head */}
        {scratch > 0.02 && <mesh position={[-0.05 - 0.45 * scratch, 0.0025, 0]} rotation-x={-Math.PI / 2} material={mat("brushed", "#e2e4e8")}><planeGeometry args={[0.9 * scratch, 0.03]} /></mesh>}
        {/* sparks at the contact while it scrapes */}
        {scratch > 0.02 && f < headW && Array.from({ length: 10 }, (_, i) => {
          const u = ((f - scrapes) * 0.09 + i / 10) % 1;
          return <mesh key={`s${i}`} position={[-0.1 - u * 0.35, 0.01 + 0.12 * u * (1 - u) * (1 + (i % 3)), (i % 5 - 2) * 0.025]} material={glow("#ffd27a", 0.9 * (1 - u))}><sphereGeometry args={[0.006, 6, 4]} /></mesh>;
        })}
        {/* flakes of coating thrown off behind the head, tumbling on arcs */}
        {scratch > 0.02 && Array.from({ length: 16 }, (_, i) => {
          const u = ((f - scrapes) * (0.035 + 0.03 * k01(f, away, 6)) + i / 16) % 1;
          return <mesh key={i} position={[-0.12 - u * 0.7, 0.02 + 0.3 * u * (1 - u) * (1 + (i % 3)), (i % 5 - 2) * 0.05]} rotation={[u * 5, i, u * 7]} material={mat("clay", "#4a220e")}><boxGeometry args={[0.035, 0.005, 0.026]} /></mesh>;
        })}
        {/* the head: slider and its arm */}
        <group position={[0, headY, 0]}>
          <Hit f={f} hit={[m.at("scrapes", 42), m.at("floats", 70)]} amount={0.08}>
          <mesh material={mat("blackPlastic", "#2c2f35")} castShadow><BevelGeometry args={[0.2, 0.05, 0.15]} radius={0.018} /></mesh>
          <mesh position={[0.1, -0.004, 0]} rotation-x={Math.PI / 2} material={mat("blackPlastic", "#2c2f35")}><cylinderGeometry args={[0.021, 0.021, 0.15, 20]} /></mesh>
          <mesh position={[0.02, 0.031, 0]} material={mat("brushed", "#b8bcc2")} castShadow><boxGeometry args={[0.12, 0.014, 0.08]} /></mesh>
          <mesh position={[0.4, 0.045, 0]} material={mat("brushed", "#d6d9de")} castShadow><boxGeometry args={[0.6, 0.012, 0.09]} /></mesh>
          <mesh position={[0, -0.026, 0]} material={glow(TECH.cyan, 0.5)}><boxGeometry args={[0.04, 0.004, 0.04]} /></mesh>
          </Hit>
        </group>
        {/* the air film under the head */}
        {filmK > 0.02 && <mesh position={[0, (headY - 0.025) / 2 + 0.002, 0]} material={glow("#7fd4ff", 0.75 * filmK)}><boxGeometry args={[0.22 * filmK, Math.max(0.002, headY - 0.025 - 0.004), 0.15]} /></mesh>}
        {stream > 0.02 && Array.from({ length: 16 }, (_, i) => {
          const u = ((f * 0.05 + i / 16) % 1);
          return <mesh key={`a${i}`} position={[0.3 - u * 0.75, (headY - 0.025) / 2 + 0.002, (i % 4 - 1.5) * 0.04]} material={glow("#bfe8ff", 0.8 * stream * (1 - u))}><sphereGeometry args={[0.0065, 8, 6]} /></mesh>;
        })}
      </Stage3D>
    </Freeze>
  );
};
export default Air;

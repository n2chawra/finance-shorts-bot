// Pole: "{fact2} तक बनी जय सिंह की ये ढलान, ध्रुव तारे की ओर तनी है।"
// "बनी": at the gnomon's foot a stone plaque springs up with the year and Sawai Jai Singh's name; "जय": the sky starts
// to darken toward night; "ढलान": the camera pulls back low behind the foot and looks straight up the slope, its long
// edge lighting along its length; "ध्रुव": stars come out and the pole star blazes exactly where the slope points, a
// beam running up the edge to it; "तनी": the whole sky wheels round that one star, trails drawing behind each star,
// while the pole star and the stone stay fixed: the slope is aimed at the one point that never moves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, edgeAt, k01, motion, Plaque, polar, PoleSky, SamratYantra, SY, World } from "./props";
import { Arrive, box } from "./shots";

type Params = { fig?: { year?: string } };

const Pole: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const year = (p.beat.params as Params).fig?.year ?? "";
  const bani = m.at("बनी", 39);
  const jay = m.at("जय", 55);
  const dhalan = m.at("ढलान", 72);
  const dhruv = m.at("ध्रुव", 88);
  const tani = m.at("तनी", 109);
  const top = edgeAt(SY.H);
  const up: [number, number, number] = [0, top[1] + 22, top[2] - 40];
  const pose = camPath(f, [
    { at: 0, pos: [7.4, 1.7, 31.6], look: [3.4, 1.0, 26.6], fov: 46 },
    { at: bani - 2, pos: [5.5, 2.2, 33], look: up, fov: 58, glide: Math.max(70, dhalan - bani + 40) },
  ], 22, 0.04, 138);
  const night = k01(f, jay - 4, 44);
  const spin = 0.55 * k01(f, tani - 8, 36);
  const star: [number, number, number] = [top[0] + polar[0] * 220, top[1] + polar[1] * 220, top[2] + polar[2] * 220];
  const sk = k01(f, dhruv - 8, 14);
  return (
    <World f={f} look={pose.look} ha={0.9} dusk={0.9 * night} shadowBox={box(pose)}>
      <CamNow pose={pose} />
      {/* the night sky closing over the day sky */}
      <mesh renderOrder={-10}><sphereGeometry args={[275, 32, 16]} /><meshBasicMaterial color="#0e1630" side={1} transparent opacity={0.92 * night} depthWrite={false} fog={false} /></mesh>
      <SamratYantra glowEdge={k01(f, dhalan - 2, 16)} />
      <Arrive f={f} hit={bani - 4}><Plaque at={[3.4, -0.4, 26.6]} rot={-0.55} text={year} sub="SAWAI JAI SINGH" k={1} /></Arrive>
      <PoleSky r={240} k={k01(f, dhruv - 12, 16)} beam={k01(f, dhruv, 16)} t={f} spin={spin} trail={k01(f, tani - 4, 10)} />
      {/* the pole star's glow */}
      {sk > 0.01 && [6, 13].map((r, i) => (
        <mesh key={r} position={star}><sphereGeometry args={[r * (1 + 0.15 * Math.sin(f * 0.2 + i)), 16, 10]} /><meshBasicMaterial color="#ffe9a0" transparent opacity={(i ? 0.12 : 0.35) * sk} depthWrite={false} toneMapped={false} fog={false} /></mesh>
      ))}
    </World>
  );
};
export default Pole;

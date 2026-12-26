// Lamp: "Why two lasers? This machine needs a light no lamp can make:"
// The cleanroom (wide): ASML's EUV scanner, its front cover on, the source vessel standing beside its base with its
// exit tube rising to the scanner's side. "lasers": the vessel's window flashes twice as two drops turn to plasma.
// "machine": the scanner's front cover slides up, opening the cutaway on the mirror column. "light" (medium on the
// column): the light path down the mirrors is dark, a "?" hanging on it. "lamp": an ordinary lamp bulb on a stand in
// front of the scanner lights, and its glow stops dead at the column's glass window, a red cross over it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glass, glow, Label3D, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { TinDrop } from "../../three/EuvSource";
import { Bulb, camKeys, F, FabStage, fabPt, IllTag, k01 } from "./props";

// the lamp stands in front of the column's window, low left of the column shot's centre (whole in the frame)
const BULB: V3 = [-0.75, 2.5, 2.0];
const HIT: V3 = [-0.42, 2.62, 1.02];

const Lamp: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lasers = m.at("lasers", 31);
  const machine = m.at("machine", 52);
  const light = m.at("light", 84);
  const lamp = m.at("lamp", 105);
  // two flashes in the vessel: drops turned to plasma on "lasers" and just after
  const flashAt = [lasers, lasers + 13];
  const st = (a: number) => (f < a ? -1 : 1.15 + 1.85 * k01(f, a, 12, (t) => 1 - Math.pow(1 - t, 2)));
  const lit = k01(f, lamp, 6);
  const glowLen = Math.hypot(BULB[0] - HIT[0], BULB[1] - HIT[1], BULB[2] - HIT[2]);
  const mid: V3 = [(BULB[0] + HIT[0]) / 2, (BULB[1] + HIT[1]) / 2, (BULB[2] + HIT[2]) / 2];
  const cross = k01(f, lamp + 10, 8);
  // "Why two lasers?": the source vessel fills the frame, the scanner's side behind it; "machine": the camera glides
  // across to the scanner's column as its cover slides up, and holds there (light, lamp) while the line explains
  const anchors: Record<string, CamAnchor> = { ...F, source: { look: fabPt([0.1, 0.35, 0]), dir: [0.35, 0.22, 1], d: 7.6 } };
  const cams: WordCam[] = [{ sec: 0, size: "medium", on: "source" }, { at: "machine", size: "medium", on: "column" }];
  return (
    <FabStage f={f} cover={k01(f, machine + 8, 22)} hit={[machine, lamp]}
      scanner={{ feed: 0, beam: 0, mirrors: () => 0.05, maskLit: 0.25, f, hit: [machine] }}
      vessel={{ mirrorLit: 0.25 + 0.6 * Math.max(...flashAt.map((a) => Math.max(0, 1 - Math.abs(f - a - 3) / 9))), hit: flashAt }}
      vesselChildren={flashAt.map((a, i) => (st(a) >= 0 && st(a) < 2.99 ? <TinDrop key={i} state={st(a)} size={0.09} f={f} seed={`v2621-lamp${i}`} /> : null))}
      overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, anchors, cams)} seed="v2621-lamp" drift={0.01} />
      <Focus at={f < machine + 10 ? fabPt([0, 0.5, 0]) : F.column!.look} range={6} />
      <Label3D at={fabPt([0, 0.4, 1.0])} offset={[0.15, 2.4, 1.4]} text="EUV SOURCE" sub="where the two lasers fire" start={lasers} end={machine + 6} px={52} color={TECH.amber} />
      <Label3D at={[0.3, 3.25, 0.2]} offset={[0.25, 0.35, 0.6]} text="?" sub="which light?" start={light + 6} px={84} color={TECH.amber} />
      {/* the column's glass window, and the bulb in front of it */}
      <mesh position={[0, 2.65, 1.0]} material={glass("#cfe0ff", { opacity: 0.12 })}><boxGeometry args={[2.9, 3.9, 0.02]} /></mesh>
      <Bulb at={BULB} lit={lit} f={f} />
      {lit > 0.02 && (
        <group>
          <mesh position={mid} quaternion={quatTo(BULB, HIT)} material={glow("#ffd79a", Math.round(0.22 * lit * 20) / 20)}>
            <cylinderGeometry args={[0.2, 0.08, glowLen, 24, 1, true]} />
          </mesh>
          <mesh position={[HIT[0], HIT[1], HIT[2] + 0.015]} material={glow("#ffc98a", Math.round(0.25 * lit * 20) / 20)}><ringGeometry args={[0.12, 0.2, 40]} /></mesh>
        </group>
      )}
      {cross > 0.02 && [-1, 1].map((s) => (
        <mesh key={s} position={[HIT[0], HIT[1], HIT[2] + 0.03]} rotation-z={s * 0.785} scale={[1, cross, 1]} material={glow("#ff3b3b", 0.95)}>
          <boxGeometry args={[0.07, 0.75, 0.02]} />
        </mesh>
      ))}
      <Label3D at={[BULB[0], BULB[1] + 0.2, BULB[2]]} offset={[0.05, 0.45, 0.1]} text="ORDINARY LAMP" sub="its light stops at the glass" start={lamp + 4} px={50} color={TECH.white} />
    </FabStage>
  );
};

/** The rotation that turns a cylinder's +y axis to point from `a` to `b`. */
function quatTo(a: V3, b: V3): [number, number, number, number] {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0]!, d[1]!, d[2]!) || 1;
  const v = [d[0]! / L, d[1]! / L, d[2]! / L];
  // from (0,1,0) to v: axis = y × v, angle = acos(v.y); the cylinder's wide end (+y half) toward `b`
  const ax = [v[2]!, 0, -v[0]!];
  const al = Math.hypot(ax[0]!, ax[2]!) || 1;
  const ang = Math.acos(Math.max(-1, Math.min(1, v[1]!)));
  const s = Math.sin(ang / 2);
  return [(ax[0]! / al) * s, 0, (ax[2]! / al) * s, Math.cos(ang / 2)];
}

export default Lamp;

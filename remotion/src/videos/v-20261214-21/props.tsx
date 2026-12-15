// Shared bits for v-20261214-21 (how a 2026 F1 car flattens both its wings on the straights): camera anchors, the
// word camera, backdrops, the racing car on its track and the air streams. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { BevelGeometry, cue, F1, F1Car, glow, GlowLine, mat, punch, rnd, wordCamera, type CamAnchor, type F1CarProps, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const NIGHT = { top: "#0b1020", bottom: "#27324a", glow: "rgba(255,226,180,0.10)" };
export const DAY = { top: "#4f7fb0", bottom: "#c9dbe8", glow: "rgba(255,255,255,0.08)" };
export const DUSK = { top: "#26304f", bottom: "#d79a6c", glow: "rgba(255,210,170,0.12)" };
export const ROOM = { top: "#10141d", bottom: "#1d2533", glow: "rgba(120,200,255,0.08)" };

// Portrait frame (horizontal field ~22 degrees): a car is framed from ahead and above, its length running up the
// frame, so the whole car stays in shot; a "close" pulls in on one end but keeps the wing whole with its wheels.
export const ANCH: Record<string, CamAnchor> = {
  hero: { look: [0.25, 0.5, 0], dir: [1, 0.7, 0.3], d: 10.5 },
  heroNear: { look: [0.6, 0.45, 0], dir: [1, 0.7, 0.3], d: 17.6 },
  frontWing: { look: [2.55, 0.25, 0], dir: [1, 0.7, 0.3], d: 11.8 },
  nose3q: { look: [1.5, 0.35, 0], dir: [1, 0.42, 0.5], d: 7.8 },
  foil: { look: [-0.4, 0.55, 0], dir: [0.05, 0.12, 1], d: 8.3 },
  flapEdge: { look: [-0.55, 0.35, 0], dir: [0.12, 0.16, 1], d: 13 },
  chase: { look: [2.2, 0.7, 0.4], dir: [-1, 0.62, 0.3], d: 12.5 },
  rearWing: { look: [-2.25, 0.9, 0.35], dir: [-1, 0.62, 0.3], d: 9.4 },
  rearSide: { look: [-2.25, 0.9, 0.35], dir: [-1, 0.62, 0.3], d: 9.4 },
  pair: { look: [2.2, 0.7, 0.4], dir: [-1, 0.62, 0.3], d: 12.5 },
  above: { look: [0, 0.3, 0], dir: [0.55, 1.1, 0.7], d: 7.5 },
  rear3q: { look: [-0.4, 0.6, 0], dir: [-1, 0.7, 0.5], d: 11.2 },
  side: { look: [-0.2, 0.55, 0], dir: [-1, 0.72, 0.28], d: 10.2 },
  rearWingTop: { look: [-1.7, 0.8, 0], dir: [-1, 0.7, 0.5], d: 14 },
  bay: { look: [1.4, 0.9, -0.3], dir: [1, 0.62, 0.28], d: 10.8 },
  car: { look: [0.9, 0.8, 0], dir: [1, 0.62, 0.28], d: 10.8 },
  readout: { look: [3.8, 1.4, -0.7], dir: [1, 0.3, 0.25], d: 7.0 },
  readoutLow: { look: [2.9, 1.55, -1.5], dir: [1, 0.3, 0.2], d: 7.2 },
  ghost: { look: [1.4, 0.9, -0.3], dir: [1, 0.62, 0.28], d: 10.8 },
  room: { look: [0, 1.25, -0.6], dir: [0.1, 0.5, 1], d: 7.6 },
  screen: { look: [0, 1.5, 0.95], dir: [0.06, 0.16, 1], d: 9.6 },
};

/** The frame a spoken word starts (the voice's own timings, on the story clock); `nth` for a repeated word. */
export function word(p: SceneProps, w: string, dflt: number, nth = 1): number {
  const v = p.beat.voice;
  if (!v) return dflt;
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = v.words.filter((x) => norm(x.w) === norm(w));
  const h = hits[nth - 1];
  return h ? Math.round(v.start + h.s * p.fps) : dflt;
}

export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor> = ANCH) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  const keys = wordCamera(ev, cams, anchors);
  // glide 1.3 s instead of 0.8 s (a calm, weighted move that lands and holds), never past the next word's move
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]!, prev = keys[i - 1]!;
    if (!k.ease || k.cut) continue;
    const next = keys[i + 1]?.f ?? Infinity;
    k.f = Math.max(k.f, Math.min(prev.f + 40, next - 2));
  }
  return keys;
}

/** The car with a small ride bob and a punch on hit frames. */
export const Car: React.FC<F1CarProps & { f: number; hit?: number | number[]; pos?: V3; yaw?: number; pitch?: number; bob?: number }> = ({ f, hit, pos = [0, 0, 0], yaw = 0, pitch = 0, bob = 1, ...c }) => {
  const s = 1 + 0.025 * punch(f, hit);
  const y = 0.008 * bob * Math.sin(f / 3.1);
  return (
    <group position={[pos[0], pos[1] + y, pos[2]]} rotation-y={yaw}>
      <group rotation-z={pitch + 0.003 * bob * Math.sin(f / 4.3)} scale={[s, s, s]}>
        <F1Car {...c} />
      </group>
    </group>
  );
};

/** Air streams over a wing whose flap trailing edge sits at `tail` (car frame, flow toward -x): straight in, then
 * thrown up off the flap by `up` (0 flat … 1 steep), dashes flowing with `flow`. */
export const AirOver: React.FC<{ from: V3; tail: number; ys: number[]; zs: number[]; up: number; k: number; flow: number; color?: string; len?: number; width?: number }> = ({ from, tail, ys, zs, up, k, flow, color = "#9fe8ff", len = 2.4, width = 3 }) => (
  <group>
    {zs.map((z) => ys.map((y0, j) => {
      const pts: V3[] = [];
      for (let i = 0; i <= 30; i++) {
        const x = from[0] - (len * i) / 30;
        const behind = Math.max(0, tail - x);
        const y = from[1] + y0 + 0.05 * Math.exp(-(((x - tail - 0.25) / 0.25) ** 2)) + behind * (0.15 + 0.55 * up) * Math.exp(-j * 0.25);
        pts.push([x, y, z]);
      }
      return <GlowLine key={`${z}:${j}`} points={pts} k={k} color={color} width={width} dashed dash={0.18} gap={0.1} flow={flow} opacity={0.85} />;
    }))}
  </group>
);

export const WINGS = { front: F1.frontWing, rear: F1.rearWing };
export default ANCH;

/** "3D RECREATION", top centre, readable size. */
export const RecTag: React.FC<{ top?: number; text?: string }> = ({ top = 230, text = "3D RECREATION" }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      {text}
    </div>
  </div>
);

/** Trackside: a barrier with lit panels along the far edge of the track (scrolling with `shift`) and a grandstand of
 * seeded spectators behind it, so a low camera sees a circuit, not bare asphalt. */
export const Trackside: React.FC<{ shift: number; z?: number; lights?: number }> = ({ shift, z = -3.0, lights = 1 }) => {
  const seg = 2.4;
  const off = ((shift % seg) + seg) % seg;
  return (
    <group>
      {Array.from({ length: 16 }, (_, i) => {
        const x = -18 + i * seg - off;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.5, 0]} material={mat("clay", "#2b3140")} castShadow>
              <BevelGeometry args={[seg - 0.08, 1.0, 0.25]} />
            </mesh>
            <mesh position={[0, 0.55, 0.13]} material={glow(i % 3 === 0 ? "#38e1ff" : i % 3 === 1 ? "#ffd23a" : "#f4f4f4", 0.35 + 0.35 * lights)}>
              <planeGeometry args={[seg - 0.4, 0.5]} />
            </mesh>
          </group>
        );
      })}
      <group position={[-((shift * 0.15) % 4), 0, z - 3.5]}>
        {[0, 1, 2, 3, 4].map((r) => (
          <mesh key={r} position={[0, 0.6 + r * 0.7, -r * 0.9]} material={mat("glossy", "#3a4150")}>
            <BevelGeometry args={[40, 0.6, 0.9]} />
          </mesh>
        ))}
        {Array.from({ length: 220 }, (_, i) => {
          const r = i % 5;
          const x = -19 + (i / 5 | 0) * 0.87 + rnd("fan", i) * 0.3;
          const c = ["#e8e2d6", "#d94a3a", "#3a7bd5", "#f2c23a", "#9fd27a"][Math.floor(rnd("fc", i) * 5)]!;
          return <mesh key={i} position={[x, 1.05 + r * 0.7, -r * 0.9 + 0.1]} material={mat("clay", c)}><sphereGeometry args={[0.16, 8, 6]} /></mesh>;
        })}
      </group>
    </group>
  );
};

/** A ring of light that spreads flat round a part and fades on its word (`at`): where to look as it acts. */
export const Pulse: React.FC<{ f: number; at: number; c: V3; r0?: number; r1?: number; color?: string; dur?: number }> = ({ f, at, c, r0 = 0.35, r1 = 1.25, color = "#9ff0ff", dur = 22 }) => {
  const k = (f - at) / dur;
  if (k < 0 || k > 1) return null;
  const e = 1 - (1 - k) ** 3;
  const r = r0 + (r1 - r0) * e;
  const pts: V3[] = Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    return [c[0] + r * Math.cos(a) * 0.6, c[1], c[2] + r * Math.sin(a)];
  });
  return <GlowLine points={pts} color={color} width={5} opacity={0.95 * (1 - k)} />;
};

/** Speed streaks along both sides of the car, flowing past with the track (`shift`). */
export const Streaks: React.FC<{ shift: number; k?: number }> = ({ shift, k = 1 }) => (
  <group>
    {[[-1.35, 0.12], [1.35, 0.12], [-1.7, 0.35], [1.7, 0.35], [-1.25, 0.55], [1.25, 0.55]].map(([z, y], i) => (
      <GlowLine key={i} points={[[6, y!, z!], [-6, y!, z!]]} color="#e6f4ff" width={2} dashed dash={0.5 + 0.2 * (i % 3)} gap={1.6 + 0.4 * (i % 2)} flow={shift * 1.2 + i * 0.7} opacity={0.45 * k} />
    ))}
  </group>
);

/** The night track's asphalt, kerb and scrolling centre dashes without its floodlight heads (a camera behind and
 * above the car at dusk looked straight into one). */
export const DuskTrack: React.FC<{ shift: number; kerbZ?: number }> = ({ shift, kerbZ = -1.4 }) => {
  const seg = 0.6;
  const off = ((shift % (seg * 2)) + seg * 2) % (seg * 2);
  const n = 30;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -4]} material={mat("rubber", "#1a1c22", { roughness: 0.8 })} receiveShadow>
        <planeGeometry args={[60, 30]} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const x = -n * seg + i * seg * 2 - off;
        return (
          <group key={i}>
            <mesh position={[x, 0.02, kerbZ]} material={mat("white", i % 2 ? "#e8e8ec" : "#d4202c")}>
              <BevelGeometry args={[seg, 0.04, 0.4]} />
            </mesh>
            <mesh position={[x + seg / 2, 0.011, 1.6]} material={mat("white", "#cfd3db")}>
              <BevelGeometry args={[seg * 0.6, 0.01, 0.06]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

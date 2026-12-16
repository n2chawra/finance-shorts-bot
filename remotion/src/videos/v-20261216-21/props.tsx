// Shared bits for v-20261216-21 (the Wheaton Metro escalator: why every step stays level and where it goes at the top):
// the escalator model and its tube, the gliding word camera, step finders and the overlay tag. No figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, escGeo, glow, paintedMetal, EscShaft, Escalator, SHOT_SIZE, Stage3D, type CamAnchor, type CamKey, type EscalatorProps, type V3, type WordCam } from "../../three/index";

export const H = 10;
export const G = escGeo(H);
/** x of the top comb and the bottom comb (where the steps go under the landings) */
export const TOP_COMB = G.x1 + 1.5;
export const BOT_COMB = -1.5;

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** the index of the step whose front axle sits at loop distance s when the chain has run `run` */
export const stepAt = (s: number, run: number) => {
  const i = Math.round((s - run) / G.pitch);
  return ((i % G.n) + G.n) % G.n;
};
export const poseOf = (i: number, run: number) => G.at(i * G.pitch + run);
/** the step nearest x on the top run (ret false) or on the return run (ret true), for a chain travel of `run` */
export const stepNear = (run: number, x: number, ret = false) => {
  let best = 0, bd = 1e9;
  for (const p of G.steps(run)) {
    const onRun = ret ? Math.abs(p.phi - Math.PI) < 0.01 : p.phi < 0.01;
    if (!onRun) continue;
    const d = Math.abs(p.x - x);
    if (d < bd) { bd = d; best = p.i; }
  }
  return best;
};

/** params.camera → Camera3D keys: each move a gentle glide that lands before the next word and parks. */
export const GLIDE = 34;
export function glideKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>, end: number, glide = GLIDE, fov = 38): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const list = cams.map((c, i) => ({ ...c, f: c.at ? at(c.at, 20 + i * 30) : Math.round((c.sec ?? 0) * 30) })).sort((a, b) => a.f - b.f);
  const names = Object.keys(anchors);
  const pose = (on: string, size: keyof typeof SHOT_SIZE): { pos: V3; look: V3 } => {
    const a = anchors[on] ?? anchors[names[0]!]!;
    const l = Math.hypot(...a.dir) || 1, d = a.d * SHOT_SIZE[size];
    return { pos: [a.look[0] + (a.dir[0] / l) * d, a.look[1] + (a.dir[1] / l) * d, a.look[2] + (a.dir[2] / l) * d], look: a.look };
  };
  const keys: CamKey[] = [];
  let on = names[0]!;
  list.forEach((c, i) => {
    on = c.on && anchors[c.on] ? c.on : on;
    const q = pose(on, c.size);
    if (i === 0) { keys.push({ f: 0, ...q, fov }); return; }
    const prev = keys[keys.length - 1]!;
    // a long way to go: cut on the word instead of whipping the camera across the frame
    if (c.move === "cut") { keys.push({ f: Math.max(c.f, prev.f + 1), ...q, fov, cut: true }); return; }
    const f0 = Math.max(c.f - 3, prev.f + 1);
    const next = list[i + 1]?.f ?? end;
    const land = Math.max(f0 + 12, Math.min(f0 + glide, next - 4, end - 8));
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: land, ...q, fov, ease: Easing.inOut(Easing.sin) });
  });
  return keys;
}

/** A camera anchor from an explicit camera position and target, for a shot of `size` (so glideKeys lands exactly there). */
export const anc = (pos: V3, look: V3, size: keyof typeof SHOT_SIZE = "medium"): CamAnchor => {
  const dir: V3 = [pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]];
  return { look, dir, d: Math.hypot(...dir) / SHOT_SIZE[size] };
};

/** A blink: 1 for a few frames around each of `at`. */
export const blinkAt = (f: number, at: number[]) => Math.max(0, ...at.map((a) => 1 - Math.abs(f - a) / 3));

export const IllTag: React.FC<{ top?: number }> = ({ top = 230 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      ILLUSTRATION
    </div>
  </div>
);

export const TUBE_SKY = { top: "#0b0f19", bottom: "#1d232e", glow: "rgba(255,220,170,0.06)" };

/** The escalator in its concrete tube, warm station light, a cool rim. */
export const EscScene: React.FC<{ children?: React.ReactNode; overlay?: React.ReactNode; esc: Omit<EscalatorProps, "H">; dof?: number; shaft?: boolean; portal?: boolean; lights?: number; f?: number; hit?: number[] }> = ({ children, overlay, esc, dof = 0.2, shaft = true, portal = false, lights = 1, f = 0, hit }) => (
  <Stage3D backdrop={TUBE_SKY} floor={false} bloom={0.55} dof={dof} blur={0.8} light={0.85} threshold={0.95} fog={{ color: "#141821", near: 18, far: 60 }} overlay={overlay}>
    <directionalLight position={[6, 24, 14]} intensity={1.3} color="#fff1dc" castShadow />
    <pointLight position={[G.x1 / 2, H / 2 + 3, 3]} intensity={90 * lights} distance={26} color="#ffdcae" />
    <pointLight position={[G.xb + 1, H + 2.5, 2.5]} intensity={45} distance={10} color="#ffe6c4" />
    <pointLight position={[G.xa - 1, 2.5, 2.5]} intensity={45} distance={10} color="#ffe6c4" />
    <hemisphereLight args={["#8aa0c8", "#1a1612", 0.5]} />
    {shaft ? <EscShaft H={H} lights={lights} portal={portal} /> : <BackWall />}
    <Escalator H={H} {...esc} f={f} hit={hit} />
    {children}
  </Stage3D>
);

/** A machine-pit / workshop back wall: ribbed panels and lamp strips, so cutaway shots never sit on empty black. */
export const BackWall: React.FC<{ z?: number; x0?: number; x1?: number; y0?: number; y1?: number; lamps?: number }> = ({ z = -2.4, x0 = -8, x1 = 28, y0 = -4, y1 = 16, lamps = 1 }) => {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const ribs = Math.floor(w / 1.6), strips = Math.floor(h / 3);
  return (
    <group>
      <mesh position={[cx, cy, z]} material={paintedMetal("#4a5361")} receiveShadow><planeGeometry args={[w, h]} /></mesh>
      {Array.from({ length: ribs }, (_, i) => (
        <mesh key={i} position={[x0 + 0.8 + i * 1.6, cy, z + 0.06]} material={paintedMetal("#353c47")}><boxGeometry args={[0.12, h, 0.12]} /></mesh>
      ))}
      {Array.from({ length: strips }, (_, i) => (
        <mesh key={`s${i}`} position={[cx, y0 + 1.5 + i * 3, z + 0.1]} material={glow("#ffd9a8", 0.35 * lamps)}><boxGeometry args={[w, 0.06, 0.04]} /></mesh>
      ))}
    </group>
  );
};

export default H;

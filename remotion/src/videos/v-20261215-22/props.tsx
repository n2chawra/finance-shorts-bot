// Shared bits for v-20261215-22 (how SpaceX's tower catches the Super Heavy booster): the night pad, the word camera,
// the tower with the booster at a given height, and the overlay tag. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { CatchTower, caughtY, cue, LaunchMount, PadGround, SHOT_SIZE, Stage3D, STAR_SKY, SuperHeavy, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

export const ARM_Y = 20;
/** the booster's base height when it hangs on the arms */
export const HANG = caughtY(ARM_Y);

/** params.camera → Camera3D keys like the kit's wordCamera, but each move is a long, gentle glide (GLIDE frames, sine
 * ease: no snap), it lands before the next word or the beat's end and parks there while the line explains. */
export const GLIDE = 40;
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
    const f0 = Math.max(c.f - 4, prev.f + 1);
    const next = list[i + 1]?.f ?? end;
    const land = Math.max(f0 + 12, Math.min(f0 + glide, next - 4, end - 10));
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: land, ...q, fov, ease: Easing.inOut(Easing.sin) });
  });
  return keys;
}

export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, anchors);
}

export const IllTag: React.FC<{ top?: number }> = ({ top = 230 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      ILLUSTRATION
    </div>
  </div>
);

export type PadProps = {
  f: number; children?: React.ReactNode; overlay?: React.ReactNode; dof?: number;
  at?: V3; tilt?: number; close?: number; armY?: number; engines?: "all" | "centre" | "none"; gimbal?: number; plume?: number; see?: number;
  centreLit?: number; outerLit?: number; pins?: number; armLit?: number; railLit?: number; boosterLit?: number; hit?: number | number[]; towerHit?: number | number[];
};

/** The night pad with the tower, the mount and the booster (base at `at`). */
export const Pad: React.FC<PadProps> = ({ f, children, overlay, dof = 0.22, at = [0, HANG, 0], tilt = 0, close = 1, armY = ARM_Y, engines = "none", gimbal = 0, plume = 1, see = 0, centreLit = 0, outerLit = 0, pins = 0, armLit = 0, railLit = 0, boosterLit = 0, hit, towerHit }) => (
  <Stage3D backdrop={STAR_SKY} floor={false} bloom={0.6} dof={dof} blur={1} light={0.9} threshold={0.95} fog={{ color: "#101a2c", near: 50, far: 160 }} overlay={overlay}>
    <directionalLight position={[16, 30, 20]} intensity={1.4} color="#e8eeff" castShadow />
    <pointLight position={[8, 6, 10]} intensity={300} distance={60} color="#ffe6c0" />
    <hemisphereLight args={["#4a5a80", "#1a1a1a", 0.45]} />
    <PadGround f={f} />
    <LaunchMount />
    <CatchTower f={f} hit={towerHit} armY={armY} close={close} armLit={armLit} railLit={railLit} truss />
    <group position={at} rotation-z={tilt}>
      <SuperHeavy f={f} hit={hit} engines={engines} gimbal={gimbal} plume={plume} see={see} centreLit={centreLit} outerLit={outerLit} pins={pins} lit={boosterLit} />
    </group>
    {children}
  </Stage3D>
);

// Shared for v-20261215-22: the hook's two camera anchors (Promise starts on the hook's last framing) and ghost landing
// legs (what Super Heavy does NOT have: Falcon-style legs, drawn see-through) hinged under the booster's base at `y`.

export const HERO: CamAnchor = { look: [-0.6, 19, 0], dir: [1, 0.16, 0.85], d: 38 };
/** close on a catch pin over its arm's rail (Pins ends here, Payoff starts here) */
export const PIN_CAM: CamAnchor = { look: [0, ARM_Y + 0.5, 1.2], dir: [0.6, 0.32, 1], d: 15 };
export const HERO_LOW: CamAnchor = { look: [-0.2, 15.2, 0], dir: [1, 0.1, 0.85], d: 30 };

export const GhostLegs: React.FC<{ y: number; unfold: number; red: number; on: number }> = ({ y, unfold, red, on }) => {
  if (on < 0.02) return null;
  const col = red > 0.5 ? "#ff5a4a" : "#9fe9ff";
  return (
    <group>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const phi = 0.08 + 0.5 * unfold;
        return (
          <group key={i} position={[Math.cos(a) * 0.95, y + 2.2, Math.sin(a) * 0.95]} rotation-y={-a}>
            <group rotation-z={phi}>
              <mesh position={[0, -1.5, 0]}>
                <boxGeometry args={[0.3, 3, 0.3]} />
                <meshBasicMaterial color={col} transparent opacity={0.85 * on} depthWrite={false} />
              </mesh>
              <mesh position={[0, -3.05, 0]}>
                <boxGeometry args={[0.8, 0.14, 0.8]} />
                <meshBasicMaterial color={col} transparent opacity={0.9 * on} depthWrite={false} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};

// Shared for v-20261215-22: steam rolling off the hot engines below the booster's base at `y`, from frame `from`:
// soft puffs that grow, rise a little and drift off sideways as they fade. Deterministic (frame only).

export const Steam: React.FC<{ f: number; from: number; y: number; k?: number }> = ({ f, from, y, k = 1 }) => {
  const on = Math.min(1, Math.max(0, (f - from) / 12)) * k;
  if (on < 0.02) return null;
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const u = (((f - from) / 75 + i / 9) % 1 + 1) % 1;
        const a = i * 2.39;
        const r = 0.6 + u * 3.4;
        return (
          <mesh key={i} position={[Math.cos(a) * r, y - 0.6 - u * 1.6 + u * u * 1.2, Math.sin(a) * r]} scale={1.1 + u * 3}>
            <sphereGeometry args={[0.6, 12, 10]} />
            <meshBasicMaterial color="#e4eaf2" transparent opacity={Math.min(0.8, 0.6 * on) * Math.sin(Math.PI * Math.min(1, u * 1.4))} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export default ARM_Y;

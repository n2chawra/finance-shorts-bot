// Shared bits for v-20261215-21 (how a Zipline drone delivers without landing): the street stage, the word camera,
// the hovering drone with its droid on the line, and the overlay tag. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, Stage3D, Suburb, Tether, wordCamera, ZIP_SKY, ZipDroid, ZipDrone, zipTetherTop, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** the drone hangs here over the hero house's doormat (not to scale: really far higher) */
export const DRONE: V3 = [0, 15, 3.0];
export const MAT: V3 = [0, 0.29, 3.0];

/** the droid's clip for a line `len` long, pushed sideways by `off` */
export const clipAt = (len: number, off: V3 = [0, 0, 0], at: V3 = DRONE): V3 => {
  const t = zipTetherTop(at);
  return [t[0] + off[0], t[1] - len + off[1], t[2] + off[2]];
};

export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, anchors);
}

/** "ILLUSTRATION", top centre, readable size (high, so the drone in the sky below it is never under it). */
export const IllTag: React.FC<{ top?: number }> = ({ top = 140 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      ILLUSTRATION
    </div>
  </div>
);

/** The street at dusk: sky, sun light, the suburb. */
export const Street: React.FC<{ children: React.ReactNode; overlay?: React.ReactNode; lights?: number; matLit?: number; matHit?: number; f: number; dof?: number }> = ({ children, overlay, lights = 0.6, matLit = 0, matHit, f, dof = 0.25 }) => (
  <Stage3D backdrop={ZIP_SKY} floor={false} bloom={0.5} dof={dof} blur={1} light={1.05} threshold={0.95} fog={{ color: "#c9b6a8", near: 45, far: 190 }} overlay={overlay}>
    <directionalLight position={[-14, 22, 18]} intensity={1.7} color="#ffe2bf" castShadow />
    <hemisphereLight args={["#bcd3ff", "#4a5a3a", 0.5]} />
    <Suburb seed="zip-st" lights={lights} matLit={matLit} matHit={matHit} f={f} />
    {children}
  </Stage3D>
);

export type RigProps = {
  f: number; at?: V3; len: number; off?: V3; sway?: number; lineLit?: number; winchLit?: number; droneLit?: number; droidLit?: number;
  droneHit?: number | number[]; hit?: number | number[]; fans?: number; thrust?: number; fin?: number; door?: number; bag?: number; push?: number; spin?: number;
};

/** The drone hovering at `at` with the droid on a line `len` below it (pushed by `off`). */
export const Rig: React.FC<RigProps> = ({ f, at = DRONE, len, off = [0, 0, 0], sway = 0, lineLit = 0, winchLit = 0, droneLit = 0, droidLit = 0, droneHit, hit, fans = 0.6, thrust = 0, fin = 0, door = 0, bag = 1, push = 0, spin = 0 }) => {
  const swing: V3 = [off[0] + sway * Math.sin(f / 19), off[1], off[2] + 0.5 * sway * Math.sin(f / 27 + 1)];
  const clip = clipAt(len, swing, at);
  const top = zipTetherTop(at);
  return (
    <group>
      <group position={at} rotation-x={0.015 * Math.sin(f / 31)}><ZipDrone f={f} hit={droneHit} lift={1} push={push} winchLit={winchLit} lit={droneLit} /></group>
      {len > 0.05 && <Tether top={top} bottom={clip} lit={lineLit} sway={0.25 * swing[0]} />}
      <group position={clip} rotation-z={-0.08 * swing[0]} rotation-x={0.06 * swing[2]}>
        <ZipDroid f={f} hit={hit} fans={fans} thrust={thrust} fin={fin} door={door} bag={bag} lit={droidLit} spin={spin} />
      </group>
    </group>
  );
};

export default DRONE;

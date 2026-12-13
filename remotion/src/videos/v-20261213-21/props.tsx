// Shared bits for v-20261213-21 (how NASA's sky crane set Perseverance down on Mars): camera anchors, the word camera,
// the hanging crane and the overlay tag. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, DescentStage, MarsRover, Ropes, ROVER_ROPE_AT, STAGE_ROPE_TOP, wordCamera, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** the crane's heights: the stage hovers at STAGE_Y while the rover hangs ROPE below it, wheels just off the dust */
export const ROPE = 4.4;
export const HANG_Y = 0.8;
export const STAGE_Y = HANG_Y + 1.3 + ROPE + 0.45;

export const ANCH: Record<string, CamAnchor> = {
  hero: { look: [0, 4.1, 0], dir: [1, 0.12, 0.78], d: 16.5 },
  ropes: { look: [0, 4.0, 0], dir: [1, 0.12, 0.78], d: 30 },
  ring: { look: [0, STAGE_Y - 0.9, 0], dir: [1, -0.12, 0.85], d: 31 },
  side: { look: [0, 3.8, 0], dir: [0.12, 0.12, 1], d: 17.5 },
  low: { look: [0, 3.4, 0], dir: [1, 0.06, 0.55], d: 18 },
  orbit: { look: [0, 0, 0], dir: [0.6, 0.35, 1], d: 18 },
  capsule: { look: [0, -2, 0], dir: [0.8, 0.2, 1], d: 21 },
  shield: { look: [0, -2.4, 0], dir: [0.7, -0.25, 1], d: 30 },
  chute: { look: [0, 1.2, 0], dir: [0.8, 0.1, 1], d: 12 },
  chuteWide: { look: [0, 8.5, 0], dir: [0.8, 0.05, 1], d: 17 },
  shell: { look: [0, 2.5, 0], dir: [0.8, 0.15, 1], d: 30 },
  shellLow: { look: [0, -1.5, 0], dir: [0.8, -0.1, 1], d: 14 },
  fall: { look: [0, -5, 0], dir: [0.8, 0.05, 1], d: 14 },
  wheels: { look: [0.2, 1.4, 0], dir: [0.55, 0.14, 1], d: 14.5 },
  wheelsClose: { look: [0.6, 0.7, 0.6], dir: [0.6, 0.15, 1], d: 17 },
  lift: { look: [0, 5.4, 0], dir: [1, 0.2, 0.7], d: 20 },
  plain: { look: [7, 2, -8], dir: [-0.66, 0.3, 0.75], d: 19 },
  rest: { look: [0, 1.0, 0], dir: [0.7, 0.3, 1], d: 11 },
};

export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor> = ANCH) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, anchors);
}

export type CraneProps = {
  f: number; stageY?: number; rope?: number; sway?: number; fire?: number; fireAt?: (i: number) => number; plume?: number;
  ringLit?: number; stageLit?: number; hit?: number | number[]; roverHit?: number | number[]; ropeLit?: number; roverLit?: number; slack?: number; cut?: number; settle?: number;
  fold?: number; mast?: number; look?: number; roverAt?: V3; stageAt?: V3; stageTilt?: number; ghost?: number;
};

/** The descent stage hovering at `stageY` with the rover hanging `rope` metres under it (or at `roverAt`). */
export const Crane: React.FC<CraneProps> = ({ f, stageY = STAGE_Y, rope = ROPE, sway = 0, fire = 1, fireAt, plume = 1.8, ringLit = 0, stageLit = 0, ropeLit = 0, roverLit = 0, slack = 0, cut = 0, settle = 0, fold = 0, mast = 0, look = 0, roverAt, stageAt, stageTilt = 0, ghost = 0, hit, roverHit }) => {
  const sx = stageAt?.[0] ?? 0, sz = stageAt?.[2] ?? 0, sy = stageAt?.[1] ?? stageY;
  const swingX = sway * Math.sin(f / 17), swingZ = 0.6 * sway * Math.sin(f / 23 + 1);
  const rover: V3 = roverAt ?? [sx + swingX, sy - 0.45 - rope - 1.3, sz + swingZ];
  const tops = STAGE_ROPE_TOP.map((t) => [t[0] + sx, t[1] + sy, t[2] + sz] as V3);
  const bottoms = ROVER_ROPE_AT.map((t) => [t[0] + rover[0], t[1] + rover[1], t[2] + rover[2]] as V3);
  return (
    <group>
      <group position={[sx, sy, sz]} rotation-z={stageTilt}>
        <DescentStage f={f} hit={hit} fire={fire} fireAt={fireAt} plume={plume} ringLit={ringLit} lit={stageLit} ghost={ghost} />
      </group>
      {rope > 0.05 && cut < 1 && <Ropes top={tops} bottom={bottoms} slack={slack} cut={cut} lit={ropeLit} />}
      {cut >= 1 && <Ropes top={bottoms.map((b) => [b[0], b[1] + 0.02, b[2]] as V3)} bottom={bottoms} />}
      <group position={rover} rotation-z={0.04 * swingX} rotation-x={-0.03 * swingZ}>
        <MarsRover f={f} hit={roverHit} settle={settle} fold={fold} mast={mast} look={look} lit={roverLit} ghost={ghost} />
      </group>
    </group>
  );
};

/** "3D RECREATION", top centre, readable size. */
export const RecTag: React.FC<{ top?: number }> = ({ top = 230 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      3D RECREATION
    </div>
  </div>
);

export default ANCH;

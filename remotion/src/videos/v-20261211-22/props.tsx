// Shared bits for v-20261211-22 (how Hovertravel's hovercraft crosses the Solent on air): camera anchors, the word
// camera, the sea and the craft. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, HOVER, Hovercraft, punch, Sea, Spray, wordCamera, type CamAnchor, type HovercraftProps, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const SKY = { top: "#3d6f9e", bottom: "#b9d3e6", glow: "rgba(255,255,255,0.08)" };
export const DUSK = { top: "#2a3f63", bottom: "#d9a57a", glow: "rgba(255,220,180,0.1)" };

export const ANCH: Record<string, CamAnchor> = {
  craft: { look: [0, 0.7, 0], dir: [1, 0.28, 0.75], d: 7.5 },
  skirt: { look: [0.6, 0.35, HOVER.W / 2], dir: [0.55, 0.12, 1], d: 5.2 },
  side: { look: [0, 0.55, 0], dir: [0.05, 0.12, 1], d: 7.2 },
  fan: { look: [HOVER.fan[0], 0.9, 0], dir: [0.35, 0.75, 1], d: 4.2 },
  stern: { look: [-2.0, 1.1, 0], dir: [-1, 0.3, 0.45], d: 4.6 },
  props: { look: [-2.0, 1.25, 0.2], dir: [-1, 0.15, 0.5], d: 5.0 },
  top: { look: [0, 0.4, 0], dir: [-0.35, 1.5, 0.45], d: 9 },
  turn: { look: [-1, 0.4, 0], dir: [-0.35, 1.5, 0.45], d: 7 },
  board: { look: [15.4, 1.5, 0], dir: [-0.3, 0.15, 1], d: 4.0 },
  board2: { look: [13.6, 1.3, 0], dir: [-0.45, 0.25, 1], d: 6.5 },
  solent: { look: [4, 0.6, 0.5], dir: [1, 0.35, 0.3], d: 9 },
  beach: { look: [9.0, 0.9, 0], dir: [-0.3, 0.3, 1], d: 7.6 },
  pad: { look: [12.5, 1.1, 0], dir: [-0.2, 0.3, 1], d: 6.5 },
  // animator (2026-12-11): pulled back so the craft stays whole and nameable in a 9:16 frame (d is the medium
  // distance: low, fanTop, skirtNear and rudderNear are used at close (x0.5), cutSide at wide (x2.1))
  hero: { look: [0.15, 0.6, 0], dir: [1, 0.3, 0.8], d: 10.5 },
  low: { look: [0.7, 0.4, 0.35], dir: [1, 0.12, 0.66], d: 16.6 },
  fanTop: { look: [HOVER.fan[0] + 0.3, 0.75, 0], dir: [0.55, 1.05, 1], d: 12.4 },
  cutSide: { look: [-0.1, 0.45, 0], dir: [0.35, 0.42, 1], d: 5.5 },
  side3q: { look: [0.25, 0.4, 0.3], dir: [0.85, 0.32, 1], d: 10 },
  skirtNear: { look: [0.9, 0.35, HOVER.W / 2], dir: [0.75, 0.24, 1], d: 12.4 },
  sternHigh: { look: [-0.7, 0.7, 0], dir: [-1, 0.8, 0.55], d: 11 },
  rudderNear: { look: [-2.1, 1.1, 0], dir: [-1, 0.55, 0.62], d: 12.8 },
  stern3q: { look: [-0.6, 0.7, 0], dir: [-1, 0.42, 0.85], d: 10.5 },
  padWide: { look: [8.4, 0.8, 0], dir: [-0.55, 0.38, 1], d: 10.5 },
  outbound: { look: [1.2, 0.6, 0], dir: [-1, 0.3, 0.8], d: 10.5 },
  shore: { look: [4.6, 0.6, 0], dir: [-0.45, 0.4, 1], d: 10.5 },
};

export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor> = ANCH) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, anchors);
}

/** The open sea, slid under a craft that stays put (`speed` world units a frame). */
export const OpenSea: React.FC<{ f: number; speed?: number; travel?: number }> = ({ f, travel }) => (
  <Sea t={f} chop={0.55} gloss={0.35} position={[-(travel ?? 0), 0, 0]} />
);

/** The craft with its spray, wrapped so it punches on hit frames. */
export const Craft: React.FC<HovercraftProps & { f: number; spray?: number; hit?: number | number[]; pos?: V3; yaw?: number; bob?: boolean }> = ({ f, spray = 1, hit, pos = [0, 0, 0], yaw = 0, bob = true, ...c }) => {
  const s = 1 + 0.03 * punch(f, hit);
  const y = bob ? 0.025 * Math.sin(f / 9) : 0;
  return (
    <group position={[pos[0], pos[1] + y, pos[2]]} rotation-y={yaw} scale={[s, s, s]}>
      <group rotation-z={bob ? 0.01 * Math.sin(f / 13) : 0} rotation-x={bob ? 0.012 * Math.sin(f / 11) : 0}>
        <Hovercraft {...c} />
        <Spray k={spray} t={f} />
      </group>
    </group>
  );
};

export default ANCH;

/** "3D RECREATION", top centre, readable size (the kit's Tag is small print). */
export const RecTag: React.FC<{ top?: number }> = ({ top = 230 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      3D RECREATION
    </div>
  </div>
);

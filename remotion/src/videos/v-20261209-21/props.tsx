// Shared bits for v-20261209-21 (the filter a security camera pulls off its sensor at night): skies, camera anchors,
// the word camera helper, and the phone showing the camera's live picture (DOM). Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { camWorld, cue, SCAM, wordCamera, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Mix two #rrggbb colours, quantised to 8 steps so the backdrop texture is rebuilt only a few times. */
export function mix(a: string, b: string, k: number): string {
  const q = Math.round(Math.min(1, Math.max(0, k)) * 8) / 8;
  const A = hex(a), B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i]! - v) * q).toString(16).padStart(2, "0")).join("");
}
export const SKY = {
  sunset: { top: "#3b3466", bottom: "#e0844f" },
  dusk: { top: "#121834", bottom: "#4a3d5e" },
  night: { top: "#05070f", bottom: "#0c1124" },
  studio: { top: "#151a2c", bottom: "#04050a" },
};
export const sky = (a: { top: string; bottom: string }, b: { top: string; bottom: string }, k: number) =>
  ({ top: mix(a.top, b.top, k), bottom: mix(a.bottom, b.bottom, k), glow: "rgba(120,170,255,0.08)" });

export const FILTER: V3 = camWorld([0, 0, SCAM.filterZ]);
export const SENSOR: V3 = camWorld([0, 0, SCAM.sensorZ]);
export const RING: V3 = camWorld([0, 0, SCAM.front]);
export const LED0: V3 = camWorld([Math.cos(0.26) * SCAM.ledR, Math.sin(0.26) * SCAM.ledR, SCAM.front + 0.05]);

export const ANCH: Record<string, CamAnchor> = {
  cam: { look: [0, 2.9, 0.4], dir: [0.75, -0.02, 0.66], d: 4.6 },
  inside: { look: [0, 2.95, 0.5], dir: [1, 0.2, 0.15], d: 4.4 },
  sensor: { look: [0, 2.98, 0.4], dir: [1, 0.25, 0.25], d: 3.4 },
  ring: { look: [0.1, 2.88, 1.0], dir: [0.3, 0.05, 1], d: 3.2 },
  yard: { look: [-0.6, 2.0, 2.2], dir: [0.5, 0.35, -0.8], d: 6 },
  beam: { look: [-0.6, 1.8, 2.5], dir: [0.5, 0.4, -0.8], d: 6.5 },
  cat: { look: [0.6, 0.8, 4.8], dir: [0.25, 0.3, -0.92], d: 4.6 },
  pixels: { look: [0, 0, 0.3], dir: [0.15, 0.8, 0.6], d: 6 },
  spectrum: { look: [1.0, 3.35, 1.0], dir: [0.2, 0.05, 1], d: 3.8 },
};

/** params.camera → Camera3D keys, the word frames read from the beat's spoken words. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, ANCH);
}

/** The cat's walk across the yard: position for u 0..1 and its stride phase. */
export const catAt = (u: number): V3 => [0.1 + 2.4 * u, 0, 5.0 - 0.6 * u];

/** A phone (DOM, left of the frame) showing the camera's live picture of the yard: `k` 0..1 rises it in, `dark`
 * 0..1 dims the colour picture to black, `ir` 0..1 turns it to the bright black-and-white night picture, `cat` 0..1
 * where the cat is on its walk (negative: no cat), `badge` 0..1 the night-mode badge. */
export const PhoneFeed: React.FC<{ k: number; dark?: number; ir?: number; cat?: number; badge?: number; noise?: number }> = ({ k, dark = 0, ir = 0, cat = -1, badge = 0, noise = 0 }) => {
  if (k <= 0.01) return null;
  const W = 430, H = 780, x = 70, y = 330;
  const filter = ir > 0.02
    ? `grayscale(1) brightness(${(0.12 + 1.15 * ir).toFixed(2)}) contrast(1.15)`
    : `brightness(${(1 - 0.93 * dark).toFixed(2)})`;
  const cx = 60 + 300 * Math.max(0, cat);
  const dots = Array.from({ length: 40 }, (_, i) => [((i * 97) % 380) + 10, ((i * 53 + (Math.round(noise * 7) * 31)) % 600) + 10]);
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - k) * 260, width: W, height: H, opacity: Math.min(1, k * 1.6), borderRadius: 56, background: "#0b0d12",
      border: "6px solid #3a3f4c", boxShadow: "0 30px 60px rgba(0,0,0,0.6)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 18, top: 110, width: W - 48, height: H - 220, borderRadius: 18, overflow: "hidden", filter }}>
        <svg viewBox="0 0 400 600" width="100%" height="100%" preserveAspectRatio="none">
          <defs>
            <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fb2ff" /><stop offset="1" stopColor="#ffd2a0" /></linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="260" fill="url(#skyg)" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 29} y={170 - (i % 3) * 3} width="26" height="110" fill="#8a5a3a" />)}
          <rect x="0" y="260" width="400" height="340" fill="#3f8a3a" />
          <polygon points="150,600 250,600 215,260 195,260" fill="#b7ad9c" />
          <rect x="300" y="300" width="60" height="70" rx="8" fill="#c0412f" />
          {cat >= 0 && (
            <g transform={`translate(${cx},420)`}>
              <ellipse cx="0" cy="0" rx="44" ry="20" fill={ir > 0.02 ? "#f2f2f2" : "#7d8290"} />
              <circle cx="44" cy="-14" r="16" fill={ir > 0.02 ? "#f2f2f2" : "#7d8290"} />
              <polygon points="34,-26 40,-44 46,-28" fill={ir > 0.02 ? "#f2f2f2" : "#7d8290"} />
              <polygon points="46,-26 54,-42 56,-24" fill={ir > 0.02 ? "#f2f2f2" : "#7d8290"} />
              <rect x="-30" y="12" width="8" height="26" fill="#6d727f" /><rect x="24" y="12" width="8" height="26" fill="#6d727f" />
              <path d="M -44 -4 Q -70 -40 -58 -60" stroke="#7d8290" strokeWidth="7" fill="none" />
            </g>
          )}
        </svg>
        {noise > 0.02 && dark > 0.6 && (
          <svg viewBox="0 0 400 600" width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0 }}>
            {dots.map(([a, b], i) => <rect key={i} x={a} y={b} width="4" height="4" fill="#9aa3b5" opacity={0.5} />)}
          </svg>
        )}
      </div>
      <div style={{ position: "absolute", left: 30, top: 34, fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 46, color: "#ff4d5a" }}>● LIVE</div>
      {badge > 0.01 && (
        <div style={{ position: "absolute", left: 30, top: H - 100, padding: "4px 18px", borderRadius: 14, background: "#1d2230", fontFamily: "Poppins, sans-serif", fontWeight: 700,
          fontSize: 46, color: "#e8ecf5", opacity: badge, transform: `scale(${0.7 + 0.3 * badge})` }}>NIGHT MODE</div>
      )}
    </div>
  );
};

export default PhoneFeed;

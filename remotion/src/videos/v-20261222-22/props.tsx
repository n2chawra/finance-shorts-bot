// Shared bits for v-20261222-22 (why a Canon EOS-1D X Mark III shoots faster when its mirror stays up): the dark studio
// with the cut-open DSLR standing on its reflective floor, the camera anchors (the mirror, the mirror box, the
// sub-mirror, the floor of the box, the eyepiece, the shutter pulled out, the top screen, the back screen, the whole
// body), the mirror's up-shoot-down cycle, the word camera and the overlay tag. Geometry only: no figures here.
import React, { useMemo } from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, dslrPt, DslrCamera, sprintCanvas, Motes, Stage3D, wordCamera, type CamAnchor, type CamKey, type DslrProps, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** The camera anchors (world units). Every one looks from the cut side (+z), a little from the front so the lens and
 * the mirror's silvered face read. */
export const A: Record<string, CamAnchor> = {
  mirror: { look: dslrPt(18, 3, -4), dir: [0.45, 0.22, 1], d: 12 },
  box: { look: dslrPt(10, 6, -4), dir: [0.45, 0.2, 1], d: 7.6 },
  sub: { look: dslrPt(13, 0, -4), dir: [0.55, -0.05, 1], d: 7.2 },
  floor: { look: dslrPt(14, -14, -4), dir: [0.45, 0.4, 1], d: 7.4 },
  /** the eyepiece with the prism and the top of the mirror box in frame (close = 7 units: eyecup to mirror, whole) */
  finder: { look: dslrPt(-6, 24, -2), dir: [-0.22, 0.28, 1], d: 14 },
  body: { look: dslrPt(30, -20, 0), dir: [0.5, 0.22, 1], d: 13.5 },
  /** the whole camera at "wide" (2.1 x d) */
  whole: { look: dslrPt(30, -24, 0), dir: [0.55, 0.25, 1], d: 7 },
  top: { look: dslrPt(-2, 36, -36), dir: [0.3, 0.9, 1], d: 7.5 },
  /** three-quarter from behind on the cut side: the whole back screen and, through the cut, the mirror box */
  back: { look: dslrPt(-24, -8, -22), dir: [-0.8, 0.22, 0.75], d: 17 },
  /** the shutter in place, from the cut side a little ahead */
  shutterIn: { look: dslrPt(8, 2, -4), dir: [0.6, 0.2, 1], d: 7.4 },
  /** the shutter and sensor pulled out of the cut, face on */
  shutter: { look: dslrPt(14, 2, 58), dir: [0.5, 0.16, 0.95], d: 18 },
};

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks). */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = A): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const keys = wordCamera(p.beat.events, cams, anchors);
  // calmer moves (owner: "jerk screen moves"): each move still starts on its word, but glides in over up to 40 frames
  // (never past 4 frames before the next word's move)
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + 40, next !== undefined ? next - 4 : start.f + 40));
    // the last move lands inside the beat (the loop's last frame is the hook's first)
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

/** The hook's slow slapping (frame 0 is mid-swing up): its cycle starts `from` frames before frame 0, `period` long.
 * The loop's last frames ease the mirror up to the hook's frame-0 angle. */
export const HOOK_CYCLE = { from: -3, period: 28 } as const;

/** One up-shoot-down cycle of the mirrors and the shutter, `period` frames long, from frame `from`: the mirrors flip
 * up, the first curtain drops, the second follows, the mirrors drop back with a small bounce while the curtains are
 * wound back. 0 before `from`. */
export function cycle(f: number, from: number, period: number): { mirror: number; first: number; second: number; expose: number } {
  if (f < from) return { mirror: 0, first: 0, second: 0, expose: 0 };
  const p = ((f - from) % period) / period;
  const e = Easing.inOut(Easing.cubic);
  const seg = (a: number, b: number) => (p <= a ? 0 : p >= b ? 1 : e((p - a) / (b - a)));
  const upK = seg(0, 0.22);
  const downK = seg(0.6, 0.78);
  const bounce = p > 0.78 && p < 0.95 ? 0.09 * Math.sin(((p - 0.78) / 0.17) * Math.PI) : 0;
  const mirror = Math.max(0, upK - downK) + bounce;
  const first = seg(0.26, 0.36) * (1 - seg(0.62, 0.8));
  const second = seg(0.36, 0.46) * (1 - seg(0.62, 0.8));
  const expose = p > 0.27 && p < 0.5 ? 1 : 0;
  return { mirror, first, second, expose };
}

/** The dark studio, the camera on its floor, the light rig. */
/** `cyan` scales the cyan fill light (its highlight on the silvered mirror blooms into a glare on some close views). */
export const DslrStage: React.FC<{ f: number; cam: DslrProps; hit?: number[]; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; tint?: string; light?: number; cyan?: number; bloom?: number }> = ({
  f, cam, hit, overlay, children, dof = 0.35, tint = "#0f1830", light = 1, cyan = 1, bloom = 0.75,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: tint, bottom: "#03050a", glow: "rgba(56,225,255,0.05)" }} floor={{ y: 0, reflect: true, grid: true }} bloom={bloom} dof={dof} blur={0.7} light={light} threshold={0.92} overlay={overlay}>
      <directionalLight position={[5, 10, 9]} intensity={2.4} color="#eef2ff" castShadow />
      <pointLight position={[-4, 6, 6]} intensity={46 * cyan} distance={24} color="#5fd2ff" />
      <pointLight position={[6, 3, 5]} intensity={34} distance={22} color="#ffc08a" />
      <pointLight position={[1, 4, -5]} intensity={24} distance={18} color="#8fa8ff" />
      <hemisphereLight args={["#6b7ca6", "#121316", 0.55]} />
      <Motes f={f} spec={{ c: [0.8, 3, -3], r0: 6, r1: 14, size: 0.07, n: 90, color: "#7fb8ff" }} />
      <DslrCamera f={f} beamStyle="soft" exposeGlow={0.3} {...cam} hit={hit} />
      {children}
    </Stage3D>
  </Freeze>
);

/** What your eye sees in the eyepiece, as an inset top right, under the tag (2D, over the stage): the scene through the viewfinder
 * frame, bright when the mirror sends the light up, black when it is up. `view` 0 black .. 1 bright; `k` 0..1 brings
 * it in (scale and fade). */
export const EyeView: React.FC<{ view: number; k?: number; caption?: boolean }> = ({ view, k = 1, caption = true }) => {
  const src = useMemo(() => sprintCanvas(0.35, 0).toDataURL("image/jpeg", 0.85), []);
  if (k <= 0.01) return null;
  const v = Math.max(0, Math.min(1, view));
  return (
    <div style={{ position: "absolute", right: 150, top: 250, width: 340, opacity: Math.min(1, k * 1.4), transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: "100% 0" }}>
      <div style={{ position: "relative", width: 340, height: 255, borderRadius: 36, overflow: "hidden", border: "6px solid #1b1d22", boxShadow: "0 0 0 3px rgba(255,255,255,0.25), 0 18px 40px rgba(0,0,0,0.55)", background: "#000" }}>
        <img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${(0.08 + 0.92 * v).toFixed(3)})` }} />
        {/* the viewfinder's frame lines */}
        <div style={{ position: "absolute", inset: 26, border: `3px solid rgba(255,255,255,${(0.55 * v).toFixed(3)})`, borderRadius: 12 }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${(0.55 + 0.4 * (1 - v)).toFixed(3)}) 100%)` }} />
      </div>
      {caption && <div style={{ marginTop: 10, fontFamily: "Poppins, sans-serif", textAlign: "right", fontSize: 44, fontWeight: 700, color: v > 0.15 ? "#ffe6a8" : "#8a8f9a", letterSpacing: 1, textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>
        YOUR VIEW
      </div>}
    </div>
  );
};

/** The "ILLUSTRATION" tag, top right under the corner logo's row (the labels use the top middle). */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    ILLUSTRATION
  </div>
);

export default IllTag;

// The Mars Climate Orbiter Short's shared world (Archive Rebuild look: warm archive paper for the flat and doc
// inserts, a lit 3D Mars in black space for the reconstruction):
//   - MarsScene: Mars (seeded surface) with its haze shell under the orbiter, the stars behind;
//   - PathTube / PathDots: the orbiter's real approach (a solid tube that draws on, red once it is the failure)
//     and the planned one (dashed dots, pale);
//   - Shot3D / Flat: the beat wrappers (one stage, the look, the honesty tag, the grain);
//   - DateCaption, Tag, Readout: the mono captions and readouts over a 3D shot.
// Machines and places only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { Atmosphere, DisasterStage, Planet, Starfield, trackCurve, TrackDots, TrackTube, type V3 } from "../../three/index";

export const curve = trackCurve;
export const PathTube = TrackTube;
export const PathDots = TrackDots;
import { DisasterLookProvider, LookBackground, Texture, HonestyTag as FlatTag } from "../../disaster/index";

export const RECIPE = "archive-rebuild" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const AMBER = "#ffb23e", RED = "#ff3b30", CREAM = "#f0e4c8", TEAL = "#6fb3a8", PAPER = "#e9dcc0", INK = "#2b2418";
export const k01 = (x: number) => Math.max(0, Math.min(1, x));
const q = (x: number, n = 40) => Math.round(k01(x) * n) / n;

// Mars sits below and ahead of the orbiter: its top (the limb) is near y = MARS_TOP.
export const MARS_R = 34;
export const MARS_C: V3 = [4, -40.5, -12];
export const MARS_TOP = MARS_C[1] + MARS_R;

/** The approach paths (world units): the planned one passes high, the real one sinks into the haze. */
export const PLANNED: V3[] = [[-16, 3.2, 2], [-8, 2.6, 0.6], [0, 2.2, 0], [8, 2.0, -1.5], [16, 2.2, -4]];
export const REAL: V3[] = [[-16, 1.6, 2], [-8, 0.9, 0.6], [0, 0, 0], [6, -2.6, -1.2], [12, -5.7, -3.6]];

/** Where the orbiter is on the real path at u (0..1). */
export const onReal = (u: number): V3 => { const p = trackCurve(REAL).getPoint(k01(u)); return [p.x, p.y, p.z]; };

/** Mars, its haze, the stars and the sun's light. */
export const MarsScene: React.FC<{ t: number; haze?: number; spin?: number }> = ({ t, haze = 0.5, spin = 0 }) => (
  <group>
    <Starfield t={t} seed="mco-stars" />
    <Planet at={MARS_C} radius={MARS_R} spin={0.6 + spin + t * 0.0004} seed="mco-mars" cap={false} />
    <Atmosphere at={MARS_C} radius={MARS_R} thickness={0.035} color="#ff9a5a" k={haze} />
    <Atmosphere at={MARS_C} radius={MARS_R} thickness={0.012} color="#ffc28a" k={haze * 0.7} />
  </group>
);

/** Space dust drifting over a shot: coarse fractal noise, screen-blended, so black space has depth in it
 * instead of one flat colour. Seeded and a pure function of the frame. */
export const Dust: React.FC<{ f: number; k?: number; tint?: [number, number, number] }> = ({ f, k = 1, tint = [0.62, 0.42, 0.3] }) => (
  <svg data-probe="skip" viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.6 * k }}>
    <defs>
      <filter id="mco-dust" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.007" numOctaves={4} seed={7} />
        <feColorMatrix values={`0 0 0 0 ${tint[0]}  0 0 0 0 ${tint[1]}  0 0 0 0 ${tint[2]}  0 0 0 1.1 -0.3`} />
      </filter>
    </defs>
    <rect x={-300 + ((f * 0.6) % 300)} y={0} width={1680} height={1920} filter="url(#mco-dust)" />
  </svg>
);

/** A 3D beat: the frame frozen into the stage, black space, a warm sun, the honesty tag and any overlay. */
export const Shot3D: React.FC<{ f: number; children: React.ReactNode; overlay?: React.ReactNode; tag?: string; dof?: number }> = ({
  f, children, overlay, tag = "reconstruction", dof = 0.6,
}) => (
  <Freeze frame={f}>
    <DisasterStage look="chalk" backdrop={{ top: "#07080c", bottom: "#020203", glow: "rgba(255,150,90,0.05)" }} floor={false} light={0.45} threshold={0.95} dof={dof} bloom={0.8} vignette={0.6} shadowBox={6}
      overlay={<DisasterLookProvider value={RECIPE}><AbsoluteFill style={{ pointerEvents: "none" }}><Dust f={f} />{overlay}<FlatTag t={f} tag={tag} at={0} /></AbsoluteFill></DisasterLookProvider>}>
      <ambientLight intensity={0.12} color="#8a90a8" />
      <directionalLight position={[-9, 6, 7]} intensity={1.5} color="#fff1dc" castShadow />
      <directionalLight position={[8, -2, -6]} intensity={0.35} color="#ff9a6a" />
      {children}
    </DisasterStage>
  </Freeze>
);

/** A flat or doc beat on archive paper: the backdrop, the drawing, the grain and an honesty tag. */
export const Flat: React.FC<{ t: number; children: React.ReactNode; tag?: string }> = ({ t, children, tag = "principle" }) => (
  <DisasterLookProvider value={RECIPE}>
    <AbsoluteFill>
      <LookBackground />
      <svg data-probe="skip" viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke="rgba(240,228,200,0.10)" strokeWidth={3} />)}
        {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke="rgba(240,228,200,0.10)" strokeWidth={3} />)}
      </svg>
      <Dust f={t} k={0.7} tint={[0.5, 0.45, 0.36]} />
      {children}
      <Texture t={t} />
      {tag ? <FlatTag t={t} tag={tag} at={0} /> : null}
    </AbsoluteFill>
  </DisasterLookProvider>
);

/** A mono caption box that types on from frame `at`. */
export const Tag: React.FC<{ t: number; at: number; text: string; x: number; y: number; color?: string; size?: number; align?: "left" | "center" | "right"; w?: number }> = ({
  t, at, text, x, y, color = CREAM, size = 48, align = "left", w = 700,
}) => {
  if (t < at) return null;
  const n = at <= 0 ? text.length : Math.floor((t - at) * 2);
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, pointerEvents: "none" }}>
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 4, color, background: "rgba(8,8,10,0.76)", padding: "8px 20px", borderLeft: `6px solid ${color}` }}>
        {text.slice(0, Math.max(1, n))}
      </span>
    </div>
  );
};

/** The dated mono caption under a big title. */
export const DateCaption: React.FC<{ t: number; title: string; line: string; lineAt: number; top?: number }> = ({ t, title, line, lineAt, top = 300 }) => {
  const n = t < lineAt ? 0 : Math.floor((t - lineAt) * 2);
  return (
    <div style={{ position: "absolute", left: 40, right: 170, top, textAlign: "center", pointerEvents: "none" }}>
      <div style={{ fontFamily: ANTON, fontSize: 92, lineHeight: 1.05, color: CREAM, letterSpacing: 2, textShadow: "0 6px 24px rgba(0,0,0,0.8)" }}>{title}</div>
      {n > 0 ? (
        <div style={{ display: "inline-block", marginTop: 14, fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 4, color: CREAM,
          background: "rgba(8,8,10,0.76)", padding: "8px 22px", borderLeft: `6px solid ${AMBER}` }}>{line.slice(0, n)}</div>
      ) : null}
    </div>
  );
};

/** A big figure readout with a mono caption. */
export const Readout: React.FC<{ value: string; caption: string; top?: number; k?: number; color?: string }> = ({ value, caption, top = 520, k = 1, color = CREAM }) => (
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: 40, right: 170, top, textAlign: "center", opacity: k, transform: `scale(${0.85 + 0.15 * k})`, pointerEvents: "none" }}>
      <div style={{ fontFamily: ANTON, fontSize: 170, lineHeight: 1, color, textShadow: "0 8px 30px rgba(0,0,0,0.85)" }}>{value}</div>
      <div style={{ display: "inline-block", marginTop: 12, fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 4, color: CREAM, background: "rgba(8,8,10,0.76)", padding: "6px 20px" }}>{caption}</div>
    </div>
  )
);

/** Height above the surface of a point (world units). */
const above = (p: V3) => Math.hypot(p[0] - MARS_C[0], p[1] - MARS_C[1], p[2] - MARS_C[2]) - MARS_R;
/** The survival limit drawn along under the real path, at the height the real path has at u = CROSS: the orbiter is
 * above it until then and under it after. */
export const CROSS = 0.8;
export const LIMIT: V3[] = (() => {
  const h = above(onReal(CROSS));
  return Array.from({ length: 9 }, (_, i) => {
    const p = onReal(0.3 + (i / 8) * 0.7);
    const d = Math.hypot(p[0] - MARS_C[0], p[1] - MARS_C[1], p[2] - MARS_C[2]);
    const k = (MARS_R + h) / d;
    return [MARS_C[0] + (p[0] - MARS_C[0]) * k, MARS_C[1] + (p[1] - MARS_C[1]) * k, MARS_C[2] + (p[2] - MARS_C[2]) * k] as V3;
  });
})();
/** The survival limit as a red line under the path, drawn on to `k`. */
export const LimitLine: React.FC<{ k: number }> = ({ k }) => <TrackTube pts={LIMIT} k={k} color="#ff2a1f" r={0.1} solid />;

/** The survival limit round Mars: a thin red ring just above the haze, drawn on to `k`. */
export const SurvivalRing: React.FC<{ k: number }> = ({ k }) =>
  k <= 0.01 ? null : (
    <mesh position={MARS_C} rotation={[Math.PI / 2 - 0.35, 0, 0]} userData={{ noClip: true }}>
      <torusGeometry args={[MARS_R * 1.022, 0.035, 8, 220, Math.PI * 2 * q(k)]} />
      <meshBasicMaterial color="#ff3b30" toneMapped={false} />
    </mesh>
  );

export default MarsScene;

// The Schoharie Creek Bridge Short's shared world (Storm Weather look: a grey, rainy spring flood):
//   - Bridge: the Thruway bridge, five steel-girder spans on concrete frame piers (two columns, a cap, a tie beam, a
//     plinth wall on a wide spread-footing slab), each pier at x = PIER_X[i]; spans can fold down (`drop`);
//   - Footing / Stones / Bed: the slab under a pier, the ring of heavy stones around it and the creek bed, with a
//     hollow that grows under the slab (`scour` 0..1);
//   - Flood: the brown flood water flowing along +z (a surface with moving foam streaks, and an under-water volume);
//   - Banks: the valley banks either side with trees; Car: a car with headlights on the deck;
//   - Shot3D / Flat: the beat wrappers (one stage, the look, the honesty tag, haze);
//   - Tag, DateCaption: the mono captions over a shot.
// Machines, places and faceless figures only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { DisasterStage, glow, mat, Rain, rnd, type V3 } from "../../three/index";
import { DisasterLookProvider, LookBackground, Texture, HonestyTag as FlatTag } from "../../disaster/index";

export const RECIPE = "storm-weather" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const AMBER = "#ff9d2e", RED = "#ff3b30", CREAM = "#f2f4f5", MUD = "#6b5236", STEEL = "#4f6a7d";
export const k01 = (x: number) => Math.max(0, Math.min(1, x));
const q = (x: number, n = 20) => Math.round(k01(x) * n) / n;

// geometry (1 unit ≈ 7.6 m): five spans along x, water surface at y = 0, creek bed at BED, deck at DECK
export const SPAN = 3.2, DECK = 3.3, BED = -1.1, WIDTH = 2.0;
export const PIER_X = [-8, -4.8, -1.6, 1.6, 4.8, 8]; // abutment, pier 1..4, abutment
export const P3 = PIER_X[3]!, P2 = PIER_X[2]!;
const SLAB = { w: 1.3, d: 2.9, h: 0.26 }; // the spread footing (x, z, height)
const SLAB_TOP = BED + 0.1;

/** Haze drifting over a shot (coarse fractal noise, screen-blended). */
export const Haze: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => (
  <svg data-probe="skip" viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.45 * k }}>
    <defs>
      <filter id="sch-haze" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves={4} seed={31} />
        <feColorMatrix values="0 0 0 0 0.62  0 0 0 0 0.66  0 0 0 0 0.7  0 0 0 1.1 -0.3" />
      </filter>
    </defs>
    <rect x={-300 + ((f * 0.8) % 300)} y={0} width={1680} height={1920} filter="url(#sch-haze)" />
  </svg>
);

/** A 3D beat: the frame frozen into the stage, the storm look, the honesty tag and any overlay. */
export const Shot3D: React.FC<{ f: number; children: React.ReactNode; overlay?: React.ReactNode; tag?: string; dof?: number; haze?: number; under?: boolean }> = ({
  f, children, overlay, tag = "reconstruction", dof = 0.4, haze = 1, under = false,
}) => (
  <Freeze frame={f}>
    <DisasterStage look="storm" backdrop={under ? { top: "#4a3c2a", bottom: "#1a140c", glow: "rgba(255,160,80,0.08)" } : { top: "#56616b", bottom: "#1c2329", glow: "rgba(255,200,150,0.06)" }}
      floor={false} dof={dof} shadowBox={10}
      fog={under ? { color: "#3b2f20", near: 6, far: 24 } : { color: "#3c454d", near: 12, far: 55 }}
      overlay={<DisasterLookProvider value={RECIPE}><AbsoluteFill style={{ pointerEvents: "none" }}><Haze f={f} k={haze} />{overlay}<FlatTag t={f} tag={tag} at={-30} /></AbsoluteFill></DisasterLookProvider>}>
      <ambientLight intensity={under ? 0.55 : 0.45} color={under ? "#c8a27a" : "#b8c4cf"} />
      <directionalLight position={[-7, 9, 6]} intensity={1.0} color="#e8eef2" castShadow />
      <directionalLight position={[6, 3, -8]} intensity={0.35} color="#ffb070" />
      {children}
    </DisasterStage>
  </Freeze>
);

/** A flat beat in the Storm Weather look: the backdrop, the drawing, the grain and an honesty tag. */
export const Flat: React.FC<{ t: number; children: React.ReactNode; tag?: string }> = ({ t, children, tag = "principle" }) => (
  <DisasterLookProvider value={RECIPE}>
    <AbsoluteFill>
      <LookBackground />
      <Haze f={t} k={0.5} />
      {children}
      <Texture t={t} />
      {tag ? <FlatTag t={t} tag={tag} at={-30} /> : null}
    </AbsoluteFill>
  </DisasterLookProvider>
);

const concrete = () => mat("clay", "#a7a59c", { roughness: 0.85 });
const concreteDark = () => mat("clay", "#7f7c73", { roughness: 0.9 });
const steel = () => mat("brushed", STEEL, { roughness: 0.55, metalness: 0.6 });

/** One concrete frame pier: slab (footing) → plinth wall → two columns → tie beam → cap. Origin at the slab's centre top. */
export const Pier: React.FC<{ hot?: number; slab?: boolean }> = ({ hot = 0, slab = true }) => {
  const top = DECK - 0.42 - SLAB_TOP;
  const glowK = q(hot);
  const slabMat = glowK > 0.02 ? mat("clay", "#c98a3a", { emissive: AMBER, emissiveIntensity: 0.9 * glowK, roughness: 0.8 }) : concrete();
  return (
    <group>
      {slab ? <mesh position={[0, -SLAB.h / 2, 0]} material={slabMat} castShadow receiveShadow><boxGeometry args={[SLAB.w, SLAB.h, SLAB.d]} /></mesh> : null}
      {/* plinth wall, rounded nose upstream (-z) */}
      <mesh position={[0, 0.45, 0]} material={concreteDark()} castShadow receiveShadow><boxGeometry args={[0.55, 0.9, 2.2]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.45, s * 1.1]} material={concreteDark()} castShadow><cylinderGeometry args={[0.275, 0.275, 0.9, 20]} /></mesh>
      ))}
      {/* two columns, tie beam, cap */}
      {[-0.62, 0.62].map((z) => (
        <mesh key={z} position={[0, 0.9 + (top - 0.9) / 2, z]} material={concrete()} castShadow receiveShadow><boxGeometry args={[0.36, top - 0.9, 0.36]} /></mesh>
      ))}
      <mesh position={[0, 0.9 + (top - 0.9) * 0.5, 0]} material={concrete()} castShadow><boxGeometry args={[0.3, 0.22, 1.3]} /></mesh>
      <mesh position={[0, top + 0.11, 0]} material={concrete()} castShadow receiveShadow><boxGeometry args={[0.6, 0.26, WIDTH + 0.2]} /></mesh>
      {/* stains: the high-water marks */}
      <mesh position={[0.28, 1.0 - SLAB_TOP + 0.2, 0]} material={mat("clay", "#5d5546")}><boxGeometry args={[0.005, 0.18, 2.2]} /></mesh>
    </group>
  );
};

/** One deck span (local x 0 → SPAN at deck height 0): slab, lane lines, parapets, four steel girders under it. */
export const Span: React.FC<{ hot?: number }> = ({ hot = 0 }) => {
  const gm = hot > 0.02 ? mat("brushed", "#b0583a", { emissive: RED, emissiveIntensity: 0.6 * q(hot), roughness: 0.5, metalness: 0.5 }) : steel();
  return (
    <group>
      <mesh position={[SPAN / 2, 0, 0]} material={mat("clay", "#8e8f8b")} castShadow receiveShadow><boxGeometry args={[SPAN - 0.03, 0.12, WIDTH]} /></mesh>
      <mesh position={[SPAN / 2, 0.062, 0]} material={mat("white", "#e8e2c8")}><boxGeometry args={[SPAN - 0.1, 0.004, 0.035]} /></mesh>
      <mesh position={[SPAN / 2, 0.062, -0.5]} material={mat("white", "#d9d4c0")}><boxGeometry args={[SPAN - 0.1, 0.004, 0.02]} /></mesh>
      <mesh position={[SPAN / 2, 0.062, 0.5]} material={mat("white", "#d9d4c0")}><boxGeometry args={[SPAN - 0.1, 0.004, 0.02]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[SPAN / 2, 0.14, s * (WIDTH / 2 - 0.05)]} material={steel()} castShadow><boxGeometry args={[SPAN - 0.04, 0.05, 0.05]} /></mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[0.15 + i * (SPAN - 0.3) / 8, 0.09, s * (WIDTH / 2 - 0.05)]} material={steel()}><boxGeometry args={[0.03, 0.1, 0.03]} /></mesh>
          ))}
        </group>
      ))}
      {[-0.75, -0.25, 0.25, 0.75].map((z) => (
        <group key={z} position={[SPAN / 2, -0.26, z]}>
          <mesh material={gm} castShadow><boxGeometry args={[SPAN - 0.06, 0.38, 0.04]} /></mesh>
          <mesh position={[0, -0.19, 0]} material={gm} castShadow><boxGeometry args={[SPAN - 0.06, 0.035, 0.16]} /></mesh>
          <mesh position={[0, 0.17, 0]} material={gm}><boxGeometry args={[SPAN - 0.06, 0.03, 0.14]} /></mesh>
        </group>
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[0.2 + i * (SPAN - 0.4) / 4, -0.3, 0]} material={steel()}><boxGeometry args={[0.03, 0.22, 1.5]} /></mesh>
      ))}
    </group>
  );
};

/** The whole bridge. `piers[i]` (index into PIER_X) {drop 0..1, tilt rad, hot}; `spans[i]` (i = 0..4) {fold 0..1, hinge "left"|"right", hot}. */
export type PierState = { drop?: number; tilt?: number; hot?: number };
export type SpanState = { fold?: number; hinge?: "left" | "right"; hot?: number; gone?: boolean };
export const Bridge: React.FC<{ piers?: Record<number, PierState>; spans?: Record<number, SpanState> }> = ({ piers = {}, spans = {} }) => (
  <group>
    {PIER_X.map((x, i) => {
      if (i === 0 || i === PIER_X.length - 1) {
        return (
          <mesh key={i} position={[x + (i === 0 ? -0.6 : 0.6), (DECK - 0.4 + BED) / 2 + 0.4, 0]} material={concreteDark()} castShadow receiveShadow>
            <boxGeometry args={[1.6, DECK - BED + 0.4, WIDTH + 0.6]} />
          </mesh>
        );
      }
      const st = piers[i] ?? {};
      const drop = st.drop ?? 0;
      return (
        <group key={i} position={[x, SLAB_TOP - 2.6 * drop, 0]} rotation-z={st.tilt ?? 0}>
          <Pier hot={st.hot} />
        </group>
      );
    })}
    {[0, 1, 2, 3, 4].map((i) => {
      const st = spans[i] ?? {};
      if (st.gone) return null;
      const x0 = PIER_X[i]!, fold = st.fold ?? 0;
      const right = st.hinge === "right";
      const ang = fold * Math.atan2(DECK - 0.1, SPAN) * 1.05;
      return (
        <group key={i} position={[right ? x0 + SPAN : x0, DECK, 0]} rotation-z={right ? ang : -ang}>
          <group position={[right ? -SPAN : 0, -fold * fold * 0.4, 0]}><Span hot={st.hot} /></group>
        </group>
      );
    })}
  </group>
);

/** The ring of heavy stones around a pier's slab (local to the slab's centre top). `left` 0..1 of them still there:
 * the upstream ones (-z) go first, rolling away downstream (+z) as `wash` goes 0 → 1. */
export const Stones: React.FC<{ left?: number; wash?: number; seed?: string; lit?: number }> = ({ left = 1, wash = 0, seed = "rip", lit = 0 }) => {
  const n = 34;
  const stone = lit > 0.02 ? mat("clay", "#9a9a90", { emissive: "#ffd28a", emissiveIntensity: 0.35 * q(lit), roughness: 0.95 }) : mat("clay", "#8a8a82", { roughness: 0.95 });
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = (k: number) => rnd(seed, i * 7 + k);
        const rx = SLAB.w / 2 + 0.22 + r(0) * 0.12, rz = SLAB.d / 2 + 0.22 + r(1) * 0.12;
        const x = Math.cos(a) * rx, z = Math.sin(a) * rz;
        const upstream = 0.5 - 0.5 * Math.sin(a); // 1 at -z (upstream)
        const order = upstream * 0.85 + r(2) * 0.15;
        const going = order > left; // this one gets carried off
        const g = going ? k01((wash - (1 - order) * 0.6) * 2.2) : 0;
        if (g >= 1) return null;
        const s = 0.14 + r(3) * 0.08;
        return (
          <mesh key={i} position={[x + (r(4) - 0.5) * 0.4 * g, -0.02 + s * 0.4 - g * 0.15, z + g * 3.5]} rotation={[r(5) * 3 + g * 4, r(6) * 3, g * 2]} material={stone} castShadow>
            <dodecahedronGeometry args={[s, 0]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The creek bed around one pier (local: the slab's centre top at the origin, bed top at y = 0.1 below it?). Soil is
 * a slab of ground with a hollow that grows from upstream under the slab as `scour` goes 0 → 1. Cut open at z = +cut
 * so a camera on the +z side sees the section. */
export const Bed: React.FC<{ scour?: number; size?: number; open?: boolean }> = ({ scour = 0, size = 14, open = false }) => {
  const soil = mat("clay", "#5a4630", { roughness: 1 });
  const gravel = mat("clay", "#7a6a52", { roughness: 1 });
  const deep = 2.2;
  const hx = SLAB.w / 2 + 0.6, hz0 = -SLAB.d / 2 - 0.9; // hollow extent in x, its upstream start
  const hz1 = hz0 + (SLAB.d + 0.9) * (0.15 + 0.85 * scour); // how far under the slab it reaches
  const hd = 0.15 + 0.85 * scour; // depth
  const under = -SLAB.h;
  return (
    <group>
      {/* ground outside the hollow: left, right, upstream, downstream blocks */}
      <mesh position={[-(hx + (size / 2 - hx) / 2), under - deep / 2 + 0.1, 0]} material={soil} receiveShadow><boxGeometry args={[size / 2 - hx, deep, size]} /></mesh>
      {open ? null : <mesh position={[hx + (size / 2 - hx) / 2, under - deep / 2 + 0.1, 0]} material={soil} receiveShadow><boxGeometry args={[size / 2 - hx, deep, size]} /></mesh>}
      <mesh position={[0, under - deep / 2 + 0.1, (-size / 2 + hz0) / 2]} material={soil} receiveShadow><boxGeometry args={[hx * 2, deep, hz0 + size / 2]} /></mesh>
      <mesh position={[0, under - deep / 2 + 0.1, (hz1 + size / 2) / 2]} material={soil} receiveShadow><boxGeometry args={[hx * 2, deep, size / 2 - hz1]} /></mesh>
      {/* the hollow's floor, lower as it deepens */}
      <mesh position={[0, under - hd - deep / 2 + 0.1, (hz0 + hz1) / 2]} material={mat("clay", "#2a1f14", { roughness: 1 })} receiveShadow><boxGeometry args={[hx * 2, deep, hz1 - hz0]} /></mesh>
      {/* gravel skin on top */}
      {Array.from({ length: 90 }, (_, i) => {
        const x = (rnd("gr", i) - 0.5) * size * 0.8, z = (rnd("gr", i + 500) - 0.5) * size * 0.8;
        if (Math.abs(x) < hx && z > hz0 && z < hz1) return null;
        return <mesh key={i} position={[x, under + 0.12, z]} material={gravel}><dodecahedronGeometry args={[0.05 + rnd("gr", i + 900) * 0.05, 0]} /></mesh>;
      })}
    </group>
  );
};

/** The flood: a brown surface at y = 0 flowing along +z with foam streaks; `under` adds the murky volume to the bed. */
export const Flood: React.FC<{ f: number; size?: number; under?: boolean; speed?: number; level?: number }> = ({ f, size = 60, under = false, speed = 0.05, level = 0 }) => (
  <group position={[0, level, 0]}>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("glossy", "#5b4630", { roughness: 0.35, transparent: under, opacity: under ? 0.55 : 1, side: 2 })}>
      <planeGeometry args={[size, size]} />
    </mesh>
    {Array.from({ length: 70 }, (_, i) => {
      const x = (rnd("foam", i) - 0.5) * size * 0.7;
      const z = ((rnd("foam", i + 100) * size + f * speed * (0.7 + rnd("foam", i + 200) * 0.6)) % size) - size / 2;
      const len = 0.6 + rnd("foam", i + 300) * 1.4;
      return (
        <mesh key={i} position={[x, 0.012, z]} rotation-x={-Math.PI / 2} material={glow("#d8cbb4", 0.18)}>
          <planeGeometry args={[0.05 + rnd("foam", i + 400) * 0.08, len]} />
        </mesh>
      );
    })}
    {under ? (
      <mesh position={[0, (BED - 2) / 2, 0]} material={mat("glass", "#6a5132", { transparent: true, opacity: 0.05, roughness: 1, transmission: 0, depthWrite: false })}>
        <boxGeometry args={[size * 0.4, -BED + 2, size * 0.4]} />
      </mesh>
    ) : null}
  </group>
);

/** Silt streaks racing along +z under the water (local), `swirl` 0..1 bends some into a whirl at `nose`. */
export const Silt: React.FC<{ f: number; swirl?: number; nose?: V3; n?: number }> = ({ f, swirl = 0, nose = [0, 0, 0], n = 60 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const r = (k: number) => rnd("silt", i * 5 + k);
      const inWhirl = r(0) < 0.5 * swirl;
      if (inWhirl) {
        const a = f * 0.18 * (0.8 + r(1) * 0.5) + r(2) * 6.28;
        const rad = 0.25 + r(3) * 0.55;
        const y = nose[1] + 0.9 - ((f * 0.01 * (0.6 + r(4)) + r(4)) % 1) * 1.1;
        return <mesh key={i} position={[nose[0] + Math.cos(a) * rad, y, nose[2] + Math.sin(a) * rad * 0.7]} material={glow("#f0d2a0", 0.75)}><sphereGeometry args={[0.05, 8, 8]} /></mesh>;
      }
      const z = ((r(1) * 12 + f * 0.09 * (0.7 + r(2) * 0.6)) % 12) - 6;
      return (
        <mesh key={i} position={[(r(3) - 0.5) * 5, BED + 0.1 + r(4) * 1.0, z]} material={glow("#d9bb8a", 0.3)}>
          <boxGeometry args={[0.012, 0.012, 0.25 + r(2) * 0.3]} />
        </mesh>
      );
    })}
  </group>
);

/** The valley banks either side of the creek (along x beyond the abutments) with dark spruce trees and road. */
export const Banks: React.FC = () => {
  const grass = mat("clay", "#4b5a3c", { roughness: 1 });
  const tree = mat("clay", "#22301f", { roughness: 1 });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 15, DECK / 2 - 0.4, 0]} material={grass} receiveShadow><boxGeometry args={[12, DECK + 0.6, 40]} /></mesh>
          <mesh position={[s * 15, DECK + 0.02, 0]} material={mat("clay", "#55575a")}><boxGeometry args={[12, 0.08, WIDTH]} /></mesh>
          {Array.from({ length: 30 }, (_, i) => {
            const x = s * (10 + rnd("tr", i + (s > 0 ? 50 : 0)) * 9), z = (rnd("tr", i + 200 + (s > 0 ? 50 : 0)) - 0.5) * 34;
            if (Math.abs(z) < 2) return null;
            const h = 1.2 + rnd("tr", i + 400) * 1.2;
            return <mesh key={i} position={[x, DECK - 0.1 + h / 2, z]} material={tree} castShadow><coneGeometry args={[0.38, h, 7]} /></mesh>;
          })}
        </group>
      ))}
    </group>
  );
};

/** A car on the deck, nose +x, headlights on (local origin on the road surface). */
export const Car: React.FC<{ color?: string }> = ({ color = "#7d2a24" }) => (
  <group>
    <mesh position={[0, 0.09, 0]} material={mat("glossy", color, { roughness: 0.3 })} castShadow><boxGeometry args={[0.5, 0.11, 0.22]} /></mesh>
    <mesh position={[-0.03, 0.18, 0]} material={mat("glass", "#2b3640", { roughness: 0.1, transparent: true, opacity: 0.55 })}><boxGeometry args={[0.28, 0.09, 0.2]} /></mesh>
    {/* the driver, a faceless head and shoulders behind the windscreen */}
    <mesh position={[0.02, 0.17, -0.05]} material={mat("clay", "#2a2f36")}><boxGeometry args={[0.06, 0.05, 0.08]} /></mesh>
    <mesh position={[0.02, 0.21, -0.05]} material={mat("clay", "#c9a58a")}><sphereGeometry args={[0.025, 10, 10]} /></mesh>
    {[-0.17, 0.17].map((x) => [-0.11, 0.11].map((z) => (
      <mesh key={`${x}${z}`} position={[x, 0.04, z]} rotation-x={Math.PI / 2} material={mat("rubber")}><cylinderGeometry args={[0.045, 0.045, 0.03, 12]} /></mesh>
    )))}
    {[-0.07, 0.07].map((z) => <mesh key={z} position={[0.255, 0.1, z]} material={glow("#fff3c4")}><sphereGeometry args={[0.025, 8, 8]} /></mesh>)}
    {[-0.07, 0.07].map((z) => <mesh key={`r${z}`} position={[-0.255, 0.1, z]} material={glow("#ff3a2a", 0.8)}><sphereGeometry args={[0.02, 8, 8]} /></mesh>)}
    <pointLight position={[0.6, 0.15, 0]} intensity={0.8} distance={2.5} color="#fff3c4" />
  </group>
);

export const RainFall: React.FC<{ f: number; center?: V3; size?: V3 }> = ({ f, center = [0, 4, 4], size = [22, 10, 18] }) => (
  <Rain frame={f} center={center} size={size} count={1000} opacity={0.3} wind={[0.18, 0.02]} />
);

/** Mono caption over a shot, typing on from `at`. */
export const Tag: React.FC<{ t: number; at: number; text: string; x: number; y: number; color?: string; size?: number; align?: "left" | "center" | "right"; w?: number; bg?: boolean }> = ({
  t, at, text, x, y, color = CREAM, size = 48, align = "center", w = 760, bg = true,
}) => {
  const n = t < at ? 0 : Math.floor((t - at) * 2);
  if (n <= 0) return null;
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, pointerEvents: "none" }}>
      <span style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 3, color, padding: bg ? "6px 18px" : 0,
        background: bg ? "rgba(10,12,14,0.78)" : "transparent", borderLeft: bg ? `6px solid ${AMBER}` : "none" }}>{text.slice(0, n)}</span>
    </div>
  );
};

export const DateCaption: React.FC<{ t: number; title: string; titleAt: number; line: string; lineAt: number; top?: number }> = ({ t, title, titleAt, line, lineAt, top = 280 }) => {
  const nt = t < titleAt ? 0 : Math.floor((t - titleAt) * 2.4);
  const n = t < lineAt ? 0 : Math.floor((t - lineAt) * 2);
  return (
    <div style={{ position: "absolute", left: 40, right: 170, top, textAlign: "center", pointerEvents: "none" }}>
      {nt > 0 ? <div style={{ fontFamily: ANTON, fontSize: 84, lineHeight: 1.05, color: CREAM, letterSpacing: 2, textShadow: "0 6px 24px rgba(0,0,0,0.8)" }}>{title.slice(0, nt)}</div> : null}
      {n > 0 ? (
        <div style={{ display: "inline-block", marginTop: 14, fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 4, color: CREAM,
          background: "rgba(8,10,14,0.78)", padding: "8px 22px", borderLeft: `6px solid ${AMBER}` }}>{line.slice(0, n)}</div>
      ) : null}
    </div>
  );
};

// a shared default export keeps the code check happy (this file is the world, not a beat)
export default Bridge;

// A Robinson R44-shaped helicopter and its world (2026-12-30, for v-20261230-102, Why Planes Do That: the engine quits and
// the fall lands it). Metres, nose toward +x, the skids' bottom on y = 0 at the origin. From Robinson's R44 published
// dimensions: main rotor 10.06 m across with two blades on a teetering hub, overall height 3.28 m, a teardrop cabin with a
// bubble windscreen and four doors, the engine mounted low behind the cabin and open to the air, V-belts up to the upper
// sheave (where the sprag clutch is) and a shaft to the main gearbox under the mast, a slim tail boom with upper and lower
// fins, a small stabiliser and a two-blade tail rotor on the left, skids on two cross tubes. Illustration, not to scale in
// every detail. Also: farm fields at golden hour, a height pole at the field's edge, rising-air streaks through the disc,
// the energy ring the rotor's spin is shown as, and a back yard with a porch. Pure functions of the frame; no figures.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../core";
import { glow, mat } from "../Proc";
import { Dots3D } from "../Face3D";
import { BevelGeometry } from "../Bevel";
import { glass, paintedMetal, steel } from "../materials";

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const sh = { castShadow: true, receiveShadow: true } as const;

/** The R44's layout (metres). */
export const R44 = {
  mast: [0.1, 3.05, 0] as V3,       // rotor hub
  R: 5.03,                           // main rotor radius
  tail: [-6.85, 1.45, -0.18] as V3,  // tail rotor hub (left side)
  tr: 0.81,                          // tail rotor radius
  cabin: [1.0, 1.35, 0] as V3,
  seatL: [1.35, 1.0, 0.33] as V3,    // the pilot's seat (right seat in an R44; we draw the pilot on the near side)
  collective: [1.45, 1.05, 0.06] as V3,
  engine: [-0.6, 0.95, 0] as V3,
  clutch: [-0.45, 2.15, 0] as V3,    // the upper sheave with the sprag clutch
  exhaust: [-1.2, 0.72, -0.35] as V3,
} as const;

export type R44Props = {
  f: number;
  /** main rotor angle (radians); spin it with the frame */
  spin?: number;
  /** 0..1 how blurred the blades are into a disc */
  blur?: number;
  /** blade pitch: 1 normal climb, 0 flat (collective down) */
  pitch?: number;
  /** 0..1 blades drooping as they slow (the what-if) */
  droop?: number;
  /** tail rotor angle */
  tailSpin?: number;
  /** the skin behind the cabin as glass (0..1): the engine, belts, clutch and shaft show */
  see?: number;
  /** the clutch lit orange (0..1) */
  clutchLit?: number;
  /** the engine's fan and belts turning (0 stopped) */
  engineTurn?: number;
  /** the collective lever 0 down .. 1 up (the pilot's left hand rides it) */
  collective?: number;
  /** the cyclic tipped back 0..1 */
  cyclic?: number;
  /** the doors open 0..1 (for stepping out) */
  doors?: number;
  /** the pilot and a passenger seated (false: the cabin is empty) */
  crew?: boolean;
  /** red and white (default) or blue and white */
  livery?: "red" | "blue";
  hit?: number | number[];
  /** the collective lever lit orange (0..1): the one thing the line follows */
  leverLit?: number;
  /** how far the collective swings, radians over its whole travel (default 0.5) */
  leverSwing?: number;
  /** blades fade as they blur (as a camera sees a fast rotor), so a near blade never crosses a shot as a dark bar */
  bladeFade?: boolean;
};

const Blade: React.FC<{ R: number; chord: number; m: THREE.Material; droop?: number; twist?: number }> = ({ R, chord, m, droop = 0, twist = 0 }) => {
  const segs = 6;
  return (
    <group>
      {Array.from({ length: segs }, (_, i) => {
        const r0 = 0.3 + (i / segs) * (R - 0.3), r1 = 0.3 + ((i + 1) / segs) * (R - 0.3);
        const y = -droop * Math.pow((r0 + r1) / 2 / R, 2) * 0.9;
        return (
          <mesh key={i} position={[(r0 + r1) / 2, y, 0]} rotation-x={twist * (1 - i / segs)} rotation-z={-droop * 0.18 * ((r0 + r1) / R)} material={m} {...sh}>
            <BevelGeometry args={[r1 - r0 + 0.02, 0.045, chord]} radius={0.015} />
          </mesh>
        );
      })}
      <mesh position={[R, -droop * 0.9, 0]} material={paintedMetal("#e8e8e4")}><boxGeometry args={[0.35, 0.05, chord + 0.005]} /></mesh>
    </group>
  );
};

/** The helicopter. */
export const RobinsonR44: React.FC<R44Props> = ({
  f, spin = 0, blur = 0, pitch = 1, droop = 0, tailSpin = 0, see = 0, clutchLit = 0, engineTurn = 0, collective = 0.5, cyclic = 0,
  doors = 0, crew = true, livery = "red", hit, leverLit = 0, leverSwing = 0.5, bladeFade = false,
}) => {
  const hits = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  const kick = hits.reduce((a, h) => Math.max(a, f >= h && f < h + 10 ? Math.sin(((f - h) / 10) * Math.PI) : 0), 0);
  const red = paintedMetal(livery === "red" ? "#b3202a" : "#1f4f9a");
  const white = paintedMetal("#f1f1ec");
  const grey = paintedMetal("#3a3e44");
  const tube = steel("#c9cdd2");
  const bladeSolid = paintedMetal("#2c2f34");
  const fadeK = bladeFade ? Math.round(c01(blur) * 10) / 10 : 0;
  const bladeGhost = useMemo(() => { const m = bladeSolid.clone(); m.transparent = true; m.depthWrite = false; return m; }, [bladeSolid]);
  bladeGhost.opacity = 1 - 0.72 * fadeK;
  const bladeM = fadeK > 0.05 ? bladeGhost : bladeSolid;
  const glassM = useMemo(() => glass("#cfe3f2", { opacity: 0.38 }), []);
  const skinGlass = useMemo(() => glass("#e2eef8", { opacity: 0.28 }), []);
  const cabinGeo = useMemo(() => {
    // the white rear cabin (2026-12-30): a lathe along x from the tail boom's root (local -0.95, thin) to just behind the
    // front seats (local 1.05, full width), points in rising order so its faces point out; the bubble covers its front.
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const r = 0.2 + 0.58 * Math.pow(Math.sin((u * Math.PI) / 2), 0.8);
      pts.push(new THREE.Vector2(r, -0.95 + u * 2.0));
    }
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const shellWhite = useMemo(() => { const m = paintedMetal("#f1f1ec").clone(); m.side = THREE.DoubleSide; return m; }, []);
  const tint = useMemo(() => glass("#5d7186", { opacity: 0.6 }), []);
  const bulkM = useMemo(() => { const m = mat("clay", "#b9b6ae", { roughness: 0.9 }).clone(); m.side = THREE.DoubleSide; return m; }, []);
  const seatM = mat("clay", "#3b3f47", { roughness: 0.85 });
  const skin = mat("clay", "#e0b38f");
  const eye = mat("clay", "#22252b");
  const hairM = mat("clay", "#3a2c22");
  const finGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(-0.35, 0.95); s.lineTo(-0.75, 1.0); s.lineTo(-0.55, 0); s.lineTo(-0.5, -0.55); s.lineTo(-0.2, -0.5); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
  }, []);
  const seeK = c01(see);
  const skinM = seeK > 0.5 ? skinGlass : white;
  const twist = -0.25 * c01(pitch);
  const disc = c01(blur);
  const lever = (c01(collective) - 0.5) * leverSwing;
  return (
    <group scale={1 + 0.015 * kick}>
      {/* skids on two cross tubes */}
      {[0.85, -0.85].map((z) => (
        <group key={z}>
          <mesh position={[0.6, 0.06, z]} rotation-z={Math.PI / 2} material={tube} {...sh}><capsuleGeometry args={[0.04, 2.7, 6, 12]} /></mesh>
          <mesh position={[2.0, 0.16, z]} rotation-z={Math.PI / 2 - 0.5} material={tube}><cylinderGeometry args={[0.04, 0.04, 0.35, 10]} /></mesh>
        </group>
      ))}
      {/* the two cross tubes: inverted U's from under the cabin down to the skids (in the y-z plane) */}
      {[1.5, -0.25].map((x) => (
        <mesh key={x} position={[x, 0.08, 0]} rotation-y={Math.PI / 2} material={tube} {...sh}><torusGeometry args={[0.86, 0.035, 8, 24, Math.PI]} /></mesh>
      ))}
      {/* cabin: teardrop body, bubble windscreen, the white lower half and red upper stripe */}
      <group position={[0, 1.42, 0]} rotation-z={-Math.PI / 2} scale={[0.95, 1, 0.92]}>
        <mesh geometry={cabinGeo} material={seeK > 0.5 ? skinGlass : shellWhite} {...sh} />
      </group>
      {/* the cabin's rear wall behind the front seats (seen through the bubble), with two seat backs */}
      <mesh position={[1.03, 1.42, 0]} rotation-y={Math.PI / 2} scale={[0.9, 0.93, 1]} material={bulkM}><circleGeometry args={[0.76, 32]} /></mesh>
      {crew && [R44.seatL[2], -0.33].map((z) => <mesh key={`sb${z}`} position={[1.13, 1.3, z]} material={seatM}><BevelGeometry args={[0.1, 0.62, 0.4]} radius={0.04} /></mesh>)}
      {/* the rear windows in the rear doors and the red stripe along the white cabin */}
      {seeK <= 0.5 && [1, -1].map((s) => (
        <group key={`rw${s}`}>
          <mesh position={[0.72, 1.55, s * 0.69]} rotation-y={s * 0.12} scale={[1, 1, 0.2]} material={tint}><sphereGeometry args={[0.32, 18, 12]} /></mesh>
          <mesh position={[0.35, 1.18, s * 0.66]} rotation-y={s * 0.2} material={red}><boxGeometry args={[1.1, 0.07, 0.04]} /></mesh>
        </group>
      ))}
      <mesh position={[1.55, 1.48, 0]} scale={[1.15, 0.92, 0.95]} material={glassM}><sphereGeometry args={[0.85, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62]} /></mesh>
      <mesh position={[0.8, 1.05, 0]} scale={[1.55, 0.42, 1.02]} material={red}><sphereGeometry args={[0.85, 28, 16]} /></mesh>
      {/* the doors: frames flush with the cabin's sides (front pair and rear pair), swinging out on `doors` */}
      {[[2.05, 0.75], [1.1, 0.7]].map(([x, w], i) => [1, -1].map((s) => (
        <group key={`${i}${s}`} position={[x!, 1.32, s * (i === 0 ? 0.8 : 0.84)]} rotation-y={s * -1.1 * c01(doors)}>
          <mesh position={[-w! / 2, 0, 0]} material={grey}><boxGeometry args={[w!, 0.035, 0.02]} /></mesh>
          <mesh position={[-w! / 2, -0.42, 0]} material={grey}><boxGeometry args={[w!, 0.03, 0.02]} /></mesh>
          <mesh position={[-w!, -0.2, 0]} material={grey}><boxGeometry args={[0.03, 0.45, 0.02]} /></mesh>
          {c01(doors) > 0.05 && <mesh position={[-w! / 2, -0.2, 0]} material={glassM}><boxGeometry args={[w!, 0.45, 0.015]} /></mesh>}
        </group>
      )))}
      {/* the tall mast fairing behind the cabin roof and the cowl over the gearbox (see-through on `see`) */}
      <mesh position={[0.15, 2.45, 0]} scale={[1.6, 1, 0.55]} material={red} {...sh}><coneGeometry args={[0.24, 0.9, 24]} /></mesh>
      <mesh position={[0.0, 1.78, 0]} scale={[1.7, 0.7, 0.66]} material={skinM} {...sh}><sphereGeometry args={[0.55, 28, 18]} /></mesh>
      {/* the engine bay (low, behind the cabin): engine block, cylinders, cooling fan, belts up to the clutch, shaft */}
      <group position={R44.engine}>
        <mesh material={grey} {...sh}><BevelGeometry args={[0.85, 0.42, 0.62]} radius={0.05} /></mesh>
        {[-0.24, 0, 0.24].map((x) => [1, -1].map((s) => (
          <group key={`${x}${s}`} position={[x, 0.06, s * 0.42]}>
            <mesh rotation-x={Math.PI / 2} material={steel("#7c8189")}><cylinderGeometry args={[0.09, 0.09, 0.22, 14]} /></mesh>
            {Array.from({ length: 4 }, (_, j) => <mesh key={j} position={[0, 0, s * (-0.08 + j * 0.05)]} rotation-x={Math.PI / 2} material={steel("#9aa0a8")}><torusGeometry args={[0.095, 0.008, 4, 16]} /></mesh>)}
          </group>
        )))}
        <group position={[0.5, 0.05, 0]} rotation-z={Math.PI / 2}>
          <mesh material={steel("#8f959d")}><cylinderGeometry args={[0.28, 0.28, 0.12, 24]} /></mesh>
          <group rotation-y={f * 0.5 * engineTurn}>{Array.from({ length: 8 }, (_, i) => <mesh key={i} rotation-y={(i / 8) * Math.PI * 2} position={[0, 0.07, 0]} material={paintedMetal("#2b2e33")}><boxGeometry args={[0.5, 0.01, 0.06]} /></mesh>)}</group>
        </group>
      </group>
      {/* exhaust pipe low on the left */}
      <mesh position={R44.exhaust} rotation-z={1.3} material={steel("#5e5953")}><cylinderGeometry args={[0.05, 0.05, 0.5, 12]} /></mesh>
      {/* belts from the lower sheave to the upper sheave, the clutch inside the upper sheave, and the shaft to the gearbox */}
      {seeK > 0.02 && (
        <group>
          {[0.08, -0.08].map((z) => (
            <mesh key={z} position={[-0.5, 1.6, z]} material={mat("rubber", "#26272b")}><boxGeometry args={[0.05, 1.05, 0.03]} /></mesh>
          ))}
          <group position={R44.clutch} rotation-x={Math.PI / 2}>
            <mesh material={steel("#a3a9b0")}><cylinderGeometry args={[0.2, 0.2, 0.22, 28]} /></mesh>
            <mesh material={glow("#ff7a1a", 0.25 + 0.7 * c01(clutchLit))}><cylinderGeometry args={[0.14, 0.14, 0.24, 24]} /></mesh>
            {/* the sprags: small rollers round the inner race, turning with the rotor side */}
            {/* a white tick on the rotor side of the clutch, turning with the rotor even when the engine has stopped */}
            <group rotation-y={spin}><mesh position={[0.15, 0.125, 0]} material={paintedMetal("#ffffff")}><boxGeometry args={[0.1, 0.02, 0.035]} /></mesh></group>
            <group rotation-y={spin * 0.15}>{Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos((i / 10) * Math.PI * 2) * 0.16, 0, Math.sin((i / 10) * Math.PI * 2) * 0.16]} material={steel("#dfe3e8")}><boxGeometry args={[0.03, 0.2, 0.05]} /></mesh>)}</group>
          </group>
          <mesh position={[(R44.clutch[0] + R44.mast[0]) / 2 + 0.05, 2.45, 0]} rotation-z={-0.5} material={steel("#c9ced4")}><cylinderGeometry args={[0.04, 0.04, 0.7, 12]} /></mesh>
          <mesh position={[0.12, 2.62, 0]} material={steel("#8e949c")}><BevelGeometry args={[0.36, 0.3, 0.32]} radius={0.04} /></mesh>
        </group>
      )}
      {/* tail boom, fins, stabiliser, tail rotor (left side) */}
      <mesh position={[-3.95, 1.5, 0]} rotation-z={Math.PI / 2 + 0.03} material={white} {...sh}><cylinderGeometry args={[0.09, 0.2, 5.4, 18]} /></mesh>
      <group position={[-6.45, 1.45, -0.02]}><mesh geometry={finGeo} material={red} {...sh} /></group>
      <mesh position={[-6.2, 1.35, 0]} material={white}><BevelGeometry args={[0.35, 0.03, 0.95]} radius={0.01} /></mesh>
      <group position={R44.tail} rotation-z={tailSpin}>
        {[0, Math.PI].map((a) => <mesh key={a} rotation-z={a} position={[0, 0, 0]} material={bladeM}><boxGeometry args={[0.04, R44.tr * 2, 0.1]} /></mesh>)}
      </group>
      {/* the main rotor: mast, teetering hub, two blades (or a disc as they blur) */}
      <mesh position={[R44.mast[0], 2.85, 0]} material={steel("#9ea4ab")}><cylinderGeometry args={[0.05, 0.06, 0.45, 12]} /></mesh>
      <group position={R44.mast} rotation-y={-spin}>
        <mesh material={steel("#7b8189")}><BevelGeometry args={[0.6, 0.1, 0.16]} radius={0.03} /></mesh>
        {[0, Math.PI].map((a) => (
          <group key={a} rotation-y={a}>
            <Blade R={R44.R} chord={0.25} m={bladeM} droop={droop} twist={twist} />
          </group>
        ))}
      </group>
      {disc > 0.05 && (
        <mesh position={[R44.mast[0], R44.mast[1] - droop * 0.3, 0]} rotation-x={-Math.PI / 2} material={mat("white", "#30343a", { transparent: true, opacity: 0.12 * disc, roughness: 1, depthWrite: false })}>
          <circleGeometry args={[R44.R, 48]} />
        </mesh>
      )}
      {/* the pilot (near seat) and a passenger: head with a headset, torso, the left hand on the collective */}
      {crew && [[R44.seatL[2], true], [-0.33, false]].map(([z, pilot]) => (
        <group key={String(z)} position={[1.35, 1.0, z as number]}>
          <mesh position={[0, 0.25, 0]} material={mat("clay", pilot ? "#2f4a6e" : "#7a5a3a")}><capsuleGeometry args={[0.16, 0.3, 6, 12]} /></mesh>
          <mesh position={[0.02, 0.62, 0]} material={skin}><sphereGeometry args={[0.12, 18, 14]} /></mesh>
          {/* a face looking forward: hair, eyes, nose; arms down to the lap or the lever */}
          <mesh position={[-0.01, 0.66, 0]} scale={[1.02, 0.78, 1.04]} material={hairM}><sphereGeometry args={[0.124, 16, 10, Math.PI, Math.PI, 0, 1.7]} /></mesh>
          {[0.045, -0.045].map((ez) => <mesh key={ez} position={[0.125, 0.645, ez]} material={eye}><sphereGeometry args={[0.017, 8, 6]} /></mesh>)}
          <mesh position={[0.14, 0.6, 0]} material={skin}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
          {/* the headset's ear cups and boom mic, a shirt collar, and the thighs forward on the seat */}
          {[0.125, -0.125].map((ez) => <mesh key={`ec${ez}`} position={[0.0, 0.62, ez]} rotation-x={Math.PI / 2} material={eye}><cylinderGeometry args={[0.055, 0.055, 0.04, 14]} /></mesh>)}
          <mesh position={[0.09, 0.56, 0.1]} rotation-y={0.9} rotation-z={Math.PI / 2} material={eye}><capsuleGeometry args={[0.008, 0.12, 3, 6]} /></mesh>
          <mesh position={[0.02, 0.5, 0]} rotation-z={Math.PI / 2} material={mat("clay", "#eef0f2")}><cylinderGeometry args={[0.075, 0.085, 0.2, 14]} /></mesh>
          {[0.09, -0.09].map((tz) => <mesh key={`th${tz}`} position={[0.2, 0.03, tz]} rotation-z={Math.PI / 2} material={mat("clay", "#2c3645")}><capsuleGeometry args={[0.065, 0.3, 4, 8]} /></mesh>)}
          {[0.2, -0.2].map((az) => !(pilot && az < 0) && <mesh key={az} position={[0.12, 0.25, az]} rotation-z={-1.0} material={mat("clay", pilot ? "#2f4a6e" : "#7a5a3a")}><capsuleGeometry args={[0.05, 0.32, 4, 8]} /></mesh>)}
          <mesh position={[0, 0.66, 0]} rotation-x={Math.PI / 2} material={paintedMetal("#2a2d33")}><torusGeometry args={[0.13, 0.025, 6, 20, Math.PI]} /></mesh>
          {pilot && (
            <group position={[0.1, 0.3, -0.27]} rotation-z={0.3 + lever}>
              <mesh position={[0.3, 0, 0]} rotation-z={Math.PI / 2} material={leverLit > 0.02 ? glow("#ff7a1a", 0.5 + 1.0 * c01(leverLit)) : steel("#30343a")}><cylinderGeometry args={[0.055, 0.055, 0.6, 14]} /></mesh>
              <mesh position={[0.55, 0.02, 0]} material={mat("rubber", "#1d1e21")}><capsuleGeometry args={[0.035, 0.12, 4, 8]} /></mesh>
              <mesh position={[0.55, 0.08, 0]} material={skin}><sphereGeometry args={[0.065, 12, 10]} /></mesh>
              <mesh position={[0.32, 0.1, 0.07]} rotation-z={-Math.PI / 2 + 0.45} rotation-y={0.25} material={mat("clay", "#2f4a6e")}><capsuleGeometry args={[0.05, 0.4, 4, 8]} /></mesh>
            </group>
          )}
        </group>
      ))}
      {/* the cyclic: the T-bar between the seats, tipping back on `cyclic` */}
      {crew && (
        <group position={[1.75, 0.9, 0]} rotation-z={0.35 * c01(cyclic)}>
          <mesh position={[0, 0.3, 0]} material={steel("#30343a")}><cylinderGeometry args={[0.022, 0.022, 0.6, 10]} /></mesh>
          <mesh position={[-0.12, 0.6, 0]} rotation-x={Math.PI / 2} material={steel("#30343a")}><cylinderGeometry args={[0.02, 0.02, 0.55, 10]} /></mesh>
        </group>
      )}
      {/* a landing light and the nav lights */}
      <mesh position={[2.32, 0.95, 0]} material={glow("#fff6dc", 0.9)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
      <mesh position={[-6.9, 1.9, 0]} material={glow("#ff3a2a", 0.9)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
    </group>
  );
};

/** The exhaust puff behind the cabin (`k` 0..1 how much; 0 the engine has quit), drifting back and up. */
export const ExhaustPuff: React.FC<{ f: number; k: number; color?: string; size?: number; opacity?: number }> = ({ f, k, color = "#d8d4cc", size = 0.18, opacity = 0.35 }) => {
  if (k < 0.02) return null;
  const pts: V3[] = Array.from({ length: 40 }, (_, i) => {
    const u = ((((f * 0.03 + i / 40) % 1) + 1) % 1);
    return [R44.exhaust[0] - 0.3 - u * 3, R44.exhaust[1] + u * 0.8 + (random(`ex${i}`) - 0.5) * u, R44.exhaust[2] - u * 0.6 + (random(`ez${i}`) - 0.5) * u];
  });
  return <Dots3D points={pts} color={color} size={size} opacity={opacity * k} />;
};

/** Air streaks rising through the rotor disc from below (`k` 0..1), or going down (`down` true, powered flight). */
export const RotorAir: React.FC<{ f: number; k: number; down?: boolean; n?: number; soft?: boolean }> = ({ f, k, down = false, n = 70, soft = false }) => {
  if (k < 0.02) return null;
  if (soft) return <SoftAir f={f} k={k} down={down} n={n} />;
  const m = glow("#f3f8ff", 0.25 + 0.45 * k);
  return (
    <group position={[R44.mast[0], 0, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`ra${i}`) * Math.PI * 2, r = Math.sqrt(random(`rr${i}`)) * R44.R * 0.95;
        const span = 7;
        let y = ((random(`ry${i}`) * span + f * 0.12) % span);
        if (down) y = span - y;
        const yy = -1.5 + y;
        const fade = Math.sin((y / span) * Math.PI);
        return <mesh key={i} position={[Math.cos(a) * r, yy, Math.sin(a) * r]} scale={[1, 1, 1]} material={m}><boxGeometry args={[0.03, 0.7 * fade + 0.05, 0.03]} /></mesh>;
      })}
    </group>
  );
};

/** Air as vapour wisps (2026-12-30): thin, see-through streaks of varied length that rise (or fall) through the disc,
 * fattest where they cross it and fading at both ends, drawn in toward the mast below the disc, so the flow reads as air
 * being pulled through the rotor rather than rain. */
const SoftAir: React.FC<{ f: number; k: number; down: boolean; n: number }> = ({ f, k, down, n }) => {
  const mats = useMemo(() => [0.18, 0.28, 0.4].map((o) => new THREE.MeshBasicMaterial({ color: "#f6f9ff", transparent: true, opacity: o, depthWrite: false })), []);
  return (
    <group position={[R44.mast[0], 0, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`sa${i}`) * Math.PI * 2, r0 = (0.25 + 0.75 * Math.sqrt(random(`sr${i}`))) * R44.R * 0.92;
        const span = 9, len = 0.9 + random(`sl${i}`) * 1.6;
        let y = (random(`sy${i}`) * span + f * (0.1 + 0.05 * random(`sv${i}`))) % span;
        if (down) y = span - y;
        const yy = -3.5 + y;                                    // from 6.5 m below the disc to 2.5 m above it
        const fade = Math.sin((y / span) * Math.PI);
        const pull = yy < R44.mast[1] ? 0.72 + 0.28 * Math.min(1, (yy + 3.5) / (R44.mast[1] + 3.5)) : 1;
        const r = r0 * (down ? 1 : pull);
        const near = Math.max(0, 1 - Math.abs(yy - R44.mast[1]) / 3);
        const w = (0.018 + 0.02 * near) * (0.5 + 0.5 * k);
        const mi = Math.min(2, Math.floor(fade * k * 3.2));
        return <mesh key={i} position={[Math.cos(a) * r, yy, Math.sin(a) * r]} rotation-z={(down ? -1 : 1) * 0.06 * Math.cos(a)} rotation-x={(down ? -1 : 1) * -0.06 * Math.sin(a)} material={mats[mi]}><cylinderGeometry args={[w * 0.4, w, len * (0.4 + 0.6 * fade), 5]} /></mesh>;
      })}
    </group>
  );
};

/** The rotor's spin as an energy ring round the disc (`k` 0..1 how full, `lit` its brightness). */
export const EnergyRing: React.FC<{ k: number; lit?: number }> = ({ k, lit = 1 }) => {
  if (lit < 0.02) return null;
  const arc = Math.max(0.01, c01(k)) * Math.PI * 2;
  return (
    <group position={[R44.mast[0], R44.mast[1] + 0.05, 0]} rotation-x={-Math.PI / 2}>
      <mesh material={glow("#ff7a1a", 0.15 * lit)}><torusGeometry args={[R44.R + 0.15, 0.05, 6, 64]} /></mesh>
      <mesh material={glow("#ff7a1a", 0.9 * lit)}><torusGeometry args={[R44.R + 0.15, 0.12, 8, 96, arc]} /></mesh>
    </group>
  );
};

/** Farm country at golden hour (metres, ground at y = 0): a mown field, crop strips in greens and gold, a farm road,
 * hedgerows and trees, a barn and silo, and fence posts. `size` the area. */
export const Farmland: React.FC<{ size?: number }> = ({ size = 1400 }) => {
  const cols = ["#7d9a3e", "#a7a14a", "#c9a85a", "#6f8f3a", "#8fae52", "#b59b4a"];
  const road = mat("clay", "#9d8c72", { roughness: 1 });
  const mown = mat("clay", "#8fb04d", { roughness: 1 });
  const stripe = mat("clay", "#7c9c40", { roughness: 1 });
  const tree = mat("clay", "#3f5e2c", { roughness: 1 });
  const trunk = mat("clay", "#5a4632", { roughness: 1 });
  const barn = paintedMetal("#8e2a22");
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.03, 0]} material={mat("clay", "#7f9442", { roughness: 1 })} receiveShadow><planeGeometry args={[size * 3, size * 3]} /></mesh>
      {Array.from({ length: 576 }, (_, i) => {
        const n = 24, cell = size / n;
        const x = -size / 2 + (i % n) * cell + cell / 2, z = -size / 2 + Math.floor(i / n) * cell + cell / 2;
        if (Math.abs(x) < 90 && Math.abs(z) < 90) return null;
        const c = cols[Math.floor(random(`fc${i}`) * cols.length)]!;
        return (
          <group key={i} position={[x, -0.01, z]}>
            <mesh rotation-x={-Math.PI / 2} material={mat("clay", c, { roughness: 1 })} receiveShadow><planeGeometry args={[cell - 3, cell - 3]} /></mesh>
            {random(`fr${i}`) > 0.5 && Array.from({ length: 5 }, (_, j) => <mesh key={j} rotation-x={-Math.PI / 2} position={[-cell / 2 + (j + 0.5) * (cell / 5), 0.02, 0]} material={mat("clay", "#5f7a33", { roughness: 1 })}><planeGeometry args={[1.6, cell - 6]} /></mesh>)}
          </group>
        );
      })}
      {Array.from({ length: 25 }, (_, i) => Math.abs(-size / 2 + i * (size / 24)) < 90 ? null : <mesh key={`hx${i}`} position={[-size / 2 + i * (size / 24), 1.2, 0]} material={tree}><boxGeometry args={[2.4, 2.4, size]} /></mesh>)}
      {/* the mown field where it lands, with mowing stripes */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={mown} receiveShadow><planeGeometry args={[150, 150]} /></mesh>
      {Array.from({ length: 15 }, (_, i) => i % 2 ? null : <mesh key={`m${i}`} rotation-x={-Math.PI / 2} position={[-70 + i * 10, 0.01, 0]} material={stripe}><planeGeometry args={[10, 150]} /></mesh>)}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 80]} material={road} receiveShadow><planeGeometry args={[size, 6]} /></mesh>
      {Array.from({ length: 30 }, (_, i) => <mesh key={`fp${i}`} position={[-75 + i * 5, 0.6, -75]} material={trunk}><boxGeometry args={[0.12, 1.2, 0.12]} /></mesh>)}
      {Array.from({ length: 260 }, (_, i) => {
        const x = -size / 2 + random(`tx${i}`) * size, z = -size / 2 + random(`tz${i}`) * size;
        if (Math.abs(x) < 90 && Math.abs(z) < 90) return null;
        const h = 9 + random(`th${i}`) * 9;
        return (
          <group key={`t${i}`} position={[x, 0, z]}>
            <mesh position={[0, h * 0.25, 0]} material={trunk}><cylinderGeometry args={[0.3, 0.4, h * 0.5, 8]} /></mesh>
            <mesh position={[0, h * 0.7, 0]} scale={[1, 0.85, 1]} material={tree} castShadow><sphereGeometry args={[h * 0.4, 14, 10]} /></mesh>
          </group>
        );
      })}
      <group position={[-95, 0, -40]}>
        <mesh position={[0, 4, 0]} material={barn} {...sh}><boxGeometry args={[16, 8, 10]} /></mesh>
        <mesh position={[0, 9.2, 0]} rotation-x={Math.PI / 2} rotation-z={Math.PI / 2} material={paintedMetal("#4a4d52")}><cylinderGeometry args={[6.2, 6.2, 16.2, 3, 1, false]} /></mesh>
        <mesh position={[11, 7, 0]} material={paintedMetal("#b9bcbf")} {...sh}><cylinderGeometry args={[2.6, 2.6, 14, 20]} /></mesh>
        <mesh position={[11, 14.5, 0]} material={paintedMetal("#9da1a5")}><sphereGeometry args={[2.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      </group>
    </group>
  );
};

/** A tall white height pole at the field's edge with red bands every few metres and a mark ring at `mark` metres
 * (lit on `lit` 0..1). */
export const HeightPole: React.FC<{ h?: number; mark?: number; lit?: number; mark2?: number; lit2?: number }> = ({ h = 14, mark = 12, lit = 0, mark2, lit2 = 0 }) => (
  <group>
    <mesh position={[0, h / 2, 0]} material={paintedMetal("#efefea")} {...sh}><cylinderGeometry args={[0.12, 0.16, h, 14]} /></mesh>
    {Array.from({ length: Math.floor(h / 2) }, (_, i) => <mesh key={i} position={[0, 1 + i * 2, 0]} material={paintedMetal("#b92a2a")}><cylinderGeometry args={[0.13, 0.13, 0.5, 14]} /></mesh>)}
    <mesh position={[0, mark, 0]} material={glow("#ff7a1a", 0.3 + 0.7 * c01(lit))}><torusGeometry args={[0.35, 0.07, 8, 24]} /></mesh>
    {mark2 !== undefined && <mesh position={[0, mark2, 0]} material={glow("#ff7a1a", 0.3 + 0.7 * c01(lit2))}><torusGeometry args={[0.35, 0.07, 8, 24]} /></mesh>}
  </group>
);

/** Grass flattened in a ring under a rotor's downwash (`k` 0..1). */
export const GrassRing: React.FC<{ f: number; k: number; r?: number }> = ({ f, k, r = 6 }) => {
  if (k < 0.02) return null;
  return (
    <group>
      {Array.from({ length: 3 }, (_, i) => {
        const u = ((((f * 0.04 + i / 3) % 1) + 1) % 1);
        return <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.03 + i * 0.002, 0]} material={glow("#d9e8a8", 0.35 * k * (1 - u))}><ringGeometry args={[r * (0.3 + u), r * (0.36 + u), 48]} /></mesh>;
      })}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} material={mat("clay", "#a4bf62", { roughness: 1, transparent: true, opacity: 0.7 * k })}><circleGeometry args={[r * 0.9 * k, 40]} /></mesh>
    </group>
  );
};

/** A back yard at dusk (metres, ground y = 0): a house with a porch, steps and lit windows, a lawn, a fence and trees. */
export const BackYard: React.FC = () => {
  const siding = paintedMetal("#d9d2c3");
  const roof = paintedMetal("#4b4f57");
  const trim = paintedMetal("#f3f1ea");
  const win = glow("#ffd9a0", 0.85);
  const grass = mat("clay", "#6f8f45", { roughness: 1 });
  const tree = mat("clay", "#3d5a2c", { roughness: 1 });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={grass} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      <group position={[0, 0, -9]}>
        <mesh position={[0, 3.2, 0]} material={siding} {...sh}><boxGeometry args={[14, 6.4, 9]} /></mesh>
        <mesh position={[0, 7.6, 0]} rotation-y={Math.PI / 4} scale={[1, 0.5, 1]} material={roof} {...sh}><coneGeometry args={[11, 5, 4]} /></mesh>
        {[-4, 0, 4].map((x) => <mesh key={x} position={[x, 3.6, 4.52]} material={win}><boxGeometry args={[1.6, 1.4, 0.05]} /></mesh>)}
        {/* the porch: deck, posts, roof and steps */}
        <mesh position={[0, 0.5, 6]} material={trim} {...sh}><boxGeometry args={[10, 0.3, 3]} /></mesh>
        {[-4.8, -1.6, 1.6, 4.8].map((x) => <mesh key={x} position={[x, 1.9, 7.3]} material={trim}><boxGeometry args={[0.18, 2.8, 0.18]} /></mesh>)}
        <mesh position={[0, 3.35, 6.1]} rotation-x={0.12} material={roof}><boxGeometry args={[10.5, 0.15, 3.4]} /></mesh>
        {[0, 1].map((i) => <mesh key={i} position={[0, 0.15 + i * 0.15, 7.8 + i * -0.3]} material={trim}><boxGeometry args={[2.4, 0.15, 0.4]} /></mesh>)}
      </group>
      {Array.from({ length: 24 }, (_, i) => <mesh key={`f${i}`} position={[-24 + i * 2, 0.7, 14]} material={trim}><boxGeometry args={[0.12, 1.4, 0.12]} /></mesh>)}
      {Array.from({ length: 9 }, (_, i) => {
        const x = -30 + i * 7.5 + random(`by${i}`) * 3, z = -22 - random(`bz${i}`) * 10, h = 8 + random(`bh${i}`) * 6;
        return <mesh key={`t${i}`} position={[x, h * 0.65, z]} scale={[1, 0.9, 1]} material={tree} castShadow><sphereGeometry args={[h * 0.42, 14, 10]} /></mesh>;
      })}
    </group>
  );
};

/** Smoke puffs drawn up through the rotor from below (added for v-20261230-102 after QA: thin streaks read as rain):
 * soft grey-white puffs rise from a wide ring under the helicopter, are pulled in toward the disc, cross it and are
 * swirled round the mast the way the blades turn just above it, then thin out. `k` 0..1 how much smoke; `swirl` 0..1 how
 * hard the blades fling it round (they speed up as the air drives them). */
export const RisingSmoke: React.FC<{ f: number; k: number; swirl?: number; n?: number }> = ({ f, k, swirl = 0.6, n = 110 }) => {
  if (k < 0.02) return null;
  const top = R44.mast[1];
  return (
    <group position={[R44.mast[0], 0, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const span = 1;
        const u = ((((random(`rs${i}`) + f * (0.008 + 0.004 * random(`rv${i}`))) % span) + span) % span);
        const y = top - 3.2 + u * 5.2;
        const a0 = random(`ra${i}`) * Math.PI * 2;
        const above = Math.max(0, y - top);
        const rr = (u < 0.7 ? R44.R * (0.95 - 0.35 * (u / 0.7)) : R44.R * (0.76 + 0.5 * (above / 2.5))) * (0.85 + 0.3 * random(`rq${i}`));
        const a = a0 + swirl * above * 1.6 + swirl * f * 0.02 * (above > 0 ? 1 : 0);
        const fade = Math.min(1, u * 5) * (1 - u) * c01(k);
        const size = 0.22 + 0.28 * u;
        return (
          <mesh key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]}>
            <sphereGeometry args={[size, 12, 8]} />
            <meshStandardMaterial color="#f4f6f8" roughness={1} transparent opacity={0.7 * fade} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

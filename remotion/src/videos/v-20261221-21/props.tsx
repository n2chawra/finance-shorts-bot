// Shared bits for v-20261221-21 (how the SR-71's J58 turns into a ramjet at Mach 3): the dusk sky with the cloud deck
// streaming past and the Blackbird in it, the dark studio with the J58 pod standing upright (inlet at the top, air
// flowing down the tall frame), the gliding word camera and the overlay tag. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { BB, Blackbird, cue, J58Pod, Motes, PodAir, POD, PuffDeck, SHOT_SIZE, Stage3D, StarDome, type BlackbirdProps, type CamAnchor, type CamKey, type J58PodProps, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** params.camera → Camera3D keys: each move a gentle glide that lands before the next word, then parks. */
export function glideKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>, end: number, glide = 30, fov = 38): CamKey[] {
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
    const f0 = Math.max(c.f - 3, prev.f + 1);
    const next = list[i + 1]?.f ?? end;
    const land = Math.max(f0 + 12, Math.min(f0 + glide, next - 4, end - 8));
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: land, ...q, fov, ease: Easing.inOut(Easing.sin) });
  });
  return keys;
}

export const IllTag: React.FC<{ top?: number }> = ({ top = 230 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      ILLUSTRATION
    </div>
  </div>
);

export const DUSK = { top: "#1a1530", bottom: "#c97a52", glow: "rgba(255,170,120,0.10)" };
export const HIGH = { top: "#02040c", bottom: "#24406e", glow: "rgba(120,170,255,0.08)" };

/** Where the near pod sits in the plane (its lip, its middle, its nozzle), in plane coordinates. */
export const podAt = (podX: number): V3 => [BB.lipX - BB.podScale[0] * podX, 0, BB.podZ];

/** The whole plane from ahead and above, the near pod's side toward the camera. */
export const PLANE: CamAnchor = { look: [-0.2, 0, 0.6], dir: [0.9, 1.25, 0.75], d: 17 };
/** The near pod's mouth: the spike and the lip. */
export const MOUTH: CamAnchor = { look: podAt(0.8), dir: [0.55, 0.75, 1], d: 14 };
/** The whole jet, far enough back that nose, wing, both pods and fins all read in the tall frame (animator, 2026-12-21). */
export const WHOLE: CamAnchor = { look: [-0.4, 0.3, 0.4], dir: [0.85, 0.7, 1.0], d: 25 };
/** The cut-open near pod in front, the rest of the jet behind it: at "close" the pod fills the lower frame and the
 * fuselage, wing and far pod still read (animator, 2026-12-21). */
export const HERO: CamAnchor = { look: podAt(1.2), dir: [1.35, 0.6, 1.0], d: 34 };
/** The near pod along its length. */
export const POD_SIDE: CamAnchor = { look: podAt(3.2), dir: [0.35, 1, 0.9], d: 11 };

/** The sky, the cloud deck far below and the plane (pitched by `pitch`, nose up positive). */
export const Sky: React.FC<{ f: number; children?: React.ReactNode; overlay?: React.ReactNode; plane: BlackbirdProps; pitch?: number; at?: V3; high?: boolean; speed?: number; dof?: number; hit?: number[]; inPlane?: React.ReactNode; earth?: boolean; roll?: number }> = ({
  f, children, overlay, plane, pitch = 0, at = [0, 0, 0], high = false, speed = 0.8, dof = 0.15, hit, inPlane, earth = false, roll = 0,
}) => (
  <Stage3D backdrop={high ? HIGH : DUSK} floor={false} bloom={0.7} dof={dof} blur={0.8} light={0.95} threshold={0.95} fog={{ color: high ? "#1c2c4c" : "#b97a5e", near: 45, far: 170 }} overlay={overlay}>
    <directionalLight position={[10, 14, 9]} intensity={2.0} color={high ? "#eef2ff" : "#ffd2a8"} castShadow />
    <hemisphereLight args={[high ? "#6d8cc8" : "#a7b4dd", "#2a2f48", 0.6]} />
    <pointLight position={[4, 5, 8]} intensity={30} distance={26} color={high ? "#9fc4ff" : "#ffb48a"} />
    <pointLight position={[-6, 3, -6]} intensity={18} distance={24} color="#7fb8ff" />
    {high && <StarDome n={160} r={120} bright={0.7} />}
    {earth && (
      <group position={[0, -520, -40]}>
        <mesh><sphereGeometry args={[480, 96, 64]} /><meshStandardMaterial color="#173a6b" roughness={0.95} /></mesh>
        {/* cloud bands on the Earth far below, so it reads as the planet, not a blue wall */}
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} rotation-x={0.12 * i - 0.3} rotation-z={0.2 * i}>
            <torusGeometry args={[480.6, 2.2 + (i % 3), 6, 120]} />
            <meshStandardMaterial color="#c9d8ee" roughness={1} transparent opacity={0.35} depthWrite={false} />
          </mesh>
        ))}
        <mesh scale={1.025}><sphereGeometry args={[480, 96, 64]} /><meshBasicMaterial color="#5fa8ff" transparent opacity={0.18} side={1} depthWrite={false} /></mesh>
      </group>
    )}
    {!earth && <PuffDeck f={f} speed={speed * 0.3} y={-11} z0={-170} zSpan={80} span={300} n={46} size={1.3} opacity={1} stretch={1.6} tint={high ? "#8ea6cf" : "#e8b89c"} shade={high ? "#4a5a7a" : "#8a5a58"} />}
    {!earth && <PuffDeck f={f} speed={speed} y={-50} z0={-150} zSpan={220} span={260} n={80} size={1.1} opacity={0.9} stretch={1.3} tint={high ? "#6f86b0" : "#d9a688"} shade={high ? "#3d4c6a" : "#7a4e50"} />}
    <group position={at} rotation-z={pitch} rotation-x={roll}><Blackbird f={f} {...plane} hit={hit} />{inPlane}</group>
    {children}
  </Stage3D>
);

/** The upright pod: pod x → world -y, centred so the inlet lip is at y = POD_TOP. */
export const POD_TOP = 3.6;
/** a point of the upright pod (pod x along its axis, r out toward the camera side) in world coordinates */
/** the upright pod is drawn this much fatter than the kit's pod so it fills the tall frame */
export const POD_R = 1.55;
export const up = (podX: number, r = 0, z = 0): V3 => [r * POD_R, POD_TOP - podX, z * POD_R];

/** The dark studio with the J58 pod standing upright, cut open toward the camera, and its air. */
export const PodStage: React.FC<{ f: number; children?: React.ReactNode; overlay?: React.ReactNode; pod: J58PodProps; air?: React.ComponentProps<typeof PodAir> | null; dof?: number; light?: number; tint?: string; sway?: number; hit?: number[] }> = ({
  f, children, overlay, pod, air, dof = 0.6, light = 0.9, tint = "#0b1426", sway = 0, hit,
}) => (
  <Stage3D backdrop={{ top: tint, bottom: "#020308", glow: "rgba(56,225,255,0.06)" }} floor={false} bloom={0.7} dof={dof} blur={0.8} light={light} threshold={0.95} overlay={overlay}>
    <directionalLight position={[6, 10, 12]} intensity={2.2} color="#e8eeff" castShadow />
    <pointLight position={[-5, 2, 6]} intensity={40} distance={30} color="#38c8ff" />
    <pointLight position={[5, -6, 5]} intensity={30} distance={26} color="#ffb070" />
    <hemisphereLight args={["#5a6a90", "#141414", 0.5]} />
    <Motes f={f} spec={{ c: [0, 0, -2], r0: 6, r1: 14, size: 0.08, n: 90, color: "#7fb8ff" }} />
    <group position={[0, POD_TOP, 0]} rotation-z={-Math.PI / 2 + sway} scale={[1, POD_R, POD_R]}>
      <J58Pod f={f} open={1} spin={f * 0.5} {...pod} hit={hit ?? pod.hit} />
      {air && <PodAir {...air} />}
    </group>
    {children}
  </Stage3D>
);

/** The upright pod's camera anchors: the mouth, the compressor face, the tubes, the afterburner, the whole pod. */
export const UP = {
  mouth: { look: up(-0.4, 0.2), dir: [0.45, 0.2, 1], d: 9 } as CamAnchor,
  face: { look: up(1.9, 0.1), dir: [0.6, 0.45, 1], d: 7.5 } as CamAnchor,
  tubes: { look: up(4.2, 0.3), dir: [0.5, 0.1, 1], d: 9 } as CamAnchor,
  ab: { look: up(6.3, 0.1), dir: [0.45, -0.15, 1], d: 8 } as CamAnchor,
  whole: { look: up(3.6, 0), dir: [0.35, 0.12, 1], d: 12 } as CamAnchor,
};

/** the same anchors pulled back for the animator (2026-12-21): "close" on the lip no longer fills the frame with the
 * spike, and "wide" on the whole pod keeps it most of the frame's height instead of a thin stick */
export const UP2 = { ...UP, mouth: { ...UP.mouth, d: 12 }, ab: { ...UP.ab, d: 11 }, whole: { ...UP.whole, d: 9 } };

export { POD };
export default IllTag;

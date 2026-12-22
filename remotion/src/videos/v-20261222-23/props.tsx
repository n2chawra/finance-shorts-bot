// Shared bits for v-20261222-21 (how a Chinook's two overlapping rotors never hit each other): the green valley in
// daylight with the Chinook hovering over it, the gliding word camera, the camera anchors and the overlay tag. No figures.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { Chinook, CHK, cue, glow, mat, SHOT_SIZE, Stage3D, type CamAnchor, type CamKey, type ChinookProps, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** params.camera → Camera3D keys: each move a gentle glide that lands before the next word, then parks. */
export function glideKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>, end: number, glide = 28, fov = 38): CamKey[] {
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

/** Where the Chinook hovers. */
export const H: V3 = [0, 6, 0];
export const at = (p: V3): V3 => [H[0] + p[0], H[1] + p[1], H[2] + p[2]];
const mid = (CHK.front[1] + CHK.rear[1]) / 2;

export const A: Record<string, CamAnchor> = {
  top: { look: at([0, mid, 0]), dir: [0.35, 1, 0.14], d: 22 },
  // the overlap from above and a little ahead: close (13) still holds both hubs, the spine and the crossing blades
  // (animator: d 26 → 34, so "close" (17) keeps both hubs and most of both discs in frame instead of cropping them)
  overlap: { look: at([0, mid - 0.3, 0]), dir: [0.55, 1, 0.3], d: 34 },
  side: { look: at([0, 1.6, 0]), dir: [0.12, 0.22, 1], d: 14 },
  aft: { look: at([-2.0, 1.8, 0]), dir: [-0.35, 0.55, 1], d: 15 },
  spine: { look: at([0, 1.7, 0]), dir: [0.1, 0.65, 1], d: 12 },
  fwd: { look: at([2.2, 1.8, 0]), dir: [0.45, 0.5, 1], d: 15 },
  whole: { look: at([0, 1.6, 0]), dir: [0.5, 0.75, 1], d: 18 },
  cargo: { look: at([0, -1.4, 0]), dir: [0.4, 0.3, 1], d: 15 },
  /** the useful-load plate on the cabin's side, seen from low on that side, level with the rotor plane, so the blades pass above it */
  plate: { look: at([0.3, 1.25, 0.8]), dir: [0.35, 0.1, 1], d: 12 },
  /** a gentle push from the same side as `whole`, on the hubs and the spine between them */
  near: { look: at([0, 1.9, 0]), dir: [0.5, 0.75, 1], d: 14.5 },
  /** the whole helicopter from lower down, so the glide to the plate is a short drop, not an orbit */
  wholeLow: { look: at([0, 1.6, 0]), dir: [0.45, 0.38, 1], d: 18 },
  /** along the spine toward the front transmission, where the glow arrives */
  spineF: { look: at([1.1, 1.7, 0]), dir: [0.25, 0.6, 1], d: 13 },
  /** high over the x-rayed body, the spine running corner to corner of the portrait frame, so the whole shaft fits */
  spineTop: { look: at([0, 1.7, 0]), dir: [0.7, 1, 0.55], d: 16 },
  spineTopF: { look: at([0.9, 1.7, 0]), dir: [0.7, 1, 0.55], d: 14 },
  /** high over the tail: both engine pods either side of the aft pylon and the combining gearbox between them */
  aftTop: { look: at([-1.9, 1.5, 0]), dir: [0.25, 0.4, 1], d: 13 },
  /** a short push on the gearbox from the same side, the rotor plane staying above the frame's middle */
  aftNear: { look: at([-2.2, 1.6, 0]), dir: [0.25, 0.4, 1], d: 10 },
  /** the front disc from the side, the whole helicopter in a wide frame (the disc's size reads against the body) */
  discSide: { look: at([0.9, 1.9, 0]), dir: [0.22, 0.32, 1], d: 9 },
  /** close on the point over the spine where the two rotors' blades meet */
  meet: { look: at([0, mid + 0.1, 0]), dir: [0.55, 1, 0.35], d: 20 },
  /** close on the synchronising shaft from above (close = 8: the shaft, both transmissions and the hubs' masts) */
  shaftClose: { look: at([0, 1.62, 0]), dir: [0.5, 1, 0.6], d: 22 },
  /** close on the combining gearbox at the back, from above */
  combClose: { look: at([-2.1, 1.7, 0]), dir: [0.7, 1, 0.55], d: 12 },
  /** from behind the tail, nearly level, under the rotor plane: both engines either side, the gearbox between them */
  aftLevel: { look: at([-2.2, 1.45, 0]), dir: [-1, 0.16, 0.22], d: 9 },
  aftLevelN: { look: at([-2.3, 1.55, 0]), dir: [-1, 0.16, 0.22], d: 13 },
  /** flying with the container slung under: wide (23) holds the helicopter and the load */
  flyW: { look: at([0, -0.6, 0]), dir: [0.45, 0.22, 1], d: 11 },
  /** the Chinook and the container hanging under it, from low on the side: tall, so it fills the portrait frame */
  lift: { look: at([0, -1.2, 0]), dir: [0.45, 0.22, 1], d: 22 },
};

const SKY = { top: "#245ea6", bottom: "#9fc4e4", glow: "rgba(255,255,255,0.06)" };

/** The valley: a green floor, rolling hills, a river and scattered trees (seeded, so every frame is the same). */
const Valley: React.FC = () => {
  const grass = mat("clay", "#2b5a1c", { sheen: 0 }), hill = mat("clay", "#244c19", { sheen: 0 }), tree = mat("clay", "#173a17", { sheen: 0 }), trunk = mat("clay", "#4a3424", { sheen: 0 });
  const field = mat("clay", "#5c7a26", { sheen: 0 }), field2 = mat("clay", "#1f4a1a", { sheen: 0 });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={grass} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -14]} material={mat("glossy", "#2d5f86", { roughness: 0.15 })}><planeGeometry args={[400, 5]} /></mesh>
      {/* fields of a different green, so the valley floor has scale and texture under the rotors */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = Math.sin(i * 91.7) * 31337.1, fx = a - Math.floor(a);
        return <mesh key={`fl${i}`} rotation-x={-Math.PI / 2} rotation-z={0.3 * (fx - 0.5)} position={[(i - 4.5) * 9, 0.01, (fx - 0.5) * 18 + 6]} material={i % 2 ? field : field2}><planeGeometry args={[7, 10 + 6 * fx]} /></mesh>;
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123;
        const fx = a - Math.floor(a), fz = b - Math.floor(b);
        return <mesh key={i} position={[(fx - 0.5) * 160, -6, -40 - fz * 80]} scale={[24 + 20 * fz, 14 + 10 * fx, 18]} material={hill}><sphereGeometry args={[1, 24, 16]} /></mesh>;
      })}
      {Array.from({ length: 60 }, (_, i) => {
        const a = Math.sin(i * 39.425) * 24634.6345, b = Math.sin(i * 7.13) * 9134.21;
        const fx = a - Math.floor(a), fz = b - Math.floor(b);
        const x = (fx - 0.5) * 70, z = (fz - 0.5) * 60;
        if (Math.abs(x) < 6 && Math.abs(z) < 6) return null;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.5, 0]} material={trunk}><cylinderGeometry args={[0.12, 0.15, 1, 6]} /></mesh>
            <mesh position={[0, 1.6, 0]} material={tree} castShadow><coneGeometry args={[0.8, 2.2, 10]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** The valley in daylight and the Chinook hovering at H (bobbing a little). */
export const Valley3D: React.FC<{ f: number; heli: ChinookProps; children?: React.ReactNode; overlay?: React.ReactNode; inHeli?: React.ReactNode; dof?: number; bob?: number; rise?: number; hit?: number[] }> = ({ f, heli, children, overlay, inHeli, dof = 0.06, bob = 1, rise = 0, hit }) => (
  <Stage3D backdrop={SKY} floor={false} bloom={0.35} dof={dof} blur={0.45} light={0.6} threshold={1} exposure={1.0} grade={{ base: "day", contrast: 0.5, saturation: 1.3 }} vignette={0.3} fog={{ color: "#8fb3d4", near: 90, far: 260 }} overlay={overlay}>
    <directionalLight position={[12, 20, 10]} intensity={2.4} color="#fff1dc" castShadow />
    <hemisphereLight args={["#9cc4ee", "#1d2a18", 0.3]} />
    <Valley />
    <group position={[H[0], H[1] + rise + bob * 0.08 * Math.sin(f / 18), H[2]]} rotation-z={0.02 * Math.sin(f / 26)}>
      <Chinook f={f} darkXray {...heli} hit={hit ?? heli.hit} />
      {inHeli}
    </group>
    {children}
  </Stage3D>
);

export default IllTag;

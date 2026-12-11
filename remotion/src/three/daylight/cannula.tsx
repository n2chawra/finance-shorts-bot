// A night emergency bay and the IV cannula (first made for v-20261211-72, why the needle comes out and a soft tube
// stays, and why the widest cannula is chosen in an emergency): a hospital bay at night (vinyl floor, pale walls, a
// window on the night, a bed with a pillow and sheet under a warm lamp, a door with a red beacon that turns on
// `alarm`), a model arm resting on the pillow, a drip stand with a saline bag, a drip chamber whose drops fall at
// `rate` and a line; a steel trolley with a tray and a drawer that slides out (`drawer`); the cannula itself (a
// coloured hub with wings and a port cap, a soft see-through catheter, a steel needle with a bevel and a clear
// needle hub that slides out by `pull`), a clear gel block with a channel that the needle opens (`open`); a race rig
// (three saline bags on a bar, each running through its own cannula into a tall measuring jar whose level rises
// (`levels`), streams whose thickness and speed follow the tube (`open`), a minute timer that sweeps (`sweep`) and tags
// whose figures are props); two tubes cut open lengthwise with saline beads flowing inside (`CutTubes`). Units:
// metres, y up, the camera side +z. Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish, glass } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";
import { LabelPlate } from "./lpg";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** night: the moon's cool light through the window from the back-left; the warm lamp does the work */
export const ER_SUN: V3 = [-8, 9, -7];
export const ER_FOG = { near: 10, far: 40 };
export const ER_FOG_COLOR = "#233046";

/** cannula colours (the usual scheme; makers differ) */
export const CANNULA = { blue: "#2f7fe0", green: "#2fae4a", orange: "#f07a1a", pink: "#ec6fa8" };

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.05, see = 0): THREE.Material {
  const s = q(see);
  const k = `cn${key}|${color}|${s}|${rough}|${metal}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  if (s > 0) { m.transparent = true; m.opacity = 1 - 0.85 * s; m.depthWrite = s < 0.5; }
  matCache.set(k, m);
  return m;
}
function flat(key: string, color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `cnf${key}|${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, transparent: o < 1 || additive, opacity: o, depthWrite: false, toneMapped: false,
    side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  matCache.set(k, m);
  return m;
}
let clearMat: THREE.Material | null = null;
const clear = () => (clearMat ??= glass("#eef6fb", { opacity: 0.28 }));

// ---- the bay -------------------------------------------------------------------------------------------

/** the bay's layout (metres) */
export const ER = {
  bedTop: 0.62,
  arm: [0.05, 0.77, -0.15] as V3,
  /** where the cannula sits on the arm (its hub), pointing along -x into the arm */
  site: [0.18, 0.815, -0.15] as V3,
  tray: [0.95, 0.92, 0.35] as V3,
  drip: [-0.45, 0, -0.75] as V3,
  door: [2.2, 0, -1.6] as V3,
};

/** the bay at night: floor, walls with a window, the bed under its lamp, a door with a red beacon (`alarm` 0..1, turning on `t`) */
export const ErBay: React.FC<{ alarm?: number; t?: number; lamp?: number }> = ({ alarm = 0, t = 0, lamp = 1 }) => {
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9fb3ad", roughness: 0.35, metalness: 0.05 }), []);
  const wall = mat("wall", "#d7e3de", 0.85);
  const tex = glowTexture();
  const beam = t * 0.12;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0.5]} receiveShadow material={floorMat}><planeGeometry args={[10, 8]} /></mesh>
      <mesh position={[0, 1.5, -1.7]} receiveShadow material={wall}><planeGeometry args={[10, 3]} /></mesh>
      <mesh position={[-2.6, 1.5, 0.3]} rotation-y={Math.PI / 2} receiveShadow material={wall}><planeGeometry args={[4, 3]} /></mesh>
      {/* a teal dado line and the night window */}
      <mesh position={[0, 0.9, -1.69]} material={mat("dado", "#4f8f88", 0.6)}><planeGeometry args={[10, 0.06]} /></mesh>
      <mesh position={[-1.3, 1.6, -1.68]} material={flat("night", "#1b2a48")}><planeGeometry args={[1.2, 0.9]} /></mesh>
      {[[0, 0.47], [0, -0.47]].map(([, dy], i) => <mesh key={i} position={[-1.3, 1.6 + dy!, -1.67]} material={mat("wf", "#e9ecea", 0.4)}><boxGeometry args={[1.28, 0.05, 0.04]} /></mesh>)}
      {[-0.62, 0, 0.62].map((dx) => <mesh key={dx} position={[-1.3 + dx, 1.6, -1.67]} material={mat("wf", "#e9ecea", 0.4)}><boxGeometry args={[0.05, 0.98, 0.04]} /></mesh>)}
      {/* the bed: frame, mattress, sheet, pillow */}
      <group position={[0, 0, -0.45]}>
        <mesh position={[0, 0.3, 0]} castShadow material={mat("bedframe", "#c9d0d4", 0.35, 0.7)}><boxGeometry args={[2.0, 0.08, 0.95]} /></mesh>
        {[[-0.95, -0.42], [0.95, -0.42], [-0.95, 0.42], [0.95, 0.42]].map(([x, z], i) => <mesh key={i} position={[x!, 0.15, z!]} material={mat("bedleg", "#9aa3a8", 0.4, 0.8)}><cylinderGeometry args={[0.025, 0.025, 0.3, 10]} /></mesh>)}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow material={mat("mattress", "#f1f3f2", 0.9)}><BevelGeometry args={[1.95, 0.2, 0.9]} /></mesh>
        <mesh position={[0.25, 0.56, 0.02]} castShadow receiveShadow material={mat("sheet", "#cfe2ea", 0.95)}><BevelGeometry args={[1.3, 0.04, 0.94]} /></mesh>
        <mesh position={[-0.7, 0.6, 0]} castShadow material={mat("headrail", "#c9d0d4", 0.35, 0.7)}><boxGeometry args={[0.05, 0.6, 0.95]} /></mesh>
      </group>
      <mesh position={[0.1, 0.66, -0.15]} castShadow receiveShadow material={mat("pillow", "#f7f7f4", 0.95)} scale={[1.1, 0.25, 0.8]}><sphereGeometry args={[0.24, 24, 16]} /></mesh>
      {/* the lamp over the bed */}
      <mesh position={[0.1, 2.25, -0.3]} material={mat("lamp", "#e6e9eb", 0.4, 0.5)}><cylinderGeometry args={[0.18, 0.24, 0.12, 24, 1, true]} /></mesh>
      {lamp > 0 && <pointLight position={[0.1, 2.0, -0.2]} intensity={9 * lamp} distance={6} decay={1.5} color="#ffe6c2" castShadow />}
      {lamp > 0 && <pointLight position={[1.2, 1.6, 1.2]} intensity={2.2 * lamp} distance={6} decay={1.5} color="#cfe0ff" />}
      {/* the door and its beacon */}
      <group position={ER.door}>
        <mesh position={[0, 1.05, 0.01]} material={mat("door", "#8fa6a0", 0.6)}><BevelGeometry args={[1.0, 2.1, 0.05]} /></mesh>
        <mesh position={[0.35, 1.05, 0.05]} material={mat("doorh", "#c9ccce", 0.3, 0.9)}><boxGeometry args={[0.03, 0.18, 0.03]} /></mesh>
        <mesh position={[0, 2.28, 0.08]} material={mat("beaconb", "#333", 0.5)}><cylinderGeometry args={[0.07, 0.08, 0.04, 20]} /></mesh>
        <mesh position={[0, 2.35, 0.08]} material={flat("beacon", alarm > 0.1 ? "#ff2a1a" : "#6b2a26", 0.9)}><sphereGeometry args={[0.07, 20, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
        {alarm > 0 && (
          <group>
            <sprite position={[0, 2.37, 0.12]} scale={[0.6 * alarm, 0.6 * alarm, 1]}><spriteMaterial map={tex} color="#ff3a22" transparent opacity={0.8 * alarm} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></sprite>
            <pointLight position={[Math.cos(beam) * 0.5, 2.3, 0.3 + Math.sin(beam) * 0.5]} intensity={4 * alarm} distance={5} decay={1.5} color="#ff3020" />
          </group>
        )}
      </group>
    </group>
  );
};

/** a model arm (forearm and hand) resting on the pillow along +x, palm down */
export const ModelArm: React.FC<{ at?: V3 }> = ({ at = ER.arm }) => {
  const skin = mat("skin", "#c98d68", 0.55);
  return (
    <group position={at}>
      <mesh position={[-0.12, 0.0, 0]} rotation-z={Math.PI / 2} castShadow receiveShadow material={skin} scale={[1, 1, 0.82]}><capsuleGeometry args={[0.045, 0.32, 8, 20]} /></mesh>
      {/* the upper arm in a pale-blue gown sleeve, running off the pillow toward the body */}
      <mesh position={[-0.5, -0.02, -0.06]} rotation-z={Math.PI / 2} rotation-y={0.25} castShadow receiveShadow material={mat("gown", "#9cc3dc", 0.85)}><capsuleGeometry args={[0.06, 0.34, 8, 20]} /></mesh>
      <mesh position={[0.17, 0.0, 0]} castShadow receiveShadow material={skin} scale={[1.15, 0.45, 0.85]}><sphereGeometry args={[0.07, 24, 16]} /></mesh>
      {[-0.03, -0.01, 0.01, 0.03].map((dz, i) => <mesh key={i} position={[0.25, -0.006, dz * 1.2]} rotation-z={Math.PI / 2 - 0.1} castShadow material={skin}><capsuleGeometry args={[0.009, 0.06, 4, 10]} /></mesh>)}
      <mesh position={[0.18, -0.005, 0.06]} rotation-y={-0.6} rotation-z={Math.PI / 2} castShadow material={skin}><capsuleGeometry args={[0.011, 0.04, 4, 10]} /></mesh>
    </group>
  );
};

/** see-through tape over the cannula's wings */
export const Tape: React.FC<{ at: V3; k?: number }> = ({ at, k = 1 }) => (k > 0 ? (
  <mesh position={at} rotation-x={-Math.PI / 2} scale={[k, 1, 1]} material={flat("tape", "#f7f3ea", 0.55)}><planeGeometry args={[0.05, 0.035]} /></mesh>
) : null);

// ---- the cannula ---------------------------------------------------------------------------------------------

/** the cannula's dimensions (metres, drawn a little thick so it reads): the catheter runs from the hub along -x */
export const CN = { cath: 0.045, cathR: 0.0022, hubL: 0.016, hubR: 0.005, needleL: 0.075, needleR: 0.0012, tipOut: 0.004 };

/** an IV cannula at `at` pointing along -x (turned by `yaw`, tilted by `pitch`): coloured hub with wings and a port
 * cap, a soft catheter (`bend` curves it, `see` makes it clear), the steel needle threaded inside it with its bevel just
 * past the catheter's tip and its clear needle hub behind the cannula's; `pull` 0..1 draws the needle out along +x
 * (`needle` false hides it); `s` scales the whole thing for a close-up */
export const Cannula: React.FC<{ at: V3; color: string; pull?: number; needle?: boolean; bend?: number; see?: number; yaw?: number; pitch?: number; s?: number; cath?: boolean }> = ({
  at, color, pull = 0, needle = true, bend = 0, see = 0, yaw = 0, pitch = 0, s = 1, cath = true,
}) => {
  const hub = mat(`hub${color}`, color, 0.35, 0.05);
  const steelM = mat("needle", "#d9dde2", 0.18, 1);
  const cathGeo = useMemo(() => {
    const pts = Array.from({ length: 9 }, (_, i) => {
      const u = i / 8;
      return new THREE.Vector3(-u * CN.cath, Math.sin(u * Math.PI) * bend * 0.008 + u * u * bend * 0.006, 0);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, CN.cathR, 12);
  }, [bend]);
  const nx = pull * (CN.needleL + 0.01);
  return (
    <group position={at} rotation-y={yaw} rotation-z={pitch} scale={s}>
      {/* the hub */}
      <mesh position={[CN.hubL / 2, 0, 0]} rotation-z={Math.PI / 2} castShadow material={hub}><cylinderGeometry args={[CN.hubR, CN.hubR * 0.8, CN.hubL, 20]} /></mesh>
      <mesh position={[0.002, 0, 0]} rotation-z={Math.PI / 2} castShadow material={hub}><cylinderGeometry args={[CN.hubR * 0.55, CN.hubR * 0.8, 0.005, 16]} /></mesh>
      {/* wings */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0.006, -0.002, side * 0.009]} rotation-x={-Math.PI / 2} castShadow material={hub}>
          <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-0.006, 0), new THREE.Vector2(0.008, 0), new THREE.Vector2(0.004, side * 0.009), new THREE.Vector2(-0.004, side * 0.009)])]} />
        </mesh>
      ))}
      {/* the injection port with its cap */}
      <mesh position={[0.008, 0.006, 0]} castShadow material={hub}><cylinderGeometry args={[0.0025, 0.003, 0.006, 14]} /></mesh>
      <mesh position={[0.008, 0.0095, 0]} castShadow material={mat("cap", "#f4f4f2", 0.4)}><cylinderGeometry args={[0.0032, 0.0032, 0.002, 14]} /></mesh>
      {/* the soft catheter */}
      {cath && <mesh geometry={cathGeo} castShadow material={see > 0.3 ? clear() : mat("cath", "#eef2f4", 0.25, 0, 0.3)} />}
      {/* the needle and its clear hub */}
      {needle && (
        <group position={[nx, 0, 0]}>
          <mesh position={[(CN.hubL - CN.needleL - CN.tipOut + CN.hubL) / 2 - 0.004, 0, 0]} rotation-z={Math.PI / 2} castShadow material={steelM}><cylinderGeometry args={[CN.needleR, CN.needleR, CN.needleL - 0.012, 10]} /></mesh>
          <mesh position={[-CN.cath - CN.tipOut + 0.002, 0, 0]} rotation-z={Math.PI / 2} castShadow material={steelM}><coneGeometry args={[CN.needleR, 0.005, 10]} /></mesh>
          <mesh position={[CN.hubL + 0.012, 0, 0]} rotation-z={Math.PI / 2} castShadow material={clear()}><cylinderGeometry args={[0.0042, 0.0042, 0.024, 18]} /></mesh>
          <mesh position={[CN.hubL + 0.026, 0, 0]} rotation-z={Math.PI / 2} castShadow material={mat("plug", "#f2f2f0", 0.5)}><cylinderGeometry args={[0.0045, 0.0045, 0.006, 18]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a clear gel block (standing in for the arm, so nothing real is cut) with a channel along -x from its +x face that
 * opens to depth `open` 0..1 */
export const GelBlock: React.FC<{ at: V3; open: number; w?: number }> = ({ at, open, w = 0.09 }) => (
  <group position={at}>
    <mesh material={glass("#ffd9cf", { opacity: 0.32 })}><BevelGeometry args={[w, 0.05, 0.05]} /></mesh>
    {open > 0 && <mesh position={[w / 2 - (open * w * 0.8) / 2, 0, 0]} rotation-z={Math.PI / 2} material={flat("chan", "#ffffff", 0.35)}><cylinderGeometry args={[0.0028, 0.0028, open * w * 0.8, 10]} /></mesh>}
  </group>
);

// ---- the drip and the trolley ------------------------------------------------------------------------------

/** a saline bag at `at` (its top), filled `fill` 0..1 */
export const SalineBag: React.FC<{ at: V3; fill?: number; s?: number }> = ({ at, fill = 0.85, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, -0.13, 0]} material={clear()}><BevelGeometry args={[0.13, 0.22, 0.045]} /></mesh>
    <mesh position={[0, -0.24 + 0.2 * fill / 2 + 0.005, 0]} material={flat("saline", "#cfe8ff", 0.55)}><boxGeometry args={[0.115, 0.2 * fill, 0.036]} /></mesh>
    <mesh position={[0, -0.155, 0.024]} material={flat("baglabel", "#ffffff", 0.9)}><planeGeometry args={[0.08, 0.05]} /></mesh>
    <mesh position={[0, -0.153, 0.025]} material={flat("baglabelb", "#2f6fd0", 0.9)}><planeGeometry args={[0.08, 0.01]} /></mesh>
    <mesh position={[0, 0.0, 0]} material={mat("bagtop", "#e6e6e6", 0.5)}><torusGeometry args={[0.012, 0.003, 6, 16]} /></mesh>
  </group>
);

/** the drip stand: pole, hook, bag, drip chamber whose drops fall `rate` per second-ish (on `t`), and the line down to `lineTo` */
export const DripStand: React.FC<{ at?: V3; t: number; rate?: number; lineTo?: V3 }> = ({ at = ER.drip, t, rate = 0.5, lineTo }) => {
  const top: V3 = [at[0], 1.85, at[2]];
  const chamber: V3 = [at[0], 1.42, at[2]];
  const line = useMemo(() => {
    if (!lineTo) return null;
    const a = new THREE.Vector3(chamber[0], chamber[1] - 0.06, chamber[2]);
    const b = new THREE.Vector3(...lineTo);
    const m = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -0.35, 0.15));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 48, 0.0025, 8);
  }, [lineTo, chamber[0], chamber[1], chamber[2]]);
  const period = Math.max(4, 30 / Math.max(0.05, rate));
  const ph = (t % period) / period;
  return (
    <group>
      <mesh position={[at[0], 0.95, at[2]]} castShadow material={mat("pole", "#c7ccd0", 0.25, 0.9)}><cylinderGeometry args={[0.012, 0.012, 1.9, 12]} /></mesh>
      <mesh position={[at[0], 0.03, at[2]]} material={mat("base", "#5f676c", 0.4, 0.7)}><cylinderGeometry args={[0.22, 0.24, 0.04, 5]} /></mesh>
      <mesh position={top} rotation-z={Math.PI / 2} material={mat("pole", "#c7ccd0", 0.25, 0.9)}><cylinderGeometry args={[0.006, 0.006, 0.2, 8]} /></mesh>
      <SalineBag at={[at[0], 1.84, at[2]]} />
      <mesh position={chamber} material={clear()}><cylinderGeometry args={[0.009, 0.009, 0.06, 14]} /></mesh>
      <mesh position={[chamber[0], chamber[1] - 0.022, chamber[2]]} material={flat("chliq", "#cfe8ff", 0.7)}><cylinderGeometry args={[0.0085, 0.0085, 0.014, 14]} /></mesh>
      <mesh position={[chamber[0], chamber[1] + 0.025 - ph * 0.04, chamber[2]]} scale={0.0035} material={flat("drop", "#dff1ff", 0.95)}><sphereGeometry args={[1, 10, 8]} /></mesh>
      {line && <mesh geometry={line} material={clear()} />}
    </group>
  );
};

/** a steel trolley with a tray on top at ER.tray height and a drawer that slides out on `drawer` 0..1 */
export const Trolley: React.FC<{ at: V3; drawer?: number }> = ({ at, drawer = 0 }) => {
  const steelM = mat("trolley", "#c3c9cd", 0.3, 0.85);
  return (
    <group position={at}>
      <mesh position={[0, -0.02, 0]} castShadow receiveShadow material={steelM}><BevelGeometry args={[0.6, 0.03, 0.42]} /></mesh>
      <mesh position={[0, 0.0, 0]} receiveShadow material={mat("traytop", "#e5e9ea", 0.35, 0.6)}><BevelGeometry args={[0.5, 0.012, 0.32]} /></mesh>
      {/* a green sterile drape on the tray, a steel kidney dish, cotton swabs and a tape roll */}
      <mesh position={[0, 0.0075, 0]} receiveShadow material={mat("drape", "#3f8f7a", 0.9)}><BevelGeometry args={[0.46, 0.003, 0.29]} /></mesh>
      <mesh position={[-0.17, 0.018, -0.09]} scale={[1.4, 0.35, 0.8]} castShadow material={mat("kidney", "#cfd4d8", 0.2, 0.95)}><sphereGeometry args={[0.045, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0.17 + i * 0.018, 0.016, -0.1]} castShadow material={mat("cotton", "#fbfbf8", 0.95)}><sphereGeometry args={[0.011, 12, 10]} /></mesh>)}
      <mesh position={[0.18, 0.017, 0.1]} rotation-x={Math.PI / 2} castShadow material={mat("taperoll", "#f2efe6", 0.6)}><torusGeometry args={[0.018, 0.008, 10, 24]} /></mesh>
      {/* sealed cannula packets: paper backs with a coloured strip */}
      {[[-0.16, 0.1, 0.3, CANNULA.green], [-0.2, 0.04, -0.2, CANNULA.pink], [0.1, -0.11, 0.1, CANNULA.orange]].map(([x, z, r, c], i) => (
        <group key={i} position={[x as number, 0.011, z as number]} rotation-y={r as number}>
          <mesh receiveShadow castShadow material={mat("packet", "#f4f2ec", 0.7)}><boxGeometry args={[0.13, 0.004, 0.045]} /></mesh>
          <mesh position={[0.04, 0.0025, 0]} material={mat(`pstrip${i}`, c as string, 0.5)}><boxGeometry args={[0.035, 0.002, 0.045]} /></mesh>
        </group>
      ))}
      {[[-0.27, -0.18], [0.27, -0.18], [-0.27, 0.18], [0.27, 0.18]].map(([x, z], i) => <mesh key={i} position={[x!, -0.46, z!]} castShadow material={steelM}><cylinderGeometry args={[0.012, 0.012, 0.88, 8]} /></mesh>)}
      <mesh position={[0, -0.5, 0]} castShadow receiveShadow material={steelM}><BevelGeometry args={[0.58, 0.02, 0.4]} /></mesh>
      <group position={[0, -0.12, 0.02 + drawer * 0.22]}>
        <mesh castShadow material={mat("drawer", "#dfe5e8", 0.35, 0.6)}><BevelGeometry args={[0.5, 0.1, 0.36]} /></mesh>
        <mesh position={[0, 0, 0.185]} material={mat("dh", "#8f979c", 0.3, 0.9)}><boxGeometry args={[0.14, 0.015, 0.015]} /></mesh>
      </group>
      {[[-0.27, -0.18], [0.27, -0.18], [-0.27, 0.18], [0.27, 0.18]].map(([x, z], i) => <mesh key={`w${i}`} position={[x!, -0.89, z!]} rotation-x={Math.PI / 2} material={mat("wheel", "#2a2a2d", 0.8)}><cylinderGeometry args={[0.03, 0.03, 0.02, 14]} /></mesh>)}
    </group>
  );
};

// ---- the race --------------------------------------------------------------------------------------------------

/** the race rig standing at `at`: a bar with three bags; under each a line through a cannula of its colour (laid
 * horizontally at y = 1.15) and a stream into a tall measuring jar on a low table. `open` [b, g, o] 0..1 opens each
 * line; `levels` [b, g, o] 0..1 fills each jar; `tags` are each jar's figure (props) shown with `tagK`; `sweep` 0..1
 * turns the minute timer's hand */
export const RACE = { xs: [-0.42, 0, 0.42], bar: 1.95, can: 1.12, jarTop: 0.82, jarH: 0.36, jarR: 0.075, flows: [0.35, 0.65, 1] };
export const RaceRig: React.FC<{ at: V3; t: number; open: [number, number, number]; levels: [number, number, number]; tags: [string, string, string]; tagK: [number, number, number]; sweep?: number; timerK?: number }> = ({
  at, t, open, levels, tags, tagK, sweep = 0, timerK = 0,
}) => {
  const cols = [CANNULA.blue, CANNULA.green, CANNULA.orange];
  const steelM = mat("rig", "#c3c9cd", 0.3, 0.85);
  const tex = glowTexture();
  return (
    <group position={at}>
      <mesh position={[0, RACE.bar / 2, -0.12]} castShadow material={steelM}><cylinderGeometry args={[0.015, 0.015, RACE.bar, 10]} /></mesh>
      <mesh position={[0, RACE.bar, -0.12]} rotation-z={Math.PI / 2} castShadow material={steelM}><cylinderGeometry args={[0.012, 0.012, 1.1, 10]} /></mesh>
      <mesh position={[0, 1.2, -0.22]} receiveShadow material={mat("board", "#2e4152", 0.7)}><BevelGeometry args={[1.35, 1.75, 0.03]} /></mesh>
      <mesh position={[0, RACE.jarTop - RACE.jarH - 0.02, 0]} castShadow receiveShadow material={mat("table", "#e7ebec", 0.4, 0.3)}><BevelGeometry args={[1.25, 0.04, 0.4]} /></mesh>
      {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, (RACE.jarTop - RACE.jarH - 0.04) / 2, 0]} material={steelM}><cylinderGeometry args={[0.014, 0.014, RACE.jarTop - RACE.jarH - 0.04, 8]} /></mesh>)}
      {RACE.xs.map((x, i) => {
        const o = open[i]!;
        const flow = RACE.flows[i]!;
        const lvl = clamp01(levels[i]!);
        const streamR = 0.005 + 0.014 * flow;
        const jarBase = RACE.jarTop - RACE.jarH;
        return (
          <group key={i} position={[x, 0, 0]}>
            <SalineBag at={[0, RACE.bar - 0.02, -0.12]} fill={0.9 - 0.5 * lvl} />
            {/* the line from the bag down to the cannula */}
            <mesh position={[0, (RACE.bar - 0.26 + RACE.can) / 2, -0.06]} rotation-x={0.12} material={clear()}><cylinderGeometry args={[0.003, 0.003, RACE.bar - 0.26 - RACE.can, 8]} /></mesh>
            <group rotation-z={-Math.PI / 2}>
              <Cannula at={[-RACE.can, 0, 0]} color={cols[i]!} needle={false} s={2.2} />
            </group>
            {/* the stream from the cannula's tip down into the jar */}
            {o > 0 && (
              <group>
                <mesh position={[0, (RACE.can - CN.cath * 2.2 + jarBase + lvl * RACE.jarH) / 2, 0]} material={flat("stream", "#5fb2ff", 0.9 * o)}>
                  <cylinderGeometry args={[streamR * o, streamR * o * 0.8, Math.max(0.001, RACE.can - CN.cath * 2.2 - jarBase - lvl * RACE.jarH), 10]} />
                </mesh>
                {[0, 1, 2, 3, 4, 5].map((k) => {
                  const a = ((t * (0.02 + 0.05 * flow) + k / 6) % 1);
                  const y = RACE.can - CN.cath * 2.2 - a * (RACE.can - CN.cath * 2.2 - jarBase - lvl * RACE.jarH);
                  return <mesh key={k} position={[0, y, 0]} scale={streamR * 1.6 * o} material={flat("sdrop", "#bfe2ff", o)}><sphereGeometry args={[1, 8, 6]} /></mesh>;
                })}
              </group>
            )}
            {/* the jar */}
            <mesh position={[0, jarBase + RACE.jarH / 2, 0]} material={clear()}><cylinderGeometry args={[RACE.jarR, RACE.jarR, RACE.jarH, 28, 1, true]} /></mesh>
            <mesh position={[0, jarBase + 0.002, 0]} material={clear()}><cylinderGeometry args={[RACE.jarR, RACE.jarR, 0.004, 28]} /></mesh>
            {Array.from({ length: 9 }, (_, k) => <mesh key={k} position={[0, jarBase + (k + 1) * RACE.jarH / 10, RACE.jarR + 0.001]} material={flat("tick", "#3a4a5a", 0.7)}><planeGeometry args={[k % 2 ? 0.02 : 0.035, 0.003]} /></mesh>)}
            {lvl > 0.002 && <mesh position={[0, jarBase + (lvl * RACE.jarH) / 2, 0]} material={flat(`jl${i}`, "#3a8fe8", 0.8)}><cylinderGeometry args={[RACE.jarR * 0.96, RACE.jarR * 0.96, lvl * RACE.jarH, 28]} /></mesh>}
            {/* a coloured band on the jar and its tag */}
            <mesh position={[0, jarBase + RACE.jarH + 0.012, 0]} material={mat(`band${i}`, cols[i]!, 0.4)}><cylinderGeometry args={[RACE.jarR + 0.004, RACE.jarR + 0.004, 0.02, 28, 1, true]} /></mesh>
            <LabelPlate at={[0, jarBase + RACE.jarH + 0.1, 0.02]} text={tags[i]!} color={cols[i]!} k={tagK[i]} w={0.26} />
            {o > 0 && <sprite position={[0, jarBase + lvl * RACE.jarH + 0.01, 0]} scale={[0.12 * o, 0.06 * o, 1]}><spriteMaterial map={tex} color="#e8f6ff" transparent opacity={0.6 * o} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></sprite>}
          </group>
        );
      })}
      {/* the minute timer */}
      {timerK > 0 && (
        <group position={[0.72, 1.45, 0]} scale={0.6 + 0.4 * timerK}>
          <mesh rotation-x={Math.PI / 2} material={mat("timer", "#f4f4f1", 0.4)}><cylinderGeometry args={[0.09, 0.09, 0.02, 32]} /></mesh>
          <mesh position={[0, 0, 0.011]} material={mat("timerrim", "#2b2f33", 0.4, 0.5)}><torusGeometry args={[0.09, 0.006, 6, 32]} /></mesh>
          {sweep > 0 && <mesh position={[0, 0, 0.012]} material={flat("sweep", "#ff8a3a", 0.55)}><circleGeometry args={[0.08, 32, Math.PI / 2 - TAU * clamp01(sweep), TAU * clamp01(sweep)]} /></mesh>}
          <mesh position={[Math.sin(TAU * sweep) * 0.035, Math.cos(TAU * sweep) * 0.035, 0.014]} rotation-z={-TAU * sweep} material={flat("hand", "#1b1d20")}><planeGeometry args={[0.006, 0.075]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** two tubes cut open lengthwise, side by side along x, centred at `at`: radii `r` [a, b], colours, saline beads
 * flowing at speeds `v` [a, b] (on `t`), width bars shown on `bars` 0..1 */
export const CutTubes: React.FC<{ at: V3; t: number; r: [number, number]; colors: [string, string]; v: [number, number]; open?: number; bars?: number; n?: [number, number] }> = ({
  at, t, r, colors, v, open = 1, bars = 0, n = [20, 60],
}) => {
  const seeds = useMemo(() => Array.from({ length: 80 }, (_, i) => ({ x: random(`ct${i}`), a: random(`ca${i}`) * TAU, rr: Math.sqrt(random(`cr${i}`)) })), []);
  const L = 1.6;
  return (
    <group position={at}>
      {[0, 1].map((j) => {
        const z = j === 0 ? 0.35 : -0.35;
        const R = r[j]!;
        return (
          <group key={j} position={[0, 0, z]}>
            {/* the back half of the tube (cut toward the viewer) */}
            <mesh rotation-z={Math.PI / 2} material={mat(`tube${j}`, "#f4f7f9", 0.3, 0, 0.15)}>
              <cylinderGeometry args={[R, R, L, 40, 1, true, Math.PI * (0.5 + 0.5 * open), TAU - Math.PI * open]} />
            </mesh>
            {/* the red section edge */}
            <mesh position={[0, 0, 0]} rotation-z={Math.PI / 2} material={flat(`edge${j}`, colors[j]!, 0.9)}>
              <cylinderGeometry args={[R * 1.02, R * 1.02, L, 40, 1, true, Math.PI * (0.5 + 0.5 * open) - 0.05, 0.1]} />
            </mesh>
            <mesh position={[L / 2 + 0.18, 0, 0]} rotation-z={Math.PI / 2} castShadow material={mat(`hubend${j}`, colors[j]!, 0.4)}><cylinderGeometry args={[R * 1.9, R * 1.5, 0.36, 32]} /></mesh>
            {[-1, 1].map((sd) => <mesh key={sd} position={[L / 2 + 0.08, 0, sd * R * 2.1]} rotation-x={-Math.PI / 2} material={mat(`wing${j}`, colors[j]!, 0.45)}><boxGeometry args={[0.2, R * 1.6, 0.02]} /></mesh>)}
            {/* the beads */}
            {seeds.slice(0, n[j]).map((s, i) => {
              const x = -L / 2 + ((s.x + t * v[j]!) % 1) * L;
              return <mesh key={i} position={[x, Math.cos(s.a) * s.rr * R * 0.8, Math.sin(s.a) * s.rr * R * 0.8 * 0.5 - R * 0.2]} scale={0.022} material={flat("bead", "#3a8fe8", 0.95)}><sphereGeometry args={[1, 10, 8]} /></mesh>;
            })}
            {/* the width bar */}
            {bars > 0 && (
              <group position={[-L / 2 - 0.12, 0, 0]}>
                <mesh scale={[1, bars, 1]} material={flat(`wbar${j}`, colors[j]!, 0.95)}><boxGeometry args={[0.02, R * 2, 0.02]} /></mesh>
                {[-1, 1].map((sd) => <mesh key={sd} position={[0, sd * R * bars, 0]} material={flat(`wcap${j}`, colors[j]!, 0.95)}><boxGeometry args={[0.08, 0.012, 0.02]} /></mesh>)}
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

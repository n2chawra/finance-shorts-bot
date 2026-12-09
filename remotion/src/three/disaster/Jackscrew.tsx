// Jackscrew (2026-12-09, for v-20261209-41 Alaska Airlines 261): a horizontal-stabiliser trim jackscrew close up, the
// MD-80 family's layout: one vertical steel Acme screw, driven from a gearbox and two motors at its foot (in the fin),
// turning through a bronze nut held in a gimbal on the fin's structure; the screw's top is fixed to the stabiliser's
// front spar, so as the screw climbs or sinks the whole stabiliser tilts about its rear hinge. Units: the screw is
// JACKSCREW.LEN tall, centred on x = z = 0, nut at y = JACKSCREW.NUT_Y.
//   - `turn` (radians) spins the screw; `travel` (-1..1) moves it up/down through the nut (and tilts the stabiliser);
//   - `grease` 0..1 coats the threads in an amber film (0: dry, bare steel);
//   - `wear` 0..1 thins the nut's own thread (1: worn to nothing); `hot` walks the nut along the ramp (red = failure);
//   - `strip` 0..1: the last of the nut's thread shears off as curls of metal, then `pull` 0..1 lifts the screw out of the
//     nut and the stabiliser swings to its leading-edge-up stop;
//   - `cut` true opens the nut's front quarter so the threads inside show; `stab` false hides the stabiliser slab.
// Pure function of its props (seeded shavings); no figures. Illustration, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { glow } from "../Proc";
import { rampColor, useDLook } from "./look";

export const JACKSCREW = { LEN: 2.6, R: 0.11, PITCH: 0.085, NUT_Y: 0.15, NUT_R: 0.3, NUT_H: 0.5, TOP: 1.3, STAB_HINGE: 2.0 } as const;
const { LEN, R, PITCH, NUT_Y, NUT_R, NUT_H, TOP, STAB_HINGE } = JACKSCREW;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 24) => Math.round(cl(x) * n) / n;

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private pitch: number, private h: number) { super(); }
  override getPoint(u: number, out = new THREE.Vector3()): THREE.Vector3 {
    const turns = this.h / this.pitch;
    const a = u * turns * Math.PI * 2;
    return out.set(this.r * Math.cos(a), -this.h / 2 + u * this.h, this.r * Math.sin(a));
  }
}

/** The screw: a steel shaft with a square-section (Acme) thread wound round it. */
const Screw: React.FC<{ grease: number; turn: number }> = ({ grease, turn }) => {
  const { paint } = useDLook();
  const thread = useMemo(() => new THREE.TubeGeometry(new Helix(R * 1.05, PITCH, LEN - 0.1), 900, R * 0.22, 4, false), []);
  const greaseM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d79a2b", roughness: 0.25, metalness: 0.1, transparent: true, opacity: 1 }), []);
  greaseM.opacity = q(0.75 * grease);
  return (
    <group rotation-y={turn}>
      <mesh material={paint("metal", "#c5cbd2")} castShadow receiveShadow><cylinderGeometry args={[R, R, LEN, 32]} /></mesh>
      <mesh geometry={thread} material={paint("metal", "#dfe4ea")} castShadow />
      {grease > 0.02 ? <mesh material={greaseM}><cylinderGeometry args={[R * 1.34, R * 1.34, LEN - 0.12, 32, 1, true]} /></mesh> : null}
      {/* the end stop at the top, the coupling at the foot */}
      <mesh position={[0, LEN / 2 + 0.05, 0]} material={paint("steel", "#8b929a")} castShadow><cylinderGeometry args={[R * 1.7, R * 1.7, 0.1, 24]} /></mesh>
      <mesh position={[0, -LEN / 2 - 0.05, 0]} material={paint("steel", "#8b929a")} castShadow><cylinderGeometry args={[R * 1.5, R * 1.5, 0.12, 24]} /></mesh>
    </group>
  );
};

/** The nut in its gimbal: a bronze housing, its inner thread teeth (thinning with wear), trunnions on each side. */
const Nut: React.FC<{ wear: number; hot: number; strip: number; cut: boolean }> = ({ wear, hot, strip, cut }) => {
  const { paint } = useDLook();
  const bronze = hot > 0.02 ? glow(`#${rampColor(0.3 + 0.7 * hot).getHexString()}`, q(0.45 + 0.4 * hot)) : paint("metal", "#b5874a");
  const left = (1 - cl(wear)) * (1 - cl(strip));
  const n = Math.floor(NUT_H / PITCH);
  return (
    <group position={[0, NUT_Y, 0]}>
      <mesh material={bronze} castShadow receiveShadow>
        <cylinderGeometry args={[NUT_R, NUT_R, NUT_H, 40, 1, true, cut ? Math.PI * 0.5 : 0, cut ? Math.PI * 1.5 : Math.PI * 2]} />
      </mesh>
      <mesh material={bronze}><cylinderGeometry args={[R * 1.62, R * 1.62, NUT_H, 40, 1, true, cut ? Math.PI * 0.5 : 0, cut ? Math.PI * 1.5 : Math.PI * 2]} /></mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, s * NUT_H / 2, 0]} rotation-x={-Math.PI / 2} material={bronze}>
          <ringGeometry args={[R * 1.62, NUT_R, 40, 1, cut ? Math.PI * 0.5 : 0, cut ? Math.PI * 1.5 : Math.PI * 2]} />
        </mesh>
      ))}
      {/* thread teeth drawn as thin rings whose section shrinks with wear */}
      {left > 0.02 ? Array.from({ length: n }, (_, i) => (
        <mesh key={`t${i}`} position={[0, -NUT_H / 2 + PITCH * (i + 0.5), 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[R * 1.42, R * 0.2 * left, 6, 40, cut ? Math.PI * 1.5 : Math.PI * 2]} />
          <meshStandardMaterial color={hot > 0.5 ? "#ff6a3a" : "#d3a465"} metalness={0.7} roughness={0.4} emissive={hot > 0.5 ? "#ff3b30" : "#000000"} emissiveIntensity={hot > 0.5 ? 0.6 * hot : 0} />
        </mesh>
      )) : null}
      {/* gimbal trunnions and the yoke that holds the nut to the fin */}
      {[1, -1].map((s) => (
        <mesh key={`g${s}`} position={[0, 0, s * (NUT_R + 0.1)]} rotation-x={Math.PI / 2} material={paint("steel", "#7d848c")} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.2, 16]} />
        </mesh>
      ))}
      <mesh position={[-0.05, 0, 0]} material={paint("steel", "#5f666e")} castShadow>
        <torusGeometry args={[NUT_R + 0.17, 0.035, 8, 40]} />
      </mesh>
    </group>
  );
};

/** Curls of metal shaved off the nut's thread, falling. */
const Shavings: React.FC<{ k: number; seed: string }> = ({ k, seed }) => {
  if (k <= 0.01) return null;
  return (
    <group position={[0, NUT_Y, 0]}>
      {Array.from({ length: 26 }, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2, d = 0.25 + 0.5 * random(`${seed}d${i}`);
        const fall = k * (0.6 + 1.4 * random(`${seed}f${i}`));
        return (
          <mesh key={i} position={[Math.cos(a) * d * k, -fall * 1.2, Math.sin(a) * d * k]} rotation={[a * 3 + k * 4, a, k * 6]}>
            <torusGeometry args={[0.035, 0.008, 4, 10, Math.PI * 1.3]} />
            <meshStandardMaterial color="#d9a25a" metalness={0.8} roughness={0.3} emissive="#ff8a2a" emissiveIntensity={0.4 * (1 - k)} />
          </mesh>
        );
      })}
    </group>
  );
};

export type JackscrewProps = {
  turn?: number; travel?: number; grease?: number; wear?: number; hot?: number; strip?: number; pull?: number;
  cut?: boolean; stab?: boolean; seed?: string; stabColor?: string;
};

export const Jackscrew: React.FC<JackscrewProps> = ({ turn = 0, travel = 0, grease = 1, wear = 0, hot = 0, strip = 0, pull = 0, cut = true, stab = true, seed = "jackscrew", stabColor = "#e9edf1" }) => {
  const { paint } = useDLook();
  const lift = 0.25 * travel + 0.9 * cl(pull);
  const tilt = -(Math.atan2(lift, STAB_HINGE) + 0.2 * cl(pull));
  return (
    <group>
      {/* the gearbox and its two trim motors at the foot */}
      <group position={[0, -LEN / 2 - 0.32, 0]}>
        <mesh material={paint("steel", "#59616a")} castShadow receiveShadow><boxGeometry args={[0.6, 0.4, 0.5]} /></mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[0, -0.05, s * 0.42]} rotation-x={Math.PI / 2} material={paint("steel", "#3d444c")} castShadow><cylinderGeometry args={[0.15, 0.15, 0.36, 24]} /></mesh>
        ))}
      </group>
      <group position={[0, lift, 0]}>
        <Screw grease={grease} turn={turn} />
      </group>
      <Nut wear={wear} hot={hot} strip={strip} cut={cut} />
      <Shavings k={cl(strip)} seed={seed} />
      {/* the fin's frame either side, for scale */}
      {[1, -1].map((s) => (
        <mesh key={`f${s}`} position={[-0.1, 0, s * 0.75]} material={paint("steel", "#4b525a")} receiveShadow><boxGeometry args={[0.1, LEN + 0.8, 0.06]} /></mesh>
      ))}
      {stab ? (
        <group position={[STAB_HINGE, TOP + 0.06, 0]} rotation-z={tilt}>
          <group position={[-STAB_HINGE, 0, 0]}>
            {/* the stabiliser's front spar fitting on the screw top, then the surface running aft to the hinge */}
            <mesh position={[STAB_HINGE / 2 + 0.2, 0, 0]} material={paint("body", stabColor)} castShadow receiveShadow><boxGeometry args={[STAB_HINGE + 0.6, 0.12, 2.6]} /></mesh>
            <mesh position={[0, -0.03, 0]} material={paint("steel", "#8b929a")} castShadow><boxGeometry args={[0.3, 0.2, 0.4]} /></mesh>
          </group>
          <mesh rotation-x={Math.PI / 2} material={paint("steel", "#6a7179")}><cylinderGeometry args={[0.06, 0.06, 2.8, 16]} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

// chip: this video's models, shared by its places. The Blackwell package (two dies side by side on one package, the
// tall memory stacks round them, the seam between the dies), a compute tray (board, the Grace processor and its two
// GPUs under liquid cold plates) and the rack they sit in (trays above and below a band of switch trays, the copper
// spine at its back). Proportions are illustrations, not to scale. No figures in here.
import React from "react";
import { Block, Die, glow, mat, pcbTexture, Top, TECH, type V3 } from "../../three/index";
import { q } from "./kit";

type Group = React.JSX.IntrinsicElements["group"];

export const GREEN = "#76d13a"; // the accent for "one GPU"
export const DIE = { w: 0.92, d: 1.24, gap: 0.08, t: 0.07 } as const;
export const SUB = { w: 3.1, d: 2.5, t: 0.1 } as const;
/** the memory stacks: four per die, two above and two below it */
export const HBM_AT: V3[] = [-1, 1].flatMap((s) => [-1, 1].flatMap((zz) => [-0.27, 0.27].map((dx) => [s * (DIE.w / 2 + DIE.gap / 2) + dx * 1.2, 0, zz * (DIE.d / 2 + 0.36)] as V3)));
export const dieX = (s: -1 | 1, sep = 0) => s * (DIE.w / 2 + DIE.gap / 2 + sep);

/** One stack of memory: thin layers of silicon piled up, with a glowing edge when `lit`. */
export const HBMStack: React.FC<Group & { lit?: number; layers?: number; spread?: number }> = ({ lit = 0, layers = 8, spread = 0, ...g }) => (
  <group {...g}>
    {Array.from({ length: layers }, (_, i) => (
      <mesh key={i} position={[0, 0.022 + i * (0.04 + spread * 0.06), 0]} material={i === layers - 1 ? mat("silicon", "#3a3f6a") : mat("ceramic", "#2c3140", { emissive: "#5ad1ff", emissiveIntensity: q(lit * 0.9, 10) })} castShadow>
        <boxGeometry args={[0.44, 0.034, 0.5]} />
      </mesh>
    ))}
  </group>
);

/** The Blackwell package: substrate, interposer, two dies and eight memory stacks. `lit` glows the dies, `seam` the
 * link between them, `hbm` the memory, `sub` the wiring in the package; `explode` lifts the layers apart; `sep` pulls
 * the two dies apart sideways; `one` rings both dies in green as one GPU; `lid` 0..1 lays a cold plate on top. */
export const BWPackage: React.FC<Group & { lit?: number; litL?: number; litR?: number; seam?: number; hbm?: number; sub?: number; explode?: number; sep?: number; one?: number; lid?: number; f?: number }> = ({
  lit = 0.4, litL, litR, seam = 0, hbm = 0, sub = 0, explode = 0, sep = 0, one = 0, lid = 0, f = 0, ...g
}) => {
  const e = explode;
  const yInt = SUB.t + 0.05 + e * 0.5, yDie = yInt + 0.05 + e * 0.55, yHbm = yInt + 0.04 + e * 0.95;
  return (
    <group {...g}>
      {/* the package substrate: dark green-black laminate with gold pads */}
      <Block size={[SUB.w, SUB.t, SUB.d]} radius={0.02} preset="pcbDark" position={[0, SUB.t / 2, 0]} />
      <Top w={SUB.w * 0.99} d={SUB.d * 0.99} y={SUB.t + 0.0015} map={pcbTexture("bw-sub", "map", "#17251c", 512)} emissive="#ffb340" emissiveIntensity={q(sub * 0.5, 10)} />
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * SUB.w * 0.46, SUB.t + 0.012, Math.sin(a) * SUB.d * 0.44]} material={mat("solder", "#c9ccd2")}><boxGeometry args={[0.08, 0.025, 0.05]} /></mesh>;
      })}
      {/* the interposer: the slab of fine wiring the dies and memory sit on */}
      <group position={[0, yInt, 0]}>
        <Block size={[2.3, 0.05, 2.15]} radius={0.01} preset="ceramic" color="#3b3528" />
        <mesh position={[0, 0.027, 0]} rotation-x={-Math.PI / 2} material={glow("#ffb340", q(0.15 + sub * 0.6, 10))}><planeGeometry args={[2.2, 0.04]} /></mesh>
        {[-0.6, 0.6].map((z) => <mesh key={z} position={[0, 0.027, z]} rotation-x={-Math.PI / 2} material={glow("#ffb340", q(sub * 0.5, 10))}><planeGeometry args={[2.1, 0.02]} /></mesh>)}
      </group>
      {/* the two dies */}
      {([-1, 1] as const).map((s) => (
        <Die key={s} size={1} seed={`bw-${s}`} cores={[3, 4]} lit={q(s < 0 ? (litL ?? lit) : (litR ?? lit), 20)} thick={DIE.t} scale={[DIE.w, 1, DIE.d]} position={[dieX(s, sep), yDie, 0]} />
      ))}
      {/* the seam: the link across the gap */}
      {seam > 0.02 && Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[0, yDie + 0.03, -DIE.d / 2 + 0.08 + (i * (DIE.d - 0.16)) / 13]} material={glow(i % 3 ? TECH.cyan : TECH.white, q(seam * (0.5 + 0.5 * Math.max(0, Math.sin(f * 0.35 + i * 0.9))), 10))}>
          <boxGeometry args={[DIE.gap + sep * 2 + 0.06, 0.012, 0.03]} />
        </mesh>
      ))}
      {/* memory stacks */}
      {HBM_AT.map((p, i) => <HBMStack key={i} lit={hbm} position={[p[0] + Math.sign(p[0]) * sep, yHbm, p[2]]} />)}
      {/* one GPU: a green ring round both dies */}
      {one > 0.02 && (
        <mesh position={[0, yDie + 0.06, 0]} rotation-x={-Math.PI / 2} material={glow(GREEN, q(one, 10))}>
          <ringGeometry args={[1.18 + sep, 1.24 + sep, 4, 1]} />
        </mesh>
      )}
      {/* the cold plate laid on top */}
      {lid > 0.02 && (
        <group position={[0, yDie + 0.18 + (1 - lid) * 1.6, 0]}>
          <Block size={[2.5, 0.16, 2.2]} radius={0.04} preset="copper" color="#c98a5a" />
          {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.2, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#9aa3ad")}><cylinderGeometry args={[0.09, 0.09, 2.6, 16]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

/** A small package for the Grace processor: one die with memory chips beside it. */
export const GracePackage: React.FC<Group & { lit?: number }> = ({ lit = 0.3, ...g }) => (
  <group {...g}>
    <Block size={[1.6, 0.08, 1.9]} radius={0.02} preset="pcbDark" position={[0, 0.04, 0]} />
    <Die size={0.8} seed="grace" cores={[4, 4]} lit={q(lit)} thick={0.06} position={[0, 0.11, 0.2]} />
    {[-0.5, -0.17, 0.17, 0.5].map((x) => <mesh key={x} position={[x, 0.11, -0.62]} material={mat("glossy", "#1a1c24")}><boxGeometry args={[0.26, 0.05, 0.34]} /></mesh>)}
  </group>
);

/** A compute tray (top open), along x: one Grace and two Blackwell packages on each half of the board (illustrative
 * layout). `plates` 1 = cold plates on, 0 = lifted away; `flow` runs coolant in the pipes; `grace`/`gpus` glow those
 * chips; `trio` rings the first Grace and its two GPUs; `pick` lifts the first GPU package up. */
export const TRAY = { w: 9, d: 5.2, h: 0.7 } as const;
export const GPU_AT: V3[] = [[-2.9, 0, -1.2], [-2.9, 0, 1.2], [1.6, 0, -1.2], [1.6, 0, 1.2]];
export const GRACE_AT: V3[] = [[-0.9, 0, 0], [3.6, 0, 0]];
export const ComputeTray: React.FC<Group & { f?: number; plates?: number; flow?: number; grace?: number; gpus?: number; trio?: number; pick?: number; seam?: number; lights?: number }> = ({
  f = 0, plates = 1, flow = 0, grace = 0.2, gpus = 0.3, trio = 0, pick = 0, seam = 0, lights = 0.6, ...g
}) => {
  const lift = 1 - plates;
  return (
    <group {...g}>
      {/* chassis */}
      <Block size={[TRAY.w, 0.08, TRAY.d]} radius={0.03} preset="brushed" color="#6d7480" position={[0, 0.04, 0]} />
      {[-1, 1].map((s) => <Block key={s} size={[TRAY.w, TRAY.h, 0.06]} radius={0.01} preset="brushed" color="#5b626e" position={[0, TRAY.h / 2, s * TRAY.d / 2]} />)}
      <Block size={[0.12, TRAY.h, TRAY.d]} radius={0.01} preset="blackPlastic" position={[TRAY.w / 2, TRAY.h / 2, 0]} />
      {/* front panel lights */}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[TRAY.w / 2 + 0.07, 0.35, -1.5 + i * 0.6]} rotation-y={Math.PI / 2} material={glow(i % 2 ? GREEN : TECH.cyan, q(lights * (0.4 + 0.6 * ((Math.floor(f / (4 + i)) + i) % 3 ? 1 : 0)), 10))}><planeGeometry args={[0.08, 0.05]} /></mesh>)}
      {/* the board */}
      <group position={[-0.3, 0.12, 0]}>
        <Block size={[8.2, 0.06, 4.8]} radius={0.01} preset="pcb" color="#103424" />
        <Top w={8.15} d={4.75} y={0.031} map={pcbTexture("tray-board", "map", "#103424", 1024)} />
      </group>
      {GRACE_AT.map((p, i) => <GracePackage key={i} lit={grace} position={[p[0] - 0.3, 0.15, p[2]]} scale={0.8} />)}
      {GPU_AT.map((p, i) => (
        <BWPackage key={i} lit={gpus} seam={seam} f={f} position={[p[0] - 0.3, 0.15 + (i === 0 ? pick * 2.2 : 0), p[2]]} scale={0.62} rotation-y={i === 0 ? pick * 0.5 : 0} />
      ))}
      {/* cold plates and their pipes */}
      {[...GPU_AT, ...GRACE_AT].map((p, i) => (
        <group key={i} position={[p[0] - 0.3, 0.42 + lift * (1.6 + 0.15 * (i % 3)), p[2]]}>
          <Block size={i < 4 ? [1.75, 0.14, 1.5] : [1.2, 0.14, 1.4]} radius={0.03} preset="copper" color="#c98a5a" />
          <mesh position={[0, 0.1, 0]} material={mat("brushed", "#a7aeb8")}><boxGeometry args={[0.5, 0.06, 0.5]} /></mesh>
        </group>
      ))}
      {/* coolant pipes along the tray, with pulses running when `flow` */}
      {[-0.35, 0.35].map((z, j) => (
        <group key={z} position={[0, 0.62 + lift * 1.75, z]}>
          <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#8c96a3")}><cylinderGeometry args={[0.07, 0.07, 8, 12]} /></mesh>
          {flow > 0.02 && Array.from({ length: 10 }, (_, i) => {
            const u = (((f * 0.012 * (j ? -1 : 1) + i / 10) % 1) + 1) % 1;
            return <mesh key={i} position={[-4 + u * 8, 0, 0]} material={glow(j ? "#ff9a3a" : "#4fb8ff", q(flow, 10))}><sphereGeometry args={[0.085, 10, 8]} /></mesh>;
          })}
        </group>
      ))}
      {/* the superchip ring: the first Grace and the two GPUs beside it */}
      {trio > 0.02 && (
        <mesh position={[-2.2, 0.7, 0]} rotation-x={-Math.PI / 2} material={glow(GREEN, q(trio, 10))}>
          <ringGeometry args={[2.25, 2.33, 64]} />
        </mesh>
      )}
    </group>
  );
};

/** The rack, front toward +z: trays stacked above and below a band of switch trays, coolant manifolds at the sides.
 * `lit` glows its front, `out` slides tray `outAt` toward the viewer, `sw` lights the switch band, `back` 1 shows the
 * copper spine at the rear (the cables draw down with `cables`), `hop` runs pulses tray → switch → tray. */
export const RACK_H = { w: 2.2, d: 2.4, h: 6.2, trays: 18, switches: 9 } as const;
export const trayY = (i: number) => {
  const n = RACK_H.trays + RACK_H.switches, uh = (RACK_H.h - 0.6) / n;
  const top = i < 10; // ten trays above the switch band, eight below (illustrative)
  const slot = top ? RACK_H.switches + 8 + i : i - 10;
  return 0.3 + (slot + 0.5) * uh;
};
export const switchY = (j: number) => {
  const n = RACK_H.trays + RACK_H.switches, uh = (RACK_H.h - 0.6) / n;
  return 0.3 + (8 + j + 0.5) * uh;
};
export const HeroRack: React.FC<Group & { f?: number; lit?: number; out?: number; outAt?: number; sw?: number; cables?: number; hop?: number; one?: number; cool?: number }> = ({
  f = 0, lit = 0.5, out = 0, outAt = 6, sw = 0, cables = 0, hop = 0, one = 0, cool = 0, ...g
}) => {
  const { w, d, h, trays, switches } = RACK_H;
  const uh = (h - 0.6) / (trays + switches);
  return (
    <group {...g}>
      {/* frame */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <Block key={i} size={[0.1, h, 0.1]} radius={0.01} preset="blackPlastic" position={[(sx! * (w - 0.1)) / 2, h / 2, (sz! * (d - 0.1)) / 2]} />
      ))}
      <Block size={[w, 0.2, d]} radius={0.02} preset="blackPlastic" position={[0, h - 0.1, 0]} />
      <Block size={[w, 0.3, d]} radius={0.02} preset="blackPlastic" position={[0, 0.15, 0]} />
      <Block size={[w * 0.96, h - 0.5, 0.05]} radius={0.01} preset="glossy" position={[0, h / 2, -d / 2 + 0.1]} />
      {/* compute trays */}
      {Array.from({ length: trays }, (_, i) => {
        const y = trayY(i), o = i === outAt ? out * 2.6 : 0;
        return (
          <group key={i} position={[0, y, o]}>
            <Block size={[w * 0.92, uh * 0.86, d * 0.9]} radius={0.01} preset="glossy" color="#16191f" />
            <mesh position={[0, 0, d * 0.451]} material={mat("brushed", "#4c535e", { emissive: GREEN, emissiveIntensity: q(one * 0.25, 10) })}><boxGeometry args={[w * 0.9, uh * 0.7, 0.01]} /></mesh>
            {Array.from({ length: 5 }, (_, k) => (
              <mesh key={k} position={[-w * 0.38 + k * 0.08, 0, d * 0.458]} material={glow(k === 4 ? GREEN : TECH.cyan, q(lit * (((Math.floor(f / (3 + ((i + k) % 5))) + i * 7 + k) % 4) ? 0.9 : 0.15), 10))}>
                <planeGeometry args={[0.05, 0.035]} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* switch trays: the band in the middle */}
      {Array.from({ length: switches }, (_, j) => (
        <group key={j} position={[0, switchY(j), 0]}>
          <Block size={[w * 0.92, uh * 0.86, d * 0.9]} radius={0.01} preset="glossy" color="#1c1f2a" />
          <mesh position={[0, 0, d * 0.451]} material={mat("brushed", "#6b7380", { emissive: TECH.amber, emissiveIntensity: q(sw * 0.6, 10) })}><boxGeometry args={[w * 0.9, uh * 0.7, 0.01]} /></mesh>
          {Array.from({ length: 8 }, (_, k) => <mesh key={k} position={[-w * 0.3 + k * 0.09, 0, d * 0.458]} material={glow(TECH.amber, q(0.2 + sw * 0.8 * (((Math.floor(f / 4) + j + k) % 3) ? 1 : 0.3), 10))}><planeGeometry args={[0.05, 0.035]} /></mesh>)}
        </group>
      ))}
      {/* coolant manifolds down both sides at the back */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (w / 2 - 0.22), h / 2, -d / 2 + 0.25]}>
          <mesh material={mat("brushed", s < 0 ? "#3b6fb0" : "#b0623b")}><cylinderGeometry args={[0.08, 0.08, h - 0.6, 12]} /></mesh>
          {cool > 0.02 && Array.from({ length: 8 }, (_, i) => {
            const u = (((f * 0.01 * s + i / 8) % 1) + 1) % 1;
            return <mesh key={i} position={[0, -(h - 0.6) / 2 + u * (h - 0.6), 0]} material={glow(s < 0 ? "#4fb8ff" : "#ff9a3a", q(cool, 10))}><sphereGeometry args={[0.1, 10, 8]} /></mesh>;
          })}
        </group>
      ))}
      {/* the copper spine at the back: cable bundles from every tray to the switch band */}
      {cables > 0.02 && Array.from({ length: 12 }, (_, c) => {
        const x = -w * 0.4 + (c * w * 0.8) / 11;
        const len = (h - 0.8) * cables;
        return (
          <mesh key={c} position={[x, h - 0.4 - len / 2, -d / 2 - 0.06]} material={mat("copper", "#d08a4e", { emissive: "#ff9a3a", emissiveIntensity: q(0.1 + hop * 0.5 * (c % 2 ? 1 : 0.6), 10) })}>
            <cylinderGeometry args={[0.045, 0.045, len, 8]} />
          </mesh>
        );
      })}
      {/* data hopping: pulses from a top tray down into the switch band and out to a bottom tray, at the back */}
      {hop > 0.02 && Array.from({ length: 6 }, (_, i) => {
        const u = (((f * 0.02 + i / 6) % 1) + 1) % 1;
        const a = trayY(12 + (i % 6)), m = switchY(4), b2 = trayY(i % 8);
        const y = u < 0.5 ? a + (m - a) * (u / 0.5) : m + (b2 - m) * ((u - 0.5) / 0.5);
        return <mesh key={i} position={[-w * 0.4 + (i * w * 0.8) / 5, y, -d / 2 - 0.14]} material={glow(TECH.white, q(hop, 10))}><sphereGeometry args={[0.09, 10, 8]} /></mesh>;
      })}
      {/* one GPU: the whole rack outlined in green */}
      {one > 0.02 && (
        <group>
          {[[0, h + 0.02, 0, w + 0.1, 0.04, d + 0.1], [0, 0, 0, w + 0.1, 0.04, d + 0.1]].map((r, i) => (
            <mesh key={i} position={[r[0]!, r[1]!, r[2]!]} material={glow(GREEN, q(one, 10))}><boxGeometry args={[r[3]!, r[4]!, r[5]!]} /></mesh>
          ))}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
            <mesh key={i} position={[(sx! * (w + 0.1)) / 2, h / 2, (sz! * (d + 0.1)) / 2]} material={glow(GREEN, q(one, 10))}><boxGeometry args={[0.05, h, 0.05]} /></mesh>
          ))}
        </group>
      )}
    </group>
  );
};
export default BWPackage;

// kb: this video's own models (one key press on a keyboard). A full keyboard that can turn see-through over its grid of
// row and column wires, its controller chip and cable; a monitor with a text editor; a key switch that comes apart
// (housing, stem, spring, two metal leaves, click sleeve); glowing letters; a small lamp. All procedural, no figures.
import React from "react";
import { Block, canvasTexture, glow, mat, TECH, type V3 } from "../../three/index";
import { q } from "./kit";

type Group = React.JSX.IntrinsicElements["group"];
type Mesh = React.JSX.IntrinsicElements["mesh"];

export const AMBER = "#ffb340";
export const CYAN = "#38e1ff";
export const RED = "#ff4a5a";
export const GREEN = "#5dff9a";
export const STEM_BLUE = "#3d7bff";
export const COPPER = "#e08a4b";

// ------------------------------------------------------------------ the keyboard
export const KB = { cols: 15, rows: 5, pitch: 0.36, w: 5.9, d: 2.3 };
export const keyX = (c: number) => -2.52 + c * KB.pitch;
export const keyZ = (r: number) => -0.72 + r * KB.pitch;
export const J = { r: 2, c: 8 };
export const CHIP: V3 = [2.62, 0.07, -0.98];
export const CABLE_Y = 0.1;
/** the space bar spans these columns on the bottom row */
const SPACE = [4, 10] as const;
const isKey = (r: number, c: number) => !(r === 4 && c > SPACE[0] && c <= SPACE[1]);

/** A transparent-capable plastic, opacity quantised so materials are reused. */
export const plastic = (color: string, o = 1, preset: "blackPlastic" | "glossy" | "white" = "blackPlastic") =>
  o >= 0.99 ? mat(preset, color) : mat(preset, color, { transparent: true, opacity: q(o, 10), depthWrite: false });

/** A glowing letter (or "?") on a plane facing +z, `s` tall. */
export const Glyph: React.FC<Mesh & { ch: string; color?: string; s?: number; o?: number }> = ({ ch, color = "#ffffff", s = 0.5, o = 1, ...g }) => {
  const tex = React.useMemo(() => canvasTexture(`L0621-glyph-${ch}-${color}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = color;
    c.font = "800 210px Poppins, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(ch, 128, 140);
  }), [ch, color]);
  if (o <= 0.02) return null;
  return <mesh {...g}><planeGeometry args={[s, s]} /><meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} opacity={q(o, 20)} /></mesh>;
};

export type KeyboardProps = Group & {
  /** how far each key is pressed, 0..1 */
  pressed?: (r: number, c: number) => number;
  /** 0 solid .. 1 see-through over the wires */
  see?: number;
  /** wire brightness 0..1 */
  grid?: number;
  rowLit?: number;
  colLit?: number;
  /** a key glowing (r, c, colour) */
  lit?: { r: number; c: number; color: string; k: number }[];
  chip?: number;
  /** a pulse along the cable from the chip, 0..1 (-1 none) */
  cable?: number;
  caps?: boolean;
  /** keycap colour */
  capColor?: string;
};

/** A full-size keyboard on y = 0, keys facing up, the J key at keyX(8), keyZ(2). Turning see-through shows the
 * switches at the crossings of amber row wires and cyan column wires, the controller chip top right and the cable. */
export const Keyboard: React.FC<KeyboardProps> = ({ pressed, see = 0, grid = 0, rowLit = -1, colLit = -1, lit = [], chip = 0, cable = -1, caps = true, capColor = "#3b4150", ...g }) => {
  const capO = 1 - 0.55 * see;
  const capMat = plastic(capColor, capO);
  const caseMat = plastic("#16181e", 1 - 0.8 * see, "glossy");
  const wireO = q(Math.max(see * 0.35, grid), 10);
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < KB.rows; r++) {
    for (let c = 0; c < KB.cols; c++) {
      if (!isKey(r, c)) continue;
      const space = r === 4 && c === SPACE[0];
      const w = space ? KB.pitch * (SPACE[1] - SPACE[0] + 1) - 0.05 : 0.31;
      const x = space ? keyX(c) + (KB.pitch * (SPACE[1] - SPACE[0])) / 2 : keyX(c);
      const pr = pressed ? pressed(r, c) : 0;
      const l = lit.find((L) => L.r === r && L.c === c && L.k > 0.02);
      keys.push(
        <group key={`${r}-${c}`} position={[x, 0.27 - 0.1 * pr, keyZ(r)]}>
          {caps && <mesh material={l ? mat("glossy", l.color, { emissive: l.color, emissiveIntensity: 0.9 * l.k, transparent: capO < 0.99, opacity: q(Math.max(capO, 0.5), 10) }) : capMat}><boxGeometry args={[w, 0.15, 0.31]} /></mesh>}
          {r === J.r && c === J.c && caps && <Glyph ch="J" s={0.22} color="#e8edf7" o={0.85 * Math.max(capO, 0.4)} position={[0, 0.08, 0]} rotation-x={-Math.PI / 2} />}
        </group>,
      );
    }
  }
  return (
    <group {...g}>
      {/* the case */}
      <Block size={[KB.w, 0.2, KB.d]} radius={0.06} material={caseMat} position={[0, 0.1, 0]} />
      {keys}
      {/* inside: the grid of wires, a switch at each crossing, the chip and its buses */}
      {wireO > 0.02 && (
        <group position={[0, 0.215, 0]}>
          {Array.from({ length: KB.rows }, (_, r) => (
            <mesh key={`r${r}`} position={[0.08, 0, keyZ(r)]} material={glow(AMBER, q(rowLit === r ? 1 : wireO, 10))}><boxGeometry args={[5.4, rowLit === r ? 0.03 : 0.015, rowLit === r ? 0.035 : 0.02]} /></mesh>
          ))}
          {Array.from({ length: KB.cols }, (_, c) => (
            <mesh key={`c${c}`} position={[keyX(c) + 0.07, 0.01, -0.08]} material={glow(CYAN, q(colLit === c ? 1 : wireO, 10))}><boxGeometry args={[colLit === c ? 0.035 : 0.02, colLit === c ? 0.03 : 0.015, 1.8]} /></mesh>
          ))}
          {/* the buses to the chip */}
          <mesh position={[2.72, 0, -0.1]} material={glow(AMBER, wireO)}><boxGeometry args={[0.02, 0.015, 1.8]} /></mesh>
          <mesh position={[0.1, 0.01, -0.98]} material={glow(CYAN, wireO)}><boxGeometry args={[5.3, 0.015, 0.02]} /></mesh>
          {see > 0.3 && Array.from({ length: KB.rows }, (_, r) => Array.from({ length: KB.cols }, (_, c) => isKey(r, c) ? (
            <mesh key={`s${r}-${c}`} position={[keyX(c), 0.02, keyZ(r)]} material={mat("blackPlastic", "#3a3f4c")}><boxGeometry args={[0.13, 0.05, 0.13]} /></mesh>
          ) : null))}
        </group>
      )}
      {/* the controller chip */}
      <group position={CHIP}>
        <mesh material={mat("ceramic", "#14161c", chip > 0.02 ? { emissive: CYAN, emissiveIntensity: q(chip, 10) * 0.8 } : undefined)}><boxGeometry args={[0.32, 0.06, 0.32]} /></mesh>
        {[-0.12, -0.04, 0.04, 0.12].map((u) => [-1, 1].map((s) => (
          <mesh key={`${u}${s}`} position={[u, -0.02, s * 0.18]} material={mat("solder")}><boxGeometry args={[0.03, 0.015, 0.06]} /></mesh>
        )))}
        {chip > 0.02 && <pointLight position={[0, 0.3, 0]} intensity={2.5 * chip} distance={1.6} color={CYAN} />}
      </group>
      {/* the cable out of the back */}
      <mesh position={[2.62, CABLE_Y, -3.0]} rotation-x={Math.PI / 2} material={mat("rubber", "#202228")}><cylinderGeometry args={[0.05, 0.05, 3.7, 12]} /></mesh>
      {cable >= 0 && cable <= 1 && (
        <mesh position={[2.62, CABLE_Y + 0.05, -1.15 - 3.4 * cable]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
      )}
    </group>
  );
};

/** The route of one press inside the keyboard: J's switch → along J's row → the bus → the chip → down the cable. */
export function pressPath(t: number): V3 {
  const pts: V3[] = [
    [keyX(J.c), 0.24, keyZ(J.r)], [2.72, 0.24, keyZ(J.r)], [2.72, 0.24, CHIP[2]], [CHIP[0], 0.2, CHIP[2]], [CHIP[0], CABLE_Y + 0.05, -1.2], [CHIP[0], CABLE_Y + 0.05, -4.6],
  ];
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1], p[2] - pts[i]![2]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const u = seg[i]! ? Math.min(1, d / seg[i]!) : 0;
      const a = pts[i]!, b = pts[i + 1]!;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    }
    d -= seg[i]!;
  }
  return pts[pts.length - 1]!;
}

// ------------------------------------------------------------------ the monitor
/** A monitor facing +z (screen 3.2 × 1.8, centre at y = 1.55): a text editor with lines of grey words; children sit on
 * the screen (z = 0.06 in front of it, the screen's centre at the group's origin + [0, 1.55, 0]). */
export const Monitor: React.FC<Group & { glowK?: number; children?: React.ReactNode }> = ({ glowK = 1, children, ...g }) => {
  const tex = React.useMemo(() => canvasTexture("L0621-editor", 1024, 576, (c) => {
    c.fillStyle = "#0e1422"; c.fillRect(0, 0, 1024, 576);
    c.fillStyle = "#1a2336"; c.fillRect(0, 0, 1024, 44);
    ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(28 + i * 26, 22, 8, 0, Math.PI * 2); c.fill(); });
    let y = 90;
    for (let l = 0; l < 7; l++) {
      let x = 50;
      const words = 3 + ((l * 7) % 5);
      for (let w = 0; w < words; w++) {
        const len = 40 + ((l * 31 + w * 17) % 90);
        c.fillStyle = l === 6 ? "rgba(0,0,0,0)" : "#5c6b86";
        c.fillRect(x, y, len, 18);
        x += len + 18;
      }
      y += 52;
    }
  }), []);
  const lv = Math.round(255 * (0.45 + 0.55 * q(glowK, 10))).toString(16).padStart(2, "0");
  return (
    <group {...g}>
      <Block size={[3.4, 2.0, 0.1]} radius={0.05} material={mat("glossy", "#101217")} position={[0, 1.55, -0.06]} />
      <mesh position={[0, 1.55, 0.0]}><planeGeometry args={[3.2, 1.8]} /><meshBasicMaterial map={tex} toneMapped={false} color={`#${lv}${lv}${lv}`} /></mesh>
      <mesh position={[0, 0.3, -0.25]} material={mat("brushed", "#5b616d")}><boxGeometry args={[0.2, 0.6, 0.12]} /></mesh>
      <mesh position={[0, 0.02, -0.25]} material={mat("brushed", "#5b616d")}><boxGeometry args={[1.0, 0.04, 0.6]} /></mesh>
      <pointLight position={[0, 1.6, 1.2]} intensity={1.2 * glowK} distance={4} color="#8fb4ff" />
      <group position={[0, 1.55, 0.02]}>{children}</group>
    </group>
  );
};
/** Where a typed letter lands on the monitor's screen (the start of the empty last line), in screen-local units. */
export const CARET: V3 = [-1.22, -0.74, 0.01];

// ------------------------------------------------------------------ the key switch
export type SwitchProps = Group & {
  /** stem travel 0..1 (1 = bottomed out) */
  press?: number;
  /** the moving leaf touching the fixed one 0..1 */
  touch?: number;
  /** exploded apart 0..1 */
  explode?: number;
  /** the top shell lifted off 0..1 (the shell open on the bench) */
  open?: number;
  /** spring squeeze 0..1 (follows press when not given) */
  squeeze?: number;
  stemLit?: number; springLit?: number; leafLit?: number; sleeve?: number; sleeveDrop?: number;
  /** whole switch faded to an outline */
  fade?: number;
  /** a sheet of x-ray: the housing turned see-through */
  see?: number;
  /** a magnet in the stem (Hall-effect) */
  magnet?: number;
  /** wear: dull, dirty contacts */
  wear?: number;
  leaves?: boolean;
  /** draw only one part (for an exploded view): base, shell, spring, stem or leaves */
  part?: "all" | "base" | "shell" | "spring" | "stem" | "leaves";
};

/** A mechanical key switch about 1.4 wide, base on y = 0, stem up +y, the two metal leaves on the +x side. */
export const KeySwitch: React.FC<SwitchProps> = ({ press = 0, touch = 0, explode = 0, open = 0, squeeze, stemLit = 0, springLit = 0, leafLit = 0, sleeve = 0, sleeveDrop = 0, fade = 0, see = 0, magnet = 0, wear = 0, leaves = true, part = "all", ...g }) => {
  const show = (x: string) => part === "all" || part === x;
  const o = 1 - 0.85 * fade;
  const sq = squeeze ?? press;
  const e = explode;
  const stemY = 0.95 - 0.6 * press + 1.0 * e;
  const springH = 0.55 * (1 - 0.45 * sq);
  const shellO = Math.min(o, 1 - 0.75 * Math.max(see, open > 0.5 ? 0.6 : 0));
  const leafCol = wear > 0.02 ? "#9a6a44" : COPPER;
  return (
    <group {...g}>
      {/* bottom housing */}
      {show("base") && <Block size={[1.4, 0.42, 1.4]} radius={0.05} material={plastic("#24272f", Math.min(o, 1 - 0.7 * see))} position={[0, 0.21, 0]} />}
      {/* pins out of the bottom */}
      {show("base") && [-0.35, 0.45].map((x) => <mesh key={x} position={[x, -0.12, 0.3]} material={mat("copper")}><cylinderGeometry args={[0.03, 0.03, 0.26, 8]} /></mesh>)}
      {/* top housing (smoky clear) */}
      {show("shell") && <group position={[0, 0.62 + 1.6 * e + 1.2 * open, -0.0 - 0.6 * open]} rotation-x={-0.5 * open}>
        <Block size={[1.4, 0.4, 1.4]} radius={0.06} material={mat("glass", "#cfe4ff", { opacity: q(0.32 * shellO, 10) })} />
      </group>}
      {/* the spring */}
      {show("spring") && <group position={[0, 0.42 + 0.45 * e, 0]} scale={[1, springH, 1]}>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, 0.08 + i * 0.17, 0]} rotation={[Math.PI / 2 + 0.12, 0, 0]} material={springLit > 0.02 ? mat("brushed", "#dfe6f2", { emissive: CYAN, emissiveIntensity: q(springLit, 10) * 1.2 }) : mat("brushed", "#dfe6f2", o < 0.99 ? { transparent: true, opacity: q(o, 10) } : undefined)}><torusGeometry args={[0.2, 0.024, 8, 32]} /></mesh>
        ))}
      </group>}
      {/* the stem: a cross on top, a body, and a leg on the leaf side */}
      {show("stem") && <group position={[0, stemY, 0]}>
        {[[0.5, 0.16, 0.14], [0.14, 0.16, 0.5]].map((s, i) => (
          <mesh key={i} position={[0, 0.34, 0]} material={mat("glossy", STEM_BLUE, { emissive: STEM_BLUE, emissiveIntensity: 0.15 + q(stemLit, 10) * 1.2, ...(o < 0.99 ? { transparent: true, opacity: q(o, 10) } : {}) })}><boxGeometry args={s as [number, number, number]} /></mesh>
        ))}
        <mesh position={[0, 0.05, 0]} material={mat("glossy", STEM_BLUE, { emissive: STEM_BLUE, emissiveIntensity: 0.15 + q(stemLit, 10) * 1.0, ...(o < 0.99 ? { transparent: true, opacity: q(o, 10) } : {}) })}><boxGeometry args={[0.46, 0.46, 0.46]} /></mesh>
        <mesh position={[0.3, -0.22, 0]} material={mat("glossy", STEM_BLUE)}><boxGeometry args={[0.12, 0.32, 0.12]} /></mesh>
        {magnet > 0.02 && (
          <group position={[0, -0.12, 0]}>
            <mesh position={[0, 0.06, 0]} material={mat("glossy", "#e0404a", { emissive: "#e0404a", emissiveIntensity: q(magnet, 10) })}><cylinderGeometry args={[0.14, 0.14, 0.12, 20]} /></mesh>
            <mesh position={[0, -0.06, 0]} material={mat("glossy", "#3a6bff", { emissive: "#3a6bff", emissiveIntensity: q(magnet, 10) })}><cylinderGeometry args={[0.14, 0.14, 0.12, 20]} /></mesh>
          </group>
        )}
        {/* the click sleeve round the stem (clicky switches) */}
        {sleeve > 0.02 && (
          <mesh position={[0, -0.12 - 0.16 * sleeveDrop, 0]} material={mat("white", "#f2f4f8", { emissive: "#ffffff", emissiveIntensity: q(sleeve, 10) * 0.5 })}><cylinderGeometry args={[0.32, 0.32, 0.12, 24, 1, true]} /></mesh>
        )}
      </group>}
      {/* the two metal leaves: fixed (back) and moving (front), standing on the +x side */}
      {leaves && show("leaves") && (
        <group position={[0.48 + 0.7 * e, 0.42, 0]}>
          <mesh position={[0, 0, -0.1]} material={mat("copper", leafCol, { emissive: COPPER, emissiveIntensity: q(leafLit, 10) * 0.9 })}><boxGeometry args={[0.04, 0.5, 0.32]} /></mesh>
          <group position={[0, -0.25, 0.12]} rotation-x={-0.32 * touch}>
            <mesh position={[0, 0.25, 0]} material={mat("copper", leafCol, { emissive: COPPER, emissiveIntensity: q(leafLit, 10) * 0.9 })}><boxGeometry args={[0.04, 0.5, 0.26]} /></mesh>
          </group>
          {wear > 0.02 && [0, 1, 2, 3].map((i) => <mesh key={i} position={[0.03, 0.05 + 0.08 * i, -0.02 + 0.03 * (i % 2)]} material={glow("#3a2a20", q(wear, 10))}><sphereGeometry args={[0.025, 6, 4]} /></mesh>)}
        </group>
      )}
    </group>
  );
};
/** Where the leaves touch (switch-local). */
export const LEAF_TOUCH: V3 = [0.48, 0.5, 0.02];

/** A keycap (about 1.3 square) on y = 0, its top dished, a letter on it. */
export const Keycap: React.FC<Group & { ch?: string; color?: string; o?: number }> = ({ ch = "J", color = "#2a2e38", o = 1, ...g }) => (
  <group {...g}>
    <Block size={[1.35, 0.55, 1.35]} radius={0.12} material={plastic(color, o, "glossy")} position={[0, 0.28, 0]} />
    <Glyph ch={ch} s={0.6} color="#e8edf7" o={o} position={[0, 0.57, 0]} rotation-x={-Math.PI / 2} />
  </group>
);

/** A little lamp on a stand: a bulb that lights with `on`. */
export const Lamp: React.FC<Group & { on?: number }> = ({ on = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.1, 0]} material={mat("brushed", "#7d8592")}><cylinderGeometry args={[0.12, 0.14, 0.2, 16]} /></mesh>
    <mesh position={[0, 0.34, 0]} material={on > 0.02 ? glow("#ffe08a", 1) : mat("glass", "#dfe8f5", { opacity: 0.5 })}><sphereGeometry args={[0.16, 18, 14]} /></mesh>
    {on > 0.02 && <pointLight position={[0, 0.4, 0]} intensity={4 * on} distance={3} color="#ffd98a" />}
  </group>
);

/** A card of lit dots (the code for one key position): `n` dots in a row, the lit ones from a fixed pattern. */
export const CodeCard: React.FC<Group & { k?: number; color?: string }> = ({ k = 1, color = CYAN, ...g }) => {
  const pattern = [1, 0, 0, 0, 1, 1, 0, 1];
  if (k <= 0.02) return null;
  return (
    <group {...g} scale={k}>
      <Block size={[1.3, 0.5, 0.06]} radius={0.06} material={mat("glossy", "#0f1a2a")} />
      {pattern.map((v, i) => (
        <mesh key={i} position={[-0.52 + i * 0.15, 0, 0.05]} material={v ? glow(color, 1) : mat("blackPlastic", "#2a3446")}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
      ))}
    </group>
  );
};

/** A small chip with legs. */
export const Chip: React.FC<Group & { lit?: number; s?: number }> = ({ lit = 0, s = 1, ...g }) => (
  <group {...g} scale={s}>
    <mesh material={mat("ceramic", "#14161c", lit > 0.02 ? { emissive: CYAN, emissiveIntensity: q(lit, 10) * 0.8 } : undefined)}><boxGeometry args={[0.6, 0.1, 0.6]} /></mesh>
    {[-0.21, -0.07, 0.07, 0.21].map((u) => [-1, 1].map((sd) => (
      <group key={`${u}${sd}`}>
        <mesh position={[u, -0.03, sd * 0.34]} material={mat("solder")}><boxGeometry args={[0.05, 0.02, 0.1]} /></mesh>
        <mesh position={[sd * 0.34, -0.03, u]} material={mat("solder")}><boxGeometry args={[0.1, 0.02, 0.05]} /></mesh>
      </group>
    )))}
    {lit > 0.02 && <pointLight position={[0, 0.5, 0]} intensity={3 * lit} distance={2.5} color={CYAN} />}
  </group>
);

/** A glass diode about 0.5 long along x: a clear body with a dark band at the cathode end, wire legs. */
export const Diode: React.FC<Group & { lit?: number; s?: number }> = ({ lit = 0, s = 1, ...g }) => (
  <group {...g} scale={s}>
    <mesh rotation-z={Math.PI / 2} material={mat("glass", "#ffb27a", { opacity: 0.75, emissive: "#ff8a3a", emissiveIntensity: 0.2 + q(lit, 10) })}><capsuleGeometry args={[0.07, 0.24, 6, 12]} /></mesh>
    <mesh position={[0.1, 0, 0]} rotation-z={Math.PI / 2} material={mat("blackPlastic", "#15161a")}><cylinderGeometry args={[0.075, 0.075, 0.05, 14]} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.32, 0, 0]} rotation-z={Math.PI / 2} material={mat("solder")}><cylinderGeometry args={[0.012, 0.012, 0.22, 6]} /></mesh>)}
  </group>
);

/** A grain of rice, about 0.6 long along x. */
export const Rice: React.FC<Mesh> = (g) => (
  <mesh {...g} scale={[1, 0.42, 0.42]} material={mat("white", "#f4efe2", { roughness: 0.6 })}><sphereGeometry args={[0.3, 18, 12]} /></mesh>
);

export const lit01 = (x: number) => q(x, 10);
export { TECH };
export default Keyboard;

/** The thing a line is about reacts on its word: a quick punch (scale up and settle, a small kick) over ~12 frames
 * from `hit`, so it acts on the word instead of sitting still after it arrives. */
export const Hit: React.FC<Group & { f: number; hit: number; amp?: number; children?: React.ReactNode }> = ({ f, hit, amp = 0.06, children, ...g }) => {
  const u = (f - hit) / 12;
  const s = u >= 0 && u <= 1 ? 1 + amp * Math.sin(Math.PI * u) * (1 - 0.5 * u) : 1;
  return <group {...g} scale={s}>{children}</group>;
};
/** The frame of a beat's first real moment (not the opening one, not an accent): what `Hit` reacts on. */
export function firstHit(b: { prm: { moments?: { at: string; do: string }[] }; fr: (a?: string, sec?: number) => number }): number {
  const m = (b.prm.moments ?? []).map((x) => ({ x, t: b.fr(x.at) })).filter(({ x, t }) => x.at !== "start" && x.do !== "accent" && t > 2).sort((a, c) => a.t - c.t)[0];
  return m ? m.t : 1e9;
}

/** The set behind a bench shot: a tall dark circuit-board wall with copper traces, pads and a few chips, as if the
 * stage stood inside a giant keyboard. Faces +z at z = `z`; `tint` colours the traces. */
export const Wall: React.FC<{ z?: number; y0?: number; w?: number; h?: number; tint?: string; o?: number }> = ({ z = -5, y0 = -0.5, w = 30, h = 14, tint = "#3a6a8a", o = 0.8 }) => {
  const rows = Math.floor(h / 0.7), cols = Math.floor(w / 0.9);
  return (
    <group position={[0, y0, z]}>
      <mesh position={[0, h / 2, -0.02]} material={mat("pcbDark", "#0e1820")}><planeGeometry args={[w, h]} /></mesh>
      {Array.from({ length: rows }, (_, i) => (
        <mesh key={`h${i}`} position={[((i * 37) % 7) * 0.3 - 1, 0.35 + i * 0.7, 0]} material={glow(tint, q(o * (0.35 + 0.25 * ((i * 5) % 3)), 10))}><boxGeometry args={[w * (0.55 + 0.1 * (i % 4)), 0.035, 0.01]} /></mesh>
      ))}
      {Array.from({ length: cols }, (_, j) => (
        <mesh key={`v${j}`} position={[-w / 2 + 0.45 + j * 0.9, h * (0.3 + 0.08 * (j % 5)), 0.005]} material={glow(tint, q(o * 0.4, 10))}><boxGeometry args={[0.035, h * (0.4 + 0.1 * (j % 4)), 0.01]} /></mesh>
      ))}
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={`p${i}`} position={[-w / 2 + 0.45 + ((i * 7) % cols) * 0.9, 0.35 + ((i * 11) % rows) * 0.7, 0.01]} material={glow(i % 5 === 0 ? AMBER : tint, q(o * 0.9, 10))}><circleGeometry args={[0.09, 12]} /></mesh>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={`c${i}`} position={[-w / 2 + 2 + i * (w / 8), 1.5 + ((i * 3) % 5) * 1.6, 0.04]} material={mat("ceramic", "#15181f")}><boxGeometry args={[1.1, 0.8, 0.08]} /></mesh>
      ))}
    </group>
  );
};

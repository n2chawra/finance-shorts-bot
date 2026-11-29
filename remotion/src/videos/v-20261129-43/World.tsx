// The Herald of Free Enterprise Short's shared world (Instrument Panel look: lit models on a dark dusk stage):
//   - Ferry: the kit's ro-ro ferry (clamshell bow doors) in the Townsend Thoresen colours, a warm light glowing
//     out of its open bow, three amber rings for the three people who could have stopped it;
//   - Harbour: the Zeebrugge breakwaters and their lights, on the kit's ocean;
//   - CarDeck: the long open vehicle deck inside (cars in lanes, pillars, pipes, ceiling lights, the open doorway at +x
//     with the sea beyond, a water sheet running in);
//   - Person: a small faceless clay figure (the crew), standing or walking;
//   - Console: a ship's bridge console with a grid of lamps and one slot (the bow doors) empty, or lit green;
//   - Shot3D / Flat: the beat wrappers (one stage, the look, the honesty tag, a drifting haze);
//   - Tag, DateCaption: the mono captions over a shot.
// Machines, places and faceless figures only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, Freeze, random } from "remotion";
import { DisasterStage, glow, Ocean, Ship, useDLook, type V3 } from "../../three/index";
import { DisasterLookProvider, LookBackground, Texture, HonestyTag as FlatTag } from "../../disaster/index";

export const RECIPE = "instrument-panel" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const AMBER = "#ffb23e", RED = "#ff3b30", CREAM = "#f4efe7", GREEN = "#3ddc84", BLUE = "#2f7de1";
export const k01 = (x: number) => Math.max(0, Math.min(1, x));
const q = (x: number, n = 20) => Math.round(k01(x) * n) / n;

export const SHIP_L = 8;
export const BOW: V3 = [SHIP_L / 2 - 0.1, 0.32, 0];
export const RINGS: V3[] = [[SHIP_L / 2 - 0.3, 0.75, 0], [0.4, 0.85, 0], [2.2, 1.45, 0]];
export const WAVES = { amp: 0.05, length: 3.2, speed: 0.04 };

/** Haze drifting over a shot (coarse fractal noise, screen-blended), so dark sky and sea have depth. */
export const Haze: React.FC<{ f: number; k?: number; tint?: [number, number, number] }> = ({ f, k = 1, tint = [0.42, 0.5, 0.62] }) => (
  <svg data-probe="skip" viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.55 * k }}>
    <defs>
      <filter id="hfe-haze" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0042 0.008" numOctaves={4} seed={23} />
        <feColorMatrix values={`0 0 0 0 ${tint[0]}  0 0 0 0 ${tint[1]}  0 0 0 0 ${tint[2]}  0 0 0 1.1 -0.32`} />
      </filter>
    </defs>
    <rect x={-300 + ((f * 0.6) % 300)} y={0} width={1680} height={1920} filter="url(#hfe-haze)" />
  </svg>
);

/** A 3D beat: the frame frozen into the stage, the look at dusk, the honesty tag and any overlay. */
export const Shot3D: React.FC<{ f: number; children: React.ReactNode; overlay?: React.ReactNode; tag?: string; dof?: number; haze?: number }> = ({
  f, children, overlay, tag = "reconstruction", dof = 0.5, haze = 1,
}) => (
  <Freeze frame={f}>
    <DisasterStage look="nightGrid" backdrop={{ top: "#2a3448", bottom: "#0c0f16", glow: "rgba(255,170,110,0.10)" }} floor={false} dof={dof} shadowBox={8}
      fog={{ color: "#141a26", near: 14, far: 60 }}
      overlay={<DisasterLookProvider value={RECIPE}><AbsoluteFill style={{ pointerEvents: "none" }}><Haze f={f} k={haze} />{overlay}<FlatTag t={f} tag={tag} at={-30} /></AbsoluteFill></DisasterLookProvider>}>
      <ambientLight intensity={0.25} color="#9fb0d0" />
      <directionalLight position={[-8, 7, 6]} intensity={1.2} color="#ffd8b0" castShadow />
      {children}
    </DisasterStage>
  </Freeze>
);

/** A flat beat in the Instrument Panel look: the backdrop, the drawing, the grain and an honesty tag. */
export const Flat: React.FC<{ t: number; children: React.ReactNode; tag?: string }> = ({ t, children, tag = "principle" }) => (
  <DisasterLookProvider value={RECIPE}>
    <AbsoluteFill>
      <LookBackground />
      <Haze f={t} k={0.6} />
      {children}
      <Texture t={t} />
      {tag ? <FlatTag t={t} tag={tag} at={-30} /> : null}
    </AbsoluteFill>
  </DisasterLookProvider>
);

/** The ferry: the kit's ro-ro in Townsend Thoresen colours, doors open, a warm light out of the bow. */
export const Ferry: React.FC<{ doors?: number; bowLight?: number; rings?: number[]; f?: number }> = ({ doors = 1, bowLight = 1, rings = [], f = 0 }) => (
  <group>
    <Ship hull="ferry" length={SHIP_L} bowDoors={doors} doorType="clamshell" seed="hfe"
      livery={{ hull: "#c8431f", band: "#f4efe7", super: "#f1ece2", funnel: "#c8431f", deck: "#5b6a73" }} />
    {bowLight > 0.02 ? (
      <>
        <mesh position={[BOW[0] - 0.05, BOW[1], 0]} rotation-y={Math.PI / 2} material={glow("#ffcf8a", q(0.6 * bowLight))}><planeGeometry args={[0.9, 0.34]} /></mesh>
        <pointLight position={[BOW[0] + 0.4, BOW[1], 0]} intensity={2.2 * bowLight} distance={3} color="#ffcf8a" />
      </>
    ) : null}
    {RINGS.map((p, i) => {
      const k = k01(rings[i] ?? 0);
      if (k <= 0.02) return null;
      return (
        <mesh key={i} position={p} rotation-x={-Math.PI / 2} scale={0.8 + 0.2 * k + 0.05 * Math.sin(f * 0.2 + i)} material={glow(AMBER, q(0.9 * k))}>
          <torusGeometry args={[0.42, 0.035, 8, 48]} />
        </mesh>
      );
    })}
  </group>
);

/** The harbour: two breakwaters with their lights and harbour-mouth lamps, the town's lights far behind. */
export const Harbour: React.FC<{ f: number }> = ({ f }) => {
  const { paint } = useDLook();
  const stone = paint("concrete", "#7d7a73");
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[-6, 0, s * 7]}>
          <mesh position={[0, 0.08, 0]} material={stone} castShadow receiveShadow><boxGeometry args={[16, 0.35, 0.6]} /></mesh>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[-7 + i * 2, 0.55, 0]} material={glow(i % 2 ? "#ffd59a" : "#ffe9c4", 0.9)}><sphereGeometry args={[0.07, 8, 8]} /></mesh>
          ))}
          <mesh position={[8.2, 0.9, 0]} material={paint("body", s > 0 ? "#c8431f" : "#3d7a4a")} castShadow><cylinderGeometry args={[0.18, 0.24, 1.3, 16]} /></mesh>
          <mesh position={[8.2, 1.65, 0]} material={glow(s > 0 ? "#ff5a4a" : "#5aff8a", 0.6 + 0.4 * Math.max(0, Math.sin(f * 0.15 + s)))}><sphereGeometry args={[0.12, 10, 10]} /></mesh>
        </group>
      ))}
      {Array.from({ length: 70 }, (_, i) => (
        <mesh key={i} position={[-30 + random(`hx${i}`) * 26, 0.2 + random(`hy${i}`) * 0.6, -14 - random(`hz${i}`) * 10]} material={glow(random(`hc${i}`) > 0.5 ? "#ffcf8a" : "#ffe8c8", 0.8)}>
          <sphereGeometry args={[0.06, 6, 6]} />
        </mesh>
      ))}
    </group>
  );
};

export const Sea: React.FC<{ f: number; size?: number }> = ({ f, size = 80 }) => <Ocean frame={f} size={size} segments={140} waves={WAVES} color="#33506e" />;

/** A small faceless clay figure: `walk` frames make the legs swing; `uniform` its colour. */
/** Faces local +x. */
export const Person: React.FC<{ at: V3; yaw?: number; walk?: number; uniform?: string; s?: number }> = ({ at, yaw = 0, walk = 0, uniform = "#1f2a3a", s = 1 }) => {
  const { paint } = useDLook();
  const body = paint("body", uniform), skin = paint("body", "#d8b49a");
  const sw = Math.sin(walk * 0.35) * 0.4;
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[0, 0.2, k * 0.05]} rotation-z={k * sw} material={body} castShadow><capsuleGeometry args={[0.035, 0.28, 4, 8]} /></mesh>
      ))}
      <mesh position={[0, 0.5, 0]} material={body} castShadow><capsuleGeometry args={[0.085, 0.26, 4, 10]} /></mesh>
      <mesh position={[0, 0.76, 0]} material={skin} castShadow><sphereGeometry args={[0.07, 14, 12]} /></mesh>
      <mesh position={[0, 0.81, 0]} material={paint("dark", "#1b2230")}><cylinderGeometry args={[0.072, 0.075, 0.04, 14]} /></mesh>
      <mesh position={[0.01, 0.835, 0]} material={paint("dark", "#1b2230")}><boxGeometry args={[0.16, 0.012, 0.15]} /></mesh>
      {/* a face: eyes, brows, nose, mouth, ears */}
      {[-1, 1].map((k) => <mesh key={`e${k}`} position={[0.062, 0.775, k * 0.025]} material={paint("dark", "#141414")}><sphereGeometry args={[0.009, 8, 8]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={`b${k}`} position={[0.064, 0.792, k * 0.026]} material={paint("dark", "#3a2a20")}><boxGeometry args={[0.004, 0.005, 0.022]} /></mesh>)}
      <mesh position={[0.07, 0.758, 0]} material={skin}><sphereGeometry args={[0.012, 8, 8]} /></mesh>
      <mesh position={[0.064, 0.735, 0]} material={paint("dark", "#7a3a2a")}><boxGeometry args={[0.004, 0.005, 0.03]} /></mesh>
      {[-1, 1].map((k) => <mesh key={`r${k}`} position={[0, 0.765, k * 0.07]} material={skin}><sphereGeometry args={[0.016, 8, 8]} /></mesh>)}
    </group>
  );
};

/** A parked car: body, cabin with windows, head and tail lights, wheels. */
const Car: React.FC<{ at: V3; color: string }> = ({ at, color }) => {
  const { paint } = useDLook();
  return (
    <group position={at}>
      <mesh position={[0, 0.13, 0]} material={paint("body", color)} castShadow receiveShadow><boxGeometry args={[0.8, 0.16, 0.36]} /></mesh>
      <mesh position={[-0.05, 0.27, 0]} material={paint("body", color)} castShadow><boxGeometry args={[0.45, 0.13, 0.32]} /></mesh>
      {[-1, 1].map((z) => <mesh key={z} position={[-0.05, 0.28, z * 0.162]} material={paint("glass", "#22303e")}><boxGeometry args={[0.38, 0.09, 0.005]} /></mesh>)}
      <mesh position={[0.17, 0.28, 0]} material={paint("glass", "#22303e")}><boxGeometry args={[0.005, 0.09, 0.28]} /></mesh>
      {[-1, 1].map((z) => <mesh key={`h${z}`} position={[0.401, 0.14, z * 0.12]} material={glow("#fff4d0", 0.5)}><boxGeometry args={[0.005, 0.04, 0.07]} /></mesh>)}
      {[-1, 1].map((z) => <mesh key={`t${z}`} position={[-0.401, 0.14, z * 0.12]} material={glow("#ff3b30", 0.5)}><boxGeometry args={[0.005, 0.04, 0.07]} /></mesh>)}
      {[-0.27, 0.27].map((x) => [-1, 1].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.06, z * 0.17]} rotation-x={Math.PI / 2} material={paint("rubber", "#1a1a1d")}><cylinderGeometry args={[0.06, 0.06, 0.05, 12]} /></mesh>
      )))}
    </group>
  );
};

export const DECK_L = 12, DECK_W = 3.2, DECK_H = 1.0;

/** The vehicle deck inside: floor, ceiling lights and pipes, pillars, lane arrows, cars in two lanes; the open doorway
 * at +x with the lit sea beyond; `water` 0..1 how far a sheet of water has run in from the doorway. */
export const CarDeck: React.FC<{ f: number; water?: number; doors?: number }> = ({ f, water = 0, doors = 1 }) => {
  const { paint } = useDLook();
  const floor = paint("concrete", "#6c6f73"), wall = paint("steel", "#9aa1a8"), dark = paint("dark", "#2a2e35");
  const cols = ["#b23a2e", "#2f5f9e", "#e0d6c2", "#3d6b4a", "#d9a441", "#585c66", "#8e2f6a"];
  const wl = DECK_L * k01(water);
  return (
    <group>
      <mesh position={[0, -0.02, 0]} material={floor} receiveShadow><boxGeometry args={[DECK_L, 0.04, DECK_W]} /></mesh>
      <mesh position={[0, DECK_H, 0]} material={dark}><boxGeometry args={[DECK_L, 0.04, DECK_W]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, DECK_H / 2, s * DECK_W / 2]} material={wall} receiveShadow><boxGeometry args={[DECK_L, DECK_H, 0.04]} /></mesh>)}
      <mesh position={[0, 0.002, 0]} rotation-x={-Math.PI / 2} material={glow("#e8e0c8", 0.35)}><planeGeometry args={[DECK_L, 0.03]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => [-1, 1].map((s) => (
        <mesh key={`${i}${s}`} position={[-DECK_L / 2 + 1 + i * 2, DECK_H / 2, s * (DECK_W / 2 - 0.12)]} material={wall} castShadow><boxGeometry args={[0.12, DECK_H, 0.12]} /></mesh>
      )))}
      {[-0.9, 0.9].map((z) => <mesh key={z} position={[0, DECK_H - 0.12, z]} rotation-z={Math.PI / 2} material={paint("metal", "#9aa1a8")}><cylinderGeometry args={[0.03, 0.03, DECK_L, 8]} /></mesh>)}
      {Array.from({ length: 5 }, (_, i) => [-1, 1].map((s) => (
        <mesh key={`a${i}${s}`} position={[-DECK_L / 2 + 1.6 + i * 2.2, 0.003, s * 1.35]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} material={glow("#ffd84a", 0.4)}><circleGeometry args={[0.1, 3]} /></mesh>
      )))}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[-DECK_L / 2 + 0.6 + i * 1.2, DECK_H - 0.04, 0]} material={glow("#fff1d6", 0.85 + 0.1 * Math.sin(f * 0.07 + i))}><boxGeometry args={[0.5, 0.02, 0.08]} /></mesh>
      ))}
      <pointLight position={[0, DECK_H - 0.15, 0]} intensity={3} distance={9} color="#fff1d6" />
      <pointLight position={[-4, DECK_H - 0.15, 0]} intensity={2} distance={7} color="#fff1d6" />
      {Array.from({ length: 7 }, (_, i) => [-1, 1].map((s) => (
        <Car key={`${i}${s}`} at={[-DECK_L / 2 + 0.9 + i * 1.35, 0, s * 0.75]} color={cols[(i * 2 + (s > 0 ? 1 : 0)) % cols.length]!} />
      )))}
      {/* the open doorway at +x: the lit sea and foam beyond */}
      <group position={[DECK_L / 2, 0, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.25 * doors, DECK_H / 2, s * (DECK_W / 2 + 0.35 * doors)]} rotation-y={s * (Math.PI / 2) * doors * 0.9} material={paint("body", "#c8431f")}><boxGeometry args={[0.06, DECK_H, DECK_W / 2]} /></mesh>
        ))}
        <mesh position={[3, -0.15, 0]} rotation-x={-Math.PI / 2} material={glow("#2f5a80", 0.5)}><planeGeometry args={[6, 8]} /></mesh>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[0.3 + random(`fx${i}`) * 1.6, -0.05 + 0.06 * Math.sin(f * 0.3 + i), (random(`fz${i}`) - 0.5) * DECK_W]} material={glow("#e8f2ff", 0.6)}>
            <sphereGeometry args={[0.04 + 0.05 * random(`fs${i}`), 6, 6]} />
          </mesh>
        ))}
        <mesh position={[4, 1.4, 0]} rotation-y={-Math.PI / 2} material={glow("#3a5a86", 0.55)}><planeGeometry args={[10, 4]} /></mesh>
        <pointLight position={[1.2, 0.8, 0]} intensity={2.5} distance={4} color="#9fc0e8" />
      </group>
      {/* the water sheet running in from the doorway */}
      {wl > 0.05 ? (
        <group position={[DECK_L / 2 - wl / 2, 0.03, 0]}>
          <mesh rotation-x={-Math.PI / 2} material={glow("#7fb8e8", 0.55)}><planeGeometry args={[wl, DECK_W - 0.2]} /></mesh>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh key={i} position={[wl / 2 - 0.1 - random(`wx${i}`) * 0.3, 0.03, (random(`wz${i}`) - 0.5) * (DECK_W - 0.4)]} material={glow("#ffffff", 0.7)}>
              <sphereGeometry args={[0.03 + 0.03 * Math.abs(Math.sin(f * 0.4 + i)), 6, 6]} />
            </mesh>
          ))}
        </group>
      ) : null}
    </group>
  );
};

/** A bridge console: a sloped desk with a grid of lamps; the bow-doors slot is dark (`slot` 0) or lit green (1). */
export const Console: React.FC<{ f: number; slot?: number; blink?: number }> = ({ f, slot = 0, blink = 0 }) => {
  const { paint } = useDLook();
  const desk = paint("body", "#5d6670"), top = paint("dark", "#262b33");
  const lamps = ["#3ddc84", "#ffb23e", "#3ddc84", "#59c8ff", "#3ddc84", "#ffb23e"];
  return (
    <group>
      <mesh position={[0, 0.45, 0]} material={desk} castShadow receiveShadow><boxGeometry args={[2.6, 0.9, 0.6]} /></mesh>
      <mesh position={[0, 0.95, -0.05]} rotation-x={-0.6} material={top} receiveShadow><boxGeometry args={[2.6, 0.04, 0.6]} /></mesh>
      {Array.from({ length: 3 }, (_, r) => Array.from({ length: 8 }, (_, c) => {
        const isSlot = r === 1 && c === 6;
        const x = -1.05 + c * 0.3, y = 0.88 + r * 0.1, z = 0.12 - r * 0.13;
        if (isSlot) {
          return (
            <group key={`${r}${c}`} position={[x, y + 0.02, z]} rotation-x={-0.6}>
              <mesh material={slot > 0.5 ? glow(GREEN, 1) : paint("dark", "#0b0d10")}><boxGeometry args={[0.16, 0.03, 0.09]} /></mesh>
              {slot < 0.5 && blink > 0 ? (
                <mesh position={[0, 0.02, 0]} material={glow(RED, q(blink * (0.7 + 0.3 * Math.sin(f * 0.5))))}><torusGeometry args={[0.12, 0.022, 8, 28]} /></mesh>
              ) : null}
            </group>
          );
        }
        const on = Math.sin(f * 0.05 + r * 3 + c * 1.7) > -0.7;
        return (
          <mesh key={`${r}${c}`} position={[x, y + 0.02, z]} rotation-x={-0.6} material={on ? glow(lamps[(r + c) % lamps.length]!, 0.85) : paint("dark", "#1a1d22")}>
            <boxGeometry args={[0.12, 0.03, 0.07]} />
          </mesh>
        );
      }))}
      {slot > 0.5 ? <pointLight position={[0.75, 1.15, 0.1]} intensity={1.2} distance={1.2} color={GREEN} /> : null}
    </group>
  );
};

/** A mono caption box that types on from frame `at`. */
export const Tag: React.FC<{ t: number; at: number; text: string; x: number; y: number; color?: string; size?: number; align?: "left" | "center" | "right"; w?: number }> = ({
  t, at, text, x, y, color = CREAM, size = 48, align = "left", w = 760,
}) => {
  if (t < at) return null;
  const n = at <= 0 ? text.length : Math.floor((t - at) * 2);
  const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  return (
    <div style={{ position: "absolute", left, top: y, width: w, textAlign: align, pointerEvents: "none" }}>
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 4, color, background: "rgba(8,10,14,0.78)", padding: "8px 20px", borderLeft: `6px solid ${color}` }}>
        {text.slice(0, Math.max(1, n))}
      </span>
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

export default Ferry;

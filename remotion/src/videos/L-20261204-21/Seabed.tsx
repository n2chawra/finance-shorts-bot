// Seabed: the floor of the Atlantic, kilometres down: dark sand, the cable lying across it with light pulses running in
// a seam, marine snow and a few deep-sea fish. Actions (params.moments `do`): fall, land (a message drops onto the
// sand), pulse, flood, bracket, hose (a garden hose beside it for size), fish, silt, house (a tiny house for scale),
// cut, glint, fibres, glow (the cut end opens on its glass fibres), run, marker, sun, dark, fade, pulseb, lay, ship,
// payout, sail, slope, plough, bury (a ship lays it, a plough buries it), fadeon, far, dimmer, out, hint, ask (the
// pulses fade, a repeater glints far off), flash, sat, zig (payoff). Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, Repeater, type V3 } from "../../three/index";
import { Ask, Beam, Bubble, Cone, Fish, House, q, Satellite, SEA_BACK, Shot, useBeat, Words, type Anchor } from "./kit";
import { CABLE_END, Cable, CableCut, CYAN, Hose, R, Seabed as Sand, Snow, WidthBracket } from "./sea";

const Seabed: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const cut = k("cut", 24);
  const fade = Math.max(k("fadeon", 30) * 0.45, k("dimmer", 20) * 0.65, k("out", 16) * 0.9);
  const flood = k("flood", 20);
  const pulse = has("pulse") || has("pulseb") || has("flood") || has("run") ? Math.max(0.15, 1 - fade) : 0.6;
  const anchors: Record<string, Anchor> = {
    cable: { look: [-1.2, 0.4, 0], dir: [0.45, 0.42, 1], d: 7 },
    end: { look: [CABLE_END + 0.6, R, 0], dir: [0.7, 0.4, 1], d: 3.4 },
    far: { look: [-8, 0.6, 0], dir: [0.9, 0.38, 0.55], d: 11 },
    plough: { look: [-7, 0.5, 0], dir: [0.4, 0.45, 1], d: 6 },
  };
  const pos = (on: string): V3 => on === "mid" ? [-0.2, 0.15, 1.2] : on === "hose" ? [0.6, 0.5, 1.3] : on === "end" ? [CABLE_END + 0.6, 0.8, 0.3] : on === "far" ? [-6, 1.6, 0] : [-1, 1.2, 0.2];
  // the message bubble falling through the water onto the sand
  const fall = k("fall", 40), land = k("land", 10);
  const by = has("fall") ? 6 - 5.4 * fall : 0.6;
  // a cable ship far overhead and the cable paying out of its stern; a plough burying it
  const shipX = -10 + 0.03 * Math.max(0, f - at("ship", 0)) + 3 * k("sail", 60);
  const plowX = -9 + 2.5 * k("plough", 80) + 1.5 * k("bury", 60);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="seabed" backdrop={SEA_BACK} floor={false} bloom={1.2} light={0.7}
      fog={{ color: "#021626", near: 8, far: 34 }} dust={{ c: [0, 3, 0], r0: 2, r1: 9, size: 0.05, color: "#9fd4f0" }}>
      <ambientLight intensity={q(0.35 - 0.22 * k("dark", 30), 20)} color="#4b86b0" />
      <directionalLight position={[2, 10, 4]} intensity={0.9} color="#9fd0ff" />
      <Sand size={90} />
      <Snow f={f} n={160} box={[18, 8, 12]} center={[-2, 3.5, 0]} />
      {/* the sea floor rising toward the coast on "slope" */}
      {has("slope") && <mesh position={[-14, -1 + 1.4 * k("slope", 30), -3]} rotation-z={-0.18} material={mat("clay", "#1a2a33")}><boxGeometry args={[14, 2, 16]} /></mesh>}
      <Cable x0={-46} x1={CABLE_END} f={f} pulse={q(pulse * (1 + 0.6 * flood), 10)} speed={0.12 + 0.2 * flood} dark={q(fade * 0.6, 10)} cut={cut > 0 ? 0 : 0.6} />
      {cut > 0.02 && <CableCut position={[CABLE_END, 0, 0]} open={cut} lit={[0, 0.3, 0.3, 0.3, 0.3]} fibres={Math.max(k("fibres", 16), k("glow", 14))} f={f} />}
      {has("glint") && f >= at("glint") && <pointLight position={[CABLE_END + 0.8, 0.6, 0.6]} intensity={3 * k("glint", 10)} color={CYAN} distance={3} />}
      {/* the hose and the width bracket */}
      {has("hose") && <Hose x0={-6} x1={2.2} position={[0, 0, 1.3 - 0.2 * k("hose", 16)]} />}
      <WidthBracket x={CABLE_END - 0.4} k={k("bracket", 14)} />
      {/* the message falling and landing */}
      {has("fall") && f >= at("fall") - 1 && (
        <group position={[0.4, by + 0.08 * Math.sin(f * 0.1) * (1 - land), 1.1]} scale={0.55 * (1 - 0.4 * land)}>
          <Bubble f={f} typing={1} />
        </group>
      )}
      {has("land") && f >= at("land") && <mesh position={[0.4, 0.05, 1.1]} rotation-x={-Math.PI / 2} material={glow("#9fd4f0", q(0.6 * (1 - k("land", 30)), 10))}><ringGeometry args={[0.3 + 0.8 * k("land", 30), 0.36 + 0.8 * k("land", 30), 32]} /></mesh>}
      {/* deep-sea fish gliding past */}
      {(has("fish")) && f >= at("fish") - 1 && (
        <group>
          <Fish f={f} position={[-6 + 0.03 * (f - at("fish")), 1.6 + 0.1 * Math.sin(f * 0.05), -1.6]} />
          <Fish f={f + 9} s={0.22} position={[-8 + 0.025 * (f - at("fish")), 2.3, -2.6]} color="#9ab4c4" />
        </group>
      )}
      {/* silt puffs */}
      {has("silt") && f >= at("silt") && [0, 1, 2].map((i) => {
        const u = Math.min(1, (f - at("silt")) / 40);
        return <mesh key={i} position={[-1.5 + i * 1.2, 0.15 + 0.5 * u, 0.6 - i * 0.4]} scale={0.2 + 0.6 * u} material={glow("#5f7f8f", q(0.35 * (1 - u), 10))}><sphereGeometry args={[0.6, 12, 8]} /></mesh>;
      })}
      {/* a tiny house with one lit wire, for scale */}
      {has("house") && f >= at("house") && (
        <group position={[0.6, 0, -1.4]} scale={0.32 * k("house", 12)}>
          <House lit={1} />
        </group>
      )}
      {has("house") && f >= at("house") && <Beam a={[0.8, 0.12, -1.25]} b={[0.8, 0.06, -0.3]} r={0.008} color={CYAN} o={k("house", 12)} />}
      {/* a seabed marker post for the kilometre figure */}
      {has("marker") && <group position={[-6, 0, 0.9]} scale={[1, k("marker", 14), 1]}><mesh position={[0, 0.6, 0]} material={mat("brushed", "#c9a44a")}><cylinderGeometry args={[0.04, 0.05, 1.2, 8]} /></mesh></group>}
      {/* the last of the sunlight, high above, fading */}
      {has("sun") && <Cone a={[0, 14, -4]} b={[0, 2, -4]} r={3} color="#8fd0ff" o={q(0.22 * (1 - k("fade", 40)) * k("sun", 20), 10)} />}
      {/* the cable ship overhead and the cable paying out */}
      {has("ship") && f >= at("ship") && (
        <group position={[shipX, 9.5, -2]} scale={0.9 * k("ship", 20)}>
          <mesh material={mat("clay", "#0b1620")}><boxGeometry args={[6, 0.9, 1.6]} /></mesh>
          <mesh position={[2.6, -0.2, 0]} rotation-z={0.4} material={mat("clay", "#0b1620")}><boxGeometry args={[1.2, 0.6, 1.4]} /></mesh>
        </group>
      )}
      {has("payout") && f >= at("payout") && <Beam a={[shipX - 2.6, 9.2, -2]} b={[shipX - 5, 0.3, 0]} r={0.06} color="#1c2028" o={1} />}
      {has("lay") && f >= at("lay") && <Beam a={[-3, 8, -1]} b={[-3, 8 - 7.6 * k("lay", 40), -0.2]} r={0.08} color="#2a2f38" o={1} />}
      {has("plough") && f >= at("plough") && (
        <group position={[plowX, 0, 0]}>
          <mesh position={[0, 0.45, 0]} material={mat("brushed", "#d58a2a")} castShadow><boxGeometry args={[1.6, 0.7, 1.2]} /></mesh>
          <mesh position={[0.6, 0.2, 0]} rotation-z={-0.5} material={mat("brushed", "#8d959f")}><boxGeometry args={[0.9, 0.12, 0.3]} /></mesh>
          {[-0.5, 0.5].map((z) => <mesh key={z} position={[-0.2, 0.12, z]} material={mat("blackPlastic", "#15171d")}><boxGeometry args={[1.9, 0.18, 0.18]} /></mesh>)}
          <pointLight position={[1.2, 0.8, 0]} intensity={2.5} color="#ffd59a" distance={4} />
        </group>
      )}
      {has("bury") && f >= at("bury") && <mesh position={[plowX - 4, 0.3, 0]} material={mat("clay", "#16232b")}><boxGeometry args={[8 * k("bury", 50), 0.22, 0.9]} /></mesh>}
      {/* a repeater glinting far down the line */}
      {has("hint") && f >= at("hint") && <group position={[-16, 0, 0]}><Repeater boost={k("hint", 14)} /><pointLight position={[0, 1.2, 1]} intensity={4 * k("hint", 14)} color="#ffd27a" distance={5} /></group>}
      <Ask b={b} at={[-15.5, 2.2, 0]} px={150} />
      {/* payoff: a satellite's faint outline far above, fading */}
      {has("sat") && <Satellite position={[3, 7.5, -6]} rotation-z={0.3} o={q(0.7 * (1 - k("sat", 40)), 10)} />}
      {has("flash") && f >= at("flash") && <pointLight position={[0, 1, 1]} intensity={6 * (1 - k("flash", 12))} color={CYAN} distance={8} />}
      {has("zig") && f >= at("zig") && <pointLight position={[CABLE_END + 2, 0.4, 0.2]} intensity={3 + 2 * Math.sin(f * 0.4)} color="#ffffff" distance={3} />}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Seabed;

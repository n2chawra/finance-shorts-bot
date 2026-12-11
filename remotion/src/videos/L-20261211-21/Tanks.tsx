// Tanks: the booster standing on stands in a dark hangar, its front skin swung open on the two tanks: liquid oxygen
// (blue) below, methane (amber) above, one shared dome between them, the downcomer pipe down the middle of the oxygen
// tank, the engines under the skirt. Actions: cut, fill, lox, meth, tankslit (a ring of light sweeps down the cut
// edge), cold (mist), frost, dome, domeflex, gap/ungap (a ghost empty gap between two separate tanks), split/join (the
// dome line blazes), air (bubbles), pipe, flow, flowlox, press (warm gas puffs into the tank tops), pressarrows, boil,
// enginesglow, methpulse, stop (route markers light one by one: params.route). Labels from params.labels.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, Label3D, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, FloorGrid, Hit, hitFrames, LAB, WARM, Outline, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { B, Booster, CH4, ENGINES, LOX } from "./rocket";

const Y = 0.75; // the booster's base on its stands

const Tanks: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, swell, steps, prm } = b;
  const cut = has("cut") ? k("cut", 24) : 1;
  const lox = has("lox") ? k("lox", 40) : has("fill") ? k("fill", 30) : 1;
  const meth = has("meth") ? k("meth", 40) : has("fill") ? k("fill", 30) : has("lox") && at("lox") > 2 ? 0 : 1;
  const voidSet = (prm as { set?: string }).set === "void";
  const drain = 1 - 0.85 * k("drainshow", 45) * (1 - k("refill", 45));
  const flow = Math.max(k("flow", 14), k("flowlox", 14) * 0.8) * (1 + 0.5 * swell("presses", 20));
  const anchors: Record<string, Anchor> = {
    all: { look: [0, Y + 3.4, 0], dir: [0.45, 0.12, 1], d: 8.6 },
    lox: { look: [0, Y + 2.6, 0], dir: [0.35, 0.1, 1], d: 4.4 },
    meth: { look: [0, Y + 5.5, 0], dir: [0.35, 0.15, 1], d: 3.6 },
    dome: { look: [0, Y + 4.6, 0], dir: [0.3, 0.25, 1], d: 2.3 },
    pipe: { look: [0, Y + 2.7, 0], dir: [0.25, 0.05, 1], d: 3.3 },
    bottom: { look: [0, Y + 0.2, 0], dir: [0.55, -0.05, 1], d: 3.3 },
    skin: { look: [0.3, Y + 4.2, -0.2], dir: [1, 0.12, 0.55], d: 1.9 },
    inside: { look: [0, Y + B.lox[1], 0], dir: [0.25, -1, 0.35], d: 1.6 },
    top: { look: [0, Y + B.ch4[1] - 0.3, 0], dir: [0.3, 0.45, 1], d: 1.7 },
    pipeclose: { look: [0, Y + 2.4, 0], dir: [0.15, 0.05, 1], d: 1.5 },
    under: { look: [0, Y - 0.1, 0], dir: [0.7, -0.6, 0.8], d: 1.6 },
  };
  const pos = (on: string): V3 => on === "lox" ? [0.62, Y + 2.4, 0.4] : on === "meth" ? [0.62, Y + 5.6, 0.4] : on === "dome" ? [0.55, Y + 4.75, 0.45]
    : on === "pipe" ? [0.32, Y + 3.0, 0.5] : on === "skin" ? [0.6, Y + 4.4, 0.1] : [0.7, Y + 3, 0.4];
  // route markers (route beat): each "stop" lights the next one
  const route = (prm as { route?: string[] }).route ?? [];
  const stops: V3[] = [[0.75, Y + 4.5, 0.4], [0.75, Y + 0.15, 0.4], [0.75, Y - 0.32, 0.4], [-0.75, Y - 0.45, 0.4], [2.6, Y + 1.2, 0.2]];
  const nStop = steps("stop", 10);
  const sweep = has("tankslit") && f >= at("tankslit") ? Math.min(1, (f - at("tankslit")) / 40) : -1;
  const gap = k("gap", 16) * (1 - k("ungap", 16));
  const split = Math.max(k("split", 12) * (1 - k("join", 12)), swell("split", 30));
  const press = k("press", 16), parrows = k("pressarrows", 16);
  return (
    <Shot p={p} b={b} anchors={anchors} seed={voidSet ? "tanksvoid" : "tanks"} backdrop={voidSet ? WARM : LAB} floor={false} bloom={1.2} light={1.0} fov={38}
      dust={{ c: [0, 3, 0], r0: 4, r1: 14, size: 0.05, color: "#bfe2ff" }} fog={{ color: "#02060a", near: 14, far: 40 }}>
      {/* the hangar floor, the stands, a wall of panels behind */}
      <mesh position={[0, -0.05, 0]} material={mat("glossy", "#07090c", { roughness: 0.45 })}><boxGeometry args={[30, 0.1, 20]} /></mesh>
      <FloorGrid x0={-8} x1={8} z0={-6} z1={6} y={0.002} step={0.8} color="#1d2c3a" o={0.5} />
      {[0, 1, 2, 3].map((i) => { const a = Math.PI / 4 + (i * Math.PI) / 2; return <mesh key={i} position={[Math.cos(a) * 0.4, Y / 2, Math.sin(a) * 0.4]} material={mat("clay", "#3b424c", { metalness: 0.4 })}><boxGeometry args={[0.1, Y, 0.1]} /></mesh>; })}
      {!voidSet && Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-8 + i * 2, 5, -6]} material={mat("clay", "#10151b")}><boxGeometry args={[1.9, 10, 0.1]} /></mesh>)}
      {!voidSet && Array.from({ length: 9 }, (_, i) => <mesh key={`l${i}`} position={[-8 + i * 2, 9.6, -5.9]} material={glow("#9fd4ff", 0.5)}><boxGeometry args={[1.2, 0.05, 0.05]} /></mesh>)}
      <group position={[0, Y, 0]}>
        <Hit f={f} hit={hitFrames(b)} amp={0.01}>
          <Booster f={f} cut={cut} lox={lox * drain} ch4={meth * drain} frost={has("frost") ? 0.2 + 0.7 * k("frost", 30) : 0.2} pipe={Math.max(k("pipe", 14), flow * 0.6)}
            dome={Math.max(k("dome", 12), swell("domeflex", 30), split)} flow={flow}
            rings={has("enginesglow") ? [0.3 * k("enginesglow", 12), 0.3 * k("enginesglow", 12), 0.3 * k("enginesglow", 12)] : [0, 0, 0]} flame={0.15} />
          {/* a ring of light sweeping down the cut tanks */}
          {sweep >= 0 && sweep < 1 && <mesh position={[0, B.h - sweep * (B.h - B.lox[0]), 0]} material={glow(TECH.cyan, q(0.8 * (1 - sweep)))}><torusGeometry args={[B.r * 1.0, 0.02, 6, 48]} /></mesh>}
          {/* a band of light up the steel; the steel rings and welds; the skin heating and cooling */}
          {has("shine") && f >= at("shine") && <mesh position={[0, Math.min(B.h, (f - at("shine")) * 0.1), 0]} material={glow("#fff3df", q(0.5 * (1 - Math.min(1, (f - at("shine")) / 70))))}><cylinderGeometry args={[B.r * 1.01, B.r * 1.01, 0.25, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>}
          {(has("rings") || has("weld")) && Array.from({ length: 18 }, (_, i) => {
            const y = B.skirt + 0.1 + i * 0.36, on = Math.max(Math.min(1, steps("rings", 12) * 0 + (k("rings", 40) * 18 - i)), 0);
            return <mesh key={i} position={[0, y, 0]} material={glow(k("weld", 12) > 0.02 ? "#ffffff" : "#bfe6ff", q(Math.max(on * 0.25, k("weld", 12) * 0.85) * (1 - k("heat", 12))))}><torusGeometry args={[B.r * 1.012, 0.008, 4, 48, Math.PI]} /></mesh>;
          })}
          {k("heat", 16) > 0.02 && <mesh position={[0, (B.h + B.skirt) / 2, 0]} material={glow("#ff7a2e", q(0.35 * k("heat", 16) * (1 - k("cool", 30))))}><cylinderGeometry args={[B.r * 1.02, B.r * 1.02, B.h - B.skirt, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>}
          {k("heatflow", 12) > 0.02 && Array.from({ length: 10 }, (_, i) => {
            const u = ((f * 0.02 + i / 10) % 1), a = Math.PI * (0.6 + (i / 10) * 0.8);
            return <mesh key={`hf${i}`} position={[Math.sin(a) * B.r * 1.04, B.skirt + u * (B.h - B.skirt), Math.cos(a) * B.r * 1.04]} material={glow("#ffb070", q(k("heatflow", 12) * (1 - k("cool", 30)) * (1 - u)))}><boxGeometry args={[0.02, 0.4, 0.02]} /></mesh>;
          })}
          {swell("gapflash", 16) > 0.02 && <mesh position={[0, B.lox[1] + 0.15, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, q(swell("gapflash", 16)))}><ringGeometry args={[B.r * 0.6, B.r * 1.0, 48]} /></mesh>}
          {/* a ring on top of each engine marking its pumps, spinning */}
          {k("pumpmark", 12) > 0.02 && ENGINES.map((e, i) => <mesh key={`pm${i}`} position={[e.x, 0.05, e.z]} rotation-x={-Math.PI / 2} rotation-z={has("pumpspin") && f >= at("pumpspin") ? (f - at("pumpspin")) * 0.3 : 0}
            material={glow(TECH.amber, q(k("pumpmark", 12) * 0.9))}><ringGeometry args={[0.025, 0.045, 6]} /></mesh>)}
          {/* the methane surface rippling */}
          {swell("methpulse", 30) > 0.02 && <mesh position={[0, B.ch4[0] + (B.ch4[1] - B.ch4[0]) * meth, 0]} rotation-x={-Math.PI / 2} material={glow(CH4, q(swell("methpulse", 30)))}><ringGeometry args={[0.1, 0.42, 32]} /></mesh>}
          {/* bubbles in the oxygen (air), and a few boiling ones that stop */}
          {(has("air") && f >= at("air")) && Array.from({ length: 12 }, (_, i) => {
            const u = ((f - at("air")) * 0.01 + rnd("ab", i)) % 1;
            return <mesh key={i} position={[(rnd("ax", i) - 0.5) * 0.6, B.lox[0] + u * (B.lox[1] - B.lox[0]) * lox, 0.1 + rnd("az", i) * 0.2]} material={glow("#dff3ff", 0.8)}><sphereGeometry args={[0.025, 8, 6]} /></mesh>;
          })}
          {has("boil") && f >= at("boil") && f < at("boil") + 45 && Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[(rnd("bb", i) - 0.5) * 0.5, B.lox[1] - 0.4 + ((f - at("boil")) / 45) * 0.35, 0.2]} material={glow("#ffffff", q(1 - (f - at("boil")) / 45))}><sphereGeometry args={[0.03, 8, 6]} /></mesh>))}
          {/* cold mist over both liquid surfaces */}
          {has("cold") && f >= at("cold") && Array.from({ length: 10 }, (_, i) => {
            const u = ((f - at("cold")) * 0.006 + i / 10) % 1, top = i % 2 ? B.ch4[0] + (B.ch4[1] - B.ch4[0]) * meth : B.lox[0] + (B.lox[1] - B.lox[0]) * lox;
            return <mesh key={i} position={[(rnd("cm", i) - 0.5) * 0.6, top + u * 0.3, 0.15]} material={mat("clay", "#eaf6ff", { transparent: true, opacity: q(0.3 * (1 - u)), depthWrite: false })}><sphereGeometry args={[0.07 + u * 0.08, 8, 6]} /></mesh>;
          })}
          {/* warm gas into the tank tops, and arrows pressing the liquids down */}
          {press > 0.02 && [B.ch4[1] - 0.15, B.lox[1] - 0.15].map((y, i) => (
            <mesh key={i} position={[0, y, 0.1]} scale={0.7 + 0.3 * Math.sin(f * 0.2 + i)} material={glow("#ff9a4a", q(0.35 * press))}><sphereGeometry args={[0.22, 14, 10]} /></mesh>))}
          {parrows > 0.02 && [[B.ch4[1] - 0.05, CH4], [B.lox[1] - 0.25, LOX]].map(([y, c], i) => (
            <group key={i} position={[0, (y as number) - 0.35 * parrows * (0.6 + 0.4 * Math.sin(f * 0.25)), 0.25]}>
              <Beam a={[0, 0.3, 0]} b={[0, 0, 0]} r={0.025} color={TECH.white} o={parrows} />
              <mesh rotation-x={Math.PI} material={glow(TECH.white, q(parrows))}><coneGeometry args={[0.07, 0.14, 12]} /></mesh>
            </group>))}
          {/* a ghost empty gap between two separate tanks, collapsing back into the one dome */}
          {gap > 0.02 && <Outline c={[0, B.lox[1] + 0.25 * gap, 0]} s={[B.r * 2.05, 0.5 * gap, B.r * 2.05]} k={gap} color={TECH.amber} r={0.012} />}
          {split > 0.02 && <mesh position={[0, B.lox[1] + 0.04, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.white, q(split))}><ringGeometry args={[B.r * 0.85, B.r * 1.02, 48]} /></mesh>}
        </Hit>
      </group>
      {/* the route: markers along the propellant's path, and an arc home to a far tower */}
      {route.map((txt, i) => {
        const s = (b.prm.moments ?? []).filter((m) => m.do === "stop")[i];
        const start = s ? b.fr(s.at) : 0;
        return nStop > i + 0.02 ? <group key={i}>
          <mesh position={stops[i]!} material={glow(i === 4 ? TECH.amber : TECH.cyan, q(Math.min(1, nStop - i)))}><sphereGeometry args={[0.09, 12, 8]} /></mesh>
          <Label3D at={stops[i]!} offset={[0.5, 0.25, 0]} text={txt} start={start} px={46} color={i === 4 ? TECH.amber : TECH.cyan} align="left" />
          {i > 0 && <Beam a={stops[i - 1]!} b={stops[i]!} r={0.015} color={TECH.cyan} o={q(Math.min(1, nStop - i))} />}
        </group> : null;
      })}
      {nStop > 4.02 && <group position={[3.4, 0, -0.4]}>
        <mesh position={[0, 1.4, 0]} material={mat("clay", "#3a3f47", { metalness: 0.5 })}><boxGeometry args={[0.35, 2.8, 0.35]} /></mesh>
        <mesh position={[0.35, 2.2, 0]} material={glow(TECH.amber, 0.7)}><boxGeometry args={[0.6, 0.06, 0.06]} /></mesh>
      </group>}
      <SignBoard b={b} at={[-2.2, 2.4, 0.6]} />
      <Words b={b} pos={pos} px={44} figH={0.4} signAt={() => [-2.2, 2.4, 0.65]} signH={0.42} />
    </Shot>
  );
};
export default Tanks;

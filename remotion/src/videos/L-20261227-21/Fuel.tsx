// Fuel: the ramp before dawn, the Blackbird on low stands with the near side of its long body cut open on the fuel
// tanks, a fuel truck's hose at its side and a weighing dial beside it (NASA Armstrong fact sheet FS-030: gross take-off
// weight about 140,000 lb including 80,000 lb of fuel; at cruise the inlet air goes to the afterburners). The plane can
// lift away as ghosts (frame, engines, seats, skin) so only its fuel is left, then rebuild round it.
// Actions: dawn, open, hose, hoseflow, tanks, fill, fillb, fillc, scale, scaleb, liftout, frameup, enginesup, seats,
// skinup, fuelonly, fuelpulse, bar, barfuel, halfmark, glowall, rebuild, feed, podsglow, burn, burnbig, burnpulse, drain,
// push, turn, three, skinred, titan, core, ask.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BB, Blackbird, glow, mat, paintedMetal, TECH, xray, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { AMBER, BirdOutline, CYAN, Dial, GREEN, JackStand, MET, QMark, RED, Rod, SkinCoat } from "./bits";

const RAMP = { top: "#1a2140", bottom: "#d08a5a", glow: "rgba(255,180,120,0.12)" };
const Y = 1.4;
const pctOf = (s?: string) => { const v = parseFloat(String(s ?? "").replace(/[^0-9.]/g, "")); return Number.isFinite(v) ? Math.max(0.05, Math.min(0.95, v / 100)) : 0.57; };
/** the tanks along the body: [x0, x1] in plane x */
const TANKS: [number, number][] = [[3.0, 1.7], [1.6, 0.3], [0.2, -1.1], [-1.2, -2.5], [-2.6, -3.9], [-4.0, -5.2]];

const Fuel: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const dawn = has("dawn") ? k("dawn", 60) : 1;
  const open = has("open") ? k("open", 22) : 1;
  const hose = has("hose") ? k("hose", 20) : has("fill") ? 1 : 0;
  const hoseFlow = Math.max(k("hoseflow", 10), k("fill", 10)) * (1 - k("liftout", 10));
  // fill levels: the front tanks, then the middle, then the back; full by default
  const filled = has("fill") ? [k("fill", 30), k("fill", 30), k("fillb", 30), k("fillb", 30), k("fillc", 30), k("fillc", 30)] : [1, 1, 1, 1, 1, 1];
  const drain = 0.35 * k("drain", 60);
  const tanksLit = Math.max(k("tanks", 14), 0.5);
  const lift = Math.max(k("liftout", 24), k("frameup", 24));
  const frameUp = 1.5 * k("liftout", 24) + 2 * k("frameup", 24);
  const enginesUp = 2.4 * k("enginesup", 24);
  const seatsUp = 2.2 * k("seats", 24);
  const skinUp = 2.8 * k("skinup", 24);
  const fuelOnly = Math.max(k("fuelonly", 16), has("fuelfig") || has("bar") ? 1 : 0) * (1 - k("rebuild", 20));
  const ghostO = (1 - Math.max(fuelOnly, 0)) * (has("rebuild") ? 0 : 1);
  const realPlane = !(lift > 0.02 || fuelOnly > 0.02) || k("rebuild", 20) > 0.5;
  const pulse = has("fuelpulse") && on("fuelpulse") ? 0.3 * Math.abs(Math.sin(since("fuelpulse") * 0.2)) : 0;
  const glowAll = k("glowall", 14);
  const bar = k("bar", 20), barFuel = k("barfuel", 24), half = k("halfmark", 12);
  const pct = pctOf(b.fig.pct);
  const scale = has("scale") ? k("scale", 26) : has("scaleb") ? 1 : 0;
  const scaleDip = 0.1 * (has("scaleb") && on("scaleb") ? Math.sin(Math.min(Math.PI, since("scaleb") / 10)) : 0);
  const showScale = has("scale") || has("scaleb");
  const feed = k("feed", 20);
  const podsGlow = k("podsglow", 14);
  const burn = has("burn") || has("burnbig") ? 0.4 + 0.3 * k("burn", 14) + 0.3 * k("burnbig", 14) + (has("burnpulse") && on("burnpulse") ? 0.1 * Math.sin(since("burnpulse") * 0.5) : 0) : 0;
  const push = 0.6 * k("push", 14);
  const turn = has("turn") && on("turn") ? -0.25 * Math.min(1, since("turn") / 120) : 0;
  const three = k("three", 16);
  const skinRed = k("skinred", 14) * (1 - k("titan", 14));
  const titan = k("titan", 16);
  const coreLit = k("core", 12);
  const ask = k("ask", 14);
  const anchors: Record<string, Anchor> = {
    whole: { look: [0, Y, 0.5], dir: [0.45, 0.45, 1], d: 12.5 },
    tanks: { look: [-1, Y, 0.4], dir: [0.15, 0.55, 1], d: 9.5 },
    scale: { look: [8.6, 3.2, 1.6], dir: [-0.2, 0.15, 1], d: 7 },
    fuel: { look: [-1, Y + 0.5, 0.4], dir: [0.2, 0.5, 1], d: 10 },
    bar: { look: [-1, Y + 3.4, 0.6], dir: [0.1, 0.2, 1], d: 8.5 },
    pods: { look: [BB.lipX - 3, Y, BB.podZ], dir: [0.35, 0.6, 1], d: 9 },
  };
  const pos = (n: string): V3 => n === "scale" ? [8.6, 4.75, 1.65] : n === "fuel" ? [-1, Y + 1.4, 0.6] : n === "bar" ? [-3.4, Y + 4.25, 0.65] : anchors[n]?.look ?? [0, Y, 0];
  const signP: V3 = [7.8, 6.2, -2.4];
  const level = (i: number) => Math.max(0, (filled[i] ?? 1) - drain);
  const fuelM = (o: number) => glow(AMBER, q(Math.min(1, o)));
  return (
    <Shot p={p} b={b} anchors={anchors} seed="fuel" backdrop={RAMP} floor="reflect" bloom={1.0} fov={38} light={0.8}
      fog={{ color: "#3a3550", near: 40, far: 140 }} dust={{ c: [0, 3, 0], r0: 9, r1: 24, size: 0.05, color: "#ffd2a8" }}>
      <directionalLight position={[-8, 10, 10]} intensity={1.2} color="#ffd8b8" />
      <pointLight position={[2, 6, 7]} intensity={18} distance={22} color="#ffe0c0" />
      <pointLight position={[-6, 3, 6]} intensity={10} distance={18} color="#8fb8ff" />
      {/* the dawn glow on the horizon and the ramp's painted lines */}
      <mesh position={[0, 3, -40]} material={glow("#ffb070", q(0.15 + 0.4 * dawn))}><planeGeometry args={[160, 8]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => <mesh key={`rl${i}`} position={[-18 + i * 4, 0.008, 4.2]} rotation-x={-Math.PI / 2} material={glow("#e6d27a", 0.45)}><planeGeometry args={[2.2, 0.12]} /></mesh>)}
      {/* the fuel truck and its hose */}
      <group position={[9.5, 0, -5]}>
        <mesh position={[0, 1.1, 0]} material={paintedMetal("#c9c3b4")}><cylinderGeometry args={[1, 1, 4.4, 24]} /></mesh>
        <mesh position={[0, 1.1, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#c9c3b4")}><cylinderGeometry args={[0.95, 0.95, 4.4, 24]} /></mesh>
        <mesh position={[2.9, 1.2, 0]} material={paintedMetal("#8a2a22")}><boxGeometry args={[1.5, 2.0, 2.0]} /></mesh>
        {[-1.4, 1.4, 2.9].map((x) => [1, -1].map((z) => <mesh key={`${x}${z}`} position={[x, 0.4, z * 1.05]} rotation-x={Math.PI / 2} material={mat("glossy", "#16181c")}><cylinderGeometry args={[0.4, 0.4, 0.3, 16]} /></mesh>))}
      </group>
      {hose > 0.02 && <Rod a={[8.3, 1.2, -4.2]} b={[1.2 + push, Y - 0.2, -0.45]} k={hose} r={0.07} color="#2a2d33" />}
      {hoseFlow > 0.02 && Array.from({ length: 8 }, (_, i) => {
        const u = ((f * 0.03 + i / 8) % 1);
        return <mesh key={`hf${i}`} position={[8.3 + (1.2 - 8.3) * u, 1.2 + (Y - 0.2 - 1.2) * u, -4.2 + (-0.45 + 4.2) * u]} material={glow(AMBER, q(hoseFlow))}><sphereGeometry args={[0.1, 8, 6]} /></mesh>;
      })}
      {/* the weighing dial on its post */}
      {showScale && (
        <group position={[8.6, 3.2, 1.6]}>
          <mesh position={[0, -1.6, -0.1]} material={mat("brushed", "#2b313b", MET)}><boxGeometry args={[0.16, 3.2, 0.16]} /></mesh>
          <Dial k={0.1 + 0.75 * scale + scaleDip} r={1.0} lit={0.7} />
        </group>
      )}
      <group position={[push, 0, 0]} rotation-y={turn}>
        {[[4.6, 0], [-3.4, 1.75], [-3.4, -1.75]].map(([x, z], i) => <JackStand key={i} h={Y - 0.32} position={[x!, 0, z!]} />)}
        <Hit f={f} hit={hitFrames(b)} amp={0.006}>
          <group position={[0, Y, 0]}>
            {realPlane && (
              <>
                <Blackbird f={f} spike={0.2} burn={burn} cut={coreLit > 0.02 ? 1 : 0} podLit={Math.max(podsGlow, three > 0.5 ? 0.8 : 0)} pod={{ coreLit, burn, tubes: podsGlow * 0.6, soft: true }} />
                <SkinCoat color={RED} o={0.85 * skinRed} />
                <SkinCoat color="#c9cfd8" o={0.85 * titan} glowing={false} />
                <BirdOutline k={podsGlow} parts={["pods"]} color={CYAN} />
              </>
            )}
            {/* the ghosts lifting away: the frame and skin, the two engines, the two seats */}
            {!realPlane && ghostO > 0.02 && (
              <>
                <group position={[0, frameUp + skinUp, 0]}><SkinCoat color="#dfe8ff" o={0.25 * ghostO} /><BirdOutline k={ghostO} parts={["body", "chine", "wing"]} color="#dfe8ff" /></group>
                {[1, -1].map((s) => <mesh key={`eg${s}`} position={[BB.lipX - 3, enginesUp + frameUp * 0.5, s * BB.podZ]} rotation-z={Math.PI / 2} material={xray(CYAN, q(0.6 * ghostO))}><cylinderGeometry args={[0.42, 0.42, 6, 24, 1, true]} /></mesh>)}
                {[4.2, 3.4].map((x, i) => <mesh key={`st${i}`} position={[x, 0.45 + seatsUp, 0]} material={xray("#dfe8ff", q(0.7 * ghostO))}><boxGeometry args={[0.35, 0.6, 0.35]} /></mesh>)}
              </>
            )}
            {/* the tanks: half shells open toward the camera, the fuel inside at its level */}
            {TANKS.map(([x0, x1], i) => {
              const L = x0 - x1, cx = (x0 + x1) / 2, lv = level(i);
              const show = open > 0.02 || fuelOnly > 0.02;
              if (!show) return null;
              return (
                <group key={i} position={[cx, 0.05, 0]}>
                  {fuelOnly < 0.5 && <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#3a404b", { side: 2, ...MET })}><cylinderGeometry args={[BB.r * 1.07, BB.r * 1.07, L - 0.06, 24, 1, true, 0, Math.PI * q(open)]} /></mesh>}
                  {lv > 0.02 && (
                    <mesh position={[0, -BB.r * (1 - lv), 0]} rotation-z={Math.PI / 2} scale={[1, 1, 1]} material={fuelM((0.45 + 0.35 * tanksLit + glowAll * 0.2 + pulse) * Math.max(0.4, lv))}>
                      <cylinderGeometry args={[BB.r * Math.max(0.3, Math.sqrt(lv)), BB.r * Math.max(0.3, Math.sqrt(lv)), L - 0.12, 20]} />
                    </mesh>
                  )}
                </group>
              );
            })}
            {/* fuel in the wings, once the plane is lifted away, so the fuel's shape reads */}
            {fuelOnly > 0.02 && [1, -1].map((s) => <mesh key={`wf${s}`} position={[-2.6, 0.02, s * 1.4]} rotation-x={-Math.PI / 2} material={fuelM(0.4 + 0.3 * fuelOnly + pulse)}><planeGeometry args={[4.2, 1.6]} /></mesh>)}
            {/* fuel flowing out along the wings to the pods */}
            {feed > 0.02 && [1, -1].map((s) => Array.from({ length: 7 }, (_, i) => {
              const u = ((f * 0.025 + i / 7) % 1);
              return <mesh key={`fd${s}${i}`} position={[-1.2 - 1.5 * u, 0.1, s * (0.3 + (BB.podZ - 0.3) * u)]} material={glow(AMBER, q(feed))}><sphereGeometry args={[0.09, 8, 6]} /></mesh>;
            }))}
          </group>
        </Hit>
        {/* three rings over the plane */}
        {/* three rings, each landing on its part: the tanks, the skin at the nose, the near pod */}
        {three > 0.02 && ([[AMBER, [-1, Y + 0.75, 0.45]], [RED, [3.8, Y + 0.6, 0.45]], [CYAN, [BB.lipX - 3, Y + 0.65, BB.podZ + 0.2]]] as [string, V3][]).map(([c, at2], i) => <mesh key={`r${i}`} position={at2} rotation-x={-Math.PI / 2} scale={q(Math.min(1, three * 3 - i))} material={glow(c, 0.95)}><torusGeometry args={[0.75, 0.06, 8, 40]} /></mesh>)}
      </group>
      {/* the share bar above the fuel */}
      {bar > 0.02 && (
        <group position={[-1, Y + 3.4, 0.6]}>
          <mesh position={[0, 0, -0.06]} material={mat("white", "#0b0e15", { roughness: 1, metalness: 0 })}><boxGeometry args={[6.4, 0.9, 0.08]} /></mesh>
          <mesh position={[0, 0, -0.01]} material={mat("white", "#344056", { roughness: 0.9 })}><boxGeometry args={[6 * q(bar), 0.5, 0.02]} /></mesh>
          {barFuel > 0.02 && <mesh position={[-3 + 3 * pct * q(barFuel), 0, 0.02]} material={mat("white", AMBER, { emissive: "#ff9a1a", emissiveIntensity: 0.45, roughness: 0.6 })}><boxGeometry args={[6 * pct * q(barFuel), 0.5, 0.05]} /></mesh>}
          {half > 0.02 && <mesh position={[0, 0, 0.05]} material={glow(GREEN, q(half))}><boxGeometry args={[0.05, 0.8, 0.02]} /></mesh>}
        </group>
      )}
      <QMark k={ask} position={[-5.5, Y + 2.6, 0.6]} s={0.9} />
      <mesh position={[0, -2, 0]} material={glow(TECH.white, 0.01)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Fuel;

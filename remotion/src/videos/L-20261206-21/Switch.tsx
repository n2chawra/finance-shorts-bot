// Switch: on the surface of one die, rows of transistors stretch away like a city at night; a second field (the other
// die) lights beside it; a small globe rises beside the field for the people comparison. Up close, one transistor:
// charge flows into its gate, a channel lights under it and electrons stream through, then it switches off. And a
// finished wafer of dies turns on a stage.
// Actions: city, wave, fin, gate, on, off, both, count, ask, zoomout, glint, people, compare, volt, open, flow, arrive,
// unvolt, flicker, sums, all, wafer, shine, tsmc, pick, glow, rise, up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FinFET, glow, InstancedField, mat, TECH, Wafer, type V3 } from "../../three/index";
import { Ask, Dots, EBLUE, grainTexture, q, Hit, Shot, useBeat, VIOLET, Words, type Anchor } from "./kit";

const COLS = 36, ROWS = 30, SP = 0.32;

const Switch: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const id = p.beat.id;
  const close = id === "w_gate" || id === "w_off";
  const waferShot = id === "w_tsmc";
  const fin = close ? 1 : hot("fin", 24);
  // the gate: on with voltage, off when it's taken away; flicker fast on "billions"
  let gate = close ? (id === "w_gate" ? Math.max(hot("gate"), hot("volt")) : 1 - hot("unvolt", 10)) : hot("gate") * (1 - hot("off", 8));
  if (has("on") && f >= at("on")) gate = Math.max(gate, (f - at("on")) < 18 ? 1 : gate);
  if (has("off") && id !== "w_gate" && f >= at("off")) gate = id === "w_city" ? 0 : (f - at("off")) < 12 ? 0 : gate;
  if (has("flicker") && f >= at("flicker") && close) gate = Math.floor((f - at("flicker")) / 2) % 2 ? 1 : 0;
  const channel = close ? (id === "w_gate" ? hot("open") : gate) : gate;
  const electrons = (id === "w_gate" ? hot("flow") : close ? gate : hot("on") * (1 - hot("off", 8))) * channel;
  const both = Math.max(hot("both"), id === "w_sums" || id === "back4" ? 0.3 : 0);
  const zoomout = hot("zoomout", 30);
  const people = hot("people", 20);
  const anchors: Record<string, Anchor> = {
    city: { look: [1.5, 0.3, -1], dir: [0.25, 0.62, 1], d: 15 + 3 * zoomout },
    fin: { look: [0, 1.0, 3.2], dir: [0.6, 0.55, 1], d: close ? 6.2 : 7.6 },
    gate: { look: [0, 1.0, 3.2], dir: [0.75, 0.6, 1], d: 5.2 },
    wafer: { look: [0, 0.4, 0], dir: [0.2, 0.85, 1], d: 9 },
    globe: { look: [-4, 1.2, 2], dir: [0.2, 0.5, 1], d: 10 },
  };
  if (close) { anchors.fin = { look: [0, 0.65, 0], dir: [0.7, 0.55, 1], d: 6.4 }; anchors.gate = { look: [0, 0.75, 0], dir: [0.8, 0.6, 1], d: 5.4 }; }
  const finAt: V3 = close ? [0, 0, 0] : [0, -2.2 + 2.2 * fin, 3.2];
  const pos = (on: string): V3 => ({
    top: [1.5, 3.4, -1], fin: [finAt[0] + 1.3, finAt[1] + 1.2, finAt[2] + 0.6], gate: [finAt[0] + 0.9, finAt[1] + 1.4, finAt[2]], globe: [-4.6, 2.8, 2], wafer: [2.2, 1.2, 1],
  } as Record<string, V3>)[on] ?? [0, 2.5, 0];
  // electrons through the fins, source (+z) to drain (-z)
  const ePts: V3[] = [];
  if (electrons > 0.02) {
    for (let fi = 0; fi < 3; fi++) for (let i = 0; i < 9; i++) {
      const u = ((f * 0.025 + i / 9 + fi * 0.21) % 1);
      ePts.push([finAt[0] + (fi - 1) * 0.42, finAt[1] + 0.86, finAt[2] + 1.1 - 2.2 * u]);
    }
  }
  const sums = hot("sums"), all = hot("all");
  const flick = has("flicker") && !close ? 1 : 0;
  return (
    <Shot p={p} b={b} anchors={anchors} seed={close ? "switch-close" : waferShot ? "switch-wafer" : "switch"} backdrop={VIOLET} floor={waferShot ? "reflect" : false} bloom={1.2} light={0.95}
      dust={{ c: [0, 2, 0], r0: 4, r1: 14, size: 0.06, color: "#c9b8ff" }} fog={{ color: "#05030c", near: 14, far: 46 }}>
      {!waferShot && (
        <group>
          {/* the die's surface */}
          <mesh rotation-x={-Math.PI / 2} position={[4, -0.02, -3]}><planeGeometry args={[60, 40]} /><meshStandardMaterial map={grainTexture("diefloor", "#1a1530", 30, 6000, "rgba(150,130,255,0.25)", 1024, 1024, 0.5, 1.2, 6)} roughness={0.5} metalness={0.4} /></mesh>
          {(!close || true) && (
            <group position={close ? [0, -0.05, -8] : [0, 0, 0]} scale={close ? 0.7 : 1}>
              <InstancedField cols={COLS} rows={ROWS} spacing={SP} shape="transistor" start={has("city") && id === "w_city" ? at("city") : -60} reveal={30}
                wave={has("wave") || flick || sums ? 14 : 4} waveColor={sums || all ? TECH.white : TECH.cyan} seed="sw-a" position={[-0.5, 0, -1]}
                pick={sums > 0.02 ? Array.from({ length: 60 }, (_, i) => (i * 37 + Math.floor(f / 6) * 11) % (COLS * ROWS)) : []} pickColor={TECH.amber} />
              {both > 0.02 && <InstancedField cols={COLS} rows={ROWS} spacing={SP} shape="transistor" start={has("both") ? at("both") : -60} reveal={24}
                wave={sums || flick ? 14 : 4} seed="sw-b" position={[COLS * SP + 0.6, 0, -1]} />}
              {all > 0.02 && <mesh rotation-x={-Math.PI / 2} position={[COLS * SP / 2, 0.4, -1]} material={glow(TECH.white, q(0.12 * all, 10))}><planeGeometry args={[COLS * SP * 2.2, ROWS * SP]} /></mesh>}
            </group>
          )}
          {/* the one transistor */}
          {fin > 0.02 && (
            <Hit f={f} hit={b.hit0}><group position={finAt} scale={close ? 1.2 : 0.9}>
              <FinFET n={3} length={2.4} gateOn={q(gate, 20)} />
              {channel > 0.02 && <mesh position={[0, 0.84, 0]} material={glow(EBLUE, q(0.6 * channel, 10))}><boxGeometry args={[1.25, 0.06, 0.5]} /></mesh>}
              {has("volt") && hot("volt") > 0.02 && hot("volt") < 0.99 && <mesh position={[0, 1.2 + 1.2 * (1 - hot("volt")), 0]} material={glow("#ff5d8f", 1)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>}
              {has("arrive") && electrons > 0.02 && <mesh position={[0, 0.8, -1.25]} material={glow(EBLUE, q(0.5 * hot("arrive"), 10))}><sphereGeometry args={[0.3, 16, 12]} /></mesh>}
            </group></Hit>
          )}
          {!close && <Dots pts={ePts} color={EBLUE} size={0.1} o={q(electrons, 10)} />}
          {close && <group scale={1.2}><Dots pts={ePts} color={EBLUE} size={0.12} o={q(electrons, 10)} /></group>}
          {/* the small globe for scale */}
          {people > 0.02 && (
            <group position={[-4.2, -1.6 + 2.6 * people, 2]}>
              <mesh material={mat("glossy", "#1d4f8f", { emissive: "#2a6bff", emissiveIntensity: 0.25 })}><sphereGeometry args={[0.8, 32, 24]} /></mesh>
              {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0.8 * Math.cos(i * 1.3 + f * 0.01) * 0.96, -0.3 + i * 0.15, 0.8 * Math.sin(i * 1.3 + f * 0.01) * 0.96]} material={mat("clay", "#3f8a4a")}><sphereGeometry args={[0.22, 10, 8]} /></mesh>)}
              {hot("compare") > 0.02 && <mesh position={[0, 1.2, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, q(0.6 * hot("compare"), 10))}><ringGeometry args={[0.95, 1.02, 48]} /></mesh>}
            </group>
          )}
          {/* a dot of light rising out of the field (the answer) */}
          {has("rise") && (() => { const u = Math.max(0, Math.min(1, (f - at("rise")) / 30)); return u > 0 && u < 1 ? <mesh position={[1.5, 0.4 + 9 * u * u, -1]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.18, 12, 8]} /></mesh> : null; })()}
        </group>
      )}
      {waferShot && (
        <group rotation-y={f * 0.004}>
          <mesh position={[0, 0.1, 0]} material={mat("brushed", "#4a525e")}><cylinderGeometry args={[3.4, 3.4, 0.2, 64]} /></mesh>
          <Wafer r={3} die={0.3} seed="bw-wafer" position={[0, 0.21, 0]} pick={has("pick") && f >= at("pick") ? 41 : -1} />
          {hot("shine") > 0.02 && <mesh position={[-3 + 6 * ((f - at("shine")) / 40 % 1), 0.25, 0]} rotation-x={-Math.PI / 2} material={glow("#ffffff", q(0.25 * hot("shine"), 10))}><planeGeometry args={[0.5, 6]} /></mesh>}
        </group>
      )}
      <Ask b={b} at={[1.5, 2.6, -1]} />
      <Words b={b} pos={pos} signAt={() => [1.5, 3.6, -5]} px={44} off={[0.5, 0.5, 0]} signH={0.6} />
    </Shot>
  );
};
export default Switch;

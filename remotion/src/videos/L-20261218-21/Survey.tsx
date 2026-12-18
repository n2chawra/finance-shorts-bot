// Survey: a farm field at dawn. A surveyor's receiver on a pole, boundary stakes and a string line; a base station on
// a tripod over a survey marker by a shed; a tractor at the end of a row; GPS satellites in the sky and a glowing layer
// of charged upper air. Two signals per satellite (blue and amber, two frequencies) slow by different amounts in that
// layer; the gap between them gives away the delay. The base sees the same errors and broadcasts corrections.
// Actions (params.moments `do`): dawn, pole, stakes, string, listen, twin, more, waves, iono, slow, lagb, gap, delay,
// remove, clean, base, antenna, mark, pin, lockpin, shed, wobble, linesBoth, wobbleBoth, sync, work, arrows,
// broadcast, receive, shrink, tractor, drive, furrow, crops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, DUSK, Dots, Hit, hitFrames, lerpV, q, Ripples, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { BLUE, GpsSat, groundTex, wavePts } from "./gps";

const SA: V3 = [4, 34, -30];
const OTHERS: V3[] = [[-16, 30, -36], [20, 31, -24]];
const TOP: V3 = [0, 2.35, 0];
const BASE: V3 = [-7, 0, -4];
const BTOP: V3 = [-7, 2.15, -4];
const LAYER = [19, 23] as const;
const TRACTOR0: V3 = [6, 0, -16];

const Survey: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const dawn = has("dawn") ? k("dawn", 40) : 1;
  const pole = has("pole") ? k("pole", 14) : 1;
  const stakes = Math.max(k("stakes", 16), has("string") ? 1 : 0, has("pole") ? 0 : 1);
  const string = has("string") ? k("string", 20) : has("pole") ? 0 : 1;
  const listen = Math.max(k("listen", 10), has("twin") || has("clean") || has("receive") ? 0.8 : 0);
  const twin = Math.max(k("twin", 16), has("iono") || has("slow") || has("lagb") || has("gap") ? 1 : 0);
  const more = k("more", 16);
  const wavesT = has("waves") && on("waves") ? f - at("waves") : f * 0.5;
  const iono = has("iono") && on("iono") ? since("iono") : -1;
  const layer = Math.max(0.3, k("iono", 10), has("slow") ? 1 : 0);
  // two wave fronts racing down; inside the layer both slow, the blue more
  const front = (lag: number, start: number) => {
    if (f < start) return -1;
    let u = 0;
    for (let t = start; t < f && u < 1; t++) {
      const y = SA[1] - u * (SA[1] - TOP[1]);
      const inL = y < LAYER[1] && y > LAYER[0] && has("slow") && t >= at("slow");
      u += inL ? 1 / (90 + lag) : 1 / 40;
    }
    return Math.min(1, u);
  };
  const fStart = has("slow") ? at("slow") - 12 : Infinity;
  const uA = front(0, fStart), uB = front(has("lagb") ? 70 : 0, fStart);
  const gapK = k("gap", 14), delayK = k("delay", 12), removeK = k("remove", 20), clean = Math.max(k("clean", 16), has("pin") && has("clean") ? 1 : 0);
  const base = Math.max(k("base", 14), has("antenna") || has("mark") || has("linesBoth") || has("broadcast") ? 1 : 0, has("pole") ? 0 : 0.6);
  const bant = Math.max(k("antenna", 10), has("broadcast") ? 1 : 0);
  const markK = k("mark", 12), pinB = k("pin", 12), lockpin = k("lockpin", 10), shed = Math.max(k("shed", 12), 0.25);
  const lines = Math.max(k("linesBoth", 14), has("wobbleBoth") || has("work") ? 1 : 0);
  const wob = has("wobbleBoth") && on("wobbleBoth") ? Math.sin((f - at("wobbleBoth")) * 0.4) * 0.6 : has("wobble") && on("wobble") ? Math.sin((f - at("wobble")) * 0.4) * 0.5 : 0;
  const syncF = since("sync");
  const work = k("work", 14), arrows = k("arrows", 14);
  const broad = has("broadcast") && on("broadcast") ? since("broadcast") : -1;
  const receive = k("receive", 12);
  const shrink = k("shrink", 24);
  const tractorGo = has("tractor") && on("tractor") ? f - at("tractor") : 0;
  const drive = has("drive") && on("drive") ? (f - at("drive")) * 0.09 : 0;
  const tz = TRACTOR0[2] + Math.min(20, tractorGo * 0.03 + drive);
  const furrow = k("furrow", 30), crops = k("crops", 30);
  const sats = [SA, ...OTHERS];
  const anchors: Record<string, Anchor> = {
    field: { look: [0, 3, -6], dir: [0.3, 0.4, 1], d: 24 },
    pole: { look: [0, 1.7, 0], dir: [0.35, 0.18, 1], d: 6.5 },
    sky: { look: [2, 18, -18], dir: [0.45, -0.15, 1], d: 30 },
    gap: { look: [2.4, 20.5, -17], dir: [0.55, 0, 1], d: 11 },
    base: { look: [-6, 1.8, -3], dir: [0.4, 0.22, 1], d: 8 },
    mark: { look: [-7, 0.4, -4], dir: [0.25, 0.55, 1], d: 4.5 },
    tractor: { look: [6, 1.6, -9], dir: [0.65, 0.35, 1], d: 14 },
    row: { look: [3, 1, -5], dir: [0.5, 0.75, 1], d: 24 },
  };
  const signP: V3 = [-7, 4.2, 4];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="survey" backdrop={DUSK} floor={false} bloom={1.15} light={0.7 + 0.4 * dawn}
      dust={{ c: [0, 6, -10], r0: 6, r1: 40, size: 0.08, color: "#ffd2a0" }} fog={{ color: "#3a2a3a", near: 50, far: 160 }}>
      <directionalLight position={[-30, 6 + 8 * dawn, -40]} intensity={0.6 + 1.6 * dawn} color="#ffc48a" />
      <mesh position={[-40, 2 + 6 * dawn, -90]} material={glow("#ffd09a", q(0.4 + 0.6 * dawn))}><sphereGeometry args={[5, 20, 14]} /></mesh>
      {/* the field, its rows, the shed */}
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[160, 160]} /><meshStandardMaterial map={groundTex("field", "#4a3b28")} roughness={0.95} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-18 + i * 4, 0.02, -10]} material={mat("clay", "#3a2e1e")}><planeGeometry args={[0.6, 60]} /></mesh>)}
      {Array.from({ length: 8 }, (_, i) => Array.from({ length: 14 }, (_, j) => (i === 6 ? null : <mesh key={`${i}-${j}`} position={[-16 + i * 4, 0.3, -36 + j * 4]} material={mat("clay", "#4f7a34")}><sphereGeometry args={[0.45 + 0.15 * rnd("cr", i * 20 + j), 8, 6]} /></mesh>)))}
      <group position={[-11, 0, -8]}>
        <Block size={[4, 3, 3.5]} radius={0.08} material={mat("clay", "#6b3a2a")} position={[0, 1.5, 0]} />
        <mesh position={[0, 3.4, 0]} rotation-z={Math.PI / 4} material={mat("clay", "#3d2a22")}><boxGeometry args={[2.9, 2.9, 3.7]} /></mesh>
        <mesh position={[2.02, 1.4, 0.6]} rotation-y={Math.PI / 2} material={glow("#ffcf8a", q(0.2 + 0.7 * shed))}><planeGeometry args={[0.9, 0.9]} /></mesh>
        <pointLight position={[2.6, 1.6, 0.6]} intensity={2 * shed} distance={8} color="#ffcf8a" />
      </group>
      {/* the layer of charged upper air */}
      <mesh position={[0, (LAYER[0] + LAYER[1]) / 2, -18]} material={mat("white", "#b08cff", { emissive: "#9a7bff", emissiveIntensity: 0.7, transparent: true, opacity: q(0.12 * layer + (iono >= 0 ? 0.05 * (0.5 + 0.5 * Math.sin(iono * 0.8)) : 0), 50), depthWrite: false, side: 2 })}><boxGeometry args={[120, LAYER[1] - LAYER[0], 60]} /></mesh>
      {iono >= 0 && Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[(rnd("isp", i + (Math.floor(iono / 4) % 6) * 12) - 0.5) * 40, LAYER[0] + rnd("isp", i + 70) * 4, -18 + (rnd("isp", i + 140) - 0.5) * 20]} material={glow("#e0d4ff", 0.95)}><sphereGeometry args={[0.18, 8, 6]} /></mesh>)}
      {/* the satellites */}
      {sats.map((s, i) => (i === 0 || more > 0.02 || lines > 0.02) && (
        <group key={i} position={s} scale={i === 0 ? 1 : q(Math.max(more, lines))}>
          <GpsSat scale={1.6} rotation={[0, 0.5 + i, 0.2]} antenna={0.5 + 0.5 * listen} />
          <mesh material={glow("#fff1dc", 0.35)}><sphereGeometry args={[2, 14, 10]} /></mesh>
        </group>
      ))}
      {/* two signals per satellite, as waves of two rhythms */}
      {twin > 0.02 && !has("slow") && (
        <group>
          <Dots pts={wavePts(SA, TOP, 80, wavesT * 0.3, 0.45 * twin, 10)} color={BLUE} size={0.3} o={q(0.95 * twin * (1 - clean))} />
          <Dots pts={wavePts(SA, TOP, 80, wavesT * 0.2, 0.45 * twin, 6, [0, 0, 1])} color={TECH.amber} size={0.3} o={q(0.95 * twin * (1 - clean))} />
        </group>
      )}
      {more > 0.02 && OTHERS.map((s, i) => (
        <group key={i}>
          <Dots pts={wavePts(s, TOP, 70, f * 0.15, 0.35, 10)} color={BLUE} size={0.24} o={q(0.8 * more * (1 - clean))} />
          <Dots pts={wavePts(s, TOP, 70, f * 0.1, 0.35, 6, [0, 0, 1])} color={TECH.amber} size={0.24} o={q(0.8 * more * (1 - clean))} />
        </group>
      ))}
      {has("slow") && uA >= 0 && (
        <group>
          <Beam a={SA} b={lerpV(SA, TOP, uA)} r={0.12} color={TECH.amber} o={q(0.9 * (1 - clean))} />
          <Beam a={[SA[0] + 0.5, SA[1], SA[2]]} b={lerpV([SA[0] + 0.5, SA[1], SA[2]], [TOP[0] + 0.5, TOP[1], TOP[2]], uB)} r={0.12} color={BLUE} o={q(0.9 * (1 - clean))} />
          <mesh position={lerpV(SA, TOP, uA)} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.45, 12, 8]} /></mesh>
          <mesh position={lerpV([SA[0] + 0.5, SA[1], SA[2]], [TOP[0] + 0.5, TOP[1], TOP[2]], uB)} material={glow(BLUE, 1)}><sphereGeometry args={[0.45, 12, 8]} /></mesh>
          {gapK > 0.02 && removeK < 0.98 && (
            <group position={[6 * removeK, 0, 0]}>
              <Beam a={lerpV(SA, TOP, uA)} b={lerpV([SA[0] + 0.5, SA[1], SA[2]], [TOP[0] + 0.5, TOP[1], TOP[2]], uB)} r={0.16 + 0.1 * delayK} color={TECH.lime} o={q(gapK * (1 - removeK))} />
            </group>
          )}
        </group>
      )}
      {clean > 0.02 && <Beam a={SA} b={TOP} r={0.1} color="#ffffff" o={q(0.9 * clean)} />}
      {/* boundary stakes and the string line */}
      {stakes > 0.02 && Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-9 + i * 3, 0.5 * Math.min(1, stakes * 7 - i), 3]} material={mat("clay", "#d8c39a")}><boxGeometry args={[0.12, 1, 0.12]} /></mesh>)}
      {string > 0.02 && <Beam a={[-9, 0.85, 3]} b={[-9 + 18 * string, 0.85, 3]} r={0.025} color="#ff6a3d" o={0.95} />}
      {/* the surveyor's pole receiver */}
      <Hit f={f} hit={hitFrames(b)}><group position={[0, 3 * (1 - pole), 0]}>
        <mesh position={[0, 1.1, 0]} material={mat("clay", "#e8c13a")}><cylinderGeometry args={[0.05, 0.05, 2.2, 10]} /></mesh>
        <mesh position={[0, 2.3, 0]} material={mat("white", "#e9ecf2")}><cylinderGeometry args={[0.45, 0.45, 0.16, 28]} /></mesh>
        <mesh position={[0, 2.4, 0]} material={glow(receive > 0.5 ? TECH.lime : TECH.cyan, q(0.3 + 0.7 * Math.max(listen, receive)))}><cylinderGeometry args={[0.3, 0.3, 0.04, 24]} /></mesh>
        <Block size={[0.5, 0.35, 0.18]} radius={0.04} material={mat("blackPlastic")} position={[0.1, 1.4, 0.12]} />
      </group></Hit>
      {has("pole") && on("pole") && <Ripples f={f} start={at("pole") + 14} n={2} reach={1.4} period={26} color={TECH.amber} position={[0, 0.03, 0]} />}
      {has("listen") && on("listen") && <Ripples f={f} start={at("listen")} n={2} reach={1.2} period={22} color={TECH.cyan} upright position={TOP} />}
      {receive > 0.02 && <Ripples f={f} start={at("receive")} n={2} reach={1.4} period={22} color={TECH.lime} upright position={TOP} />}
      {/* the pin at the pole's tip and its shrinking circle */}
      {pinB > 0.02 && has("tractor") && (
        <group position={[0, 0.05, 0]}>
          <mesh position={[0, 0.25 + 0.8 * (1 - pinB), 0]} material={glow(BLUE, 1)}><sphereGeometry args={[0.16, 12, 8]} /></mesh>
          <mesh rotation-x={-Math.PI / 2} material={glow(BLUE, 0.85)}><ringGeometry args={[0.2 + 1.6 * (1 - shrink), 0.27 + 1.6 * (1 - shrink), 40]} /></mesh>
        </group>
      )}
      {/* the base station on its tripod over the marker */}
      {base > 0.02 && (
        <group position={BASE} scale={q(Math.max(0.6, base))}>
          {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.5, 0.9, Math.sin(i * 2.1) * 0.5]} rotation={[Math.sin(i * 2.1) * 0.28, 0, -Math.cos(i * 2.1) * 0.28]} material={mat("brushed", "#9aa3b2")}><cylinderGeometry args={[0.04, 0.04, 1.9, 8]} /></mesh>)}
          <mesh position={[0, 2.05, 0]} material={mat("white", "#e9ecf2")}><cylinderGeometry args={[0.42, 0.42, 0.16, 28]} /></mesh>
          <mesh position={[0, 2.15, 0]} material={glow(TECH.amber, q(0.3 + 0.7 * bant))}><cylinderGeometry args={[0.28, 0.28, 0.04, 24]} /></mesh>
          <mesh position={[0.8, 2.6, 0]} material={mat("brushed", "#6b7280")}><cylinderGeometry args={[0.03, 0.03, 1.4, 6]} /></mesh>
          <mesh position={[0, 0.03, 0]} material={glow(TECH.amber, q(0.3 + 0.7 * markK))}><cylinderGeometry args={[0.18, 0.18, 0.06, 20]} /></mesh>
        </group>
      )}
      {has("mark") && on("mark") && <Ripples f={f} start={at("mark")} n={2} reach={0.8} period={24} color={TECH.amber} position={[BASE[0], 0.05, BASE[2]]} />}
      {pinB > 0.02 && !has("tractor") && <mesh position={[BASE[0], 0.4 + 1.2 * (1 - pinB), BASE[2]]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.14, 12, 8]} /></mesh>}
      {lockpin > 0.02 && <Ripples f={f} start={at("lockpin")} n={2} reach={0.9} period={22} color={TECH.lime} position={[BASE[0], 0.08, BASE[2]]} />}
      {/* lines from the satellites to both receivers, wobbling together; the base marks each error */}
      {lines > 0.02 && sats.map((s, i) => [BTOP, TOP].map((t, j) => <Beam key={`${i}${j}`} a={s} b={[t[0] + wob * (1 + i * 0.3), t[1], t[2]]} r={0.05} color={TECH.cyan} o={q(0.55 * lines * (1 - clean))} />))}
      {has("wobble") && !has("linesBoth") && sats.map((s, i) => <Beam key={`w${i}`} a={s} b={[TOP[0] + wob * (1 + i * 0.3), TOP[1], TOP[2]]} r={0.05} color={TECH.cyan} o={0.55} />)}
      {syncF >= 0 && syncF < 30 && [BTOP, TOP].map((t, i) => <mesh key={i} position={t} material={glow(TECH.amber, q(1 - syncF / 30))}><sphereGeometry args={[0.7, 12, 8]} /></mesh>)}
      {work > 0.02 && sats.map((s, i) => {
        const m = lerpV(BTOP, s, 0.12);
        return <group key={i} position={m} scale={q(work)}><Beam a={[0, 0, 0]} b={[0.9 * arrows + 0.3, 0.2, 0]} r={0.06} color={TECH.amber} o={0.95} /><mesh position={[0.9 * arrows + 0.4, 0.22, 0]} rotation-z={-Math.PI / 2} material={glow(TECH.amber, 0.95)}><coneGeometry args={[0.14, 0.3, 10]} /></mesh></group>;
      })}
      {broad >= 0 && <Ripples f={f} start={at("broadcast")} n={4} reach={9} period={34} color={TECH.amber} upright position={[BASE[0] + 0.8, 3.2, BASE[2]]} rotation-y={0.6} />}
      {broad >= 0 && <Dots pts={Array.from({ length: 6 }, (_, i) => lerpV([BASE[0] + 0.8, 3.2, BASE[2]], TOP, ((broad / 40 + i / 6) % 1)))} color={TECH.amber} size={0.22} o={0.9} />}
      {/* the tractor, the furrow, the crops */}
      <group position={[TRACTOR0[0], 0, tz]}>
        <Block size={[1.8, 1.2, 2.6]} radius={0.1} material={mat("clay", "#2f7a3a")} position={[0, 1.2, 0]} />
        <Block size={[1.4, 1.1, 1.2]} radius={0.08} material={mat("glass", "#bfe8ff")} position={[0, 2.3, -0.4]} />
        {[[-1, 0.9, -0.7], [1, 0.9, -0.7]].map((w, i) => <mesh key={i} position={w as V3} rotation-z={Math.PI / 2} material={mat("rubber")}><cylinderGeometry args={[0.9, 0.9, 0.5, 20]} /></mesh>)}
        {[[-0.95, 0.55, 1.0], [0.95, 0.55, 1.0]].map((w, i) => <mesh key={i} position={w as V3} rotation-z={Math.PI / 2} material={mat("rubber")}><cylinderGeometry args={[0.55, 0.55, 0.4, 18]} /></mesh>)}
        <mesh position={[0, 3.0, -0.4]} material={mat("white", "#e9ecf2")}><cylinderGeometry args={[0.3, 0.3, 0.1, 20]} /></mesh>
        <mesh position={[0, 1.7, 1.35]} material={glow("#fff2c0", q(0.4 + 0.6 * Math.min(1, tractorGo / 10)))}><boxGeometry args={[1.2, 0.2, 0.05]} /></mesh>
      </group>
      {furrow > 0.02 && <mesh rotation-x={-Math.PI / 2} position={[TRACTOR0[0], 0.04, (TRACTOR0[2] + tz) / 2 - 1.2]} material={mat("clay", "#2a1f14")}><planeGeometry args={[0.9, Math.max(0.1, tz - TRACTOR0[2])]} /></mesh>}
      {crops > 0.02 && Array.from({ length: 8 }, (_, j) => { const z = TRACTOR0[2] + j * 2.2; return z < tz - 2 ? <mesh key={j} position={[TRACTOR0[0], 0.25, z]} scale={q(crops)} material={mat("clay", "#6fb24a")}><coneGeometry args={[0.3, 0.6, 8]} /></mesh> : null; })}
      <group position={signP} scale={3.5}><SignBoard b={b} at={[0, 0, 0]} w={3.6} h={0.9} /></group>
      <Words b={b} pos={(n) => anchors[n]?.look ?? [0, 2, 0]} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.22]} signH={1.47} />
    </Shot>
  );
};
export default Survey;

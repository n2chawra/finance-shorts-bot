// Hangar: a NASA hangar at Edwards at night, the Blackbird parked on low jack stands under rows of work lights, the hangar
// doors behind on the night sky (NASA Armstrong fact sheet FS-030: 107.4 ft long, 55.6 ft wingspan, 18.5 ft to the top
// of the rudders; chines along the forebody, two J58 nacelles at mid-span with a moveable conical spike, an all-moving
// fin above each nacelle; airframe almost entirely titanium). Measuring lines on the floor, a route board on a stand.
// Actions: lights, doors, ghost, roll, year, shine, streaks, rise, settle, len, lenfig, lenoff, span, spanfig, halfghost,
// height, heightfig, ask, thin, flow, fat, shove, fatoff, drip, tanks, noseglow, chine, chineb, wing, wingglow,
// liftarrows, pods, podslide, cone, conefwd, coneback, conefwdb, air, fins, fintilt, finback, titan, panels, blackback,
// redhint, parcel, parcelb, stops, ra..rf.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BB, Blackbird, FigLabel3D, glow, mat, spikeTip, TECH, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { AirLines, AMBER, BirdOutline, CYAN, DimLine, Drops, HOT, JackStand, MET, QMark, RED, Rod, RouteBoard, SkinCoat, WorkLight } from "./bits";

/** the kit's fin outline (Blackbird.tsx Fin: root -3.3..-5.3, tip -4.6..-5.15 at 1.45) as a flat glowing shape */
const FIN: [number, number][] = [[-3.3, 0], [-4.6, 1.45], [-5.15, 1.45], [-5.3, 0]];
const FinShape: React.FC<{ m: ReturnType<typeof glow> }> = ({ m }) => {
  const arr = React.useMemo(() => {
    const pts: number[] = [];
    for (let i = 1; i < FIN.length - 1; i++) for (const j of [0, i, i + 1]) pts.push(FIN[j]![0], FIN[j]![1], 0);
    return new Float32Array(pts);
  }, []);
  const nrm = React.useMemo(() => { const n = new Float32Array(arr.length); for (let i = 2; i < n.length; i += 3) n[i] = 1; return n; }, [arr]);
  return <mesh material={m}><bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /><bufferAttribute attach="attributes-normal" args={[nrm, 3]} /></bufferGeometry></mesh>;
};
const HANGAR = { top: "#121a2c", bottom: "#05070c", glow: "rgba(255,220,170,0.10)" };
const Y = 1.4; // the plane's centreline height on its stands
const podAt = (x: number, y = 0): V3 => [BB.lipX - BB.podScale[0] * x, Y + y, BB.podZ];

const Hangar: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const route = ((p.beat.params as { route?: string[] }).route ?? []) as string[];
  // lights row by row; on by default when the beat doesn't switch them on
  const lightRow = (i: number) => (has("lights") ? Math.min(1, Math.max(0, (f - at("lights") - i * 8) / 10)) : 1);
  const doors = has("doors") ? k("doors", 40) : 0.8;
  const roll = 1.2 * k("roll", 30);
  const lift = 0.25 * k("rise", 16) * (1 - k("settle", 16)) + 0.12 * k("liftarrows", 16) * (1 - k("settle", 16));
  const ghost = Math.max(k("ghost", 20), k("thin", 20) * 0.7);
  const len = k("len", 30) * (1 - 0.7 * k("lenoff", 14));
  const spanL = k("span", 30);
  const half = k("halfghost", 30);
  const height = k("height", 24);
  const ask = k("ask", 14);
  const fat = k("fat", 18) * (1 - k("fatoff", 18));
  const flow = Math.max(k("flow", 14), fat);
  const shove = k("shove", 14) * (1 - k("fatoff", 18));
  const tanks = k("tanks", 18);
  const chine = Math.max(k("chine", 18), k("chineb", 18));
  const wing = Math.max(k("wing", 18), k("wingglow", 18));
  const pods = k("pods", 14);
  const cut = has("podslide") ? k("podslide", 20) : 0;
  let spike = 0.6;
  if (has("conefwd")) spike = 0.6 - 0.6 * k("conefwd", 18);
  if (has("coneback")) spike += 1 * k("coneback", 18);
  if (has("conefwdb")) spike -= 1 * k("conefwdb", 18);
  spike = Math.max(0, Math.min(1, spike));
  const coneLit = Math.max(k("cone", 12), has("conefwd") ? 0.6 : 0);
  const fins = k("fins", 14);
  const finA = 0.25 * k("fintilt", 14) * (1 - k("finback", 14));
  const titan = k("titan", 30) * (1 - k("blackback", 20));
  const panels = k("panels", 16) * (1 - k("blackback", 20));
  const redHint = k("redhint", 14) * (1 - Math.min(1, Math.max(0, (since("redhint") - 30) / 20)));
  const stops = k("stops", 30);
  const streak = Math.max(k("streaks", 10) * (1 - Math.min(1, Math.max(0, (since("streaks") - 40) / 20))), 0);
  const shine = has("shine") && on("shine") ? Math.min(1, since("shine") / 40) : -1;
  const parcelT = on("parcel") ? Math.min(1, (f - at("parcel")) / 50) * 0.3 + (on("parcelb") ? Math.min(1, (f - at("parcelb")) / 60) * 0.7 : 0) : -1;
  const drip = since("drip");
  const routeK = ["ra", "rb", "rc", "rd", "re", "rf"].map((n) => (has(n) ? k(n, 10) : 0));
  const heat = has("re") ? k("re", 10) * (1 - Math.min(1, Math.max(0, (since("re") - 20) / 20))) : 0;
  const anchors: Record<string, Anchor> = {
    plane: { look: [-0.3, Y, 0.4], dir: [0.5, 0.5, 1], d: 12 },
    nose: { look: [4.4, Y + 0.2, 0.3], dir: [0.55, 0.3, 1], d: 7 },
    front: { look: [5.5, Y + 0.2, 0], dir: [1, 0.35, 0.65], d: 10 },
    tail: { look: [-4.6, Y + 0.9, 1.2], dir: [0.25, 0.3, 1], d: 9 },
    span: { look: [-1.2, Y - 0.6, 0], dir: [0.2, 1.4, 0.75], d: 10.5 },
    chine: { look: [3.0, Y + 0.1, 0.5], dir: [0.3, 0.65, 1], d: 7 },
    pods: { look: podAt(2.5, 0.2), dir: [0.45, 0.5, 1], d: 8.5 },
    spike: { look: podAt(-0.3), dir: [0.85, 0.35, 1], d: 4.2 },
    panel: { look: [1.6, Y + 0.3, 0.3], dir: [0.15, 0.7, 1], d: 4.5 },
    route: { look: [-10.2, 3.4, 1.5], dir: [0.3, 0.08, 1], d: 8.5 },
  };
  const pos = (n: string): V3 =>
    n === "year" ? [5.6, 1.2, 1.4] : n === "len" ? [-6.4, 0.5, 3.8] : n === "span" ? [-4.4, 0.5, 3.6] : n === "height" ? [-4.8, Y + 2.2, 2.9]
      : n === "plate" ? [5.6, 1.2, 1.4] : anchors[n]?.look ?? [0, Y, 0];
  const signP: V3 = [7.5, 3.6, -2.2];
  const boardP: V3 = [-11, 3.4, 1.5];
  const parcelX = BB.nose + 1 - (BB.nose - BB.tail + 2) * Math.max(0, parcelT);
  const stopPts: V3[] = [podAt(-0.6, 0.6), podAt(3.2, 0.7), podAt(1.8, 0.8), [3.8, Y + 0.8, 0], [-1.5, Y + 0.8, 0]];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="hangar" backdrop={HANGAR} floor="reflect" bloom={1.0} fov={38} light={0.85}
      dust={{ c: [0, 4, 0], r0: 9, r1: 24, size: 0.06, color: "#ffe2b8" }}>
      <directionalLight position={[-6, 12, 10]} intensity={1.0} color="#fff0dc" />
      <pointLight position={[2, 6, 6]} intensity={20 * (0.3 + 0.7 * lightRow(1))} distance={20} color="#ffe6c4" />
      <pointLight position={[-6, 6, 4]} intensity={14 * (0.3 + 0.7 * lightRow(2))} distance={18} color="#ffe6c4" />
      {/* the hangar: back wall with two sliding doors on the night, side walls, a painted floor line */}
      <mesh position={[0, 6, -9.5]} material={mat("clay", "#232a36")}><boxGeometry args={[40, 12, 0.3]} /></mesh>
      <mesh position={[0, 4.5, -9.6]} material={glow("#14244a", 0.9)}><planeGeometry args={[18, 9]} /></mesh>
      {Array.from({ length: 18 }, (_, i) => <mesh key={`st${i}`} position={[-8 + ((i * 7.3) % 16), 3 + ((i * 3.1) % 5.5), -9.55]} material={glow("#dfe8ff", 0.8)}><sphereGeometry args={[0.04, 6, 4]} /></mesh>)}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (4.5 + 8 * doors), 4.5, -9.2]} material={mat("brushed", "#39424f", MET)}><boxGeometry args={[9, 9, 0.25]} /></mesh>
      ))}
      <mesh position={[0, 0.006, 3.0]} rotation-x={-Math.PI / 2} material={glow("#c9a227", 0.5)}><planeGeometry args={[30, 0.12]} /></mesh>
      {/* work lights in three rows */}
      {[0, 1, 2].map((r) => [-8, -3, 2, 7].map((x, j) => <WorkLight key={`${r}-${j}`} k={lightRow(r)} position={[x + r, 7.4, -3 + r * 3]} />))}
      {/* the plane on its stands */}
      <group position={[roll, lift, 0]}>
        {[[4.6, 0], [-3.4, 1.75], [-3.4, -1.75]].map(([x, z], i) => <JackStand key={i} h={Y - 0.32} position={[x!, 0, z!]} />)}
        <Hit f={f} hit={hitFrames(b)} amp={0.006}>
          <group position={[0, Y, 0]}>
            <Blackbird f={0} spike={spike} burn={0} cut={cut} podLit={pods * 0.5} air={has("air") ? k("air", 12) : 0} airProps={{ slow: 0.3 }}
              pod={{ spikeLit: coneLit, burn: 0, tubes: 0, coreLit: cut * 0.3 }} />
            <SkinCoat color="#c9cfd8" o={0.85 * titan} glowing={false} />
            <SkinCoat color={AMBER} o={0.35 * tanks} from={3.1} to={-5.2} />
            <SkinCoat color={RED} o={0.45 * heat} />
            <BirdOutline k={ghost} parts={["body", "chine", "wing", "pods"]} />
            <BirdOutline k={chine} parts={["chine"]} color={AMBER} />
            <BirdOutline k={wing} parts={["wing"]} color={CYAN} />
            {/* glowing fins that swing as one piece */}
            {fins > 0.02 && [1, -1].map((s) => (
              <group key={s} position={[0, 0.3, s * BB.podZ]} rotation-x={-s * 0.26}>
                <group position={[-4.3, 0, 0]} rotation-y={finA}><group position={[4.3, 0, 0.03 * s]}><FinShape m={glow(CYAN, q(0.6 * fins))} /></group></group>
              </group>
            ))}
            {/* panel lines and one hot panel */}
            {panels > 0.02 && Array.from({ length: 9 }, (_, i) => <mesh key={`pl${i}`} position={[5 - i * 1.2, 0.05, 0]} rotation-z={Math.PI / 2} material={glow("#e6ecf5", q(0.6 * panels))}><torusGeometry args={[BB.r * 1.08, 0.012, 6, 32]} /></mesh>)}
            {redHint > 0.02 && <mesh position={[2.2, 0.32, 0.18]} rotation-x={-0.5} material={glow(RED, q(0.8 * redHint))}><boxGeometry args={[1.0, 0.03, 0.4]} /></mesh>}
            {/* the nose tip glint and the speed streaks */}
            {k("noseglow", 10) > 0.02 && <mesh position={[BB.nose, 0.05, 0]} material={glow("#ffffff", q(k("noseglow", 10)))}><sphereGeometry args={[0.12, 12, 8]} /></mesh>}
            {streak > 0.02 && Array.from({ length: 8 }, (_, i) => {
              const u = ((since("streaks") * 0.05 + i / 8) % 1);
              return <mesh key={`sk${i}`} position={[BB.nose + 2 - u * 7, (i % 4 - 1.5) * 0.35, (i % 3 - 1) * 0.6]} material={glow("#e8f4ff", q(0.7 * streak * (1 - u)))}><boxGeometry args={[1.2, 0.02, 0.02]} /></mesh>;
            })}
            {/* lift arrows under the chines */}
            {k("liftarrows", 14) > 0.02 && [3.8, 2.6, 1.4].map((x, i) => [0.5, -0.5].map((z) => (
              <group key={`la${i}${z}`} position={[x, -0.5 + 0.4 * k("liftarrows", 14), z]}>
                <Rod a={[0, 0, 0]} b={[0, 0.5, 0]} k={k("liftarrows", 14)} r={0.025} color={TECH.lime} />
                <mesh position={[0, 0.58, 0]} material={glow(TECH.lime, 0.9)}><coneGeometry args={[0.07, 0.16, 10]} /></mesh>
              </group>
            )))}
            {/* a ghost of a fat round body and the air shoved round it */}
            {fat > 0.02 && <mesh position={[0, 0.05, 0]} rotation-z={Math.PI / 2} material={glow(RED, q(0.18 * fat))}><capsuleGeometry args={[1.5, 9, 8, 24]} /></mesh>}
            <group rotation-y={Math.PI}><AirLines f={f} k={flow} x0={-14} x1={9} at={-5.2} bulge={1.6 * shove} red={shove} z={0} spread={2.2} /></group>
            {drip >= 0 && <Drops at={[0, -1.4, 1.5]} t={drip} n={6} h={1.2} />}
            {/* the stops along the plane and the breath of air travelling nose to tail */}
            {stops > 0.02 && stopPts.map((pt, i) => (
              <mesh key={`sp${i}`} position={[pt[0], pt[1] - Y, pt[2]]} rotation-x={-Math.PI / 2} material={glow(i === 4 ? AMBER : CYAN, q(Math.min(1, stops * 5 - i)))}><torusGeometry args={[0.35, 0.04, 8, 32]} /></mesh>
            ))}
            {parcelT >= 0 && parcelT < 1 && <mesh position={[parcelX, 0.5, 0.2]} material={glow("#eaffff", 1)}><sphereGeometry args={[0.25, 16, 12]} /></mesh>}
            {/* the half-way ghost of the span line swinging along the body */}
            {half > 0.02 && <group position={[BB.nose, -Y + 0.06, 3.8]} rotation-y={-Math.PI / 2 * q(half)}><Rod a={[0, 0, 0]} b={[0, 0, -6.95]} k={1} r={0.03} color={AMBER} o={0.6} /></group>}
          </group>
        </Hit>
        {/* the spike's tip ring at its spot */}
        {coneLit > 0.02 && <mesh position={[BB.lipX - BB.podScale[0] * spikeTip(spike), Y, BB.podZ]} rotation-y={Math.PI / 2} material={glow(CYAN, q(0.6 * coneLit))}><torusGeometry args={[0.18, 0.02, 6, 24]} /></mesh>}
        {/* the year plaque on the nose stand */}
        <mesh position={[5.6, 0.9, 1.3]} material={mat("brushed", "#1d222b", MET)}><boxGeometry args={[1.8, 0.8, 0.06]} /></mesh>
        {k("year", 12) > 0.02 && <mesh position={[5.6, 0.48, 1.34]} material={glow(AMBER, q(k("year", 12)))}><boxGeometry args={[1.7, 0.03, 0.02]} /></mesh>}
      </group>
      {/* measuring lines: length along the floor, span across, height up to the fin top */}
      <DimLine a={[BB.nose, 0.06, 3.8]} b={[BB.tail - 0.4, 0.06, 3.8]} k={len} />
      <DimLine a={[-4.4, 0.06, -3.5]} b={[-4.4, 0.06, 3.5]} k={spanL} color={CYAN} />
      <DimLine a={[-4.8, 0.02, 2.9]} b={[-4.8, Y + 1.75, 2.9]} k={height} color={TECH.lime} post={0.2} />
      {/* the shine along the skin */}
      {shine >= 0 && shine < 1 && <mesh position={[BB.nose - shine * 13, Y + 0.4, 0.3]} material={glow("#ffffff", q(0.8 * (1 - shine)))}><boxGeometry args={[0.15, 0.05, 0.6]} /></mesh>}
      {/* the route board on its stand */}
      {route.length > 0 && (
        <group position={boardP}>
          <mesh position={[0, -1.9, -0.1]} material={mat("brushed", "#2b313b", MET)}><boxGeometry args={[0.15, 3.0, 0.15]} /></mesh>
          <RouteBoard shown={routeK} w={6.4} h={4.6} />
          {route.map((t, i) => (routeK[i] ?? 0) > 0.02 ? (
            <FigLabel3D key={i} fig={t} at={[-1.6 + 1.9, 4.6 / 2 - 0.55 - i * ((4.6 - 0.6) / route.length), 0.02]} start={has(["ra", "rb", "rc", "rd", "re", "rf"][i]!) ? at(["ra", "rb", "rc", "rd", "re", "rf"][i]!) : 0} count={0} face="front" height={0.42} color={i === route.length - 1 ? AMBER : TECH.white} />
          ) : null)}
        </group>
      )}
      <QMark k={ask} position={[4.2, Y + 1.6, 0.6]} s={0.9} />
      <mesh position={[0, -2, 0]} material={glow(HOT, 0.01)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Hangar;

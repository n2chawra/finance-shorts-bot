/**
 * S-20270101-abs-4: an optics cleanroom with a large EUV mirror in its handling cradle and a person in a full
 * cleanroom suit beside it, and Germany's real outline as a polished mirror. Units in the 3D scene are metres
 * (mirror 1.2 m across, person 1.76 m).
 */
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { geoMercator, geoPath } from "d3-geo";
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-10m.json";

export type V3 = [number, number, number];
/** a level camera at height `eye`, `dist` in front of z = 0; `f` px focal length, `horizon` the eye line's screen y */
export const CAM = { eye: 1.5, dist: 4.2, f: 1370, horizon: 600 };
export const project = ([x, y, z]: V3): [number, number] => {
  const d = CAM.dist - z;
  return [540 + (CAM.f * x) / d, CAM.horizon + (CAM.f * (CAM.eye - y)) / d];
};
const MIRROR_C: V3 = [-0.4, 1.12, 0], MIRROR_YAW = 0.78;
/** a point on the mirror, given in its own frame (x across, y up, z out of the face) */
export const onMirror = (x: number, y: number, z: number): V3 => [MIRROR_C[0] + x * Math.cos(MIRROR_YAW) + z * Math.sin(MIRROR_YAW), MIRROR_C[1] + y, MIRROR_C[2] - x * Math.sin(MIRROR_YAW) + z * Math.cos(MIRROR_YAW)];
export const MIRROR = { c: MIRROR_C, r: 0.6, yaw: MIRROR_YAW };

const Cam: React.FC = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const n = 0.1, k = n / CAM.f;
    camera.position.set(0, CAM.eye, CAM.dist);
    camera.rotation.set(0, 0, 0);
    camera.updateMatrixWorld();
    camera.projectionMatrix.makePerspective(-540 * k, 540 * k, CAM.horizon * k, -(1920 - CAM.horizon) * k, n, 100);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  });
  return null;
};

const std = (color: string, roughness = 0.6, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const M = {
  face: std("#dbe6f6", 0.08, 1, { envMapIntensity: 1.35 }),
  glass: new THREE.MeshPhysicalMaterial({ color: "#d9cfae", roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35 }),
  steel: std("#aeb6bf", 0.3, 0.9),
  dark: std("#3a424d", 0.45, 0.6),
  granite: std("#2b3038", 0.35, 0.2),
  suit: std("#eef3f8", 0.78),
  seam: std("#cfd8e2", 0.8),
  glove: std("#2f7fd6", 0.4),
  skin: std("#b9805c", 0.65),
  mask: std("#bfe0f2", 0.8),
  eye: std("#1b1410", 0.3),
  wall: std("#c9d5df", 0.7),
  joint: std("#8d9aa8", 0.6),
  floor: std("#8e9ba9", 0.22, 0.35),
  lamp: new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }),
  yellow: std("#f0b90b", 0.5),
};

const Rod: React.FC<{ a: V3; b: V3; r: number; r2?: number; m: THREE.Material }> = ({ a, b, r, r2, m }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <group>
      <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} material={m} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, len, 28]} /></mesh>
      <mesh position={A} material={m} castShadow><sphereGeometry args={[r, 24, 16]} /></mesh>
      <mesh position={B} material={m} castShadow><sphereGeometry args={[r2 ?? r, 24, 16]} /></mesh>
    </group>
  );
};

/** the thick glass-ceramic blank, its front ground into a shallow bowl and coated */
const Mirror: React.FC = () => {
  const R = MIRROR.r, T = 0.34, SAG = 0.18;
  const { face, body } = useMemo(() => {
    const v = (r: number, y: number) => new THREE.Vector2(r, y);
    const front = Array.from({ length: 41 }, (_, i) => { const r = (i / 40) * (R - 0.035); return v(r, T / 2 - SAG * (1 - (r / (R - 0.035)) ** 2)); });
    const side = [v(R - 0.035, T / 2), v(R - 0.012, T / 2), v(R, T / 2 - 0.014), v(R, -T / 2 + 0.02), v(R - 0.02, -T / 2), v(0.001, -T / 2)];
    const lathe = (p: THREE.Vector2[]) => { const g = new THREE.LatheGeometry(p, 160); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g; };
    const face = lathe(front.reverse()), p = face.getAttribute("position"), col = new Float32Array(p.count * 3);
    // the bowl's own shading: its near-left wall falls into shade, the far-right wall catches the light
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / R, y = p.getY(i) / R, rr = Math.min(1, x * x + y * y), d = (-x * 0.8 + y * 0.6) / (Math.hypot(x, y) || 1);
      const k = 0.92 - rr * (d > 0 ? 0.7 * d : 0.3 * d);
      col.set([k, k, Math.min(1.25, k * 1.03)], i * 3);
    }
    face.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return { face, body: lathe(side.reverse()) };
  }, []);
  const mats = useMemo(() => { const f = M.face.clone(), b = M.glass.clone(); f.side = b.side = THREE.DoubleSide; f.vertexColors = true; return { f, b }; }, []);
  return (
    <group position={MIRROR.c} rotation={[-0.06, MIRROR.yaw, 0]}>
      <mesh geometry={face} material={mats.f} />
      <mesh geometry={body} material={mats.b} castShadow />
      {/* the sharp inner edge of the ground face */}
      <mesh position={[0, 0, T / 2 + 0.002]}><torusGeometry args={[R - 0.036, 0.007, 10, 160]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
      {/* steel band and its bolts */}
      <mesh position={[0, 0, -0.1]} material={M.steel} castShadow><torusGeometry args={[R + 0.008, 0.026, 16, 160]} /></mesh>
      {[0.55, 1.5, 2.6, -2.6, -1.5, -0.55].map((a) => <mesh key={a} position={[Math.cos(a) * (R + 0.02), Math.sin(a) * (R + 0.02), -0.1]} material={M.dark}><sphereGeometry args={[0.022, 16, 12]} /></mesh>)}
      {/* trunnions */}
      {[-1, 1].map((s) => <Rod key={s} a={[s * (R - 0.01), 0, -0.1]} b={[s * (R + 0.11), 0, -0.1]} r={0.05} m={M.steel} />)}
    </group>
  );
};

/** the handling cradle: two uprights holding the trunnions, on a base with feet */
const Cradle: React.FC = () => {
  const [x, y, z] = MIRROR.c, c = Math.cos(MIRROR.yaw), s = Math.sin(MIRROR.yaw), R = MIRROR.r + 0.09;
  return (
    <group position={[x - 0.1 * s, 0, z - 0.1 * c]} rotation-y={MIRROR.yaw}>
      {[-1, 1].map((k) => <React.Fragment key={k}>
        <RoundedBox args={[0.09, y - 0.22, 0.14]} radius={0.02} position={[k * R, 0.22 + (y - 0.22) / 2, 0]} material={M.dark} castShadow />
        <mesh position={[k * R, y, 0]} rotation-z={Math.PI / 2} material={M.steel} castShadow><cylinderGeometry args={[0.09, 0.09, 0.12, 32]} /></mesh>
        <mesh position={[k * (R + 0.065), y, 0]} rotation-z={Math.PI / 2} material={M.yellow}><cylinderGeometry args={[0.04, 0.04, 0.03, 24]} /></mesh>
        <RoundedBox args={[0.16, 0.1, 0.62]} radius={0.02} position={[k * R, 0.17, 0]} material={M.dark} castShadow />
        {[-0.26, 0.26].map((q) => <mesh key={q} position={[k * R, 0.065, q]} material={M.steel} castShadow><cylinderGeometry args={[0.035, 0.07, 0.13, 20]} /></mesh>)}
      </React.Fragment>)}
      <RoundedBox args={[2 * R, 0.1, 0.14]} radius={0.02} position={[0, 0.2, 0]} material={M.dark} castShadow />
    </group>
  );
};

/** head to boot in a cleanroom suit, turned to the mirror, one gloved hand raised near its rim */
const Person: React.FC<{ at: V3; yaw: number }> = ({ at, yaw }) => (
  <group position={at} rotation-y={yaw}>
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <Rod a={[s * 0.092, 0.93, 0]} b={[s * 0.13, 0.52, 0.015]} r={0.09} r2={0.072} m={M.suit} />
      <Rod a={[s * 0.13, 0.52, 0.015]} b={[s * 0.14, 0.2, 0]} r={0.072} r2={0.06} m={M.suit} />
      <Rod a={[s * 0.14, 0.3, 0]} b={[s * 0.14, 0.11, 0]} r={0.07} m={M.seam} />
      <RoundedBox args={[0.14, 0.11, 0.29]} radius={0.05} position={[s * 0.14, 0.06, 0.05]} material={M.seam} castShadow />
    </React.Fragment>)}
    <mesh scale={[1, 1, 0.68]} material={M.suit} castShadow>
      <latheGeometry args={[[[0.001, 0.79], [0.075, 0.8], [0.155, 0.86], [0.18, 0.95], [0.19, 1.02], [0.185, 1.1], [0.215, 1.25], [0.235, 1.37], [0.215, 1.45], [0.13, 1.51], [0.001, 1.52]].map(([x, y]) => new THREE.Vector2(x, y)), 40]} />
    </mesh>
    <Rod a={[0, 1.42, 0.145]} b={[0, 0.98, 0.14]} r={0.006} m={M.seam} />
    <mesh position={[0, 1.05, 0]} scale={[1, 1, 0.69]} material={M.seam}><cylinderGeometry args={[0.19, 0.19, 0.035, 32]} /></mesh>
    {/* right arm (nearer the mirror) reaching, left arm down */}
    <Rod a={[-0.22, 1.41, 0]} b={[-0.34, 1.16, 0.13]} r={0.08} r2={0.062} m={M.suit} />
    <Rod a={[-0.34, 1.16, 0.13]} b={[-0.3, 1.22, 0.4]} r={0.062} r2={0.047} m={M.suit} />
    <Rod a={[-0.297, 1.224, 0.42]} b={[-0.285, 1.25, 0.49]} r={0.047} r2={0.04} m={M.glove} />
    {[-0.028, 0, 0.028].map((d) => <Rod key={d} a={[-0.285 + d, 1.26, 0.49]} b={[-0.28 + d, 1.3, 0.54]} r={0.014} m={M.glove} />)}
    <Rod a={[0.22, 1.41, 0]} b={[0.29, 1.14, 0]} r={0.08} r2={0.062} m={M.suit} />
    <Rod a={[0.29, 1.14, 0]} b={[0.29, 0.9, 0.08]} r={0.062} r2={0.047} m={M.suit} />
    <Rod a={[0.29, 0.875, 0.09]} b={[0.29, 0.8, 0.11]} r={0.045} r2={0.033} m={M.glove} />
    {/* hood, face opening, mask */}
    <group position={[0, 1.62, 0.01]}>
      <mesh scale={[0.95, 1.08, 1]} material={M.suit} castShadow><sphereGeometry args={[0.135, 40, 32]} /></mesh>
      <mesh position={[0, -0.1, -0.005]} material={M.suit} castShadow><cylinderGeometry args={[0.095, 0.17, 0.11, 32]} /></mesh>
      <mesh position={[0, 0.005, 0.098]} scale={[1, 1.02, 0.55]} material={M.seam}><sphereGeometry args={[0.09, 32, 24]} /></mesh>
      <mesh position={[0, 0.01, 0.112]} scale={[1, 0.95, 0.55]} material={M.skin}><sphereGeometry args={[0.078, 32, 24]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.028, 0.03, 0.157]} material={M.eye}><sphereGeometry args={[0.009, 12, 8]} /></mesh>)}
      <mesh position={[0, -0.028, 0.125]} scale={[1.05, 0.62, 0.55]} material={M.mask}><sphereGeometry args={[0.078, 32, 24]} /></mesh>
    </group>
  </group>
);

/** white panel walls, ceiling lamps, a glossy raised floor of tiles, a steel cabinet and a yellow floor line */
const Room: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, -1]} material={M.floor} receiveShadow><planeGeometry args={[20, 14]} /></mesh>
    {Array.from({ length: 21 }, (_, i) => (i - 10) * 0.6).map((x) => <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.002, -1]} material={M.joint}><planeGeometry args={[0.012, 14]} /></mesh>)}
    {Array.from({ length: 16 }, (_, i) => (i - 11) * 0.6).map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.002, z]} material={M.joint}><planeGeometry args={[20, 0.012]} /></mesh>)}
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, -0.85]} material={M.yellow}><planeGeometry args={[12, 0.07]} /></mesh>
    <mesh position={[0, 3, -3.2]} material={M.wall} receiveShadow><planeGeometry args={[14, 7]} /></mesh>
    {Array.from({ length: 13 }, (_, i) => (i - 6) * 0.9 + 0.2).map((x) => <mesh key={x} position={[x, 3, -3.19]} material={M.joint}><planeGeometry args={[0.018, 7]} /></mesh>)}
    {[0.12, 2.35].map((y) => <mesh key={y} position={[0, y, -3.185]} material={M.joint}><planeGeometry args={[14, 0.03]} /></mesh>)}
    {[-1.9, 0, 1.9].map((x) => <RoundedBox key={x} args={[1.3, 0.11, 0.04]} radius={0.015} position={[x, 3.6, -3.1]} material={M.lamp} />)}
    {/* window into the next bay */}
    <mesh position={[1.35, 1.6, -3.18]} material={M.dark}><planeGeometry args={[1.5, 0.95]} /></mesh>
    <mesh position={[1.35, 1.6, -3.17]} material={std("#5d7894", 0.15, 0.5)}><planeGeometry args={[1.4, 0.85]} /></mesh>
    <RoundedBox args={[0.62, 0.95, 0.45]} radius={0.02} position={[-1.65, 0.48, -2.7]} material={M.steel} castShadow />
    {[0.25, 0.5, 0.75].map((y) => <mesh key={y} position={[-1.65, y, -2.47]} material={M.dark}><boxGeometry args={[0.28, 0.025, 0.02]} /></mesh>)}
  </group>
);

export const Cleanroom: React.FC = () => (
  <ThreeCanvas width={1080} height={1920} dpr={1} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.1, far: 100 }}
    onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95; }}>
    <Cam />
    <color attach="background" args={["#b7c6d4"]} />
    <hemisphereLight args={["#eef6ff", "#48535f", 0.75]} />
    <directionalLight position={[2.5, 4.5, 3]} intensity={1.6} color="#fff6ea" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-bias={-0.0004} shadow-normalBias={0.02}
      shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
    <directionalLight position={[-4, 2.5, 1]} intensity={0.7} color="#9fd0ff" />
    {/* what the mirror sees: a dim blue room with bright ceiling strips and a warm side panel */}
    <Environment resolution={1024} frames={1}>
      <color attach="background" args={["#5c7696"]} />
      {[0.55, 1.5, 2.6].map((y, i) => <Lightformer key={y} form="rect" intensity={[0.55, 1.5, 0.65][i]} color={["#4a6488", "#ffffff", "#435d80"][i]} position={[0, y, 7]} scale={[12, [0.9, 0.22, 0.8][i] ?? 1, 1]} target={[0, y, 0]} />)}
      <Lightformer form="ring" intensity={2.2} color="#e6f2ff" position={[-1.6, 2.1, 5]} scale={1.1} target={[-0.4, 1.1, 0]} />
      {[-4, 0, 4].map((x) => <Lightformer key={x} form="rect" intensity={3.2} position={[x, 4.2, 3]} scale={[1.4, 7, 1]} rotation-x={Math.PI / 2} />)}
      <Lightformer form="rect" intensity={2.6} position={[-4.5, 1.6, 3]} scale={[1.2, 5, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={1.4} color="#ffe0b0" position={[5, 0.8, 2.5]} scale={[2.5, 1.6, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={1.1} color="#dbeaff" position={[0.5, 2.6, 6]} scale={[7, 0.5, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={0.6} color="#8fa6bd" position={[0, -2, 4]} scale={[10, 2, 1]} target={[0, 0, 0]} />
    </Environment>
    <Room />
    <Cradle />
    <Mirror />
    <Person at={[0.88, 0, 0.12]} yaw={-0.6} />
  </ThreeCanvas>
);

// ---- Germany -------------------------------------------------------------------------------------------------------

const germany = () => {
  const t = atlas as unknown as Parameters<typeof feature>[0] & { objects: { countries: never } };
  const all = feature(t, t.objects.countries) as unknown as GeoJSON.FeatureCollection;
  const g = all.features.find((f) => String(f.id) === "276")!.geometry as GeoJSON.MultiPolygon;
  const size = (p: GeoJSON.Position[][]) => { const ring = p[0] ?? []; const x = ring.map((c) => c[0] ?? 0), y = ring.map((c) => c[1] ?? 0); return (Math.max(...x) - Math.min(...x)) * (Math.max(...y) - Math.min(...y)); };
  return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: g.coordinates.filter((p) => size(p) > 0.15) } } as GeoJSON.Feature<GeoJSON.MultiPolygon>;
};

/** Germany's outline as a slab of the same coated glass, seen a little from the front (`squash`) */
export const GermanyMirror: React.FC<{ box: [number, number, number, number]; squash: number; mark: [number, number] }> = ({ box: [x0, y0, x1, y1], squash, mark }) => {
  const shape = germany();
  const projection = geoMercator().fitExtent([[x0, y0 / squash], [x1, y1 / squash]], shape);
  const d = geoPath(projection)(shape)!;
  const [mx, my] = projection(mark)!;
  const at = (dy: number) => `translate(0 ${dy}) scale(1 ${squash})`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <clipPath id="de" clipPathUnits="userSpaceOnUse"><path d={d} /></clipPath>
        <linearGradient id="coat" gradientUnits="userSpaceOnUse" x1={x0} y1={y0 / squash} x2={x1} y2={y1 / squash}>
          <stop offset="0" stopColor="#f4f9ff" /><stop offset=".22" stopColor="#9fb6d4" /><stop offset=".4" stopColor="#dce9fa" />
          <stop offset=".52" stopColor="#56739a" /><stop offset=".72" stopColor="#8fabd0" /><stop offset=".84" stopColor="#e9dcc4" /><stop offset="1" stopColor="#6c88ad" />
        </linearGradient>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <g transform={at(48)}><path d={d} fill="#000" opacity=".55" filter="url(#soft)" /></g>
      {Array.from({ length: 13 }, (_, i) => 26 - i * 2).map((dy) => <g key={dy} transform={at(dy)}><path d={d} fill={dy > 22 ? "#6e6648" : "#b9ad84"} /></g>)}
      <g transform={at(0)}>
        <path d={d} fill="url(#coat)" />
        <g clipPath="url(#de)">
          {([[-30, 74, 0.75], [62, 20, 0.5], [320, 46, 0.45]] as const).map(([off, w, o]) => (
            <path key={off} d={`M${x0 + off + 190} ${y0 / squash - 40} h${w} L${x0 + off - 120 + w} ${y1 / squash + 40} h${-w} Z`} fill="#fff" opacity={o} filter="url(#soft)" />
          ))}
        </g>
        <path d={d} fill="none" stroke="#ffffff" strokeWidth={3.5} strokeLinejoin="round" />
      </g>
      {/* where the one tall bump is pointed at: flat to the eye */}
      <g transform={`translate(${mx} ${my * squash})`}>
        <ellipse rx={20} ry={20 * squash} fill="none" stroke="#0b0f17" strokeWidth={10} opacity={0.6} />
        <ellipse rx={20} ry={20 * squash} fill="none" stroke="#57d4ff" strokeWidth={5} />
        <circle r={4} fill="#0b0f17" />
      </g>
    </svg>
  );
};
export const germanyPoint = (box: [number, number, number, number], squash: number, p: [number, number]): [number, number] => {
  const [x0, y0, x1, y1] = box;
  const q = geoMercator().fitExtent([[x0, y0 / squash], [x1, y1 / squash]], germany())(p)!;
  return [q[0], q[1] * squash];
};

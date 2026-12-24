/**
 * S-20261225-abs-4 (Story, fact): inside the source vessel of an EUV scanner (ASML's laser-produced plasma source).
 * The droplet generator on the left sends a straight stream of tin droplets across the chamber; the drive laser
 * comes up through the hole in the middle of the bowl-shaped collector mirror and strikes a droplet at the mirror's
 * focus into a violet-white plasma; the mirror sends the glow up the cone toward the scanner. The vessel is drawn
 * with its front half taken off: ribbed steel walls, view ports, the tin vanes of the cone, the tin catcher opposite
 * the generator. Units are metres (collector about 0.6 m across); droplets are drawn far larger than their 25 microns.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Stage3D, brushedAluminium, chrome, copper, finish, glowTexture, paintedMetal, steel, type V3 } from "../../three/index";
import { BRANDS, Callout, Foot, Headline, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { canvasTex, Rod, StillCam, toScreen, type Pose } from "./art-20261219-abs";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.story;

const RM = 0.3; // collector radius
const DEPTH = 0.115; // bowl depth
const HOLE = 0.042; // the laser's hole
const FY = 0.27; // the focus: where the droplet is hit
const RV = 0.52; // vessel radius
const NOZ = -0.2; // nozzle tip (x)
const bowl = (r: number) => DEPTH * (r / RM) ** 2;

const POSE: Pose = { pos: [0.06, 1.62, 1.12], look: [0, 0.17, 0], fov: 36 };
const at = (p: V3) => toScreen(p, POSE, W, H);

const wall = () => steel("#8a9099");
const dark = () => paintedMetal("#2b3038");
const EUV = "#b98cff";

const add = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });

/** n copies of a part around the vessel's axis */
const Around: React.FC<{ n: number; from?: number; to?: number; children: (i: number) => React.ReactNode }> = ({ n, from = 0, to = Math.PI * 2, children }) => (
  <>{Array.from({ length: n }, (_, i) => <group key={i} rotation={[0, from + ((to - from) * i) / (to === Math.PI * 2 && from === 0 ? n : n - 1), 0]}>{children(i)}</group>)}</>
);

/** The collector: a thick polished bowl with the hole in the middle, the faint rings of its grating, its cooled mount. */
const Collector: React.FC = () => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const N = 96;
    for (let i = 0; i <= N; i++) { const r = HOLE + ((RM - HOLE) * i) / N; pts.push(new THREE.Vector2(r, bowl(r))); }
    pts.push(new THREE.Vector2(RM + 0.012, DEPTH + 0.004), new THREE.Vector2(RM + 0.012, DEPTH - 0.05), new THREE.Vector2(RM * 0.8, -0.03), new THREE.Vector2(HOLE, -0.06), new THREE.Vector2(HOLE, bowl(HOLE)));
    return new THREE.LatheGeometry(pts, 256);
  }, []);
  // polished silver multilayer: a smooth, slightly soft reflection of the studio, and a faint violet cast from the plasma
  const mirror = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#8d93a8", metalness: 1, roughness: 0.26, envMapIntensity: 0.7, emissive: "#4a36a8", emissiveIntensity: 0.05 }), []);
  return (
    <group>
      <mesh geometry={geo} material={mirror} castShadow receiveShadow />
      {/* the mount ring, its clamps and the cooling line round the rim */}
      <mesh position={[0, DEPTH - 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={brushedAluminium("#aeb4bd")} castShadow receiveShadow><torusGeometry args={[RM + 0.03, 0.017, 20, 128]} /></mesh>
      <mesh position={[0, DEPTH - 0.085, 0]} rotation={[Math.PI / 2, 0, 0]} material={copper()} castShadow><torusGeometry args={[RM + 0.062, 0.008, 12, 128]} /></mesh>
      <Around n={12}>{() => (
        <group position={[0, DEPTH - 0.012, RM + 0.03]}>
          <mesh material={dark()} castShadow><boxGeometry args={[0.04, 0.014, 0.034]} /></mesh>
          <mesh position={[0, 0.01, 0.004]} material={chrome()}><cylinderGeometry args={[0.008, 0.008, 0.008, 6]} /></mesh>
        </group>
      )}</Around>
      {/* the laser's entry tube in the hole */}
      <mesh position={[0, -0.044, 0]} material={dark()}><cylinderGeometry args={[HOLE + 0.004, HOLE + 0.004, 0.09, 40, 1, true]} /></mesh>
      <mesh position={[0, bowl(HOLE) + 0.001, 0]} rotation={[Math.PI / 2, 0, 0]} material={brushedAluminium("#c9ced6")}><torusGeometry args={[HOLE + 0.002, 0.004, 10, 48]} /></mesh>
      {/* three legs down to the vessel floor */}
      <Around n={6}>{() => (
        <mesh position={[0, -0.1, RM + 0.035]} material={wall()} castShadow><cylinderGeometry args={[0.014, 0.018, 0.2, 14]} /></mesh>
      )}</Around>
    </group>
  );
};

/** The vessel with its front taken off: a ribbed drum round the collector, the cone above it lined with tin vanes. */
const Vessel: React.FC = () => {
  const A0 = Math.PI / 2 - 0.75, AL = Math.PI + 1.5;
  const shell = useMemo(() => {
    const p = [[RV, -0.22], [RV, 0.5], [0.2, 1.55], [0.2, 1.9], [0.23, 1.9], [0.23, 1.55], [RV + 0.03, 0.5], [RV + 0.03, -0.22]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(p, 96, A0, AL);
  }, [A0, AL]);
  const inner = useMemo(() => { const m = wall().clone() as THREE.MeshPhysicalMaterial; m.side = THREE.DoubleSide; return m; }, []);
  const coneR = (y: number) => RV + ((0.2 - RV) * (y - 0.5)) / 1.05;
  return (
    <group>
      <mesh geometry={shell} material={inner} receiveShadow />
      {/* the floor plate with its bolt circle */}
      <mesh position={[0, -0.21, 0]} material={wall()} receiveShadow><cylinderGeometry args={[RV + 0.03, RV + 0.03, 0.03, 96]} /></mesh>
      <Around n={28}>{() => <mesh position={[0, -0.19, RV - 0.05]} material={chrome()}><cylinderGeometry args={[0.011, 0.011, 0.012, 6]} /></mesh>}</Around>
      {/* stiffening ribs and the flange where drum meets cone */}
      {[-0.08, 0.14, 0.5].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={i === 2 ? brushedAluminium("#a4abb5") : wall()} receiveShadow castShadow>
          <torusGeometry args={[RV - 0.004, i === 2 ? 0.026 : 0.015, 14, 96]} />
        </mesh>
      ))}
      <Around n={40}>{() => <mesh position={[0, 0.5, RV - 0.034]} rotation={[Math.PI / 2, 0, 0]} material={chrome()}><cylinderGeometry args={[0.009, 0.009, 0.014, 6]} /></mesh>}</Around>
      {/* the cone's vanes that catch stray tin */}
      <Around n={44}>{() => (
        <group position={[0, 1.03, (coneR(1.03)) - 0.028]} rotation={[Math.atan2(RV - 0.2, 1.05), 0, 0]}>
          <mesh material={dark()} receiveShadow><boxGeometry args={[0.006, 1.0, 0.05]} /></mesh>
        </group>
      )}</Around>
      {[0.78, 1.08, 1.36].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={wall()}><torusGeometry args={[coneR(y) - 0.05, 0.008, 10, 96]} /></mesh>
      ))}
      {/* view ports and gauge ports in the drum's back wall */}
      {[[Math.PI - 0.62, 0.3, 0.07], [Math.PI + 0.62, 0.3, 0.07], [Math.PI, 0.02, 0.05], [Math.PI - 1.15, 0.03, 0.045], [Math.PI + 1.2, 0.34, 0.045]].map(([a, y, r], i) => (
        <group key={i} rotation={[0, a!, 0]}>
          <group position={[0, y!, RV - 0.012]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={brushedAluminium("#b3b9c2")} castShadow><cylinderGeometry args={[r! + 0.022, r! + 0.022, 0.03, 40]} /></mesh>
            <mesh position={[0, -0.017, 0]} material={finish(new THREE.MeshPhysicalMaterial({ color: "#1c2a3c", metalness: 0.2, roughness: 0.08, clearcoat: 1 }), "gloss")}><cylinderGeometry args={[r!, r!, 0.004, 40]} /></mesh>
            {Array.from({ length: 8 }, (_, k) => { const t = (k / 8) * Math.PI * 2; return <mesh key={k} position={[Math.cos(t) * (r! + 0.011), -0.018, Math.sin(t) * (r! + 0.011)]} material={chrome()}><cylinderGeometry args={[0.0055, 0.0055, 0.008, 6]} /></mesh>; })}
          </group>
        </group>
      ))}
      {/* hydrogen lines along the wall */}
      <mesh position={[0, 0.41, 0]} rotation={[Math.PI / 2, 0, 0]} material={copper("#c98a5a")}><torusGeometry args={[RV - 0.024, 0.008, 10, 96]} /></mesh>
      <Around n={7} from={Math.PI - 1.3} to={Math.PI + 1.3}>{() => <Rod a={[0.09, 0.41, RV - 0.024]} b={[0.09, 0.5, RV - 0.03]} r={0.006} material={copper("#c98a5a")} />}</Around>
    </group>
  );
};

/** The droplet generator: a heated tin reservoir through the left wall, stepping down to the nozzle. */
const Generator: React.FC = () => {
  const along = (x: number, len: number, r0: number, r1: number, m: THREE.Material, seg = 40) => (
    <mesh position={[x + len / 2, FY, 0]} rotation={[0, 0, -Math.PI / 2]} material={m} castShadow receiveShadow><cylinderGeometry args={[r1, r0, len, seg]} /></mesh>
  );
  return (
    <group>
      {along(-RV, 0.035, 0.105, 0.105, brushedAluminium("#b3b9c2"))}
      {Array.from({ length: 10 }, (_, k) => { const t = (k / 10) * Math.PI * 2; return <mesh key={k} position={[-RV + 0.039, FY + Math.cos(t) * 0.088, Math.sin(t) * 0.088]} rotation={[0, 0, Math.PI / 2]} material={chrome()}><cylinderGeometry args={[0.008, 0.008, 0.01, 6]} /></mesh>; })}
      {along(-RV + 0.035, 0.1, 0.066, 0.066, wall())}
      {along(-RV + 0.135, 0.012, 0.074, 0.074, brushedAluminium("#b3b9c2"))}
      {along(-RV + 0.147, 0.085, 0.05, 0.05, dark())}
      {/* heater coil round the reservoir */}
      {Array.from({ length: 9 }, (_, k) => <mesh key={k} position={[-RV + 0.154 + k * 0.009, FY, 0]} rotation={[0, Math.PI / 2, 0]} material={copper()} castShadow><torusGeometry args={[0.052, 0.0035, 8, 40]} /></mesh>)}
      {along(-RV + 0.232, 0.014, 0.056, 0.056, brushedAluminium("#c3c8d0"))}
      {along(-RV + 0.246, 0.04, 0.036, 0.016, wall())}
      {along(-RV + 0.286, NOZ - (-RV + 0.286), 0.011, 0.0045, chrome())}
      {/* the feed line and a cable from the wall */}
      <Rod a={[-RV + 0.06, FY + 0.066, 0.01]} b={[-RV + 0.06, FY + 0.2, 0.01]} r={0.008} material={copper("#c98a5a")} />
      <Rod a={[-RV + 0.06, FY + 0.2, 0.01]} b={[-RV, FY + 0.24, -0.06]} r={0.008} material={copper("#c98a5a")} />
    </group>
  );
};

/** The tin catcher opposite the generator: an open tube the unused droplets fly into. */
const CAT = 0.2; // the catcher's mouth (x)
const Catcher: React.FC = () => {
  const tube = useMemo(() => { const m = wall().clone() as THREE.MeshPhysicalMaterial; m.side = THREE.DoubleSide; return m; }, []);
  return (
    <group>
      <mesh position={[(CAT + 0.03 + RV) / 2, FY, 0]} rotation={[0, 0, Math.PI / 2]} material={tube} castShadow><cylinderGeometry args={[0.024, 0.024, RV - CAT - 0.03, 36, 1, true]} /></mesh>
      {/* the flared mouth */}
      <mesh position={[CAT + 0.015, FY, 0]} rotation={[0, 0, -Math.PI / 2]} material={tube} castShadow><cylinderGeometry args={[0.024, 0.04, 0.03, 36, 1, true]} /></mesh>
      <mesh position={[CAT, FY, 0]} rotation={[0, Math.PI / 2, 0]} material={brushedAluminium("#c3c8d0")}><torusGeometry args={[0.04, 0.004, 10, 40]} /></mesh>
      <mesh position={[CAT + 0.12, FY, 0]} rotation={[0, Math.PI / 2, 0]} material={copper()}><torusGeometry args={[0.027, 0.005, 10, 40]} /></mesh>
      <mesh position={[RV - 0.012, FY, 0]} rotation={[0, 0, Math.PI / 2]} material={brushedAluminium("#b3b9c2")} castShadow><cylinderGeometry args={[0.07, 0.07, 0.03, 40]} /></mesh>
    </group>
  );
};

/** The droplet stream, the laser and the plasma at the focus. */
const Light: React.FC = () => {
  const tex = glowTexture();
  const sprite = (color: string, opacity: number) => new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false });
  const drops = useMemo(() => Array.from({ length: 9 }, (_, i) => NOZ + 0.018 + i * ((0 - NOZ - 0.018) / 9)), []);
  const tin = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff6e6", toneMapped: false }), []);
  const cone = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.03, RM * 0.97, 1.6 - DEPTH, 64, 1, true);
    return g;
  }, []);
  const spikes = useMemo(() => canvasTex("euv-flare", 256, 256, (g) => {
    g.translate(128, 128);
    for (let k = 0; k < 14; k++) {
      g.rotate((Math.PI * 2) / 14 + (k % 3) * 0.11);
      const len = k % 2 ? 120 : 78, gr = g.createLinearGradient(0, 0, len, 0);
      gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -2.2); g.lineTo(len, 0); g.lineTo(0, 2.2); g.fill();
    }
  }), []);
  return (
    <group>
      {/* droplets on their way to the focus, and the few the laser missed flying on to the catcher */}
      {drops.map((x) => (
        <group key={x} position={[x, FY, 0]}>
          <mesh material={tin}><sphereGeometry args={[0.006, 14, 10]} /></mesh>
          <sprite scale={[0.04, 0.04, 1]} material={sprite("#ffe9c8", 0.8)} />
        </group>
      ))}
      {Array.from({ length: 5 }, (_, i) => 0.05 + i * ((CAT - 0.05) / 5)).map((x) => (
        <group key={x} position={[x, FY, 0]}>
          <mesh material={tin}><sphereGeometry args={[0.004, 12, 8]} /></mesh>
          <sprite scale={[0.022, 0.022, 1]} material={sprite("#ffe9c8", 0.35)} />
        </group>
      ))}
      {/* the drive laser up through the collector's hole, narrowing to the droplet */}
      <mesh position={[0, (FY - 0.05) / 2, 0]} material={add("#ff4a22", 0.8)}><cylinderGeometry args={[0.003, 0.02, FY + 0.05, 24, 1, true]} /></mesh>
      <mesh position={[0, (FY - 0.05) / 2, 0]} material={add("#ffd0a0", 0.85)}><cylinderGeometry args={[0.0012, 0.007, FY + 0.05, 16, 1, true]} /></mesh>
      {/* the gathered light going up the cone */}
      <mesh geometry={cone} position={[0, DEPTH + (1.6 - DEPTH) / 2, 0]} material={add(EUV, 0.018)} />
      {/* the plasma */}
      <group position={[0, FY, 0]}>
        <sprite scale={[0.95, 0.95, 1]} material={sprite("#8a5cff", 0.4)} />
        <sprite scale={[0.5, 0.5, 1]} material={sprite("#c9a8ff", 0.8)} />
        <sprite scale={[0.78, 0.78, 1]} material={new THREE.SpriteMaterial({ map: spikes, color: "#e6d6ff", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false })} />
        <sprite scale={[0.26, 0.26, 1]} material={sprite("#ffffff", 1)} />
        <mesh material={new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })}><sphereGeometry args={[0.012, 20, 14]} /></mesh>
        <pointLight intensity={0.9} distance={1.6} decay={1.8} color="#b48cff" />
      </group>
    </group>
  );
};

const Art: React.FC = () => (
  <Stage3D
    backdrop={{ top: "#1a1f2a", bottom: "#0c0f15", glow: "rgba(140,120,255,0.08)" }}
    floor={false} keyFrom={[1.4, 3.2, 2.6]} light={1.0} rim="#9fc4ff" shadowBox={1.4} blur={0} dof={0} bloom={0.75} threshold={0.9}
    grade="studio" vignette={0.4}
  >
    <StillCam pose={POSE} />
    <pointLight position={[0.5, 0.75, 0.75]} intensity={1.5} distance={3} decay={1.5} color="#eef3ff" />
    <pointLight position={[-0.6, 0.5, 0.8]} intensity={1.0} distance={3} decay={1.5} color="#fff0dc" />
    <pointLight position={[0, 1.25, 0.1]} intensity={0.8} distance={2} decay={1.4} color="#d9ccff" />
    <Vessel />
    <Collector />
    <Generator />
    <Catcher />
    <Light />
  </Stage3D>
);

const Picture: React.FC = () => {
  const flash = at([0, FY, 0]);
  const drop = at([NOZ + 0.04, FY, 0]);
  const beam = at([0, 0.1, 0]);
  const mirror = at([0.17, bowl(0.2), 0.14]);
  return (
    <Slide kind="story" bg="#0c0f15" art={<Art />}>
      <Scrim top={620} bottom={560} color="8,10,18" />
      <Headline kind="story" y={262} size={86} accent={brand.accent}>Chip light starts as a <b>drop of tin</b></Headline>
      <Callout kind="story" brand={brand} at={drop} x={392} y={flash[1] - 268} text="Tin droplets: around 25 microns" size={38} />
      <Callout kind="story" brand={brand} at={[flash[0] + 16, flash[1] - 16]} x={W - 60 - 316} y={flash[1] - 168} text="50,000 times every second" size={42} />
      <Callout kind="story" brand={brand} at={beam} x={230} y={beam[1] + 230} text="Laser" size={40} />
      <Callout kind="story" brand={brand} at={mirror} x={W - 280} y={Math.min(mirror[1] + 200, 1470)} text="Collector mirror" size={40} />
      <Foot kind="story" brand={brand} source="Source: ASML" />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;

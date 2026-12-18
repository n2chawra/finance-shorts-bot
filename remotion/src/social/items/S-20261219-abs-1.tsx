/**
 * S-20261219-abs-1 (post, cutaway): a SawStop-style cabinet table saw in a workshop, its right side opened.
 * Above the cast-iron table a hot dog (SawStop's own demo) touches the 10-inch blade. Below the table, behind the
 * blade on the arbor block: the brake cartridge cut open, its spring released and the aluminium brake block jammed in
 * the teeth; the blade's spin is driving the arbor block down, so the blade is dropping below the tabletop (its old
 * place drawn as a faint ring). Real layout: SawStop manuals (cartridge behind the blade under the table, the arbor
 * block retracts out of its bracket). Units are metres; a 10" blade is 0.254 m across.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { Stage3D, glow, mat, steel, paintedMetal, plastic, concrete, rubber, type V3 } from "../../three/index";
import { BRANDS, Callout, Foot, Headline, SAFE, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { BBox, basis, canvasTex, Rod, Spring, StillCam, toScreen, type Pose } from "./art-20261219-abs";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.post;

const TY = 0.864; // table top
const R = 0.127; // blade radius
const YC = 0.752; // blade centre now (dropping)
const YC0 = 0.812; // where it was
const ZC = 0; // blade centre along the feed
const TEETH = 40;
// the brake: on the blade's rear edge, 28 degrees below the arbor's level
const BA = (-28 * Math.PI) / 180;
const U: V3 = [0, Math.sin(BA), -Math.cos(BA)]; // from the arbor out to the brake
const V: V3 = [0, Math.cos(BA), Math.sin(BA)];
const along = (d: number, up = 0): V3 => [0, YC + U[1] * d + V[1] * up, ZC + U[2] * d + V[2] * up];

const POSE: Pose = { pos: [1.2, 1.08, 0.7], look: [-0.03, 0.6, -0.07], fov: 34 };
const at = (p: V3) => toScreen(p, POSE, W, H);

const iron = () => mat("brushed", "#8d939b", { roughness: 0.42 });
const cabinetPaint = () => paintedMetal("#2c2f34");
const cutRed = () => mat("white", "#c8281a", { emissive: "#c8281a", emissiveIntensity: 0.18, roughness: 0.6 });

/** the blade's outline: 40 teeth, back slope up to the tip, a steep hooked face down into the gullet */
function bladeShape(): THREE.Shape {
  const s = new THREE.Shape(), step = (Math.PI * 2) / TEETH;
  const pt = (r: number, a: number) => [Math.cos(a) * r, Math.sin(a) * r] as const;
  for (let i = 0; i < TEETH; i++) {
    const a0 = i * step;
    const g = pt(R - 0.011, a0), mid = pt(R - 0.004, a0 + step * 0.45), tip = pt(R, a0 + step * 0.8), face = pt(R - 0.008, a0 + step * 0.9);
    if (i === 0) s.moveTo(...g); else s.lineTo(...g);
    s.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]);
    s.lineTo(...face);
    const gNext = pt(R - 0.011, a0 + step);
    s.quadraticCurveTo(Math.cos(a0 + step * 0.97) * (R - 0.014), Math.sin(a0 + step * 0.97) * (R - 0.014), gNext[0], gNext[1]);
  }
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.008, 0, Math.PI * 2, true); s.holes.push(hole);
  // four laser-cut expansion slots with a round end
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.3, p = new THREE.Path();
    const r0 = R - 0.034, r1 = R - 0.012, w = 0.0012;
    const n = [-Math.sin(a) * w, Math.cos(a) * w];
    p.moveTo(Math.cos(a) * r1 + n[0]!, Math.sin(a) * r1 + n[1]!);
    p.lineTo(Math.cos(a) * r0 + n[0]!, Math.sin(a) * r0 + n[1]!);
    p.absarc(Math.cos(a) * r0, Math.sin(a) * r0, w * 1.6, a + Math.PI / 2, a + Math.PI * 1.5, false);
    p.lineTo(Math.cos(a) * r1 - n[0]!, Math.sin(a) * r1 - n[1]!);
    s.holes.push(p);
  }
  return s;
}

/** the blade: plate, carbide tips, flange and arbor nut; built in its own x-y plane, then turned to face +x */
const Blade: React.FC<{ y: number; spin: number }> = ({ y, spin }) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(bladeShape(), { depth: 0.0022, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -0.0011);
    return g;
  }, []);
  const plate = useMemo(() => mat("brushed", "#c9cdd3", { roughness: 0.28, metalness: 1 }), []);
  const face = useMemo(() => {
    // the blade's printed face: a dark ring band with a light hub, the way most blades are coated and labelled
    const t = canvasTex("abs-blade-face", 512, 512, (g) => {
      g.fillStyle = "#2a2c31"; g.fillRect(0, 0, 512, 512);
      g.fillStyle = "#b8bcc2"; g.beginPath(); g.arc(256, 256, 120, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#e0402c"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 150, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.08)"; g.lineWidth = 2;
      for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(256, 256, 160 + i * 1.4, 0, Math.PI * 2); g.stroke(); }
    });
    return mat("brushed", "#ffffff", { map: t, roughness: 0.35, metalness: 0.7 });
  }, []);
  const tip = useMemo(() => mat("solder", "#8a8d93", { roughness: 0.35 }), []);
  const step = (Math.PI * 2) / TEETH;
  return (
    <group position={[0, y, ZC]} rotation-y={Math.PI / 2}>
      <group rotation-z={spin}>
        <mesh geometry={geo} material={plate} castShadow receiveShadow />
        {/* coated face on the visible side, inside the gullets */}
        <mesh position={[0, 0, 0.00115]} material={face} receiveShadow>
          <circleGeometry args={[R - 0.016, 64]} />
        </mesh>
        {Array.from({ length: TEETH }, (_, i) => {
          const a = i * step + step * 0.8;
          return (
            <mesh key={i} position={[Math.cos(a) * (R - 0.003), Math.sin(a) * (R - 0.003), 0]} rotation-z={a} material={tip} castShadow>
              <boxGeometry args={[0.007, 0.004, 0.0032]} />
            </mesh>
          );
        })}
      </group>
      {/* flange, arbor nut and the arbor's end */}
      <mesh position={[0, 0, 0.004]} rotation-x={Math.PI / 2} material={steel("#a3a8ae")} castShadow>
        <cylinderGeometry args={[0.032, 0.032, 0.005, 40]} />
      </mesh>
      <mesh position={[0, 0, 0.011]} rotation-x={Math.PI / 2} material={steel("#bfc3c8")} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.01, 6]} />
      </mesh>
    </group>
  );
};

/** the brake cartridge: a black box behind the blade, cut open on our side; spring released, brake block in the teeth */
const Cartridge: React.FC = () => {
  const q = useMemo(() => basis(U, V), []);
  const shell = useMemo(() => plastic("#2a2d33"), []);
  const red = useMemo(() => cutRed(), []);
  const alu = useMemo(() => mat("brushed", "#a9b0b9", { roughness: 0.34, metalness: 1 }), []);
  const springM = useMemo(() => steel("#cfd3d8"), []);
  const L0 = R + 0.03, L1 = R + 0.165, HH = 0.084, T = 0.03; // housing: from L0 to L1 along U, HH tall, T thick
  const cx = (L0 + L1) / 2;
  const P = along(0);
  return (
    <group position={P} quaternion={q}>
      {/* the housing's far wall, top, bottom and end (the near wall is cut away) */}
      <BBox args={[L1 - L0, HH, 0.004]} position={[cx, 0, -T / 2]} material={shell} castShadow receiveShadow />
      <BBox args={[L1 - L0, 0.005, T]} position={[cx, HH / 2, 0]} material={shell} castShadow receiveShadow />
      <BBox args={[L1 - L0, 0.005, T]} position={[cx, -HH / 2, 0]} material={shell} castShadow receiveShadow />
      <BBox args={[0.006, HH, T]} position={[L1, 0, 0]} material={shell} castShadow receiveShadow />
      {/* the cut edges, painted */}
      <mesh position={[cx, HH / 2, T / 2]} material={red}><boxGeometry args={[L1 - L0, 0.0055, 0.0015]} /></mesh>
      <mesh position={[cx, -HH / 2, T / 2]} material={red}><boxGeometry args={[L1 - L0, 0.0055, 0.0015]} /></mesh>
      <mesh position={[L1, 0, T / 2]} material={red}><boxGeometry args={[0.0065, HH, 0.0015]} /></mesh>
      {/* its red label band on the top */}
      <mesh position={[cx + 0.02, HH / 2 + 0.0028, 0]} material={paintedMetal("#c8372a")}><boxGeometry args={[0.07, 0.0008, T * 0.9]} /></mesh>
      {/* the electronics board at the back and the burnt fuse wire */}
      <mesh position={[L1 - 0.025, -0.012, -T / 2 + 0.004]} material={mat("pcb")} receiveShadow><boxGeometry args={[0.03, 0.05, 0.002]} /></mesh>
      <mesh position={[L1 - 0.03, -0.022, -T / 2 + 0.008]} material={mat("blackPlastic")} castShadow><boxGeometry args={[0.012, 0.012, 0.004]} /></mesh>
      {/* the spring, now let go: from the end wall to the brake block */}
      <group position={[L1 - 0.003, 0.012, 0]} rotation-y={Math.PI}>
        <Spring len={L1 - 0.003 - (R + 0.075)} r={0.011} wire={0.0022} turns={7} material={springM} />
      </group>
      {/* the aluminium brake block: pivoted on a pin low in the housing, its face driven into the teeth */}
      <group>
        <mesh position={[R + 0.06, -0.03, 0]} rotation-x={Math.PI / 2} material={steel("#9aa0a6")} castShadow>
          <cylinderGeometry args={[0.005, 0.005, T + 0.006, 16]} />
        </mesh>
        {/* its face sunk 2.5 cm into the teeth: the blade runs into the block with no gap */}
        <BBox args={[0.1, 0.062, 0.026]} position={[R + 0.025, 0.006, 0]} material={alu} castShadow receiveShadow />
      </group>
      {/* bits of aluminium thrown off where the teeth bite */}
      {Array.from({ length: 16 }, (_, i) => {
        const r1 = random(`chip${i}`), r2 = random(`chip-b${i}`), r3 = random(`chip-c${i}`);
        return (
          <mesh key={i} position={[-0.004 - r1 * 0.03, 0.03 + r2 * 0.05, (r3 - 0.5) * 0.05]} rotation={[r1 * 6, r2 * 6, r3 * 6]} material={i % 3 ? glow("#ffcf7a") : mat("aluminium")}>
            <tetrahedronGeometry args={[0.0018 + r2 * 0.0015]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** the cast-iron arbor block that carries the blade: a pivot at the front, the arbor housing, the motor belt */
const ArborBlock: React.FC = () => {
  const cast = useMemo(() => paintedMetal("#3a3e44"), []);
  const pivot: V3 = [-0.045, 0.69, 0.2];
  const arbor: V3 = [-0.045, YC, ZC];
  return (
    <group>
      {/* arm from the pivot to the arbor */}
      <Rod a={pivot} b={arbor} r={0.028} material={cast} />
      <mesh position={pivot} rotation-z={Math.PI / 2} material={cast} castShadow receiveShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.09, 28]} />
      </mesh>
      {/* arbor housing (bearings) and the arbor shaft through it */}
      <mesh position={arbor} rotation-z={Math.PI / 2} material={cast} castShadow receiveShadow>
        <cylinderGeometry args={[0.034, 0.034, 0.075, 28]} />
      </mesh>
      <mesh position={[-0.004, YC, ZC]} rotation-z={Math.PI / 2} material={steel()} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.09, 16]} />
      </mesh>
      {/* bracket from the arm out to the brake cartridge */}
      <Rod a={[-0.03, YC - 0.03, ZC - 0.04]} b={[-0.02, along(R + 0.1)[1], along(R + 0.1)[2]]} r={0.012} material={cast} />
      {/* belt pulley on the arbor and the poly-V belt down to the motor */}
      <mesh position={[-0.095, YC, ZC]} rotation-z={Math.PI / 2} material={steel("#8c9197")} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.02, 32]} />
      </mesh>
      <Rod a={[-0.095, YC + 0.028, ZC + 0.01]} b={[-0.095, 0.44 + 0.034, -0.2]} r={0.006} material={plastic("#0c0c0e")} />
      <Rod a={[-0.095, YC - 0.028, ZC - 0.01]} b={[-0.095, 0.44 - 0.034, -0.18]} r={0.006} material={plastic("#0c0c0e")} />
    </group>
  );
};

/** the cabinet saw: cabinet (right side and the right of the front cut away), cast-iron table, rails, fence, switch */
const Saw: React.FC = () => {
  const paint = useMemo(() => cabinetPaint(), []);
  const top = useMemo(() => iron(), []);
  const red = useMemo(() => cutRed(), []);
  const S = 0.26; // cabinet half-width
  const CT = 0.79; // cabinet top
  return (
    <group>
      {/* plinth */}
      <BBox args={[0.62, 0.08, 0.62]} position={[-0.03, 0.04, 0]} material={paint} castShadow receiveShadow />
      {/* back and left walls, and the front wall's left part */}
      <mesh position={[0, 0.08 + (CT - 0.08) / 2, -S]} material={paint} castShadow receiveShadow><boxGeometry args={[2 * S, CT - 0.08, 0.006]} /></mesh>
      <mesh position={[-S, 0.08 + (CT - 0.08) / 2, 0]} material={paint} castShadow receiveShadow><boxGeometry args={[0.006, CT - 0.08, 2 * S]} /></mesh>
      <mesh position={[-S / 2 - 0.02, 0.08 + (CT - 0.08) / 2, S]} material={paint} castShadow receiveShadow><boxGeometry args={[S - 0.04, CT - 0.08, 0.006]} /></mesh>
      {/* cut edges of the front wall and the corner posts left standing */}
      <mesh position={[-0.04, 0.08 + (CT - 0.08) / 2, S + 0.0035]} material={red}><boxGeometry args={[0.004, CT - 0.08, 0.002]} /></mesh>
      <mesh position={[S - 0.01, 0.08 + (CT - 0.08) / 2, -S + 0.01]} material={paint} castShadow><boxGeometry args={[0.02, CT - 0.08, 0.02]} /></mesh>
      <mesh position={[S, 0.08 + (CT - 0.08) / 2, -S + 0.01]} material={red}><boxGeometry args={[0.002, CT - 0.08, 0.02]} /></mesh>
      {/* the height handwheel on the front */}
      <group position={[-0.16, 0.6, S + 0.05]}>
        <mesh rotation-x={Math.PI / 2} material={steel("#b9bdc2")} castShadow><torusGeometry args={[0.07, 0.008, 12, 40]} /></mesh>
        <Rod a={[0, 0, -0.05]} b={[0, 0, 0.0]} r={0.008} material={steel()} />
        <Rod a={[0.05, -0.05, 0]} b={[0.05, -0.05, 0.05]} r={0.009} material={plastic("#1b1b1e")} />
        <Rod a={[-0.07, 0, 0]} b={[0.07, 0, 0]} r={0.005} material={steel("#b9bdc2")} />
        <Rod a={[0, -0.07, 0]} b={[0, 0.07, 0]} r={0.005} material={steel("#b9bdc2")} />
      </group>
      {/* trunnions hung under the table, front and back */}
      {[0.22, -0.22].map((z) => (
        <mesh key={z} position={[-0.06, CT - 0.04, z]} material={paint} castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.06, 0.025]} />
        </mesh>
      ))}
      {/* the cast-iron table (its right wing left off so the cabinet shows) */}
      <BBox args={[0.465, 0.05, 0.69]} position={[0.21 - 0.465 / 2, TY - 0.025, 0]} material={top} castShadow receiveShadow />
      {/* left extension wing and the miter slot */}
      <BBox args={[0.26, 0.05, 0.69]} position={[-0.255 - 0.13 - 0.002, TY - 0.025, 0]} material={top} castShadow receiveShadow />
      <mesh position={[-0.15, TY + 0.0005, 0]} material={mat("blackPlastic", "#1a1b1e")}><boxGeometry args={[0.019, 0.002, 0.69]} /></mesh>
      {/* table insert round the blade (cut open where the blade drops through) */}
      <mesh position={[0, TY + 0.0006, 0.02]} material={plastic("#c8372a")} receiveShadow><boxGeometry args={[0.09, 0.002, 0.36]} /></mesh>
      <mesh position={[0, TY + 0.0012, 0.02]} material={mat("blackPlastic", "#08090b")}><boxGeometry args={[0.006, 0.002, 0.33]} /></mesh>
      {/* front rail and the start/stop switch with its red paddle */}
      <mesh position={[-0.2, TY - 0.06, 0.39]} material={paintedMetal("#5a5f66")} castShadow receiveShadow><boxGeometry args={[1.0, 0.05, 0.05]} /></mesh>
      <group position={[-0.38, TY - 0.13, 0.42]}>
        <BBox args={[0.09, 0.09, 0.05]} material={plastic("#1b1b1e")} castShadow />
        <BBox args={[0.12, 0.05, 0.03]} position={[0, -0.03, 0.04]} rotation-x={-0.3} material={plastic("#d02a20", true)} castShadow />
        <mesh position={[0, 0.025, 0.027]} rotation-x={Math.PI / 2} material={plastic("#1f9b4a", true)}><cylinderGeometry args={[0.012, 0.012, 0.01, 20]} /></mesh>
      </group>
      {/* the rip fence on the left: a long box with light faces, clamped on the front rail */}
      <group position={[-0.29, TY, 0]}>
        <BBox args={[0.07, 0.075, 0.74]} position={[0, 0.0375, 0]} material={mat("white", "#d8dade", { roughness: 0.5 })} castShadow receiveShadow />
        <BBox args={[0.09, 0.09, 0.07]} position={[0, 0.045, 0.39]} material={steel("#3d4147")} castShadow />
        <BBox args={[0.03, 0.03, 0.09]} position={[0, 0.11, 0.42]} rotation-x={-0.6} material={plastic("#141416")} castShadow />
      </group>
      {/* the riving knife behind the blade (drops with it) */}
      <RivingKnife />
      {/* motor hanging at the back, under the arbor */}
      <mesh position={[-0.22, 0.44, -0.19]} rotation-z={Math.PI / 2} material={paintedMetal("#2a2d32")} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.2, 32]} />
      </mesh>
      <mesh position={[-0.22 + 0.105, 0.44, -0.19]} rotation-z={Math.PI / 2} material={paintedMetal("#3c4046")} castShadow>
        <cylinderGeometry args={[0.06, 0.075, 0.012, 32]} />
      </mesh>
      <mesh position={[-0.095, 0.44, -0.19]} rotation-z={Math.PI / 2} material={steel("#8c9197")} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 32]} />
      </mesh>
    </group>
  );
};

const RivingKnife: React.FC = () => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    // a curved plate that follows the blade's rear edge, rising a little above the blade
    const r0 = R + 0.006, r1 = R + 0.03;
    const a0 = (100 * Math.PI) / 180, a1 = (20 * Math.PI) / 180;
    s.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
    s.absarc(0, 0, r0, a0, a1, true);
    s.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
    s.absarc(0, 0, r1, a1, a0 - 0.08, false);
    s.lineTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.0022, bevelEnabled: false, curveSegments: 24 });
    g.translate(0, 0, -0.0011);
    return g;
  }, []);
  return (
    <group position={[0, YC, ZC]} rotation-y={Math.PI / 2}>
      <mesh geometry={geo} material={steel("#b7bcc2")} castShadow receiveShadow rotation-z={-0.35} />
    </group>
  );
};

/** the hot dog: a skin-coloured capsule lying on the table, its tip on the blade's front teeth */
const HotDog: React.FC = () => {
  const r = 0.0125, len = 0.14;
  const dz = Math.sqrt(R * R - (TY + r - YC) ** 2);
  const z0 = ZC + dz + 0.002;
  return (
    <group position={[0.004, TY + r, z0 + len / 2 + r]} rotation-x={Math.PI / 2} rotation-z={0.04}>
      <mesh material={mat("glossy", "#b4482b", { roughness: 0.3, clearcoat: 0.6, sheen: 0.4, sheenColor: "#ffb08a" })} castShadow receiveShadow>
        <capsuleGeometry args={[r, len, 10, 24]} />
      </mesh>
    </group>
  );
};

/** the workshop round the saw: concrete floor, a pegboard wall with clamps, a plywood wall and a lumber rack */
const Shop: React.FC = () => {
  const floor = useMemo(() => concrete("#7d7a74", [4, 4]), []);
  const peg = useMemo(() => {
    const t = canvasTex("abs-pegboard", 512, 512, (g) => {
      g.fillStyle = "#a0815a"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(80,50,20,${0.04 + 0.05 * random(`pg${i}`)})`; g.fillRect(random(`px${i}`) * 512, 0, 2 + random(`pw${i}`) * 4, 512); }
      g.fillStyle = "#3a2a1a";
      for (let y = 16; y < 512; y += 32) for (let x = 16; x < 512; x += 32) { g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fill(); }
    }, [5, 3]);
    return mat("clay", "#ffffff", { map: t, roughness: 0.85 });
  }, []);
  const ply = useMemo(() => {
    const t = canvasTex("abs-ply", 512, 512, (g) => {
      g.fillStyle = "#c29a69"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(110,70,30,${0.05 + 0.08 * random(`ply${i}`)})`; g.lineWidth = 1 + random(`plw${i}`) * 3; g.beginPath(); const y = random(`ply-y${i}`) * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 20 * (random(`a${i}`) - 0.5), 340, y + 20 * (random(`b${i}`) - 0.5), 512, y); g.stroke(); }
      g.strokeStyle = "rgba(60,40,20,.5)"; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512);
    }, [3, 2]);
    return mat("clay", "#ffffff", { map: t, roughness: 0.8 });
  }, []);
  const wood = useMemo(() => mat("clay", "#c9a77a", { roughness: 0.8 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={floor} receiveShadow>
        <planeGeometry args={[12, 12]} />
      </mesh>
      {/* pegboard wall behind (to the saw's left) */}
      <mesh position={[-1.7, 1.4, 0]} rotation-y={Math.PI / 2} material={peg} receiveShadow>
        <planeGeometry args={[6, 2.8]} />
      </mesh>
      {/* plywood wall at the back */}
      <mesh position={[0, 1.4, -1.9]} material={ply} receiveShadow>
        <planeGeometry args={[6, 2.8]} />
      </mesh>
      {/* bar clamps hanging on the pegboard */}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-1.66, 1.25, -1.2 + i * 0.16]}>
          <Rod a={[0, 0, 0]} b={[0, 0.6, 0]} r={0.008} material={steel("#8e939a")} />
          <mesh position={[0.03, 0.55, 0]} material={plastic(i % 2 ? "#e2a017" : "#d2402a")} castShadow><boxGeometry args={[0.05, 0.06, 0.03]} /></mesh>
          <mesh position={[0.03, 0.08 + i * 0.03, 0]} material={plastic("#1b1b1e")} castShadow><boxGeometry args={[0.05, 0.05, 0.03]} /></mesh>
        </group>
      ))}
      {/* a lumber rack with boards on the back wall */}
      {[0.6, 1.0, 1.4].map((y) => (
        <group key={y}>
          {[-1.2, -0.4, 0.4].map((x) => <Rod key={x} a={[x, y, -1.9]} b={[x, y, -1.55]} r={0.012} material={steel("#555a61")} />)}
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[-0.4, y + 0.025 + (i % 2) * 0.03, -1.85 + i * 0.065]} material={wood} castShadow receiveShadow>
              <boxGeometry args={[2.2 - random(`bd${y}${i}`) * 0.4, 0.025, 0.06]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* a shop vac in the corner and a stool */}
      <mesh position={[-1.2, 0.3, -1.4]} material={plastic("#e2a017")} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.18, 0.6, 32]} /></mesh>
      <mesh position={[-1.2, 0.64, -1.4]} material={plastic("#1b1b1e")} castShadow><cylinderGeometry args={[0.2, 0.2, 0.08, 32]} /></mesh>
    </group>
  );
};

const Art: React.FC = () => (
  <Stage3D
    backdrop={{ top: "#2a2119", bottom: "#100c09", glow: "rgba(255,190,120,0.1)" }}
    floor={false} keyFrom={[2.2, 3.4, 2.4]} light={1.05} rim="#9fd0ff" shadowBox={1.8} blur={0} bloom={0.7} threshold={0.9}
    fog={{ color: "#1a140f", near: 3.5, far: 9 }} grade="studio" vignette={0.5}
  >
    <StillCam pose={POSE} />
    {/* a work lamp shining into the open cabinet, and a warm shop light overhead */}
    <pointLight position={[0.55, 0.58, -0.2]} intensity={0.9} distance={1.4} decay={1.6} color="#ffe6c4" />
    <pointLight position={[0.4, 0.95, 0.5]} intensity={0.5} distance={1.6} decay={1.6} color="#cfe4ff" />
    <pointLight position={[0.2, 2.2, 0.6]} intensity={2.2} distance={4} decay={1.5} color="#ffd9a6" />
    <Shop />
    <Saw />
    <ArborBlock />
    <Blade y={YC} spin={0.21} />
    {/* where the blade's edge was a moment ago */}
    {/* the motion trail: the blade's edge on its way down, brighter nearer where it is now */}
    {[[YC0, 0.18], [YC0 - 0.015, 0.28], [YC0 - 0.03, 0.4], [YC0 - 0.045, 0.55]].map(([y, o]) => (
      <mesh key={y} position={[0.012, y!, ZC]} rotation-y={Math.PI / 2} material={glow(brand.accent, o!)}>
        <torusGeometry args={[R, 0.0014, 8, 96]} />
      </mesh>
    ))}
    <Cartridge />
    <HotDog />
  </Stage3D>
);

const Picture: React.FC = () => {
  const spring = at(along(R + 0.115, 0.012));
  const brake = at(along(R + 0.02, 0.005));
  const a0 = at([0.02, 0.8, ZC + 0.075]), a1 = at([0.02, 0.685, ZC + 0.075]);
  const blade = at([0.003, YC - 0.1, ZC + 0.03]);
  return (
    <Slide kind="post" art={<Art />}>
      <Scrim bottom={420} color="12,10,9" />
      {/* the drop: an arrow down on the blade itself */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${a0[0]} ${a0[1]} L ${a1[0]} ${a1[1]}`} stroke={brand.ink} strokeWidth={18} strokeLinecap="round" fill="none" opacity={0.6} />
        <g stroke={brand.accent} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M ${a0[0]} ${a0[1]} L ${a1[0]} ${a1[1]}`} />
          <path d={`M ${a1[0] - 26} ${a1[1] - 28} L ${a1[0]} ${a1[1] + 2} L ${a1[0] + 26} ${a1[1] - 28}`} />
        </g>
      </svg>
      <Headline kind="post" bottom={130} size={86} accent={brand.accent} w={900}>This saw stops in <b>under 5 ms</b></Headline>
      <Callout kind="post" brand={brand} at={spring} x={spring[0] + 150} y={spring[1] + 150} text="spring" />
      <Callout kind="post" brand={brand} at={brake} x={brake[0] + 120} y={brake[1] - 140} text="aluminium brake" />
      <Callout kind="post" brand={brand} at={blade} x={Math.max(300, blade[0] - 140)} y={blade[1] + 170} text="blade drops below the table" />
      {/* a dark strip so the foot reads over the art */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: SAFE.post.bottom - 18, height: 66, background: "rgba(8,8,10,.85)" }} />
      <Foot kind="post" brand={brand} source="Illustration · Source: SawStop" color="#ffffff" />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;

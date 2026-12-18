// gps: the things this video's places share. The Earth and its orbits; a GPS satellite (a box body in gold foil, two
// solar wings on a boom, an antenna panel of helix antennas on the Earth-facing side, a clock cabinet behind a side
// panel; after the GPS Block IIF/III outline on GPS.gov's space-segment page); a clock face; a distance bubble (a
// see-through sphere with a bright rim); a message packet with its time and position strips; the phone with a map on
// its screen and the blue dot; glass towers; a ruler of light. All procedural; no figures in here.
import React from "react";
import { Block, canvasTexture, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, grainTexture, lerpV, q } from "./kit";

type Group = React.JSX.IntrinsicElements["group"];
export const BLUE = "#3d8bff";
export const RED = "#ff4a3d";

// ------------------------------------------------------------------ the Earth
/** A point on a sphere of radius r at latitude/longitude (radians). */
export const sph = (r: number, lat: number, lon: number): V3 => [r * Math.cos(lat) * Math.cos(lon), r * Math.sin(lat), -r * Math.cos(lat) * Math.sin(lon)];

function earthTexture() {
  return canvasTexture("L1821-earth", 1024, 512, (g) => {
    g.fillStyle = "#0b2a55"; g.fillRect(0, 0, 1024, 512);
    // ocean grain
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(120,180,255,${0.03 + 0.05 * rnd("oc", i)})`; g.beginPath(); g.arc(rnd("oc", i + 7) * 1024, rnd("oc", i + 9) * 512, 2 + 10 * rnd("oc", i + 3), 0, Math.PI * 2); g.fill(); }
    // continents: clusters of soft blobs, greens and browns
    const C: [number, number, number, number][] = [[230, 170, 120, 90], [300, 330, 70, 110], [520, 160, 90, 70], [560, 280, 80, 110], [700, 170, 170, 90], [830, 360, 70, 45], [180, 90, 60, 30], [620, 460, 160, 20]];
    C.forEach(([cx, cy, rx, ry], k) => {
      for (let i = 0; i < 70; i++) {
        const a = rnd("ct" + k, i) * Math.PI * 2, r = Math.sqrt(rnd("ct" + k, i + 99));
        const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
        g.fillStyle = ["#3f6d3a", "#6b6a45", "#557a3f", "#8a7650"][Math.floor(rnd("ct" + k, i + 200) * 4)]!;
        g.beginPath(); g.ellipse(x, y, 10 + 22 * rnd("ct" + k, i + 300), 8 + 16 * rnd("ct" + k, i + 400), rnd("ct" + k, i + 500) * 3, 0, Math.PI * 2); g.fill();
      }
    });
    // ice caps
    g.fillStyle = "rgba(235,242,255,0.85)"; g.fillRect(0, 0, 1024, 18); g.fillRect(0, 494, 1024, 18);
  });
}
function cloudTexture() {
  return canvasTexture("L1821-clouds", 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255,255,255,${0.05 + 0.12 * rnd("cl", i)})`;
      g.beginPath(); g.ellipse(rnd("cl", i + 5) * 1024, 40 + rnd("cl", i + 6) * 432, 20 + 60 * rnd("cl", i + 7), 6 + 14 * rnd("cl", i + 8), 0, 0, Math.PI * 2); g.fill();
    }
  });
}
function lightsTexture() {
  return canvasTexture("L1821-lights", 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    for (let i = 0; i < 900; i++) {
      const k = Math.floor(rnd("li", i) * 6);
      const C: [number, number, number, number][] = [[230, 170, 100, 70], [520, 160, 80, 60], [700, 170, 160, 80], [560, 280, 60, 90], [300, 330, 60, 90], [830, 360, 60, 40]];
      const [cx, cy, rx, ry] = C[k]!;
      const a = rnd("li", i + 50) * Math.PI * 2, r = Math.sqrt(rnd("li", i + 60));
      g.fillStyle = `rgba(255,200,110,${0.4 + 0.6 * rnd("li", i + 70)})`;
      g.beginPath(); g.arc(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 0.8 + 1.6 * rnd("li", i + 80), 0, Math.PI * 2); g.fill();
    }
  });
}

/** The Earth, radius R: oceans and land, clouds, city lights on the side away from the sun (`lights`), a glowing rim. */
export const Earth: React.FC<Group & { R?: number; spin?: number; lights?: number; clouds?: number }> = ({ R = 1, spin = 0, lights = 0.6, clouds = 0.8, ...g }) => {
  const tex = React.useMemo(() => earthTexture(), []);
  const cl = React.useMemo(() => cloudTexture(), []);
  const li = React.useMemo(() => lightsTexture(), []);
  return (
    <group {...g}>
      <group rotation-y={spin}>
        <mesh><sphereGeometry args={[R, 96, 64]} /><meshStandardMaterial map={tex} roughness={0.85} metalness={0} /></mesh>
        {lights > 0.02 && <mesh scale={1.002}><sphereGeometry args={[R, 96, 64]} /><meshBasicMaterial map={li} transparent opacity={q(lights)} depthWrite={false} toneMapped={false} blending={2} /></mesh>}
      </group>
      {clouds > 0.02 && <mesh scale={1.012} rotation-y={spin * 1.15}><sphereGeometry args={[R, 64, 40]} /><meshStandardMaterial map={cl} transparent opacity={q(clouds)} depthWrite={false} /></mesh>}
      <mesh scale={1.05} material={mat("white", "#5aa8ff", { emissive: "#5aa8ff", emissiveIntensity: 1.6, transparent: true, opacity: 0.2, side: 1, depthWrite: false })}><sphereGeometry args={[R, 48, 32]} /></mesh>
    </group>
  );
};

/** An orbit: a ring of radius r, tilted by `incl` about the x axis, then turned by `node` about y. */
export const Orbit: React.FC<{ r: number; incl?: number; node?: number; color?: string; o?: number; tube?: number; arc?: number }> = ({ r, incl = 0, node = 0, color = TECH.cyan, o = 0.6, tube, arc = Math.PI * 2 }) =>
  o <= 0.01 ? null : (
    <group rotation-y={node}><group rotation-x={incl}>
      <mesh rotation-x={Math.PI / 2} material={glow(color, q(o))}><torusGeometry args={[r, tube ?? r * 0.004, 6, 200, arc]} /></mesh>
    </group></group>
  );
/** A point on that orbit at angle a. */
export const onOrbit = (r: number, incl: number, node: number, a: number): V3 => {
  const x = r * Math.cos(a), z0 = -r * Math.sin(a);
  const y = -z0 * Math.sin(incl), z = z0 * Math.cos(incl);
  return [x * Math.cos(node) + z * Math.sin(node), y, -x * Math.sin(node) + z * Math.cos(node)];
};

// ------------------------------------------------------------------ the satellite
/** A GPS satellite, about 1 unit across its body: gold-foil box, two solar wings on booms (unfold 0..1), an antenna
 * panel of helix antennas on its -y face (Earth side), a clock cabinet behind a side panel that slides open (`cut`). */
export const GpsSat: React.FC<Group & { wings?: number; antenna?: number; cut?: number; clock?: number; beat?: number; sun?: number }> = ({ wings = 1, antenna = 0.3, cut = 0, clock = 0.3, beat = 0, sun = 0, ...g }) => {
  const wl = 0.3 + 2.4 * wings;
  return (
    <group {...g}>
      <Block size={[1, 1.2, 1]} radius={0.05} material={mat("gold", "#d9a441", { roughness: 0.35 })} />
      {/* the foil seams */}
      {[-0.3, 0, 0.3].map((y, i) => <mesh key={i} position={[0, y, 0.505]} material={mat("brushed", "#8f7430")}><boxGeometry args={[0.96, 0.02, 0.01]} /></mesh>)}
      {/* the clock cabinet behind the side panel (+z face) */}
      <group position={[0, 0.1, 0.36]}>
        <mesh material={mat("brushed", "#9aa3b2")}><boxGeometry args={[0.6, 0.5, 0.25]} /></mesh>
        {[-0.16, 0, 0.16].map((x, i) => (
          <mesh key={i} position={[x, 0, 0.13]} material={glow("#5fd0ff", q(0.25 + 0.75 * clock * (0.75 + 0.25 * Math.sin(beat * 0.25 + i))))}><cylinderGeometry args={[0.055, 0.055, 0.02, 20]} /></mesh>
        ))}
      </group>
      <group position={[0.55 * cut, 0.1, 0.52 + 0.02 * cut]}>
        <Block size={[0.7, 0.62, 0.04]} radius={0.015} material={mat("gold", "#c89535")} />
      </group>
      {/* the antenna panel facing the Earth (-y) */}
      <group position={[0, -0.66, 0]}>
        <Block size={[0.9, 0.08, 0.9]} radius={0.02} material={mat("white", "#dfe3ea")} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2, r = i % 2 ? 0.32 : 0.2;
          return <mesh key={i} position={[Math.cos(a) * r, -0.12, Math.sin(a) * r]} material={glow("#ffffff", q(0.25 + 0.75 * antenna))}><cylinderGeometry args={[0.035, 0.035, 0.2, 10]} /></mesh>;
        })}
        <mesh position={[0, -0.12, 0]} material={glow(TECH.cyan, q(0.3 + 0.7 * antenna))}><cylinderGeometry args={[0.07, 0.07, 0.22, 12]} /></mesh>
      </group>
      {/* booms and wings along x */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (0.5 + wl * 0.12), 0.1, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#9aa3b2")}><cylinderGeometry args={[0.03, 0.03, wl * 0.24, 8]} /></mesh>
          <group position={[s * (0.6 + wl * 0.24 + wl / 2), 0.1, 0]} rotation-x={0.25 * sun}>
            <mesh material={mat("silicon", "#1d2a6b")}><boxGeometry args={[wl, 0.03, 0.9]} /></mesh>
            {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[(-0.5 + (i + 0.5) / 4) * wl, 0.02, 0]} material={mat("brushed", "#7a86a8")}><boxGeometry args={[0.02, 0.01, 0.9]} /></mesh>)}
            {sun > 0.02 && <mesh position={[(-0.5 + ((sun * 1.4) % 1)) * wl, 0.025, 0]} material={glow("#bfe0ff", q(0.6 * Math.min(1, sun)))}><boxGeometry args={[wl * 0.12, 0.01, 0.92]} /></mesh>}
          </group>
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ the clock face
/** A clock face (dial, twelve ticks, hand at `a` radians, optional second hand `a2`), facing +z, radius r. */
export const ClockFace: React.FC<Group & { r?: number; a?: number; a2?: number; color?: string; rim?: string; lit?: number; wedge?: number }> = ({ r = 0.5, a = 0, a2, color = TECH.white, rim = TECH.cyan, lit = 1, wedge = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("glossy", "#0b1020")}><cylinderGeometry args={[r, r, 0.06, 40]} /></mesh>
    <group rotation-x={Math.PI / 2}>
      <mesh position={[0, 0.035, 0]} rotation-x={-Math.PI / 2} material={glow(rim, q(0.4 + 0.6 * lit))}><ringGeometry args={[r * 0.9, r, 48]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i / 12) * Math.PI * 2;
        return <mesh key={i} position={[Math.sin(t) * r * 0.78, 0.04, -Math.cos(t) * r * 0.78]} material={glow(color, q(0.5 * lit + 0.2))}><boxGeometry args={[r * 0.04, 0.01, r * 0.12]} /></mesh>;
      })}
      {wedge > 0.01 && <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2 - a]} material={glow(RED, 0.7)}><circleGeometry args={[r * 0.7, 24, 0, wedge]} /></mesh>}
    </group>
    <group position={[0, 0, 0.05]} rotation-z={-a}>
      <mesh position={[0, r * 0.32, 0]} material={glow(color, q(0.6 + 0.4 * lit))}><boxGeometry args={[r * 0.07, r * 0.66, 0.02]} /></mesh>
    </group>
    {a2 !== undefined && (
      <group position={[0, 0, 0.06]} rotation-z={-a2}>
        <mesh position={[0, r * 0.36, 0]} material={glow(TECH.amber, 0.9)}><boxGeometry args={[r * 0.035, r * 0.74, 0.02]} /></mesh>
      </group>
    )}
    <mesh position={[0, 0, 0.07]} material={glow(color, 1)}><sphereGeometry args={[r * 0.06, 10, 8]} /></mesh>
  </group>
);

// ------------------------------------------------------------------ the bubble
/** A distance bubble: a see-through sphere of radius r with latitude rings and a bright equator, opacity o. */
export const Bubble: React.FC<Group & { r: number; o?: number; color?: string; thick?: number }> = ({ r, o = 1, color = TECH.cyan, thick = 1, ...g }) => {
  if (o <= 0.01 || r <= 0.01) return null;
  return (
    <group {...g}>
      <mesh material={mat("white", color, { emissive: color, emissiveIntensity: 0.6, transparent: true, opacity: q(0.05 * o, 50), depthWrite: false, side: 2 })}><sphereGeometry args={[r, 64, 40]} /></mesh>
      {[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((la, i) => (
        <mesh key={i} position={[0, r * Math.sin(la), 0]} rotation-x={Math.PI / 2} material={glow(color, q((la === 0 ? 0.55 : 0.22) * o))}><torusGeometry args={[r * Math.cos(la), r * 0.0025 * thick, 4, 120]} /></mesh>
      ))}
      {[0, 1, 2, 3].map((i) => <mesh key={`m${i}`} rotation-y={(i * Math.PI) / 4} material={glow(color, q(0.18 * o))}><torusGeometry args={[r, r * 0.002 * thick, 4, 120]} /></mesh>)}
    </group>
  );
};

// ------------------------------------------------------------------ the packet
/** A message packet: a glowing slab with a time strip (clock icon) and a position strip (orbit icon). */
export const Packet: React.FC<Group & { time?: number; where?: number; o?: number }> = ({ time = 1, where = 1, o = 1, ...g }) => (
  <group {...g}>
    <Block size={[1.2, 0.7, 0.12]} radius={0.05} material={mat("glossy", "#0c1630")} />
    <mesh position={[0, 0, -0.07]} material={glow(TECH.cyan, q(0.5 * o))}><boxGeometry args={[1.26, 0.76, 0.02]} /></mesh>
    {time > 0.02 && (
      <group position={[-0.5 + 0.5 * time, 0.16, 0.07]} scale-x={q(time)}>
        <mesh material={glow(TECH.amber, q(0.9 * o))}><boxGeometry args={[1.0, 0.18, 0.02]} /></mesh>
      </group>
    )}
    {where > 0.02 && (
      <group position={[-0.5 + 0.5 * where, -0.16, 0.07]} scale-x={q(where)}>
        <mesh material={glow(TECH.cyan, q(0.9 * o))}><boxGeometry args={[1.0, 0.18, 0.02]} /></mesh>
      </group>
    )}
  </group>
);

// ------------------------------------------------------------------ the phone and its map
/** The map on the phone: a night street grid, blocks, a park and a river; no words. */
export function mapTexture(key: string, bright = 1) {
  return canvasTexture(`L1821-map-${key}-${Math.round(bright * 10)}`, 600, 1240, (g) => {
    g.fillStyle = "#1b2233"; g.fillRect(0, 0, 600, 1240);
    g.fillStyle = "#232c42";
    for (let y = 0; y < 1240; y += 150) for (let x = 0; x < 600; x += 170) g.fillRect(x + 18, y + 18, 130, 112);
    g.fillStyle = "#1d3b33"; g.fillRect(358, 618, 130, 112);   // a park
    g.fillStyle = "#183457"; g.beginPath(); g.moveTo(0, 980); g.bezierCurveTo(200, 930, 380, 1060, 600, 1000); g.lineTo(600, 1080); g.bezierCurveTo(380, 1140, 200, 1010, 0, 1060); g.fill();
    g.strokeStyle = `rgba(200,215,240,${0.55 * bright})`; g.lineWidth = 7;
    for (let y = 9; y < 1240; y += 150) { g.beginPath(); g.moveTo(0, y); g.lineTo(600, y); g.stroke(); }
    for (let x = 9; x < 600; x += 170) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1240); g.stroke(); }
    g.strokeStyle = `rgba(255,214,120,${0.75 * bright})`; g.lineWidth = 16;   // the main road
    g.beginPath(); g.moveTo(0, 609); g.lineTo(600, 609); g.stroke();
    g.fillStyle = "#151b2b"; g.fillRect(0, 0, 600, 90);
    g.fillStyle = "#cfd8ea"; g.font = "600 36px Poppins, sans-serif"; g.fillText("Maps", 36, 60);
  });
}
/** The map's points on the screen (x -0.5..0.5 of the width, y -0.5..0.5 of the height, up positive). */
export const MAP = { corner: [-0.215, 0.0] as [number, number], across: [-0.215, -0.06] as [number, number], opposite: [0.06, -0.12] as [number, number] };

/** The phone (screen on +z, about 1.55 × 3.15), its map, the blue dot at `dot` (map coordinates) with an accuracy
 * circle `acc` (0 none .. 1 a block wide), a send icon (`send`, 1 lit), signal bars (`bars` 0..1). `xray` shows its
 * insides: the board and the clock crystal (`crystal` lit 0..1). */
export const Phone: React.FC<Group & { screen?: number; dot?: [number, number]; dotOn?: number; acc?: number; send?: number; bars?: number; xray?: number; crystal?: number; shake?: number; names?: number; zoom?: number }> = ({ screen = 1, dot = MAP.corner, dotOn = 0, acc = 0, send = 1, bars = 0.3, xray = 0, crystal = 0, shake = 0, names = 0, zoom = 1, ...g }) => {
  const tex = React.useMemo(() => mapTexture("m", 1), []);
  const W = 1.4, H = 2.95;
  const dx = dot[0] * W, dy = dot[1] * H;
  return (
    <group {...g}>
      <Block size={[1.55, 3.15, 0.12]} radius={0.12} material={mat("glossy", "#15171c")} />
      <mesh position={[0, 0, 0.065]} scale={[1, 1, 1]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex} toneMapped={false} color={screen > 0.5 ? "#ffffff" : "#3a3f4a"} transparent opacity={q(0.25 + 0.75 * screen * (1 - 0.6 * xray))} />
      </mesh>
      {zoom > 1.01 && <mesh position={[dx, dy, 0.068]} material={glow("#ffffff", q(0.12 * (zoom - 1)))}><ringGeometry args={[0.1, 0.12 + 0.05 * zoom, 32]} /></mesh>}
      {names > 0.02 && [0, 1].map((i) => <mesh key={i} position={[dx + (i ? 0.32 : -0.05), dy + (i ? -0.12 : 0.16), 0.07]} material={glow("#e8eefc", q(0.7 * names))}><planeGeometry args={[0.34 * names, 0.05]} /></mesh>)}
      {dotOn > 0.02 && (
        <group position={[dx + shake * 0.02 * Math.sin(shake * 40), dy, 0.075]}>
          {acc > 0.02 && <mesh material={glow(BLUE, q(0.25))}><circleGeometry args={[0.06 + 0.32 * acc, 40]} /></mesh>}
          {acc > 0.02 && <mesh position={[0, 0, 0.002]} material={glow(BLUE, q(0.7))}><ringGeometry args={[0.055 + 0.32 * acc, 0.07 + 0.32 * acc, 40]} /></mesh>}
          <mesh position={[0, 0, 0.004]} scale={q(dotOn)} material={glow("#ffffff", 1)}><circleGeometry args={[0.075, 24]} /></mesh>
          <mesh position={[0, 0, 0.006]} scale={q(dotOn)} material={glow(BLUE, 1)}><circleGeometry args={[0.055, 24]} /></mesh>
        </group>
      )}
      {/* status bar: the send icon and the signal bars */}
      <group position={[0.4, 1.33, 0.07]}>
        <mesh position={[-0.2, 0, 0]} material={glow(send > 0.5 ? TECH.amber : "#3a4252", q(0.4 + 0.6 * send))}><circleGeometry args={[0.05, 3]} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[i * 0.06, -0.035 + i * 0.012, 0]} material={glow(i / 4 < bars ? TECH.lime : "#3a4252", 0.95)}><planeGeometry args={[0.035, 0.03 + i * 0.024]} /></mesh>)}
      </group>
      {xray > 0.02 && (
        <group position={[0, 0, 0.09]}>
          <mesh material={mat("pcb", "#1f6b4a", { transparent: true, opacity: q(0.85 * xray) })}><boxGeometry args={[1.3, 1.6, 0.02]} /></mesh>
          {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.45 + (i % 4) * 0.3, 0.45 - Math.floor(i / 4) * 0.5, 0.02]} material={mat("blackPlastic", "#14161c", { transparent: true, opacity: q(xray) })}><boxGeometry args={[0.2, 0.2, 0.03]} /></mesh>)}
          <group position={[0.3, -0.5, 0.03]}>
            <mesh material={mat("brushed", "#c9ced8", { transparent: true, opacity: q(xray) })}><boxGeometry args={[0.18, 0.1, 0.05]} /></mesh>
            <mesh position={[0, 0, 0.03]} material={glow(TECH.amber, q(xray * (0.2 + 0.8 * crystal)))}><boxGeometry args={[0.14, 0.06, 0.01]} /></mesh>
          </group>
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ the city
/** A glass tower w × h × d with lit windows (`lit` 0..1, the floors lighting from the bottom up as it rises). */
export const Tower: React.FC<Group & { w?: number; h?: number; d?: number; lit?: number; seed?: string; tint?: string; flash?: number }> = ({ w = 4, h = 20, d = 4, lit = 0.6, seed = "t", tint = "#3b6aa0", flash = 0, ...g }) => {
  const tex = React.useMemo(() => canvasTexture(`L1821-tower-${seed}`, 256, 512, (c) => {
    c.fillStyle = "#0d1626"; c.fillRect(0, 0, 256, 512);
    for (let y = 8; y < 512; y += 22) for (let x = 8; x < 256; x += 30) {
      const on = rnd(seed, x * 7 + y) > 0.45;
      c.fillStyle = on ? `rgba(255,214,150,${0.5 + 0.5 * rnd(seed, x + y * 3)})` : "rgba(70,110,170,0.35)"; c.fillRect(x, y, 22, 14);
    }
  }), [seed]);
  return (
    <group {...g}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={q(0.15 + 0.85 * lit)} color={tint} roughness={0.15} metalness={0.6} />
      </mesh>
      {flash > 0.02 && <mesh position={[0, h / 2, d / 2 + 0.02]} material={glow("#dff3ff", q(0.6 * flash))}><planeGeometry args={[w, h]} /></mesh>}
    </group>
  );
};

/** A ruler of light a→b with tick marks every `step` (k 0..1 unrolls it from a). */
export const Ruler: React.FC<{ a: V3; b: V3; k?: number; color?: string; r?: number; ticks?: number }> = ({ a, b, k = 1, color = TECH.amber, r = 0.05, ticks = 12 }) => {
  if (k <= 0.01) return null;
  const e = lerpV(a, b, Math.min(1, k));
  return (
    <group>
      <Beam a={a} b={e} r={r} color={color} o={0.95} />
      {Array.from({ length: ticks }, (_, i) => (i + 1) / (ticks + 1)).filter((u) => u <= k).map((u, i) => (
        <mesh key={i} position={lerpV(a, b, u)} material={glow(color, 0.9)}><sphereGeometry args={[r * 1.9, 8, 6]} /></mesh>
      ))}
      <mesh position={e} material={glow("#ffffff", 1)}><sphereGeometry args={[r * 2.6, 10, 8]} /></mesh>
    </group>
  );
};

/** A red cross (two bars) facing +z, size s, drawn on over k. */
export const Cross: React.FC<Group & { k: number; s?: number; color?: string }> = ({ k, s = 1, color = RED, ...g }) => (k <= 0.02 ? null : (
  <group {...g} scale={q(0.6 + 0.4 * k)}>
    <mesh rotation-z={Math.PI / 4} material={glow(color, q(k))}><boxGeometry args={[s * 1.2, s * 0.16, 0.04]} /></mesh>
    <mesh rotation-z={-Math.PI / 4} material={glow(color, q(k))}><boxGeometry args={[s * 1.2, s * 0.16, 0.04]} /></mesh>
  </group>
));

/** A wave of signal a→b: beads strung along the line with a sine offset (`phase` moves it, `rate` its rhythm). */
export function wavePts(a: V3, b: V3, n: number, phase: number, amp = 0.15, rate = 6, side: V3 = [1, 0, 0]): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const s = Math.sin(u * rate * Math.PI * 2 - phase) * amp;
    const p = lerpV(a, b, u);
    return [p[0] + side[0] * s, p[1] + side[1] * s, p[2] + side[2] * s];
  });
}

/** Ground texture for a field or a pavement. */
export default GpsSat;

export const groundTex = (key: string, base: string) => grainTexture(`gnd-${key}`, base, 30, 2400, "rgba(255,255,255,0.12)", 1024, 1024, 0.5, 1.2, 4);

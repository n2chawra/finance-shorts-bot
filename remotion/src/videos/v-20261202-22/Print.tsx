// Print: "But dots on a grid look like any print. So how does a camera find it? He picked a pattern print hardly ever
// has." A desk of magazines, newspapers and flyers with a QR code among them (wide). "dots": the camera drifts over the
// pages; "grid": a flyer's dot grid looks like the code; "print": a scan line sweeps, red boxes flicker on false
// matches; "so": they jump from page to page; "camera" (medium): a phone hovers, searching; "find": it finds the code;
// "picked": its corner squares glow; "pattern" (close): a line crosses one and its runs light; "hardly"/"ever": no red
// box lights on the pages, only the three squares stay lit.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, glow, Label3D, mat, QRCode3D, qrFinderAt, rnd, Stage3D, TECH } from "../../three/index";
import { HeldPhone, WARM, k01 } from "./props";

type Page = { x: number; z: number; r: number; w: number; d: number; c: string };
const PAGES: Page[] = [
  { x: -1.6, z: -0.8, r: 0.2, w: 2.0, d: 2.7, c: "#efeadf" },
  { x: 1.5, z: -1.0, r: -0.15, w: 2.1, d: 2.8, c: "#e6e2d6" },
  { x: -1.4, z: 1.5, r: -0.3, w: 1.9, d: 2.5, c: "#f3efe4" },
  { x: 1.7, z: 1.6, r: 0.25, w: 1.8, d: 2.4, c: "#ebe5d8" },
];
const QR_AT: [number, number] = [0.1, 0.3];

/** A printed page lying flat: headline bars, text lines, a photo block and (on the first) a dot grid. */
const PrintedPage: React.FC<{ p: Page; i: number }> = ({ p, i }) => (
  <group position={[p.x, 0.32 + i * 0.004, p.z]} rotation-y={p.r}>
    <mesh material={mat("white", p.c, { roughness: 0.9 })}><boxGeometry args={[p.w, 0.01, p.d]} /></mesh>
    <mesh position={[-p.w * 0.1, 0.008, -p.d * 0.4]} material={mat("blackPlastic", "#1b1b1f")}><boxGeometry args={[p.w * 0.7, 0.004, 0.14]} /></mesh>
    <mesh position={[p.w * 0.2, 0.008, -p.d * 0.1]} material={mat("white", ["#5f86b0", "#b0705f", "#6f9b62", "#9b8a5f"][i]!)}><boxGeometry args={[p.w * 0.45, 0.004, p.d * 0.3]} /></mesh>
    {Array.from({ length: 9 }, (_, k) => (
      <mesh key={k} position={[-p.w * 0.25, 0.008, -p.d * 0.22 + k * 0.17]} material={mat("blackPlastic", "#3a3a40")}>
        <boxGeometry args={[p.w * (0.3 + 0.15 * rnd(`pg${i}`, k)), 0.003, 0.05]} />
      </mesh>
    ))}
    {i === 0 && Array.from({ length: 36 }, (_, k) => (
      <mesh key={`d${k}`} position={[-p.w * 0.3 + (k % 6) * 0.11, 0.009, p.d * 0.22 + Math.floor(k / 6) * 0.11]} material={mat("blackPlastic", "#1b1b1f")}>
        <boxGeometry args={[0.07, 0.003, 0.07]} />
      </mesh>
    ))}
  </group>
);

const Print: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const grid = m.at("grid", 14);
  const print = m.at("print", 30);
  const so = m.at("so", 40);
  const camera = m.at("camera", 56);
  const find = m.at("find", 64);
  const picked = m.at("picked", 80);
  const pattern = m.at("pattern", 92);
  const hardly = m.at("hardly", 104);
  const end = Math.max(m.end, hardly + 20);
  const keys = direct({}, [
    { at: 0, move: "fly", path: [[-3.5, 4.2, 4.5], [-1.5, 4.0, 4.8], [0.5, 4.1, 4.6]], look: [0, 0.3, 0], dur: Math.max(10, camera), fov: 40 },
    { at: camera, move: "push", look: [QR_AT[0], 0.35, QR_AT[1]], dir: [0.15, 0.9, 0.42], to: 3.6, dur: Math.max(10, pattern - camera) },
    { at: pattern, move: "push", look: [QR_AT[0] + qrFinderAt(0, 25, 1.1)[0], 0.35, QR_AT[1] - qrFinderAt(0, 25, 1.1)[1]], dir: [0.1, 0.95, 0.3], to: 1.8, dur: Math.max(10, end - pattern) },
  ]);
  // false matches: red boxes that hop over the pages from "print" until the code is found
  const falseOn = f >= print && f < find;
  const hop = Math.floor((f - print) / 7);
  const box = falseOn ? PAGES[hop % PAGES.length]! : null;
  const scanX = f >= print && f < find + 10 ? -3 + ((f - print) % 24) / 24 * 6 : null;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#07060a", near: 9, far: 22 }}>
        <Camera3D keys={keys} seed="v120222-print" />
        <Block size={[8, 0.3, 6]} preset="clay" color="#6b4a33" position={[0, 0.15, 0]} />
        {PAGES.map((pg, i) => <PrintedPage key={i} p={pg} i={i} />)}
        <QRCode3D size={1.1} rotation-x={-Math.PI / 2} rotation-z={0.15} position={[QR_AT[0], 0.36, QR_AT[1]]} finders={k01(f, picked, 8)} ratio={k01(f, pattern, 8)} seed="print" />
        {/* the dot grid on the first flyer glows on "grid": it looks like a code */}
        {f >= grid && f < print + 10 && (
          <mesh position={[PAGES[0]!.x - 0.2, 0.34, PAGES[0]!.z + 0.9]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.25 * k01(f, grid, 6))}>
            <planeGeometry args={[0.8, 0.8]} />
          </mesh>
        )}
        {box && (
          <group position={[box.x, 0.36, box.z]}>
            {[[0, 0.4, 0.8, 0.03], [0, -0.4, 0.8, 0.03], [0.4, 0, 0.03, 0.8], [-0.4, 0, 0.03, 0.8]].map(([x, z, w, d], k) => (
              <mesh key={k} position={[x!, 0, z!]} material={glow("#ff3b3b", 0.9)}><boxGeometry args={[w!, 0.01, d!]} /></mesh>
            ))}
          </group>
        )}
        {scanX !== null && <mesh position={[scanX, 0.4, 0]} material={glow("#ff3b3b", 0.6)}><boxGeometry args={[0.02, 0.01, 5]} /></mesh>}
        {f >= camera - 4 && <HeldPhone position={[QR_AT[0] + 2.6 - 1.2 * k01(f, camera, 12), 1.0, QR_AT[1] - 0.4]} beam={k01(f, find, 6)} tilt={0.25} />}
        <Label3D at={[QR_AT[0], 0.4, QR_AT[1]]} offset={[0.8, 0.8, 0.3]} text="only these match" start={hardly} end={end + 10} px={58} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Print;

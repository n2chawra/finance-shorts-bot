// Errand: "He built it in {fact1}. He'd started at {fact2}, a bookbinder's errand boy who read the books he bound."
// A bookbinder's shop by lamplight (medium): "built": a brass year plate on the counter shows the year; "He'd": the
// camera drifts down the counter; "started": Faraday's portrait drops in with his age on a tag; "bookbinder's"
// (wide): the press and the shelves of books light; "errand": a parcel of books slides along the counter; "read"
// (close): a book falls open, its pages turning; "books": more open along the shelf; "bound": the press closes.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, direct, FigLabel3D, glow, mat, rnd, Stage3D } from "../../three/index";
import { camAt, k01, q, WARM } from "./Parts";

type Params = { fig?: { year?: string; age?: string } };
const COLS = ["#7a2e22", "#2f4a6b", "#5a6b2f", "#6b4a2f", "#3a2f5a", "#8a6a2a"];

const Shelf: React.FC<{ y: number; open: number }> = ({ y, open }) => (
  <group position={[0, y, -1.6]}>
    <mesh position={[0, -0.05, 0]} material={mat("clay", "#4a301d")}><boxGeometry args={[6, 0.08, 0.6]} /></mesh>
    {Array.from({ length: 34 }, (_, i) => {
      const h = 0.45 + rnd("bk" + y, i) * 0.3;
      return (
        <mesh key={i} position={[-2.8 + i * 0.17, h / 2, 0]} material={mat("clay", COLS[i % COLS.length]!)}>
          <boxGeometry args={[0.14, h, 0.42 + (i < 34 * open ? 0.0 : 0)]} />
        </mesh>
      );
    })}
  </group>
);

const Book: React.FC<{ open: number; flip: number }> = ({ open, flip }) => (
  <group>
    <mesh position={[-0.32, 0.02, 0]} material={mat("clay", "#7a2e22")}><boxGeometry args={[0.62, 0.04, 0.85]} /></mesh>
    <group position={[0, 0.03, 0]} rotation-z={Math.PI * (1 - open)}>
      <mesh position={[0.32, 0, 0]} material={mat("clay", "#7a2e22")}><boxGeometry args={[0.62, 0.04, 0.85]} /></mesh>
    </group>
    {open > 0.9 && <mesh position={[-0.3, 0.05, 0]} rotation-x={-Math.PI / 2} material={mat("white", "#efe4c8")}><planeGeometry args={[0.56, 0.78]} /></mesh>}
    {open > 0.9 && <mesh position={[0.3, 0.05, 0]} rotation-x={-Math.PI / 2} material={mat("white", "#efe4c8")}><planeGeometry args={[0.56, 0.78]} /></mesh>}
    {open > 0.9 && (
      <group position={[0, 0.06, 0]} rotation-z={Math.PI * flip}>
        <mesh position={[0.28, 0, 0]} rotation-x={-Math.PI / 2} material={mat("white", "#f7eed6", { side: 2 })}><planeGeometry args={[0.54, 0.76]} /></mesh>
      </group>
    )}
  </group>
);

const Errand: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const built = m.at("built", 2);
  const started = m.at("started", 34);
  const binders = m.at("bookbinders", 46);
  const errand = m.at("errand", 56);
  const read = m.at("read", 72);
  const bound = m.at("bound", 92);
  const c = camAt(f, [
    { at: 0, pos: [1.2, 1.6, 3.0], look: [0.6, 0.8, 0], fov: 40 },
    { at: 57, pos: [0.9, 1.65, 3.1], look: [0.4, 0.9, -0.1], fov: 40, blend: 20 },
    { at: started, pos: [0.9, 1.5, 4.2], look: [0.6, 1.0, -0.6], fov: 40, blend: 20 },
    { at: binders, pos: [0, 2.4, 5.4], look: [-0.3, 1.1, -0.8], fov: 42 },
    { at: read, pos: [-1.2, 1.7, 1.6], look: [-1.4, 0.85, 0.2], fov: 40 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const drop = k01(f, started, 10);
  const press = k01(f, bound, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={1.05} dof={0} blur={0.6} shadowBox={5}
        overlay={f >= started ? (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
            <g transform={`translate(540, ${560 - 100 * (1 - drop)})`} opacity={drop}><Photo name="faraday" s={460} t={f / 30} /></g>
            {fig.age && f >= started + 4 && (
              <g opacity={k01(f, started + 4, 8)} transform={`translate(540, ${860 - 100 * (1 - drop)})`}>
                <line x1={0} y1={-40} x2={0} y2={-6} stroke="#c9a24a" strokeWidth={4} />
                <rect x={-150} y={-6} width={300} height={78} rx={14} fill="#f1e3c2" stroke="#8a6a2a" strokeWidth={4} />
                <text x={0} y={52} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={50} fill="#3a2410">{`Age ${fig.age}`}</text>
              </g>
            )}
          </svg>
        ) : undefined}>
        <Camera3D keys={keys} seed="v3022-errand" />
        {/* the shop: floor, back wall, shelves, a counter, the press */}
        <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#3b281a")}><planeGeometry args={[14, 10]} /></mesh>
        <mesh position={[0, 2.5, -2]} material={mat("clay", "#5a4330")}><boxGeometry args={[14, 5, 0.1]} /></mesh>
        <Shelf y={1.25} open={0} />
        <Shelf y={2.05} open={0} />
        <mesh position={[0, 0.4, 0.2]} material={mat("clay", "#6b4a2f")} castShadow><boxGeometry args={[4.4, 0.8, 1.1]} /></mesh>
        {/* the press: two posts, a beam, a screw and a plate that comes down on "bound" */}
        <group position={[1.7, 0.8, 0.2]}>
          {[-0.35, 0.35].map((x) => <mesh key={x} position={[x, 0.55, 0]} material={mat("clay", "#2b2b2b")}><boxGeometry args={[0.1, 1.1, 0.1]} /></mesh>)}
          <mesh position={[0, 1.1, 0]} material={mat("clay", "#2b2b2b")}><boxGeometry args={[0.9, 0.12, 0.2]} /></mesh>
          <mesh position={[0, 0.75 - 0.25 * press, 0]} material={mat("brushed", "#8a8f99")}><cylinderGeometry args={[0.04, 0.04, 0.6, 10]} /></mesh>
          <mesh position={[0, 0.42 - 0.25 * press, 0]} material={mat("clay", "#2b2b2b")}><boxGeometry args={[0.6, 0.06, 0.5]} /></mesh>
          <mesh position={[0, 0.08, 0]} material={mat("clay", "#2f4a6b")}><boxGeometry args={[0.5, 0.14, 0.42]} /></mesh>
        </group>
        {/* the year plate on the counter */}
        {/* the year on a brass plate on the press's base */}
        <mesh position={[1.7, 0.98, 0.43]} material={mat("gold", "#c9a24a")}><boxGeometry args={[0.8, 0.3, 0.03]} /></mesh>
        {f >= built && fig.year && <FigLabel3D fig={fig.year} at={[1.7, 0.98, 0.45]} start={built} count={0} face="front" height={0.2} color="#2a1a08" plate={false} />}
        {/* a parcel of books sliding along the counter */}
        <group position={[-1.6 + 1.2 * k01(f, errand, 16), 0.9, 0.3]}>
          {[0, 1, 2].map((i) => (
            <group key={i} position={[0, i * 0.09, 0]} rotation-y={(i - 1) * 0.08}>
              <mesh material={mat("clay", COLS[i]!)}><boxGeometry args={[0.5, 0.08, 0.36]} /></mesh>
              <mesh position={[0.02, 0, 0]} material={mat("white", "#efe4c8")}><boxGeometry args={[0.47, 0.06, 0.37]} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.14, 0]} material={mat("clay", "#b08a5a")}><boxGeometry args={[0.02, 0.3, 0.38]} /></mesh>
          <mesh position={[0, 0.14, 0]} material={mat("clay", "#b08a5a")}><boxGeometry args={[0.52, 0.3, 0.02]} /></mesh>
        </group>
        <group position={[-1.4, 0.82, 0.25]}>
          <Book open={k01(f, read, 12)} flip={((f - read) * 0.04) % 1} />
        </group>
        <mesh position={[-1.8, 2.2, 1.2]} material={glow("#ffd59a", q(0.9))}><sphereGeometry args={[0.1, 12, 12]} /></mesh>
        <pointLight position={[-1.8, 2.2, 1.2]} intensity={6} color="#ffc47a" distance={9} />
        <pointLight position={[1.6, 2.4, 1.6]} intensity={3} color="#ffc47a" distance={8} />
        <ambientLight intensity={0.3} color="#ffd9b0" />
      </Stage3D>
    </Freeze>
  );
};
export default Errand;

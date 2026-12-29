// Bench: a watchmaker's bench at night. The hand-wound chronograph movement stands opened from the back in a brass
// holder above a green bench mat, its crown at the left, the finished watch lying dial-up beside it, a loupe, tweezers
// and a parts tray under a warm lamp. The movement moves from the beat's moments (acts.tsx: wind, run, slow, explode,
// assemble, lift, release, the parts by name); this place's own actions: flip (the movement turns over to its dial),
// loupe (the loupe swings in over the crown), tweezers (the tweezers come down to the barrel), arrow (a turning arrow
// round the crown), ask (a question mark), hero (the finished watch on the mat turns up toward the camera), tray (the
// parts tray slides forward), lamp (the lamp head dips).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, WARM, type Anchor } from "./kit";
import { Ask, bump, Loupe, TurnArrow, Tweezers, watchState } from "./acts";
import { GILT, GOLD, Movement, P, STEELC, Watch } from "./watch";

const Y = 3.6; // the movement's centre height

const Bench: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has } = b;
  const s = watchState(b, { coil: 0.35, caseK: 1 });
  const flip = has("flip") ? k("flip", 30) : 0;
  const loupe = k("loupe", 20), tw = k("tweezers", 22), arrow = k("arrow", 16), ask = k("ask", 12);
  const hero = k("hero", 24), tray = k("tray", 20);
  const lamp = has("lamp") ? 0.35 * bump(b, "lamp", 40) : 0;
  const at = (a: [number, number], z = 0.6): V3 => [a[0], Y + a[1], z];
  const anchors: Record<string, Anchor> = {
    watch: { look: [0, Y, 0.4], dir: [0.18, 0.12, 1], d: 11 },
    crown: { look: [-2.4, Y + 0.8, 0.4], dir: [-0.3, 0.15, 1], d: 8.5 },
    barrel: { look: at(P.barrel), dir: [-0.2, 0.25, 1], d: 7 },
    train: { look: at(P.centre), dir: [0.1, 0.2, 1], d: 7.5 },
    balance: { look: at(P.balance, 1), dir: [0.3, 0.2, 1], d: 6 },
    escape: { look: at(P.escape), dir: [0.35, 0.1, 1], d: 5.5 },
    side: { look: [0, Y, 1.5], dir: [1, 0.25, 0.55], d: 12 },
    hero: { look: [6.2, 0.6, 2.2], dir: [0.15, 0.9, 0.6], d: 8 },
    bench: { look: [1.5, 2.2, 0.5], dir: [0.25, 0.3, 1], d: 17 },
  };
  const pos = (n: string): V3 => {
    const a = anchors[n]?.look ?? [0, Y, 0];
    const lift = 5.6 * (s.explode ?? 0);
    return n === "crown" ? [P.crown[0] - 0.6, Y + P.crown[1] + 0.9, 0.6 + lift] : n === "hero" ? [a[0] - 1.5, a[1] + 2.2, a[2]] : [a[0] + 0.3, a[1] + 0.5, a[2] + 0.5 + lift];
  };
  const signP: V3 = [-6.2, 6.4, -2.2];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="bench" backdrop={WARM} bloom={1.1} fov={36}
      dust={{ c: [0, 3, 0], r0: 6, r1: 20, size: 0.06, color: "#ffd9a8" }}>
      <Focus at={anchors.watch!.look} range={6} />
      <directionalLight position={[-6, 12, 10]} intensity={1.2} />
      <pointLight position={[-3, 9, 5]} intensity={2.4} distance={22} color="#ffe2b8" />
      <pointLight position={[6, 4, 6]} intensity={1.2} distance={20} color="#cfe6ff" />
      {/* the bench: walnut top, green leather mat, the back wall's pegboard of tools */}
      <mesh position={[0, -0.25, 0]}><BevelGeometry args={[26, 0.5, 9]} /><Grain k="bench" c="#4a2f1c" /></mesh>
      <mesh position={[1.5, 0.03, 1]} material={mat("rubber", "#1f5a43")}><BevelGeometry args={[15, 0.06, 6]} /></mesh>
      <mesh position={[0, 5, -3.8]}><BevelGeometry args={[26, 11, 0.2]} /><Grain k="wall" c="#2c2622" /></mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-10 + i * 2.4, 8.6, -3.6]} rotation-z={0.04 * (i % 3 - 1)} material={mat("brushed", i % 2 ? STEELC : "#8d6a3a")}><BevelGeometry args={[0.16, 2.2, 0.12]} /></mesh>
      ))}
      {/* the brass holder under the movement */}
      <mesh position={[0, 0.25, 0]} material={mat("brushed", GILT)}><cylinderGeometry args={[1.8, 2.1, 0.4, 40]} /></mesh>
      <mesh position={[0, 0.5, 0]} material={mat("brushed", GILT)}><BevelGeometry args={[0.5, 0.4 + 0.2, 0.5]} /></mesh>
      <mesh position={[0, Y - 3.15, -0.2]} material={mat("brushed", GOLD)}><BevelGeometry args={[1.2, 0.5, 0.6]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        <group position={[0, Y, 0]} rotation-y={Math.PI * flip + 0.06 * Math.sin(f * 0.01)}>
          <Movement s={s} dial={flip > 0.02} />
        </group>
      </Hit>
      <TurnArrow k={arrow} r={0.75} position={[P.crown[0] - 0.1, Y + P.crown[1], 0.9]} />
      {/* the finished watch on the mat, dial up */}
      <group position={[6.2, 0.35 + 1.2 * hero, 2.2]} rotation-x={-Math.PI / 2 + 0.9 * hero} rotation-z={0.35 - 0.3 * hero} scale={0.55}>
        <Watch s={{ ...s, hl: {} }} />
      </group>
      {/* the loupe and the tweezers */}
      <group position={[-4.6 + 1.4 * loupe, 1.0 + 3.2 * loupe, 2.6 - 0.8 * loupe]} rotation-x={-0.2 + 1.2 * loupe} rotation-z={0.5 - 0.5 * loupe}>
        <Loupe k={loupe} />
      </group>
      <group position={[-6 + 4.2 * tw, 0.2 + 4.1 * tw, 3 - 1.6 * tw]} rotation-z={-0.2 - 0.5 * tw} rotation-y={0.6}>
        <Tweezers open={0.25 - 0.2 * tw} />
      </group>
      {/* the parts tray */}
      <group position={[-6.5, 0.2, 2.2 + 1.2 * tray]}>
        <mesh material={mat("white", "#3a3f48")}><BevelGeometry args={[3, 0.25, 2]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[-1.1 + (i % 4) * 0.72, 0.2, -0.45 + Math.floor(i / 4) * 0.9]} rotation-x={Math.PI / 2} material={mat("brushed", i % 3 ? GOLD : STEELC)}><cylinderGeometry args={[0.2 + 0.04 * (i % 3), 0.2 + 0.04 * (i % 3), 0.04, 18]} /></mesh>
        ))}
      </group>
      {/* the lamp */}
      <group position={[-8.5, 0, -1.5]}>
        <mesh position={[0, 3, 0]} material={mat("brushed", "#3a3a3a")}><cylinderGeometry args={[0.08, 0.08, 6, 10]} /></mesh>
        <group position={[0, 6, 0]} rotation-z={-0.9 - lamp}>
          <mesh position={[0, 1.2, 0]} material={mat("brushed", "#2f3a33")}><cylinderGeometry args={[0.6, 0.2, 0.9, 20, 1, true]} /></mesh>
          <mesh position={[0, 0.9, 0]} material={glow("#ffe7b8", 0.9)}><sphereGeometry args={[0.28, 14, 10]} /></mesh>
        </group>
      </group>
      <Ask k={ask} at={[3.4, Y + 2.8, 1.2]} />
      <mesh position={[0, -0.4, 0]} material={glow(TECH.white, q(0.02))}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={4.2} h={1.0} />
      <Words b={b} pos={pos} px={52} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.46} />
    </Shot>
  );
};
export default Bench;

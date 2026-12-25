// Size: "They have to swing. At {fact1} feet, hauling wartime freight from Ogden to Cheyenne, one stiff frame couldn't
// take those curves."
// The high plains at dusk, the engine stopped side-on on a straight, the line curving away ahead. "have": the camera
// glides back along its side from the pilot toward the cab while a yellow surveyor's tape unreels with it; "swing": the
// front engine lights blue and twitches on its pin. "At": a dimension line draws out along the whole engine and tender,
// the length on its card; "feet": the camera pulls out wide to all of it. "wartime": loaded flatcars roll in
// and couple on behind the tender. "Ogden" / "Cheyenne": the two ends of the route board light, the line between them
// winding. "stiff" (medium on the curve ahead): a glass copy of the engine with one rigid frame rolls into the curve;
// "curves": its front end runs wide off the outside rail and it stops, red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, DimensionCallout, Focus, GreenHighlight, Label3D, mat, rnd, Stage3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { BB, BigBoy, TRACK } from "../../three/BigBoy";
import { routePoint, routePose, RouteTrack } from "../../three/BigBoyRoute";
import { Freeze } from "remotion";
import { camKeys, IllTag, k01, out3, place, Punch, pulse, route } from "./props";

type Params = { fig?: { length?: string } };
const R = route(40);
const S_LOCO = -60;

/** The route board: OGDEN at the left, CHEYENNE at the right, a winding line drawing between them. */
const RouteBoard: React.FC<{ a: number; b: number; line: number }> = ({ a, b, line }) => {
  if (a <= 0.01) return null;
  const d = "M 60 70 C 160 10, 220 130, 320 70 S 470 20, 540 80 S 640 120, 700 70";
  return (
    <div style={{ position: "absolute", top: 470, left: 90, width: 760, height: 150, opacity: Math.min(1, a * 2) }}>
      <svg width={760} height={150} style={{ position: "absolute", inset: 0 }}>
        <path d={d} stroke="rgba(255,255,255,0.25)" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={d} stroke={TECH.amber} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
        <circle cx={60} cy={70} r={16} fill={a > 0.5 ? TECH.amber : "#888"} />
        <circle cx={700} cy={70} r={16} fill={b > 0.5 ? TECH.amber : "#888"} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 100, fontFamily: "Poppins, sans-serif", fontSize: 48, fontWeight: 800, color: "#fff", opacity: 0.4 + 0.6 * a, textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>OGDEN</div>
      <div style={{ position: "absolute", right: -40, top: 100, fontFamily: "Poppins, sans-serif", fontSize: 48, fontWeight: 800, color: "#fff", opacity: b > 0.01 ? 0.4 + 0.6 * b : 0, textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>CHEYENNE</div>
    </div>
  );
};

/** Sagebrush, stones and far mesas on the plain. World coordinates. */
const Plains: React.FC = () => {
  const ground = mat("clay", "#7a6248", { roughness: 1 });
  const sage = mat("clay", "#6f7a5e", { roughness: 1 });
  const mesa = mat("clay", "#5a3f3a", { roughness: 1 });
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 140; i++) {
    const s = -95 + i * 1.3;
    const sd = rnd("bbp", i) < 0.5 ? -1 : 1;
    const lat = sd * (4.5 + rnd("bbq", i) * 30);
    const pt = routePoint(s, lat, TRACK.base, R);
    const sz = 0.35 + 0.6 * rnd("bbr", i);
    out.push(<mesh key={i} position={[pt[0], pt[1] + sz * 0.4, pt[2]]} scale={[sz * 1.3, sz * 0.8, sz]} material={sage} castShadow><icosahedronGeometry args={[1, 0]} /></mesh>);
  }
  return (
    <group>
      <mesh position={[-20, TRACK.base - 0.01, 0]} rotation-x={-Math.PI / 2} material={ground} receiveShadow><planeGeometry args={[500, 500]} /></mesh>
      {out}
      {[[-60, -120, 40, 18], [10, -140, 60, 26], [70, -110, 30, 14]].map(([x, z, w, h], i) => (
        <mesh key={`m${i}`} position={[x!, TRACK.base + h! / 2, z!]} material={mesa}><boxGeometry args={[w!, h!, 30]} /></mesh>
      ))}
    </group>
  );
};

const Size: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const have = m.at("have", 8);
  const swingW = m.at("swing", 22);
  const atW = m.at("at", 50);
  const feet = m.at("feet", 79);
  const wartime = m.at("wartime", 60);
  const ogden = m.at("ogden", 90);
  const cheyenne = m.at("cheyenne", 110);
  const stiff = m.at("stiff", 140);
  const curves = m.at("curves", 175);
  const pl = place(S_LOCO, R);
  // the rigid copy: rolls from the straight into the curve, its frame held straight; stops on "curves"
  // it is already rolling when the camera lands on "stiff" (2026-12-25 animator: the frame was empty for half a second),
  // and its rear end is well into the curve by "curves", so its straight nose hangs far out past the outside rail
  const gS = -22 + 28 * out3(k01(f, stiff - 16, Math.max(12, curves - stiff + 16), (x) => x));
  const gp = routePose(gS, R);
  const runWide = k01(f, curves - 8, 14);
  const red = f >= curves - 4;
  const pos: V3 = [pl.position[0], 0, pl.position[2]];
  const ghostAt: V3 = [gp.x, 0.25 * runWide, gp.z];
  const nose = (x: number): V3 => [ghostAt[0] + x * Math.cos(gp.yaw), 1.4, ghostAt[2] - x * Math.sin(gp.yaw)];
  const A: Record<string, CamAnchor> = {
    front: { look: [pos[0] + 12, 2.2, 0], dir: [0.55, 0.22, 1], d: 24 },
    cab: { look: [pos[0] - 3, 2.4, 0], dir: [0.35, 0.22, 1], d: 24 },
    hero: { look: [pos[0] - 4, 2.5, 0], dir: [0.42, 0.34, 1], d: 34 },
    ghost: { look: [nose(9)[0], 1.5, nose(9)[2]], dir: [0.12, 1, 0.7], d: 32 },
  };
  const tape = k01(f, have, Math.max(10, feet - have));
  const cars = k01(f, wartime, 18, out3);
  const flat = mat("clay", "#3b2f27", { roughness: 0.9 });
  const crate = mat("clay", "#6b5a3a", { roughness: 0.9 });
  const tarp = mat("clay", "#4a5a3a", { roughness: 0.95 });
  const tapeM = mat("glossy", "#ffd23a", { emissive: "#ffb000", emissiveIntensity: 0.3 });
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#2a3a66", bottom: "#d98a5a", glow: "rgba(255,170,110,0.3)" }} floor={false} shadowBox={40} keyFrom={[-30, 14, 26]} light={0.75} bloom={0.6} dof={0.25} blur={0.5}
        fog={{ color: "#c98a6a", near: 60, far: 260 }} grade="day"
        overlay={<><IllTag top={160} /><SourceLine p={p} y={300} /><RouteBoard a={k01(f, ogden, 10)} b={k01(f, cheyenne, 10)} line={k01(f, ogden + 4, Math.max(10, cheyenne - ogden))} /></>}>
        <directionalLight position={[-40, 10, 30]} intensity={2.2} color="#ffa66a" />
        <hemisphereLight args={["#9fb3e0", "#4a3626", 0.6]} />
        <Camera3D keys={camKeys(p, A)} seed="v2521-size" />
        <Focus at={f < stiff ? A.hero!.look : A.ghost!.look} range={30} />
        <Plains />
        <RouteTrack route={R} glowSeg={(i) => (i === 1 ? (red ? 1 : 0.35 * k01(f, stiff, 10)) : 0)} />
        <group position={pos} rotation={pl.rotation}>
          <Punch f={f} hit={[swingW, feet]} at={[0, 1.5, 0]} amount={0.02}>
            {/* "swing": the front engine lights blue and twitches on its pin */}
            <BigBoy swing={0.05 * Math.sin((f - swingW) / 3) * pulse(f, swingW + 9, 9)} split={0.8 * k01(f, swingW, 8) * (1 - k01(f, feet, 10))} f={f} smoke={0.3} steam={0.5} headlight={0.8} />
          </Punch>
          {/* the surveyor's tape on the ballast beside it, unreeling from the pilot back */}
          <mesh position={[BB.pilot + 4.4 - (40 * tape) / 2, 0.05, 2.1]} material={tapeM}><boxGeometry args={[Math.max(0.01, 40 * tape), 0.02, 0.12]} /></mesh>
          {/* wartime freight: loaded flatcars rolling in behind the tender */}
          {[0, 1, 2].map((i) => {
            const x = -33 - i * 16.5 - 60 * (1 - cars);
            return (
              <group key={i} position={[x, 0, 0]}>
                <mesh position={[0, 1.2, 0]} material={flat} castShadow><boxGeometry args={[15.6, 0.4, 3]} /></mesh>
                {[-1, 1].map((w) => <mesh key={w} position={[w * 5.5, 0.45, 0]} material={flat}><boxGeometry args={[2.4, 0.8, 2.6]} /></mesh>)}
                <mesh position={[-3.2, 2.4, 0]} material={i === 1 ? tarp : crate} castShadow><boxGeometry args={[6, 2, 2.8]} /></mesh>
                <mesh position={[3.6, 2.1, 0]} material={crate} castShadow><boxGeometry args={[5, 1.4, 2.8]} /></mesh>
              </group>
            );
          })}
          {fig.length && (
            <DimensionCallout a={[BB.pilot + 4.4, 5.6, 0]} b={[BB.tender.x1, 5.6, 0]} at={atW} text={fig.length} sub="FEET LONG" offset={[2, -7, 4]} px={70} color={TECH.amber} f={f} />
          )}
        </group>
        {/* the rigid copy rolling into the curve */}
        {f >= stiff - 34 && (
          <group position={ghostAt} rotation-y={gp.yaw} rotation-x={-0.03 * runWide}>
            <Punch f={f} hit={[curves]} at={[6, 1.5, 0]} amount={0.04}>
            <GreenHighlight at={stiff - 34} hold={9999} color={red ? "#ff4a3d" : "#9fd8ff"} tint={0.75} f={f}>
              <BigBoy swing={0} f={f} tender={false} headlight={0.6} />
            </GreenHighlight>
            </Punch>
            <Label3D at={[12, 4, 0]} offset={[1.5, 2.2, 2]} text={red ? "OFF THE RAILS" : "ONE STIFF FRAME"} start={stiff + 2} px={56} color={red ? "#ff6a5a" : "#bfe9ff"} />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Size;

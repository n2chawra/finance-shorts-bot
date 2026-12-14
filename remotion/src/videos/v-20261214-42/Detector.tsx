// Detector (flat, the satellite-atlas look): how a trackside hot-box detector works and what the three on the line
// read. Illustrations; no reading is a figure (the bars only show under or over the alarm line). Modes (params.mode):
//   how    a section beside the rail: the rail and the detector box draw on "Trackside", the sensor's beam fans up on
//          "sensors", a wheel rolls over it on "passing" with its bearing lighting the beam, the thermometer bar beside
//          it climbs toward the red ALARM line on "alarm", and the line flashes on "line";
//   route  the line through eastern Ohio from above at night: the glowing car passes the first post on "Two" (its bar
//          rises amber), the second on "heating" (higher, still under), UNDER THE LINE on "under", the third on "third"
//          (its bar shoots past the line), its lamp flashes and ALARM stamps on "alarm", EAST PALESTINE on "Palestine".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ClockCtx } from "../../flat/life";
import { AMBER, Chip, Grid, ICE, INK, k01, moments, punch, ramp, RED, sm, StampHtml, TypeText } from "./ui";

type Params = { mode?: string };
type Cam = { f: number; z: number; cx: number; cy: number };
function camAt(t: number, keys: Cam[]): Cam {
  let a = keys[0]!;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t < b.f) {
      const u = sm((t - a.f) / Math.max(1, b.f - a.f));
      return { f: t, z: a.z + (b.z - a.z) * u, cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u };
    }
    a = b;
  }
  return a;
}

/** a thermometer bar: `v` 0..1 of its height, the alarm line at `line`; over the line it turns red */
const Bar: React.FC<{ x: number; y: number; w: number; h: number; v: number; line: number; flash?: number }> = ({ x, y, w, h, v, line, flash = 0 }) => {
  const over = v > line;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill="#0c1218" stroke={INK} strokeWidth={4} />
      <rect x={x + 6} y={y + h - 6 - (h - 12) * k01(v)} width={w - 12} height={(h - 12) * k01(v)} rx={(w - 12) / 2} fill={over ? RED : AMBER} />
      <line x1={x - 18} y1={y + h - h * line} x2={x + w + 18} y2={y + h - h * line} stroke={RED} strokeWidth={6 + 6 * flash} strokeDasharray={flash > 0.1 ? undefined : "12 8"} />
    </g>
  );
};

const Detector: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "how";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);

  if (mode === "how") {
    const tr = e("Trackside"), se = e("sensors"), pa = e("passing"), al = e("alarm"), li = e("line");
    const cam = camAt(t, [{ f: 0, z: 1.05, cx: 540, cy: 860 }, { f: se - 2, z: 1.05, cx: 540, cy: 860 }, { f: se + 14, z: 1.22, cx: 500, cy: 900 }, { f: al - 2, z: 1.22, cx: 500, cy: 900 }, { f: al + 14, z: 1.05, cx: 560, cy: 820 }, { f: end + 10, z: 1.05, cx: 560, cy: 820 }]);
    const draw = ramp(t, Math.min(tr, 2), 14);
    const beam = ramp(t, se, 10);
    const roll = sm(k01((t - Math.min(se, pa - 20)) / Math.max(20, pa + 10 - Math.min(se, pa - 20))));
    const wx = 120 + 330 * roll; // the wheel's centre rolls to x 450 (over the sensor) by just after "passing"
    const over = Math.max(0, 1 - Math.abs(wx - 450) / 120);
    const bar = 0.15 + 0.4 * ramp(t, pa, 14) + 0.25 * ramp(t, al, 18);
    const flash = punch(t, li) + (t > li ? 0.4 * punch(t, li + 16) : 0);
    return (
      <Grid t={t} zoom={cam.z} cx={cam.cx} cy={cam.cy} tag="principle"
        html={<Chip t={t} at={-60} text="HOT-BOX DETECTOR · HOW IT WORKS" top={300} size={44} />}>
        <ClockCtx.Provider value={{ t, fps: 30 }}>
          {/* night sky, a tree line and the hopper car riding on the wheel */}
          <rect x={-200} y={200} width={1480} height={780} fill="#0d1626" />
          {Array.from({ length: 30 }, (_, i) => <circle key={`s${i}`} cx={-150 + ((i * 97) % 1400)} cy={260 + ((i * 53) % 260)} r={2 + (i % 3)} fill="#dfe8ff" opacity={0.6} />)}
          {Array.from({ length: 14 }, (_, i) => <path key={`tr${i}`} d={`M ${-180 + i * 105} 980 l 50 -${150 + (i % 4) * 40} l 50 ${150 + (i % 4) * 40} Z`} fill="#142019" />)}
          <g transform={`translate(${wx - 450} 0)`}>
            <path d="M 110 560 L 790 560 L 820 760 L 80 760 Z" fill="#9da3a6" stroke="#5a6066" strokeWidth={5} />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={130 + i * 78} y={570} width={10} height={180} fill="#7f8589" />)}
            <path d="M 220 760 L 300 840 L 380 760 Z M 520 760 L 600 840 L 680 760 Z" fill="#7f8589" />
            <circle cx={780} cy={860} r={86} fill="#2c3036" stroke="#9aa3ab" strokeWidth={6} />
          </g>
          {/* ballast, sleepers and the rail in section */}
          <g opacity={draw}>
            <rect x={-200} y={1010} width={1480} height={220} fill="#3a3530" />
            {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-180 + i * 95} y={1000} width={60} height={26} fill="#5a4636" />)}
            <rect x={-200} y={970} width={1480} height={34} fill="#9aa3ab" stroke="#3a4048" strokeWidth={3} />
          </g>
          {/* the detector box on the sleeper and its beam */}
          <Alive x={450} y={1040} hit={se} idle={0.3}>
            <rect x={400} y={1010} width={100} height={60} rx={8} fill="#c9a23a" stroke="#1a1d21" strokeWidth={4} opacity={draw} />
          </Alive>
          {beam > 0 && <path d={`M 450 1010 L ${370} ${700} L ${530} ${700} Z`} fill="#7fe0ff" opacity={(0.25 + 0.45 * over) * beam} />}
          <TypeText x={450} y={1140} t={t} at={tr} text="DETECTOR" size={48} anchor="middle" color={AMBER} />
          {/* the wheel rolling over it, its bearing at the hub */}
          <Alive x={wx} y={860} hit={pa} idle={0.2}>
            <g transform={`rotate(${roll * 300} ${wx} 860)`}>
              <circle cx={wx} cy={860} r={110} fill="#2c3036" stroke="#9aa3ab" strokeWidth={8} />
              {[0, 60, 120].map((a) => <line key={a} x1={wx - 100 * Math.cos((a * Math.PI) / 180)} y1={860 - 100 * Math.sin((a * Math.PI) / 180)} x2={wx + 100 * Math.cos((a * Math.PI) / 180)} y2={860 + 100 * Math.sin((a * Math.PI) / 180)} stroke="#4a515b" strokeWidth={6} />)}
            </g>
            <circle cx={wx} cy={860} r={34} fill={AMBER} stroke="#ffd27a" strokeWidth={5} />
          </Alive>
          {over > 0.2 && <circle cx={wx} cy={860} r={60 + 20 * over} fill="none" stroke="#7fe0ff" strokeWidth={5} opacity={over} />}
          <TypeText x={wx - 130} y={875} t={t} at={pa} text="BEARING" size={46} anchor="end" color={AMBER} />
          {/* the thermometer bar and the alarm line */}
          <Alive x={876} y={510} hit={al} idle={0.3}>
            <Bar x={840} y={300} w={72} h={420} v={bar * ramp(t, se, 12)} line={0.82} flash={flash} />
          </Alive>
          <TypeText x={820} y={372} t={t} at={li} text="ALARM" size={48} anchor="end" color={RED} />
          <TypeText x={876} y={780} t={t} at={se} text="HEAT" size={46} anchor="middle" color={ICE} />
        </ClockCtx.Provider>
      </Grid>
    );
  }

  // route: the line from above
  const two = e("Two"), he = e("heating"), un = e("under"), th = e("third"), al = e("alarm"), pal = e("Palestine");
  const A: [number, number] = [120, 1260], Bp: [number, number] = [920, 470];
  const at = (u: number): [number, number] => [A[0] + (Bp[0] - A[0]) * u, A[1] + (Bp[1] - A[1]) * u];
  const posts = [0.18, 0.47, 0.84];
  const reach = [two, he, th];
  // the car's position along the line: at each post on its word
  const keysU: [number, number][] = [[0, 0.05], [two, posts[0]!], [he, posts[1]!], [th, posts[2]!], [end, 0.9]];
  let u = 0.05;
  for (let i = 1; i < keysU.length; i++) {
    const [f0, u0] = keysU[i - 1]!, [f1, u1] = keysU[i]!;
    if (t <= f1) { u = u0 + (u1 - u0) * sm(k01((t - f0) / Math.max(1, f1 - f0))); break; }
    u = u1;
  }
  const car = at(u);
  const P3 = at(posts[2]!);
  const cam = camAt(t, [{ f: 0, z: 1.12, cx: 520, cy: 880 }, { f: th - 2, z: 1.12, cx: 520, cy: 880 }, { f: th + 16, z: 1.18, cx: 640, cy: 760 }, { f: pal - 2, z: 1.15, cx: 640, cy: 760 }, { f: pal + 14, z: 1.28, cx: P3[0] - 120, cy: P3[1] + 40 }, { f: end + 10, z: 1.28, cx: P3[0] - 120, cy: P3[1] + 40 }]);
  const vals = [0.5, 0.72, 1.0];
  const flash = t >= al ? (Math.floor((t - al) / 6) % 2 === 0 ? 1 : 0) : 0;
  return (
    <Grid t={t} zoom={cam.z} cx={cam.cx} cy={cam.cy} tag="principle"
      html={
        <>
          <Chip t={t} at={-60} text="THE LINE THROUGH EASTERN OHIO" top={300} size={44} />
          <Chip t={t} at={un} text="UNDER THE ALARM LINE" top={385} size={46} color={AMBER} border={AMBER} />
          <StampHtml t={t} at={al} text="ALARM" x={540 + (420 - cam.cx) * cam.z} y={960 + (470 - cam.cy) * cam.z} size={86} color={RED} rot={-8} />
        </>
      }>
      <ClockCtx.Provider value={{ t, fps: 30 }}>
        {/* fields, a river and the town from above */}
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={-150 + (i % 5) * 270} y={260 + Math.floor(i / 5) * 400} width={240} height={360} rx={10} fill={i % 3 === 0 ? "#3a5232" : i % 3 === 1 ? "#4a6238" : "#2f4529"} opacity={0.95} />
        ))}
        <path d="M -100 500 C 200 620, 300 900, 600 1000 S 1000 1300, 1200 1250" stroke="#1d3b5a" strokeWidth={34} fill="none" />
        {Array.from({ length: 16 }, (_, i) => <rect key={`h${i}`} x={700 + (i % 4) * 60} y={380 + Math.floor(i / 4) * 60} width={46} height={46} fill="#3a3f46" stroke="#5a616b" strokeWidth={2} />)}
        {/* the rail line */}
        <line x1={A[0]} y1={A[1]} x2={Bp[0]} y2={Bp[1]} stroke="#e3e7ea" strokeWidth={18} />
        <line x1={A[0]} y1={A[1]} x2={Bp[0]} y2={Bp[1]} stroke="#3a3f46" strokeWidth={4} strokeDasharray="14 14" />
        {/* the three posts and their bars */}
        {posts.map((pu, i) => {
          const [x, y] = at(pu);
          const hit = reach[i]!;
          const v = vals[i]! * ramp(t, hit, 16);
          return (
            <Alive key={i} x={x} y={y} hit={hit} idle={0.25}>
              <circle cx={x} cy={y} r={28} fill={i === 2 && flash ? RED : "#c9a23a"} stroke="#1a1d21" strokeWidth={4} />
              <Bar x={x - 130} y={y - 300} w={62} h={260} v={v} line={0.85} flash={i === 2 ? punch(t, al) : 0} />
            </Alive>
          );
        })}
        {/* the glowing car riding the line */}
        <Alive x={car[0]} y={car[1]} hit={th} idle={0.3}>
          <rect x={car[0] - 30} y={car[1] - 14} width={60} height={28} rx={6} fill="#9da3a6" transform={`rotate(-44 ${car[0]} ${car[1]})`} />
          <circle cx={car[0]} cy={car[1]} r={16 + 4 * Math.sin(t / 4)} fill="#ff7a2a" opacity={0.9} />
          <circle cx={car[0]} cy={car[1]} r={40} fill="#ff7a2a" opacity={0.25} />
        </Alive>
        <TypeText x={P3[0] - 10} y={P3[1] + 95} t={t} at={pal} text="EAST PALESTINE" size={44} anchor="middle" color={AMBER} />
      </ClockCtx.Provider>
    </Grid>
  );
};
export default Detector;

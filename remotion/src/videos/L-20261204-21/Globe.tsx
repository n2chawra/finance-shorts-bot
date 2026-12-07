// Globe: the Earth from space, the Atlantic facing us; MAREA glows alone, then the world's other sea cables draw on
// (illustrative routes between real coasts, not exact tracks). Actions: earth, marea, pulse, others, pull (MAREA is
// one of many), atl, pac, count, rest, planned (the cables), landings, unroll, wind (their length), flood, sat,
// compare, stream, atlantic (cables, not satellites), break, anchor, red, reroute, ship, mend (a break, rerouted).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, GlowLine, TECH, type V3 } from "../../three/index";
import { CableRoute, Globe as Earth, Landing, ll, PLANNED, ROUTES, routeAt, type Route } from "./sea";
import { q, Satellite, Shot, Stars, useBeat, Words, type Anchor } from "./kit";

const MAREA: Route = [[36.85, -75.98], [38.6, -55], [40.4, -40], [42.2, -25], [43.38, -2.98]];
const SPACE = { top: "#050a18", bottom: "#000000", glow: "rgba(80,140,255,0.10)" };
const TURN = 0.7, TILT = 0.45;
/** a point on the turned, tilted globe */
const onGlobe = (v: V3): V3 => {
  const c = Math.cos(TURN), s = Math.sin(TURN);
  const x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c;
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  return [x, v[1] * ct - z * st, v[1] * st + z * ct];
};

const Globe: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const id = p.beat.id;
  const allOn = id === "w_km" || id === "w_most" || id === "w_break" ? 1 : 0;
  const anchors: Record<string, Anchor> = {
    earth: { look: [0.25, 0, 0], dir: [0, 0.15, 1], d: 2.3 },
    atlantic: { look: [0, 0.45, 0.6], dir: [0, 0.2, 1], d: 3.1 },
    plate: { look: [0.6, 0.2, 0.4], dir: [0, 0.15, 1], d: 4.2 },
    sat: { look: [0.2, 0.6, 0], dir: [0, 0.3, 1], d: 3.6 },
  };
  const pos = (on: string): V3 => on === "plate" ? [0.95, -0.35, 0.75] : [1.1, 0.3, 0.6];
  const atl = ROUTES.slice(0, 3), pac = ROUTES.slice(3, 6), rest = ROUTES.slice(6);
  const lineK = (name: string, i: number) => allOn || id === "payoff" ? 1 : has(name) ? k(name, 18 + i * 5) : id === "turn" && name === "atl" ? k("others", 18 + i * 5) : 0;
  const pulse = has("pulse") && f >= at("pulse") ? 0.75 + 0.25 * Math.sin(f * 0.25) : 1;
  const broken = has("break") && f >= at("break") && !(has("mend") && f >= at("mend"));
  const spin = 0.0008 * f;
  // the cables' length: one long line winding round the Earth
  const helix = React.useMemo(() => { const out: V3[] = []; for (let i = 0; i <= 600; i++) { const t = i / 600, a = t * Math.PI * 2 * 9; out.push([1.18 * Math.cos(a) * Math.sqrt(1 - (2 * t - 1) ** 2 * 0.8), 1.1 * (2 * t - 1), 1.18 * Math.sin(a) * Math.sqrt(1 - (2 * t - 1) ** 2 * 0.8)]); } return out; }, []);
  const shipU = hot("ship", 40);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="globe" backdrop={SPACE} floor={false} bloom={1.15} light={0.6}>
      <Stars n={160} r={30} bright={0.7} seed="L0421-space" />
      <directionalLight position={[-4, 3, 5]} intensity={2.2} color="#ffffff" />
      <ambientLight intensity={0.25} />
      <group rotation-x={TILT}>
        <group rotation-y={TURN + spin}>
          <Earth />
          <CableRoute route={MAREA} k={has("marea") ? k("marea", 16) : 1} color={broken ? "#ff4d4d" : TECH.amber} width={6} opacity={pulse} />
          {atl.map((r, i) => <CableRoute key={r.name} route={r.route} k={lineK(id === "turn" ? "atl" : "atl", i)} opacity={pulse * (broken && i === 1 ? 1 : 1)} color={broken && hot("reroute") > 0.5 ? "#9ff3ff" : TECH.cyan} width={broken && hot("reroute") > 0.5 ? 6 : 4} />)}
          {pac.map((r, i) => <CableRoute key={r.name} route={r.route} k={lineK("pac", i)} opacity={pulse} />)}
          {rest.map((r, i) => <CableRoute key={r.name} route={r.route} k={lineK("rest", i)} opacity={pulse} />)}
          {(has("planned") || allOn) && PLANNED.map((r, i) => <CableRoute key={i} route={r} k={allOn ? 1 : k("planned", 16 + i * 4)} dash color="#ffd27a" />)}
          {(has("landings") || allOn || has("flood")) && [...atl, ...pac, ...rest].flatMap((r, i) => {
            const a = r.route[0]!, z = r.route[r.route.length - 1]!;
            const kk = q(allOn && !has("landings") ? 1 : k("landings", 10 + (i % 5) * 3), 10);
            return [<Landing key={`${i}a`} lat={a[0]} lon={a[1]} k={kk} />, <Landing key={`${i}b`} lat={z[0]} lon={z[1]} k={kk} />];
          })}
          {/* data streaming along the cables */}
          {(has("stream") || has("flood")) && [...atl, MAREA].map((r, i) => {
            const route = Array.isArray(r) ? r as Route : (r as { route: Route }).route;
            return Array.from({ length: 4 }, (_, j) => <mesh key={`${i}-${j}`} position={routeAt(route, (((f * 0.012 + j / 4 + i * 0.1) % 1) + 1) % 1, 1.02)} material={glow("#ffffff", 1)}><sphereGeometry args={[0.018, 8, 6]} /></mesh>);
          })}
          {/* the break, the anchor marker and the repair ship */}
          {has("anchor") && f >= at("anchor") && <mesh position={routeAt(MAREA, 0.45, 1.03 + 0.1 * (1 - k("anchor", 12)))} material={glow(TECH.amber, 1)}><octahedronGeometry args={[0.035]} /></mesh>}
          {broken && <mesh position={routeAt(MAREA, 0.45, 1.02)} material={glow("#ff4d4d", q(0.6 + 0.4 * Math.sin(f * 0.4), 10))}><sphereGeometry args={[0.04, 12, 8]} /></mesh>}
          {has("ship") && f >= at("ship") && <mesh position={routeAt(MAREA, 0.15 + 0.3 * shipU, 1.025)} material={glow("#ffffff", 1)}><boxGeometry args={[0.05, 0.025, 0.025]} /></mesh>}
        </group>
      </group>
      {/* the length, wound round the Earth */}
      {(has("unroll") || has("wind")) && <GlowLine points={helix} k={Math.max(0.15 * hot("unroll"), hot("wind", 50))} color={TECH.cyan} width={3} opacity={0.8} />}
      {/* satellites carrying thin threads */}
      {has("sat") && f >= at("sat") && [0, 1, 2].map((i) => {
        const a = f * 0.006 + i * 2.1;
        const sp: V3 = [1.9 * Math.cos(a), 1.2 + 0.2 * i, 1.9 * Math.sin(a) * 0.4 + 0.3];
        return (
          <group key={i}>
            <Satellite position={sp} scale={0.09 * k("sat", 14)} rotation-y={a} />
            <GlowLine points={[sp, onGlobe(ll(40 - i * 20, -30 + i * 40, 1.0))]} color="#ffffff" width={1} opacity={0.35} />
          </group>
        );
      })}
      {has("compare") && f >= at("compare") && <pointLight position={[0, 0.5, 2]} intensity={2 * k("compare", 20)} color={TECH.cyan} distance={4} />}
      {/* the counter plate's light */}
      {has("count") && f >= at("count") && <pointLight position={[1.6, 0.6, 1.2]} intensity={1.5} color={TECH.amber} distance={2} />}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Globe;

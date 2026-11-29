// The water inside the cut-open pump, simulated from the handle (labs; hand-pump sample). Pure: the
// state at choreography frame t is integrated from 0 every frame, so any frame renders alone.
//
// The physics a viewer must see: on the UPstroke (handle pushed down, rod and piston rise) everything
// above the piston rises with it, the water between the foot valve and the piston stretches up after
// it, and new water is drawn in through the open foot valve; on the DOWNstroke the foot valve shuts,
// the water stays where it is, and the piston slides down through it with its own valve open. Each
// upstroke's intake is one "gulp": its leading edge is a boundary, so the column shows as stripes.

export type FlowGeo = {
  /** world y of the foot valve seat */
  yb: number;
  /** world y where the barrel ends and the narrow pipe begins */
  top: number;
};

export type FlowState = {
  pistonY: number;
  /** foot valve and piston valve openness 0..1 */
  foot: number;
  pv: number;
  /** world y of the water's top */
  level: number;
  /** world y of each tracer particle (below `level`) */
  parts: number[];
  /** world y of each gulp's leading edge, ascending */
  bounds: number[];
};

const N_PARTS = 110;
const DT = 0.25;

/** `piston(t)` and `level(t)` are world y; the tracers start spread from 2 m below the seat to the level */
export function simulate(t: number, piston: (t: number) => number, level: (t: number) => number, geo: FlowGeo): FlowState {
  const l0 = level(0);
  const parts: number[] = [];
  for (let i = 0; i < N_PARTS; i++) {
    const u = (i + 0.5) / N_PARTS;
    // denser in and below the barrel, where the camera looks
    parts.push(geo.yb - 2 + Math.pow(u, 1.6) * (l0 - (geo.yb - 2)));
  }
  const bounds: number[] = [];
  let foot = 0, pv = 0, wasUp = false;
  for (let f = 0; f < t; f += DT) {
    const step = Math.min(DT, t - f);
    const yp0 = piston(f), yp1 = piston(f + step);
    const v = yp1 - yp0;
    const dl = level(f + step) - level(f);
    const up = v > 1e-5;
    if (up && !wasUp) bounds.push(geo.yb);
    wasUp = up;
    const move = (y: number) => {
      if (y > geo.top) return y + Math.max(0, dl);            // in the narrow pipe: with the rising column
      if (!up) return y;                                       // downstroke: the water holds still
      if (y >= yp0) return y + v;                              // above the piston: lifted with it
      if (y >= geo.yb) return y + v * (0.45 + 0.55 * (y - geo.yb) / Math.max(0.02, yp0 - geo.yb)); // drawn up after it (and in through the seat)
      return y + v * 0.85;                                     // below the seat: drawn in through the valve
    };
    for (let i = 0; i < parts.length; i++) parts[i] = move(parts[i]!);
    for (let i = 0; i < bounds.length; i++) bounds[i] = move(bounds[i]!);
    // the valves snap: a quick ease toward open on their stroke, shut on the other
    foot += ((up ? 1 : 0) - foot) * 0.45;
    pv += ((v < -1e-5 ? 1 : 0) - pv) * 0.45;
  }
  const lv = level(t);
  return {
    pistonY: piston(t), foot, pv, level: lv,
    parts: parts.filter((y) => y < lv - 0.01),
    bounds: bounds.filter((y) => y < lv).sort((a, b) => a - b),
  };
}

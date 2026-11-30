// The storm clouds for the Sea beat (a fixed pattern), and re-exports so the beat imports from one place.
export { Isle, Map, On, SURTSEY, Waves } from "./props";
export const rngStorm = (_t: number): { x: number; y: number; r: number }[] => [
  { x: 0, y: 0, r: 90 }, { x: 120, y: -30, r: 110 }, { x: 250, y: 10, r: 95 }, { x: 380, y: -20, r: 120 }, { x: 520, y: 0, r: 90 }, { x: 640, y: -30, r: 105 },
];
const storm = { rngStorm };
export default storm;

// Tissue (2026-12-27, Body Opened Up): what flesh is made of. The first organs were smooth, one-colour and lacquered, so
// they read as plastic toys. `tissue(kind, color)` is a wet, uneven, bumpy surface: blotches, fibres, fine vessels, fat
// and folds, computed in the shader from the mesh's own coordinates, so it works on any geometry (our tubes have no UVs)
// and moves with the organ.
//
//   tissue("muscle", "#b3323f")                     heart, diaphragm, stomach wall: fibres, fat marbling, fine vessels
//   tissue("lining", "#e58c92")                     inside of a stomach, gut, throat: folds, red blotches, very wet
//   tissue("vessel", "#c23a48")                     artery or vein wall: faint rings round it
//   tissue("fat", "#e9bd55")                        plaque and fat: cobbled, waxy, cream and red flecks
//   tissue("cut", "#e58a8c")                        a cut face: layers and torn fibres
//   tissue("cell", "#e9a0a4")                       cells close up: soft mottle
//   tissue("bone", "#efe3cb")                       bone, tooth, cartilage: dry, pitted
//
// `scale` is how many patches fit in one unit of the mesh's own coordinates (0: `detail / size` below). Pass `size`, the
// mesh's rough size in its own units (a heart 1, an organ in a standing body 0.1), and leave `scale` alone.
// `along` is the direction fibres and rings run in ("x" | "y" | "z").
// Emissive light is kept low on purpose: a part that glows evenly loses its shape. Light a part with `lit`.
import * as THREE from "three";

export type TissueKind = "muscle" | "lining" | "vessel" | "fat" | "cut" | "cell" | "bone";
export type TissueOptions = {
  size?: number;
  scale?: number;
  along?: "x" | "y" | "z";
  /** 0..1 lit from inside (a word lands on it) */
  lit?: number;
  /** the colour `lit` glows in (default: the tissue's own) */
  glow?: string;
  opacity?: number;
  side?: THREE.Side;
  /** multiply the geometry's own vertex colours */
  vertexColors?: boolean;
  /** 0..1 irritated: redder and more swollen-looking */
  sore?: number;
};

type Spec = { rough: number; coat: number; coatRough: number; detail: number; bump: number; stretch: number; mottle: number; veins: number; fat: number; pits: number };
const SPEC: Record<TissueKind, Spec> = {
  muscle: { rough: 0.52, coat: 0.35, coatRough: 0.32, detail: 9, bump: 0.55, stretch: 0.22, mottle: 0.5, veins: 0.6, fat: 0.5, pits: 0 },
  lining: { rough: 0.4, coat: 0.6, coatRough: 0.22, detail: 8, bump: 0.7, stretch: 0.45, mottle: 0.55, veins: 0.45, fat: 0, pits: 0.25 },
  vessel: { rough: 0.45, coat: 0.45, coatRough: 0.28, detail: 10, bump: 0.35, stretch: 3, mottle: 0.35, veins: 0.3, fat: 0.12, pits: 0 },
  fat: { rough: 0.58, coat: 0.28, coatRough: 0.4, detail: 7, bump: 0.95, stretch: 1, mottle: 0.6, veins: 0.2, fat: 0, pits: 0.2 },
  cut: { rough: 0.55, coat: 0.4, coatRough: 0.3, detail: 12, bump: 0.6, stretch: 0.15, mottle: 0.55, veins: 0.1, fat: 0.2, pits: 0 },
  cell: { rough: 0.45, coat: 0.4, coatRough: 0.3, detail: 3, bump: 0.35, stretch: 1, mottle: 0.35, veins: 0, fat: 0, pits: 0.1 },
  bone: { rough: 0.7, coat: 0.1, coatRough: 0.5, detail: 12, bump: 0.4, stretch: 0.5, mottle: 0.3, veins: 0, fat: 0, pits: 0.7 },
};

const f1 = (x: number) => x.toFixed(4);

/** The surface, as GLSL: `tisH` is the relief, `tisTint` the colour. Exported for the shader check. */
export function tissueGlsl(kind: TissueKind, scale: number, along: "x" | "y" | "z", sore: number) {
  const s = SPEC[kind];
  const st = { x: 1, y: 1, z: 1 };
  st[along] = s.stretch;
  const common = `
    varying vec3 vTisP;
    float tisHash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float tisN(vec3 p) {
      vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(tisHash(i), tisHash(i + vec3(1,0,0)), f.x), mix(tisHash(i + vec3(0,1,0)), tisHash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(tisHash(i + vec3(0,0,1)), tisHash(i + vec3(1,0,1)), f.x), mix(tisHash(i + vec3(0,1,1)), tisHash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    // fine grain fades out before it gets smaller than a pixel, so it never shimmers as the camera moves
    float tisFade(float cells) { return 1.0 - smoothstep(0.25, 0.8, cells); }
    float tisH(vec3 p, float px) {
      vec3 q = p * vec3(${f1(st.x)}, ${f1(st.y)}, ${f1(st.z)});
      float a = tisN(q), b = tisN(q * 2.7 + 11.3);
      return ${kind === "fat" ? "(1.0 - abs(2.0 * a - 1.0))" : "a"} * tisFade(px) + 0.38 * b * tisFade(px * 2.7);
    }`;
  const tint = `
    {
      vec3 tp = vTisP * ${f1(scale)};
      float tpx = length(fwidth(tp));
      float blot = tisN(tp * 0.32 + 5.1);
      float grain = tisN(tp * vec3(${f1(st.x)}, ${f1(st.y)}, ${f1(st.z)}) * 1.6 + 2.7) * tisFade(tpx * 1.6);
      vec3 base = diffuseColor.rgb;
      vec3 deep = base * vec3(0.62, 0.42, 0.46), pale = mix(base, vec3(1.0, 0.9, 0.84), 0.3);
      base = mix(base, deep, ${f1(s.mottle)} * smoothstep(0.42, 0.78, blot));
      base = mix(base, pale, ${f1(s.mottle)} * smoothstep(0.55, 0.2, blot));
      base *= 0.86 + 0.28 * grain;
      ${s.veins > 0 ? `float ve = 1.0 - abs(2.0 * tisN(tp * 0.55 + 1.5 * blot + 17.0) - 1.0);
      base = mix(base, base * vec3(0.55, 0.16, 0.24), ${f1(s.veins)} * smoothstep(0.93, 0.995, ve) * tisFade(tpx * 2.0));` : ""}
      ${s.fat > 0 ? `base = mix(base, vec3(0.86, 0.62, 0.3), ${f1(s.fat)} * smoothstep(0.66, 0.84, tisN(tp * 0.42 + 41.0)));` : ""}
      ${s.pits > 0 ? `base *= 1.0 - ${f1(0.5 * s.pits)} * smoothstep(0.68, 0.86, tisN(tp * 2.2 + 23.0)) * tisFade(tpx * 2.2);` : ""}
      ${sore > 0 ? `base = mix(base, vec3(0.62, 0.05, 0.07), ${f1(0.55 * sore)} * (0.5 + 0.5 * blot));` : ""}
      diffuseColor.rgb = base;
    }`;
  const bump = `
    {
      vec3 tp = vTisP * ${f1(scale)};
      vec3 ox = dFdx(tp), oy = dFdy(tp);
      float tpx = length(ox) + length(oy);
      vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
      // the relief's height in world units: the mesh may stand in a scaled group
      float unit = (length(sx) + length(sy)) / max(tpx, 1e-6);
      float h0 = tisH(tp, tpx);
      float hx = (tisH(tp + ox, tpx) - h0) * unit * ${f1(0.55 * s.bump)}, hy = (tisH(tp + oy, tpx) - h0) * unit * ${f1(0.55 * s.bump)};
      vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
      float det = dot(sx, r1) * faceDirection;
      vec3 nb = abs(det) * normal - sign(det) * (hx * r1 + hy * r2);
      float nl = length(nb);
      if (nl > 0.0) normal = nb / nl;
    }`;
  return { common, tint, bump };
}

/** Patch a physical material with the surface above. Clones keep it (fadeTree clones a material before fading it, and
 * three's own clone drops the shader hook). */
function patch(m: THREE.MeshPhysicalMaterial, kind: TissueKind, scale: number, along: "x" | "y" | "z", sore: number) {
  const g = tissueGlsl(kind, scale, along, sore);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTisP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTisP = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\n${g.common}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${g.tint}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${g.bump}`)
      // the wet film follows the bumps, softer: broken highlights, not one lacquered streak
      .replace("#include <clearcoat_normal_fragment_begin>", "#include <clearcoat_normal_fragment_begin>\n#ifdef USE_CLEARCOAT\nclearcoatNormal = normalize(mix(clearcoatNormal, normal, 0.7));\n#endif");
  };
  m.customProgramCacheKey = () => `tissue|${kind}|${scale}|${along}|${sore}`;
  m.clone = () => patch(new THREE.MeshPhysicalMaterial().copy(m), kind, scale, along, sore) as never;
  return m;
}

const cache = new Map<string, THREE.MeshPhysicalMaterial>();
const step = (x: number, n: number) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

/** A flesh material (see the file head). Cached: animated values snap to a grid, so a video makes a handful of them. */
export function tissue(kind: TissueKind, color: string, o: TissueOptions = {}): THREE.MeshPhysicalMaterial {
  const s = SPEC[kind];
  const scale = o.scale ?? s.detail / (o.size ?? 1);
  const along = o.along ?? "y";
  const lit = step(o.lit ?? 0, 10), op = step(o.opacity ?? 1, 20), sore = step(o.sore ?? 0, 5);
  const side = o.side ?? THREE.FrontSide;
  const key = [kind, color, scale, along, lit, op, sore, side, o.vertexColors ? 1 : 0, o.glow ?? ""].join("|");
  let m = cache.get(key);
  if (!m) {
    m = patch(new THREE.MeshPhysicalMaterial({
      color, roughness: s.rough, metalness: 0, clearcoat: s.coat, clearcoatRoughness: s.coatRough,
      emissive: new THREE.Color(lit > 0 && o.glow ? o.glow : o.vertexColors ? "#8a1c2a" : color).multiplyScalar(0.5), emissiveIntensity: 0.08 + 0.55 * lit,
      side, vertexColors: Boolean(o.vertexColors), transparent: op < 1, opacity: op,
    }), kind, scale, along, sore);
    m.userData.finished = true;   // materials.ts `finish` adds UV maps, which these meshes can't use
    cache.set(key, m);
  }
  return m;
}

/** A lump: a unit sphere pushed in and out by a few smooth waves (`amp`), so a clot, an auricle or a fat deposit is never
 * a ball. Same seed, same lump. */
export function lumpGeometry(seed: number, amp = 0.16, seg = 40): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + amp * (Math.sin(x * 3.1 + y * 2.3 + seed) + 0.6 * Math.sin(z * 5.2 - x * 3.7 + seed * 2.1) + 0.35 * Math.sin(y * 9.1 + z * 7.3 + seed * 0.7));
    p.setXYZ(i, x * n, y * n, z * n);
  }
  g.computeVertexNormals();
  return g;
}

/** The see-through skin of the glass figure on a bright backdrop: ordinary blending, clear in the middle and pale at the
 * edge (the older `xray` shell adds light, which disappears on a bright colour). */
const skins = new Map<string, THREE.MeshStandardMaterial>();
export function skinGlass(color = "#eef7ff", k = 1): THREE.MeshStandardMaterial {
  const o = step(k, 20), key = `${color}|${o}`;
  let m = skins.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0, transparent: true, opacity: o, depthWrite: false });
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>",
        "#include <dithering_fragment>\n float skf = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.8);\n gl_FragColor.a = opacity * (0.1 + 0.75 * skf);");
    };
    m.customProgramCacheKey = () => "skinGlass";
    skins.set(key, m);
  }
  return m;
}

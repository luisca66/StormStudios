// materials.ts — Superficies con materia: el color plano de cada modelo recibe vetas,
// mugre, rayones y relieve calculados en el shader a partir de dos texturas de ruido.
// Nada se descarga y todo el juego comparte el mismo grano.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { noiseTextures } from "./atmosphere";

export type SurfaceKind = "paint" | "metal" | "wood" | "stone" | "ballast" | "rail" | "rock";

const COMMON_FRAG = /* glsl */`
uniform sampler2D uNoise;
uniform sampler2D uNormals;
varying vec3 vSurfP;
varying vec3 vSurfN;
vec4 surfTex; vec4 surfBig; vec2 surfUv;
float surfRough = 0.0; float surfMetal = -1.0; float surfBump = 0.0;
`;

const COLOR: Record<SurfaceKind, string> = {
  paint: `
    float grime = smoothstep(0.5, 0.85, surfBig.r * 0.7 + surfTex.a * 0.35);
    diffuseColor.rgb *= 0.86 + 0.26 * surfTex.g;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.36, 0.3), grime * 0.55);
    surfRough = grime * 0.3 + (surfTex.g - 0.5) * 0.3; surfBump = 0.12;`,
  metal: `
    float worn = smoothstep(0.45, 0.8, surfBig.r);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.5, 0.38), worn * 0.5);
    diffuseColor.rgb *= 0.9 + 0.2 * surfTex.a;
    surfRough = (surfTex.a - 0.45) * 0.34 + worn * 0.24; surfBump = 0.05;`,
  wood: `
    float vein = surfTex.a;
    diffuseColor.rgb *= 0.55 + 0.85 * vein;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.06, 1.0, 0.92), 0.22 * surfBig.r);
    surfRough = (0.5 - vein) * 0.3; surfBump = 0.3;`,
  stone: `
    diffuseColor.rgb *= 0.72 + 0.5 * surfTex.g * (0.6 + 0.6 * surfBig.r);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.52, 0.46), smoothstep(0.55, 0.8, surfBig.a) * 0.6);
    surfBump = 0.5;`,
  rock: `
    float strat = texture2D(uNoise, vec2(surfBig.r * 0.3, vSurfP.y * 0.09)).r;
    diffuseColor.rgb *= (0.62 + 0.6 * surfTex.g) * (0.75 + 0.5 * strat);
    diffuseColor.rgb = mix(diffuseColor.rgb, uTop, smoothstep(0.45, 0.85, vSurfN.y + (surfTex.r - 0.5) * 0.7) * uTopAmount);
    surfBump = 0.9;`,
  ballast: `
    // Dos capas de piedra giradas entre sí: la de arriba tapa las juntas de la de abajo.
    vec2 uvB = mat2(0.8, 0.6, -0.6, 0.8) * surfUv * 1.37 + 0.21;
    vec4 sA = texture2D(uNoise, surfUv), sB = texture2D(uNoise, uvB);
    float upper = step(sA.b, sB.b);
    float stone = max(sA.b, sB.b);
    float tone = fract(floor(stone * 9.0) * 0.37 + mix(sA.r, sB.r, upper) * 3.0);
    diffuseColor.rgb = mix(vec3(0.018, 0.016, 0.014), mix(vec3(0.115, 0.1, 0.085), vec3(0.3, 0.285, 0.265), tone), smoothstep(0.3, 0.72, stone));
    diffuseColor.rgb *= 0.75 + 0.5 * texture2D(uNoise, surfUv * 3.1).g;
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.56, 0.42), smoothstep(0.35, 0.75, surfBig.r) * 0.7);
    surfRough = 0.0; surfBump = 1.5;`,
  rail: `
    float top = smoothstep(0.86, 0.985, vSurfN.y);
    vec3 rust = mix(vec3(0.16, 0.07, 0.035), vec3(0.3, 0.14, 0.07), surfTex.g);
    diffuseColor.rgb = mix(rust, vec3(0.4, 0.4, 0.42), top);
    surfMetal = mix(0.25, 1.0, top);
    surfRough = mix(0.55, -0.02 + surfTex.a * 0.22, top); surfBump = 0.25 * (1.0 - top);`,
};

interface SurfaceOptions {
  scale?: number;
  /** Las piezas fijas usan el espacio del objeto; vía y rocas, el del mundo. */
  world?: boolean;
  top?: string;
  topAmount?: number;
}

/** Añade la materia a un MeshStandardMaterial existente. Devuelve el mismo material. */
export function surface<T extends THREE.MeshStandardMaterial>(material: T, kind: SurfaceKind, o: SurfaceOptions = {}): T {
  const { noise, normals } = noiseTextures();
  const uniforms = {
    uNoise: { value: noise }, uNormals: { value: normals },
    uSurfScale: { value: o.scale ?? 0.5 },
    uTop: { value: new THREE.Color(o.top ?? "#ffffff") }, uTopAmount: { value: o.topAmount ?? 0 },
  };
  material.userData.surface = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSurfP;\nvarying vec3 vSurfN;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        vec4 surfPos = vec4(transformed, 1.0);
        vec3 surfNor = objectNormal;
        #if defined(USE_INSTANCING) && ${o.world ? 1 : 0}
          surfPos = instanceMatrix * surfPos;
          surfNor = mat3(instanceMatrix) * surfNor;
        #endif
        ${o.world ? "surfPos = modelMatrix * surfPos; surfNor = mat3(modelMatrix) * surfNor;" : ""}
        vSurfP = surfPos.xyz; vSurfN = normalize(surfNor);`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        ${COMMON_FRAG}
        uniform float uSurfScale; uniform vec3 uTop; uniform float uTopAmount;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 surfA = abs(vSurfN);
        surfUv = (surfA.y > surfA.x && surfA.y > surfA.z ? vSurfP.xz : (surfA.x > surfA.z ? vSurfP.zy : vSurfP.xy)) * uSurfScale;
        surfTex = texture2D(uNoise, surfUv);
        surfBig = texture2D(uNoise, surfUv * 0.17 + 0.37);
        ${COLOR[kind]}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + surfRough, 0.06, 1.0);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
        if (surfMetal >= 0.0) metalnessFactor = surfMetal;`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        vec4 surfNm = texture2D(uNormals, surfUv) * 2.0 - 1.0;
        vec2 surfB = ${kind === "ballast" ? "(mix(surfNm.zw, texture2D(uNormals, mat2(0.8, 0.6, -0.6, 0.8) * surfUv * 1.37 + 0.21).zw * 2.0 - 1.0, step(texture2D(uNoise, surfUv).b, texture2D(uNoise, mat2(0.8, 0.6, -0.6, 0.8) * surfUv * 1.37 + 0.21).b)))" : "surfNm.xy"} * surfBump;
        vec3 surfT = normalize(dFdx(vViewPosition)), surfBt = normalize(cross(normal, surfT));
        normal = normalize(normal + surfT * surfB.x + surfBt * surfB.y);`);
  };
  material.customProgramCacheKey = () => `surface-${kind}-${o.world ? 1 : 0}`;
  return material;
}

let ballast: THREE.MeshStandardMaterial | null = null;
export function ballastMaterial(): THREE.MeshStandardMaterial {
  return ballast ??= surface(new THREE.MeshStandardMaterial({ roughness: 0.95 }), "ballast", { scale: 0.3, world: true });
}

let rail: THREE.MeshStandardMaterial | null = null;
export function railMaterial(): THREE.MeshStandardMaterial {
  return rail ??= surface(new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 1 }), "rail", { scale: 0.9, world: true });
}

let sleeperMat: THREE.MeshStandardMaterial | null = null;
export function sleeperMaterial(): THREE.MeshStandardMaterial {
  return sleeperMat ??= surface(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), "wood", { scale: 0.55 });
}

function painted(geometry: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const c = new THREE.Color(hex), n = geometry.getAttribute("position").count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.deleteAttribute("uv");
  return geometry.index ? geometry.toNonIndexed() : geometry;
}

let sleeper: THREE.BufferGeometry | null = null;
/** Durmiente con cantos comidos, placas de asiento y clavos. */
export function sleeperGeometry(): THREE.BufferGeometry {
  if (sleeper) return sleeper;
  const shape = new THREE.Shape();
  const w = 0.27, h = 0.085, b = 0.03;
  shape.moveTo(-w, -h); shape.lineTo(w, -h); shape.lineTo(w, h - b); shape.lineTo(w - b, h);
  shape.lineTo(-w + b, h); shape.lineTo(-w, h - b); shape.closePath();
  const body = new THREE.ExtrudeGeometry(shape, { depth: 2.6, bevelEnabled: false }).translate(0, 0, -1.3).rotateY(Math.PI / 2);
  const parts = [painted(body, "#5d4938")];
  for (const side of [-0.8, 0.8]) {
    parts.push(painted(new THREE.BoxGeometry(0.36, 0.02, 0.3).translate(side, h + 0.008, 0), "#4a2d1f"));
    for (const x of [-0.13, 0.13]) for (const z of [-0.09, 0.09]) {
      parts.push(painted(new THREE.BoxGeometry(0.05, 0.05, 0.05).translate(side + x, h + 0.035, z), "#6b4530"));
    }
  }
  return sleeper = mergeGeometries(parts, false)!;
}

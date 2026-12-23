// surfaces.ts — Piel de las cosas: roca con relieve y vida incrustada, y carne translúcida.
// Se inyecta en los materiales que ya traen las piezas de Blender, sin tocar su geometría.

import * as THREE from "three";
import { noiseTextures } from "./noise";

type Shader = Parameters<THREE.Material["onBeforeCompile"]>[0];

/** Encadena un parche conservando los anteriores y su clave de programa. */
function patch(material: THREE.Material, key: string, apply: (shader: Shader) => void): void {
  const before = material.onBeforeCompile, beforeKey = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => { before.call(material, shader, renderer); apply(shader); };
  material.customProgramCacheKey = () => `${beforeKey}|${key}`;
}

const time = { value: 0 };
export const setSurfaceTime = (t: number): void => { time.value = t; };

export interface RockOptions {
  /** 1 = la roca toma el color de su profundidad; 0 = conserva el suyo. */
  strata: number;
  bump: number;
  scale: number;
  /** Vetas luminosas de la pared y el fondo. */
  veins: number;
}

export function rockify(material: THREE.MeshStandardMaterial, options: Partial<RockOptions> = {}): void {
  if (material.userData.rock) return;
  material.userData.rock = true;
  const o = { strata: 0.8, bump: 0.9, scale: 0.12, veins: 0, ...options };
  const { noise, normals } = noiseTextures();
  patch(material, "rock", (shader) => {
    Object.assign(shader.uniforms, { uNoise: { value: noise }, uNormals: { value: normals }, uRock: { value: new THREE.Vector4(o.strata, o.bump, o.scale, o.veins) }, uRockTime: time });
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2D uNoise; uniform sampler2D uNormals; uniform vec4 uRock; uniform float uRockTime;
        vec3 rkW; vec3 rkP; vec4 rkFine; vec4 rkMacro; float rkFade;
        vec4 rkTri(sampler2D t, vec3 p) { return texture2D(t, p.zy) * rkW.x + texture2D(t, p.xz) * rkW.y + texture2D(t, p.xy) * rkW.z; }
        vec3 rkZone(float y, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e) {
          vec3 r = mix(a, b, smoothstep(-105.0, -185.0, y)); r = mix(r, c, smoothstep(-265.0, -335.0, y));
          r = mix(r, d, smoothstep(-415.0, -485.0, y)); return mix(r, e, smoothstep(-565.0, -640.0, y)); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        rkP = vFogRel + cameraPosition; float rkD = length(vFogRel); rkFade = 1.0 - smoothstep(30.0, 85.0, rkD);
        vec3 rkN = inverseTransformDirection(normalize(vNormal), viewMatrix) * (gl_FrontFacing ? 1.0 : -1.0);
        rkW = pow(abs(rkN), vec3(4.0)); rkW /= rkW.x + rkW.y + rkW.z;
        rkMacro = rkTri(uNoise, rkP * uRock.z * 0.14); rkFine = rkTri(uNoise, rkP * uRock.z);
        float rkUp = smoothstep(0.25, 0.75, rkN.y + (rkFine.g - 0.5) * 0.5), rkCav = smoothstep(0.1, 0.62, rkFine.a * 0.55 + rkFine.g * 0.45);
        vec3 rkBase = rkZone(rkP.y, vec3(0.2, 0.185, 0.15), vec3(0.085, 0.082, 0.15), vec3(0.06, 0.07, 0.115), vec3(0.1, 0.082, 0.1), vec3(0.05, 0.046, 0.046));
        vec3 rkTop = rkZone(rkP.y, vec3(0.5, 0.44, 0.31), vec3(0.17, 0.17, 0.27), vec3(0.13, 0.14, 0.19), vec3(0.24, 0.21, 0.22), vec3(0.13, 0.115, 0.1));
        // Banda de estratos: capas horizontales que delatan la escala de la pared.
        float rkBand = texture2D(uNoise, vec2(0.37, rkP.y * 0.017 + rkMacro.r * 0.22)).r;
        rkBase *= 0.6 + 0.85 * rkBand; rkBase = mix(rkBase, rkTop, rkUp * 0.8);
        // Costra viva de la zona soleada: rosas, naranjas y verdes que mueren al bajar.
        float rkSun = smoothstep(-125.0, -15.0, rkP.y), rkA = smoothstep(0.53, 0.62, rkMacro.b), rkB = smoothstep(0.56, 0.66, rkMacro.g * 0.45 + rkFine.b * 0.55), rkC = smoothstep(0.55, 0.7, rkMacro.a);
        rkBase = mix(rkBase, vec3(0.46, 0.085, 0.16), rkA * rkSun * 0.75); rkBase = mix(rkBase, vec3(0.62, 0.23, 0.045), rkB * rkSun * 0.7 * (1.0 - rkA)); rkBase = mix(rkBase, vec3(0.07, 0.26, 0.15), rkC * rkSun * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb * (0.65 + 0.7 * rkFine.g), rkBase, uRock.x) * mix(1.0, 0.32 + 0.95 * rkCav, max(rkFade, 0.35));`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec4 a = texture2D(uNormals, rkP.zy * uRock.z), b = texture2D(uNormals, rkP.xz * uRock.z), c = texture2D(uNormals, rkP.xy * uRock.z);
          vec2 da = (a.xy + a.zw * 1.4 - 1.2) * rkW.x, db = (b.xy + b.zw * 1.4 - 1.2) * rkW.y, dc = (c.xy + c.zw * 1.4 - 1.2) * rkW.z;
          vec3 bump = vec3(db.x + dc.x, da.y + dc.y, da.x + db.y) * uRock.y * (0.25 + 0.75 * rkFade);
          normal = normalize(normal + (viewMatrix * vec4(bump, 0.0)).xyz); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        // Junto a la superficie la espuma disuelve la roca: no queda un borde recto.
        totalEmissiveRadiance += uWSide * smoothstep(-16.0, 1.0, rkP.y);
        if (uRock.w > 0.0 && rkP.y < -150.0) {
          vec4 v = rkTri(uNoise, rkP * 0.021 + rkFine.r * 0.02);
          float line = smoothstep(0.8, 0.95, v.a), patchy = smoothstep(0.36, 0.58, rkMacro.r), beat = 0.55 + 0.45 * sin(uRockTime * 0.7 + rkP.y * 0.09 + rkMacro.b * 9.0);
          vec3 glow = rkZone(rkP.y, vec3(0.0), vec3(0.32, 0.16, 1.0), vec3(1.0, 0.5, 0.12), vec3(1.0, 0.13, 0.5), vec3(0.06, 0.85, 0.5));
          float lava = smoothstep(-690.0, -745.0, rkP.y);
          glow = mix(glow, vec3(1.0, 0.24, 0.03) * 3.2, lava); patchy = mix(patchy, 1.0, lava * 0.7);
          float dots = smoothstep(0.78, 0.9, rkFine.b) * smoothstep(0.5, 0.7, v.r) * rkFade;
          totalEmissiveRadiance += glow * (line * patchy * beat * 0.6 + dots * 0.4 * beat) * uRock.w * smoothstep(-165.0, -230.0, rkP.y);
        }`);
  });
}

/** Aplica la roca a todo material opaco y sin luz propia de un grupo. */
export function rockifyAll(root: THREE.Object3D, options: Partial<RockOptions>, filter?: (mesh: THREE.Mesh) => boolean): void {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || (filter && !filter(o))) return;
    const m = o.material as THREE.MeshStandardMaterial;
    if (m.isMeshStandardMaterial && !m.transparent && m.emissive.getHex() === 0) rockify(m, options);
  });
}

/** Carne de criatura: contraluz del agua en el contorno y luz que atraviesa los bordes finos. */
export function livingSkin(root: THREE.Object3D, rim: { value: THREE.Color }): void {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    if (!m.isMeshStandardMaterial || m.userData.skin) return;
    m.userData.skin = true;
    patch(m, "skin", (shader) => {
      shader.uniforms.uRim = rim;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uRim;")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          float skF = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
          totalEmissiveRadiance += (uRim + totalEmissiveRadiance * 0.5) * pow(skF, 3.0) + diffuseColor.rgb * uRim * 0.35;`);
    });
  });
}

// surfaces.ts — Materia para los modelos de Blender: el color pintado de cada pieza recibe
// grano, vetas, humedad y relieve calculados en el shader con dos texturas de ruido, y los
// personajes ganan borde de luz y dispersión bajo la piel. Nada se descarga.

import * as THREE from "three";
import { ATMO, noiseTextures } from "./atmosphere";

export type SurfaceKind = "stone" | "rock" | "wood" | "paint" | "skin" | "scales" | "coral" | "leaf" | "cloth";

const COLOR: Record<SurfaceKind, string> = {
  stone: `
    // Sillares: junta oscura irregular, manchas de agua y liquen en las caras altas.
    diffuseColor.rgb *= 0.66 + 0.62 * sTex.g * (0.65 + 0.6 * sBig.r);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.52, 0.46), smoothstep(0.5, 0.8, sBig.a) * 0.6);
    diffuseColor.rgb = mix(diffuseColor.rgb, uTop * (0.7 + 0.6 * sTex.g), smoothstep(0.35, 0.95, vSurfN.y + (sBig.r - 0.5) * 1.1) * uTopK);
    sBump = 0.55; sRough = 0.05;`,
  rock: `
    float strat = texture2D(uNoise, vec2(sBig.r * 0.3, vSurfP.y * 0.09)).r;
    diffuseColor.rgb *= (0.6 + 0.66 * sTex.g) * (0.72 + 0.55 * strat);
    diffuseColor.rgb = mix(diffuseColor.rgb, uTop * (0.6 + 0.8 * sTex.g), smoothstep(0.3, 0.8, vSurfN.y + (sTex.r - 0.5) * 0.8) * uTopK);
    sBump = 0.95;`,
  wood: `
    diffuseColor.rgb *= 0.5 + 0.95 * sTex.a;
    diffuseColor.rgb = mix(diffuseColor.rgb, uTop * (0.5 + sTex.g), smoothstep(0.4, 0.85, sBig.r + vSurfN.y * 0.25) * uTopK);
    sRough = (0.5 - sTex.a) * 0.3; sBump = 0.55;`,
  paint: `
    float worn = smoothstep(0.55, 0.85, sBig.r);
    diffuseColor.rgb *= 0.9 + 0.16 * sTex.g;
    sRough = (sTex.a - 0.5) * 0.22 + worn * 0.16; sBump = 0.05;`,
  skin: `
    diffuseColor.rgb *= 0.93 + 0.13 * sTex.g;
    sRough = (sTex.g - 0.5) * 0.2; sBump = 0.06;`,
  scales: `
    // Escamas: celdas de Worley con canto hundido y brillo húmedo en el lomo.
    vec4 cell = texture2D(uNoise, sUv * 0.9);
    diffuseColor.rgb *= (0.45 + 0.85 * cell.b) * (0.8 + 0.4 * sBig.r);
    sRough = -0.28 * cell.b; sBump = -1.1;`,
  coral: `
    diffuseColor.rgb *= 0.62 + 0.75 * texture2D(uNoise, sUv * 1.6).b;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.7 + 0.03, smoothstep(0.35, 1.0, vSurfN.y) * 0.4);
    sBump = -0.9;`,
  leaf: `
    float leafy = texture2D(uNoise, sUv * 1.7).b;
    diffuseColor.rgb *= 0.42 + 0.95 * leafy * (0.6 + 0.7 * sTex.g);
    diffuseColor.rgb *= mix(vec3(0.8, 0.92, 0.8), vec3(1.15, 1.08, 0.85), sBig.r);
    sBump = -1.5;`,
  cloth: `
    diffuseColor.rgb *= 0.86 + 0.22 * texture2D(uNoise, sUv * 4.0).g;
    sBump = 0.1;`,
};

export interface SurfaceOptions {
  scale?: number;
  /** Piezas instanciadas o fijas al suelo: el grano se ancla al mundo. */
  world?: boolean;
  /** Color que se posa en las caras de arriba (liquen, musgo, nieve, arena). */
  top?: THREE.ColorRepresentation;
  topAmount?: number;
  /** Borde de luz: separa al personaje del fondo. */
  rim?: number;
  /** Luz que atraviesa la materia (piel, pétalos, cera). */
  sss?: number;
}

/** Añade la materia a un MeshStandardMaterial existente. Devuelve el mismo material. */
export function surface<T extends THREE.MeshStandardMaterial>(material: T, kind: SurfaceKind, o: SurfaceOptions = {}): T {
  if (material.userData.surface) return material;
  const { noise, normals } = noiseTextures();
  const uniforms = {
    uNoise: { value: noise }, uNormals: { value: normals }, uSurfScale: { value: o.scale ?? 0.5 },
    uTop: { value: new THREE.Color(o.top ?? "#ffffff") }, uTopK: { value: o.topAmount ?? 0 },
    uRim: { value: o.rim ?? 0 }, uSss: { value: o.sss ?? 0 }, uAmbSkyS: ATMO.uAmbSky, uAmbGroundS: ATMO.uAmbGround,
  };
  material.userData.surface = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSurfP;\nvarying vec3 vSurfN;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        vec4 surfPos = vec4(transformed, 1.0);
        vec3 surfNor = objectNormal;
        ${o.world ? `#ifdef USE_INSTANCING
          surfPos = instanceMatrix * surfPos; surfNor = mat3(instanceMatrix) * surfNor;
        #endif
        surfPos = modelMatrix * surfPos; surfNor = mat3(modelMatrix) * surfNor;` : ""}
        vSurfP = surfPos.xyz; vSurfN = normalize(surfNor);`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2D uNoise; uniform sampler2D uNormals; uniform float uSurfScale; uniform vec3 uTop; uniform float uTopK;
        uniform float uRim; uniform float uSss; uniform vec3 uAmbSkyS; uniform vec3 uAmbGroundS;
        varying vec3 vSurfP; varying vec3 vSurfN;
        vec4 sTex; vec4 sBig; vec2 sUv; float sRough = 0.0; float sBump = 0.0;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 sA = abs(vSurfN);
        sUv = (sA.y > sA.x && sA.y > sA.z ? vSurfP.xz : (sA.x > sA.z ? vSurfP.zy : vSurfP.xy)) * uSurfScale;
        sTex = texture2D(uNoise, sUv);
        sBig = texture2D(uNoise, sUv * 0.17 + 0.37);
        ${COLOR[kind]}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + sRough, 0.06, 1.0);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        vec2 sN = (texture2D(uNormals, sUv) * 2.0 - 1.0).${kind === "scales" || kind === "coral" || kind === "leaf" ? "zw" : "xy"} * sBump;
        vec3 sT = normalize(dFdx(vViewPosition)), sB = normalize(cross(normal, sT));
        normal = normalize(normal + sT * sN.x + sB * sN.y);`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        #ifdef USE_FOG
        {
          vec3 wN = inverseTransformDirection(normal, viewMatrix);
          float ndv = saturate(dot(normal, normalize(vViewPosition)));
          float edge = pow(1.0 - ndv, 3.2);
          vec3 around = mix(uAmbGroundS, uAmbSkyS, wN.y * 0.5 + 0.5);
          float toSun = max(dot(normalize(vFogRel), uAtmoSun), 0.0);
          reflectedLight.directSpecular += edge * uRim * (around * 1.3 + uAtmoSunColor * (0.35 + 1.6 * toSun) * saturate(wN.y * 0.6 + 0.55));
          float wrap = saturate(dot(wN, uAtmoSun) * 0.5 + 0.5);
          reflectedLight.directDiffuse += diffuseColor.rgb * uAtmoSunColor * uSss * (wrap * wrap * 0.9 + pow(toSun, 4.0) * edge * 2.0);
        }
        #endif`);
  };
  material.customProgramCacheKey = () => `surface-${kind}-${o.world ? 1 : 0}`;
  return material;
}

/** Viste todas las mallas estándar que cuelgan de `root`. Respeta lo translúcido y lo que ya brilla. */
export function dress(root: THREE.Object3D, kind: SurfaceKind | ((mesh: THREE.Mesh) => [SurfaceKind, SurfaceOptions?] | null), options: SurfaceOptions = {}): void {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const pick = typeof kind === "function" ? kind(mesh) : [kind, options] as [SurfaceKind, SurfaceOptions?];
    if (!pick) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if ((material as THREE.MeshStandardMaterial).isMeshStandardMaterial && !material.transparent && material.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey)
        surface(material as THREE.MeshStandardMaterial, pick[0], pick[1] ?? {});
    }
  });
}

/** Pelusa: capas concéntricas con mechones recortados. Convierte una malla lisa en peluche. */
export function addPlush(mesh: THREE.Mesh, options: { length: number; layers: number; density: number; bald?: THREE.Vector4[] }): void {
  const base = mesh.material as THREE.MeshStandardMaterial;
  const uniforms = { uNoise: { value: noiseTextures().noise }, uLen: { value: options.length }, uDen: { value: options.density }, uAmbSkyS: ATMO.uAmbSky, uAmbGroundS: ATMO.uAmbGround };
  const count = options.layers;
  // Zonas sin pelo (ojos): centro y radio, en coordenadas de la malla.
  const bald = (options.bald ?? []).map((b) => `if (distance(vP, vec3(${[b.x, b.y, b.z].map((n) => n.toFixed(4)).join()})) < ${b.w.toFixed(4)}) discard;`).join("\n");
  const shells = new THREE.InstancedMesh(mesh.geometry, new THREE.MeshLambertMaterial({ color: base.color, vertexColors: base.vertexColors }), count);
  const identity = new THREE.Matrix4();
  for (let i = 0; i < count; i++) shells.setMatrixAt(i, identity);
  const material = shells.material as THREE.MeshLambertMaterial;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uLen; varying float vH; varying vec3 vP; varying vec3 vWN; uniform vec4 uAtmoMisc;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vH = (float(gl_InstanceID) + 1.0) / ${count.toFixed(1)}; vP = position;
        vec3 droop = vec3(sin(uAtmoMisc.z * 2.1 + position.y * 3.0) * 0.16, -0.55, 0.12 * cos(uAtmoMisc.z * 1.7 + position.x * 3.0));
        transformed += (normalize(objectNormal) + droop * vH * vH) * uLen * vH;
        vWN = normalize(mat3(modelMatrix) * objectNormal);`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uNoise; uniform float uDen; uniform vec3 uAmbSkyS; uniform vec3 uAmbGroundS; varying float vH; varying vec3 vP; varying vec3 vWN;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        // Mechones en coordenadas esféricas: no hay costuras de textura visibles sobre el cuerpo.
        ${bald}
        vec3 pd = normalize(vP); vec3 pa = abs(pd);
        vec2 fuv = (pa.y > pa.x && pa.y > pa.z ? pd.xz / pa.y : (pa.x > pa.z ? pd.zy / pa.x : pd.xy / pa.z)) * uDen;
        float tuft = texture2D(uNoise, fuv).g * 0.75 + texture2D(uNoise, fuv * 0.31).r * 0.35;
        if (tuft < 0.26 + vH * 0.5) discard;
        diffuseColor.rgb *= (0.5 + 0.62 * vH) * (0.86 + 0.3 * tuft);`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        vec3 fN = normalize(vWN);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * mix(uAmbGroundS, uAmbSkyS, fN.y * 0.5 + 0.5);
        float fe = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.4);
        float fs = max(dot(normalize(vFogRel), uAtmoSun), 0.0);
        reflectedLight.directDiffuse += diffuseColor.rgb * uAtmoSunColor * vH * (0.3 * saturate(dot(fN, uAtmoSun) * 0.5 + 0.5) + fe * (0.35 + 2.4 * fs * fs));`);
  };
  material.customProgramCacheKey = () => `plush-${count}-${bald}`;
  shells.receiveShadow = true;
  shells.frustumCulled = false;
  mesh.add(shells);
}

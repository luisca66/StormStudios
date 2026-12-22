// meadow.ts — La Pradera: suelo con sendero, hierba con viento, flores, robles y lomas.

import * as THREE from "three";
import { noiseTextures } from "./atmosphere";
import { grassField, motes } from "./fields";
import { bloomTexture, broadleaf, bushModel, crossGeometry, leafTexture, plantMaterial, type TreeModel } from "./flora";
import { surface } from "./surfaces";

const MASK = 1024;

export interface Spot { x: number; z: number; scale: number; rotY: number; kind: number }

/** Rojo: sin hierba · Verde: tierra pisada. Un solo mapa gobierna suelo, hierba y siembra. */
export class MeadowPlan {
  readonly texture: THREE.CanvasTexture;
  private readonly data: Uint8ClampedArray;

  constructor(readonly size: number) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = MASK;
    const g = canvas.getContext("2d", { willReadFrequently: true })!;
    const k = MASK / size, at = (v: number) => (v + size / 2) * k;
    g.fillStyle = "#000"; g.fillRect(0, 0, MASK, MASK);
    g.lineCap = g.lineJoin = "round";
    // De la puerta del castillo al claro donde nace Glub; de ahí al laberinto, y por el oriente al portón.
    const trails: number[][][] = [
      [[0, -19], [2, -8], [-1, 2], [0, 16], [9, 32], [30, 44], [50, 50]],
      [[1, 4], [18, -4], [31, -22], [33, -52], [24, -82], [8, -112], [0, -150]],
      [[0, 16], [-20, 34], [-52, 46], [-86, 78], [-112, 112]],
      [[33, -52], [66, -62], [104, -48], [132, -16]],
    ];
    const stroke = (points: number[][], width: number, style: string) => {
      g.strokeStyle = style; g.lineWidth = width * k;
      g.beginPath(); g.moveTo(at(points[0][0]), at(points[0][1]));
      for (let i = 1; i < points.length - 1; i++) {
        const [x, z] = points[i], [nx, nz] = points[i + 1];
        g.quadraticCurveTo(at(x), at(z), at((x + nx) / 2), at((z + nz) / 2));
      }
      const last = points[points.length - 1];
      g.lineTo(at(last[0]), at(last[1])); g.stroke();
    };
    g.filter = `blur(${1.1 * k}px)`;
    for (const t of trails) stroke(t, 3.6, "#f00");
    g.fillStyle = "#f00";
    g.fillRect(at(-23), at(-63), 46 * k, 46 * k);                    // patio del castillo
    g.beginPath(); g.arc(at(60), at(50), 11 * k, 0, 7); g.fill();    // laberinto de setos
    g.globalCompositeOperation = "lighter";
    for (const t of trails) stroke(t, 2.6, "#0f0");
    g.fillStyle = "#0a0"; g.fillRect(at(-20), at(-60), 40 * k, 40 * k);
    g.filter = "none";
    this.data = g.getImageData(0, 0, MASK, MASK).data;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.flipY = false;
  }

  /** 0 = pradera limpia · 1 = sendero o edificio. */
  busy(x: number, z: number): number {
    const px = Math.floor((x / this.size + 0.5) * MASK), pz = Math.floor((z / this.size + 0.5) * MASK);
    if (px < 0 || pz < 0 || px >= MASK || pz >= MASK) return 0;
    return this.data[(pz * MASK + px) * 4] / 255;
  }
}

export function hillHeight(x: number, z: number, half: number): number {
  const d = Math.max(Math.abs(x), Math.abs(z)) * 0.55 + Math.hypot(x, z) * 0.45 - half - 6;
  if (d <= 0) return -0.02;
  const roll = 0.55 + 0.3 * Math.sin(x * 0.013 + 1.3) * Math.cos(z * 0.011) + 0.25 * Math.sin((x + z) * 0.021);
  return 58 * roll * THREE.MathUtils.smoothstep(d, 0, 260) + 6 * roll * THREE.MathUtils.smoothstep(d, 0, 50);
}

function groundMaterial(plan: MeadowPlan): THREE.MeshStandardMaterial {
  const { noise, normals } = noiseTextures();
  const material = new THREE.MeshStandardMaterial({ roughness: 1 });
  const uniforms = { uNoise: { value: noise }, uNormals: { value: normals }, uMask: { value: plan.texture }, uSize: { value: plan.size } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uNoise; uniform sampler2D uNormals; uniform sampler2D uMask; uniform float uSize; vec2 gBump; float gRough;")
      .replace("#include <map_fragment>", `
        vec3 wp = vFogRel + cameraPosition; float dist = length(vFogRel);
        vec4 macro = texture2D(uNoise, wp.xz * 0.0031), mid = texture2D(uNoise, wp.xz * 0.019 + 0.3), fine = texture2D(uNoise, wp.xz * 0.23);
        vec3 col = mix(vec3(0.055, 0.105, 0.022), vec3(0.15, 0.2, 0.045), smoothstep(0.3, 0.72, macro.r * 0.6 + mid.r * 0.4));
        col = mix(col, vec3(0.31, 0.25, 0.09), smoothstep(0.6, 0.85, mid.r * 0.55 + macro.a * 0.5) * 0.55);
        col *= 0.55 + 0.9 * mix(mid.g, fine.g, 0.6);
        vec2 mask = texture2D(uMask, wp.xz / uSize + 0.5).rg;
        vec2 inside = step(abs(wp.xz), vec2(uSize * 0.5)); mask *= inside.x * inside.y;
        // Bajo el manto de hierba el suelo queda en penumbra.
        col *= mix(1.0, 0.6, (1.0 - mask.r) * (1.0 - smoothstep(34.0, 58.0, dist)));
        float path = smoothstep(0.28, 0.72, mask.g + (fine.r - 0.5) * 0.5 + (mid.g - 0.5) * 0.4);
        vec3 dirt = mix(vec3(0.2, 0.125, 0.062), vec3(0.42, 0.3, 0.17), fine.b * 0.55 + fine.g * 0.45) * (0.75 + 0.5 * mid.r);
        col = mix(col, dirt, path);
        vec4 nm = texture2D(uNormals, wp.xz * 0.23) * 2.0 - 1.0;
        gBump = mix(nm.xy * 0.7, nm.zw * 0.95, path) * (1.0 - smoothstep(30.0, 120.0, dist)); gRough = 0.97 - path * 0.08;
        diffuseColor.rgb = col;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = gRough;")
      .replace("#include <normal_fragment_maps>", `
        vec3 wn = inverseTransformDirection(normal, viewMatrix);
        normal = normalize((viewMatrix * vec4(normalize(wn + vec3(gBump.x, 0.0, gBump.y)), 0.0)).xyz);`);
  };
  material.customProgramCacheKey = () => "meadow-ground";
  return material;
}

/** Instancia un árbol por lista de sitios: madera con sombra y follaje con viento. */
export function plantTrees(group: THREE.Group, model: TreeModel, wood: THREE.Material, leaf: THREE.Material, spots: Spot[], shadows = true): void {
  if (!spots.length) return;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), tone = new THREE.Color();
  for (const [geometry, material] of [[model.wood, wood], [model.leaf, leaf]] as const) {
    if (!geometry) continue;
    const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
    spots.forEach((t, i) => {
      mesh.setMatrixAt(i, m.compose(p.set(t.x, (t as Spot & { y?: number }).y ?? 0, t.z), q.setFromAxisAngle(up, t.rotY), s.set(t.scale, t.scale, t.scale)));
      if (material === leaf) mesh.setColorAt(i, tone.setRGB(1, 0.84 + ((i * 37) % 11) / 30, 1));
    });
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
}

export const TREE_TRUNK = [0.42, 0.36, 0.26];

export function buildMeadow(size: number, plan: MeadowPlan, trees: Spot[], bushes: Spot[], density: number): THREE.Group {
  const group = new THREE.Group(), half = size / 2;
  const material = groundMaterial(plan);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), material);
  ground.receiveShadow = true;
  group.add(ground);

  // Lomas al otro lado de la muralla: el valle no termina en el muro.
  const far = new THREE.PlaneGeometry(1500, 1500, 150, 150).rotateX(-Math.PI / 2), fp = far.getAttribute("position");
  for (let i = 0; i < fp.count; i++) fp.setY(i, hillHeight(fp.getX(i), fp.getZ(i), half) - (Math.max(Math.abs(fp.getX(i)), Math.abs(fp.getZ(i))) < half ? 0.6 : 0));
  far.computeVertexNormals();
  group.add(new THREE.Mesh(far, material));

  group.add(grassField({ count: Math.round(62000 * density), size: 124, height: 0.56, root: "#2c4d1a", tip: "#6fa53a", dry: "#b3b452", mask: plan.texture, maskSize: size,
    shape: `float floorY(vec2 p) { return 0.0; } float grow(vec2 p) { return step(max(abs(p.x), abs(p.y)), ${(half - 1.5).toFixed(1)}); }` }));
  const patches = `float floorY(vec2 p) { return 0.0; } float grow(vec2 p) { return smoothstep(0.52, 0.66, texture2D(uNoise, p * 0.013 + 0.15).r) * step(max(abs(p.x), abs(p.y)), ${(half - 2).toFixed(1)}); }`;
  group.add(grassField({ count: Math.round(9000 * density), size: 124, height: 0.95, root: "#fff", tip: "#fff", dry: "#fff", mask: plan.texture, maskSize: size, shape: patches, picture: { map: bloomTexture("meadow"), geometry: crossGeometry(1.1, 0.86) } }));

  const oakLeaf = plantMaterial({ map: leafTexture(88, 42, 29, 26), wind: 1, translucency: 0.85 });
  const poplarLeaf = plantMaterial({ map: leafTexture(72, 44, 34, 22, 0.9), wind: 1, translucency: 0.85 });
  const bark = surface(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), "wood", { scale: 0.6, top: "#5c6b2c", topAmount: 0.5 });
  const models: [TreeModel, THREE.Material][] = [
    [broadleaf(3, 9.6, 4.3, 1, "#5d4c3b", "oak", 340), oakLeaf], [broadleaf(8, 7.4, 3.5, 1, "#66523f", "oak", 280), oakLeaf], [broadleaf(21, 14, 1.5, 2, "#7b705e", "poplar", 300), poplarLeaf],
  ];
  models.forEach(([model, leaf], kind) => plantTrees(group, model, bark, leaf, trees.filter((t) => t.kind === kind)));
  plantTrees(group, { wood: null, leaf: bushModel(3), height: 1, width: 1, leafKey: "" }, bark, oakLeaf, bushes);

  // Arboledas en las lomas, sin sombra: siempre están dentro de la bruma.
  const woods: (Spot & { y: number })[] = [];
  for (let i = 0; i < 420 * Math.min(1, density); i++) {
    const a = Math.random() * 6.283, r = half + 22 + Math.pow(Math.random(), 1.5) * 330, x = Math.cos(a) * r * 1.12, z = Math.sin(a) * r * 1.12;
    if (Math.max(Math.abs(x), Math.abs(z)) < half + 14 || Math.sin(x * 0.021) * Math.cos(z * 0.019 + 1) < -0.15) continue;
    woods.push({ x, z, y: hillHeight(x, z, half) - 0.3, scale: 0.9 + Math.random() * 0.9, rotY: Math.random() * 6.283, kind: i % 5 === 0 ? 2 : i % 2 });
  }
  const lite: [TreeModel, THREE.Material][] = [[broadleaf(5, 10, 4.6, 1, "#5d4c3b", "oak", 110), oakLeaf], [broadleaf(9, 8, 4, 1, "#5d4c3b", "oak", 90), oakLeaf], [broadleaf(22, 15, 1.7, 2, "#7b705e", "poplar", 110), poplarLeaf]];
  lite.forEach(([model, leaf], kind) => plantTrees(group, model, bark, leaf, woods.filter((t) => t.kind === kind), false));

  group.add(motes({ count: Math.round(700 * density), size: 46, colors: ["#fff3c4", "#ffe39a", "#ffffff"], scale: 0.055, opacity: 0.85, drift: [0.35, 0.05, 0.15], wander: 0.5 }));
  return group;
}

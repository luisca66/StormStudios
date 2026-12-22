// bog.ts — El Pantano: barro mojado, charcas que reflejan la luna, manglares con raíces
// zancudas y musgo colgante, niebla baja, resplandor de los hongos y luciérnagas.

import * as THREE from "three";
import { ATMO, ATMO_GLSL, noiseTextures } from "./atmosphere";
import { grassField, motes } from "./fields";
import { Builder, leafTexture, makeRng, paint, plantMaterial, randomDir, type TreeModel } from "./flora";
import { plantTrees, type Spot } from "./meadow";
import { surface } from "./surfaces";

export interface Pool { x: number; z: number; r: number }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function mossTexture(): THREE.DataTexture {
  const rng = makeRng(808);
  return paint(256, (g, s) => {
    for (let i = 0; i < 46; i++) {
      const x = s * (0.06 + 0.88 * rng()), len = s * (0.35 + 0.62 * rng()) * (1 - Math.abs(x / s - 0.5) * 0.9), l = 30 + rng() * 26;
      g.strokeStyle = `hsl(${86 + rng() * 22},22%,${l}%)`; g.lineWidth = 2.4 + rng() * 3.4; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, 0);
      for (let k = 1; k <= 7; k++) g.lineTo(x + Math.sin(k * 1.7 + i) * 5 * (k / 7), len * k / 7);
      g.stroke();
    }
  });
}

/** Manglar: el tronco nace en alto sobre arcos de raíces y la copa es ancha y baja. */
function mangrove(seed: number, height: number, crown: number, cards: number): { tree: TreeModel; moss: THREE.BufferGeometry } {
  const rng = makeRng(seed), wood = new Builder(), leaf = new Builder(), moss = new Builder(), bark = new THREE.Color("#5b4a38"), wet = new THREE.Color("#3a3026");
  const r = height * 0.034, lift = height * 0.17, lean = V((rng() - 0.5) * 1.8, 0, (rng() - 0.5) * 1.8);
  const trunk = (t: number) => V(lean.x * t * t + Math.sin(t * 6 + seed) * 0.22, lift + (height * 0.62 - lift) * t, lean.z * t * t + Math.cos(t * 5 + seed) * 0.22);
  const ts = [0, 0.2, 0.45, 0.72, 1];
  wood.tube(ts.map(trunk), [1.15, 0.92, 0.8, 0.62, 0.36].map((k) => k * r), 7, bark);
  for (let k = 0; k < 9; k++) {
    const a = k * 0.698 + rng() * 0.4, reach = height * (0.13 + rng() * 0.12), from = trunk(rng() * 0.24), d = V(Math.cos(a), 0, Math.sin(a));
    const knee = from.clone().addScaledVector(d, reach * 0.55).setY(from.y * (0.86 + rng() * 0.12)), foot = V().addScaledVector(d, reach).setY(-0.4);
    wood.tube([from, knee, knee.clone().lerp(foot, 0.5).addScaledVector(d, reach * 0.1), foot], [r * 0.5, r * 0.36, r * 0.27, r * 0.22], 5, k % 2 ? wet : bark);
  }
  const clumps: { c: THREE.Vector3; r: number }[] = [];
  for (let k = 0; k < 8; k++) {
    const a = k * 2.4 + rng(), from = trunk(0.5 + (k / 8) * 0.5), reach = crown * (0.6 + rng() * 0.5);
    const tip = from.clone().add(V(Math.cos(a) * reach, height * (0.1 + rng() * 0.2), Math.sin(a) * reach)), mid = from.clone().lerp(tip, 0.5).add(V(0, -height * 0.02, 0));
    wood.tube([from, mid, tip], [r * 0.42, r * 0.26, r * 0.07], 4, bark);
    clumps.push({ c: tip, r: crown * (0.34 + rng() * 0.16) }, { c: mid.clone().add(V(0, crown * 0.18, 0)), r: crown * 0.26 });
    for (let j = 0; j < 3; j++) {
      const at = from.clone().lerp(tip, 0.35 + j * 0.28), b = rng() * 6.283, w = 0.45 + rng() * 0.5, len = 1.1 + rng() * 2.2;
      moss.card(at.clone().add(V(0, -len * 0.5, 0)), V(Math.cos(b) * w, 0, Math.sin(b) * w), V(0, len * 0.5, 0), V(Math.sin(b), 0.3, Math.cos(b)).normalize(), 0.75 + rng() * 0.35);
    }
  }
  for (let k = 0; k < cards; k++) {
    const q = clumps[k % clumps.length], d = randomDir(rng);
    d.y *= 0.62;
    const pos = q.c.clone().addScaledVector(d, q.r * Math.cbrt(rng())), x = randomDir(rng), y = V().crossVectors(x, randomDir(rng)).normalize(), size = crown * 0.2 * (0.75 + rng() * 0.5);
    leaf.card(pos, x.multiplyScalar(size), y.multiplyScalar(size), d.clone().add(V(0, 0.4, 0)).normalize(), (0.45 + 0.55 * Math.max(0, d.y + 0.5)) * (0.8 + rng() * 0.3));
  }
  return { tree: { wood: wood.build(), leaf: leaf.build(), height, width: crown * 2, leafKey: "" }, moss: moss.build() };
}

function mudMaterial(mask: THREE.Texture, size: number): THREE.MeshStandardMaterial {
  const { noise, normals } = noiseTextures();
  const material = new THREE.MeshStandardMaterial({ roughness: 1 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoise: { value: noise }, uNormals: { value: normals }, uMask: { value: mask } });
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uNoise; uniform sampler2D uNormals; uniform sampler2D uMask; vec2 gBump; float gRough;")
      .replace("#include <map_fragment>", `
        vec3 wp = vFogRel + cameraPosition;
        vec4 macro = texture2D(uNoise, wp.xz * 0.011), fine = texture2D(uNoise, wp.xz * 0.17);
        float shore = texture2D(uMask, wp.xz / ${size.toFixed(1)} + 0.5).r;
        float wet = clamp(smoothstep(0.02, 0.5, shore) + smoothstep(0.52, 0.72, macro.r), 0.0, 1.0);
        vec3 mud = mix(vec3(0.075, 0.058, 0.04), vec3(0.16, 0.125, 0.085), fine.g * 0.6 + macro.r * 0.4);
        vec3 moss = mix(vec3(0.045, 0.085, 0.02), vec3(0.12, 0.19, 0.05), fine.g);
        vec3 col = mix(mud, moss, smoothstep(0.42, 0.62, texture2D(uNoise, wp.xz * 0.034 + 0.4).r + (fine.r - 0.5) * 0.4) * (1.0 - wet * 0.7));
        diffuseColor.rgb = col * mix(1.0, 0.45, wet);
        gBump = (texture2D(uNormals, wp.xz * 0.17).xy * 2.0 - 1.0) * mix(1.0, 0.35, wet); gRough = mix(0.95, 0.16, wet * (0.7 + 0.3 * fine.g));`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = gRough;")
      .replace("#include <normal_fragment_maps>", `
        vec3 wn = inverseTransformDirection(normal, viewMatrix);
        normal = normalize((viewMatrix * vec4(normalize(wn + vec3(gBump.x, 0.0, gBump.y)), 0.0)).xyz);`);
  };
  material.customProgramCacheKey = () => "bog-mud";
  return material;
}

function waterMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ color: "#07120d", roughness: 0.05, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 2.4 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoise: { value: noiseTextures().noise }, uNormals: { value: noiseTextures().normals } });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPool;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPool = position.xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2D uNoise; uniform sampler2D uNormals; varying vec2 vPool;
        // Gotas que caen de las copas: cada celda tiene su propio reloj.
        vec2 drops(vec2 p, float t) {
          vec2 sum = vec2(0.0);
          for (int i = 0; i < 2; i++) {
            float s = 3.4 + float(i) * 2.3; vec2 q = p / s + float(i) * 7.3, c = floor(q), f = fract(q) - 0.5;
            float h = fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5), k = t * (0.22 + 0.2 * h) + h * 9.0, age = fract(k);
            float d = length(f - (vec2(fract(h * 17.0 + floor(k) * 0.37), fract(h * 31.0 + floor(k) * 0.61)) - 0.5) * 0.45);
            float w = sin((d - age * 0.5) * 60.0) * smoothstep(0.09, 0.0, abs(d - age * 0.5)) * (1.0 - age) * step(d, 0.5);
            sum += normalize(f + 1e-4) * w;
          }
          return sum;
        }`)
      .replace("#include <map_fragment>", `
        vec3 wp = vFogRel + cameraPosition;
        float rim = length(vPool) + (texture2D(uNoise, wp.xz * 0.06).r - 0.5) * 0.34;
        diffuseColor.a = smoothstep(0.98, 0.86, rim) * 0.93;
        float scum = smoothstep(0.6, 0.7, texture2D(uNoise, wp.xz * 0.045 + 0.2).r * 0.7 + texture2D(uNoise, wp.xz * 0.5).g * 0.3);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.13, 0.03), scum * 0.85);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.8, scum);")
      .replace("#include <normal_fragment_maps>", `
        float tt = uAtmoMisc.z; vec2 wv = (texture2D(uNormals, wp.xz * 0.07 + tt * 0.012).xy + texture2D(uNormals, wp.xz * 0.16 - tt * 0.017).xy - 1.0) * 0.16 + drops(wp.xz, tt) * 0.35;
        normal = normalize((viewMatrix * vec4(normalize(vec3(wv.x, 1.0, wv.y)), 0.0)).xyz);`);
  };
  material.customProgramCacheKey = () => "bog-water";
  return material;
}

/** Charcos de luz bajo los hongos: discos aditivos a ras de suelo. */
export function glowPools(spots: { x: number; z: number; scale: number }[], color: string): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...ATMO, uColor: { value: new THREE.Color(color) } },
    vertexShader: "varying vec2 vUv; varying vec3 vRel; varying float vH; void main() { vUv = uv * 2.0 - 1.0; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vH = fract(w.x * 0.37 + w.z * 0.71); vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `${ATMO_GLSL} uniform vec3 uColor; varying vec2 vUv; varying vec3 vRel; varying float vH;
      void main() { float d = length(vUv); float a = exp(-d * d * 4.5) * smoothstep(1.0, 0.7, d); gl_FragColor = vec4(uColor * a * (0.8 + 0.2 * sin(uAtmoMisc.z * (0.8 + vH) + vH * 40.0)) * (1.0 - atmoFogAmount(vRel)), 1.0); }`,
  }), spots.length);
  const m = new THREE.Matrix4();
  spots.forEach((s, i) => mesh.setMatrixAt(i, m.makeScale(2.6 * s.scale, 1, 2.6 * s.scale).setPosition(s.x, 0.09, s.z)));
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

export function buildBog(arena: number, pools: Pool[], trees: Spot[], border: Spot[], bushes: Spot[], bush: THREE.BufferGeometry, density: number): THREE.Group {
  const group = new THREE.Group(), size = arena + 100, canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const g = canvas.getContext("2d")!, k = 1024 / size;
  g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 1024);
  g.filter = `blur(${1.2 * k}px)`; g.fillStyle = "#f00";
  for (const p of pools) { g.beginPath(); g.arc((p.x + size / 2) * k, (p.z + size / 2) * k, (p.r + 0.4) * k, 0, 7); g.fill(); }
  const mask = new THREE.CanvasTexture(canvas);
  mask.flipY = false;

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(size + 200, size + 200).rotateX(-Math.PI / 2), mudMaterial(mask, size));
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  group.add(ground);
  const water = waterMaterial(), disc = new THREE.CircleGeometry(1.12, 40).rotateX(-Math.PI / 2);
  for (const p of pools) {
    const mesh = new THREE.Mesh(disc, water);
    mesh.position.set(p.x, 0.03, p.z);
    mesh.scale.set(p.r, 1, p.r);
    mesh.receiveShadow = true;
    mesh.renderOrder = 1;
    group.add(mesh);
  }

  const leaf = plantMaterial({ map: leafTexture(104, 34, 25, 20, 0.85), wind: 0.8, translucency: 1.1 });
  const hanging = plantMaterial({ map: mossTexture(), wind: 0.8, translucency: 1.2 });
  const wood = surface(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), "wood", { scale: 0.5, top: "#4a6a26", topAmount: 0.75, rim: 0.4 });
  const plant = (spots: Spot[], cards: number, seeds: number[], shadows: boolean) => seeds.forEach((seed, kind) => {
    const mine = spots.filter((s) => s.kind % seeds.length === kind), model = mangrove(seed, 9 + kind * 1.8, 3.9 + kind * 0.5, cards);
    plantTrees(group, model.tree, wood, leaf, mine, shadows);
    plantTrees(group, { ...model.tree, wood: null, leaf: model.moss }, wood, hanging, mine, false);
  });
  plant(trees, 210, [4, 15, 27], true);
  plant(border, 120, [33, 52], false);
  plantTrees(group, { wood: null, leaf: bush, height: 1, width: 1, leafKey: "" }, wood, leaf, bushes);

  group.add(grassField({ count: Math.round(26000 * density), size: 96, height: 0.62, root: "#1c2a12", tip: "#5a7a34", dry: "#6b6a34", mask, maskSize: size, sway: 0.7,
    shape: "float floorY(vec2 p) { return -0.05; } float grow(vec2 p) { return smoothstep(0.4, 0.62, texture2D(uNoise, p * 0.034 + 0.4).r); }" }));
  group.add(motes({ count: Math.round(420 * density), size: 80, colors: ["#b6ff5a", "#d8ff4a", "#8dffa0"], gain: 3.2, scale: 0.2, opacity: 1, wander: 1.7, blink: 1, band: [0.35, 5.5] }));
  group.add(motes({ count: 46, size: 110, colors: ["#5f8f7c", "#6fa48c"], scale: 26, opacity: 0.075, wander: 3, drift: [0.35, 0, 0.12], band: [0.4, 3.4], additive: false, far: true }));
  return group;
}

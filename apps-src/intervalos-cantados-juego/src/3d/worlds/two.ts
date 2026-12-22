// Mundos 5–8: Valle de Giza, Fiordo Polar, Río de la Jungla, Tormenta Eléctrica.
import * as THREE from "three";
import { FOG_GLSL, Kit, around, glow, lit, mat, plate, rock, scatter, shared, terrain, type Place } from "../kit";
import { fbm, ridged, rng } from "../noise";
import { Water, cloudSea } from "../fluids";
import { ambient } from "../fx";
import { at, loft, type Builder } from "./types";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ───────────────────────────── 5 · Valle de Giza ─────────────────────────────
export const giza: Builder = (q) => {
  const group = new THREE.Group();
  const height = (x: number, z: number) => {
    const d = Math.hypot(x, z), f = THREE.MathUtils.smoothstep(d, 9, 60);
    const dune = Math.pow(1 - Math.abs(fbm(x * 0.011 + z * 0.006 + 4, z * 0.02, 3, 6) * 2 - 1), 2.2);
    return dune * 8 * f * (0.35 + 0.65 * THREE.MathUtils.smoothstep(Math.abs(x), 14, 60)) + fbm(x * 0.09, z * 0.16, 2, 2) * 0.35 - 0.2;
  };
  const sand = mat({ color: "#c8955a", color2: "#d9ac6c", rough: 0.92, pattern: "strata", scale: 0.6, vary: 0.22, bump: 0.18, rim: 0.4 });
  const ground = new THREE.Mesh(terrain(420, 130, height), sand); ground.receiveShadow = true; group.add(ground);
  const block = mat({ color: "#c79c66", color2: "#a87f50", rough: 0.92, pattern: "brick", scale: 0.42, bump: 0.35, vary: 0.45, rim: 0.3 });
  const smooth = mat({ color: "#dfc292", color2: "#c9a672", rough: 0.75, pattern: "brick", scale: 0.3, bump: 0.05, rim: 0.3 }), gold = mat({ color: "#e6b04a", rough: 0.24, metal: 1, scale: 1.2, bump: 0.02, rim: 1.1 });
  const pyramid = (x: number, z: number, w: number, h: number, ry: number) => {
    const k = new Kit(), n = 26;
    for (let i = 0; i < n; i++) { const s = w * (1 - i / n); k.add(block, new THREE.BoxGeometry(s, h / n + 0.02, s), { p: [0, (i + 0.5) * (h / n), 0] }); }
    k.add(smooth, new THREE.ConeGeometry((w * 0.31) / Math.SQRT2 * 1.02, h * 0.3, 4).rotateY(Math.PI / 4), { p: [0, h * 0.845, 0] }).add(gold, new THREE.ConeGeometry((w * 0.075) / Math.SQRT2 * 1.1, h * 0.078, 4).rotateY(Math.PI / 4), { p: [0, h * 0.965, 0] });
    const g = k.build(); g.position.set(x, height(x, z) - 3, z); g.rotation.y = ry; group.add(g);
  };
  pyramid(-34, -132, 78, 52, 0.35); pyramid(52, -190, 92, 60, 0.35); pyramid(104, -150, 40, 26, 0.35);
  // Obeliscos y columnas caídas a los lados.
  const k = new Kit(), glyph = lit("#ffcf6b", 1.1);
  for (const [x, z, h] of [[-19, -34, 13], [20, -38, 14], [-27, -66, 15], [30, -72, 16]]) {
    const y = height(x, z);
    k.box(smooth, 3.4, 1.3, 3.4, { p: [x, y + 0.5, z] }, 0.1).add(smooth, new THREE.CylinderGeometry(0.72, 1.25, h, 4).rotateY(Math.PI / 4), { p: [x, y + 1 + h / 2, z] }).add(gold, new THREE.ConeGeometry(0.74, 1.4, 4).rotateY(Math.PI / 4), { p: [x, y + 1.7 + h, z] });
    for (let i = 0; i < 6; i++) k.box(glyph, 0.34, 0.12 + (i % 3) * 0.14, 0.05, { p: [x, y + 3 + i * 1.35, z + 0.86 - i * 0.05] }, 0);
  }
  for (const c of around(16, 6, 24, 60, 1.1)) { if (Math.abs(c.x) < 14) continue; const y = height(c.x, c.z); k.cyl(smooth, 1.1, 1.2, 2 + c.r() * 5, { p: [c.x, y + 0.7, c.z], r: [c.r() > 0.5 ? 1.5 : 0.04, c.r() * 6, c.r() * 0.1] }, 18); }
  group.add(k.build());
  // Palmeras.
  const pk = new Kit(), frond = mat({ color: "#55682a", color2: "#8a7c36", rough: 0.8, side: THREE.DoubleSide, rim: 0.7, wind: 0.0016 });
  pk.tube(mat({ color: "#7a5836", rough: 0.95, pattern: "scales", scale: 3, bump: 0.05 }), [[0, -0.5, 0], [0.3, 2.5, 0], [0.9, 5.4, 0.1]], 0.24);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, L = 3 + (i % 3) * 0.4; const s: [number, number, number][][] = []; for (let j = 0; j <= 7; j++) { const u = j / 7, w = 0.42 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)), x = u * L, y = Math.sin(u * 2.2) * 0.9 - u * u * 1.5; s.push([[x, y - w * 0.45, -w], [x, y, 0], [x, y - w * 0.45, w]]); } pk.add(frond, loft(s), { p: [0.9, 5.4, 0.1], r: [0, a, 0] }); }
  const palms: Place[] = []; for (const c of around(26, 15, 30, 92, 1.2)) if (Math.abs(c.x) > 19) palms.push({ p: [c.x, height(c.x, c.z), c.z], r: [0, c.r() * 6, 0], s: 1 + c.r() * 0.6 });
  for (const m of pk.build().children as THREE.Mesh[]) group.add(scatter(m.geometry, m.material as THREE.Material, palms));
  group.add(ambient({ count: 420, color: "#ffd59a", size: 0.05, fall: [3.4, -0.15, 0.4], sway: 0.6, box: [60, 9, 56], power: 0.6 }, q.density));

  // Escarabajo de oro.
  const lapis = mat({ color: "#123a8c", color2: "#0d5f8c", rough: 0.2, metal: 0.5, pattern: "marble", scale: 1.4, bump: 0.01, coat: 1, rim: 1.5 }), dark = mat({ color: "#2a1d12", rough: 0.4, metal: 0.8, rim: 0.7 });
  const b = new Kit();
  b.pair(lapis, () => new THREE.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, Math.PI / 2), { p: [0.5, 0.72, 0.6], s: [0.86, 0.92, 1.75], r: [0, -0.1, 0] }).box(gold, 0.09, 0.12, 3.3, { p: [0, 1.6, 0.55], r: [0.03, 0, 0] });
  for (let i = 0; i < 3; i++) b.pair(gold, () => new THREE.TorusGeometry(1.0, 0.035, 6, 26, Math.PI), { p: [0.5, 0.72, -0.2 + i * 0.75], s: [0.88 - i * 0.08, 0.95 - i * 0.07, 1] });
  b.add(gold, new THREE.SphereGeometry(1.32, 30, 16), { p: [0, 0.68, 0.4], s: [1, 0.34, 1.55] }).add(gold, new THREE.SphereGeometry(0.95, 26, 14), { p: [0, 0.88, -1.25], s: [1.22, 0.6, 0.62] }).add(gold, new THREE.SphereGeometry(0.55, 22, 14), { p: [0, 0.82, -1.95], s: [1.1, 0.7, 0.8] });
  b.pair(lit("#7fe3ff", 3), () => new THREE.SphereGeometry(0.12, 10, 8), { p: [0.4, 1.0, -2.2] }).pair(gold, () => plate([[0, 0], [0.5, 0.1], [0.75, 0.6], [0.55, 0.45], [0.2, 0.3]], 0.12), { p: [0.2, 0.72, -2.3], r: [-Math.PI / 2, 0, 0] });
  const turret = b.build();
  const legs: THREE.Object3D[] = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = new Kit().tube(gold, [[0, 0, 0], [s * 0.75, 0.42, (i - 1) * 0.3], [s * 1.25, -0.3, (i - 1) * 0.65], [s * 1.5, -0.68, (i - 1) * 0.85]], 0.09, {}, 14).sph(dark, 0.13, { p: [s * 0.75, 0.42, (i - 1) * 0.3] }, 10).build(); g.position.set(s * 0.95, 0.62, -0.9 + i * 0.95); turret.add(g); legs.push(g); }
  const disc = new THREE.Group(); disc.add(new Kit().cyl(lit("#ffb836", 1.0), 0.42, 0.42, 0.07, { r: [Math.PI / 2, 0, 0] }, 40).tor(gold, 0.47, 0.06).build(), glow("#ffc34a", 2.6, 0.7)); disc.position.set(0, 1.95, -1.7); turret.add(disc);
  turret.add(new Kit().tube(gold, [[-0.25, 1.1, -1.7], [-0.62, 1.7, -1.7], [-0.4, 2.35, -1.7]], 0.07).tube(gold, [[0.25, 1.1, -1.7], [0.62, 1.7, -1.7], [0.4, 2.35, -1.7]], 0.07).build());
  turret.position.y = height(0, 0) + 0.15;

  // Sarcófago alado.
  const e = new Kit(), prof: [number, number][] = [[-0.36, -1.7], [0.36, -1.7], [0.56, -0.9], [0.78, 0.55], [0.62, 0.95], [0.5, 1.6], [0.26, 1.85], [-0.26, 1.85], [-0.5, 1.6], [-0.62, 0.95], [-0.78, 0.55], [-0.56, -0.9]];
  e.ext(gold, prof, 0.6, {}, 0.12).ext(lapis, prof.map(([x, y]) => [x * 0.78, y * 0.84 - 0.1]), 0.2, { p: [0, 0, 0.36] }, 0.05).add(gold, new THREE.SphereGeometry(0.42, 22, 16), { p: [0, 1.25, 0.5], s: [0.85, 1.05, 0.6] });
  for (let i = 0; i < 6; i++) e.box(gold, 0.95 - i * 0.07, 0.07, 0.1, { p: [0, 0.35 - i * 0.3, 0.52] }, 0.02);
  e.pair(lit("#ff4b2a", 3.4), () => new THREE.SphereGeometry(0.085, 8, 6), { p: [0.15, 1.3, 0.75] });
  const foe = e.build(), wings: THREE.Object3D[] = [];
  for (const s of [-1, 1]) { const w = new Kit(); for (let i = 0; i < 8; i++) w.add(i % 2 ? lapis : gold, plate([[0, 0], [s * (2.6 - i * 0.2), 0.14], [s * (2.75 - i * 0.2), 0], [s * (2.6 - i * 0.2), -0.14], [0, -0.16]], 0.04, 0.015), { p: [0, -i * 0.12, -i * 0.02], r: [0, 0, s * (0.42 - i * 0.13)] }); const g = w.build(); g.position.set(s * 0.6, 0.65, -0.1); foe.add(g); wings.push(g); }
  foe.add(at(glow("#ff7a3a", 3.6, 0.5), V(0, 1.3, 0.8)));
  return {
    accent: "#ffc53d",
    sky: { zenith: "#3a6fa8", horizon: "#f0bd7c", ground: "#a87a4a", curve: 0.45, sun: { dir: [0.42, 0.24, -1], color: "#ffcf8a", size: 0.026, power: 13, halo: 0.9 }, clouds: { cover: 0.34, scale: 0.55, lit: "#ffe3bd", dark: "#b48f80", seed: 12, soft: 0.45 } },
    key: { color: "#ffcf92", power: 3.5, dir: [0.85, 0.55, -0.35] }, hemi: { sky: "#9ec0e6", ground: "#b07c44", power: 1.0 }, env: 0.7, rim: "#ffcf8a",
    fog: { color: "#c49468", density: 0.0052, sun: "#d98a3c" },
    look: { exposure: 0.68, contrast: 1.02, saturation: 1.1, shadow: "#ecf0ff", light: "#fff4e0", bloom: 0.32 }, rays: 0.5,
    group, vehicle: { body: new THREE.Group(), turret, muzzle: V(0, 1.95, -1.85) }, enemy: { group: foe, y: 2.7 },
    shot: { group: new Kit().cyl(lit("#ffd466", 2.6), 0.5, 0.5, 0.08, {}, 30).tor(gold, 0.55, 0.07, { r: [Math.PI / 2, 0, 0] }).build(false), arc: 0, color: "#ffc53d", smoky: false, size: 0.45 },
    burst: { colors: ["#ffcc33", "#ff9500", "#7fe3ff"], shard: "#d9a441", gravity: -3 }, laneY: height(0, -2) + 0.45,
    update({ t, aim }) {
      disc.rotation.z = t * 0.7; legs.forEach((l, i) => { l.rotation.y = Math.sin(t * 2 + i * 2.2 + aim * 26) * 0.09; });
      wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * Math.sin(t * 2.6) * 0.38; }); foe.rotation.y = Math.sin(t * 0.8) * 0.16;
    },
  };
};

// ───────────────────────────── 6 · Fiordo Polar ─────────────────────────────
export const fjord: Builder = (q) => {
  const group = new THREE.Group();
  const water = new Water({ amp: 0.26, length: 15, speed: 0.5, deep: "#021019", shallow: "#0a3444", foam: 0.1, ripple: 0.5, flow: 0.7 });
  group.add(water.mesh);
  const cliffM = mat({ color: "#3a4654", color2: "#26303d", rough: 0.9, pattern: "strata", scale: 0.22, bump: 0.7, top: "#dbe9f5", topAmount: 0.62, rim: 0.5 });
  const height = (x: number, z: number) => { const s = THREE.MathUtils.smoothstep(Math.abs(x + Math.sin(z * 0.017) * 14), 30 + -z * 0.03, 105); return -5 + s * (12 + ridged(x * 0.012 + 2, z * 0.012, 5, 4) * 74) - THREE.MathUtils.smoothstep(z, -330, -200) * 0 + THREE.MathUtils.smoothstep(-z, 230, 360) * (18 + ridged(x * 0.01, z * 0.01, 4, 8) * 58); };
  const cliffs = new THREE.Mesh(terrain(400, 140, height), cliffM); group.add(cliffs);
  const ice = mat({ color: "#b9dcef", color2: "#7fb7d6", rough: 0.28, pattern: "cracks", scale: 0.5, bump: 0.12, coat: 0.7, top: "#eef6fc", topAmount: 0.62, rim: 1.3 });
  const floes: Place[] = [], bergs: Place[] = [];
  for (const c of around(70, 31, 12, 90, 1.25)) { if (Math.abs(c.x) < 7 && c.z > -50) continue; const s = 0.8 + c.r() * 2.6; floes.push({ p: [c.x, 0.02, c.z], r: [0, c.r() * 6, 0], s: [s, 0.26, s * (0.6 + c.r() * 0.6)] }); }
  for (const [x, z, s] of [[-25, -58, 8], [31, -76, 11], [-42, -112, 15], [16, -132, 9]]) bergs.push({ p: [x, 0, z], r: [0, x, 0.1], s: [s, s * 1.15, s * 0.8] });
  const floeMesh = scatter(rock(4, 2, 0.35), ice, floes); group.add(floeMesh, scatter(rock(14, 1, 0.8).toNonIndexed(), mat({ color: "#a9d4ec", color2: "#5e9cc4", rough: 0.24, flat: true, coat: 0.8, top: "#f2f8fc", topAmount: 0.4, rim: 1.4 }), bergs));
  // Aurora: tres cortinas que ondulan.
  const auroraM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uTime: shared.uTime, tNoise: shared.tNoise },
    vertexShader: "uniform float uTime; varying vec2 vUv; void main() { vUv = uv; vec3 p = position; p.z += sin(p.x * 0.019 + uTime * 0.13) * 26.0 + sin(p.x * 0.047 - uTime * 0.21) * 9.0; p.y += sin(p.x * 0.013 + uTime * 0.1) * 9.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }",
    fragmentShader: "uniform float uTime; uniform sampler2D tNoise; varying vec2 vUv; void main() { float r = texture2D(tNoise, vec2(vUv.x * 3.1 + uTime * 0.006, uTime * 0.004)).r; float f = texture2D(tNoise, vec2(vUv.x * 17.0 - uTime * 0.013, vUv.y * 0.12)).r; float y = vUv.y; float a = smoothstep(0.0, 0.1, y) * pow(1.0 - y, 1.7) * smoothstep(0.34, 0.8, r) * (0.35 + f) * smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x); vec3 c = mix(vec3(0.1, 1.0, 0.55), vec3(0.45, 0.25, 1.0), smoothstep(0.12, 0.75, y + (r - 0.5) * 0.3)); gl_FragColor = vec4(c * a * 1.25, 1.0); }" });
  for (const [z, y, h] of [[-230, 108, 88], [-275, 128, 110], [-200, 134, 74]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(520, h, 90, 1), auroraM); m.position.set(z === -275 ? 60 : -40, y, z); m.frustumCulled = false; group.add(m); }
  group.add(ambient({ count: 1100, color: "#dcecff", size: 0.055, fall: [1.1, -1.5, 0.5], sway: 0.9, box: [54, 22, 50], power: 0.7 }, q.density));

  // Narval de metal.
  const skin = mat({ color: "#7894a6", color2: "#4b6478", rough: 0.3, metal: 0.75, pattern: "scales", scale: 2.4, bump: 0.025, coat: 0.7, rim: 1.7 }), belly = mat({ color: "#c5d3dc", rough: 0.4, metal: 0.5, rim: 1 }), dark = mat({ color: "#18222c", rough: 0.4, metal: 0.8 }), ivory = mat({ color: "#e8dcc2", rough: 0.35, coat: 0.6, rim: 1.2 }), cyan = lit("#66e4ff", 2.6);
  const b = new Kit();
  b.lathe(skin, [[0, -2.9], [0.12, -2.8], [0.42, -1.9], [0.85, -0.6], [1.0, 0.4], [0.9, 1.3], [0.62, 1.95], [0.25, 2.25], [0, 2.32]].map(([x, y]) => [x, y]), { p: [0, 0.35, 0], r: [-Math.PI / 2, 0, 0], s: [1, 1, 0.92] }, 30);
  b.sph(belly, 0.8, { p: [0, 0.1, -0.7], s: [1, 0.8, 1.9] }).pair(cyan, () => new THREE.SphereGeometry(0.08, 10, 8), { p: [0.66, 0.6, -1.68] });
  for (let i = 0; i < 5; i++) b.tor(dark, 1.01 - Math.abs(i - 1.5) * 0.1, 0.025, { p: [0, 0.35, -0.95 + i * 0.62] }, 36);
  for (let i = 0; i < 6; i++) b.ext(dark, [[-0.2, 0], [0.2, 0], [-0.12, 0.32]], 0.05, { p: [0, 1.22 - i * i * 0.022, -0.35 + i * 0.45], r: [0, Math.PI / 2, 0] }, 0.015).sph(cyan, 0.05, { p: [0, 1.34 - i * i * 0.025, -0.1 + i * 0.45] }, 8);
  const turret = new THREE.Group(), whale = b.build(); turret.add(whale);
  const tail = new THREE.Group(); tail.position.set(0, 0.35, 2.6); tail.add(new Kit().pair(skin, () => plate([[0, -0.3], [0.7, -0.1], [1.5, 0.55], [0.75, 0.42], [0, 0.35]], 0.09, 0.04), { p: [0, 0, 0.3], r: [Math.PI / 2, 0, 0] }).build()); whale.add(tail);
  const fins = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.85, 0.15, -0.8); g.add(new Kit().add(skin, plate([[0, -0.35], [s * 1.1, 0.25], [s * 1.2, 0.5], [s * 0.6, 0.45], [0, 0.35]], 0.1, 0.04), { r: [Math.PI / 2, 0, 0] }).build()); whale.add(g); return g; });
  const tusk = new Kit().rod(ivory, 0.02, 0.13, 2.4, { p: [0, 0.62, -3.3], r: [0.12, 0, 0] }); const sp: [number, number, number][] = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * 34, rr = 0.125 * (1 - u) + 0.022; sp.push([Math.cos(a) * rr, 0.48 + u * 0.29 + Math.sin(a) * rr, -2.15 - u * 2.35]); }
  whale.add(tusk.tube(cyan, sp, 0.018, {}, 220).build());

  // Copo de cristal.
  const crystal = mat({ color: "#bfe8ff", color2: "#6cc4f0", rough: 0.1, metal: 0.25, flat: true, coat: 1, rim: 2.6, vary: 0.1, bump: 0, emissive: "#1f6f9c", glow: 0.5 });
  const e = new Kit();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const at = (d: number, off: number): [number, number, number] => [Math.cos(a) * d - Math.sin(a) * off, Math.sin(a) * d + Math.cos(a) * off, 0]; e.add(crystal, new THREE.OctahedronGeometry(1, 0), { p: at(0.95, 0), r: [0, 0, a], s: [0.95, 0.2, 0.2] }); for (const s of [-1, 1]) e.add(crystal, new THREE.OctahedronGeometry(1, 0), { p: at(1.05, s * 0.3), r: [0, 0, a + s * 0.95], s: [0.42, 0.12, 0.12] }).add(crystal, new THREE.OctahedronGeometry(1, 0), { p: at(1.5, s * 0.17), r: [0, 0, a + s * 0.95], s: [0.26, 0.09, 0.09] }); }
  e.add(crystal, new THREE.IcosahedronGeometry(0.46, 0));
  const flake = e.build(), foe = new THREE.Group(); foe.add(flake, new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), lit("#8df0ff", 3)), glow("#58cfff", 5, 0.6));
  return {
    accent: "#5fe3ff",
    sky: { zenith: "#040a1c", horizon: "#1b4a5e", ground: "#030a10", curve: 0.42, sun: { dir: [0.55, 0.34, -0.9], color: "#cfe4ff", size: 0.02, power: 3, halo: 0.16 }, stars: 0.8, extra: "{ float g = exp(-pow((d.y - 0.34) * 4.2, 2.0)) * smoothstep(0.35, -0.6, d.z); col += vec3(0.03, 0.26, 0.15) * g * (0.5 + 0.8 * fbm3(vec3(d.xz * 4.0, 1.0))); }" },
    key: { color: "#bcd8ff", power: 2.3, dir: [0.7, 0.75, 0.05] }, hemi: { sky: "#3f8f8e", ground: "#1b3550", power: 1.3 }, env: 1.8, rim: "#79f2d0",
    fog: { color: "#173c4b", density: 0.0048, sun: "#16323f" },
    look: { exposure: 0.88, contrast: 1.06, saturation: 1.08, shadow: "#eaf2ff", light: "#f6fbff", bloom: 0.5 }, rays: 0,
    group, vehicle: { body: new THREE.Group(), turret, muzzle: V(0, 0.82, -4.5) }, enemy: { group: foe, y: 2.5 },
    shot: { group: new Kit().add(crystal, new THREE.OctahedronGeometry(1, 0), { s: [0.16, 0.16, 0.8] }).sph(lit("#a5f2ff", 2), 0.12, { p: [0, 0, 0.5] }).build(false), arc: 0, color: "#7fe9ff", smoky: false, size: 0.42 },
    burst: { colors: ["#5fdcff", "#d8f6ff", "#ffffff"], shard: "#a8dcf4", gravity: -1.8 }, laneY: 0.5,
    update({ t }) {
      water.float(whale, 0, 0, t, 0.06, 0.8); whale.rotation.x += Math.sin(t * 0.9) * 0.025; tail.rotation.x = Math.sin(t * 1.7) * 0.28; fins.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(t * 1.3) * 0.18); });
      flake.rotation.set(Math.sin(t * 0.6) * 0.35, Math.sin(t * 0.8) * 0.5, t * 0.5); floeMesh.position.y = Math.sin(t * 0.7) * 0.06;
    },
  };
};

// ───────────────────────────── 7 · Río de la Jungla ─────────────────────────────
export const jungle: Builder = (q) => {
  const group = new THREE.Group();
  const water = new Water({ amp: 0.1, length: 9, speed: 0.5, deep: "#0a1f14", shallow: "#2c4a22", foam: 0.12, flow: 3.2, ripple: 0.85, reflect: 0.9 });
  group.add(water.mesh);
  const r = rng(61), leaf = (c: string, c2: string, wind = 0.004) => mat({ color: c, color2: c2, rough: 0.62, side: THREE.DoubleSide, wind, scale: 0.8, vary: 0.7, bump: 0.05, rim: 1.1 });
  const bark = mat({ color: "#4b3a28", color2: "#38402a", rough: 0.95, pattern: "wood", scale: 1.2, bump: 0.12, top: "#4f6a24", topAmount: 0.4, rim: 0.6 });
  const green = leaf("#2f5a1e", "#5d7d24", 0.0006), fernM = leaf("#3e7424", "#82942c", 0.02), vine = leaf("#35521c", "#4d6a22", 0);
  // Árbol gigante con raíces tabulares, copa y lianas.
  const tk = new Kit();
  tk.lathe(bark, [[1.9, -2], [1.25, 0.6], [0.85, 3], [0.7, 9], [0.62, 15], [0.4, 20]], {}, 14);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28 + 0.3; tk.add(bark, plate([[0, -1.5], [3.2, -1.5], [1.7, 0], [0.75, 2.2], [0.3, 4.4], [0, 4.4]], 0.28, 0.08), { p: [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], r: [0, -a, 0] }); tk.tube(bark, [[0, 13 + i * 0.7, 0], [Math.cos(a) * 3, 16 + i * 0.6, Math.sin(a) * 3], [Math.cos(a) * 6.5, 17.5 + i * 0.5, Math.sin(a) * 6.5]], 0.26, {}, 8); }
  for (let i = 0; i < 15; i++) { const a = r() * 6.28, d = 1 + r() * 7; tk.add(green, rock(i + 30, 2, 0.95), { p: [Math.cos(a) * d, 16.5 + r() * 5, Math.sin(a) * d], s: [2.6 + r() * 1.7, 1.1 + r() * 0.7, 2.6 + r() * 1.7] }); }
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = 2.5 + r() * 4.5, x = Math.cos(a) * d, z = Math.sin(a) * d; tk.tube(vine, [[x, 17, z], [x + 0.4, 11 + r() * 3, z], [x - 0.2, 5 + r() * 5, z + 0.3]], 0.05, {}, 10); }
  const tree = tk.build().children as THREE.Mesh[];
  // Helecho grande.
  const fk = new Kit();
  for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.28 + r(), L = 1.7 + r() * 0.9, s: [number, number, number][][] = []; for (let j = 0; j <= 6; j++) { const u = j / 6, w = 0.27 * Math.sin(Math.PI * (u * 0.86 + 0.12)), x = u * L * 0.8, y = Math.sin(u * 2.5) * L * 0.62; s.push([[x, y - w * 0.3, -w], [x, y, 0], [x, y - w * 0.3, w]]); } fk.add(fernM, loft(s), { r: [0, a, 0] }); }
  const fern = fk.build().children as THREE.Mesh[];
  const bankY = (x: number) => THREE.MathUtils.smoothstep(Math.abs(x), 15, 24) * 2.4 - 0.7;
  const mud = mat({ color: "#3a3320", color2: "#3f4a20", rough: 0.95, scale: 0.4, bump: 0.2, vary: 0.5, top: "#3f5a1f", topAmount: 0.35 });
  const eyes = lit("#ffc34d", 1.8);
  const LEN = 70, tiles: THREE.Group[] = [];
  const stone = mat({ color: "#77725f", color2: "#4c5a34", rough: 0.95, pattern: "brick", scale: 0.7, bump: 0.18, top: "#4f6d24", topAmount: 0.62, rim: 0.6 });
  for (let n = 0; n < 3; n++) {
    const g = new THREE.Group(), trees: Place[] = [], ferns: Place[] = [], rr = rng(90 + n);
    for (const s of [-1, 1]) {
      const bank = new THREE.PlaneGeometry(70, LEN, 22, 14).rotateX(-Math.PI / 2).translate(s * 49, 0, 0), p = bank.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.sin((z / LEN) * Math.PI * 2) * 1.4; p.setY(i, bankY(x + e) + fbm(x * 0.12, (z / LEN) * 8, 3, 5, 8) * 1.5 * THREE.MathUtils.smoothstep(Math.abs(x), 16, 26)); }
      bank.computeVertexNormals(); const m = new THREE.Mesh(bank, mud); m.receiveShadow = true; g.add(m);
      for (let i = 0; i < 9; i++) { const x = s * (22 + rr() * 36), z = (rr() - 0.5) * LEN; trees.push({ p: [x, bankY(x) + 0.4, z], r: [0, rr() * 6, (rr() - 0.5) * 0.1], s: 0.85 + rr() * 0.6 }); }
      for (let i = 0; i < 46; i++) { const x = s * (16.5 + rr() ** 1.6 * 22), z = (rr() - 0.5) * LEN; ferns.push({ p: [x, bankY(x) + 0.25, z], r: [0, rr() * 6, 0], s: 0.8 + rr() * 1.1 }); }
    }
    for (const m of tree) g.add(scatter(m.geometry, m.material as THREE.Material, trees)); for (const m of fern) g.add(scatter(m.geometry, m.material as THREE.Material, ferns, false));
    const ruin = new Kit(), side = n % 2 ? 1 : -1, x = side * 20;
    ruin.box(stone, 4.4, 1.4, 4.4, { p: [x, 0.8, 0] }, 0.1).box(stone, 3, 4.6, 2.8, { p: [x, 3.6, 0] }, 0.15).box(stone, 3.8, 0.7, 3.5, { p: [x, 6.1, 0] }, 0.1).box(stone, 2.4, 1.5, 2.2, { p: [x, 7.1, 0] }, 0.2);
    ruin.add(stone, new THREE.SphereGeometry(1, 18, 12), { p: [x, 4.1, 1.35], s: [1, 1.2, 0.55] }); for (const o of [-0.38, 0.38]) ruin.box(eyes, 0.36, 0.13, 0.12, { p: [x + o, 4.35, 1.84] }, 0); g.add(ruin.build());
    g.position.z = -n * LEN; group.add(g); tiles.push(g);
  }
  // Fondo de selva: cierra el horizonte por donde aparecen los tramos nuevos.
  const wall: Place[] = []; for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 11 + r() * 6; wall.push({ p: [x, 0, -172 - r() * 34], r: [0, r() * 6, 0], s: 1.3 + r() * 0.8 }); }
  for (const m of tree) group.add(scatter(m.geometry, m.material as THREE.Material, wall, false));
  // Rayos de sol entre las copas.
  const shaftM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uTime: shared.uTime },
    vertexShader: "varying vec2 vUv; varying vec3 vWp; void main() { vUv = uv; vWp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }",
    fragmentShader: "uniform float uTime; varying vec2 vUv; varying vec3 vWp; void main() { float a = pow(sin(vUv.x * 3.1416), 2.0) * smoothstep(0.0, 0.4, vUv.y) * (0.65 + 0.35 * sin(uTime * 0.4 + vWp.z)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.5) * a * 0.085, 1.0); }" });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3 + r() * 3.5, 36), shaftM); m.position.set((r() - 0.5) * 38, 13, -14 - i * 8); m.rotation.z = -0.42; group.add(m); }
  group.add(ambient({ count: 260, color: "#ffe99a", size: 0.07, fall: [0.2, 0.06, 0.9], sway: 1.4, twinkle: 0.9, box: [40, 12, 46] }, q.density));

  // Canoa artillada.
  const wood = mat({ color: "#8a5a30", color2: "#66401f", rough: 0.5, pattern: "wood", scale: 2.2, bump: 0.04, coat: 0.4, rim: 0.9 }), brass = mat({ color: "#c8973f", rough: 0.3, metal: 1, rim: 1 }), hide = mat({ color: "#a33b22", color2: "#c9892e", rough: 0.85, pattern: "scales", scale: 3, bump: 0.04 }), dark = mat({ color: "#2d2118", rough: 0.8 });
  const sec = (z: number, w: number, top: number, bot: number, t = 0): [number, number, number][] => [[-w + t, top, z], [-w * 0.86 + t, (top + bot) * 0.45, z], [-w * 0.35, bot + t, z], [w * 0.35, bot + t, z], [w * 0.86 - t, (top + bot) * 0.45, z], [w - t, top, z]];
  const shape: [number, number, number, number][] = [[3.1, 0.04, 1.35, 0.5], [2.6, 0.45, 0.92, 0.05], [1.4, 0.9, 0.62, -0.2], [0, 1.02, 0.55, -0.25], [-1.6, 0.88, 0.64, -0.2], [-2.9, 0.42, 1.0, 0.1], [-3.6, 0.04, 1.6, 0.7]];
  const bk = new Kit().add(wood, loft(shape.map((s) => sec(...s)))).add(dark, loft(shape.map((s) => sec(...s, Math.min(0.07, s[1] * 0.5)).reverse())));
  for (const s of [-1, 1]) bk.tube(brass, shape.map(([z, w, top]) => [s * w, top + 0.02, z] as [number, number, number]), 0.05, {}, 40);
  for (const z of [1.5, 0.3]) bk.box(wood, 1.7, 0.09, 0.34, { p: [0, 0.42, z] }, 0.03); bk.box(hide, 0.9, 0.4, 0.7, { p: [-0.2, 0.42, 1.95] }, 0.15).cyl(brass, 0.22, 0.26, 0.42, { p: [0.45, 0.4, 1.0] }, 14).cyl(wood, 0.28, 0.4, 0.75, { p: [0, 0.4, -1.1] }, 14);
  bk.tube(brass, [[0, 1.2, 2.95], [0, 2.1, 3.0], [0, 2.25, 2.65]], 0.04).box(lit("#ffc56b", 2.8), 0.18, 0.26, 0.18, { p: [0, 1.98, 2.62] }, 0.04);
  const body = new THREE.Group(), boat = bk.build(); body.add(boat); boat.add(at(glow("#ffb04a", 2.4, 0.7), V(0, 1.98, 2.65)));
  const turret = new THREE.Group();
  const gun = new Kit().rod(brass, 0.13, 0.19, 2.1, { p: [0, 1.25, -1.9] }).rod(wood, 0.24, 0.24, 0.8, { p: [0, 1.25, -0.95] }).add(brass, new THREE.ConeGeometry(0.27, 0.42, 18, 1, true).rotateX(Math.PI / 2), { p: [0, 1.25, -2.95] }).tor(brass, 0.2, 0.04, { p: [0, 1.25, -1.4] }).tor(brass, 0.17, 0.04, { p: [0, 1.25, -2.2] }).box(brass, 0.12, 0.5, 0.3, { p: [0, 1.0, -1.05] }).pair(hide, () => plate([[0, 0], [0.5, 0.5], [0.12, 0.34]], 0.03), { p: [0.14, 1.35, -0.7] }).build();
  turret.add(gun);

  // Avispón mecánico.
  const chitin = mat({ color: "#d99a1c", color2: "#b8760f", rough: 0.3, metal: 0.6, coat: 0.8, rim: 1.4 }), black = mat({ color: "#17130f", rough: 0.28, metal: 0.7, coat: 0.8, rim: 1.5 });
  const e = new Kit(); for (let i = 0; i < 6; i++) e.sph(i % 2 ? black : chitin, 0.62 - Math.abs(i - 1.4) * 0.09, { p: [0, -0.1 - i * 0.17, -0.55 - i * 0.3], s: [1, 0.92, 0.6] }, 20);
  e.cyl(black, 0, 0.08, 0.65, { p: [0, -1.22, -2.35], r: [-2.05, 0, 0] }, 8).sph(black, 0.62, { p: [0, 0.08, 0.15], s: [1.05, 0.95, 1.1] }).sph(chitin, 0.46, { p: [0, 0.02, 0.95], s: [1.15, 0.9, 0.8] }).pair(lit("#ff5a1a", 2.8), () => new THREE.SphereGeometry(0.24, 14, 10), { p: [0.33, 0.14, 1.08], s: [0.8, 1.15, 0.8] });
  e.pair(black, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.12, 0.35, 1.1), V(0.4, 1.0, 1.3), V(0.7, 0.9, 1.8)), 10, 0.035, 6)).pair(black, () => plate([[0, 0], [0.12, -0.5], [-0.1, -0.35]], 0.08), { p: [0.14, -0.22, 1.2] });
  for (let i = 0; i < 3; i++) e.pair(black, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.3, -0.35, 0.3 - i * 0.3), V(1.05, -0.3, 0.4 - i * 0.4), V(0.85, -1.25, 0.2 - i * 0.5)), 8, 0.045, 6));
  const foe = e.build(), wings = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.3, 0.55, 0.1); for (const [L, y] of [[2.3, 0.2], [1.6, -0.5]]) { const w = new THREE.Mesh(new THREE.CircleGeometry(1, 22).scale(L / 2, 0.36, 1).translate((s * L) / 2, 0, 0), lit("#ffdf9a", 0.42, 0.7)); w.rotation.set(-1.2, 0, s * y * 0.6); g.add(w); } foe.add(g); return g; });
  foe.add(at(glow("#ff8a2a", 3.2, 0.5), V(0, 0.1, 1.2)));
  return {
    accent: "#d4ff4a",
    sky: { zenith: "#5d8a86", horizon: "#b9bf96", ground: "#26331a", curve: 0.5, sun: { dir: [0.3, 0.42, -1], color: "#fff0b8", size: 0.03, power: 7, halo: 0.8 }, clouds: { cover: 0.5, scale: 0.7, lit: "#fff6d8", dark: "#9aa88a", soft: 0.5 } },
    key: { color: "#ffeab0", power: 3.3, dir: [0.45, 0.95, -0.35] }, hemi: { sky: "#a9cfae", ground: "#33401a", power: 1.15 }, env: 0.6, rim: "#e6f5a0",
    fog: { color: "#86987a", density: 0.0082, sun: "#b8a45c" },
    look: { exposure: 0.7, contrast: 1.12, saturation: 1.12, shadow: "#eaf4f2", light: "#fffbe6", bloom: 0.34 }, rays: 0.45,
    group, vehicle: { body, turret, muzzle: V(0, 1.25, -3.15), recoil: gun }, enemy: { group: foe, y: 2.7 },
    shot: { group: new Kit().rod(brass, 0.01, 0.07, 0.9).sph(lit("#dcff66", 3), 0.17, { p: [0, 0, 0.3] }).build(false), arc: 0, color: "#c8ff3a", smoky: false, size: 0.4 },
    burst: { colors: ["#ffe600", "#aaff00", "#ffffff"], shard: "#3a2f18", gravity: -2.6 }, laneY: 0.5,
    update({ t }) {
      tiles.forEach((g, i) => { g.position.z = (((t * 3.2 - i * LEN + LEN) % (LEN * 3)) + LEN * 3) % (LEN * 3) - LEN * 2; });
      water.float(body, 0, 0, t, 0.02, 1.2); turret.position.y = body.position.y; wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * 60) * 0.32; }); foe.rotation.z = Math.sin(t * 2.3) * 0.12;
    },
  };
};

// ───────────────────────────── 8 · Tormenta Eléctrica ─────────────────────────────
export const storm: Builder = (q) => {
  const group = new THREE.Group();
  const sea = cloudSea({ y: -19, amp: 17, scale: 0.0062, lit: "#9a9ac0", shade: "#14142a", glow: "#6a5ac0", drift: [0, -5.5] }); group.add(sea);
  // Cúmulos de volutas suaves que miran a la cámara, con luz de esfera y borde deshecho.
  const cumulus = (lit3: string, dark3: string) => new THREE.ShaderMaterial({ toneMapped: false, transparent: true, depthWrite: false,
    uniforms: { uTime: shared.uTime, tNoise: shared.tNoise, uSunDir: shared.uSunDir, uFogSun: shared.uFogSun, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity, uFlash: { value: 0 }, uAt: { value: V(0, 0, 0) }, uLit: { value: new THREE.Color(lit3) }, uDark: { value: new THREE.Color(dark3) } },
    vertexShader: "varying vec3 vWp; varying vec2 vQ; varying float vS; void main() { vec4 c = modelMatrix * vec4(instanceMatrix[3].xyz, 1.0); float s = length(instanceMatrix[0].xyz) * length(modelMatrix[0].xyz); vS = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9, 78.2, 37.7))) * 437.5); vQ = position.xy; vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vWp = c.xyz + (r * position.x + u * position.y) * s * 1.5; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }",
    fragmentShader: `${FOG_GLSL} uniform float uFlash, uTime; uniform vec3 uAt, uLit, uDark; uniform sampler2D tNoise; varying vec3 vWp; varying vec2 vQ; varying float vS;
      void main() { vec2 q = vQ * 0.24 + vS * vec2(3.7, 7.1); float n = texture2D(tNoise, q + uTime * 0.0025).r; float m = texture2D(tNoise, q * 2.6 - uTime * 0.004).r; float r = length(vQ);
        float d = 1.0 - r + (n - 0.5) * 0.95 + (m - 0.5) * 0.42; float a = smoothstep(0.02, 0.42, d) * smoothstep(1.0, 0.86, r); if (a < 0.01) discard;
        vec3 nn = normalize(vec3(vQ + (vec2(n, m) - 0.5) * 1.3, 0.75)); float l = clamp(dot(nn, normalize(vec3(-0.4, 0.85, 0.3))) * 0.62 + 0.38, 0.0, 1.0);
        vec3 c = mix(uDark, uLit, l * (0.45 + m * 0.75)); c += vec3(0.62, 0.6, 1.0) * uFlash * (0.3 + n) * exp(-length(vWp - uAt) * 0.022); gl_FragColor = vec4(airFog(c, vWp), a * 0.94); }` });
  const r = rng(23), puffs: Place[] = [], bank = cumulus("#8f8fb4", "#15152a"), body8 = cumulus("#7d7aa8", "#121024");
  for (const [x, z, s, n] of [[-62, -96, 14, 13], [70, -120, 18, 14], [-22, -200, 26, 14], [-108, -160, 24, 12], [122, -190, 27, 12], [44, -88, 7, 8], [-36, -70, 6, 7]]) for (let i = 0; i < n; i++) { const u = i / n; puffs.push({ p: [x + (r() - 0.5) * s * 2.4 * (1 - u * 0.4), -13 + u * s * 2.4, z + (r() - 0.5) * s * 1.4], s: s * (0.55 + r() * 0.5) * (1 - u * 0.25) }); }
  const byDepth = (l: Place[]) => l.sort((p1, p2) => p1.p![2] - p2.p![2]);
  const clouds = scatter(new THREE.PlaneGeometry(2, 2), bank, byDepth(puffs), false); clouds.frustumCulled = false; group.add(clouds);
  // Relámpagos: trazo nuevo en cada descarga.
  const bolts = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), lit("#c9b2ff", 5, 0.99)); m.frustumCulled = false; group.add(m); return { m, next: 1 + r() * 2, life: 0 }; });
  const flashGlow = glow("#a98bff", 90, 0.5); group.add(flashGlow);
  const strike = (g: THREE.Mesh, x: number, z: number) => { const pos: number[] = []; const seg = (a: THREE.Vector3, b: THREE.Vector3, w: number) => pos.push(a.x - w, a.y, a.z, a.x + w, a.y, a.z, b.x, b.y, b.z, a.x + w, a.y, a.z, b.x + w * 0.8, b.y, b.z, b.x, b.y, b.z);
    const walk = (p: THREE.Vector3, n: number, w: number, dx: number) => { for (let i = 0; i < n; i++) { const c = p.clone().add(V((Math.random() - 0.5) * 6 + dx, -3.4, (Math.random() - 0.5) * 3)); seg(p, c, w); if (w > 0.12 && Math.random() < 0.24) walk(c.clone(), 5, w * 0.45, (Math.random() - 0.5) * 5); p = c; } };
    walk(V(x, 44, z), 17, 0.3, 0); g.geometry.dispose(); g.geometry = new THREE.BufferGeometry(); g.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); };
  group.add(ambient({ count: 750, color: "#b6b0e8", size: 0.05, fall: [-5, -24, 7], sway: 0, streak: 9, box: [54, 26, 46], power: 0.45, y: -10 }, q.density));

  // Zepelín.
  const silk = mat({ color: "#6a4a8c", color2: "#4c3370", rough: 0.55, metal: 0.25, scale: 0.9, bump: 0.02, rim: 1.7, coat: 0.3 }), stripe = mat({ color: "#d9c9ef", rough: 0.6, rim: 1 }), brass = mat({ color: "#c08b4a", rough: 0.3, metal: 1, rim: 1.2 }), dark = mat({ color: "#1d1826", rough: 0.5, metal: 0.7, pattern: "panel", scale: 2 }), arcL = lit("#c49bff", 2.8);
  const prof: [number, number][] = [[0, -2.7], [0.42, -2.5], [0.85, -1.8], [1.08, -0.8], [1.12, 0.2], [1.0, 1.3], [0.7, 2.2], [0.3, 2.75], [0, 2.85]];
  const b = new Kit().lathe(silk, prof, { p: [0, 1.0, 0], r: [-Math.PI / 2, 0, 0] }, 16);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28; b.tube(i % 2 ? brass : stripe, prof.map(([x, y]) => [Math.cos(a) * (x + 0.015), 1.0 + Math.sin(a) * (x + 0.015), -y] as [number, number, number]), 0.028, {}, 40); }
  for (const y of [-1.2, 0.2, 1.5]) b.tor(brass, 1.07 - Math.abs(y - 0.1) * 0.08, 0.035, { p: [0, 1.0, -y] }, 40);
  for (let i = 0; i < 4; i++) b.add(silk, plate([[0, 0], [0.95, 0.25], [1.0, 0.95], [0.05, 0.95]], 0.07), { p: [0, 1.0, 1.6], r: [Math.PI / 2, (i / 4) * 6.28 + 0.785, 0] });
  b.box(dark, 0.6, 0.42, 1.7, { p: [0, -0.32, -0.3] }, 0.12).pair(lit("#ffd28a", 2), () => new THREE.BoxGeometry(0.02, 0.13, 1.2), { p: [0.31, -0.26, -0.3] }).pair(dark, () => new THREE.CylinderGeometry(0.16, 0.12, 0.7, 14).rotateX(Math.PI / 2), { p: [1.25, 0.25, 0.7] }).pair(brass, () => new THREE.BoxGeometry(0.4, 0.06, 0.14), { p: [1.05, 0.32, 0.7] });
  b.rod(brass, 0.06, 0.14, 0.9, { p: [0, 1.0, -3.15] }); for (let i = 0; i < 4; i++) b.tor(brass, 0.26 - i * 0.045, 0.035, { p: [0, 1.0, -2.95 - i * 0.16] }, 22); b.sph(arcL, 0.13, { p: [0, 1.0, -3.65] });
  const turret = new THREE.Group(), ship = b.build(); turret.add(ship);
  const props = [-1, 1].map((s) => { const g = new Kit().box(brass, 0.06, 0.95, 0.03, {}, 0).box(brass, 0.95, 0.06, 0.03, {}, 0).build(); g.position.set(s * 1.25, 0.25, 1.1); ship.add(g); return g; });
  const tail = glow("#a27bff", 1.6, 0.6); tail.position.set(0, 1, -3.7); ship.add(tail);

  // Nube viva.
  const foe = new THREE.Group(), pk: Place[] = []; for (let i = 0; i < 17; i++) { const a = r() * 6.28, d = 0.3 + r() * 1.05; pk.push({ p: [Math.cos(a) * d * 1.35, (r() - 0.4) * 1.1, Math.sin(a) * d * 0.5 - 0.1], s: 0.62 + r() * 0.42 }); }
  const wisp = scatter(new THREE.PlaneGeometry(2, 2), body8, byDepth(pk), false); wisp.renderOrder = 1; foe.add(wisp);
  const face = new THREE.Group(); face.renderOrder = 2;
  face.add(new Kit().pair(lit("#fff29a", 4), () => plate([[0, 0], [0.36, 0.14], [0.3, -0.05]], 0.06), { p: [0.16, 0.12, 1.12] }).ext(lit("#d9b8ff", 4), [[-0.1, 0.4], [0.28, 0.4], [0.1, -0.05], [0.34, -0.05], [-0.22, -0.95], [-0.02, -0.22], [-0.26, -0.22]], 0.1, { p: [0, -1.05, 1.0] }, 0.02).build(false)); face.traverse((n) => { n.renderOrder = 2; }); foe.add(face);
  const heart = glow("#b38bff", 5.5, 0.8); foe.add(heart);
  let flash = 0;
  return {
    accent: "#c08bff",
    sky: { zenith: "#090a1a", horizon: "#3f3d66", ground: "#0b0918", curve: 0.5, sun: { dir: [0.4, 0.2, -1], color: "#c9a0ff", size: 0.001, power: 0, halo: 0.6 }, clouds: { cover: 0.78, scale: 0.85, lit: "#6f6c98", dark: "#0c0d1e", soft: 0.36, seed: 21 } },
    key: { color: "#d5c4ff", power: 2.5, dir: [-0.4, 0.85, 0.35] }, hemi: { sky: "#6a6aa0", ground: "#2a2848", power: 1.15 }, env: 1.3, rim: "#c7a0ff",
    fog: { color: "#2c2b4c", density: 0.0056, sun: "#4a3f74" },
    look: { exposure: 0.92, contrast: 1.04, saturation: 1.14, shadow: "#eeecff", light: "#fbf6ff", bloom: 0.5 }, rays: 0,
    group, vehicle: { body: new THREE.Group(), turret, muzzle: V(0, 1.0, -3.8) }, enemy: { group: foe, y: 2.6 },
    shot: { group: new Kit().sph(lit("#e6d2ff", 3.4), 0.28).build(false), arc: 0, color: "#b27dff", smoky: false, size: 0.5 },
    burst: { colors: ["#cc66ff", "#e6b3ff", "#fff6c0"], shard: "#3a3158", gravity: -1 }, laneY: 0.4,
    update({ t, dt, enemy }) {
      flash = Math.max(0, flash - dt * 3.4); bank.uniforms.uFlash.value = flash * 2.4; bank.uniforms.uAt.value.copy(flashGlow.position); body8.uniforms.uAt.value.copy(enemy); body8.uniforms.uFlash.value = 0.25 + 0.3 * Math.max(0, Math.sin(t * 9) * Math.sin(t * 2.3));
      for (const b of bolts) { b.next -= dt; b.life -= dt; if (b.next < 0) { b.next = 2.6 + Math.random() * 5; b.life = 0.34; flash = 1; const x = (Math.random() - 0.5) * 170, z = -120 - Math.random() * 70; strike(b.m, x, z); flashGlow.position.set(x, 26, z); } b.m.visible = b.life > 0 && (b.life > 0.22 || Math.sin(b.life * 160) > 0); }
      (flashGlow.material as THREE.SpriteMaterial).opacity = flash * 0.5;
      ship.position.y = 0.3 + Math.sin(t * 0.9) * 0.14; ship.rotation.z = Math.sin(t * 0.7) * 0.035; props.forEach((p) => { p.rotation.z = t * 17; }); tail.scale.setScalar(1.4 + Math.sin(t * 27) * 0.35);
      heart.scale.setScalar(5 + Math.sin(t * 13) * 0.6 + Math.sin(t * 31) * 0.4);
    },
  };
};

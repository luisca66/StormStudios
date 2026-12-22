// Mundos 9–13: Abismo, Caldera, Templo Celestial, Mar de la Tranquilidad, El Vórtice.
import * as THREE from "three";
import { Kit, around, glow, lit, mat, plate, rock, scatter, shared, terrain, type Place } from "../kit";
import { fbm, ridged, rng } from "../noise";
import { cloudSea } from "../fluids";
import { ambient } from "../fx";
import { at, loft, type Builder } from "./types";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const beam = (color: string, power: number, fragment = "pow(1.0 - vUv.y, 0.0)") => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
  uniforms: { uTime: shared.uTime, uColor: { value: new THREE.Color(color).multiplyScalar(power) } },
  vertexShader: "varying vec2 vUv; varying vec3 vN, vV; void main() { vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
  fragmentShader: `uniform float uTime; uniform vec3 uColor; varying vec2 vUv; varying vec3 vN, vV; void main() { float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.8); gl_FragColor = vec4(uColor * e * ${fragment}, 1.0); }`,
});

// ───────────────────────────── 9 · Abismo ─────────────────────────────
export const abyss: Builder = (q) => {
  const group = new THREE.Group();
  const height = (x: number, z: number) => { const d = Math.hypot(x, z); return -2.4 + (fbm(x * 0.05, z * 0.05, 4, 7) - 0.5) * 4 * THREE.MathUtils.smoothstep(d, 6, 40) + THREE.MathUtils.smoothstep(Math.abs(x), 26, 95) * ridged(x * 0.02, z * 0.02, 4, 3) * 40; };
  const bed = new THREE.Mesh(terrain(240, 110, height), mat({ color: "#23424e", color2: "#142a38", rough: 0.95, scale: 0.35, bump: 0.3, vary: 0.5, rim: 0.5 })); bed.receiveShadow = true; group.add(bed);
  const r = rng(33), basalt = mat({ color: "#1c2c36", color2: "#28484a", rough: 0.9, pattern: "cracks", scale: 0.7, bump: 0.2, rim: 1 });
  const stones: Place[] = []; for (const c of around(60, 44, 13, 110, 1.3)) { if (Math.abs(c.x) < 9) continue; const s = 0.7 + c.r() ** 2 * 5; stones.push({ p: [c.x, height(c.x, c.z), c.z], r: [c.r() * 6, c.r() * 6, 0], s: [s, s * 1.3, s] }); } group.add(scatter(rock(5, 3, 0.7), basalt, stones));
  // Corales de luz: ramas, tubos y abanicos.
  const coral = (color: string, power: number, kind: number) => {
    const m = mat({ color, color2: "#24405a", emissive: color, glow: power, rough: 0.6, rim: 1.4, vary: 0.8, bump: 0.05, scale: 2 }), k = new Kit(), rr = rng(kind + 3);
    if (kind === 0) for (let i = 0; i < 9; i++) { const a = rr() * 6.28, h = 1 + rr() * 1.9; k.tube(m, [[0, 0, 0], [Math.cos(a) * 0.4, h * 0.5, Math.sin(a) * 0.4], [Math.cos(a) * (0.7 + rr() * 0.4), h, Math.sin(a) * 0.8]], 0.06, {}, 8).sph(lit(color, 1.7), 0.1, { p: [Math.cos(a) * 0.9, h, Math.sin(a) * 0.8] }, 8); }
    else if (kind === 1) for (let i = 0; i < 7; i++) { const x = (rr() - 0.5) * 1.6, z = (rr() - 0.5) * 1.6, h = 0.6 + rr() * 2; k.lathe(m, [[0.12, 0], [0.17, h * 0.8], [0.27, h], [0.2, h - 0.05]], { p: [x, 0, z], r: [(rr() - 0.5) * 0.4, 0, (rr() - 0.5) * 0.4] }, 10); }
    else for (let i = 0; i < 4; i++) k.add(m, new THREE.SphereGeometry(0.7 + rr() * 0.4, 18, 8, 0, 6.28, 0, 1.1), { p: [(rr() - 0.5) * 1.8, 0.4 + i * 0.35, (rr() - 0.5) * 1.8], s: [1, 0.45, 1] });
    return k.build(false).children as THREE.Mesh[];
  };
  [["#18d8ff", 0.4, 0], ["#ff4fb0", 0.17, 1], ["#4fe0a0", 0.09, 2], ["#ff8a3c", 0.14, 1]].forEach(([c, p, kind], i) => { const at: Place[] = []; for (const s of around(Math.round(34 * (0.5 + q.density * 0.5)), 60 + i, 9, 75, 1.25)) { if (Math.abs(s.x) < 5.5) continue; at.push({ p: [s.x, height(s.x, s.z) - 0.1, s.z], r: [0, s.r() * 6, 0], s: 0.8 + s.r() * 1.3 }); } for (const m of coral(c as string, p as number, kind as number)) group.add(scatter(m.geometry, m.material as THREE.Material, at, false)); });
  // Algas altas.
  const ks: [number, number, number][][] = []; for (let j = 0; j <= 12; j++) { const u = j / 12, w = 0.16 * (1 - u * 0.7); ks.push([[-w + Math.sin(j) * 0.1, u * 9, 0], [Math.sin(j) * 0.1, u * 9, 0.05], [w + Math.sin(j) * 0.1, u * 9, 0]]); }
  const kelp: Place[] = []; for (const c of around(130, 71, 16, 80, 1.2)) if (Math.abs(c.x) > 11) kelp.push({ p: [c.x, height(c.x, c.z) - 0.3, c.z], r: [0, c.r() * 6, 0], s: 0.7 + c.r() * 1.1 });
  group.add(scatter(loft(ks), mat({ color: "#1f5a48", color2: "#3f7a3a", rough: 0.6, side: THREE.DoubleSide, wind: 0.011, rim: 1.4 }), kelp, false));
  // Medusas.
  const jellyM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uTime: shared.uTime, uColor: { value: new THREE.Color("#7ab8ff") } },
    vertexShader: "uniform float uTime; varying vec3 vN, vV, vP; void main() { vec3 p = position; float ph = instanceMatrix[3].x; float k = sin(uTime * 1.7 + ph) * 0.14; p.xz *= 1.0 + k * (1.0 - max(p.y, 0.0)); if (p.y < -0.05) p.x += sin(uTime * 1.6 + p.y * 1.7 + ph) * 0.16 * -p.y; vP = p; vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 uColor; varying vec3 vN, vV, vP; void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); float ribs = 0.6 + 0.4 * sin(atan(vP.z, vP.x) * 12.0); vec3 c = mix(uColor, vec3(1.0, 0.45, 0.85), smoothstep(0.3, -2.0, vP.y)); gl_FragColor = vec4(c * (f * 0.85 + 0.1) * ribs * (vP.y < -0.05 ? 0.4 : 1.0), 1.0); }" });
  const jk = new Kit().add(jellyM, new THREE.SphereGeometry(1, 28, 12, 0, 6.28, 0, 1.6)); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, d = i % 3 ? 0.75 : 0.25; jk.tube(jellyM, [[Math.cos(a) * d, 0, Math.sin(a) * d], [Math.cos(a) * d * 0.8, -1.3, Math.sin(a) * d * 0.8], [Math.cos(a) * d * 0.9, -2.7 - (i % 3), Math.sin(a) * d]], 0.035, {}, 12); }
  const jm = jk.build(false).children[0] as THREE.Mesh, jp = Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (10 + r() * 28), y: 3 + r() * 13, z: -16 - r() * 58, s: 0.7 + r() * 1.8, o: r() * 9 }));
  const jelly = scatter(jm.geometry, jellyM, jp.map((j) => ({ p: [j.x, j.y, j.z] as [number, number, number], s: j.s })), false); jelly.frustumCulled = false; group.add(jelly);
  // Luz que baja de la superficie.
  const shaft = beam("#4fb6d8", 0.09, "smoothstep(0.0, 0.7, vUv.y) * (0.7 + 0.3 * sin(uTime * 0.5 + vUv.x * 20.0))");
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 5 + r() * 4, 60, 18, 1, true), shaft); m.position.set((r() - 0.5) * 70, 22, -32 - i * 11); m.rotation.z = 0.24; group.add(m); }
  // Chimeneas hidrotermales.
  const vents: THREE.Vector3[] = []; const vk = new Kit(); for (const [x, z, h] of [[-15, -30, 6], [17, -44, 8], [-24, -58, 10]]) { const y = height(x, z); vk.lathe(basalt, [[2.2, -1], [1.3, h * 0.4], [0.7, h * 0.85], [0.85, h], [0.4, h - 0.2]], { p: [x, y, z] }, 11).cyl(lit("#ff7a2a", 2), 0.42, 0.42, 0.1, { p: [x, y + h - 0.1, z] }); vents.push(V(x, y + h, z)); const g = glow("#ff7a30", 6, 0.6); g.position.set(x, y + h, z); group.add(g); } group.add(vk.build());
  group.add(ambient({ count: 900, color: "#a7e2ee", size: 0.045, fall: [0.12, -0.28, 0.35], sway: 0.6, box: [46, 24, 44], y: -3, power: 0.65 }, q.density));

  // Batiscafo.
  const hullM = mat({ color: "#ffa21c", color2: "#e07a12", rough: 0.42, metal: 0.5, pattern: "panel", scale: 1.4, bump: 0.02, coat: 0.5, rim: 1.5 }), steel = mat({ color: "#4d5a63", rough: 0.4, metal: 0.85, rim: 1.2 }), dark = mat({ color: "#141a1f", rough: 0.4, metal: 0.7 });
  const b = new Kit().sph(hullM, 1.12, { p: [0, 0.85, -0.2], s: [1, 0.96, 1.1] }, 36).tor(steel, 1.13, 0.08, { p: [0, 0.85, -0.2] }, 44).cyl(steel, 0.42, 0.55, 0.34, { p: [0, 1.95, 0] }, 20).tor(steel, 0.38, 0.06, { p: [0, 2.13, 0], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; b.sph(steel, 0.055, { p: [Math.cos(a) * 1.16, 0.85 + Math.sin(a) * 1.12, -0.05] }, 6); }
  b.pair(steel, () => new THREE.CapsuleGeometry(0.27, 1.9, 6, 16).rotateX(Math.PI / 2), { p: [1.22, 0.1, 0] }).pair(dark, () => new THREE.TorusGeometry(0.34, 0.07, 8, 22), { p: [0.75, 0.95, 1.25] }).box(steel, 0.12, 0.7, 0.8, { p: [0, 1.5, 1.2] }, 0.04).pair(steel, () => new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8).rotateX(1.1), { p: [0.62, 0.3, -1.2] });
  b.sph(mat({ color: "#0d2b38", rough: 0.06, metal: 0.3, coat: 1, rim: 2, emissive: "#ffcf7a", glow: 0.25 }), 0.56, { p: [0, 0.9, -1.12], s: [1, 1, 0.5] }).tor(steel, 0.58, 0.09, { p: [0, 0.9, -1.16] }).pair(lit("#fff2c8", 3.4), () => new THREE.SphereGeometry(0.13, 12, 8), { p: [0.72, 1.5, -0.98] }).pair(steel, () => new THREE.CylinderGeometry(0.19, 0.14, 0.26, 14).rotateX(Math.PI / 2), { p: [0.72, 1.5, -0.86] });
  b.pair(lit("#ff4a3a", 2.4), () => new THREE.SphereGeometry(0.06, 8, 6), { p: [0.3, 1.72, 0.85] }).rod(steel, 0.07, 0.1, 1.5, { p: [0, 0.3, -1.6] }).add(steel, new THREE.ConeGeometry(0.14, 0.4, 8).rotateX(-Math.PI / 2), { p: [0, 0.3, -2.45] });
  const turret = new THREE.Group(), pod = b.build(); turret.add(pod);
  const cone = beam("#ffe9b0", 0.13, "pow(vUv.y, 1.6)"); for (const x of [-0.72, 0.72]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 3.2, 17, 26, 1, true).translate(0, -8.5, 0).rotateX(Math.PI / 2 - 0.05), cone); m.position.set(x, 1.5, -1.1); pod.add(m); }
  const lampL = new THREE.SpotLight("#ffe6b0", 260, 46, 0.36, 0.7, 1.5); lampL.position.set(0, 1.6, -1); lampL.target.position.set(0, 0.3, -14); pod.add(lampL, lampL.target);
  const screws = [-1, 1].map((s) => { const g = new Kit().box(steel, 0.55, 0.12, 0.03, { r: [0.5, 0, 0] }, 0).box(steel, 0.12, 0.55, 0.03, { r: [0, 0.5, 0] }, 0).build(); g.position.set(s * 0.75, 0.95, 1.25); pod.add(g); return g; });

  // Pez linterna.
  const skin = mat({ color: "#3a2b3c", color2: "#5a3344", rough: 0.4, pattern: "scales", scale: 2, bump: 0.04, coat: 0.7, rim: 1.9 }), tooth = mat({ color: "#e9e0c4", rough: 0.35, rim: 1.3 }), maw = mat({ color: "#2a0610", emissive: "#ff2a4a", glow: 0.35, rough: 0.6 });
  const e = new Kit().sph(skin, 1.15, { s: [1.05, 1, 1.15] }, 34).sph(maw, 0.86, { p: [0, -0.22, 0.52], s: [1.05, 0.62, 0.9] }).pair(lit("#d8fff2", 2.6), () => new THREE.SphereGeometry(0.15, 12, 10), { p: [0.58, 0.44, 0.96] }).pair(skin, () => new THREE.TorusGeometry(0.2, 0.06, 8, 18), { p: [0.6, 0.45, 0.94], r: [0, 0.5, 0] });
  for (let i = 0; i < 13; i++) { const a = -1.25 + (i / 12) * 2.5, h = 0.34 + ((i * 7) % 5) * 0.08; e.add(tooth, new THREE.ConeGeometry(0.055, h, 6), { p: [Math.sin(a) * 0.92, -0.58 + h * 0.5, 0.35 + Math.cos(a) * 0.98], r: [-0.15, 0, 0] }).add(tooth, new THREE.ConeGeometry(0.05, h * 0.9, 6), { p: [Math.sin(a) * 0.9, 0.16 - h * 0.45, 0.4 + Math.cos(a) * 0.92], r: [Math.PI, 0, 0] }); }
  e.tube(skin, [[0, 0.95, 0.4], [0, 1.9, 0.9], [0, 2.1, 1.7], [0, 1.7, 2.1]], 0.05).sph(lit("#8affea", 3.6), 0.19, { p: [0, 1.62, 2.12] }, 14).ext(skin, [[-0.9, 0], [0.4, 0], [0, 0.6], [-0.35, 0.5], [-0.7, 0.75]], 0.06, { p: [0, 0.92, -0.35], r: [0, Math.PI / 2, 0] });
  const foe = new THREE.Group(), fish = e.build(); foe.add(fish); const fin = new THREE.Group(); fin.position.z = -1.1; fin.add(new Kit().ext(skin, [[0, -0.15], [1.2, -0.85], [0.9, 0], [1.2, 0.85], [0, 0.15]], 0.07, { r: [0, Math.PI / 2, 0] }).build()); fish.add(fin); fish.add(at(glow("#6fffe0", 4.6, 0.8), V(0, 1.62, 2.15)));
  const o = new THREE.Object3D();
  return {
    accent: "#3df2e0",
    sky: { zenith: "#1a7a96", horizon: "#072a3a", ground: "#020a12", curve: 1.1, sun: { dir: [0.2, 1, -0.5], color: "#8fe6f2", size: 0.001, power: 0, halo: 0.8 } },
    key: { color: "#8fdcf0", power: 1.9, dir: [0.25, 1, -0.15] }, hemi: { sky: "#2f8ca8", ground: "#123040", power: 1.35 }, env: 1.3, rim: "#58d8e8",
    fog: { color: "#07303f", density: 0.0148, sun: "#0c4a5a" },
    look: { exposure: 0.98, contrast: 1.0, saturation: 1.18, shadow: "#e6f6ff", light: "#f4fffb", bloom: 0.56 }, rays: 0,
    group, vehicle: { body: new THREE.Group(), turret, muzzle: V(0, 0.45, -2.7) }, enemy: { group: foe, y: 2.5 },
    shot: { group: new Kit().rod(steel, 0.02, 0.05, 1.5).add(steel, new THREE.ConeGeometry(0.13, 0.4, 8).rotateX(-Math.PI / 2), { p: [0, 0, -0.85] }).sph(lit("#7dfff0", 2.6), 0.11, { p: [0, 0, 0.7] }).build(false), arc: 0, color: "#6ff5e4", smoky: false, size: 0.36 },
    burst: { colors: ["#3df2e0", "#7a9cff", "#ffffff"], shard: "#4a3448", gravity: 0.6 }, laneY: -0.4,
    update({ t }) {
      jp.forEach((j, i) => { o.position.set(j.x + Math.sin(t * 0.2 + j.o) * 1.5, j.y + Math.sin(t * 0.4 + j.o) * 1.1, j.z); o.rotation.set(Math.sin(t * 0.3 + j.o) * 0.2, 0, Math.cos(t * 0.27 + j.o) * 0.2); o.scale.setScalar(j.s); o.updateMatrix(); jelly.setMatrixAt(i, o.matrix); }); jelly.instanceMatrix.needsUpdate = true;
      pod.position.y = Math.sin(t * 0.8) * 0.13; pod.rotation.z = Math.sin(t * 0.6) * 0.03; screws.forEach((s, i) => { s.rotation.z = t * (i ? 9 : -9); }); fin.rotation.y = Math.sin(t * 4.2) * 0.5; fish.rotation.y = Math.sin(t * 2.1) * 0.14; fish.rotation.z = Math.sin(t * 0.9) * 0.08;
    },
  };
};

// ───────────────────────────── 10 · Caldera ─────────────────────────────
export const caldera: Builder = (q) => {
  const group = new THREE.Group(), LEVEL = -1.1;
  const river = (x: number, z: number) => Math.min(Math.abs(x - 13 - Math.sin(z * 0.045) * 8), Math.abs(x + 17 - Math.sin(z * 0.035 + 2) * 9));
  const cone = (x: number, z: number, cx: number, cz: number, R: number, H: number) => { const d = Math.hypot(x - cx, z - cz) / R; return d < 0.14 ? H * (0.8 - (0.14 - d) * 2) : H * Math.pow(Math.max(0, 1 - d), 1.65); };
  const height = (x: number, z: number) => { const d = Math.hypot(x, z), near = THREE.MathUtils.smoothstep(d, 5, 18); const bed = THREE.MathUtils.smoothstep(river(x, z), 2.5, 8.5); return -2.2 * near * (1 - bed) + bed * near * (fbm(x * 0.07, z * 0.07, 4, 5) - 0.36) * 5 + THREE.MathUtils.smoothstep(Math.abs(x), 36, 120) * ridged(x * 0.016, z * 0.016, 5, 6) * 44 + cone(x, z, -36, -205, 115, 96) + cone(x, z, 96, -260, 110, 66); };
  const lavaM = mat({ color: "#2a2323", color2: "#1b1718", rough: 0.88, pattern: "lava", level: LEVEL, scale: 0.35, bump: 0.45, vary: 0.5, emissive: "#ff4208", glow: 2.6, rim: 0.3 });
  const land = new THREE.Mesh(terrain(400, 150, height), lavaM); land.receiveShadow = true; group.add(land);
  // Columnas de basalto.
  const cols: Place[] = [], r = rng(52), basalt = mat({ color: "#3b3334", color2: "#272122", rough: 0.8, pattern: "strata", scale: 0.5, bump: 0.12, rim: 0.9 });
  for (const [cx, cz] of [[-25, -30], [27, -42], [-31, -64], [36, -80], [-9, -92], [22, -16], [-22, -8]]) for (let i = 0; i < 17; i++) { const a = r() * 6.28, d = r() * 4.6, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, h = (7.5 - d) * (0.7 + r() * 0.6); cols.push({ p: [x, height(x, z) + h * 0.35, z], r: [0, r(), 0], s: [1, h, 1] }); }
  group.add(scatter(new THREE.CylinderGeometry(0.95, 1.0, 1, 6), basalt, cols));
  const boulders: Place[] = []; for (const c of around(55, 88, 9, 90, 1.3)) { if (Math.abs(c.x) < 5) continue; const s = 0.4 + c.r() ** 2 * 2.2; boulders.push({ p: [c.x, Math.max(LEVEL, height(c.x, c.z)), c.z], r: [c.r() * 6, c.r() * 6, 0], s }); } group.add(scatter(rock(7, 2, 0.7), basalt, boulders));
  // Penacho y fuente de lava del volcán.
  const plume = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uTime: shared.uTime, tNoise: shared.tNoise }, vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uTime; uniform sampler2D tNoise; varying vec2 vUv; void main() { vec2 p = vUv; float w = 0.07 + p.y * 0.3; float x = (p.x - 0.36 - p.y * p.y * 0.3) / w; float n = texture2D(tNoise, vec2(p.x * 0.9 - p.y * 0.2, p.y * 0.8 - uTime * 0.012)).r; float m = texture2D(tNoise, vec2(p.x * 2.4, p.y * 2.0 - uTime * 0.03)).r; float a = smoothstep(1.0, 0.1, abs(x) + (n - 0.5) * 1.5 + (m - 0.5) * 0.7) * smoothstep(0.0, 0.05, p.y) * smoothstep(1.0, 0.55, p.y); vec3 c = mix(vec3(0.09, 0.06, 0.065), vec3(0.26, 0.17, 0.15), m); c += vec3(1.0, 0.26, 0.05) * pow(1.0 - p.y, 7.0) * (0.6 + m) * 1.6; gl_FragColor = vec4(c, a * 0.93); }" }));
  plume.position.set(-15, 146, -212); group.add(plume);
  const crater = glow("#ff5a1a", 62, 0.7); crater.position.set(-36, 82, -198); group.add(crater);
  const fount = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: 540 }, () => r()), 3)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uTime: shared.uTime }, vertexShader: "uniform float uTime; varying float vA; void main() { float k = fract(uTime * (0.16 + position.z * 0.1) + position.x); float a = position.y * 6.28; vec3 p = vec3(cos(a) * k * (4.0 + position.z * 17.0), k * (52.0 + position.z * 30.0) - k * k * 88.0, sin(a) * k * 8.0); vA = 1.0 - k; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = 2.0 + (1.0 - k) * 3.5; gl_Position = projectionMatrix * mv; }", fragmentShader: "varying float vA; void main() { if (length(gl_PointCoord - 0.5) > 0.5) discard; gl_FragColor = vec4(vec3(3.6, 1.0 * vA, 0.1) * vA, 1.0); }" })); fount.position.set(-36, 74, -203); fount.frustumCulled = false; group.add(fount);
  group.add(ambient({ count: 520, color: "#ff7a2a", size: 0.06, fall: [0.9, 1.6, 0.5], sway: 1.3, twinkle: 0.7, box: [50, 18, 48], power: 1.6 }, q.density), ambient({ count: 260, color: "#8a7a78", size: 0.07, fall: [0.6, -0.6, 0.4], sway: 1, box: [46, 18, 40], power: 0.35 }, q.density));

  // Gólem de obsidiana.
  const obs = mat({ color: "#241e24", color2: "#33262a", rough: 0.2, metal: 0.3, flat: true, coat: 0.7, bump: 0.02, rim: 2.2, scale: 1 }), magma = mat({ color: "#ff5a12", emissive: "#ff4208", glow: 2.6, rough: 0.6 });
  const turret = new THREE.Group(), torso = new THREE.Group(); turret.add(torso);
  const jag = (seed: number) => rock(seed, 1, 0.75).toNonIndexed();
  torso.add(new Kit().sph(magma, 0.78, { p: [0, 1.25, 0], s: [1.1, 0.95, 0.75] }, 14).add(obs, jag(3), { p: [0, 1.55, 0.18], s: [1.22, 0.72, 0.66] }).add(obs, jag(8), { p: [0.02, 0.88, 0.22], s: [0.82, 0.5, 0.56] }).add(obs, jag(12), { p: [-0.42, 1.95, 0.3], s: [0.46, 0.55, 0.34] }).add(obs, jag(14), { p: [0.4, 2.0, 0.32], s: [0.42, 0.62, 0.34] }).add(obs, jag(17), { p: [0, 2.12, -0.35], s: [0.42, 0.4, 0.42] })
    .pair(lit("#ffb03a", 3), () => new THREE.BoxGeometry(0.13, 0.06, 0.08), { p: [0.14, 2.14, -0.76] }).pair(magma, () => new THREE.SphereGeometry(0.28, 10, 8), { p: [1.12, 1.62, 0] }).pair(obs, () => jag(21), { p: [1.3, 1.85, 0.06], s: [0.52, 0.48, 0.52] }).pair(obs, () => jag(23), { p: [0.55, 0.32, 0.1], s: [0.4, 0.55, 0.46] }).build());
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 1.28, 1.65, -0.1); g.add(new Kit().add(obs, jag(26 + s), { p: [s * 0.2, -0.18, -0.6], s: [0.32, 0.34, 0.66] }).sph(magma, 0.22, { p: [s * 0.12, -0.2, -1.15] }, 10).add(obs, jag(31 + s), { p: [-s * 0.12, -0.12, -1.65], s: [0.42, 0.44, 0.58] }).build()); torso.add(g); return g; });
  const heart = glow("#ff6a1a", 2.6, 0.5); heart.position.set(0, 1.3, -0.8); torso.add(heart); turret.position.y = height(0, 0);

  // Diablillo de magma.
  const crust = mat({ color: "#2b1d1a", color2: "#451c10", rough: 0.75, flat: true, rim: 1.8, bump: 0.02 }), e = new Kit().sph(magma, 0.98, {}, 20);
  for (let i = 0; i < 17; i++) { const y = 1 - (i / 16) * 2, a = i * 2.4, s = Math.sqrt(1 - y * y); const d = V(Math.cos(a) * s, y, Math.sin(a) * s); if (d.z > 0.55 && Math.abs(d.y) < 0.55) continue; e.add(crust, jag(i + 40), { p: [d.x * 0.92, d.y * 0.92, d.z * 0.92], s: 0.37 }); }
  e.pair(crust, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.5, 0.75, 0.1), V(1.15, 1.05, 0.15), V(1.05, 1.85, 0.3)), 10, 0.13, 7)).pair(lit("#fff0a0", 3.6), () => plate([[0, 0], [0.38, 0.2], [0.32, -0.06]], 0.06), { p: [0.14, 0.16, 0.95] }).ext(lit("#fff0a0", 3.2), [[-0.42, 0], [0.42, 0], [0.26, -0.22], [0.12, -0.08], [0, -0.26], [-0.12, -0.08], [-0.26, -0.22]], 0.06, { p: [0, -0.24, 0.96] }, 0.01);
  const foe = e.build(); foe.add(glow("#ff5a14", 5, 0.7));
  return {
    accent: "#ff7033",
    sky: { zenith: "#120d16", horizon: "#4e2018", ground: "#1c0b08", curve: 0.45, sun: { dir: [-0.18, 0.3, -1], color: "#ff6a2a", size: 0.001, power: 0, halo: 0.7 }, clouds: { cover: 0.72, scale: 0.7, lit: "#6e3426", dark: "#120d14", soft: 0.4, seed: 31 } },
    key: { color: "#ffd0b4", power: 2.7, dir: [-0.35, 0.9, 0.35] }, hemi: { sky: "#6c5468", ground: "#8a3012", power: 1.1 }, env: 1.1, rim: "#ff7a3a",
    fog: { color: "#32171a", density: 0.0036, sun: "#5c220e" },
    look: { exposure: 0.82, contrast: 1.04, saturation: 1.02, shadow: "#eeeaff", light: "#fff4ea", bloom: 0.42 }, rays: 0,
    group, vehicle: { body: new THREE.Group(), turret, muzzle: V(0, 1.62, -2.0) }, enemy: { group: foe, y: 2.5 },
    shot: { group: new Kit().add(mat({ color: "#30140a", emissive: "#ff4a0c", glow: 3.2, rough: 1 }), rock(5, 2, 0.6), { s: 0.38 }).build(false), arc: 2.6, color: "#ff7a22", smoky: true, size: 0.65 },
    burst: { colors: ["#ff5a1f", "#ffb02a", "#fff2cc"], shard: "#3a2622", gravity: -4.5 }, laneY: height(0, -2) + 0.75,
    update({ t, charge }) {
      torso.position.y = Math.sin(t * 1.3) * 0.05 + 0.12; torso.rotation.z = Math.sin(t * 0.8) * 0.025; arms.forEach((a, i) => { a.rotation.x = 0.1 + charge * 0.1 + Math.sin(t * 1.3 + i) * 0.05; }); (heart.material as THREE.SpriteMaterial).opacity = 0.5 + charge * 0.5;
      foe.rotation.set(Math.sin(t * 1.7) * 0.12, Math.sin(t * 1.1) * 0.3, Math.sin(t * 2.1) * 0.12); crater.scale.setScalar(60 + Math.sin(t * 2.7) * 5); lavaM.emissiveIntensity = 2.4 + Math.sin(t * 0.8) * 0.35;
    },
  };
};

// ───────────────────────────── 11 · Templo Celestial ─────────────────────────────
export const temple: Builder = (q) => {
  const group = new THREE.Group(), r = rng(71);
  group.add(cloudSea({ y: -21, amp: 13, scale: 0.0068, lit: "#fbe3cf", shade: "#8a86b8", glow: "#ffb878", drift: [1.2, -1.5] }));
  const marble = mat({ color: "#e9e1d6", color2: "#b3a8a0", rough: 0.42, pattern: "marble", scale: 0.55, bump: 0.02, coat: 0.3, rim: 0.7 }), gold = mat({ color: "#e2ae52", rough: 0.24, metal: 1, scale: 1.3, bump: 0.015, rim: 1.1 }), stone = mat({ color: "#a4948c", color2: "#7d7078", rough: 0.95, pattern: "strata", scale: 0.4, bump: 0.35, top: "#7c9a4a", topAmount: 0.5, rim: 0.8 });
  const column = (k: Kit, x: number, y: number, z: number, h: number, s = 1) => { const flute = new THREE.CylinderGeometry(0.62 * s, 0.74 * s, h, 32, 1), p = flute.attributes.position; for (let i = 0; i < p.count; i++) { const m = 1 - 0.07 * (i % 2); p.setX(i, p.getX(i) * m); p.setZ(i, p.getZ(i) * m); } flute.computeVertexNormals(); k.add(marble, flute, { p: [x, y + h / 2, z] }).box(marble, 2 * s, 0.36 * s, 2 * s, { p: [x, y + 0.1 * s, z] }, 0.05).cyl(marble, 0.95 * s, 0.62 * s, 0.5 * s, { p: [x, y + h, z] }, 20).box(marble, 2 * s, 0.32 * s, 2 * s, { p: [x, y + h + 0.36 * s, z] }, 0.05).tor(gold, 0.68 * s, 0.07 * s, { p: [x, y + h - 0.35 * s, z], r: [Math.PI / 2, 0, 0] }, 24); };
  const isles: THREE.Group[] = [];
  const isle = (x: number, y: number, z: number, s: number, kind: number) => { const k = new Kit(), g = rock(isles.length + 3, 4, 0.55), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i); p.setXYZ(i, p.getX(i) * (v < 0 ? 1 + v * 0.62 : 1), v < 0 ? v * 1.75 : v * 0.16, p.getZ(i) * (v < 0 ? 1 + v * 0.62 : 1)); } g.computeVertexNormals(); k.add(stone, g, { s });
    if (kind === 1) { for (let i = 0; i < 6; i++) for (const zz of [-1, 1]) column(k, (i - 2.5) * s * 0.21, s * 0.1, zz * s * 0.3, s * 0.52, s * 0.055); k.box(marble, s * 1.24, s * 0.07, s * 0.78, { p: [0, s * 0.68, 0] }, 0.05).box(marble, s * 1.3, s * 0.07, s * 0.84, { p: [0, s * 0.11, 0] }, 0.05).ext(marble, [[-s * 0.42, 0], [s * 0.42, 0], [0, s * 0.2]], s * 1.2, { p: [0, s * 0.72, 0], r: [0, Math.PI / 2, 0] }, 0.03).sph(gold, s * 0.05, { p: [0, s * 0.97, 0] }, 14); }
    else if (kind === 2) { k.tor(gold, s * 0.52, s * 0.045, { p: [0, s * 0.68, 0] }, 60).tor(marble, s * 0.62, s * 0.05, { p: [0, s * 0.68, 0] }, 60); } else for (let i = 0; i < 3; i++) column(k, (i - 1) * s * 0.42, s * 0.08, (i % 2) * s * 0.3, s * (0.5 + (i % 3) * 0.22), s * 0.09);
    for (let i = 0; i < 5; i++) { const a = r() * 6.28; k.add(tree, rock(i + 11, 2, 0.8), { p: [Math.cos(a) * s * 0.74, s * 0.2, Math.sin(a) * s * 0.62], s: s * (0.09 + r() * 0.07) }); }
    const m = k.build(); m.position.set(x, y, z); m.userData.y = y; m.rotation.y = r() * 0.8 - 0.4; group.add(m); isles.push(m); };
  const tree = mat({ color: "#5f8a3c", color2: "#c99a52", rough: 0.9, scale: 0.9, vary: 0.7, bump: 0.2, rim: 1.1 });
  isle(-35, 1, -72, 17, 1); isle(42, 7, -104, 24, 1); isle(24, -5, -50, 8, 0); isle(-23, -6, -38, 6.5, 0); isle(-64, 14, -150, 27, 2); isle(3, 20, -200, 40, 1); isle(86, -4, -150, 17, 0);
  // Cascadas que caen de las islas.
  const fallM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uTime: shared.uTime, tNoise: shared.tNoise }, vertexShader: "varying vec2 vUv; void main() { vUv = uv; vec3 p = position; p.x *= 1.0 + (1.0 - uv.y) * 0.8; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }", fragmentShader: "uniform float uTime; uniform sampler2D tNoise; varying vec2 vUv; void main() { float n = texture2D(tNoise, vec2(vUv.x * 0.7, vUv.y * 0.5 + uTime * 0.14)).r; float a = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.65, vUv.y) * (0.35 + n * 0.8); gl_FragColor = vec4(vec3(1.0, 0.93, 0.88) * 0.95, a * 0.62); }" });
  for (const [i, x, z, h] of [[0, 6, 15.5, 26], [1, -8, 21, 38], [5, 9, 36, 60]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(i === 5 ? 6 : 3.2, h), fallM); m.position.set(x, -h / 2 + 0.6, z * 0.86); isles[i].add(m); }
  group.add(ambient({ count: 320, color: "#ffe2a8", size: 0.075, fall: [0.4, 0.35, 0.25], sway: 1.2, twinkle: 0.8, box: [50, 18, 48], y: -4 }, q.density));
  // Pedestal del serafín.
  const pk = new Kit().lathe(marble, [[0, 0], [2.7, 0], [2.8, -0.16], [2.55, -0.3], [2.6, -0.6], [2.0, -1.0], [1.1, -2.1], [0.2, -3.6], [0, -3.7]], {}, 44).tor(gold, 2.62, 0.06, { p: [0, 0.01, 0], r: [Math.PI / 2, 0, 0] }, 60).tor(gold, 1.9, 0.03, { p: [0, 0.02, 0], r: [Math.PI / 2, 0, 0] }, 60); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; pk.add(gold, new THREE.OctahedronGeometry(0.12, 0), { p: [Math.cos(a) * 2.26, 0.03, Math.sin(a) * 2.26], s: [1, 0.3, 1] }); }
  const body = new THREE.Group(); body.add(pk.build());

  // Serafín.
  const cloth = mat({ color: "#efe7da", color2: "#cdbfae", rough: 0.7, pattern: "wood", scale: 1.4, bump: 0.05, rim: 1.2, side: THREE.DoubleSide }), turret = new THREE.Group(), angel = new THREE.Group(); turret.add(angel);
  const robe = new THREE.LatheGeometry([[0.66, 0.05], [0.52, 0.5], [0.33, 1.1], [0.28, 1.35], [0.36, 1.7], [0.3, 1.92], [0.1, 2.0]].map(([x, y]) => new THREE.Vector2(x, y)), 48), rp = robe.attributes.position; for (let i = 0; i < rp.count; i++) { const a = Math.atan2(rp.getZ(i), rp.getX(i)), f = 1 + Math.sin(a * 9) * 0.1 * Math.max(0, 1 - rp.getY(i) / 1.4); rp.setX(i, rp.getX(i) * f); rp.setZ(i, rp.getZ(i) * f * 0.85); } robe.computeVertexNormals();
  angel.add(new Kit().add(cloth, robe).tor(gold, 0.3, 0.05, { p: [0, 1.33, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.86, 1] }).sph(gold, 0.21, { p: [0, 2.2, 0], s: [0.9, 1.1, 1] }, 20).pair(gold, () => new THREE.SphereGeometry(0.17, 14, 10), { p: [0.4, 1.76, 0], s: [1.1, 0.8, 1] }).pair(cloth, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.4, 1.7, 0), V(0.52, 1.4, -0.35), V(0.12, 1.55, -0.8)), 10, 0.1, 8)).rod(gold, 0.03, 0.045, 2.3, { p: [0, 1.6, -1.1] }).add(gold, new THREE.ConeGeometry(0.13, 0.5, 6).rotateX(-Math.PI / 2), { p: [0, 1.6, -2.4] }).tor(gold, 0.18, 0.03, { p: [0, 1.6, -2.1] }).build());
  const halo = new THREE.Group(); halo.add(new Kit().tor(lit("#ffd98a", 1.8), 0.44, 0.022, {}, 50).build(false), glow("#ffcf7a", 2, 0.3)); halo.position.set(0, 2.32, 0.2); angel.add(halo);
  const plume = mat({ color: "#f3ede2", color2: "#d9c8a8", rough: 0.55, rim: 1.6, bump: 0.02, coat: 0.2 }), wings: { g: THREE.Group; s: number; b: number; k: number }[] = [];
  for (const s of [-1, 1]) for (const [tier, L, base] of [[0, 2.5, 0.72], [1, 2.0, 0.12], [2, 1.35, -0.55]]) { const k = new Kit(); for (let i = 0; i < 9; i++) { const u = i / 8, len = L * (0.55 + 0.45 * Math.sin(0.6 + u * 1.9)) * (1 - u * 0.25), a = s * (0.32 - u * 1.25); k.add(i % 4 === 3 ? gold : plume, plate([[0, 0.06], [s * len * 0.7, 0.13], [s * len, 0], [s * len * 0.7, -0.12], [0, -0.06]], 0.018, 0.012), { p: [s * u * 0.32, -u * 0.16, i * 0.022], r: [0, 0, a] }); } const g = k.build(); g.position.set(s * 0.14, 1.7 - tier * 0.12, 0.27 + tier * 0.07); angel.add(g); wings.push({ g, s, b: base * 0.8, k: tier }); }

  // Espíritu errante.
  const foe = new THREE.Group(), soul = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 32), new THREE.ShaderMaterial({ toneMapped: false, transparent: true, uniforms: { uTime: shared.uTime, tNoise: shared.tNoise }, vertexShader: "uniform float uTime; varying vec3 vN, vV, vP; void main() { vec3 p = position * (1.0 + 0.07 * sin(position.y * 5.0 + uTime * 3.0) + 0.05 * sin(position.x * 7.0 - uTime * 2.3)); vP = p; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }", fragmentShader: "uniform float uTime; uniform sampler2D tNoise; varying vec3 vN, vV, vP; void main() { float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.0); float n = texture2D(tNoise, vP.xy * 0.22 + uTime * 0.05).r; float m = texture2D(tNoise, vP.yx * 0.31 - uTime * 0.07 + n * 0.2).r; vec3 c = mix(vec3(0.1, 0.12, 0.5), vec3(0.55, 0.4, 1.3), smoothstep(0.35, 0.7, m)); c += vec3(0.8, 0.9, 1.6) * f * 1.5; gl_FragColor = vec4(c, 0.93); }" })); foe.add(soul);
  foe.add(new Kit().pair(lit("#ffffff", 3.5), () => new THREE.SphereGeometry(0.13, 12, 8), { p: [0.3, 0.12, 0.88], s: [0.75, 1.5, 0.5] }).build(false), glow("#8f7bff", 4.8, 0.55));
  const orbits = [0, 1, 2].map((i) => { const g = new Kit().tor(i % 2 ? gold : lit("#b8a8ff", 1.6), 1.4 + i * 0.22, i % 2 ? 0.05 : 0.022, {}, 60).build(false); foe.add(g); return g; });
  return {
    accent: "#ffd98a",
    sky: { zenith: "#4f74b8", horizon: "#f6cda8", ground: "#c9a8a8", curve: 0.5, sun: { dir: [0.24, 0.26, -1], color: "#ffd6a0", size: 0.03, power: 11, halo: 0.9 }, clouds: { cover: 0.5, scale: 0.6, lit: "#fff0e2", dark: "#a99ac4", soft: 0.42, seed: 41 } },
    key: { color: "#ffdcb4", power: 3.3, dir: [0.7, 0.7, -0.1] }, hemi: { sky: "#a9b8ea", ground: "#c49a90", power: 1.15 }, env: 0.7, rim: "#ffe0b0",
    fog: { color: "#b9a0b4", density: 0.0028, sun: "#d99a5c" },
    look: { exposure: 0.62, contrast: 1.14, saturation: 1.12, shadow: "#eceaff", light: "#fff6ea", bloom: 0.34 }, rays: 0.5,
    group, vehicle: { body, turret, muzzle: V(0, 1.6, -2.75) }, enemy: { group: foe, y: 2.7 },
    shot: { group: new Kit().sph(lit("#fff2cc", 2.8), 0.14, { s: [1, 1, 9] }).build(false), arc: 0, color: "#ffe9a8", smoky: false, size: 0.42 },
    burst: { colors: ["#ffe9a8", "#bca8ff", "#ffffff"], shard: "#d9c08a", gravity: -0.8 }, laneY: 0.25,
    update({ t }) {
      isles.forEach((g, i) => { g.position.y = g.userData.y + Math.sin(t * 0.32 + i * 1.7) * 0.7; }); angel.position.y = 0.16 + Math.sin(t * 1.1) * 0.08; halo.rotation.z = t * 0.3;
      wings.forEach((w) => { const f = Math.sin(t * 1.5 - w.k * 0.6) * 0.14; w.g.rotation.set(0, -w.s * (0.3 + f), w.s * (w.b + f * 0.6)); }); orbits.forEach((o, i) => { o.rotation.set(t * (0.7 + i * 0.2), t * (0.5 - i * 0.3), i); }); foe.rotation.z = Math.sin(t) * 0.1;
    },
  };
};

// ───────────────────────────── 12 · Mar de la Tranquilidad ─────────────────────────────
export const moon: Builder = (q) => {
  const group = new THREE.Group(), r = rng(121);
  const craters = Array.from({ length: 95 }, () => { const a = (r() * 2 - 1) * 1.5, d = 12 + r() ** 0.6 * 190; return { x: Math.sin(a) * d, z: -Math.cos(a) * d, R: 1.6 + r() ** 3 * 20 }; });
  const height = (x: number, z: number) => { let y = (fbm(x * 0.024, z * 0.024, 5, 8) - 0.5) * 5 * THREE.MathUtils.smoothstep(Math.hypot(x, z), 6, 40) + THREE.MathUtils.smoothstep(Math.hypot(x, z), 130, 330) * ridged(x * 0.007 + 1, z * 0.007, 4, 15) * 50; for (const c of craters) { const d = Math.hypot(x - c.x, z - c.z) / c.R; if (d < 1.7) y += c.R * (d < 1 ? (d * d - 1) * 0.24 + 0.09 : 0.09 * Math.pow(1.7 - d, 2) * 2.04); } return y; };
  const regolith = mat({ color: "#8d8a86", color2: "#6f6c6a", rough: 1, scale: 0.55, bump: 0.22, vary: 0.4, rim: 0.15 }), ground = new THREE.Mesh(terrain(400, 190, height), regolith); ground.receiveShadow = true; group.add(ground);
  const rocks: Place[] = []; for (const c of around(Math.round(260 * q.density), 131, 6, 120, 1.4)) { if (Math.abs(c.x) < 3.4 && c.z > -14) continue; const s = 0.12 + c.r() ** 6 * (Math.hypot(c.x, c.z) < 34 ? 0.9 : 2.8); rocks.push({ p: [c.x, height(c.x, c.z) + s * 0.2, c.z], r: [c.r() * 6, c.r() * 6, 0], s }); } group.add(scatter(rock(3, 2, 0.7), mat({ color: "#7d7a77", color2: "#5f5c5b", rough: 1, scale: 1.4, bump: 0.12, rim: 0.2 }), rocks));
  // La Tierra.
  const earth = new THREE.Mesh(new THREE.SphereGeometry(21, 72, 48), new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uTime: shared.uTime, tNoise: shared.tNoise }, vertexShader: "varying vec3 vN, vP, vWp; void main() { vP = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vWp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }",
    fragmentShader: "uniform float uTime; uniform sampler2D tNoise; varying vec3 vN, vP, vWp; vec4 tx(vec3 p, float s) { vec3 b = pow(abs(p), vec3(4.0)); b /= b.x + b.y + b.z; return texture2D(tNoise, p.zy * s) * b.x + texture2D(tNoise, p.xz * s) * b.y + texture2D(tNoise, p.xy * s) * b.z; } void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vWp), s = normalize(vec3(-0.75, 0.45, 0.42)); vec4 a = tx(vP, 0.62), b = tx(vP, 2.6); float h = a.a * 0.6 + a.r * 0.25 + b.r * 0.2; float land = smoothstep(0.53, 0.57, h); float day = smoothstep(-0.08, 0.3, dot(n, s)); vec3 g = mix(vec3(0.1, 0.24, 0.07), vec3(0.5, 0.38, 0.2), smoothstep(0.35, 0.65, b.a)); g = mix(g, vec3(0.9), smoothstep(0.78, 0.86, abs(vP.y))); vec3 c = mix(vec3(0.015, 0.075, 0.24), g, land); c += vec3(1.0, 0.95, 0.85) * pow(max(dot(reflect(-s, n), v), 0.0), 26.0) * (1.0 - land) * 0.55; vec3 q = vP; q.xz += 0.1 * vec2(sin(vP.y * 6.0), cos(vP.y * 5.0)); float cl = tx(q + vec3(uTime * 0.001), 1.3).r * 0.62 + tx(q, 4.1).r * 0.38; c = mix(c, vec3(1.0), smoothstep(0.5, 0.68, cl) * 0.92); c *= day * 1.35; float f = pow(1.0 - max(dot(n, v), 0.0), 2.6); c += vec3(0.25, 0.55, 1.2) * f * (0.06 + day) * 1.25; gl_FragColor = vec4(c, 1.0); }" }));
  earth.position.set(-44, 62, -190); earth.rotation.set(0.3, 1.9, 0.35); group.add(earth, at(glow("#4f8fff", 88, 0.22), V(-44, 62, -196)));
  // Módulo, bandera y huellas.
  const foil = mat({ color: "#d3a03c", rough: 0.3, metal: 1, pattern: "cracks", scale: 2.4, bump: 0.05, rim: 0.7 }), white = mat({ color: "#d9d9d6", color2: "#bfc0c0", rough: 0.5, metal: 0.2, pattern: "panel", scale: 1.5, bump: 0.02, rim: 0.7 }), dark = mat({ color: "#22242a", rough: 0.5, metal: 0.7, rim: 0.7 });
  const lk = new Kit().cyl(foil, 2.1, 2.1, 1.5, { p: [0, 2.3, 0] }, 8).box(white, 2.3, 1.9, 2.1, { p: [0, 4, 0] }, 0.35).cyl(white, 0.9, 0.9, 1.2, { p: [0, 4.1, 1.2], r: [Math.PI / 2, 0, 0] }, 20).cyl(dark, 0.5, 0.9, 0.8, { p: [0, 1.2, 0] }, 18).pair(dark, () => new THREE.BoxGeometry(0.5, 0.42, 0.1), { p: [0.6, 4.35, 1.08], r: [0, 0, 0.35] }).lathe(white, [[0, 0], [0.5, 0.1], [0.85, 0.4]], { p: [0.8, 5.3, 0], r: [0.4, 0, -0.5] }, 20);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.28 + 0.785, c = Math.cos(a), s = Math.sin(a); lk.tube(foil, [[c * 1.9, 2.7, s * 1.9], [c * 3.3, 1.4, s * 3.3], [c * 3.8, 0.1, s * 3.8]], 0.12, {}, 8).tube(foil, [[c * 1.9, 1.7, s * 1.9], [c * 3.3, 1.35, s * 3.3]], 0.07, {}, 4).cyl(foil, 0.62, 0.7, 0.14, { p: [c * 3.8, 0.05, s * 3.8] }, 16); }
  const lander = lk.build(); lander.position.set(19, height(19, -36), -36); lander.rotation.y = 0.5; lander.scale.setScalar(1.35); group.add(lander);
  const dish = new Kit().cyl(white, 0.12, 0.2, 4, { p: [0, 2, 0] }, 8).lathe(white, [[0, 0], [1, 0.15], [1.9, 0.62], [2.3, 1.05]], { p: [0, 4.2, 0], r: [0.75, 0, 0] }, 30).cyl(dark, 0.03, 0.03, 1.5, { p: [0, 4.8, 0.55], r: [0.75, 0, 0] }, 6).build(); dish.position.set(-17, height(-17, -30), -30); group.add(dish);
  group.add(ambient({ count: 130, color: "#e8e4da", size: 0.03, fall: [0, 0, 0], sway: 0.2, box: [40, 12, 40], power: 0.5 }, q.density));

  // Vehículo lunar.
  const b = new Kit().box(white, 1.7, 0.36, 3.1, { p: [0, 0.92, 0] }, 0.1).box(foil, 1.5, 0.22, 2.7, { p: [0, 0.66, 0] }, 0.05).box(white, 1.35, 0.42, 1.0, { p: [0, 1.28, 0.95] }, 0.1).box(mat({ color: "#122042", rough: 0.2, metal: 0.6, pattern: "panel", scale: 4, bump: 0.01, coat: 1, rim: 1 }), 1.75, 0.05, 1.25, { p: [0, 1.58, 0.98], r: [0.12, 0, 0] }, 0.02);
  b.pair(lit("#ff4b3a", 2.4), () => new THREE.BoxGeometry(0.22, 0.08, 0.04), { p: [0.6, 0.98, 1.57] }).pair(lit("#fff3d8", 3), () => new THREE.SphereGeometry(0.1, 10, 8), { p: [0.6, 0.96, -1.55] }).cyl(dark, 0.02, 0.02, 1.3, { p: [0.7, 2.2, 1.3] }, 6).lathe(white, [[0, 0], [0.28, 0.05], [0.44, 0.2]], { p: [-0.62, 1.95, 1.2], r: [0.5, 0, 0.3] }, 20).cyl(dark, 0.03, 0.03, 0.5, { p: [-0.62, 1.75, 1.2] }, 6);
  for (const z of [-1.15, 0, 1.15]) b.pair(dark, () => new THREE.BoxGeometry(0.5, 0.08, 0.12), { p: [1.05, 0.62, z] });
  const body = new THREE.Group(), chassis = b.build(); body.add(chassis); const wheels: THREE.Object3D[] = []; const mesh = mat({ color: "#8d9096", rough: 0.4, metal: 0.9, pattern: "scales", scale: 5, bump: 0.02, rim: 0.7 });
  for (const s of [-1, 1]) for (const z of [-1.15, 0, 1.15]) { const k = new Kit().add(mesh, new THREE.CylinderGeometry(0.46, 0.46, 0.38, 26, 1).rotateZ(Math.PI / 2)).add(dark, new THREE.CylinderGeometry(0.24, 0.24, 0.42, 14).rotateZ(Math.PI / 2)); for (let i = 0; i < 12; i++) k.box(dark, 0.4, 0.05, 0.05, { p: [0, Math.cos((i / 12) * 6.28) * 0.47, Math.sin((i / 12) * 6.28) * 0.47], r: [(i / 12) * 6.28, 0, 0] }, 0); const g = k.build(); g.position.set(s * 1.3, 0.46, z); body.add(g); wheels.push(g); }
  const turret = new Kit().cyl(white, 0.42, 0.52, 0.3, { p: [0, 1.24, -0.45] }, 24).box(white, 0.62, 0.4, 0.85, { p: [0, 1.55, -0.5] }, 0.1).build(), rail = new Kit().pair(dark, () => new THREE.BoxGeometry(0.09, 0.2, 2.3), { p: [0.13, 1.55, -1.9] }).pair(lit("#ffe2ae", 1.7), () => new THREE.BoxGeometry(0.02, 0.05, 2.1), { p: [0.08, 1.55, -1.9] }); for (let i = 0; i < 4; i++) rail.box(foil, 0.44, 0.3, 0.12, { p: [0, 1.55, -1.1 - i * 0.55] }, 0.03); const gun = rail.build(); turret.add(gun); const y0 = height(0, 0); body.position.y = turret.position.y = y0;

  // Meteoroide.
  const foe = new THREE.Group(), met = new THREE.Mesh(rock(19, 4, 0.75), mat({ color: "#5d4a40", color2: "#3a3030", rough: 0.9, pattern: "cracks", scale: 1.3, bump: 0.12, rim: 0.7, emissive: "#ff6a1a", glow: 0.05 })); met.scale.setScalar(1.15); foe.add(met, glow("#ff9a4a", 5, 0.5)); const bits = scatter(rock(6, 1, 0.7), met.material, Array.from({ length: 9 }, (_, i) => ({ p: [Math.cos(i * 2.4) * (1.6 + (i % 3) * 0.3), Math.sin(i * 1.7) * 0.9, Math.sin(i * 2.4) * 1.7] as [number, number, number], s: 0.1 + (i % 4) * 0.05 }))); foe.add(bits);
  return {
    accent: "#ffe2ae",
    sky: { zenith: "#010103", horizon: "#020205", ground: "#010102", sun: { dir: [-0.8, 0.42, 0.35], color: "#fff6e8", size: 0.02, power: 30, halo: 0.12 }, stars: 0.9, nebula: { a: "#141a2e", b: "#1c1626", power: 0.5 } },
    key: { color: "#fff4e4", power: 4.6, dir: [-0.85, 0.42, 0.05] }, hemi: { sky: "#2c3f6a", ground: "#4a4640", power: 0.75 }, env: 1.2, rim: "#a9c4ff",
    fog: { color: "#050609", density: 0.0009, sun: "#000000" },
    look: { exposure: 0.72, contrast: 1.06, saturation: 1.05, shadow: "#eaf0ff", light: "#fffaf2", bloom: 0.34 }, rays: 0,
    group, vehicle: { body, turret, muzzle: V(0, 1.55, -3.15), recoil: gun }, enemy: { group: foe, y: 2.7 },
    shot: { group: new Kit().sph(lit("#ffffff", 3.5), 0.12, { s: [1, 1, 8] }).build(false), arc: 0, color: "#fff0d0", smoky: false, size: 0.36 },
    burst: { colors: ["#ffd9a0", "#cfd8ff", "#ffffff"], shard: "#6a5a50", gravity: -0.9 }, laneY: y0 + 0.5,
    update({ t }) { met.rotation.set(t * 0.7, t * 0.5, 0); bits.rotation.y = t * 0.6; earth.rotation.y = 1.9 + t * 0.008; chassis.rotation.z = Math.sin(t * 1.9) * 0.006; dish.rotation.y = Math.sin(t * 0.2) * 0.6; wheels.forEach((w, i) => { w.rotation.x = Math.sin(t * 0.4 + i) * 0.03; }); },
  };
};

// ───────────────────────────── 13 · El Vórtice ─────────────────────────────
export const vortex: Builder = (q) => {
  const group = new THREE.Group(), r = rng(131);
  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(33, 33, 330, 96, 60, true).rotateX(Math.PI / 2).translate(0, 0, -145), new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, depthWrite: false, uniforms: { uTime: shared.uTime, tNoise: shared.tNoise },
    vertexShader: "uniform float uTime; varying vec3 vP; void main() { vec3 p = position; float d = max(-p.z, 0.0); p.x += sin(d * 0.018 + uTime * 0.3) * d * 0.06; p.y += cos(d * 0.021 + uTime * 0.23) * d * 0.045; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }",
    fragmentShader: `uniform float uTime; uniform sampler2D tNoise; varying vec3 vP;
      vec3 pal(float t) { return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
      void main() { float a = atan(vP.y, vP.x) / 6.2832; float d = -vP.z; float z = d * 0.008;
        float tw = a * 3.0 + z * 1.4; vec2 u = vec2(tw, z * 2.0 + uTime * 0.21); float n = texture2D(tNoise, u * vec2(1.0, 0.45)).r; float m = texture2D(tNoise, u * vec2(3.0, 0.32) + n * 0.12 + 0.3).r; float s = texture2D(tNoise, vec2(tw * 9.0, z * 0.7 + uTime * 0.42)).r;
        vec3 c = pal(tw * 0.334 + z * 0.35 - uTime * 0.03 + n * 0.25); c = mix(vec3(dot(c, vec3(0.33))), c, 0.85);
        float f = smoothstep(0.45, 0.85, n) * 0.4 + pow(smoothstep(0.42, 0.85, m), 2.0) * 0.8 + pow(smoothstep(0.58, 0.95, s), 2.0) * 1.3;
        vec3 col = c * f * 0.5 + vec3(0.02, 0.012, 0.05) + c * 0.03; float deep = smoothstep(120.0, 285.0, d); col = mix(col, vec3(0.86, 0.76, 1.0) * 0.8 + c * 0.25, deep * deep); col *= smoothstep(-22.0, 26.0, d) * 0.9 + 0.1; gl_FragColor = vec4(col, 1.0); }` }));
  tunnel.frustumCulled = false; group.add(tunnel);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(38, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.7, 0.95), fog: false, toneMapped: false })), mouthGlow = glow("#d8c0ff", 150, 0.28); mouth.renderOrder = -1; group.add(mouth, mouthGlow);
  // Cristales a la deriva y anillos de paso.
  const glass = mat({ color: "#2a2440", color2: "#4a3470", rough: 0.12, metal: 0.7, flat: true, coat: 1, rim: 3, bump: 0 }), shards = Array.from({ length: 70 }, () => { const a = r() * 6.28, d = 12 + r() * 13; return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.85 + 2, z: r() * 170, s: 0.4 + r() ** 2 * 2.3, w: r() * 2 - 1, v: 9 + r() * 9 }; });
  const field = scatter(new THREE.OctahedronGeometry(1, 0), glass, shards.map(() => ({})), false); field.frustumCulled = false; group.add(field);
  const gates = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(21, 0.11, 6, 6), lit("#ffffff", 1, 0.99)); group.add(m); return { m, o: i * 28 }; });
  group.add(ambient({ count: 520, color: "#d8c8ff", size: 0.055, fall: [0, 0, 30], sway: 0.1, box: [44, 34, 70], y: -15, streak: 1.4 }, q.density));

  // Nave prisma.
  const hull = mat({ color: "#1c1a2a", color2: "#2c2844", rough: 0.16, metal: 0.9, flat: true, pattern: "panel", scale: 1.1, bump: 0.012, coat: 1, rim: 3 }), edge = lit("#ffffff", 1.6), e2 = lit("#ff80df", 2);
  const half: [number, number][] = [[0, -3.3], [0.5, -1.2], [1.0, 0.2], [2.7, 1.5], [2.5, 2.0], [0.9, 1.65], [0, 1.9]], b = new Kit();
  const wedge = () => { const pos: number[] = [], top = (x: number, z: number) => 0.62 * Math.max(0, 1 - Math.abs(x) / 1.5) * THREE.MathUtils.smoothstep(z, -3.4, 0.4) + 0.05; const pts = [...half, ...half.slice(1, -1).reverse().map(([x, z]) => [-x, z] as [number, number])]; for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length]; pos.push(ax, top(ax, az) * 0.3, az, 0, 0.78, 0.45, bx, top(bx, bz) * 0.3, bz); pos.push(bx, 0, bz, 0, -0.38, 0.4, ax, 0, az); pos.push(ax, 0, az, ax, top(ax, az) * 0.3, az, bx, top(bx, bz) * 0.3, bz, ax, 0, az, bx, top(bx, bz) * 0.3, bz, bx, 0, bz); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  b.add(hull, wedge(), { p: [0, 0.7, 0] }).pair(hull, () => plate([[0, 0], [0.95, 0.85], [1.15, 0.8], [0.85, 0]], 0.06, 0.02), { p: [0.85, 0.9, 1.45], r: [0, -Math.PI / 2, -0.35] });
  for (const s of [-1, 1]) b.tube(e2, half.slice(0, 5).map(([x, z]) => [s * x, 0.76, z] as [number, number, number]), 0.022, {}, 60); b.pair(edge, () => new THREE.CylinderGeometry(0.17, 0.17, 0.06, 6).rotateX(Math.PI / 2), { p: [0.42, 0.82, 1.86] }).sph(mat({ color: "#1a1030", rough: 0.05, metal: 0.4, coat: 1, rim: 3, emissive: "#7a5aff", glow: 0.4 }), 0.42, { p: [0, 1.22, -0.35], s: [0.75, 0.6, 1.9] }, 20);
  const turret = new THREE.Group(), ship = b.build(); turret.add(ship); const jets = [-0.42, 0.42].map((x) => { const g = glow("#c79bff", 1.5, 1); g.position.set(x, 0.82, 2.0); ship.add(g); return g; });

  // Poliedro del caos.
  const foe = new THREE.Group(), core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 0), mat({ color: "#1c1830", rough: 0.08, metal: 0.85, flat: true, coat: 1, rim: 4, bump: 0 })), wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.02, 0)), new THREE.LineBasicMaterial({ color: "#fff", toneMapped: false })), cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(1.75, 0)), new THREE.LineBasicMaterial({ color: "#fff", toneMapped: false, transparent: true, opacity: 0.7 })), aura = glow("#ffffff", 5.5, 0.6), heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), lit("#ffffff", 2)); const sat = scatter(new THREE.TetrahedronGeometry(0.24, 0), hull, Array.from({ length: 10 }, (_, i) => ({ p: [Math.cos(i * 0.628) * 2.15, Math.sin(i * 1.9) * 0.45, Math.sin(i * 0.628) * 2.15] as [number, number, number], r: [i, i * 2, 0] as [number, number, number] })), false); foe.add(core, wire, cage, aura, heart, sat);
  const o = new THREE.Object3D(), c = new THREE.Color();
  return {
    accent: "#ff80df",
    sky: { zenith: "#120a28", horizon: "#4a2a6a", ground: "#0a1428", curve: 0.7, sun: { dir: [0, 0.05, -1], color: "#e8d4ff", size: 0.001, power: 0, halo: 1.4 }, stars: 0.5, nebula: { a: "#b03a90", b: "#2a70c0", power: 1.2 } },
    key: { color: "#e6dcff", power: 2.4, dir: [0.4, 0.9, 0.35] }, hemi: { sky: "#8a6ad0", ground: "#2a5a8a", power: 1.3 }, env: 1.5, rim: "#d6a0ff",
    fog: { color: "#1a1030", density: 0.0032, sun: "#6a4a8a" },
    look: { exposure: 0.82, contrast: 1.05, saturation: 1.12, shadow: "#f0eaff", light: "#fbf6ff", bloom: 0.42 }, rays: 0,
    group, vehicle: { body: new THREE.Group(), turret, muzzle: V(0, 0.85, -3.5) }, enemy: { group: foe, y: 2.5 },
    shot: { group: new Kit().add(lit("#ffffff", 2.6), new THREE.OctahedronGeometry(1, 0), { s: [0.17, 0.17, 1.1] }).build(false), arc: 0, color: "#ff9ae6", smoky: false, size: 0.45 },
    burst: { colors: ["#ff80df", "#80ffea", "#ffffff"], shard: "#4a3a70", gravity: 0 }, laneY: 0.3,
    update({ t }) {
      shards.forEach((s, i) => { const z = ((s.z + t * s.v) % 170) - 160; o.position.set(s.x, s.y, z); o.rotation.set(t * s.w, t * s.w * 0.7, i); o.scale.set(s.s * 0.5, s.s * 1.5, s.s * 0.5); o.updateMatrix(); field.setMatrixAt(i, o.matrix); }); field.instanceMatrix.needsUpdate = true;
      gates.forEach((g, i) => { const k = ((g.o + t * 17) % 168) / 168; const d = 160 * (1 - k); g.m.position.set(Math.sin(d * 0.018 + t * 0.3) * d * 0.06, Math.cos(d * 0.021 + t * 0.23) * d * 0.045 + 1, -d + 6); g.m.rotation.z = t * 0.1 + i * 0.35; (g.m.material as THREE.MeshBasicMaterial).color.setHSL((i / 6 + t * 0.05) % 1, 0.85, 0.6).multiplyScalar(k * (1 - THREE.MathUtils.smoothstep(k, 0.86, 1)) * 1.3); });
      mouth.position.set(Math.sin(306 * 0.018 + t * 0.3) * 306 * 0.06, Math.cos(306 * 0.021 + t * 0.23) * 306 * 0.045, -307); mouthGlow.position.copy(mouth.position).setZ(-290);
      ship.position.y = Math.sin(t * 1.2) * 0.1; ship.rotation.z = Math.sin(t * 0.8) * 0.06; jets.forEach((j, i) => { j.scale.setScalar(1.3 + Math.sin(t * 31 + i) * 0.25); });
      c.setHSL((t * 0.12) % 1, 0.9, 0.62); wire.material.color.copy(c).multiplyScalar(2.6); cage.material.color.setHSL((t * 0.12 + 0.4) % 1, 0.9, 0.6).multiplyScalar(1.8); (aura.material as THREE.SpriteMaterial).color.copy(c).multiplyScalar(0.7); core.rotation.set(t * 0.8, t * 0.6, 0); wire.rotation.copy(core.rotation); cage.rotation.set(-t * 0.4, t * 0.3, t * 0.2); sat.rotation.y = t * 1.1; heart.scale.setScalar(1 + Math.sin(t * 6) * 0.2);
    },
  };
};

// Mundos 1–4: Ciudad de Neón, Mar Abierto, El Castillo, Órbita.
import * as THREE from "three";
import { FOG_GLSL, Kit, around, glow, lit, mat, plate, rock, scatter, shared, terrain, type Place } from "../kit";
import { fbm, ridged, rng } from "../noise";
import { Water } from "../fluids";
import { ambient } from "../fx";
import { at, loft, type Builder } from "./types";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ───────────────────────────── 1 · Ciudad de Neón ─────────────────────────────
export const neonCity: Builder = (q) => {
  const group = new THREE.Group();
  const r = rng(41);
  const cityMat = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { uTime: shared.uTime, tNoise: shared.tNoise, uFogColor: shared.uFogColor, uFogSun: shared.uFogSun, uSunDir: shared.uSunDir, uFogDensity: shared.uFogDensity },
    vertexShader: `varying vec3 vWp; varying vec3 vN; varying float vId; varying float vTop;
      void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vWp = w.xyz; vN = normal; vId = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9, 78.2))) * 4375.5);
        vTop = position.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${FOG_GLSL} uniform float uTime; uniform sampler2D tNoise; varying vec3 vWp; varying vec3 vN; varying float vId; varying float vTop;
      float h2(vec2 p) { return fract(sin(dot(p, vec2(12.71, 78.23)) + vId * 9.0) * 4375.85); }
      void main() {
        float y = abs(vWp.y); vec2 u = vec2(abs(vN.x) > 0.5 ? vWp.z : vWp.x, y);
        vec3 col = mix(vec3(0.012, 0.018, 0.03), vec3(0.03, 0.045, 0.065), texture2D(tNoise, u * 0.05).r);
        if (abs(vN.y) < 0.5) {
          vec2 s = vId > 0.5 ? vec2(0.85, 1.35) : vec2(1.7, 1.05); vec2 c = floor(u / s), f = fract(u / s);
          float fw = fwidth(u.x / s.x) + fwidth(u.y / s.y);
          float w = smoothstep(0.12, 0.2, f.x) * smoothstep(0.88, 0.8, f.x) * smoothstep(0.2, 0.3, f.y) * smoothstep(0.85, 0.75, f.y);
          w = mix(w, 0.3, clamp(fw * 1.2, 0.0, 1.0));
          float on = step(0.76, h2(c)); float floorOn = step(0.93, h2(vec2(c.y, 4.0)));
          float lum = max(on * (0.25 + h2(c + 7.0)), floorOn * 0.8) * w;
          vec3 tone = mix(vec3(1.0, 0.62, 0.3), vec3(0.35, 0.85, 1.0), step(0.55, vId + h2(c + 2.0) * 0.3 - 0.1));
          col += tone * lum * mix(0.8, 0.45, smoothstep(40.0, 150.0, length(vWp.xz)));
          col += vec3(0.0, 0.5, 0.42) * exp(-y * 0.16) * 0.35 + vec3(0.6, 0.08, 0.3) * exp(-abs(y - 9.0) * 0.12) * 0.06;
          float edge = smoothstep(0.985, 1.0, vTop * 2.0) * step(0.45, vId);
          col += mix(vec3(0.0, 1.0, 0.8), vec3(1.0, 0.15, 0.5), step(0.75, vId)) * edge * 2.0;
        } else col *= 0.6;
        gl_FragColor = vec4(airFog(col, vWp), 1.0); }`,
  });
  const towers: Place[] = [];
  for (const c of around(Math.round(190 * (0.6 + q.density * 0.4)), 12, 56, 230, 1.35)) {
    const d = Math.hypot(c.x, c.z), h = (12 + c.r() ** 2 * 62) * (0.6 + d / 190), w = 7 + c.r() * 9;
    if (Math.abs(c.x) < 13 && c.z < -40) continue;
    towers.push({ p: [Math.round(c.x / 9) * 9, h / 2, Math.round(c.z / 9) * 9], s: [w, h, 6 + c.r() * 9] });
  }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const h = 14 + r() * 30; towers.push({ p: [s * (37 + r() * 12), h / 2, 2 - i * 13], s: [9 + r() * 5, h, 9] }); }
  const city = scatter(new THREE.BoxGeometry(1, 1, 1), cityMat, towers, false);
  const mirror = new THREE.InstancedMesh(city.geometry, cityMat, towers.length);
  mirror.instanceMatrix = city.instanceMatrix; mirror.scale.y = -1; mirror.frustumCulled = city.frustumCulled = false;
  group.add(city, mirror);

  // Aguja central con anillos: el punto de fuga de la avenida.
  const metal = mat({ color: "#1b2733", rough: 0.35, metal: 0.9, pattern: "panel", scale: 0.35, rim: 1 });
  const teal = lit("#00ffcc", 1.5), pink = lit("#ff2f7d", 1.7), amber = lit("#ffb163", 1.4);
  const k = new Kit();
  k.cyl(metal, 1.4, 6, 120, { p: [0, 60, -170] }, 8).cyl(teal, 0.35, 0.35, 34, { p: [0, 132, -170] }, 6);
  for (let i = 0; i < 4; i++) k.tor(i % 2 ? pink : teal, 9 - i * 1.4, 0.22, { p: [0, 34 + i * 20, -170], r: [Math.PI / 2, 0, 0] });
  const spire = k.build(false);
  const spire2 = spire.clone(); spire2.scale.y = -1;
  group.add(spire, spire2);

  // Anuncios verticales y tráfico aéreo.
  const signs: Place[] = [], signs2: Place[] = [];
  towers.forEach((tw, i) => {
    if (r() > 0.42 || !tw.p || !Array.isArray(tw.s)) return;
    const [x, , z] = tw.p, [w, h, d] = tw.s, len = 4 + r() * 9;
    for (const m of [1, -1]) (i % 3 ? signs : signs2).push({ p: [x + (r() < 2 ? w * 0.36 * (i % 2 ? 1 : -1) : 0), m * Math.min(h * 0.7, 7 + (i % 7) * 3), z + d / 2 + 0.25], s: [0.7, len, 0.2] });
  });
  group.add(scatter(new THREE.BoxGeometry(1, 1, 1), pink, signs, false), scatter(new THREE.BoxGeometry(1, 1, 1), amber, signs2, false));
  const cars = scatter(new THREE.BoxGeometry(1.6, 0.14, 0.3), lit("#ffd9b0", 2.2), Array.from({ length: 46 }, () => ({})), false);
  cars.frustumCulled = false;
  const lanes = Array.from({ length: 46 }, (_, i) => ({ y: 9 + (i % 5) * 5.5, z: -52 - (i % 6) * 22, v: (i % 2 ? 1 : -1) * (9 + r() * 12), o: r() * 260 }));
  group.add(cars);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(620, 420).rotateX(-Math.PI / 2).translate(0, 0, -170), new THREE.ShaderMaterial({
    transparent: true, toneMapped: false,
    uniforms: { uTime: shared.uTime, tNoise: shared.tNoise, uFogColor: shared.uFogColor, uFogSun: shared.uFogSun, uSunDir: shared.uSunDir, uFogDensity: shared.uFogDensity },
    vertexShader: "varying vec3 vWp; void main() { vWp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }",
    fragmentShader: `${FOG_GLSL} uniform float uTime; uniform sampler2D tNoise; varying vec3 vWp;
      void main() { vec2 p = vWp.xz; float d = length(p);
        float n = texture2D(tNoise, p * 0.021).r * 0.7 + texture2D(tNoise, p * 0.09).r * 0.3; float grain = texture2D(tNoise, p * 0.7).b;
        float wet = smoothstep(0.42, 0.6, n);
        vec2 g = abs(fract(p / 6.0) - 0.5); vec2 fw = fwidth(p / 6.0);
        float line = max(smoothstep(0.5 - 0.008 - fw.x * 1.2, 0.5 - fw.x * 0.2, g.x), smoothstep(0.5 - 0.008 - fw.y * 1.2, 0.5 - fw.y * 0.2, g.y)) * exp(-d * 0.018);
        float pulse = pow(max(0.0, sin(uTime * 1.6 - d * 0.16)), 14.0);
        vec3 c = vec3(0.012, 0.018, 0.026) * (0.6 + grain * 0.8) + vec3(0.0, 1.0, 0.8) * line * (0.09 + pulse * 0.6);
        c += vec3(0.0, 0.32, 0.27) * exp(-dot(p, p) * 0.12) * 0.22;
        float a = mix(0.96, 0.66, wet); a = mix(a, 1.0, exp(-dot(p * vec2(1.0, 0.7), p * vec2(1.0, 0.7)) * 0.16) * 0.9);
        gl_FragColor = vec4(airFog(c, vWp), a); }`,
  }));
  group.add(floor, ambient({ count: 900, color: "#7fb8c8", size: 0.05, fall: [1, -26, 0], sway: 0, streak: 9, power: 0.5, box: [54, 24, 46] }, q.density));

  // Tanque deslizador.
  const armor = mat({ color: "#22303c", color2: "#2c3f4d", rough: 0.32, metal: 0.85, pattern: "panel", scale: 1.6, bump: 0.02, rim: 0.7, coat: 0.6 });
  const dark = mat({ color: "#0c1117", rough: 0.5, metal: 0.7, rim: 0.8 });
  const b = new Kit();
  b.add(armor, plate([[-1.25, 0], [1.25, 0], [1.5, 0.35], [1.05, 0.72], [-1.05, 0.72], [-1.5, 0.35]], 3.5, 0.06), { p: [0, 0.42, 0] });
  b.pair(dark, () => plate([[-2, 0], [1.9, 0], [2.25, 0.45], [1.7, 0.72], [-1.8, 0.72], [-2.2, 0.4]], 0.62, 0.08), { p: [1.62, 0.18, 0], r: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 4; i++) b.pair(armor, () => new THREE.CylinderGeometry(0.3, 0.3, 0.72, 18).rotateZ(Math.PI / 2), { p: [1.64, 0.48, -1.4 + i * 0.93] });
  b.pair(teal, () => new THREE.BoxGeometry(0.05, 0.06, 3.3), { p: [1.96, 0.72, 0] });
  b.pair(lit("#ff3b55", 2.6), () => new THREE.BoxGeometry(0.42, 0.09, 0.05), { p: [0.8, 0.85, 1.79] });
  b.box(dark, 1.3, 0.18, 0.5, { p: [0, 0.86, 1.45] });
  for (let i = 0; i < 5; i++) b.box(teal, 0.16, 0.03, 0.4, { p: [-0.44 + i * 0.22, 0.96, 1.45] }, 0);
  const body = b.build();
  body.add(at(glow("#00ffcc", 4, 0.14), V(0, 0.1, 0)));
  const tk = new Kit();
  tk.lathe(armor, [[0, 0.62], [0.62, 0.6], [0.98, 0.4], [1.12, 0.1], [1.05, 0]], { p: [0, 1.18, 0.1], s: [1, 1, 1.18] }, 10);
  tk.box(armor, 0.95, 0.42, 0.7, { p: [0, 1.5, -0.95] }, 0.1).box(dark, 0.6, 0.26, 0.7, { p: [0, 1.62, 1.1] });
  tk.pair(dark, () => new THREE.BoxGeometry(0.18, 0.3, 0.8), { p: [1.08, 1.45, 0.15], r: [0, 0, 0.25] });
  tk.tor(teal, 0.62, 0.03, { p: [0, 1.79, 0.12], r: [Math.PI / 2, 0, 0] });
  const turret = tk.build();
  const barrel = new Kit().rod(dark, 0.15, 0.2, 2.2, { p: [0, 1.5, -2.1] }).rod(armor, 0.25, 0.25, 0.5, { p: [0, 1.5, -3.1] }, 8).rod(armor, 0.27, 0.27, 0.3, { p: [0, 1.5, -1.7] }, 8)
    .add(teal, new THREE.TorusGeometry(0.235, 0.025, 6, 20), { p: [0, 1.5, -2.55] }).add(teal, new THREE.TorusGeometry(0.235, 0.025, 6, 20), { p: [0, 1.5, -2.25] }).build();
  turret.add(barrel);

  // Dron orbe.
  const e = new Kit(), shell = mat({ color: "#39424e", rough: 0.28, metal: 0.95, pattern: "panel", scale: 2.4, bump: 0.02, rim: 1.3 });
  e.sph(shell, 1.05).sph(lit("#ff3355", 3.2), 0.4, { p: [0, 0, 0.78] }).tor(dark, 0.52, 0.12, { p: [0, 0, 0.82] });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; e.box(shell, 0.26, 0.75, 0.3, { p: [Math.cos(a) * 1.25, Math.sin(a) * 1.25, -0.15], r: [0.2, 0, a - Math.PI / 2] }); }
  const drone = e.build();
  const ringA = new Kit().tor(shell, 1.75, 0.09, {}, 48).tor(lit("#ff3355", 1.6), 1.75, 0.03, { p: [0, 0, 0.1] }, 48).build(); drone.add(ringA, glow("#ff3355", 4.2, 0.6));

  const m4 = new THREE.Matrix4();
  return {
    accent: "#00ffcc",
    sky: { zenith: "#04060f", horizon: "#12303a", ground: "#02060a", curve: 0.42, sun: { dir: [0.5, 0.3, -1], color: "#ff5a8c", size: 0.001, power: 0, halo: 0.35 },
      clouds: { cover: 0.55, scale: 0.7, lit: "#2b3b4a", dark: "#070b14", soft: 0.4 }, stars: 0.4 },
    key: { color: "#a9d8ff", power: 2.1, dir: [0.5, 0.9, 0.5] }, hemi: { sky: "#4a6478", ground: "#0a2f2a", power: 0.8 }, env: 1.3, rim: "#7fd8e8",
    fog: { color: "#0d2730", density: 0.0072, sun: "#4a1730" },
    look: { exposure: 0.95, contrast: 1.02, saturation: 1.18, shadow: "#eef6ff", light: "#fff6f0", bloom: 0.55 }, rays: 0,
    group, vehicle: { body, turret, muzzle: V(0, 1.5, -3.5), recoil: barrel }, enemy: { group: drone, y: 2.5 },
    shot: { group: new Kit().sph(lit("#a8fff0", 3), 0.26, { s: [1, 1, 3] }).build(false), arc: 0, color: "#00ffcc", smoky: false, size: 0.4 },
    burst: { colors: ["#00ffcc", "#ff3355", "#ffffff"], shard: "#4b5663", gravity: -2.2 }, laneY: 0.05,
    update({ t }) {
      body.position.y = Math.sin(t * 1.3) * 0.04; turret.position.y = body.position.y;
      ringA.rotation.set(t * 0.9, t * 1.3, 0); drone.rotation.z = Math.sin(t * 1.1) * 0.12;
      lanes.forEach((l, i) => { const x = ((l.o + t * l.v) % 260 + 260) % 260 - 130; m4.makeTranslation(x, l.y, l.z); cars.setMatrixAt(i, m4); });
      cars.instanceMatrix.needsUpdate = true;
    },
  };
};

// ───────────────────────────── 2 · Mar Abierto ─────────────────────────────
export const openSea: Builder = () => {
  const group = new THREE.Group();
  const water = new Water({ amp: 0.95, length: 24, speed: 0.55, deep: "#03202e", shallow: "#0f5f6a", foam: 0.85, flow: 2.2 });
  group.add(water.mesh);
  const cliff = mat({ color: "#6b5a4c", color2: "#4b423c", rough: 0.95, pattern: "strata", scale: 0.25, bump: 0.5, top: "#4c5a2c", topAmount: 0.42, rim: 0.3 });
  const isles = new Kit();
  isles.add(cliff, rock(3, 4, 0.7), { p: [-84, -9, -128], s: [40, 33, 26] }).add(cliff, rock(8, 4, 0.6), { p: [-52, -4, -98], s: [17, 13, 14] })
    .add(cliff, rock(5, 4, 0.7), { p: [82, -4, -140], s: [44, 21, 24] }).add(cliff, rock(12, 3, 0.7), { p: [40, -1, -128], s: [6, 13, 6] }).add(cliff, rock(21, 3, 0.7), { p: [31, -1, -120], s: [4, 7, 4] });
  const white = mat({ color: "#e8e0d2", rough: 0.7, scale: 0.6 }), red = mat({ color: "#a8322a", rough: 0.6 });
  isles.cyl(white, 1.5, 2.3, 15, { p: [-52, 15, -96] }).cyl(red, 1.72, 1.9, 3, { p: [-52, 14, -96] }).cyl(red, 0.2, 1.9, 1.8, { p: [-52, 25.2, -96] }).cyl(lit("#ffd58a", 5), 1.1, 1.1, 1.6, { p: [-52, 23.4, -96] });
  group.add(isles.build(false));
  const lamp = glow("#ffd08a", 16, 0.8); lamp.position.set(-52, 23.4, -94); group.add(lamp);

  // Gaviotas.
  const wing = new THREE.BufferGeometry(); wing.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.18, 1.3, 0.35, 0.05, 0, 0, 0.22, 0, 0, -0.18, 0, 0, 0.22, -1.3, 0.35, 0.05], 3)); wing.computeVertexNormals();
  const gulls = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Mesh(wing, new THREE.MeshBasicMaterial({ color: "#2b2a33", side: THREE.DoubleSide })); g.userData.o = i; group.add(g); return g; });

  // Acorazado.
  const gray = mat({ color: "#74808a", color2: "#66727d", rough: 0.5, metal: 0.45, pattern: "panel", scale: 1.1, bump: 0.02, rim: 1.1 });
  const deck = mat({ color: "#8a6a48", color2: "#76583a", rough: 0.8, pattern: "wood", scale: 3, rim: 0.4 }), dark = mat({ color: "#262c33", rough: 0.5, metal: 0.7 }), belt = mat({ color: "#7d2a22", rough: 0.7 });
  const sec = (z: number, w: number, top: number, bot: number): [number, number, number][] => [[-w, top, z], [-w * 0.93, 0.1, z], [-w * 0.6, bot, z], [0, bot - 0.15, z], [w * 0.6, bot, z], [w * 0.93, 0.1, z], [w, top, z]];
  const h = new Kit();
  h.add(gray, loft([sec(3.6, 1.05, 0.72, -0.5), sec(2.6, 1.3, 0.72, -0.6), sec(0, 1.45, 0.76, -0.7), sec(-2.2, 1.15, 0.95, -0.6), sec(-3.8, 0.5, 1.2, -0.4), sec(-4.7, 0.03, 1.4, 0.1)].reverse()));
  h.add(gray, new THREE.PlaneGeometry(2.05, 1.2), { p: [0, 0.12, 3.6] });
  h.add(deck, loft([[[-1.0, 0.7, 3.55], [1.0, 0.7, 3.55]], [[-1.25, 0.7, 2.6], [1.25, 0.7, 2.6]], [[-1.4, 0.74, 0], [1.4, 0.74, 0]], [[-1.1, 0.92, -2.2], [1.1, 0.92, -2.2]], [[-0.45, 1.16, -3.8], [0.45, 1.16, -3.8]], [[-0.02, 1.36, -4.6], [0.02, 1.36, -4.6]]] as [number, number, number][][]));
  h.box(gray, 1.5, 0.62, 1.5, { p: [0, 1.02, 1.9] }, 0.08).box(gray, 1.05, 0.5, 0.95, { p: [0, 1.5, 1.75] }, 0.08).box(dark, 1.1, 0.14, 0.98, { p: [0, 1.6, 1.74] }, 0.03);
  h.pair(dark, () => new THREE.CylinderGeometry(0.17, 0.21, 0.75, 14), { p: [0.36, 1.85, 2.35], r: [0.18, 0, 0] }).pair(belt, () => new THREE.CylinderGeometry(0.182, 0.19, 0.16, 14), { p: [0.36, 2.02, 2.38], r: [0.18, 0, 0] });
  h.cyl(dark, 0.025, 0.04, 1.5, { p: [0, 2.35, 1.65] }, 8).box(dark, 0.8, 0.04, 0.04, { p: [0, 2.7, 1.65] }, 0).cyl(gray, 0.78, 0.86, 0.4, { p: [0, 0.95, -0.7] }, 24);
  h.pair(mat({ color: "#c96a35", rough: 0.6 }), () => new THREE.TorusGeometry(0.17, 0.05, 8, 18).rotateY(Math.PI / 2), { p: [0.8, 1.05, 1.5] });
  for (let i = 0; i < 9; i++) h.pair(dark, () => new THREE.CylinderGeometry(0.014, 0.014, 0.34, 5), { p: [1.36 - Math.abs(i - 5) * 0.012, 0.92, 2.9 - i * 0.5] });
  h.pair(lit("#ffce7a", 2.4), () => new THREE.BoxGeometry(0.16, 0.1, 0.02), { p: [0.3, 1.05, 2.66] });
  const hull = h.build(), body = new THREE.Group(); body.add(hull);
  const tk = new Kit();
  tk.add(gray, plate([[-0.78, -0.75], [0.78, -0.75], [0.85, 0.2], [0.5, 0.85], [-0.5, 0.85], [-0.85, 0.2]], 0.55, 0.07), { p: [0, 1.46, 0], r: [-Math.PI / 2, 0, 0] });
  tk.box(dark, 0.5, 0.16, 0.3, { p: [0, 1.83, 0.3] });
  const gun = tk.build(), guns = new Kit();
  for (const x of [-0.36, 0, 0.36]) guns.rod(dark, 0.075, 0.115, 2.1, { p: [x, 1.55, -1.75], r: [0.03, 0, 0] }).rod(gray, 0.15, 0.17, 0.4, { p: [x, 1.52, -0.95] });
  const barrels = guns.build(); gun.add(barrels); gun.position.z = -0.7;
  const turret = new THREE.Group(); turret.add(gun);

  // Submarino cápsula.
  const sub = mat({ color: "#3a5663", color2: "#6b4a2f", rough: 0.42, metal: 0.8, pattern: "panel", scale: 1.8, bump: 0.02, rim: 1.2 });
  const e = new Kit();
  e.sph(sub, 1.15, { s: [1, 0.85, 1.7] }).cyl(sub, 0.5, 0.62, 0.9, { p: [0, 1.1, -0.1], s: [0.8, 1, 1.3] }).cyl(dark, 0.06, 0.06, 0.9, { p: [0, 1.9, -0.1] }, 8).box(dark, 0.16, 0.16, 0.34, { p: [0, 2.35, 0] });
  e.sph(lit("#ffc14a", 3), 0.42, { p: [0, 0.3, 1.62], s: [1, 1, 0.5] }).tor(dark, 0.46, 0.1, { p: [0, 0.3, 1.66] }).pair(sub, () => plate([[0, -0.1], [1.1, -0.2], [1, 0.25], [0, 0.4]], 0.1), { p: [1.0, 0.1, -0.4], r: [Math.PI / 2, 0, 0] });
  e.pair(lit("#ff5a3c", 3), () => new THREE.SphereGeometry(0.09, 8, 6), { p: [0.62, 0.62, 1.2] });
  const foe = new THREE.Group(), foeBody = e.build(); foe.add(foeBody); foeBody.add(at(glow("#ffb347", 4, 0.6), V(0, 0.3, 1.9)));
  let wake = 0;
  return {
    accent: "#4fc3ff",
    sky: { zenith: "#1d3e6e", horizon: "#e79a5c", ground: "#1a2c38", curve: 0.5, sun: { dir: [-0.32, 0.11, -1], color: "#ffb35c", size: 0.028, power: 14, halo: 1 },
      clouds: { cover: 0.6, scale: 0.85, lit: "#ffc48f", dark: "#4a4a68", soft: 0.34, seed: 5 } },
    key: { color: "#ffd0a0", power: 3.1, dir: [-0.75, 0.55, -0.15] }, hemi: { sky: "#8fb4d6", ground: "#24485a", power: 1.35 }, env: 0.8, rim: "#ffb277",
    fog: { color: "#a8735c", density: 0.0052, sun: "#d9742c" },
    look: { exposure: 0.74, contrast: 1.0, saturation: 1.16, shadow: "#e9f0ff", light: "#fff4e4", bloom: 0.36 }, rays: 0.5,
    group, vehicle: { body, turret, muzzle: V(0, 1.6, -3.5), recoil: barrels }, enemy: { group: foe, y: 0.35 },
    shot: { group: new Kit().rod(dark, 0.05, 0.16, 0.7).sph(lit("#ffd9a0", 3), 0.16, { p: [0, 0, 0.35] }).build(false), arc: 2.2, color: "#ffb45a", smoky: true, size: 0.4 },
    burst: { colors: ["#ff9b3d", "#bfeaff", "#ffffff"], shard: "#4a6572", gravity: -3.4 }, laneY: 0.75,
    update({ t, dt, enemy }) {
      water.float(body, 0, 0, t, 0.05, 0.5);
      turret.position.y = body.position.y; turret.rotation.x = body.rotation.x * 0.6; turret.rotation.z = body.rotation.z * 0.6;
      water.float(foeBody, enemy.x, enemy.z, t, 0, 0.7);
      gulls.forEach((g, i) => { const a = t * (0.12 + i * 0.011) + i * 2.1, R = 24 + i * 5; g.position.set(Math.cos(a) * R + (i - 4) * 6, 11 + i * 1.3 + Math.sin(t + i), -62 + Math.sin(a) * R * 0.6); g.rotation.y = -a; g.scale.y = 0.5 + Math.sin(t * 7 + i * 2) * 1.1; });
      wake += dt; (lamp.material as THREE.SpriteMaterial).opacity = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 0.9)), 8);
    },
  };
};

// ───────────────────────────── 3 · El Castillo ─────────────────────────────
export const castle: Builder = (q) => {
  const group = new THREE.Group();
  const height = (x: number, z: number) => {
    const d = Math.hypot(x, z), flat = THREE.MathUtils.smoothstep(d, 10, 70);
    const lane = THREE.MathUtils.smoothstep(Math.abs(x + z * 0.05), 16, 52);
    return (fbm(x * 0.018 + 5, z * 0.018, 4, 3) - 0.42) * 17 * flat * (0.25 + lane) + ridged(x * 0.006 + 3, z * 0.006 + 1, 5, 9) * 62 * THREE.MathUtils.smoothstep(d, 150, 330) - 0.1;
  };
  const grassM = mat({ color: "#4d6a26", color2: "#7a7a35", rough: 0.95, pattern: "plain", scale: 0.22, vary: 0.55, bump: 0.25, rim: 0.15 });
  const ground = new THREE.Mesh(terrain(400, 130, height), grassM); ground.receiveShadow = true; group.add(ground);
  // Hierba en matas.
  const blades: number[] = [], r = rng(8);
  for (let i = 0; i < 7; i++) { const a = r() * 6.3, x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.7, w = 0.05, hh = 0.42 + r() * 0.42, lx = Math.cos(a) * 0.2, lz = Math.sin(a) * 0.2; blades.push(x - Math.sin(a) * w, 0, z + Math.cos(a) * w, x + Math.sin(a) * w, 0, z - Math.cos(a) * w, x + lx, hh, z + lz); }
  const tuft = new THREE.BufferGeometry(); tuft.setAttribute("position", new THREE.Float32BufferAttribute(blades, 3));
  tuft.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(blades.length / 3).fill([0, 1, 0]).flat(), 3));
  const spots: Place[] = [];
  for (let i = 0; i < 6500 * q.density; i++) { const a = (r() * 2 - 1) * 1.5, d = 3.4 + r() ** 1.6 * 58, x = Math.sin(a) * d, z = 4 - Math.cos(a) * d; spots.push({ p: [x, height(x, z) - 0.04, z], r: [0, r() * 6, 0], s: 0.7 + r() * 0.7 + d * 0.012 }); }
  const field = scatter(tuft, mat({ color: "#6d8a34", color2: "#b0a04c", rough: 0.9, side: THREE.DoubleSide, wind: 0.14, vary: 0.6, scale: 0.3, rim: 0.5, bump: 0 }), spots, false); field.receiveShadow = true; group.add(field);
  // Flores.
  group.add(scatter(new THREE.IcosahedronGeometry(0.075, 0), mat({ color: "#e8c84a", rough: 0.7, rim: 0.4 }), spots.filter((_, i) => i % 17 === 0).map((s) => ({ p: [s.p![0], s.p![1] + 0.5, s.p![2]] })), false));

  // Árboles: copas de varias masas.
  const crown = (() => { const c = new Kit(), leaf = mat({ color: "#3f5a20", color2: "#77701f", rough: 0.9, scale: 1.1, vary: 0.8, bump: 0.25, wind: 0.0025, rim: 0.9 }), rr = rng(3);
    for (let i = 0; i < 9; i++) c.add(leaf, rock(i + 2, 2, 0.7), { p: [(rr() - 0.5) * 2.6, 3.4 + rr() * 2.4, (rr() - 0.5) * 2.6], s: 0.95 + rr() * 0.7 }); return c; })();
  const trunk = new Kit().cyl(mat({ color: "#4a3524", rough: 0.95, pattern: "wood", scale: 2 }), 0.2, 0.42, 3.8, { p: [0, 1.7, 0] }, 9);
  const trees: Place[] = [];
  for (const c of around(Math.round(120 * (0.5 + q.density * 0.5)), 77, 40, 175, 1.35)) { if (Math.abs(c.x) < 24 && c.z > -110) continue; trees.push({ p: [c.x, height(c.x, c.z) - 0.2, c.z], r: [0, c.r() * 6, 0], s: 1 + c.r() * 1.1 }); }
  for (const src of [crown.build(), trunk.build()]) for (const mesh of [...src.children] as THREE.Mesh[]) group.add(scatter(mesh.geometry, mesh.material as THREE.Material, trees));

  // Castillo sobre la colina.
  const stone = mat({ color: "#a3978a", color2: "#857a70", rough: 0.92, pattern: "brick", scale: 0.55, bump: 0.16, vary: 0.5, rim: 0.3 });
  const roof = mat({ color: "#41506b", color2: "#354058", rough: 0.75, pattern: "scales", scale: 1, bump: 0.12, rim: 0.4 });
  const win = lit("#ffbe6a", 1.6), c = new Kit();
  const tower = (x: number, z: number, rad: number, h: number, cone = true) => {
    c.cyl(stone, rad, rad * 1.12, h, { p: [x, h / 2, z] }, 18).cyl(stone, rad * 1.22, rad, rad * 0.5, { p: [x, h, z] }, 18);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; c.box(stone, rad * 0.4, rad * 0.45, rad * 0.24, { p: [x + Math.cos(a) * rad * 1.1, h + rad * 0.45, z + Math.sin(a) * rad * 1.1], r: [0, -a + Math.PI / 2, 0] }, 0); }
    if (cone) c.cyl(roof, 0.02, rad * 1.12, rad * 2.9, { p: [x, h + rad * 1.8, z] }, 18).cyl(stone, 0.06, 0.06, 3, { p: [x, h + rad * 3.6, z] }, 5);
    for (let i = 0; i < 3; i++) c.box(win, rad * 0.16, rad * 0.45, 0.2, { p: [x + (i - 1) * rad * 0.3, h * (0.45 + i * 0.18), z + rad * 1.02] }, 0);
  };
  tower(-17, 6, 3.4, 17); tower(17, 6, 3.4, 17); tower(-24, -16, 3.8, 21); tower(23, -18, 3.6, 24); tower(-6, -12, 3.6, 32); tower(8, -16, 4.6, 26); tower(-4.6, 8, 2.1, 12, false); tower(4.6, 8, 2.1, 12, false);
  c.box(stone, 34, 10, 2.6, { p: [0, 5, 6] }, 0).box(stone, 2.6, 11, 24, { p: [-20, 5.5, -5] }, 0).box(stone, 2.6, 11, 24, { p: [20, 5.5, -5] }, 0).box(stone, 22, 17, 13, { p: [0, 8.5, -13] }, 0);
  c.add(roof, plate([[-7.6, 0], [7.6, 0], [0, 7]], 22, 0), { p: [0, 17, -13], r: [0, Math.PI / 2, 0] }).box(mat({ color: "#2a1c12", rough: 0.9 }), 4.4, 6, 0.4, { p: [0, 3, 7.4] }, 0);
  for (let i = 0; i < 17; i++) c.box(stone, 1.1, 1.4, 1, { p: [-16 + i * 2, 10.6, 6.9] }, 0);
  const fort = c.build(false); fort.position.set(36, height(27, -118) + 4, -150); fort.rotation.y = -0.22; fort.scale.setScalar(0.9); group.add(fort);
  group.add(at(new THREE.Mesh(rock(6, 4, 0.5), mat({ color: "#6f6a52", color2: "#4e5c2a", rough: 1, pattern: "strata", scale: 0.2, bump: 0.5, top: "#5a6b2c", topAmount: 0.6 })), V(36, height(27, -118) - 11, -152), V(46, 16, 34)));
  const flags: THREE.Mesh[] = [];
  for (const [x, y, z] of [[-17, 29.4, 6], [17, 29.4, 6], [-6, 45, -12], [8, 43, -16]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.7, 8, 1).translate(2, 0, 0), mat({ color: "#a32620", rough: 0.8, side: THREE.DoubleSide, rim: 0.4 })); f.position.set(x, y, z); fort.add(f); flags.push(f); }
  group.add(ambient({ count: 150, color: "#ffe6a8", size: 0.07, fall: [0.5, 0.12, 0.2], sway: 1.2, twinkle: 0.8, box: [50, 14, 50] }, q.density));

  // Catapulta.
  const oak = mat({ color: "#7a5330", color2: "#5d3d22", rough: 0.78, pattern: "wood", scale: 1.7, bump: 0.05, rim: 0.7 }), iron = mat({ color: "#3a3b40", rough: 0.45, metal: 0.9, rim: 0.8 }), rope = mat({ color: "#a58a5c", rough: 0.95, pattern: "wood", scale: 6 });
  const k = new Kit();
  k.pair(oak, () => new THREE.BoxGeometry(0.28, 0.32, 4), { p: [0.95, 0.7, 0] });
  for (const z of [-1.75, -0.4, 1.7]) k.box(oak, 2.1, 0.24, 0.26, { p: [0, 0.7, z] });
  k.pair(oak, () => new THREE.BoxGeometry(0.24, 1.75, 0.28), { p: [0.95, 1.6, -0.55] }).pair(oak, () => new THREE.BoxGeometry(0.18, 1.9, 0.2), { p: [0.95, 1.45, 0.25], r: [-0.62, 0, 0] }).pair(oak, () => new THREE.BoxGeometry(0.18, 1.6, 0.2), { p: [0.95, 1.4, -1.15], r: [0.62, 0, 0] });
  k.box(oak, 2.3, 0.3, 0.32, { p: [0, 2.45, -0.62] }).add(rope, new THREE.CylinderGeometry(0.2, 0.2, 1.7, 14).rotateZ(Math.PI / 2), { p: [0, 1.0, -0.4] });
  k.pair(iron, () => new THREE.CylinderGeometry(0.26, 0.26, 0.14, 16).rotateZ(Math.PI / 2), { p: [1.12, 1.0, -0.4] });
  for (const z of [-1.4, 1.35]) { k.pair(oak, () => new THREE.CylinderGeometry(0.6, 0.6, 0.16, 26).rotateZ(Math.PI / 2), { p: [1.28, 0.6, z] }).pair(iron, () => new THREE.TorusGeometry(0.6, 0.055, 8, 30).rotateY(Math.PI / 2), { p: [1.28, 0.6, z] }).pair(iron, () => new THREE.CylinderGeometry(0.14, 0.14, 0.26, 12).rotateZ(Math.PI / 2), { p: [1.3, 0.6, z] }); for (let i = 0; i < 4; i++) k.pair(iron, () => new THREE.BoxGeometry(0.18, 1.1, 0.06), { p: [1.29, 0.6, z], r: [(i / 4) * Math.PI, 0, 0] }); }
  const turret = k.build();
  const rust = mat({ color: "#8a5f38", rough: 0.6, metal: 0.55, scale: 2, bump: 0.03, rim: 0.7 });
  const arm = new THREE.Group(); arm.position.set(0, 1.0, -0.4);
  arm.add(new Kit().box(oak, 0.24, 2.5, 0.26, { p: [0, 1.1, 0] }).lathe(rust, [[0.05, -0.16], [0.34, -0.06], [0.44, 0.18], [0.4, 0.18], [0.3, 0], [0, -0.06]], { p: [0, 2.35, 0], r: [0.7, 0, 0] }).tor(rope, 0.17, 0.05, { p: [0, 0.6, 0], r: [Math.PI / 2, 0, 0] }).build());
  const rest = 0.85; arm.rotation.x = rest; turret.add(arm);
  let kick = 0;
  turret.position.y = height(0, 0);

  // Escudo encantado.
  const steel = mat({ color: "#8d949c", rough: 0.3, metal: 0.95, scale: 1.5, bump: 0.03, rim: 1.2 }), enamel = mat({ color: "#7c1420", color2: "#5b0e18", rough: 0.35, metal: 0.3, coat: 0.8, rim: 1 }), gold = mat({ color: "#d9a441", rough: 0.28, metal: 1, rim: 1 });
  const heater: [number, number][] = [[-1.15, 1.2], [0, 1.42], [1.15, 1.2], [1.12, 0.1], [0.75, -0.85], [0, -1.6], [-0.75, -0.85], [-1.12, 0.1]];
  const e = new Kit().ext(steel, heater, 0.22, {}, 0.1).ext(enamel, heater.map(([x, y]) => [x * 0.84, y * 0.84]), 0.16, { p: [0, 0, 0.14] }, 0.04);
  e.box(gold, 0.2, 2.3, 0.1, { p: [0, -0.05, 0.3] }).box(gold, 1.75, 0.2, 0.1, { p: [0, 0.35, 0.3] }).sph(lit("#ff7a2a", 3.4), 0.26, { p: [0, 0.35, 0.36] }).tor(gold, 0.33, 0.07, { p: [0, 0.35, 0.36] });
  e.pair(steel, () => new THREE.ConeGeometry(0.16, 0.9, 8), { p: [1.3, 0.95, 0], r: [0, 0, -1.15] }).cyl(steel, 0, 0.16, 0.8, { p: [0, 1.85, 0] }, 8).pair(steel, () => plate([[0, 0], [2.1, 0.3], [0.2, 0.34]], 0.05), { p: [0.7, 0.1, -0.35], r: [0, 0, 0.75] });
  const foe = e.build(); foe.add(at(glow("#ff7a2a", 4.2, 0.6), V(0, 0.35, 0.5)));
  return {
    accent: "#ffb02e",
    sky: { zenith: "#2f5f9e", horizon: "#e2cba2", ground: "#5b5a3c", curve: 0.5, sun: { dir: [-0.62, 0.32, -0.9], color: "#ffdca0", size: 0.024, power: 12, halo: 0.8 }, clouds: { cover: 0.55, scale: 0.75, lit: "#fff0d8", dark: "#8a93ab", seed: 9, soft: 0.28 } },
    key: { color: "#ffd9a2", power: 3.5, dir: [-0.8, 0.62, -0.25] }, hemi: { sky: "#9dbce6", ground: "#5c5a2e", power: 1.15 }, env: 0.7, rim: "#ffd596",
    fog: { color: "#a5a69c", density: 0.0032, sun: "#d09a50" },
    look: { exposure: 0.72, contrast: 1.0, saturation: 1.12, shadow: "#eaf0ff", light: "#fff6e4", bloom: 0.3 }, rays: 0.55,
    group, vehicle: { body: new THREE.Group(), turret, muzzle: V(0, 2.65, 1.35), onFire: () => { kick = 1; } }, enemy: { group: foe, y: 2.7 },
    shot: { group: new Kit().add(mat({ color: "#2a1a12", emissive: "#ff5a12", glow: 2.6, rough: 1 }), rock(5, 2, 0.4), { s: 0.36 }).build(false), arc: 5, color: "#ff8a2a", smoky: true, size: 0.75 },
    burst: { colors: ["#ff9b2a", "#ffd76a", "#fff4d0"], shard: "#8d949c", gravity: -3 }, laneY: height(0, 0) + 0.75,
    update({ t, dt }) {
      kick = Math.max(0, kick - dt * 1.1); const s = kick > 0.75 ? (1 - kick) / 0.25 : kick / 0.75; arm.rotation.x = rest - s * 1.45;
      flags.forEach((f, i) => { const p = f.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getX(j) * 1.6 - t * 5 + i) * 0.22 * p.getX(j) * 0.5); p.needsUpdate = true; });
      foe.rotation.set(Math.sin(t * 1.2) * 0.1, Math.sin(t * 0.9) * 0.45, Math.sin(t * 1.5) * 0.08);
    },
  };
};

// ───────────────────────────── 4 · Órbita ─────────────────────────────
export const orbit: Builder = (q) => {
  const group = new THREE.Group();
  const sunDir = V(-0.85, 0.42, -0.35).normalize();
  const planet = new THREE.Mesh(new THREE.SphereGeometry(100, 96, 64), new THREE.ShaderMaterial({
    toneMapped: false, uniforms: { uTime: shared.uTime, tNoise: shared.tNoise, uSun: { value: sunDir } },
    vertexShader: "varying vec3 vN, vP, vWp; void main() { vP = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vWp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }",
    fragmentShader: `uniform float uTime; uniform sampler2D tNoise; uniform vec3 uSun; varying vec3 vN, vP, vWp;
      vec4 tx(vec3 p, float s) { vec3 b = pow(abs(p), vec3(4.0)); b /= b.x + b.y + b.z; return texture2D(tNoise, p.zy * s) * b.x + texture2D(tNoise, p.xz * s) * b.y + texture2D(tNoise, p.xy * s) * b.z; }
      void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vWp);
        vec4 a = tx(vP, 0.8), b = tx(vP, 3.1); float land = smoothstep(0.5, 0.56, a.r * 0.75 + b.r * 0.25);
        float l = dot(n, uSun); float day = smoothstep(-0.12, 0.35, l);
        vec3 ground = mix(vec3(0.34, 0.12, 0.06), vec3(0.62, 0.34, 0.16), b.r); vec3 sea = mix(vec3(0.03, 0.05, 0.11), vec3(0.08, 0.1, 0.17), a.a);
        vec3 c = mix(sea, ground, land) * day * 1.5;
        c += vec3(1.0, 0.7, 0.4) * pow(max(dot(reflect(-uSun, n), v), 0.0), 30.0) * (1.0 - land) * 0.7;
        vec4 cl = tx(normalize(vP + vec3(uTime * 0.0012, 0.0, 0.0)), 1.7); float k = smoothstep(0.52, 0.76, cl.r * 0.7 + tx(vP, 6.0).r * 0.3);
        c = mix(c, vec3(1.0, 0.86, 0.78) * day * 1.15, k * 0.85);
        float city = smoothstep(0.66, 0.8, b.b) * land * (1.0 - smoothstep(-0.2, 0.05, l)) * (1.0 - k); c += vec3(1.0, 0.55, 0.2) * city * 0.9;
        float f = pow(1.0 - max(dot(n, v), 0.0), 3.0); c += vec3(1.0, 0.36, 0.2) * f * (0.08 + day) * 1.5;
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  planet.position.set(48, -92, -178); planet.rotation.z = 0.4; group.add(planet);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(107, 64, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, uniforms: { uSun: { value: sunDir } },
    vertexShader: "varying vec3 vN, vWp; void main() { vN = normalize(mat3(modelMatrix) * normal); vWp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }",
    fragmentShader: "uniform vec3 uSun; varying vec3 vN, vWp; void main() { vec3 v = normalize(cameraPosition - vWp); float f = pow(clamp(dot(-normalize(vN), v) * 1.0, 0.0, 1.0), 2.6); gl_FragColor = vec4(vec3(1.0, 0.35, 0.2) * f * smoothstep(-0.35, 0.5, dot(normalize(vN), uSun)) * 2.2, 1.0); }",
  }));
  halo.position.copy(planet.position); group.add(halo);
  // Anillo del planeta.
  const band = new THREE.Mesh(new THREE.RingGeometry(128, 190, 160, 1), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, uniforms: { tNoise: shared.tNoise },
    vertexShader: "varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform sampler2D tNoise; varying vec3 vP; void main() { float r = length(vP.xy); float a = texture2D(tNoise, vec2(r * 0.011, 0.2)).r * texture2D(tNoise, vec2(r * 0.05, 0.7)).r * 2.2; a *= smoothstep(128.0, 134.0, r) * smoothstep(190.0, 172.0, r); gl_FragColor = vec4(vec3(0.85, 0.55, 0.42) * 0.75, a * 0.75); }",
  }));
  band.position.copy(planet.position); band.rotation.set(-1.28, 0.22, 0); group.add(band);
  // Asteroides.
  const rockM = mat({ color: "#6b5a50", color2: "#4a3e3a", rough: 0.95, pattern: "cracks", scale: 1.2, bump: 0.12, rim: 0.8 });
  const belt: Place[] = [], far: Place[] = [], r = rng(17);
  for (const c of around(150, 19, 38, 150, 1.35)) { const s = (0.5 + c.r() ** 4 * 6) * (Math.abs(c.x) < 26 ? 0.45 : 1); (s > 2 ? belt : far).push({ p: [c.x, -7 + (c.r() - 0.5) * 34 + (Math.abs(c.x) < 22 ? -9 : 0), c.z], r: [c.r() * 6, c.r() * 6, 0], s: [s, s * 0.8, s * 1.1] }); }
  const rocks = [scatter(rock(2, 4, 0.6), rockM, belt), scatter(rock(9, 2, 0.7), rockM, far, false)]; group.add(...rocks);
  group.add(ambient({ count: 260, color: "#ffd9c4", size: 0.03, fall: [0, 0, 1.6], sway: 0.1, box: [50, 26, 60], y: -9 }, q.density));

  // Plataforma artillera.
  const hullM = mat({ color: "#a9adb3", color2: "#8f949c", rough: 0.38, metal: 0.65, pattern: "panel", scale: 1.3, bump: 0.02, rim: 1.1 }), dark = mat({ color: "#1b1d23", rough: 0.45, metal: 0.8, pattern: "panel", scale: 2.2, rim: 0.9 }), foil = mat({ color: "#c98b32", rough: 0.32, metal: 1, pattern: "cracks", scale: 3, bump: 0.03 });
  const red = lit("#ff4a38", 2.2), b = new Kit();
  b.lathe(hullM, [[0, 0.42], [1.7, 0.42], [2.05, 0.25], [2.1, -0.05], [1.6, -0.45], [0.7, -0.7], [0, -0.75]], {}, 12).cyl(foil, 0.7, 0.95, 1.4, { p: [0, -1.3, 0] }, 10).tor(dark, 1.62, 0.09, { p: [0, 0.44, 0], r: [Math.PI / 2, 0, 0] });
  b.pair(dark, () => new THREE.BoxGeometry(1.8, 0.14, 0.3), { p: [2.8, -0.05, 0.5] });
  const cell = mat({ color: "#12204a", color2: "#0c1636", rough: 0.18, metal: 0.6, pattern: "panel", scale: 2.6, bump: 0.01, rim: 1.4, coat: 1 });
  b.pair(cell, () => new THREE.BoxGeometry(3.4, 0.06, 1.7), { p: [5.2, -0.05, 0.5], r: [0.35, 0, 0] });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.sph(red, 0.06, { p: [Math.cos(a) * 1.95, 0.36, Math.sin(a) * 1.95] }, 8); }
  const body = b.build(), tk = new Kit();
  tk.box(hullM, 1.7, 0.75, 1.9, { p: [0, 0.95, 0.35] }, 0.16).box(dark, 1.2, 0.35, 0.9, { p: [0, 1.42, 0.55] }, 0.1).pair(hullM, () => plate([[-0.9, -0.3], [0.7, -0.3], [1.1, 0.1], [0.5, 0.5], [-0.8, 0.5]], 0.22, 0.05), { p: [1.05, 1.05, 0.2], r: [0, Math.PI / 2, 0] });
  tk.pair(red, () => new THREE.BoxGeometry(0.35, 0.08, 0.04), { p: [0.4, 1.1, 1.32] }).lathe(hullM, [[0, 0], [0.32, 0.06], [0.5, 0.22]], { p: [0.55, 1.6, 0.9], r: [0.5, 0, -0.3] }, 18);
  const turret = tk.build(), bk = new Kit();
  bk.pair(dark, () => plate([[-0.12, -0.14], [0.12, -0.14], [0.12, 0.14], [-0.12, 0.14]], 2.9, 0.03), { p: [0.3, 1.05, -1.9] }).box(hullM, 0.95, 0.5, 0.5, { p: [0, 1.05, -0.75] }, 0.08).pair(red, () => new THREE.BoxGeometry(0.04, 0.1, 2.5), { p: [0.16, 1.05, -1.95] });
  for (let i = 0; i < 4; i++) bk.box(hullM, 0.98, 0.42, 0.14, { p: [0, 1.05, -1.3 - i * 0.55] }, 0.04);
  const rail = bk.build(); turret.add(rail);

  const e = new Kit(), shell = mat({ color: "#2b2430", color2: "#451a20", rough: 0.35, metal: 0.85, pattern: "panel", scale: 2, bump: 0.03, rim: 1.5 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 3), lit("#ff3b30", 3));
  for (let i = 0; i < 20; i++) { const y = 1 - (i / 19) * 2, a = i * 2.399, s = Math.sqrt(1 - y * y), d = V(Math.cos(a) * s, y, Math.sin(a) * s), o = new THREE.Object3D(); o.lookAt(d); e.add(shell, new THREE.CylinderGeometry(0.44, 0.34, 0.24, 6).rotateX(Math.PI / 2), { p: [d.x * 1.12, d.y * 1.12, d.z * 1.12], r: [o.rotation.x, o.rotation.y, o.rotation.z] }); if (i % 3 === 0) e.add(shell, new THREE.ConeGeometry(0.1, 0.8, 6).rotateX(Math.PI / 2), { p: [d.x * 1.6, d.y * 1.6, d.z * 1.6], r: [o.rotation.x, o.rotation.y, o.rotation.z] }); }
  const foe = new THREE.Group(), spin = e.build(); foe.add(spin, core, glow("#ff3b30", 5.5, 0.7));
  void r;
  return {
    accent: "#ff6a4d",
    sky: { zenith: "#05040b", horizon: "#07060f", ground: "#05040b", sun: { dir: [-0.85, 0.42, -0.55], color: "#fff0dc", size: 0.02, power: 30, halo: 0.5 }, stars: 1, nebula: { a: "#5a1430", b: "#1c3a7a", power: 0.75 } },
    key: { color: "#fff0dd", power: 3.6, dir: [-0.85, 0.7, 0.1] }, hemi: { sky: "#4a4a78", ground: "#8a3a24", power: 0.9 }, env: 1.5, rim: "#ff9a78",
    fog: { color: "#07060f", density: 0.0007, sun: "#000000" },
    look: { exposure: 0.86, contrast: 1.05, saturation: 1.12, shadow: "#eef0ff", light: "#fff8f0", bloom: 0.42 }, rays: 0.25,
    group, vehicle: { body, turret, muzzle: V(0, 1.05, -3.4), recoil: rail }, enemy: { group: foe, y: 2.2 },
    shot: { group: new Kit().sph(lit("#ffd0c4", 3.4), 0.16, { s: [1, 1, 9] }).build(false), arc: 0, color: "#ff5a44", smoky: false, size: 0.4 },
    burst: { colors: ["#ff4a38", "#ffb45a", "#ffffff"], shard: "#4a3a44", gravity: 0 }, laneY: 0.35,
    update({ t }) {
      planet.rotation.y = t * 0.006; band.rotation.z = t * 0.004; rocks.forEach((m, i) => { m.position.y = Math.sin(t * 0.1 + i) * 0.8; m.rotation.y = Math.sin(t * 0.03 + i) * 0.03; });
      body.rotation.z = turret.rotation.z = Math.sin(t * 0.5) * 0.015; spin.rotation.set(t * 0.5, t * 0.7, 0); core.scale.setScalar(1 + Math.sin(t * 5) * 0.06);
    },
  };
};

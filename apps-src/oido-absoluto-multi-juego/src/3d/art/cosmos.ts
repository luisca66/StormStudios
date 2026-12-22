// cosmos.ts — El Cosmos: planetas con atmósfera y anillos, cinturón de asteroides y polvo.

import * as THREE from "three";
import { ATMO, noiseTextures } from "./atmosphere";
import { motes } from "./fields";
import { makeRng, rockModel } from "./flora";
import { surface } from "./surfaces";

export type PlanetKind = "gas" | "ocean" | "lava" | "ice";
export interface PlanetSpec { kind: PlanetKind; position: THREE.Vector3; radius: number; ring?: string; tilt?: number }

const AIR: Record<PlanetKind, string> = { gas: "#ffc58f", ocean: "#7fc4ff", lava: "#ff7a45", ice: "#b9f3ff" };
const LAND: Record<PlanetKind, string> = {
  gas: `
    float lat = p.y * 5.0; vec2 q = vec2(atan(p.z, p.x) * 0.32 + uTime * 0.002, p.y * 0.9);
    float swirl = tri(p * 1.3).r - 0.5 + (tri(p * 3.1).r - 0.5) * 0.5;
    float band = 0.5 + 0.5 * sin(lat * 3.1 + swirl * 4.2); float fine = 0.5 + 0.5 * sin(lat * 11.0 + swirl * 9.0);
    col = mix(vec3(0.85, 0.42, 0.24), vec3(1.0, 0.86, 0.66), band); col = mix(col, vec3(0.55, 0.22, 0.3), smoothstep(0.55, 1.0, fine) * 0.4);
    float storm = length((p - normalize(vec3(-0.5, -0.28, -0.8))) * vec3(1.0, 1.9, 1.0)); col = mix(col, vec3(0.95, 0.34, 0.2), smoothstep(0.24, 0.12, storm + swirl * 0.08));`,
  ocean: `
    float land = tri(p * 0.9).r * 0.7 + tri(p * 2.7).r * 0.3; float m = smoothstep(0.52, 0.55, land);
    col = mix(vec3(0.02, 0.12, 0.34), vec3(0.05, 0.36, 0.5), smoothstep(0.4, 0.53, land));
    col = mix(col, mix(vec3(0.16, 0.34, 0.12), vec3(0.5, 0.42, 0.24), tri(p * 5.0).g), m); gloss = 1.0 - m;
    col = mix(col, vec3(0.95), smoothstep(0.72, 0.86, abs(p.y) + (land - 0.5) * 0.4));
    float cl = tri(p * 1.6 + vec3(uTime * 0.004, 0.0, 0.0)).r * 0.6 + tri(p * 4.3).r * 0.4; col = mix(col, vec3(1.0), smoothstep(0.52, 0.72, cl) * 0.85); gloss *= 1.0 - smoothstep(0.52, 0.72, cl);`,
  lava: `
    float cr = tri(p * 1.4).a; float r = tri(p * 3.0).r;
    col = mix(vec3(0.07, 0.045, 0.06), vec3(0.24, 0.14, 0.13), r); float hot = smoothstep(0.55, 0.85, cr * 0.7 + r * 0.35); glow = vec3(3.2, 0.75, 0.12) * hot * hot;`,
  ice: `
    float r = tri(p * 1.1).r; float cr = tri(p * 2.2).a;
    col = mix(vec3(0.42, 0.66, 0.86), vec3(0.95, 0.99, 1.0), r); col = mix(col, vec3(0.2, 0.42, 0.66), smoothstep(0.5, 0.8, cr) * 0.6); gloss = 0.4;`,
};

const VERT = "varying vec3 vN; varying vec3 vP; varying vec3 vRel; void main() { vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }";

export interface Cosmos { group: THREE.Group; update(time: number): void }

export function buildPlanets(specs: PlanetSpec[]): Cosmos {
  const group = new THREE.Group(), clock = { value: 0 }, bodies: THREE.Mesh[] = [];
  const shared = { uAtmoSun: ATMO.uAtmoSun, uAtmoSunColor: ATMO.uAtmoSunColor, uNoise: { value: noiseTextures().noise }, uTime: clock };
  for (const spec of specs) {
    const root = new THREE.Group();
    root.position.copy(spec.position);
    root.rotation.set(spec.tilt ?? 0.3, 0, (spec.tilt ?? 0.3) * 0.7);
    const air = new THREE.Color(AIR[spec.kind]);
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), new THREE.ShaderMaterial({
      uniforms: { ...shared, uAir: { value: air } }, vertexShader: VERT,
      fragmentShader: /* glsl */`
        uniform vec3 uAtmoSun; uniform vec3 uAtmoSunColor; uniform vec3 uAir; uniform sampler2D uNoise; uniform float uTime;
        varying vec3 vN; varying vec3 vP; varying vec3 vRel;
        vec4 tri(vec3 q) { vec3 w = pow(abs(normalize(vP)), vec3(4.0)); w /= w.x + w.y + w.z; q *= 0.31; return texture2D(uNoise, q.zy) * w.x + texture2D(uNoise, q.xz + 0.37) * w.y + texture2D(uNoise, q.xy + 0.71) * w.z; }
        void main() {
          vec3 p = normalize(vP), n = normalize(vN), v = -normalize(vRel), col; vec3 glow = vec3(0.0); float gloss = 0.0;
          ${LAND[spec.kind]}
          float nl = dot(n, uAtmoSun), day = smoothstep(-0.12, 0.35, nl) * (0.35 + 0.65 * max(nl, 0.0)), edge = 1.0 - max(dot(n, v), 0.0);
          vec3 sun = uAtmoSunColor * 0.95;
          vec3 c = col * (sun * day + vec3(0.018, 0.016, 0.045)) + glow * (0.35 + 0.65 * (1.0 - day));
          c += sun * gloss * pow(max(dot(reflect(-v, n), uAtmoSun), 0.0), 40.0) * 0.8;
          c = mix(c, uAir * sun * (0.15 + 0.85 * smoothstep(-0.25, 0.5, nl)), pow(edge, 3.0) * 0.8 * smoothstep(-0.35, 0.25, nl));
          c += vec3(1.0, 0.45, 0.2) * uAir * pow(max(1.0 - abs(nl) * 4.0, 0.0), 2.0) * 0.16;
          gl_FragColor = vec4(c, 1.0);
        }`,
    }));
    body.scale.setScalar(spec.radius);
    bodies.push(body);
    // Halo de atmósfera: concha por detrás, más densa hacia el limbo.
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...shared, uAir: { value: air } }, vertexShader: VERT,
      fragmentShader: "uniform vec3 uAtmoSun; uniform vec3 uAir; varying vec3 vN; varying vec3 vP; varying vec3 vRel; void main() { float e = max(dot(normalize(vN), normalize(vRel)), 0.0); gl_FragColor = vec4(uAir * pow(e * 2.1, 3.0) * smoothstep(-0.35, 0.6, dot(normalize(vN), uAtmoSun)) * 0.9, 1.0); }",
    }));
    halo.scale.setScalar(spec.radius * 1.09);
    root.add(body, halo);
    if (spec.ring) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.32, 2.3, 160, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
        side: THREE.DoubleSide, transparent: true, depthWrite: false,
        uniforms: { ...shared, uTint: { value: new THREE.Color(spec.ring) }, uCenter: { value: spec.position }, uR: { value: spec.radius } },
        vertexShader: "varying vec3 vP; varying vec3 vW; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: /* glsl */`
          uniform vec3 uAtmoSun; uniform vec3 uAtmoSunColor; uniform vec3 uTint; uniform vec3 uCenter; uniform float uR; uniform sampler2D uNoise; varying vec3 vP; varying vec3 vW;
          void main() {
            float r = length(vP.xz), t = (r - 1.32) / 0.98;
            float a = (0.35 + 0.65 * texture2D(uNoise, vec2(r * 0.9, 0.31)).r) * (0.4 + 0.6 * smoothstep(0.35, 0.6, texture2D(uNoise, vec2(r * 3.7, 0.77)).g));
            a *= smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.86, t) * (1.0 - 0.85 * smoothstep(0.02, 0.0, abs(t - 0.62) - 0.015));
            // Sombra del planeta sobre el anillo.
            vec3 d = vW - uCenter; float along = dot(d, uAtmoSun); float off = length(d - uAtmoSun * along) / uR;
            float lit = along < 0.0 ? smoothstep(0.96, 1.04, off) : 1.0;
            gl_FragColor = vec4(uTint * uAtmoSunColor * (0.06 + 0.75 * lit) * (0.7 + 0.6 * texture2D(uNoise, vec2(r * 1.7, 0.1)).r), a * 0.85);
          }`,
      }));
      ring.scale.setScalar(spec.radius);
      root.add(ring);
    }
    group.add(root);
  }
  return { group, update: (time) => { clock.value = time; bodies.forEach((b, i) => { b.rotation.y = time * (0.012 + 0.006 * i); }); } };
}

export interface Tumbler { position: THREE.Vector3; radius: number }

const rockMaterial = (tint: string) => surface(new THREE.MeshStandardMaterial({ color: tint, roughness: 0.94, vertexColors: false }), "rock", { scale: 0.42, top: "#8f86c8", topAmount: 0.12, rim: 0.9 });

/** Asteroides que dan tumbos; cada radio es el del obstáculo. */
export function buildAsteroids(rocks: Tumbler[]): Cosmos {
  const group = new THREE.Group(), rng = makeRng(12), sets: { mesh: THREE.InstancedMesh; items: { rock: Tumbler; axis: THREE.Vector3; speed: number; phase: number }[]; fit: number }[] = [];
  for (let v = 0; v < 4; v++) {
    const mine = rocks.filter((_, i) => i % 4 === v);
    if (!mine.length) continue;
    const geometry = rockModel(40 + v * 7);
    geometry.center();
    geometry.computeBoundingSphere();
    const mesh = new THREE.InstancedMesh(geometry, rockMaterial(["#8d7fa8", "#77789c", "#9a8590", "#6f7ea2"][v]), mine.length);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    sets.push({ mesh, fit: 1.12 / geometry.boundingSphere!.radius, items: mine.map((rock) => ({ rock, axis: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(), speed: 0.05 + rng() * 0.22, phase: rng() * 6.283 })) });
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  return {
    group,
    update(time) {
      for (const { mesh, items, fit } of sets) {
        items.forEach((it, i) => mesh.setMatrixAt(i, m.compose(it.rock.position, q.setFromAxisAngle(it.axis, it.phase + time * it.speed), s.setScalar(it.rock.radius * fit))));
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

/** Cinturón lejano, fuera del área de juego, y polvo que da sensación de velocidad. */
export function buildSpaceDressing(density: number): THREE.Group {
  const group = new THREE.Group(), rng = makeRng(5), geometry = rockModel(77);
  geometry.center();
  const count = Math.round(900 * Math.min(1.2, density)), belt = new THREE.InstancedMesh(geometry, rockMaterial("#7d7699"), count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22, 0, -0.16));
  for (let i = 0; i < count; i++) {
    const a = rng() * 6.283, r = 560 + (rng() + rng()) * 150;
    p.set(Math.cos(a) * r, (rng() - 0.5) * 60 * rng(), Math.sin(a) * r).applyQuaternion(tilt);
    belt.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(rng() * 6.3, rng() * 6.3, 0)), s.setScalar(1.2 + Math.pow(rng(), 5) * 15)));
  }
  belt.frustumCulled = false;
  group.add(belt);
  group.add(motes({ count: Math.round(900 * density), size: 90, colors: ["#cfe2ff", "#ffffff", "#ffd9b8"], scale: 0.11, opacity: 0.75 }));
  return group;
}

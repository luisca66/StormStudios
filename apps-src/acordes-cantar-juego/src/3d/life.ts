// life.ts — Vida del cielo: aves en formación, grullas y la Gran Ballena Celeste.

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { AIR, AIR_GLSL, onNearLayer } from "./art/air";
import { makeRng } from "./art/noise";

/** Ave de 26 triángulos: cuerpo en huso, cola y alas en dos tramos que aletean en el vértice. */
function birdGeometry(): THREE.BufferGeometry {
  const pos: number[] = [], wing: number[] = [];
  const tri = (...v: [number, number, number][]) => { for (const p of v) { pos.push(...p); wing.push(Math.abs(p[0]) > 0.09 ? p[0] : 0); } };
  const body: [number, number, number][][] = [];
  const rings: [number, number][] = [[-0.62, 0.012], [-0.3, 0.05], [0, 0.085], [0.32, 0.055], [0.62, 0.018], [0.74, 0.006]];
  for (const [z, r] of rings) body.push([[r, 0, z], [0, r * 0.9, z], [-r, 0, z], [0, -r, z]]);
  for (let i = 0; i < body.length - 1; i++) for (let k = 0; k < 4; k++) { const a = body[i][k], b = body[i][(k + 1) % 4], c = body[i + 1][k], d = body[i + 1][(k + 1) % 4]; tri(a, c, b); tri(b, c, d); }
  tri([0, 0.01, -0.5], [0.13, 0.01, -0.86], [-0.13, 0.01, -0.86]);
  for (const s of [-1, 1]) {
    tri([0.04 * s, 0.03, 0.2], [0.62 * s, 0.03, 0.26], [0.04 * s, 0.02, -0.18]); tri([0.62 * s, 0.03, 0.26], [0.6 * s, 0.02, -0.1], [0.04 * s, 0.02, -0.18]);
    tri([0.62 * s, 0.03, 0.26], [1.32 * s, 0.02, -0.12], [0.6 * s, 0.02, -0.1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aWing", new THREE.Float32BufferAttribute(wing, 1));
  g.computeVertexNormals();
  return g;
}

interface Flock { count: number; y: number; r: number; speed: number; size: number; cx: number; cz: number; dir: number; tint: string }

export class Birds {
  readonly group = new THREE.Group();
  private readonly flocks: { mesh: THREE.InstancedMesh; f: Flock; slots: { back: number; side: number; up: number }[] }[] = [];
  private readonly o = new THREE.Object3D();
  constructor(density: number) {
    const rng = makeRng(61), geometry = birdGeometry();
    const list: Flock[] = [
      { count: 17, y: 19, r: 62, speed: 5.5, size: 1.05, cx: 8, cz: -30, dir: 1, tint: "#e9e4da" },
      { count: 13, y: 62, r: 118, speed: 6.5, size: 1.3, cx: 0, cz: -20, dir: -1, tint: "#3a3440" },
      { count: 21, y: 208, r: 96, speed: 7, size: 1.25, cx: -10, cz: -12, dir: 1, tint: "#efe8dd" },
      { count: 9, y: 262, r: 74, speed: 6, size: 1.5, cx: 14, cz: 0, dir: -1, tint: "#4b3d3a" },
      { count: 7, y: 356, r: 88, speed: 5, size: 2.1, cx: 0, cz: 0, dir: 1, tint: "#efe8dd" },
    ];
    for (const f of list) {
      const n = Math.max(5, Math.round(f.count * Math.min(1, density + 0.2))), g = geometry.clone();
      g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, () => rng() * 6.28), 1));
      const mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
        side: THREE.DoubleSide, uniforms: { ...AIR, uTint: { value: new THREE.Color(f.tint) }, uRate: { value: 9 / f.size } },
        vertexShader: `attribute float aWing; attribute float aPhase; uniform float uRate; varying vec3 vW; varying vec3 vN; varying float vT; ${"uniform vec4 uAirMisc;"}
          void main() { float t = uAirMisc.x; float glide = smoothstep(-0.2, 0.5, sin(t * 0.35 + aPhase * 0.4)); float beat = sin(t * uRate + aPhase) * mix(0.18, 0.75, glide) + 0.12;
          vec3 p = position; float w = abs(aWing); p.y += w * beat + max(w - 0.6, 0.0) * (beat * 0.6 - 0.25 * cos(t * uRate + aPhase)); p.x *= 1.0 - 0.18 * abs(beat); p.y -= beat * 0.08;
          vec4 q = modelMatrix * instanceMatrix * vec4(p, 1.0); vW = q.xyz; vN = normalize(mat3(instanceMatrix) * normal); vT = w; gl_Position = projectionMatrix * viewMatrix * q; }`,
        fragmentShader: `varying vec3 vW; varying vec3 vN; varying float vT; uniform vec3 uTint; ${AIR_GLSL} void main() { vec3 rel = vW - cameraPosition, d = normalize(rel), n = normalize(vN); if (dot(n, d) > 0.0) n = -n;
          vec3 c = uTint * mix(1.0, 0.35, smoothstep(0.95, 1.2, vT)); float s = max(dot(n, uAirKey), 0.0) + max(-dot(n, uAirKey), 0.0) * 0.55 * step(0.1, vT);
          gl_FragColor = vec4(airApply(c * (uAirKeyColor * s * 0.42 + mix(uAmbGround, uAmbSky, n.y * 0.5 + 0.5)), rel), 1.0); }`,
      }), n);
      mesh.frustumCulled = false; this.group.add(mesh);
      this.flocks.push({ mesh, f, slots: Array.from({ length: n }, (_, i) => { const rank = Math.ceil(i / 2); return { back: rank * 1.9 * f.size + rng() * 0.6, side: (i % 2 ? 1 : -1) * rank * 1.5 * f.size + rng() * 0.5, up: rng() * 0.8 }; }) });
    }
    onNearLayer(this.group);
  }
  update(elapsed: number, eyeY: number): void {
    for (const { mesh, f, slots } of this.flocks) {
      mesh.visible = Math.abs(eyeY - f.y) < 170; if (!mesh.visible) continue;
      const w = (f.speed / f.r) * f.dir;
      slots.forEach((s, i) => {
        const a = elapsed * w + f.cx - (s.back / f.r) * f.dir, r = f.r + s.side;
        this.o.position.set(f.cx + Math.cos(a) * r, f.y + s.up + Math.sin(elapsed * 0.4 + i) * 0.5 + Math.sin(a * 2) * 5, f.cz + Math.sin(a) * r);
        this.o.rotation.set(0, -a + (f.dir > 0 ? 0 : Math.PI), -0.16 * f.dir, "YXZ"); this.o.scale.setScalar(f.size); this.o.updateMatrix(); mesh.setMatrixAt(i, this.o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

/** Ballena Celeste (Blender, Astra): órbita, nado y pulso según su ENTREGA.md. */
export class Whale {
  readonly group = new THREE.Group();
  readonly velocity = new THREE.Vector3();
  readonly orbit = 52;
  private readonly y = 675;
  private angle = 0.9;
  private readonly fins: Record<string, THREE.Object3D> = {};
  private readonly pulse: THREE.MeshStandardMaterial[] = [];
  constructor() {
    new GLTFLoader().load(new URL("../../art/blender/ballena-celeste/ballena-celeste.glb", import.meta.url).href, (gltf) => {
      gltf.scene.traverse((o) => {
        this.fins[o.name] = o;
        if (!(o instanceof THREE.Mesh)) return;
        for (const m of (Array.isArray(o.material) ? o.material : [o.material]) as THREE.MeshStandardMaterial[]) {
          if (/cresta|n.cleo/i.test(m.name)) { if (!this.pulse.includes(m)) this.pulse.push(m); continue; }
          if (!/piel/i.test(m.name) || m.userData.skin) continue;
          // Piel de cielo nocturno: contraluz del planeta y constelaciones que laten.
          m.userData.skin = true; m.roughness = 0.42;
          m.onBeforeCompile = (s) => {
            s.uniforms.uSkinTime = AIR.uAirMisc;
            s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSkin;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSkin = position;");
            s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSkin; uniform vec4 uSkinTime;\nvec3 skHash(vec3 p) { return fract(sin(vec3(dot(p, vec3(12.99, 78.23, 37.7)), dot(p, vec3(39.3, 11.1, 83.1)), dot(p, vec3(73.1, 52.2, 9.1)))) * 43758.5453); }")
              .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
                float skF = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0); totalEmissiveRadiance += vec3(0.1, 0.32, 0.62) * skF;
                vec3 sc = vSkin * 2.6, si = floor(sc), h = skHash(si); float star = smoothstep(0.13, 0.0, length(fract(sc) - 0.2 - h * 0.6)) * step(0.62, h.x);
                totalEmissiveRadiance += mix(vec3(0.3, 0.9, 1.0), vec3(1.0, 0.85, 0.6), h.y) * star * (0.7 + 0.6 * sin(uSkinTime.x * 1.4 + h.z * 6.3 + vSkin.z * 0.5)) * 1.3;`);
          };
        }
      });
      this.group.add(gltf.scene); onNearLayer(this.group);
    }, undefined, (error) => console.warn("Ballena Celeste:", error));
    this.group.position.set(this.orbit, this.y, 0);
  }
  /** Anillo de latón del lomo, de donde cuelga su acorde. */
  back(target: THREE.Vector3): THREE.Vector3 { return target.set(0, 4.2, 0).applyMatrix4(this.group.matrixWorld); }
  update(dt: number, elapsed: number, eyeY: number): void {
    this.angle += 0.016 * dt;
    const prev = this.group.position.clone();
    this.group.position.set(Math.cos(this.angle) * this.orbit, this.y + Math.sin(elapsed * 0.18) * 4, Math.sin(this.angle) * this.orbit);
    this.velocity.copy(this.group.position).sub(prev).divideScalar(Math.max(dt, 1e-4));
    this.group.lookAt(this.group.position.clone().add(this.velocity)); this.group.rotateZ(Math.sin(elapsed * 0.35) * 0.05); this.group.updateMatrixWorld();
    this.group.visible = eyeY > 560;
    const flap = 0.16 * Math.sin(elapsed * Math.PI * 0.2), { Aleta_Pectoral_Izq: l, Aleta_Pectoral_Der: r, Aleta_Cola: tail } = this.fins;
    if (l) l.rotation.z = flap; if (r) r.rotation.z = -flap;
    if (tail) tail.rotation.x = 0.16 * Math.sin(elapsed * Math.PI * 0.24 + Math.PI / 2);
    for (const m of this.pulse) m.emissiveIntensity = 2.2 + 0.6 * Math.sin(elapsed * Math.PI * 0.16);
  }
}

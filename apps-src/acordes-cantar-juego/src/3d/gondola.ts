// gondola.ts — La canasta en primera persona: aro de cuero, mimbre tejido, quemador doble y,
// al mirar arriba, el interior del globo encendido por la llama.
//
// Vive en su propia escena, en metros reales alrededor de los ojos, con la misma orientación
// del vuelo: así recibe el sol y el cielo correctos y tiene paralaje al mirar de lado.
// Entre los postes cuelga una guirnalda: cada acorde completado enciende una lucecita.

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { AIR, mood } from "./art/air";
import { noiseTextures } from "./art/noise";
import { PLAYER_CLOTH, clothMaterial, envelopeGeometry } from "./balloon";
import { glowTexture } from "./fx";

type Finish = "leather" | "wicker" | "brass" | "copper" | "steel" | "rope" | "canvas";
const RIM_Y = -0.56, HALF_W = 0.9, FRONT = -1.22, BACK = 0.72, FRAME_Y = 0.565;

class Bin {
  private readonly lists = new Map<Finish, THREE.BufferGeometry[]>();
  add(f: Finish, g: THREE.BufferGeometry): void {
    const flat = g.index ? g.toNonIndexed() : g;
    this.lists.set(f, [...(this.lists.get(f) ?? []), flat]);
  }
  build(materials: Record<Finish, THREE.Material>, into: THREE.Group): void {
    for (const [f, list] of this.lists) {
      const mesh = new THREE.Mesh(mergeGeometries(list)!, materials[f]);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      into.add(mesh);
    }
  }
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Contorno de la canasta: rectángulo de esquinas redondas. */
function outline(y: number, grow = 0): THREE.CatmullRomCurve3 {
  const w = HALF_W + grow, f = FRONT - grow, b = BACK + grow, r = 0.26, pts: THREE.Vector3[] = [];
  const corner = (cx: number, cz: number, a0: number) => { for (let i = 0; i <= 5; i++) { const a = a0 + (i / 5) * Math.PI / 2; pts.push(V(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r)); } };
  corner(w - r, b - r, 0); corner(-w + r, b - r, Math.PI / 2); corner(-w + r, f + r, Math.PI); corner(w - r, f + r, Math.PI * 1.5);
  // Puntos intermedios: sin ellos la curva se abomba en los lados rectos.
  const full: THREE.Vector3[] = [];
  pts.forEach((p, i) => { full.push(p); const n = pts[(i + 1) % pts.length]; if (p.distanceTo(n) > 0.3) for (let k = 1; k < 8; k++) full.push(p.clone().lerp(n, k / 8)); });
  return new THREE.CatmullRomCurve3(full, true, "centripetal");
}

const tube = (path: THREE.Curve<THREE.Vector3>, seg: number, r: number, sides = 8, closed = false) => new THREE.TubeGeometry(path, seg, r, sides, closed);
const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, sides = 8) => tube(new THREE.LineCurve3(a, b), 1, r, sides);

function patch(m: THREE.MeshStandardMaterial, key: string, color: string, normal: string): THREE.MeshStandardMaterial {
  m.onBeforeCompile = (s) => {
    s.uniforms.uNoise = { value: noiseTextures().noise }; s.uniforms.uNormals = { value: noiseTextures().normals };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vT; varying vec3 vL;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = uv; vL = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vT; varying vec3 vL; uniform sampler2D uNoise; uniform sampler2D uNormals; vec3 gBump;")
      .replace("#include <color_fragment>", `#include <color_fragment>\n gBump = vec3(0.0); ${color}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n ${normal} normal = normalize(normal + (viewMatrix * vec4(gBump, 0.0)).xyz);`);
  };
  m.customProgramCacheKey = () => `gondola-${key}`;
  return m;
}

export class Gondola {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(60, 1, 0.03, 60);
  private readonly root = new THREE.Group();
  private readonly sun = new THREE.DirectionalLight(0xffffff, 1);
  private readonly fire = new THREE.PointLight(0xff8a3a, 0, 9, 1.6);
  private readonly cloth = clothMaterial(PLAYER_CLOTH, { haze: false });
  private readonly valance: THREE.ShaderMaterial;
  private readonly coil: THREE.MeshStandardMaterial;
  private readonly flames: THREE.ShaderMaterial;
  private readonly beads: THREE.InstancedMesh;
  private readonly halos: THREE.InstancedMesh;
  private beadCount = 0;
  private lit = 0;
  private quota = 20;
  private pop = 0;
  private burn = 0.1;
  private burstT = 0;
  private shake = 0;
  private readonly tears: THREE.Mesh[] = [];
  /** 0 = fuera (portada), 1 = a bordo. */
  presence = 0;

  constructor(shadows: boolean) {
    this.scene.add(this.root, this.sun, this.sun.target);
    this.sun.castShadow = shadows;
    this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 9 });
    this.sun.shadow.bias = -0.0015; this.sun.shadow.normalBias = 0.012; this.sun.shadow.radius = 4;

    const leather = patch(new THREE.MeshStandardMaterial({ color: 0x5c3320, roughness: 0.55 }), "leather",
      `vec4 lg = texture2D(uNoise, vL.xz * 2.7 + vL.y); diffuseColor.rgb *= 0.62 + 0.62 * lg.g; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.17, 0.08), smoothstep(0.56, 0.8, lg.r) * 0.5);
       float st = abs(vT.y - 0.62); float dash = step(0.35, fract(vT.x * 230.0)); float stitch = smoothstep(0.022, 0.012, st) * dash; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.6, 0.38), stitch);`,
      "vec4 ln = texture2D(uNormals, vL.xz * 5.0 + vL.y * 3.0); gBump = vec3(ln.x - 0.5, 0.0, ln.y - 0.5) * 0.5;");
    const wicker = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide }), "wicker",
      `vec2 wq = vec2(vT.x * 150.0, vL.y * 46.0); float row = floor(wq.y); float ph = mod(row, 2.0) * 0.5;
       float ov = sin((wq.x + ph * 2.0) * 3.14159); float across = fract(wq.y) - 0.5;
       float round_ = sqrt(max(1.0 - across * across * 4.0, 0.0)); float bulge = 0.5 + 0.5 * ov;
       float strand = texture2D(uNoise, vec2(vT.x * 9.0 + row * 0.37, row * 0.13)).r;
       diffuseColor.rgb = mix(vec3(0.2, 0.095, 0.035), vec3(0.52, 0.3, 0.13), strand) * (0.22 + 0.78 * round_) * (0.4 + 0.75 * bulge);`,
      "gBump = vec3(cos((wq.x + ph * 2.0) * 3.14159) * 0.35, -across * 1.7, 0.0);");
    const brass = patch(new THREE.MeshStandardMaterial({ color: 0xd9a24e, metalness: 1, roughness: 0.26 }), "brass",
      "vec4 bg = texture2D(uNoise, vL.xy * 3.0 + vL.z); diffuseColor.rgb *= 0.78 + 0.3 * bg.r; ", "gBump = (vec3(texture2D(uNormals, vL.xy * 6.0 + vL.z).xy, 0.5) - 0.5) * 0.12;");
    const steel = new THREE.MeshStandardMaterial({ color: 0x596069, metalness: 1, roughness: 0.34 });
    this.coil = new THREE.MeshStandardMaterial({ color: 0xb8683a, metalness: 1, roughness: 0.3, emissive: 0xff5a14, emissiveIntensity: 0 });
    const rope = patch(new THREE.MeshStandardMaterial({ color: 0xb79a6a, roughness: 0.95 }), "rope", "diffuseColor.rgb *= 0.55 + 0.5 * abs(sin(vT.x * 260.0 + vT.y * 12.0));", "");
    const canvas = patch(new THREE.MeshStandardMaterial({ color: 0xa88f68, roughness: 0.95 }), "canvas", "diffuseColor.rgb *= 0.6 + 0.6 * texture2D(uNoise, vT * 4.0).g;", "gBump = (vec3(texture2D(uNormals, vT * 3.0).xy, 0.5) - 0.5) * 0.7;");

    const bin = new Bin();
    bin.add("leather", tube(outline(RIM_Y), 220, 0.05, 14, true));
    bin.add("brass", tube(outline(RIM_Y - 0.062, 0.012), 200, 0.008, 6, true));
    // Pared de mimbre.
    {
      const curve = outline(0, -0.005), N = 200, pos: number[] = [], uv: number[] = [], nor: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) {
        const p = curve.getPointAt(i / N % 1), t = curve.getTangentAt(i / N % 1);
        for (let j = 0; j <= 1; j++) { pos.push(p.x, RIM_Y - 0.02 - j * 0.85, p.z); uv.push(i / N, j); nor.push(-t.z, 0, t.x); }
        if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      bin.add("wicker", g);
      bin.add("wicker", new THREE.PlaneGeometry(HALF_W * 2, BACK - FRONT).rotateX(-Math.PI / 2).translate(0, RIM_Y - 0.86, (BACK + FRONT) / 2));
    }
    // Postes delgados con funda de cuero y abrazaderas.
    const feet = [V(-0.8, RIM_Y, FRONT + 0.1), V(0.8, RIM_Y, FRONT + 0.1), V(-0.8, RIM_Y, BACK - 0.1), V(0.8, RIM_Y, BACK - 0.1)];
    const tops = [V(-0.72, FRAME_Y, FRONT + 0.16), V(0.72, FRAME_Y, FRONT + 0.16), V(-0.72, FRAME_Y, BACK - 0.16), V(0.72, FRAME_Y, BACK - 0.16)];
    feet.forEach((f, i) => {
      const t = tops[i];
      bin.add("leather", rod(f, t, 0.0185, 12));
      for (const k of [0.05, 0.36, 0.95]) bin.add("brass", rod(f.clone().lerp(t, k - 0.012), f.clone().lerp(t, k + 0.012), 0.0225, 14));
      // Cable de acero que sube a la boca del globo.
      bin.add("steel", rod(t, V(t.x * 1.25, 1.75, t.z * 1.05), 0.0035, 5));
      bin.add("brass", new THREE.SphereGeometry(0.026, 14, 10).translate(t.x, t.y, t.z));
    });
    const ring: [number, number][] = [[0, 1], [1, 3], [3, 2], [2, 0]];
    for (const [a, b] of ring) bin.add("steel", rod(tops[a], tops[b], 0.015, 10));
    // Quemador doble, colgado del travesaño delantero.
    for (const x of [-0.115, 0.115]) {
      const z = FRONT + 0.3, y = FRAME_Y - 0.06, pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 150; i++) { const a = (i / 150) * Math.PI * 2 * 6; pts.push(V(x + Math.cos(a) * 0.06, y + 0.02 + (i / 150) * 0.13, z + Math.sin(a) * 0.06)); }
      bin.add("copper", tube(new THREE.CatmullRomCurve3(pts), 260, 0.0062, 7));
      bin.add("brass", new THREE.CylinderGeometry(0.03, 0.02, 0.03, 20).translate(x, y - 0.008, z));
      bin.add("brass", new THREE.TorusGeometry(0.066, 0.005, 8, 32).rotateX(Math.PI / 2).translate(x, y + 0.01, z));
      bin.add("steel", new THREE.CylinderGeometry(0.012, 0.012, 0.09, 10).translate(x, y - 0.07, z));
      bin.add("rope", tube(new THREE.CatmullRomCurve3([V(x, y - 0.1, z), V(x * 2.4, y - 0.13, z - 0.03), V(Math.sign(x) * 0.52, y - 0.05, z - 0.08), tops[x < 0 ? 0 : 1].clone().add(V(0, -0.05, 0.01))]), 40, 0.0075, 7));
    }
    bin.add("steel", rod(V(-0.22, FRAME_Y - 0.11, FRONT + 0.3), V(0.22, FRAME_Y - 0.11, FRONT + 0.3), 0.01, 10));
    for (const x of [-0.2, 0.2]) bin.add("steel", rod(V(x, FRAME_Y - 0.11, FRONT + 0.3), V(x * 1.3, FRAME_Y, FRONT + 0.16), 0.007, 8));
    // Carga: rollo de cuerda y sacos de lastre por fuera del aro.
    for (let i = 0; i < 4; i++) bin.add("rope", new THREE.TorusGeometry(0.1 - i * 0.004, 0.012, 8, 36).rotateX(Math.PI / 2 + 0.05 * i).translate(0.62 + i * 0.003, RIM_Y + 0.058 + i * 0.019, FRONT + 0.09));
    for (const [x, z, r] of [[-0.55, FRONT - 0.12, 0.1], [-0.33, FRONT - 0.11, 0.085], [0.34, FRONT - 0.12, 0.092]] as const) {
      const sack = new THREE.SphereGeometry(r, 20, 14); sack.scale(1, 1.45, 0.8); bin.add("canvas", sack.translate(x, RIM_Y - 0.17, z));
      bin.add("rope", rod(V(x, RIM_Y - 0.04, z), V(x * 0.98, RIM_Y + 0.05, z + 0.1), 0.007, 6));
      bin.add("brass", new THREE.TorusGeometry(0.017, 0.004, 6, 16).translate(x, RIM_Y - 0.035, z));
    }
    bin.build({ leather, wicker, brass, copper: this.coil, steel, rope, canvas }, this.root);

    // El globo, desde dentro.
    const envelope = new THREE.Mesh(envelopeGeometry(24, 7, 40), this.cloth);
    envelope.scale.setScalar(6.2); envelope.position.set(0, 1.55, -0.25); envelope.frustumCulled = false;
    this.root.add(envelope);
    // Cenefa festoneada en el borde superior de la vista.
    this.valance = clothMaterial(PLAYER_CLOTH, { haze: false });
    // Supervivencia: cada cuerda perdida abre una rasgadura en la cenefa.
    this.valance.uniforms.uTears = { value: 0 };
    this.valance.fragmentShader = this.valance.fragmentShader.replace("void main() {", `uniform float uTears;
      void main() {
        for (int i = 0; i < 3; i++) if (float(i) < uTears) {
          float at = i == 0 ? 4.1 : i == 1 ? 8.3 : 6.2, jag = texture2D(uNoise, vec2(vC.y * 1.7, float(i) * 0.31)).g - 0.5;
          if (abs(vC.x - at + jag * 0.5) < 0.62 * (1.0 - vC.y / 0.34)) discard;
        }`);
    const strip = this.valanceGeometry(tops);
    const valance = new THREE.Mesh(strip, this.valance); valance.frustumCulled = false;
    this.root.add(valance);

    // Llamas: superficies de revolución con ruido que sube.
    this.flames = new THREE.ShaderMaterial({
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { ...AIR, uNoise: { value: noiseTextures().noise }, uBurn: { value: 0 } },
      vertexShader: `varying vec2 vT; varying float vF; uniform float uBurn; uniform vec4 uAirMisc; void main() { vT = uv; vec3 p = position; float h = uv.y;
        p.xz += vec2(sin(uAirMisc.x * 17.0 + h * 9.0), cos(uAirMisc.x * 14.0 + h * 8.0)) * 0.018 * h; p.y *= 0.22 + uBurn * 1.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vT; varying float vF; uniform sampler2D uNoise; uniform float uBurn; uniform vec4 uAirMisc; void main() { float h = vT.y;
        float n = texture2D(uNoise, vec2(vT.x * 1.0, h * 0.5 - uAirMisc.x * 1.5)).r * 0.6 + texture2D(uNoise, vec2(vT.x * 3.0, h * 1.3 - uAirMisc.x * 2.9)).r * 0.4;
        float a = smoothstep(h * 0.92, h * 0.92 + 0.35, n + 0.22 * (1.0 - h)) * pow(vF, 1.4) * smoothstep(0.0, 0.05, h);
        vec3 c = mix(vec3(0.25, 0.5, 1.6), vec3(2.6, 1.15, 0.3), smoothstep(0.03, 0.26, h)); c = mix(c, vec3(1.6, 0.35, 0.05), smoothstep(0.45, 1.0, h));
        gl_FragColor = vec4(c * a * (0.5 + uBurn * 2.2), 1.0); }`,
    });
    for (const x of [-0.115, 0.115]) {
      const profile = Array.from({ length: 24 }, (_, i) => { const t = i / 23; return new THREE.Vector2(0.03 + Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.8) * 0.062 * (1 - t * 0.55), t * 1.35); });
      const flame = new THREE.Mesh(new THREE.LatheGeometry(profile, 20), this.flames);
      flame.position.set(x, FRAME_Y + 0.05, FRONT + 0.3); flame.frustumCulled = false;
      this.root.add(flame);
    }
    this.fire.position.set(0, FRAME_Y + 0.4, FRONT + 0.35);
    this.root.add(this.fire);

    this.beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0105, 12, 9), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 }), 20);
    this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }), 20);
    this.beads.frustumCulled = this.halos.frustumCulled = false;
    this.root.add(this.beads, this.halos);
    this.root.add(new THREE.Mesh(tube(new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => this.garland(i / 40))), 80, 0.0022, 5), new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.9 })));
    this.setQuota(0, 20);

    // Rasgaduras (Supervivencia): cielo que se cuela por la tela.
    for (const [a, y] of [[-0.5, 2.9], [0.42, 3.1], [0.02, 3.5]] as const) {
      const g = new THREE.CircleGeometry(0.5, 9), p = g.attributes.position;
      for (let k = 1; k < p.count; k++) p.setXY(k, p.getX(k) * (0.12 + ((k * 5) % 4) * 0.07), p.getY(k) * (0.75 + ((k * 3) % 5) * 0.12));
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...AIR }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 uAirZenith; uniform vec3 uAirKeyColor; void main() { gl_FragColor = vec4(uAirZenith + uAirKeyColor * 0.12, 1.0); }" }));
      m.position.set(Math.sin(a) * 2.6, y, -Math.cos(a) * 2.6 - 0.2); m.lookAt(0, 0.6, 0); m.visible = false; m.frustumCulled = false;
      this.root.add(m); this.tears.push(m);
    }
  }

  private garland(t: number): THREE.Vector3 {
    const s = t * 2 - 1;
    return V(s * 0.735, FRAME_Y - 0.075 - (1 - s * s) * 0.055, FRONT + 0.12);
  }

  private valanceGeometry(tops: THREE.Vector3[]): THREE.BufferGeometry {
    const pos: number[] = [], cloth: number[] = [], idx: number[] = [], N = 12 * 10;
    for (let i = 0; i <= N; i++) {
      const t = i / N, x = THREE.MathUtils.lerp(tops[0].x * 1.6, tops[1].x * 1.6, t), g = t * 12, u = (g % 1) * 2 - 1, drop = 0.035 + 0.05 * Math.sqrt(Math.max(0, 1 - u * u));
      const z = tops[0].z - 0.05 - 0.014 * Math.cos(g * Math.PI * 2);
      pos.push(x, FRAME_Y + 0.2, z, x, FRAME_Y + 0.085 - drop, z + 0.012);
      cloth.push(g, 0.36, g, 0.02 + (0.085 - drop));
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aCloth", new THREE.Float32BufferAttribute(cloth, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  /** Lucecitas encendidas de la guirnalda (avance de la capa). */
  setQuota(done: number, quota: number, color?: string): void {
    const n = Math.min(done, quota), o = new THREE.Object3D(), tint = new THREE.Color();
    if (quota !== this.quota || n < this.lit) { this.lit = 0; this.beadCount = 0; }
    if (n > this.lit) this.pop = 1;
    this.quota = quota;
    this.beads.count = this.halos.count = quota;
    for (let i = 0; i < quota; i++) {
      const p = this.garland((i + 1) / (quota + 1)), on = i < n;
      o.position.copy(p).add(V(0, -0.014, 0)); o.scale.setScalar(quota < 6 ? 1.5 : 1); o.updateMatrix(); this.beads.setMatrixAt(i, o.matrix);
      o.position.z += 0.004; o.scale.setScalar(on ? 0.11 : 0.0001); o.updateMatrix(); this.halos.setMatrixAt(i, o.matrix);
      if (i >= this.beadCount || !on) {
        tint.set(on ? color ?? "#ffc37a" : "#2a2430"); this.beads.setColorAt(i, tint.clone().multiplyScalar(on ? 6 : 1));
        this.halos.setColorAt(i, tint.multiplyScalar(on ? 0.9 : 0));
      }
    }
    this.lit = n; this.beadCount = n;
    for (const m of [this.beads, this.halos]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  setTears(count: number): void {
    if (count > this.tears.filter((t) => t.visible).length) this.shake = 1;
    this.tears.forEach((t, i) => { t.visible = i < count; });
    this.valance.uniforms.uTears.value = count;
  }

  /** Rugido puntual (acorde completado). */
  burst(): void { this.burstT = 1; }
  get heat(): number { return this.burn; }

  update(dt: number, elapsed: number, eye: THREE.PerspectiveCamera, yaw: number, lift: number): void {
    this.burstT = Math.max(0, this.burstT - dt * 0.75); this.shake = Math.max(0, this.shake - dt * 0.9); this.pop = Math.max(0, this.pop - dt);
    const flick = 0.92 + Math.sin(elapsed * 31) * 0.05 + Math.sin(elapsed * 47 + 1) * 0.04;
    this.burn += (Math.max(lift, Math.min(1, this.burstT * 1.6), 0.07) - this.burn) * Math.min(1, 7 * dt);
    const b = this.burn * flick;
    this.flames.uniforms.uBurn.value = b; this.coil.emissiveIntensity = b * 1.5;
    const dusk = 1 - Math.min(1, mood.key.r / 3.2);
    this.fire.intensity = b * (2.2 + dusk * 2) + dusk * 0.85; // de noche el piloto alumbra la canasta
    this.cloth.uniforms.uFire.value = 0.12 + b * 1.15; this.valance.uniforms.uFire.value = b * 0.5;
    this.root.rotation.y = yaw;
    this.root.scale.x = THREE.MathUtils.clamp(this.camera.aspect / 1.72, 0.42, 1.12);
    const q = eye.getWorldQuaternion(new THREE.Quaternion());
    this.camera.quaternion.copy(q);
    const jolt = this.shake * this.shake * 0.03;
    this.camera.position.set(Math.sin(elapsed * 0.5) * 0.008 + Math.sin(elapsed * 61) * jolt, Math.sin(elapsed * 0.73) * 0.006 + Math.sin(elapsed * 53) * jolt, 0);
    this.sun.position.copy(mood.keyDir).multiplyScalar(4); this.sun.color.copy(mood.key); this.sun.intensity = 0.95;
  }

  render(renderer: THREE.WebGLRenderer, aspect: number, fov: number): void {
    if (this.presence <= 0) return;
    this.camera.aspect = aspect; this.camera.fov = fov; this.camera.updateProjectionMatrix();
    // La canasta ocupa el 2 % más cercano de la profundidad: siempre delante, sin borrar
    // la del mundo (los rayos de sol la necesitan).
    const e = this.camera.projectionMatrix.elements;
    for (let i = 0; i < 16; i += 4) e[i + 2] = e[i + 2] * 0.02 - 0.98 * e[i + 3];
    renderer.render(this.scene, this.camera);
  }
}

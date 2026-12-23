// cabin-kit.ts — Taller de la cabina: barridos, cerámica, grafito, luz, cristal y reflejos.
// Todo se genera a medida de la pantalla: el aro y la consola siguen el aspecto sin deformarse.

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { noiseTextures } from "./art/noise";
import { mood } from "./art/water";

/** `light` no refleja: es la línea de luz de la nave, del color de la zona. */
export type Finish = "ceramic" | "hull" | "graphite" | "titanium" | "gasket" | "steel" | "light";

/** x cáusticas · y tiempo · z desgaste · w encendido */
export const CABIN = { value: new THREE.Vector4(1, 0, 1, 0) };

/** Luz de la sala: la que entra por la proa y la que derraman las líneas del casco. */
export const ROOM = {
  /** medio ancho, base, tope y z del ventanal */
  uPort: { value: new THREE.Vector4(0.9, -0.4, 0.55, -1.5) },
  /** muro, hombro, medio techo, techo */
  uHull: { value: new THREE.Vector4(1, 0.35, 0.7, 0.64) },
  uDesk: { value: -0.5 },
  uPortLight: { value: new THREE.Color() },
  uLine: { value: new THREE.Color() },
};

/** Piezas por acabado: al final cada acabado es una sola llamada de dibujo. */
export class PartBin {
  private parts = new Map<Finish, THREE.BufferGeometry[]>();

  add(finish: Finish, geometry: THREE.BufferGeometry, matrix?: THREE.Matrix4): void {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    if (matrix) g.applyMatrix4(matrix);
    const list = this.parts.get(finish) ?? [];
    list.push(g);
    this.parts.set(finish, list);
    geometry.dispose();
  }

  build(materials: Record<Finish, THREE.Material>): THREE.Group {
    const group = new THREE.Group();
    for (const [finish, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list)!, materials[finish]);
      mesh.name = `Cabina · ${finish}`;
      mesh.frustumCulled = false;
      // Primero lo que tapa y al final los fondos: lo oculto no se sombrea.
      mesh.renderOrder = finish === "graphite" ? 2 : finish === "gasket" ? 3 : finish === "hull" ? 1 : 0;
      group.add(mesh);
      for (const g of list) g.dispose();
    }
    this.parts.clear();
    return group;
  }
}

export interface Frame { p: THREE.Vector3; out: THREE.Vector3; up: THREE.Vector3 }

/** Barre un perfil [hacia fuera, hacia arriba] por un camino. Aristas del perfil nítidas. */
export function sweep(profile: [number, number][], path: (t: number) => Frame, steps: number): THREE.BufferGeometry {
  const position: number[] = [], index: number[] = [], frames = Array.from({ length: steps + 1 }, (_, i) => path(i / steps));
  const v = new THREE.Vector3();
  for (let j = 0; j < profile.length - 1; j++) {
    const base = position.length / 3;
    for (const f of frames) for (const k of [j, j + 1]) {
      v.copy(f.p).addScaledVector(f.out, profile[k][0]).addScaledVector(f.up, profile[k][1]);
      position.push(v.x, v.y, v.z);
    }
    for (let i = 0; i < steps; i++) {
      const a = base + i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Tubo fino por puntos. */
export function rod(points: THREE.Vector3[], radius: number, steps = 24, sides = 8): THREE.BufferGeometry {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), steps, radius, sides, false);
}

function finishMaterial(spec: { color: string; metalness: number; roughness: number; grain: number; bump: number; wear: number; env: number; scale: number; /** 0 = no se hunde en la penumbra de la sala. */ gloom?: number }): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color: spec.color, metalness: spec.metalness, roughness: spec.roughness, envMapIntensity: spec.env, side: THREE.DoubleSide,
  });
  const { noise, normals } = noiseTextures();
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { ...ROOM, uGloom: { value: spec.gloom ?? 1 }, uCabin: CABIN, uNoise: { value: noise }, uNormals: { value: normals }, uSpec: { value: new THREE.Vector4(spec.grain, spec.bump, spec.wear, spec.scale) } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCab; varying vec3 vCabN;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vCab = position; vCabN = normal;
        #ifdef USE_INSTANCING
          vCab = (instanceMatrix * vec4(position, 1.0)).xyz;
        #endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vCab; varying vec3 vCabN; uniform vec4 uCabin, uSpec, uPort, uHull; uniform float uDesk, uGloom; uniform vec3 uPortLight, uLine; uniform sampler2D uNoise; uniform sampler2D uNormals; vec4 gN; vec2 gUv;
        float cabNet(vec2 p, float t) { p = mod(p, 6.2831853) - 250.0; vec2 i = p; float c = 1.0;
          for (int n = 0; n < 2; n++) { float k = t * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x));
            c += 1.0 / length(vec2(p.x / (sin(i.x + k) / 0.005), p.y / (cos(i.y + k) / 0.005))); }
          c = 1.17 - pow(c / 2.0, 1.4); return min(pow(abs(c), 8.0), 2.4); }`)
      .replace("#include <map_fragment>", `
        vec3 an = abs(normalize(vCabN)); gUv = an.z > an.x && an.z > an.y ? vCab.xy : (an.y > an.x ? vCab.xz : vCab.zy);
        gN = texture2D(uNoise, gUv * uSpec.w);
        float patina = smoothstep(0.45, 0.8, gN.r * 0.7 + gN.b * 0.3) * uSpec.z;
        diffuseColor.rgb *= (1.0 - 0.42 * patina) * (0.9 + 0.2 * gN.g);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness + (gN.g - 0.45) * uSpec.x + patina * 0.22, 0.06, 1.0);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        vec2 gb = (texture2D(uNormals, gUv * uSpec.w).xy * 2.0 - 1.0) * uSpec.y; normal = normalize(normal + vec3(gb, 0.0));`)
      // Red de luz de las olas entrando por el cristal: solo en caras que miran arriba.
      .replace("#include <opaque_fragment>", `
        if (uCabin.x > 0.01) { vec3 un = inverseTransformDirection(normal, viewMatrix);
          float net = cabNet(vCab.xz * 9.0 + vCab.y * 5.0, uCabin.y * 0.6);
          outgoingLight += (diffuseColor.rgb * 0.7 + 0.03) * vec3(0.72, 1.0, 0.98) * net * uCabin.x * smoothstep(0.05, 0.8, un.y) * 1.5; }
        {
          vec3 rn = normalize(vCabN) * faceDirection, q = vCab;
          // El mar alumbra la sala por el ventanal: cae con la distancia y roza los muros.
          vec3 port = vec3(clamp(q.x * 0.55, -uPort.x, uPort.x), clamp(q.y, uPort.y, uPort.z), uPort.w - 0.12), d = port - q; float l = length(d); d /= l;
          outgoingLight += diffuseColor.rgb * uPortLight * (max(dot(rn, d), 0.0) * 0.9 + 0.08) * (0.25 + 0.75 * max(-d.z, 0.0)) / (0.12 + l * l * 1.5);
          // Rincones: la segunda pared más cercana dice cuánto cielo se pierde.
          vec2 h = normalize(vec2(uHull.w - uHull.y, uHull.x - uHull.z)); float ax = abs(q.x), m1 = 9.0, m2 = 9.0;
          float walls[5]; walls[0] = abs(uHull.x - ax); walls[1] = abs(uHull.w - q.y); walls[2] = abs(dot(vec2(uHull.x - ax, uHull.y - q.y), h)); walls[3] = abs(q.y - uDesk); walls[4] = abs(q.z - uPort.w);
          for (int i = 0; i < 5; i++) { m2 = min(m2, max(m1, walls[i])); m1 = min(m1, walls[i]); }
          // Penumbra: la sala vive a oscuras para que manden el mar y las pantallas.
          outgoingLight *= mix(1.0, 0.46 * mix(0.2, 1.0, smoothstep(0.0, 0.19, m2)) * mix(0.3, 1.0, smoothstep(-0.2, -1.4, q.z)), uGloom);
          // Derrame de la línea de luz del hombro.
          vec2 s = vec2(uHull.x - 0.012 - ax, uHull.y - 0.006 - q.y);
          outgoingLight += (diffuseColor.rgb + 0.02) * uLine * 0.0011 / (0.0011 + dot(s, s));
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "cabin-finish";
  return m;
}

export function cabinMaterials(): Record<Exclude<Finish, "light">, THREE.MeshStandardMaterial> {
  return {
    ceramic: finishMaterial({ color: "#c3ced3", metalness: 0.08, roughness: 0.34, grain: 0.08, bump: 0.012, wear: 0.1, env: 0.95, scale: 4 }),
    hull: finishMaterial({ color: "#2b4252", metalness: 0.35, roughness: 0.46, grain: 0.12, bump: 0.03, wear: 0.3, env: 0.7, scale: 5 }),
    graphite: finishMaterial({ color: "#182126", metalness: 0.55, roughness: 0.42, grain: 0.14, bump: 0.03, wear: 0.15, env: 0.9, scale: 7 }),
    titanium: finishMaterial({ color: "#8fa0a9", metalness: 1, roughness: 0.27, grain: 0.14, bump: 0.02, wear: 0.12, env: 1.2, scale: 6 }),
    gasket: finishMaterial({ color: "#07090b", metalness: 0, roughness: 0.7, grain: 0.1, bump: 0.04, wear: 0, env: 0.3, scale: 8 }),
    steel: finishMaterial({ color: "#eef4f6", metalness: 1, roughness: 0.16, grain: 0.14, bump: 0.01, wear: 0.05, env: 2, scale: 6, gloom: 0 }),
  };
}

/** Lo que el casco refleja: el mar delante, claridad arriba y dos paneles de luz fría detrás. */
export class CabinReflections {
  private scene = new THREE.Scene();
  private material: THREE.ShaderMaterial;
  private pmrem: THREE.PMREMGenerator;
  private current: THREE.WebGLRenderTarget | null = null;
  private lastY = Infinity;
  private wait = 0;

  constructor(private renderer: THREE.WebGLRenderer) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.material = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { uSky: { value: new THREE.Color() }, uSea: { value: new THREE.Color() }, uDay: { value: 1 } },
      vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec3 vD; uniform vec3 uSky, uSea; uniform float uDay;
        float spot(vec3 d, vec3 at, float k) { return pow(max(dot(d, normalize(at)), 0.0), k); }
        void main() { vec3 d = normalize(vD);
          float front = smoothstep(0.1, -0.5, d.z);
          vec3 c = mix(vec3(0.03, 0.038, 0.045) + uSky * uDay * 0.12, uSea * 1.3, front) + uSky * smoothstep(0.1, 1.0, d.y) * front * (0.35 + 1.5 * uDay);
          c += uSky * spot(d, vec3(0.3, 0.75, -0.6), 26.0) * (0.6 + 5.0 * uDay);
          vec3 warm = vec3(0.74, 0.9, 1.0);
          c += warm * (spot(d, vec3(-0.75, 0.6, 0.25), 60.0) + spot(d, vec3(0.75, 0.6, 0.25), 60.0)) * mix(4.2, 1.6, uDay);
          c += warm * spot(d, vec3(0.0, 0.35, 1.0), 8.0) * mix(0.35, 0.2, uDay);
          c += vec3(0.25, 0.8, 0.9) * spot(d, vec3(0.0, -0.6, 0.6), 30.0) * 0.5;
          gl_FragColor = vec4(c, 1.0); }`,
    });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), this.material));
  }

  /** Se rehace solo cuando el mar cambió de color. Devuelve el mapa nuevo o null. */
  update(dt: number, y: number, sea: { x: number; y: number; z: number }): THREE.Texture | null {
    this.wait -= dt;
    if (this.wait > 0 || Math.abs(y - this.lastY) < 22) return null;
    this.wait = 0.7;
    this.lastY = y;
    this.material.uniforms.uSky.value.copy(mood.sky).multiplyScalar(0.3 + 0.4 * mood.daylight);
    this.material.uniforms.uSea.value.setRGB(sea.x, sea.y, sea.z).multiplyScalar(1.4);
    this.material.uniforms.uDay.value = mood.daylight;
    const target = this.renderer.getRenderTarget(), auto = this.renderer.autoClear;
    this.renderer.autoClear = true;
    const next = this.pmrem.fromScene(this.scene, 0.02);
    this.renderer.autoClear = auto;
    this.renderer.setRenderTarget(target);
    this.current?.dispose();
    this.current = next;
    return next.texture;
  }
}

/** Cristal de los instrumentos: casi invisible salvo en el borde y donde pega la luz. */
/** `focus`: qué tan puntual es el destello (alto en vidrios casi planos). */
export function glassMaterial(strength = 1, focus = 60): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uSky: { value: mood.sky }, uCabin: CABIN, uK: { value: strength } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main() { vec4 p = vec4(position, 1.0); vec3 n = normal;
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      #endif
      vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; uniform vec3 uSky; uniform vec4 uCabin; uniform float uK;
      void main() { vec3 n = normalize(vN); float f = pow(1.0 - abs(dot(n, vV)), 2.6); vec3 r = reflect(-vV, n);
        float key = pow(max(dot(r, normalize(vec3(0.35, 0.75, 0.55))), 0.0), ${focus.toFixed(1)}), warm = pow(max(dot(r, normalize(vec3(-0.7, 0.55, 0.4))), 0.0), ${(focus * 0.8).toFixed(1)});
        vec3 c = uSky * (f * 0.42 + key * 1.5) + vec3(0.7, 0.9, 1.0) * warm * 0.45 * uCabin.w;
        gl_FragColor = vec4(c * uK, 1.0); }`,
  });
}

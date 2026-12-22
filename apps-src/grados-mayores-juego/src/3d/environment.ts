// environment.ts — La hora del día: quince rutas, quince luces.
//
// Cada hora tiene dos fotogramas clave (salida y llegada) y el viaje recorre el camino entre
// ambos. De aquí salen el cielo, la bruma, el sol con su sombra, la luz ambiente y el
// revelado de la imagen, siempre coherentes porque todos leen ATMO.

import * as THREE from "three";
import type { BiomeId, RouteSpec, TimeOfDay } from "@/config";
import { ATMO, ATMO_GLSL, ENV_GAIN, SKY_GLSL, noiseTextures, setV3 } from "./atmosphere";
import type { Look } from "./post";
import type { Quality } from "./quality";

interface Key {
  elevation: number;
  zenith: [string, number]; horizon: [string, number]; glow: [string, number];
  sun: [string, number]; ambient: number; exposure: number;
}
interface Hour { from: Key; to: Key; look: Omit<Look, "exposure">; disc: [number, number, number]; stars: number; aurora: number; rays: number }

const HOURS: Record<TimeOfDay, Hour> = {
  AMANECER: {
    from: { elevation: 9, zenith: ["#4a76b4", 0.55], horizon: ["#f3c3a2", 0.72], glow: ["#ff8a45", 0.95], sun: ["#ffb277", 4.6], ambient: 0.95, exposure: 1.12 },
    to: { elevation: 38, zenith: ["#3d7ec8", 0.75], horizon: ["#dfe0d6", 0.86], glow: ["#ffd9a0", 0.5], sun: ["#ffe6c4", 5.8], ambient: 1, exposure: 1.0 },
    look: { contrast: 1.17, saturation: 1.24, shadow: "rgb(94%,99%,108%)", light: "rgb(104%,100%,95%)", bloom: 0.62 }, disc: [0.99955, 34, 0], stars: 0, aurora: 0, rays: 0.34,
  },
  MEDIODIA: {
    from: { elevation: 58, zenith: ["#1f63c0", 0.72], horizon: ["#a9cbe4", 0.8], glow: ["#fff0cf", 0.32], sun: ["#fff1da", 6.4], ambient: 1, exposure: 0.98 },
    to: { elevation: 38, zenith: ["#2668bc", 0.7], horizon: ["#c2d3da", 0.8], glow: ["#ffe6b4", 0.45], sun: ["#ffecca", 6.2], ambient: 1, exposure: 0.98 },
    look: { contrast: 1.2, saturation: 1.22, shadow: "rgb(95%,99%,106%)", light: "rgb(102%,100%,97%)", bloom: 0.48 }, disc: [0.9996, 40, 0], stars: 0, aurora: 0, rays: 0.16,
  },
  ATARDECER: {
    from: { elevation: 30, zenith: ["#2c66b4", 0.6], horizon: ["#f2bd80", 0.78], glow: ["#ffb35e", 0.75], sun: ["#ffd096", 5.8], ambient: 0.95, exposure: 1.02 },
    to: { elevation: 6.5, zenith: ["#34508c", 0.46], horizon: ["#f09a68", 0.66], glow: ["#ff6a2a", 1.25], sun: ["#ff9552", 4.6], ambient: 0.9, exposure: 1.14 },
    look: { contrast: 1.2, saturation: 1.2, shadow: "rgb(93%,97%,110%)", light: "rgb(106%,100%,92%)", bloom: 0.72 }, disc: [0.9994, 30, 0], stars: 0, aurora: 0, rays: 0.42,
  },
  NOCHE: {
    from: { elevation: 20, zenith: ["#0a1636", 0.34], horizon: ["#27406e", 0.3], glow: ["#8fb0e8", 0.13], sun: ["#a9c4ff", 1.25], ambient: 0.85, exposure: 1.75 },
    to: { elevation: 30, zenith: ["#081230", 0.32], horizon: ["#22386a", 0.28], glow: ["#8fb0e8", 0.13], sun: ["#b4ccff", 1.4], ambient: 0.85, exposure: 1.75 },
    look: { contrast: 1.16, saturation: 1.18, shadow: "rgb(90%,98%,116%)", light: "rgb(100%,101%,102%)", bloom: 0.75 }, disc: [0.99972, 9, 1], stars: 1, aurora: 0.5, rays: 0.12,
  },
  CREPUSCULO: {
    from: { elevation: 11, zenith: ["#2b3a80", 0.4], horizon: ["#d98f9e", 0.5], glow: ["#ff7a4e", 0.9], sun: ["#ff9a6a", 3.4], ambient: 0.9, exposure: 1.28 },
    to: { elevation: 2.6, zenith: ["#1a1f58", 0.32], horizon: ["#a86090", 0.42], glow: ["#ff5a3a", 1.0], sun: ["#ff7850", 2.3], ambient: 0.88, exposure: 1.45 },
    look: { contrast: 1.17, saturation: 1.26, shadow: "rgb(93%,95%,113%)", light: "rgb(105%,99%,97%)", bloom: 0.8 }, disc: [0.9993, 20, 0], stars: 0.45, aurora: 0.22, rays: 0.4,
  },
  AURORA: {
    from: { elevation: 12, zenith: ["#06182e", 0.34], horizon: ["#1f4a5c", 0.3], glow: ["#7fd0c8", 0.12], sun: ["#9fd0e8", 1.0], ambient: 0.95, exposure: 1.8 },
    to: { elevation: 24, zenith: ["#07142c", 0.32], horizon: ["#26486a", 0.3], glow: ["#9fc0e8", 0.13], sun: ["#b0ccf0", 1.2], ambient: 0.95, exposure: 1.75 },
    look: { contrast: 1.16, saturation: 1.25, shadow: "rgb(90%,102%,112%)", light: "rgb(100%,102%,101%)", bloom: 0.85 }, disc: [0.99972, 7, 1], stars: 0.85, aurora: 1.15, rays: 0.1,
  },
};

interface Air { fog: number; falloff: number; clouds: number; cirrus: number; tint: string; tintAmount: number; ground: string; shade: number; ridge: [number, number, number] }
const AIR: Record<BiomeId, Air> = {
  VALLE: { fog: 0.00085, falloff: 0.011, clouds: 0.5, cirrus: 0.6, tint: "#ffffff", tintAmount: 0, ground: "#6f7a3c", shade: 0.42, ridge: [0.15, 0.8, 0] },
  SIERRA: { fog: 0.0021, falloff: 0.017, clouds: 0.56, cirrus: 0.5, tint: "#b9c8cc", tintAmount: 0.3, ground: "#3f4d30", shade: 0.4, ridge: [0.34, 1.5, 0.8] },
  DESIERTO: { fog: 0.00075, falloff: 0.008, clouds: 0.3, cirrus: 0.9, tint: "#f2cda2", tintAmount: 0.3, ground: "#b07a4a", shade: 0.25, ridge: [0.12, 1.1, 0] },
  COSTA: { fog: 0.0011, falloff: 0.014, clouds: 0.49, cirrus: 0.8, tint: "#d8f0f2", tintAmount: 0.22, ground: "#8a9470", shade: 0.36, ridge: [0.07, 1, 0] },
  PARAMO: { fog: 0.0012, falloff: 0.013, clouds: 0.36, cirrus: 0.4, tint: "#a9b6e0", tintAmount: 0.15, ground: "#aab8d0", shade: 0.3, ridge: [0.3, 1.5, 1] },
};

const DOME_VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = (modelMatrix * vec4(position, 0.0)).xyz;
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * vDir, 1.0);
  gl_Position = p.xyww;
}`;

const STAR_VERT = /* glsl */`
attribute float aSize; varying float vTw; varying vec3 vTint; uniform float uTime; uniform float uPx;
void main() {
  float h = fract(position.x * 12.9 + position.z * 7.7);
  vTw = 0.72 + 0.28 * sin(uTime * (1.2 + h * 2.6) + h * 40.0);
  vTint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.88, 0.7), fract(h * 9.0));
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
  gl_PointSize = aSize * uPx;
}`;

export class Environment {
  readonly sunDirection = new THREE.Vector3(0, 1, 0);
  readonly look: Look = { exposure: 1, contrast: 1.2, saturation: 1.2, shadow: "rgb(100%,100%,100%)", light: "rgb(100%,100%,100%)", bloom: 0.5 };
  rayStrength = 0;
  /** 0–1: qué tan oscuro está afuera (noche, ocaso, tormenta o túnel). */
  dusk = 0;
  readonly sunLight = new THREE.DirectionalLight("#fff3bd", 5);

  private readonly dome: THREE.Mesh;
  private readonly skyUniforms: Record<string, THREE.IUniform>;
  private readonly envScene = new THREE.Scene();
  private readonly pmrem: THREE.PMREMGenerator;
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private envProgress = -1;
  private route: RouteSpec | null = null;
  private stars: THREE.Points | null = null;
  private auroras: THREE.Mesh | null = null;
  private elapsed = 0;
  private grey = 0;
  private readonly zenith = new THREE.Color();
  private readonly horizon = new THREE.Color();
  private readonly glow = new THREE.Color();
  private readonly sunColor = new THREE.Color();
  private readonly tmp = new THREE.Color();
  private readonly tmp2 = new THREE.Color();
  private readonly storm = new THREE.Color("#4b535c");
  private readonly center = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly fog = new THREE.FogExp2("#ffffff", 0.001);

  constructor(private readonly scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
    this.skyUniforms = {
      ...ATMO, uNoise: { value: noiseTextures().noise },
      uSkyCloud: { value: new THREE.Vector4(0.45, 0.05, 1, 0.5) },
      uSkyDisc: { value: new THREE.Vector4(0.9995, 30, 0, 0) },
      uSkyRidge: { value: new THREE.Vector4(0.1, 1, 0, 0) },
      uSkyGround: { value: new THREE.Color() }, uDetail: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyUniforms, vertexShader: DOME_VERT,
      fragmentShader: `${ATMO_GLSL}${SKY_GLSL}
        varying vec3 vDir;
        void main() {
          vec3 dir = normalize(vDir);
          vec3 c = skyColor(dir, 0.0);
          if (uSkyDisc.w > 0.0 && dir.y > 0.0) {
            // Vía láctea: una banda inclinada con polvo oscuro.
            float band = dot(dir, normalize(vec3(0.55, 0.32, 0.42)));
            vec2 q = vec2(atan(dir.x, dir.z) * 0.6, band * 1.8);
            float dust = texture2D(uNoise, q * 0.7).r, fine = texture2D(uNoise, q * 2.6).g;
            float m = exp(-band * band * 16.0) * smoothstep(0.24, 0.8, dust * 0.7 + fine * 0.4);
            c += mix(vec3(0.11, 0.13, 0.24), vec3(0.3, 0.2, 0.24), dust) * m * uSkyDisc.w * smoothstep(0.02, 0.3, dir.y) * 0.62;
          }
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), material);
    this.dome.frustumCulled = false;
    this.dome.renderOrder = 0.5; // después de lo opaco: solo pinta lo que quedó libre
    this.scene.add(this.dome, this.sunLight, this.sunLight.target);
    this.scene.fog = this.fog;

    // Copia para el reflejo: con suelo y sin disco (el sol directo ya lo pone la luz).
    const envMaterial = material.clone();
    envMaterial.uniforms = { ...this.skyUniforms, uSkyDisc: { value: new THREE.Vector4(1, 0, 0, 0) } };
    envMaterial.fragmentShader = `${ATMO_GLSL}${SKY_GLSL}
      varying vec3 vDir;
      void main() { gl_FragColor = vec4(min(skyColor(normalize(vDir), 1.0), vec3(12.0)), 1.0); }`;
    this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), envMaterial));
    this.pmrem = new THREE.PMREMGenerator(renderer);
  }

  configureShadows(quality: Quality): void {
    const light = this.sunLight;
    light.castShadow = true;
    light.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
    light.shadow.map?.dispose();
    light.shadow.map = null;
    const camera = light.shadow.camera;
    camera.left = camera.bottom = -58;
    camera.right = camera.top = 58;
    camera.near = 1; camera.far = 420;
    camera.updateProjectionMatrix();
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.05;
  }

  setRoute(route: RouteSpec, seed = 1): void {
    this.route = route;
    this.elapsed = (seed % 97) * 3;
    this.grey = 0;
    this.envProgress = -1;
    this.clearSky();
    const hour = HOURS[route.time], air = AIR[route.biome];
    Object.assign(this.look, hour.look);
    this.skyUniforms.uSkyCloud.value.set(air.clouds, 0.05, 1, air.cirrus);
    this.skyUniforms.uSkyRidge.value.set(air.ridge[0], air.ridge[1], air.ridge[2], 0);
    this.skyUniforms.uSkyDisc.value.set(hour.disc[0], hour.disc[1], hour.disc[2], hour.stars);
    if (hour.stars > 0) this.scene.add(this.stars = starField(seed, hour.stars));
    if (hour.aurora > 0) this.scene.add(this.auroras = auroraCurtains(hour.aurora));
    this.apply(0, 0);
  }

  setDetourGrey(amount: number): void { this.grey = THREE.MathUtils.clamp(amount, 0, 1); }

  private mixKey(out: THREE.Color, a: [string, number], b: [string, number], t: number): THREE.Color {
    out.set(a[0]).multiplyScalar(a[1]);
    this.tmp.set(b[0]).multiplyScalar(b[1]);
    return out.lerp(this.tmp, t);
  }

  private apply(progress: number, tunnel: number): void {
    const route = this.route!;
    const hour = HOURS[route.time], air = AIR[route.biome], { from, to } = hour;
    const lerp = THREE.MathUtils.lerp;
    const g = this.grey;
    const elevation = THREE.MathUtils.degToRad(lerp(from.elevation, to.elevation, progress));
    // El sol se queda siempre delante pero fuera del eje: contraluz, nunca de frente.
    const azimuth = lerp(-0.62, 0.5, progress);
    this.sunDirection.set(
      Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation),
    );
    setV3(ATMO.uAtmoSun, this.sunDirection);

    this.mixKey(this.zenith, from.zenith, to.zenith, progress);
    this.mixKey(this.horizon, from.horizon, to.horizon, progress);
    this.mixKey(this.glow, from.glow, to.glow, progress);
    this.mixKey(this.sunColor, from.sun, to.sun, progress);
    const level = this.horizon.r * 0.3 + this.horizon.g * 0.6 + this.horizon.b * 0.1;
    this.horizon.lerp(this.tmp.set(air.tint).multiplyScalar(level), air.tintAmount * (route.time === "MEDIODIA" ? 1 : 0.35));

    // Tormenta del apartadero: plomo en el cielo, sin sol.
    const night = level < 0.2;
    this.tmp.copy(this.storm).multiplyScalar(night ? 0.35 : 1);
    this.horizon.lerp(this.tmp, g * 0.94);
    this.zenith.lerp(this.tmp.multiplyScalar(0.42), g * 0.94);
    this.glow.multiplyScalar(1 - g);

    setV3(ATMO.uAtmoZenith, this.zenith);
    setV3(ATMO.uAtmoHorizon, this.horizon);
    setV3(ATMO.uAtmoGlow, this.glow);
    const sunLevel = (1 - 0.93 * g);
    // El color del sol en el cielo va normalizado: la intensidad la lleva la luz.
    setV3(ATMO.uAtmoSunColor, this.sunColor, sunLevel * 0.19);
    ATMO.uAtmoFog.value.x = lerp(air.fog, air.fog * 3.4, g) * lerp(1, 1.3, tunnel);
    ATMO.uAtmoFog.value.y = air.falloff * (1 - 0.6 * g);
    ATMO.uAtmoFog.value.w = 1;
    ATMO.uAtmoMisc.value.y = air.shade * (1 - g);
    ATMO.uAtmoMisc.value.w = 1 + g * 2.2;
    this.skyUniforms.uSkyCloud.value.x = lerp(air.clouds, 0.86, g);
    this.skyUniforms.uSkyCloud.value.z = lerp(1, 0.55, g);

    this.sunLight.color.copy(this.sunColor).multiplyScalar(0.2);
    this.sunLight.intensity = 5 * sunLevel * (1 - 0.97 * tunnel);

    const ambient = lerp(from.ambient, to.ambient, progress) * (1 - 0.93 * tunnel) * (1 - 0.12 * g);
    ENV_GAIN.value.x = ambient; ENV_GAIN.value.y = ambient;
    this.tmp.copy(this.zenith).lerp(this.horizon, 0.5);
    setV3(ATMO.uAmbSky, this.tmp, 1.05 * ambient);
    const sunUp = Math.max(0.08, this.sunDirection.y);
    this.tmp2.set(air.ground);
    const bounce = this.tmp2.multiply(this.tmp.add(this.sunColor.clone().multiplyScalar(sunUp * 0.24 * sunLevel)));
    setV3(ATMO.uAmbGround, bounce, 0.8 * ambient);
    (this.skyUniforms.uSkyGround.value as THREE.Color).copy(bounce);

    const low = 1 - THREE.MathUtils.smoothstep(this.sunDirection.y, 0.06, 0.32);
    this.dusk = Math.max(night ? 1 : low * 0.75, g * 0.9, tunnel);
    this.look.exposure = lerp(from.exposure, to.exposure, progress) * lerp(1, 1.5, tunnel) * lerp(1, 1.6, g);
    this.look.saturation = hour.look.saturation * (1 - 0.62 * g);
    this.rayStrength = hour.rays * (1 - tunnel) * (1 - g);
    this.fog.color.copy(this.horizon);
  }

  /** Rehornea el reflejo cuando la luz ya cambió lo suficiente. */
  bake(progress: number): void {
    if (!this.route) return;
    const key = Math.round(progress * 8) + (this.grey > 0.5 ? 100 : 0);
    if (key === this.envProgress) return;
    this.envProgress = key;
    const next = this.pmrem.fromScene(this.envScene, 0, 0.1, 100);
    this.scene.environment = next.texture;
    this.envTarget?.dispose();
    this.envTarget = next;
  }

  update(trainPosition: THREE.Vector3, progress: number, tunnel: number, dt = 0): void {
    if (!this.route) return;
    this.elapsed += dt;
    ATMO.uAtmoMisc.value.z = this.elapsed;
    this.apply(progress, tunnel);
    if (this.stars) {
      const u = (this.stars.material as THREE.ShaderMaterial).uniforms;
      u.uTime.value = this.elapsed; u.uOpacity.value = HOURS[this.route.time].stars * (1 - this.grey);
    }
    if (this.auroras) {
      this.auroras.position.set(trainPosition.x, trainPosition.y + 90, trainPosition.z);
      const u = (this.auroras.material as THREE.ShaderMaterial).uniforms;
      u.uTime.value = this.elapsed; u.uIntensity.value = HOURS[this.route.time].aurora * (1 - this.grey);
    }

    // Sombra: la caja viaja con el tren y se clava a la rejilla de téxeles (sin hormigueo).
    const light = this.sunLight;
    this.center.set(trainPosition.x, trainPosition.y, trainPosition.z - 34);
    this.right.crossVectors(THREE.Object3D.DEFAULT_UP, this.sunDirection).normalize();
    this.up.crossVectors(this.sunDirection, this.right);
    const texel = 116 / light.shadow.mapSize.x;
    const a = this.center.dot(this.right), b = this.center.dot(this.up);
    this.center.addScaledVector(this.right, Math.round(a / texel) * texel - a)
      .addScaledVector(this.up, Math.round(b / texel) * texel - b);
    light.target.position.copy(this.center);
    light.position.copy(this.center).addScaledVector(this.sunDirection, 210);
    light.target.updateMatrixWorld();
  }

  private clearSky(): void {
    for (const object of [this.stars, this.auroras]) {
      if (!object) continue;
      this.scene.remove(object);
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    }
    this.stars = null;
    this.auroras = null;
  }

  dispose(): void { this.clearSky(); }
}

function starField(seed: number, opacity: number): THREE.Points {
  const count = 2600;
  const positions = new Float32Array(count * 3), sizes = new Float32Array(count);
  let s = seed >>> 0;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < count; i++) {
    const theta = rnd() * Math.PI * 2, y = rnd() * 0.97 + 0.02, r = Math.sqrt(1 - y * y);
    positions.set([Math.cos(theta) * r, y, Math.sin(theta) * r], i * 3);
    const m = rnd();
    sizes[i] = m < 0.02 ? 5.2 : m < 0.12 ? 3.2 : 1.5 + rnd();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uOpacity: { value: opacity }, uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: STAR_VERT,
    fragmentShader: /* glsl */`
      uniform float uOpacity; varying float vTw; varying vec3 vTint;
      void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vTint * 1.5, smoothstep(0.5, 0.0, d) * uOpacity * vTw); }`,
  }));
  points.frustumCulled = false;
  points.renderOrder = 0.6;
  return points;
}

/** Cortinas de aurora: cilindro completo con pliegues y rayos verticales. */
function auroraCurtains(intensity: number): THREE.Mesh {
  const geometry = new THREE.CylinderGeometry(1500, 1500, 1000, 128, 1, true);
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uIntensity: { value: intensity }, uNoise: { value: noiseTextures().noise } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; vec4 p = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, 420.0, 0.0), 1.0); gl_Position = vec4(p.xy, p.w * 0.99998, p.w); }",
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uIntensity; uniform sampler2D uNoise; varying vec2 vUv;
      float curtain(vec2 uv, float k, float s) {
        float fold = texture2D(uNoise, vec2(uv.x * k + uTime * 0.0016 * s, 0.13 + uTime * 0.0011)).r;
        float base = 0.1 + 0.3 * fold;
        float ray = texture2D(uNoise, vec2(uv.x * k * 14.0 + fold * 0.1 - uTime * 0.004 * s, 0.6 + uTime * 0.002)).r;
        float mask = smoothstep(0.42, 0.72, texture2D(uNoise, vec2(uv.x * k * 1.6 - uTime * 0.001, 0.41)).r);
        float h = uv.y - base;
        return mask * smoothstep(0.0, 0.035, h) * exp(-max(h, 0.0) * (4.0 + 5.0 * (1.0 - ray))) * (0.35 + 1.1 * ray * ray);
      }
      void main() {
        float a = curtain(vUv, 2.0, 1.0), b = curtain(vUv + vec2(0.37, 0.09), 3.0, -1.4);
        vec3 c = a * mix(vec3(0.1, 1.0, 0.45), vec3(0.5, 0.2, 1.0), smoothstep(0.18, 0.62, vUv.y));
        c += b * mix(vec3(0.05, 0.75, 0.7), vec3(0.85, 0.2, 0.7), smoothstep(0.25, 0.7, vUv.y)) * 0.7;
        gl_FragColor = vec4(c * uIntensity * (1.0 - smoothstep(0.72, 1.0, vUv.y)) * 0.85, 1.0);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 0.7;
  return mesh;
}

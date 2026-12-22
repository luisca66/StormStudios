// fields.ts — Mantos que acompañan a la cámara: hierba y partículas en una rejilla que se
// enrolla sobre sí misma en el shader. El mundo parece cubierto entero y solo existe lo cercano.

import * as THREE from "three";
import { ATMO, ATMO_GLSL, noiseTextures } from "./atmosphere";
import { makeRng, paint } from "./flora";

const WRAP = /* glsl */`
vec2 wrapAround(vec2 p, float size) { return p + floor((cameraPosition.xz - p) / size + 0.5) * size; }`;

let blades: THREE.DataTexture | null = null;
/** R tono por brizna · G altura dentro de la brizna · A recorte. */
function bladeTexture(): THREE.DataTexture {
  if (blades) return blades;
  const rng = makeRng(404);
  blades = paint(512, (g, s) => {
    for (let i = 0; i < 74; i++) {
      const back = i < 40, x = s * (0.05 + 0.9 * rng()), len = s * 0.5 * (back ? 0.62 + rng() * 0.36 : 0.3 + rng() * 0.5);
      const lean = (rng() - 0.5) * 90, w = 3.4 + rng() * 2.6, tone = Math.round(70 + rng() * 185), y0 = s / 2;
      for (let k = 0; k < 14; k++) {
        const t0 = k / 14, t1 = (k + 1.15) / 14, at = (t: number) => [x + lean * t * t, y0 - len * t * (1 - 0.1 * t)];
        const [ax, ay] = at(t0), [bx, by] = at(t1), wa = w * (1 - t0 * 0.86), wb = w * (1 - Math.min(1, t1) * 0.86);
        g.fillStyle = `rgb(${tone},${Math.round(255 * t0)},0)`;
        g.beginPath(); g.moveTo(ax - wa, ay); g.lineTo(ax + wa, ay); g.lineTo(bx + wb, by); g.lineTo(bx - wb, by); g.fill();
      }
    }
  }, 256);
  blades.colorSpace = THREE.NoColorSpace;
  return blades;
}

function tuftGeometry(): THREE.BufferGeometry {
  const p: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let c = 0; c < 3; c++) {
    const a = c * 1.05 + 0.2, x = Math.cos(a) * 0.95, z = Math.sin(a) * 0.95;
    const ox = -Math.sin(a) * (c - 1) * 0.28, oz = Math.cos(a) * (c - 1) * 0.28, b = p.length / 3;
    p.push(ox - x, 0, oz - z, ox + x, 0, oz + z, ox + x, 1, oz + z, ox - x, 1, oz - z);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

export interface GrassOptions {
  count: number;
  /** Lado de la rejilla en metros; más allá de ~0.46·lado ya no hay hierba. */
  size: number;
  height: number;
  root: string; tip: string; dry: string;
  /** Rojo del mapa = 1 donde no crece nada. Cubre `maskSize` metros centrados en el origen. */
  mask?: THREE.Texture;
  maskSize?: number;
  /** GLSL: `float floorY(vec2 p)` y `float grow(vec2 p)` (0–1). */
  shape?: string;
  sway?: number;
  /** Flores o plantas pintadas en vez de briznas. */
  picture?: { map: THREE.Texture; geometry: THREE.BufferGeometry };
}

export function grassField(o: GrassOptions): THREE.Mesh {
  const base = o.picture?.geometry ?? tuftGeometry();
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute("position", base.getAttribute("position"));
  g.setAttribute("uv", base.getAttribute("uv"));
  const data = new Float32Array(o.count * 4), rng = makeRng(o.count + 77);
  for (let i = 0; i < o.count; i++) data.set([rng() * o.size, rng() * o.size, rng(), rng()], i * 4);
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(data, 4));
  g.instanceCount = o.count;
  const c = (hex: string) => ({ value: new THREE.Color(hex) });
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, lights: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...ATMO, uNoise: { value: noiseTextures().noise },
      uBlades: { value: o.picture?.map ?? bladeTexture() }, uRoot: c(o.root), uTip: c(o.tip), uDry: c(o.dry),
      uField: { value: new THREE.Vector4(o.size, o.height, o.maskSize ?? 1, o.sway ?? 1) }, uMask: { value: o.mask ?? null },
    },
    vertexShader: /* glsl */`
      #include <common>
      #include <shadowmap_pars_vertex>
      attribute vec4 aSeed;
      uniform vec4 uAtmoMisc; uniform sampler2D uNoise; uniform sampler2D uMask; uniform vec4 uField;
      varying vec2 vBl; varying float vThin; varying vec3 vRel; varying vec2 vVar; varying float vMac;
      ${WRAP}
      ${o.shape ?? "float floorY(vec2 p) { return 0.0; } float grow(vec2 p) { return 1.0; }"}
      void main() {
        vec2 at = wrapAround(aSeed.xy, uField.x);
        float d = distance(cameraPosition.xz, at), reach = uField.x * 0.5;
        float s = uField.y * (0.62 + 0.76 * aSeed.w) * grow(at);
        ${o.mask ? "s *= 1.0 - texture2D(uMask, at / uField.z + 0.5).r;" : ""}
        s *= 0.72 + 0.6 * texture2D(uNoise, at * 0.021).r;
        float fade = 1.0 - smoothstep(reach * 0.62, reach * 0.97, d + aSeed.z * reach * 0.12);
        float a = aSeed.z * 6.283; vec3 p = position;
        p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
        float tall = p.y;
        p.y *= s * fade; p.xz *= ${o.picture ? "s" : "0.16 + 0.95 * s"};
        if (s < uField.y * 0.12) p *= 0.0;
        vThin = smoothstep(14.0, 60.0, d);
        float t = uAtmoMisc.z;
        float wave = texture2D(uNoise, at * 0.012 - vec2(t * 0.045, t * 0.02)).r;
        float bend = (wave - 0.28) * 1.15 * uAtmoMisc.w * uField.w * tall * tall * s;
        p.x += bend * 0.62; p.z += bend * 0.28; p.y -= bend * bend * 0.35;
        vec4 worldPosition = vec4(vec3(at.x, floorY(at), at.y) + p, 1.0);
        vBl = uv; vVar = aSeed.zw; vRel = worldPosition.xyz - cameraPosition;
        vMac = texture2D(uNoise, at * 0.019 + 0.3).r + wave * 0.35;
        vec3 transformedNormal = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
        #include <shadowmap_vertex>
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }`,
    fragmentShader: /* glsl */`
      #include <common>
      #include <packing>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      ${ATMO_GLSL}
      uniform vec3 uRoot; uniform vec3 uTip; uniform vec3 uDry; uniform sampler2D uBlades;
      varying vec2 vBl; varying float vThin; varying vec3 vRel; varying vec2 vVar; varying float vMac;
      void main() {
        vec4 bl = texture2D(uBlades, vBl);
        // De lejos el mipmap adelgaza las briznas: se afloja el recorte para conservar el manto.
        if (bl.a < mix(0.45, 0.2, vThin)) discard;
        float vT = vBl.y;
        ${o.picture ? "vec3 col = bl.rgb * (0.85 + 0.3 * vVar.x);" : `vec3 tip = mix(uTip, uDry, clamp(vVar.y * 0.5 + (vMac - 0.62) * 0.9, 0.0, 1.0));
        vec3 col = mix(uRoot, tip, smoothstep(0.0, 0.85, vT)) * (0.8 + 0.3 * vVar.x) * (0.62 + 0.6 * bl.r);`}
        float ao = 0.5 + 0.5 * smoothstep(0.0, 0.6, vT);
        vec3 sunny = uAtmoSunColor * getShadowMask();
        if (uWater.w > 0.5) sunny *= waterLight(vRel + cameraPosition, length(vRel)); else sunny *= atmoCloudShade(vRel.xz + cameraPosition.xz);
        float back = pow(max(dot(normalize(vRel), uAtmoSun), 0.0), 5.0) * vT * vT;
        vec3 light = uAmbSky * ao + sunny * ao * (1.15 * max(uAtmoSun.y, 0.16) + 0.22 + back * 2.6);
        gl_FragColor = vec4(atmoApply(col * light, vRel), 1.0);
      }`,
  }));
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

export interface MotesOptions {
  count: number;
  /** Caja que viaja con la cámara. */
  size: number;
  colors: THREE.ColorRepresentation[];
  /** Diámetro en metros. */
  scale: number;
  opacity: number;
  /** Deriva constante (m/s) y amplitud del vaivén. */
  drift?: [number, number, number];
  wander?: number;
  /** 0 = fijo · 1 = parpadeo de luciérnaga */
  blink?: number;
  /** Altura mínima y máxima absolutas (luciérnagas a ras de suelo). */
  band?: [number, number];
  /** Aro en vez de punto: burbujas. */
  ring?: boolean;
  additive?: boolean;
  /** Multiplica el color: > 1 enciende el resplandor. */
  gain?: number;
  /** Copos enormes de niebla: sin tope de tamaño y borrados cerca de la cámara. */
  far?: boolean;
}

export function motes(o: MotesOptions): THREE.Points {
  const seeds = new Float32Array(o.count * 4), colors = new Float32Array(o.count * 3), c = new THREE.Color();
  for (let i = 0; i < o.count; i++) {
    seeds.set([Math.random() * o.size, Math.random() * o.size, Math.random() * o.size, Math.random()], i * 4);
    c.set(o.colors[i % o.colors.length]).multiplyScalar(o.gain ?? 1).toArray(colors, i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(o.count * 3), 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const drift = o.drift ?? [0, 0, 0], band = o.band ?? [0, 0];
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexColors: true, blending: o.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: {
      ...ATMO, uBox: { value: new THREE.Vector4(o.size, o.scale, o.wander ?? 0, o.blink ?? 0) },
      uDrift: { value: new THREE.Vector3(...drift) }, uBand: { value: new THREE.Vector2(...band) }, uOpacity: { value: o.opacity }, uPx: { value: 1 },
    },
    vertexShader: /* glsl */`
      attribute vec4 aSeed; uniform vec4 uBox; uniform vec3 uDrift; uniform vec2 uBand; uniform float uOpacity; uniform float uPx;
      uniform vec4 uAtmoMisc; varying vec4 vCol;
      void main() {
        float t = uAtmoMisc.z, h = aSeed.w;
        vec3 p = aSeed.xyz + uDrift * t * (0.6 + 0.8 * h);
        p += uBox.z * vec3(sin(t * 0.55 + h * 61.0) + 0.4 * sin(t * 1.3 + h * 23.0), sin(t * 0.7 + h * 37.0) * 0.6, cos(t * 0.47 + h * 47.0) + 0.4 * cos(t * 1.1 + h * 11.0));
        p += floor((cameraPosition - p) / uBox.x + 0.5) * uBox.x;
        if (uBand.y > uBand.x) p.y = mix(uBand.x, uBand.y, fract(aSeed.y / uBox.x + h)) + sin(t * 0.9 + h * 40.0) * 0.4;
        float d = distance(p, cameraPosition), glow = mix(1.0, pow(0.5 + 0.5 * sin(t * (1.1 + h * 1.6) + h * 90.0), 3.0), uBox.w);
        vCol = vec4(color, uOpacity * glow * smoothstep(uBox.x * 0.5, uBox.x * 0.3, d) * ${o.far ? "smoothstep(5.0, 26.0, d)" : "smoothstep(0.4, 2.2, d)"});
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(uBox.y * (0.6 + 0.8 * fract(h * 7.3)) * uPx * projectionMatrix[1][1] / max(gl_Position.w, 0.1), 1.0, ${o.far ? "1.6" : "0.12"} * uPx);
      }`,
    fragmentShader: `varying vec4 vCol; void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float a = ${o.ring ? "smoothstep(1.0, 0.86, d) * (0.12 + 0.88 * smoothstep(0.55, 0.92, d)) + smoothstep(0.24, 0.0, distance(gl_PointCoord, vec2(0.34, 0.32)) * 2.0)" : "exp(-d * d * 5.0) - 0.0067"};
      gl_FragColor = vec4(vCol.rgb, clamp(a, 0.0, 1.0) * vCol.a);
    }`,
  }));
  // La altura del lienzo en píxeles, no la ventana: el tamaño sigue siendo en metros.
  points.onBeforeRender = (renderer) => {
    const target = renderer.getRenderTarget();
    (points.material as THREE.ShaderMaterial).uniforms.uPx.value = (target?.height ?? renderer.domElement.height) * 0.5;
  };
  points.frustumCulled = false;
  points.renderOrder = 4;
  return points;
}

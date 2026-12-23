// sky.ts — Bóveda: cielo con cirros, luna, vía láctea y, arriba del todo, la Tierra curva.

import * as THREE from "three";
import { AIR, AIR_GLSL, mood } from "./air";
import { makeRng, noiseTextures } from "./noise";

/** Cielo sin detalle, para el reflejo del lago y el fondo de las nubes. */
export const SKY_GLSL = /* glsl */`
vec3 skyBase(vec3 d) {
  float y = max(d.y, 0.0);
  vec3 c = mix(airHaze(d), uAirZenith, 1.0 - exp(-y * (3.6 + uAirMisc.y * 9.0)));
  float s = max(dot(d, uAirSun), 0.0);
  return c + uAirGlow * pow(s, 60.0) * 0.5 * uAirFog.w;
}`;

const FRAG = /* glsl */`
uniform sampler2D uNoise; uniform vec3 uMoon; uniform float uDip;
varying vec3 vDir;
${AIR_GLSL}
${SKY_GLSL}
float n2(vec2 p) { return texture2D(uNoise, p).r; }
vec3 planet(vec3 d, vec3 sky) {
  float k = 1.0 + uDip, b = d.y * k, disc = b * b - (k * k - 1.0);
  float dip = acos(1.0 / k), above = asin(clamp(d.y, -1.0, 1.0)) + dip;
  float toSun = dot(normalize(d.xz + 1e-5), normalize(uAirSun.xz));
  float day = smoothstep(-0.5, 0.75, toSun * 0.6 + uAirSun.y * 2.4 + 0.25);
  vec3 air = uAirHorizon * (0.35 + 1.2 * day);
  if (disc < 0.0 || b > 0.0) {
    // Limbo: una línea finísima y el azul que se deshace en negro.
    float a = max(above, 0.0);
    vec3 c = sky * smoothstep(0.0, 0.05, a);
    c += air * (exp(-a * 34.0) * 0.95 + exp(-a * 190.0) * 1.1);
    c += uAirGlow * pow(max(dot(d, uAirSun), 0.0), 90.0) * exp(-a * 22.0) * 1.6;
    return c;
  }
  float t = -b - sqrt(disc);
  vec3 p = vec3(0.0, k, 0.0) + d * t;
  vec2 q = p.xz * 2.6 + vec2(uAirMisc.x * 0.00035, 0.13);
  float land = n2(q * 0.55) * 0.72 + n2(q * 2.3 + 0.3) * 0.28;
  float coast = smoothstep(0.545, 0.56, land);
  vec3 sea = mix(vec3(0.006, 0.035, 0.1), vec3(0.012, 0.12, 0.17), smoothstep(0.49, 0.55, land));
  float relief = n2(q * 7.0) * 0.6 + texture2D(uNoise, q * 19.0).g * 0.4;
  vec3 ground = mix(mix(vec3(0.05, 0.09, 0.035), vec3(0.3, 0.2, 0.1), smoothstep(0.35, 0.65, n2(q * 1.7 + 0.6))), vec3(0.42, 0.38, 0.33), smoothstep(0.6, 0.85, relief));
  vec3 c = mix(sea, ground * (0.5 + relief), coast);
  // Nubes en remolino: el ruido se dobla sobre sí mismo.
  vec2 w = vec2(n2(q * 0.9 + 0.1), n2(q * 0.9 + 0.57)) - 0.5;
  vec2 cq = q * 1.5 + w * 0.55 + uAirMisc.x * 0.0002;
  float cl = n2(cq) * 0.55 + n2(cq * 2.9 + w) * 0.28 + texture2D(uNoise, cq * 7.7 + w * 1.4).r * 0.17;
  float cloud = smoothstep(0.46, 0.72, cl);
  float shade = smoothstep(0.46, 0.72, n2(cq - normalize(uAirSun.xz) * 0.02) * 0.55 + n2(cq * 2.9 + w - normalize(uAirSun.xz) * 0.03) * 0.28 + 0.085);
  c *= 1.0 - shade * 0.45 * (1.0 - cloud);
  c = mix(c, vec3(0.82, 0.86, 0.92) * (1.0 - 0.35 * smoothstep(0.6, 0.9, cl)), cloud * 0.92);
  float sun = smoothstep(-0.06, 0.3, dot(normalize(p), uAirSun) + toSun * 0.06);
  vec3 h = normalize(uAirSun - d);
  float spec = pow(max(dot(normalize(p), h), 0.0), 500.0) * (1.0 - coast * 0.8) * (1.0 - cloud * 0.8);
  vec3 lit = c * (uAirKeyColor * sun * 0.5 + uAmbSky * 0.25) + uAirKeyColor * spec * 0.08 * sun;
  float cities = smoothstep(0.7, 0.86, texture2D(uNoise, q * 23.0).g) * smoothstep(0.45, 0.62, n2(q * 5.0)) * coast * (1.0 - cloud);
  lit += vec3(1.0, 0.62, 0.25) * cities * (1.0 - smoothstep(0.0, 0.25, sun)) * 0.9;
  float graze = pow(1.0 - clamp(dot(-d, normalize(p)), 0.0, 1.0), 3.2);
  return mix(lit, air * 0.9, clamp(graze * 1.05 + 0.06, 0.0, 1.0));
}
void main() {
  vec3 d = normalize(vDir);
  vec3 c = skyBase(d);
  float s = max(dot(d, uAirSun), 0.0), hz = smoothstep(0.0, 0.14, d.y);
  if (d.y > 0.0 && uAirMisc.y < 0.95) {
    // Cirros peinados por el viento de altura.
    vec2 uv = d.xz / (d.y + 0.16) * 0.12 + uAirMisc.x * vec2(0.0005, 0.0003);
    vec2 w = vec2(n2(uv * 1.3), n2(uv * 1.3 + 0.4)) - 0.5;
    float ci = smoothstep(0.42, 0.85, n2(uv * vec2(0.5, 1.9) + w * 0.22) * 0.65 + n2(uv * vec2(1.6, 6.0) + w * 0.5) * 0.35);
    vec3 lit = uAirHorizon * 0.55 + uAirKeyColor * (0.1 + 0.32 * pow(s, 6.0)) + uAirGlow * pow(s, 3.0) * 0.35;
    c = mix(c, lit, ci * hz * 0.5 * (1.0 - uAirMisc.y) * (1.0 - uAirMisc.z * 0.75));
  }
  if (uAirMisc.z > 0.01 && d.y > -0.2) {
    // Vía láctea: banda inclinada con polvo oscuro.
    vec3 axis = normalize(vec3(0.62, 0.42, 0.66));
    float band = dot(d, axis);
    vec3 e1 = normalize(cross(axis, vec3(0.0, 1.0, 0.0))), e2 = cross(e1, axis);
    vec2 mq = vec2(abs(atan(dot(d, e2), dot(d, e1))) * 0.8, band * 0.8);
    float body = exp(-band * band * 16.0), dust = n2(mq * 1.7) * 0.6 + n2(mq * 4.7 + 0.3) * 0.4;
    float grain = pow(texture2D(uNoise, mq * 5.0).g, 6.0);
    vec3 milky = mix(vec3(0.16, 0.2, 0.42), vec3(0.62, 0.45, 0.5), smoothstep(0.4, 0.7, n2(mq * 1.1 + 0.6)) * body);
    c += milky * body * (smoothstep(0.32, 0.68, dust) * 0.2 + grain * 0.08) * uAirMisc.z * smoothstep(-0.02, 0.22, d.y + uAirMisc.y * 0.2);
    float m = dot(d, uMoon), disc = smoothstep(0.99955, 0.99965, m);
    vec3 mr = normalize(cross(uMoon, vec3(0.0, 1.0, 0.0))), mu = cross(mr, uMoon);
    vec2 mo = vec2(dot(d, mr), dot(d, mu)) * 34.0;
    float round_ = sqrt(max(1.0 - dot(mo, mo), 0.0)), phase = smoothstep(-0.1, 0.35, dot(vec3(mo, round_), normalize(vec3(0.75, 0.25, 0.55))));
    float maria = 0.62 + 0.38 * smoothstep(0.38, 0.62, n2(mo * 0.11 + 0.21));
    c = mix(c, vec3(1.25, 1.22, 1.12) * maria * phase + uAirZenith * 0.4, disc * uAirMisc.z);
    c += vec3(0.4, 0.5, 0.75) * (pow(max(m, 0.0), 900.0) * 0.3 + pow(max(m, 0.0), 60.0) * 0.045) * uAirMisc.z * (1.0 - uAirMisc.y);
  }
  if (uAirMisc.y > 0.001) c = mix(c, planet(d, c), uAirMisc.y);
  // Disco del sol: nítido y con corona corta. Sin capas blancas alrededor.
  float below = mix(smoothstep(-0.03, 0.01, d.y), 1.0, smoothstep(0.5, 1.0, uAirMisc.y));
  float disc = smoothstep(0.99962, 0.99978, s) * below;
  c += uAirKeyColor * disc * (5.0 + uAirMisc.y * 6.0) + uAirGlow * pow(s, 1400.0) * 1.4 * below;
  gl_FragColor = vec4(max(c, 0.0), 1.0);
}`;

export class Sky {
  readonly group = new THREE.Group();
  private readonly material: THREE.ShaderMaterial;
  private readonly stars: THREE.ShaderMaterial;

  constructor() {
    this.material = new THREE.ShaderMaterial({
      uniforms: { ...AIR, uNoise: { value: noiseTextures().noise }, uMoon: { value: mood.moonDir }, uDip: { value: 0.004 } },
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 32), this.material);
    dome.renderOrder = -20;
    dome.frustumCulled = false;

    const rng = makeRng(77), N = 2600, pos = new Float32Array(N * 3), info = new Float32Array(N * 3);
    const v = new THREE.Vector3(), axis = new THREE.Vector3(0.62, 0.42, 0.66).normalize();
    for (let i = 0; i < N; i++) {
      v.set(rng() * 2 - 1, rng() * 1.25 - 0.25, rng() * 2 - 1).normalize();
      // Un tercio se agrupa en la banda de la galaxia.
      if (i % 3 === 0) v.addScaledVector(axis, -v.dot(axis) * (0.75 + rng() * 0.25)).normalize();
      v.multiplyScalar(980).toArray(pos, i * 3);
      info.set([rng() ** 7 * 2.6 + 0.75, rng() * 6.28, rng()], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute("aInfo", new THREE.BufferAttribute(info, 3));
    this.stars = new THREE.ShaderMaterial({
      uniforms: { ...AIR, uPixels: { value: 1 } },
      vertexShader: /* glsl */`
        attribute vec3 aInfo; uniform float uPixels; uniform vec4 uAirMisc; varying vec3 vCol;
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = max(aInfo.x * uPixels * 1.7, 1.3);
          float up = normalize(position).y;
          float air = 1.0 - uAirMisc.y;
          float tw = 1.0 - 0.45 * air * (0.5 + 0.5 * sin(uAirMisc.x * (1.6 + aInfo.z * 3.0) + aInfo.y));
          vec3 tint = mix(vec3(1.0, 0.78, 0.6), vec3(0.68, 0.82, 1.0), aInfo.z);
          vCol = tint * tw * (0.25 + aInfo.x * 0.75) * uAirMisc.z * smoothstep(mix(0.0, -0.17, uAirMisc.y), mix(0.3, -0.02, uAirMisc.y), up);
        }`,
      fragmentShader: "varying vec3 vCol; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vCol * exp(-d * d * 4.0) * (1.0 - smoothstep(0.8, 1.0, d)), 1.0); }",
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    });
    const points = new THREE.Points(geometry, this.stars);
    points.renderOrder = -19;
    points.frustumCulled = false;
    this.group.add(dome, points);
  }

  update(eye: THREE.Vector3, pixels: number): void {
    this.group.position.copy(eye);
    this.group.children[1].visible = mood.stars > 0.01;
    this.stars.uniforms.uPixels.value = pixels / 800;
    this.material.uniforms.uDip.value = 0.003 + 0.013 * THREE.MathUtils.smoothstep(eye.y, 590, 750);
  }
}

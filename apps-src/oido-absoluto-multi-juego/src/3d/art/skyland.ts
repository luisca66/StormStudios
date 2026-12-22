// skyland.ts — Las Nubes: cúmulos de sprites iluminados, arcoíris y brillos.

import * as THREE from "three";
import { ATMO, ATMO_GLSL, noiseTextures } from "./atmosphere";
import { makeRng } from "./flora";

export interface CloudSpot { part: string; position: THREE.Vector3; scale: number; rotation: number; tint: THREE.Color; off: number; spd: number }

/** Medidas de los cúmulos de Blender que sustituyen (semiejes en metros) y cuántos copos llevan. */
const SHAPE: Record<string, [number, number, number, number]> = {
  puff_small: [3.4, 2.2, 2.6, 9], puff_medium: [6, 3.4, 4.3, 14], puff_large: [8.4, 5.2, 6.6, 22], flat_long: [13, 2, 3.4, 18],
};

export interface CloudBank { mesh: THREE.Mesh; update(camera: THREE.Vector3): void }

export function cloudBank(spots: CloudSpot[]): CloudBank {
  const rng = makeRng(2026), puffs: { at: THREE.Vector3; size: number; rel: THREE.Vector3; seed: number; cloud: CloudSpot; d: number }[] = [];
  for (const cloud of spots) {
    const [a, h, b, n] = SHAPE[cloud.part] ?? SHAPE.puff_medium, cos = Math.cos(cloud.rotation), sin = Math.sin(cloud.rotation);
    for (let i = 0; i < n; i++) {
      // Base plana y cima abombada: los copos grandes quedan al centro.
      const u = (rng() * 2 - 1) * 0.92, w = (rng() * 2 - 1) * Math.sqrt(1 - u * u) * 0.85, dome = Math.sqrt(Math.max(0, 1 - u * u - w * w));
      const y = rng() * dome, size = (0.42 + 0.5 * dome) * h * 1.5 * (0.8 + rng() * 0.4);
      const x = u * a, z = w * b;
      const at = new THREE.Vector3((x * cos + z * sin) * cloud.scale, (y * h * 1.35 + size * 0.42) * cloud.scale, (-x * sin + z * cos) * cloud.scale).add(cloud.position);
      puffs.push({ at, size: size * cloud.scale, rel: new THREE.Vector3((u * cos + w * sin) * 0.9, y * 1.5 - 0.42, (-u * sin + w * cos) * 0.9), seed: rng(), cloud, d: 0 });
    }
  }
  const quad = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry();
  g.index = quad.index; g.setAttribute("position", quad.getAttribute("position"));
  const place = new THREE.InstancedBufferAttribute(new Float32Array(puffs.length * 4), 4), rel = new THREE.InstancedBufferAttribute(new Float32Array(puffs.length * 4), 4), tint = new THREE.InstancedBufferAttribute(new Float32Array(puffs.length * 4), 4);
  g.setAttribute("aPlace", place); g.setAttribute("aRel", rel); g.setAttribute("aTint", tint);
  g.instanceCount = puffs.length;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...ATMO, uNoise: { value: noiseTextures().noise } },
    vertexShader: /* glsl */`
      attribute vec4 aPlace; attribute vec4 aRel; attribute vec4 aTint; uniform vec4 uAtmoMisc;
      varying vec2 vQ; varying vec3 vRel; varying vec4 vC; varying vec4 vT; varying mat3 vB;
      void main() {
        float t = uAtmoMisc.z, off = aTint.w * 6.283, spd = 0.35;
        vec3 at = aPlace.xyz + vec3(sin(t * spd * 0.12 + off) * 4.0, sin(t * spd * 0.25 + off * 1.3), cos(t * spd * 0.09 + off * 0.8) * 4.0);
        vec3 f = normalize(cameraPosition - at), r = normalize(cross(vec3(0.0, 1.0, 0.0), f)), u = cross(f, r);
        float sp = aRel.w * 6.283 + sin(t * 0.05 + aRel.w * 20.0) * 0.12; vQ = position.xy;
        vec2 q = mat2(cos(sp), sin(sp), -sin(sp), cos(sp)) * position.xy;
        vec3 w = at + (r * q.x + u * q.y) * aPlace.w;
        vB = mat3(r * cos(sp) + u * sin(sp), u * cos(sp) - r * sin(sp), f);
        vRel = w - cameraPosition; vC = aRel; vT = aTint;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        // De muy cerca se disuelve: se atraviesa la nube sin ver tarjetas.
        vT.w = smoothstep(aPlace.w * 0.25, aPlace.w * 1.3, distance(cameraPosition, at));
      }`,
    fragmentShader: /* glsl */`
      ${ATMO_GLSL}
      uniform sampler2D uNoise; varying vec2 vQ; varying vec3 vRel; varying vec4 vC; varying vec4 vT; varying mat3 vB;
      void main() {
        float r = length(vQ); if (r > 1.0) discard;
        vec2 uv = vQ * 0.17 + vC.w * 7.0; float n = texture2D(uNoise, uv).r * 0.62 + texture2D(uNoise, uv * 2.9 + 0.3).r * 0.38;
        float a = smoothstep(0.04, 0.8, (1.0 - r) * 1.15 + (n - 0.52) * 1.1) * vT.w; if (a < 0.01) discard;
        vec3 bump = vec3(vQ * 1.1 + (vec2(texture2D(uNoise, uv + vec2(0.012, 0.0)).r, texture2D(uNoise, uv + vec2(0.0, 0.012)).r) - texture2D(uNoise, uv).r) * -5.0, sqrt(max(0.0, 1.0 - r * r)) + 0.2);
        vec3 nor = normalize(vB * bump * 0.75 + vC.xyz * 1.15);
        float wrap = clamp(dot(nor, uAtmoSun) * 0.5 + 0.5, 0.0, 1.0), up = nor.y * 0.5 + 0.5;
        float s = max(dot(normalize(vRel), uAtmoSun), 0.0);
        vec3 shade = mix(uAtmoZenith * 0.75 + uAtmoHorizon * 0.24, uAtmoHorizon * 0.95, up);
        vec3 col = shade * vT.rgb + uAtmoSunColor * vT.rgb * pow(wrap, 1.7) * 0.92 + uAtmoSunColor * pow(s, 7.0) * (1.0 - a * 0.65) * 0.5;
        gl_FragColor = vec4(atmoApply(col, vRel), a * 0.94);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  const last = new THREE.Vector3(1e9, 0, 0);
  return {
    mesh,
    update(camera) {
      if (last.distanceToSquared(camera) < 1.4) return; // el orden solo cambia al moverse
      last.copy(camera);
      for (const p of puffs) p.d = p.at.distanceToSquared(camera);
      puffs.sort((x, y) => y.d - x.d);
      puffs.forEach((p, i) => {
        place.setXYZW(i, p.at.x, p.at.y, p.at.z, p.size);
        rel.setXYZW(i, p.rel.x, p.rel.y, p.rel.z, p.seed);
        tint.setXYZW(i, p.cloud.tint.r, p.cloud.tint.g, p.cloud.tint.b, p.cloud.off / 6.283);
      });
      place.needsUpdate = rel.needsUpdate = tint.needsUpdate = true;
    },
  };
}

/** Arcoíris: un arco de luz con el espectro continuo y los pies disueltos en la nube. */
export function rainbow(position: THREE.Vector3, radius: number, yaw: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(radius * 0.8, radius * 1.06, 96, 1, 0, Math.PI), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...ATMO, uR: { value: radius } },
    vertexShader: "varying vec3 vP; varying vec3 vRel; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `${ATMO_GLSL} uniform float uR; varying vec3 vP; varying vec3 vRel;
      void main() {
        float t = (length(vP.xy) / uR - 0.8) / 0.26;
        vec3 c = clamp(abs(mod((1.0 - t) * 0.8 * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
        float a = smoothstep(0.0, 0.18, t) * smoothstep(1.0, 0.82, t) * smoothstep(0.02, 0.4, vP.y / uR);
        gl_FragColor = vec4(c * c * a * 0.5 * (1.0 - atmoFogAmount(vRel)) * smoothstep(8.0, 40.0, length(vRel)), 1.0);
      }`,
  }));
  mesh.position.copy(position);
  mesh.rotation.y = yaw;
  mesh.renderOrder = 1;
  return mesh;
}

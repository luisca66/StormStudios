// steam.ts — Vapor: purgas de los cilindros a los lados de la cabina y el penacho del tren
// que se cruza. Partículas en CPU (son pocas) con luz y contraluz del mismo cielo.

import * as THREE from "three";
import { ATMO, ATMO_GLSL, noiseTextures } from "./atmosphere";

const COUNT = 150;

export class Steam {
  private readonly points: THREE.Points;
  private readonly position = new Float32Array(COUNT * 3);
  private readonly look = new Float32Array(COUNT * 3); // tamaño, alfa, semilla
  private readonly velocity = new Float32Array(COUNT * 3);
  private readonly life = new Float32Array(COUNT);
  private readonly span = new Float32Array(COUNT);
  private readonly growth = new Float32Array(COUNT * 2);
  private next = 0;
  private own = 0;
  private other = 0;
  private side = 1;
  private readonly tmp = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(this.position, 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute("aLook", new THREE.BufferAttribute(this.look, 3).setUsage(THREE.DynamicDrawUsage));
    this.points = new THREE.Points(geometry, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...ATMO, uNoise: { value: noiseTextures().noise } },
      vertexShader: /* glsl */`
        attribute vec3 aLook; varying float vA; varying float vS; varying vec3 vRel;
        void main() {
          vA = aLook.y; vS = aLook.z; vRel = position - cameraPosition;
          vec4 mv = viewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = min(aLook.x * projectionMatrix[1][1] * 420.0 / max(-mv.z, 0.4), 620.0);
        }`,
      fragmentShader: `${ATMO_GLSL}
        uniform sampler2D uNoise; varying float vA; varying float vS; varying vec3 vRel;
        void main() {
          if (vA < 0.004) discard;
          vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0;
          float n = texture2D(uNoise, gl_PointCoord * 0.34 + vS).r * 0.7 + texture2D(uNoise, gl_PointCoord * 0.9 + vS * 3.0).r * 0.3;
          float a = smoothstep(1.0, 0.1, r + (n - 0.5) * 0.9) * vA;
          float back = pow(max(dot(normalize(vRel), uAtmoSun), 0.0), 4.0);
          vec3 c = uAmbSky * (0.95 + 0.35 * -q.y) + uAtmoSunColor * (0.42 + 0.5 * n - q.y * 0.4 + back * 1.4);
          gl_FragColor = vec4(atmoApply(c, vRel), a);
        }`,
    }));
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
    scene.add(this.points);
  }

  reset(): void { this.life.fill(0); this.span.fill(1); this.look.fill(0); }

  private emit(p: THREE.Vector3, vx: number, vy: number, vz: number, span: number, from: number, to: number): void {
    const i = this.next = (this.next + 1) % COUNT;
    this.position.set([p.x, p.y, p.z], i * 3);
    this.velocity.set([vx, vy, vz], i * 3);
    this.life[i] = this.span[i] = span;
    this.growth[i * 2] = from; this.growth[i * 2 + 1] = to;
    this.look[i * 3 + 2] = Math.random();
  }

  update(dt: number, train: THREE.Object3D, speed: number, chimney: THREE.Vector3 | null): void {
    this.forward.set(0, 0, -1).applyQuaternion(train.quaternion);
    // Purga propia: golpes al ritmo de la rueda, bajos y a los lados para no tapar la vía.
    this.own += dt * (0.7 + speed * 0.16);
    if (this.own > 1) {
      this.own = 0;
      this.side = -this.side;
      for (let k = 0; k < 2; k++) {
        this.tmp.set(this.side * (2.5 + Math.random() * 0.3), 0.55, -5.5 - Math.random()).applyMatrix4(train.matrixWorld);
        const out = this.side * (1.5 + Math.random());
        this.emit(this.tmp, -this.forward.z * out + this.forward.x * speed * 0.55, 0.45 + Math.random() * 0.4, this.forward.x * out + this.forward.z * speed * 0.55, 1.5, 0.5, 2.6);
      }
    }
    if (chimney) {
      this.other += dt * 9;
      while (this.other > 1) {
        this.other -= 1;
        this.emit(chimney, (Math.random() - 0.5) * 1.2 - this.forward.x * 6, 4.2 + Math.random() * 1.5, (Math.random() - 0.5) * 1.2 - this.forward.z * 6, 3.6, 1.4, 9);
      }
    }
    for (let i = 0; i < COUNT; i++) {
      if (this.life[i] <= 0) { this.look[i * 3 + 1] = 0; continue; }
      this.life[i] -= dt;
      const t = 1 - Math.max(0, this.life[i]) / this.span[i], o = i * 3, drag = Math.exp(-0.9 * dt);
      for (let a = 0; a < 3; a++) { this.position[o + a] += this.velocity[o + a] * dt; this.velocity[o + a] *= drag; }
      this.look[o] = this.growth[i * 2] + (this.growth[i * 2 + 1] - this.growth[i * 2]) * Math.sqrt(t);
      this.look[o + 1] = Math.sin(Math.min(1, t * 6) * Math.PI / 2) * (1 - t) * (1 - t) * 0.42;
    }
    this.points.geometry.getAttribute("position").needsUpdate = true;
    this.points.geometry.getAttribute("aLook").needsUpdate = true;
  }
}

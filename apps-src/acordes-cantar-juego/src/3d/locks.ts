// locks.ts — Esclusas de viento: un iris de aire que gira en cada frontera y se abre desde el centro.

import * as THREE from "three";
import { AIR, AIR_GLSL, NEAR_LAYER } from "./art/air";
import { noiseTextures } from "./art/noise";

const RADIUS = 125;

export class Locks {
  readonly group = new THREE.Group();
  private readonly items = new Map<number, { mesh: THREE.Mesh; open: { value: number }; target: number }>();
  constructor() {
    for (const boundary of [1, 2, 3, 4]) {
      const open = { value: 0 };
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(RADIUS, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { ...AIR, uNoise: { value: noiseTextures().noise }, uOpen: open },
        vertexShader: "varying vec3 vP; varying vec3 vW; void main() { vP = position; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }",
        fragmentShader: /* glsl */`
          varying vec3 vP; varying vec3 vW; uniform sampler2D uNoise; uniform float uOpen; ${AIR_GLSL}
          void main() {
            float r = length(vP.xz) / ${RADIUS.toFixed(1)}, a = atan(vP.z, vP.x) / 6.2831853, t = uAirMisc.x;
            // Hebras de viento enrolladas en espiral.
            float swirl = a + log(r + 0.05) * 0.34;
            float n = texture2D(uNoise, vec2(swirl * 3.0 - t * 0.012, r * 0.55 + t * 0.006)).r * 0.55 + texture2D(uNoise, vec2(swirl * 9.0 - t * 0.03, r * 1.4)).r * 0.45;
            float thread = pow(max(1.0 - abs(n - 0.5) * 7.0, 0.0), 2.0) + smoothstep(0.52, 0.8, n) * 0.35;
            float hole = uOpen * 1.15, iris = smoothstep(hole, hole + 0.16, r);
            float edge = exp(-pow((r - hole - 0.05) * 16.0, 2.0)) * uOpen * (1.0 - smoothstep(0.75, 1.0, uOpen));
            float fade = smoothstep(1.0, 0.62, r) * smoothstep(1.0, 16.0, abs(vW.y - cameraPosition.y));
            vec3 tint = uAirKeyColor * 0.14 + uAmbSky * 0.4 + vec3(0.02, 0.05, 0.09);
            gl_FragColor = vec4((tint * thread * iris + vec3(1.5, 0.85, 0.38) * edge) * fade, 1.0);
          }`,
      }));
      mesh.position.y = 150 * boundary; mesh.layers.set(NEAR_LAYER); mesh.renderOrder = 4;
      this.group.add(mesh); this.items.set(boundary, { mesh, open, target: 0 });
    }
  }
  setOpen(boundary: number, open: boolean): void { const l = this.items.get(boundary); if (l) l.target = open ? 1 : 0; }
  update(dt: number, eyeY: number): void {
    for (const l of this.items.values()) {
      l.open.value += THREE.MathUtils.clamp(l.target - l.open.value, -dt * 0.5, dt * 0.42);
      l.mesh.visible = l.open.value < 0.995 && Math.abs(l.mesh.position.y - eyeY) < 160;
    }
  }
}

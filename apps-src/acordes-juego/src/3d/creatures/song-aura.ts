// song-aura.ts — Lo que distingue a una criatura que canta: una aureola tenue y, cuando suena su
// acorde, ondas finísimas que se abren en el agua. Al apuntarle aparece un aro de enfoque.

import * as THREE from "three";
import { WATER } from "../art/water";

const plane = new THREE.PlaneGeometry(2, 2);

export class SongAura {
  readonly mesh: THREE.Mesh;
  private u: { uSong: { value: number }; uFocus: { value: number }; uLife: { value: number }; uListen: { value: number } };
  focus = false;
  private wave = 9;

  constructor(color: number, radius: number) {
    const material = new THREE.ShaderMaterial({
      // Sin prueba de profundidad: el plano no debe «rebanar» a los animales grandes.
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: { ...WATER, uColor: { value: new THREE.Color(color) }, uSize: { value: radius * 3.4 }, uSong: { value: 9 }, uFocus: { value: 0 }, uLife: { value: 0 }, uListen: { value: 0 } },
      vertexShader: `uniform float uSize; varying vec2 vP; varying float vD; void main() { vP = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vD = length(mv.xyz); mv.xy += position.xy * uSize; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vP; varying float vD; uniform vec3 uColor; uniform vec4 uWMisc; uniform float uSong, uFocus, uLife, uListen;
        float line(float r, float at, float w) { return smoothstep(w, 0.0, abs(r - at)); }
        void main() { float r = length(vP), a = atan(vP.y, vP.x); if (r > 1.0) discard;
          // Grosor en píxeles de pantalla: la línea es igual de fina de cerca que de lejos.
          float w = fwidth(r) * 1.35, c = pow(max(1.0 - r, 0.0), 3.0) * (0.09 + 0.03 * sin(uWMisc.x * 1.6)) * (1.0 + uListen);
          for (int i = 0; i < 4; i++) { float k = uSong - float(i) * 0.16; if (k > 0.0 && k < 1.5) c += line(r, 0.16 + k * 0.56, w) * pow(1.0 - k / 1.5, 1.5) * 0.95; }
          float turn = a + uWMisc.x * 0.35, dash = smoothstep(0.1, 0.16, abs(fract(turn / 1.5708) - 0.5));
          c += line(r, 0.43 - 0.03 * uFocus, w) * dash * uFocus * 0.9 + line(r, 0.4, w) * uListen * 0.4;
          gl_FragColor = vec4(uColor * c * uLife * exp(-vD * 0.016), 1.0); }`,
    });
    this.mesh = new THREE.Mesh(plane, material);
    this.mesh.renderOrder = 3;
    this.mesh.frustumCulled = false;
    this.u = material.uniforms as unknown as typeof this.u;
  }

  sing(): void { this.wave = 0; }

  update(dt: number, listening: boolean, alive: boolean): void {
    const ease = 1 - Math.exp(-dt * 7);
    this.wave += dt;
    this.u.uSong.value = this.wave;
    this.u.uFocus.value += ((this.focus && alive ? 1 : 0) - this.u.uFocus.value) * ease;
    this.u.uListen.value += ((listening ? 1 : 0) - this.u.uListen.value) * ease;
    this.u.uLife.value += ((alive ? 1 : 0) - this.u.uLife.value) * (1 - Math.exp(-dt * 2.5));
  }
}

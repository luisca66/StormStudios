// Hornea sombreadores en cubos de textura: mucho detalle una sola vez, casi gratis en cada cuadro.

import * as THREE from "three";
import { NOISE } from "./glsl.js";

const VERT = /* glsl */`
uniform int uFace; varying vec3 vDir;
void main() {
    float s = position.x, t = position.y;
    vDir = uFace == 0 ? vec3(1.0, -t, -s) : uFace == 1 ? vec3(-1.0, -t, s) : uFace == 2 ? vec3(s, 1.0, t)
         : uFace == 3 ? vec3(s, -1.0, -t) : uFace == 4 ? vec3(s, -t, 1.0) : vec3(-s, -t, -1.0);
    gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false;
const scene = new THREE.Scene();
scene.add(quad);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export function bakeMaterial(body, uniforms = {}) {
    return new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: `varying vec3 vDir;\n${NOISE}\n${body}`,
        uniforms: { uZero: { value: 0 }, uFace: { value: 0 }, uPass: { value: 0 }, ...uniforms }, depthTest: false, depthWrite: false, toneMapped: false,
    });
}

/** Dibuja un cubo cara por cara (un `yield` por cara, para repartir el trabajo entre cuadros). */
export function* cubeSteps(renderer, material, size, { half = false, pass = 0 } = {}) {
    const target = new THREE.WebGLCubeRenderTarget(size, {
        type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
    });
    target.texture.anisotropy = 4;
    for (let face = 0; face < 6; face++) {
        // Los mipmaps se generan una sola vez, con la última cara.
        target.texture.generateMipmaps = face === 5;
        material.uniforms.uFace.value = face;
        material.uniformsNeedUpdate = true;
        renderer.setRenderTarget(target, face);
        // El trabajo repartido convive con el dibujo: material, pase y destino se fijan en cada cara.
        quad.material = material;
        material.uniforms.uPass.value = pass;
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        yield;
    }
    return target;
}

/** Ejecuta un generador hasta el final y devuelve su resultado. */
export function runNow(steps) { let r; do r = steps.next(); while (!r.done); return r.value; }

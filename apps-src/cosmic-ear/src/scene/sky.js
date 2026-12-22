// Cielo de cada sistema: nebulosa horneada, estrellas que titilan y un sol con corona.

import * as THREE from "three";
import { bakeMaterial, cubeSteps } from "./baker.js";

// Cuatro sistemas: fondo, gas frío, gas cálido, filo brillante y color del sol.
export const SYSTEMS = [
    { deep: "#0a0718", cool: "#382b68", warm: "#b4562e", rim: "#ffc27a", sun: "#ffdcae", dir: [0.62, 0.3, -0.72] },
    { deep: "#040d16", cool: "#0f4a5c", warm: "#8a3a58", rim: "#f2a98c", sun: "#ffe6c8", dir: [-0.7, 0.34, -0.62] },
    { deep: "#0a0510", cool: "#5a1f55", warm: "#2c4f95", rim: "#e6b8ff", sun: "#ffd9d0", dir: [0.45, 0.42, -0.79] },
    { deep: "#050d0b", cool: "#17503f", warm: "#8f6a22", rim: "#ffe39a", sun: "#fff0c4", dir: [-0.5, 0.26, -0.83] },
];

const NEBULA = /* glsl */`
uniform vec3 uDeep; uniform vec3 uCool; uniform vec3 uWarm; uniform vec3 uRim; uniform vec3 uSeed; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uAxis;
void main() {
    vec3 d = normalize(vDir), q = d * 1.35 + uSeed;
    vec3 w = warp(q, 5);
    float lat = dot(d, uAxis) + w.x * 0.32;
    float band = exp(-lat * lat * 7.0);
    float gas = fbm(q * 1.5 + w * 2.1, 9) * 0.5 + 0.5;
    float gas2 = fbm(q * 2.3 - w * 1.7 + 9.0, 8) * 0.5 + 0.5;
    float fil = ridge(q * 1.7 + w * 1.5, 8);
    float dust = smoothstep(0.42, 0.72, fbm(q * 2.6 + w * 2.6 + 20.0, 9) * 0.5 + 0.5 + band * 0.12);
    float den = smoothstep(0.38, 0.86, gas) * (0.22 + 0.95 * band);
    float den2 = smoothstep(0.42, 0.9, gas2) * (0.12 + 0.95 * band);
    vec3 c = uDeep * (0.35 + 0.5 * gas);
    c += uCool * den * 0.95;
    c += uWarm * den2 * den * 2.2;
    c += uRim * pow(fil, 3.2) * den * 0.85;
    float near = max(dot(d, uSun), 0.0);
    c += uSunCol * (pow(near, 10.0) * 0.12 + pow(near, 60.0) * 0.22) * (0.5 + gas);
    c += mix(uCool, uWarm, gas2) * pow(near, 3.0) * den * 0.6;
    c *= 1.0 - dust * 0.82 * (0.35 + 0.65 * band);
    // Polvo de estrellas dentro de la franja.
    vec3 g = d * 260.0; float s = h13(floor(g));
    float r = length(fract(g) - 0.5);
    c += mix(uRim, vec3(1.0), 0.6) * smoothstep(0.994 - band * 0.022, 1.0, s) * smoothstep(0.5, 0.0, r) * (0.05 + 0.4 * band) * (1.0 - dust * 0.8);
    gl_FragColor = vec4(max(c, 0.0), 1.0);
}`;

const lin = (hex) => new THREE.Color(hex);

export class Sky {
    constructor(renderer, quality) {
        this.renderer = renderer;
        this.quality = quality;
        this.group = new THREE.Group();
        this.sunDirection = new THREE.Vector3();
        this.sunColor = new THREE.Color();
        this.pmrem = new THREE.PMREMGenerator(renderer);
        this.bake = bakeMaterial(NEBULA, {
            uDeep: { value: null }, uCool: { value: null }, uWarm: { value: null }, uRim: { value: null },
            uSeed: { value: new THREE.Vector3() }, uAxis: { value: new THREE.Vector3() }, uSun: { value: this.sunDirection }, uSunCol: { value: this.sunColor },
        });

        this.dome = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({
            side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { tSky: { value: null } },
            vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = (projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0)).xyww; }",
            fragmentShader: "uniform samplerCube tSky; varying vec3 vD; void main() { gl_FragColor = vec4(textureCube(tSky, vD).rgb, 1.0); }",
        }));
        this.dome.frustumCulled = false; this.dome.renderOrder = -10;
        this.stars = this.makeStars(3200);
        this.sun = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            uniforms: { uDir: { value: this.sunDirection }, uCol: { value: this.sunColor }, uTime: { value: 0 } },
            vertexShader: `uniform vec3 uDir; varying vec2 vUv; void main() { vUv = position.xy; vec4 v = viewMatrix * vec4(uDir * 100.0, 0.0); v.xy += position.xy * 30.0;
                gl_Position = projectionMatrix * vec4(v.xyz, 1.0); gl_Position.z = gl_Position.w * 0.999999; }`,
            fragmentShader: `uniform vec3 uCol; uniform float uTime; varying vec2 vUv; void main() {
                float r = length(vUv), a = atan(vUv.y, vUv.x);
                float ray = 0.6 + 0.25 * sin(a * 7.0 + uTime * 0.05) * sin(a * 3.0 - uTime * 0.03) + 0.15 * sin(a * 23.0 - uTime * 0.07);
                float disc = smoothstep(0.068, 0.055, r), corona = pow(max(0.0, 1.0 - r), 5.0) * 0.4 + 0.0022 * ray / (r * r + 0.004) * smoothstep(1.0, 0.2, r);
                gl_FragColor = vec4(mix(uCol, vec3(1.0, 0.96, 0.9), disc) * (disc * 6.0 + corona), 1.0); }`,
        }));
        this.sun.frustumCulled = false; this.sun.renderOrder = -8;
        this.group.add(this.dome, this.stars, this.sun);
    }

    makeStars(count) {
        const pos = new Float32Array(count * 3), col = new Float32Array(count * 4), v = new THREE.Vector3(), c = new THREE.Color();
        const tints = ["#cfdcff", "#ffffff", "#ffeccc", "#ffc890", "#a9c4ff", "#ffb7a0"];
        for (let i = 0; i < count; i++) {
            v.randomDirection().toArray(pos, i * 3);
            c.set(tints[Math.floor(Math.random() * tints.length)]).toArray(col, i * 4);
            col[i * 4 + 3] = Math.pow(Math.random(), 7);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        geo.setAttribute("aStar", new THREE.BufferAttribute(col, 4));
        const points = new THREE.Points(geo, new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
            vertexShader: `attribute vec4 aStar; uniform float uTime; uniform float uPx; varying vec3 vC; void main() {
                vec4 p = projectionMatrix * viewMatrix * vec4(position, 0.0); gl_Position = vec4(p.xy, p.w * 0.999999, p.w);
                float tw = 0.8 + 0.2 * sin(uTime * (1.0 + aStar.a * 3.0) + position.x * 90.0);
                gl_PointSize = (1.9 + aStar.a * 8.0) * uPx; vC = aStar.rgb * (0.2 + aStar.a * 2.8) * tw; }`,
            fragmentShader: `varying vec3 vC; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q);
                float a = exp(-r * r * 5.0) + 0.1 * max(0.0, 1.0 - abs(q.x * q.y) * 60.0) * (1.0 - r); gl_FragColor = vec4(vC * max(a, 0.0), 1.0); }`,
        }));
        points.frustumCulled = false; points.renderOrder = -9;
        return points;
    }

    /** Hornea la nebulosa del sistema `index` cara por cara; `apply()` la estrena. */
    *systemSteps(index) {
        const s = SYSTEMS[index % SYSTEMS.length], u = this.bake.uniforms, sun = new THREE.Vector3().fromArray(s.dir).normalize(), color = new THREE.Color(s.sun);
        // La franja de gas cruza el cielo por donde el jugador entra al sistema.
        const f = new THREE.Vector3(sun.x, 0, sun.z).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -THREE.MathUtils.degToRad(104)), r = new THREE.Vector3(-f.z, 0.42, f.x);
        u.uAxis.value.crossVectors(f, r).normalize();
        u.uSun.value = sun; u.uSunCol.value = color;
        for (const [k, v] of [["uDeep", s.deep], ["uCool", s.cool], ["uWarm", s.warm], ["uRim", s.rim]]) u[k].value = new THREE.Color(v);
        u.uSeed.value.set(index * 7.3 + 1.7, index * 3.1 + 0.4, index * 5.9);
        const cube = yield* cubeSteps(this.renderer, this.bake, this.quality.sky, { half: true });
        const env = this.pmrem.fromCubemap(cube.texture);
        this.pending = { cube, env, sun, color };
    }

    apply() {
        if (!this.pending) return;
        this.cube?.dispose(); this.env?.dispose();
        Object.assign(this, { cube: this.pending.cube, env: this.pending.env });
        this.sunDirection.copy(this.pending.sun); this.sunColor.copy(this.pending.color);
        this.dome.material.uniforms.tSky.value = this.cube.texture;
        this.pending = null;
    }

    update(time, pixelRatio) {
        this.stars.material.uniforms.uTime.value = time;
        this.stars.material.uniforms.uPx.value = pixelRatio;
        this.sun.material.uniforms.uTime.value = time;
    }

    dispose() { for (const o of [this.cube, this.env, this.pending?.cube, this.pending?.env]) o?.dispose(); this.pmrem.dispose(); this.bake.dispose(); }
}

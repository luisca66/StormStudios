// Cadena de imagen: lienzo HDR → resplandor → rayos de sol → revelado de película (AgX).
// Mismo método que Walking AP Multi, con salto hiperespacial (arrastre radial y destello).

import * as THREE from "three";

const VERT = "varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }";

const DOWN = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst; varying vec2 vUv;
vec3 tap(vec2 o) {
    vec3 c = min(texture2D(tSrc, vUv + o * uTexel).rgb, vec3(30.0));
    if (uFirst > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= max(l - 0.95, 0.0) / max(l, 1e-4); c /= 1.0 + l * 0.14; }
    return c;
}
void main() {
    vec3 c = tap(vec2(0.0)) * 4.0 + tap(vec2(-1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0));
    gl_FragColor = vec4(c / 8.0, 1.0);
}`;

const UP = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main() {
    vec3 c = texture2D(tSrc, vUv + vec2(-2.0, 0.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(2.0, 0.0) * uTexel).rgb
           + texture2D(tSrc, vUv + vec2(0.0, 2.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(0.0, -2.0) * uTexel).rgb;
    c += 2.0 * (texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb + texture2D(tSrc, vUv + uTexel).rgb
           + texture2D(tSrc, vUv - uTexel).rgb + texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb);
    gl_FragColor = vec4(c / 12.0, 1.0);
}`;

// Solo lo que queda al fondo (sol y nebulosa) emite rayos: los planetas los cortan.
const RAYS = /* glsl */`
uniform sampler2D tSrc; uniform sampler2D tDepth; uniform vec2 uSun; varying vec2 vUv;
float hash(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
    vec2 st = (uSun - vUv) / 16.0 * 0.92, uv = vUv + st * hash(gl_FragCoord.xy);
    vec3 sum = vec3(0.0); float w = 1.0;
    for (int i = 0; i < 16; i++) {
        float sky = step(0.99999, texture2D(tDepth, uv).r);
        sum += max(min(texture2D(tSrc, uv).rgb, vec3(5.0)) - 0.8, 0.0) * sky * w; w *= 0.91; uv += st;
    }
    gl_FragColor = vec4(sum / 16.0, 1.0);
}`;

const FINAL = /* glsl */`
uniform sampler2D tSrc; uniform sampler2D tBloom; uniform sampler2D tRays;
uniform float uBloom; uniform float uRays; uniform float uExposure; uniform float uTime; uniform float uFlash; uniform float uWarp; uniform float uDim;
uniform vec3 uShadow; uniform vec3 uLight; uniform vec2 uTexel; uniform float uFxaa;
varying vec2 vUv;
vec3 agx(vec3 v) {
    const mat3 inset = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
        0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
    v = clamp((log2(max(inset * v, 1e-10)) + 12.47393) / 16.499999, 0.0, 1.0);
    vec3 x2 = v * v, x4 = x2 * x2;
    return 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + 0.4298 * x2 + 0.1191 * v - 0.00232;
}
vec3 agxOut(vec3 v) {
    return mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
        -0.0990297440797205, -0.0989611768448433, 1.15107367264116) * v;
}
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 hdr(vec2 uv) { return min(texture2D(tSrc, uv).rgb, vec3(40.0)); }
vec3 source() {
    vec3 m = hdr(vUv);
    vec2 r = vUv - 0.5;
    if (uWarp > 0.02) {
        vec3 s = m; float j = hash(gl_FragCoord.xy);
        for (int i = 1; i <= 7; i++) { float k = 1.0 - (float(i) + j) * 0.018 * uWarp; s += vec3(hdr(0.5 + r * (k + 0.006 * uWarp)).r, hdr(0.5 + r * k).g, hdr(0.5 + r * (k - 0.006 * uWarp)).b); }
        return s / 8.0;
    }
    if (uFxaa < 0.5) return m;
    vec3 a = hdr(vUv + vec2(-0.75) * uTexel), b = hdr(vUv + vec2(0.75, -0.75) * uTexel);
    vec3 c = hdr(vUv + vec2(-0.75, 0.75) * uTexel), d = hdr(vUv + vec2(0.75) * uTexel);
    float la = luma(a / (1.0 + a)), lb = luma(b / (1.0 + b)), lc = luma(c / (1.0 + c)), ld = luma(d / (1.0 + d)), lm = luma(m / (1.0 + m));
    float lo = min(lm, min(min(la, lb), min(lc, ld))), hi = max(lm, max(max(la, lb), max(lc, ld)));
    if (hi - lo < max(0.03, hi * 0.1)) return m + (m - (a + b + c + d) * 0.25) * 0.25;
    vec2 dir = vec2(-((la + lb) - (lc + ld)), (la + lc) - (lb + ld));
    dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((la + lb + lc + ld) * 0.03, 0.008)), -6.0, 6.0) * uTexel;
    vec3 r1 = 0.5 * (hdr(vUv + dir * -0.1667) + hdr(vUv + dir * 0.1667));
    vec3 r2 = r1 * 0.5 + 0.25 * (hdr(vUv - dir * 0.5) + hdr(vUv + dir * 0.5));
    float l2 = luma(r2 / (1.0 + r2));
    return (l2 < lo || l2 > hi) ? r1 : r2;
}
void main() {
    vec3 c = max(source(), 0.0);
    c += texture2D(tBloom, vUv).rgb * uBloom + texture2D(tRays, vUv).rgb * uRays;
    c = c * uExposure * 1.62 + vec3(1.0, 0.93, 0.82) * uFlash * 3.0;
    vec2 q = vUv - vec2(0.5, 0.52);
    c *= (1.0 - dot(q, q) * 0.7) * uDim;
    c = clamp(agx(c), 0.0, 1.0);
    float l = luma(c);
    c = pow(c, vec3(1.42)) / (pow(c, vec3(1.42)) + pow(max(1.0 - c, 0.0), vec3(1.42)) * 1.12);
    c = max(c - 0.014, 0.0) * 1.014;
    c *= mix(uShadow, uLight, smoothstep(0.08, 0.7, l));
    c = clamp(agxOut(mix(vec3(luma(c)), c, 1.24)), 0.0, 1.0);
    c += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.02 * (1.0 - l * 0.6);
    gl_FragColor = vec4(c, 1.0);
}`;

export class PostChain {
    constructor(renderer, quality) {
        this.renderer = renderer;
        this.quality = quality;
        this.levels = [];
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
        this.black.needsUpdate = true;
        this.sun = new THREE.Vector3();
        this.forward = new THREE.Vector3();
        this.flash = 0; this.warp = 0; this.dim = 1; this.bloom = 0.42; this.rayStrength = 0.5;
        const make = (fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
        this.down = make(DOWN, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
        this.up = make(UP, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } }, { blending: THREE.AdditiveBlending, transparent: true });
        this.rayMat = make(RAYS, { tSrc: { value: null }, tDepth: { value: null }, uSun: { value: new THREE.Vector2() } });
        this.final = make(FINAL, {
            tSrc: { value: null }, tBloom: { value: this.black }, tRays: { value: this.black }, uBloom: { value: 0 }, uRays: { value: 0 },
            uExposure: { value: 0.9 }, uTime: { value: 0 }, uFlash: { value: 0 }, uWarp: { value: 0 }, uDim: { value: 1 },
            uShadow: { value: new THREE.Vector3(0.94, 0.97, 1.08) }, uLight: { value: new THREE.Vector3(1.03, 1.0, 0.95) },
            uTexel: { value: new THREE.Vector2() }, uFxaa: { value: 0 },
        });
        this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.final);
        this.quad.frustumCulled = false;
        this.scene.add(this.quad);
    }

    resize(width, height) {
        this.disposeTargets();
        this.target = new THREE.WebGLRenderTarget(width, height, {
            type: THREE.HalfFloatType, samples: this.quality.samples, depthTexture: new THREE.DepthTexture(width, height, THREE.UnsignedIntType), stencilBuffer: false,
        });
        let w = width, h = height;
        for (let i = 0; i < 6; i++) {
            w = Math.max(2, w >> 1); h = Math.max(2, h >> 1);
            this.levels.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }));
        }
        this.rays = new THREE.WebGLRenderTarget(Math.max(2, width >> 2), Math.max(2, height >> 2), { type: THREE.HalfFloatType, depthBuffer: false });
        this.final.uniforms.uTexel.value.set(1 / width, 1 / height);
        this.final.uniforms.uFxaa.value = this.quality.samples > 0 ? 0 : 1;
    }

    pass(material, target, clear = true) {
        this.quad.material = material;
        this.renderer.setRenderTarget(target);
        this.renderer.autoClear = clear;
        this.renderer.render(this.scene, this.camera);
        this.renderer.autoClear = true;
    }

    render(scene, camera, sunDirection, time) {
        const r = this.renderer;
        r.setRenderTarget(this.target);
        r.render(scene, camera);
        const shadows = r.shadowMap.autoUpdate;
        r.shadowMap.autoUpdate = false;
        let src = this.target;
        this.levels.forEach((level, i) => {
            this.down.uniforms.tSrc.value = src.texture;
            this.down.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
            this.down.uniforms.uFirst.value = i === 0 ? 1 : 0;
            this.pass(this.down, level);
            src = level;
        });
        for (let i = this.levels.length - 1; i > 0; i--) {
            const from = this.levels[i];
            this.up.uniforms.tSrc.value = from.texture;
            this.up.uniforms.uTexel.value.set(0.5 / from.width, 0.5 / from.height);
            this.pass(this.up, this.levels[i - 1], false);
        }
        const facing = camera.getWorldDirection(this.forward).dot(sunDirection);
        const rays = this.quality.rays && facing > 0.25;
        if (rays) {
            this.sun.setFromMatrixPosition(camera.matrixWorld).addScaledVector(sunDirection, 1000).project(camera);
            this.rayMat.uniforms.tSrc.value = this.target.texture;
            this.rayMat.uniforms.tDepth.value = this.target.depthTexture;
            this.rayMat.uniforms.uSun.value.set(this.sun.x * 0.5 + 0.5, this.sun.y * 0.5 + 0.5);
            this.pass(this.rayMat, this.rays);
        }
        const u = this.final.uniforms;
        u.tSrc.value = this.target.texture;
        u.tBloom.value = this.levels[0].texture;
        u.tRays.value = rays ? this.rays.texture : this.black;
        u.uBloom.value = this.bloom / 5;
        u.uRays.value = this.rayStrength * THREE.MathUtils.smoothstep(facing, 0.25, 0.7);
        u.uTime.value = time; u.uFlash.value = this.flash; u.uWarp.value = this.warp; u.uDim.value = this.dim;
        this.pass(this.final, null);
        r.shadowMap.autoUpdate = shadows;
    }

    disposeTargets() {
        this.target?.depthTexture?.dispose(); this.target?.dispose(); this.rays?.dispose();
        this.levels.forEach((l) => l.dispose());
        this.levels = [];
    }

    dispose() { this.disposeTargets(); this.down.dispose(); this.up.dispose(); this.rayMat.dispose(); this.final.dispose(); this.black.dispose(); }
}

// Mundos-instrumento. La superficie de cada mundo se hornea una vez (color + brillo, relieve + luz
// nocturna) y en cada cuadro solo se ilumina: atmósfera, nubes, sombra del anillo y el «despertar».

import * as THREE from "three";
import { bakeMaterial, cubeSteps, runNow } from "./baker.js";

// Tres paletas por instrumento: base, tierra, veta, brillo nocturno y aire.
const PALETTES = {
    piano: [
        ["#0b0c12", "#c2b498", "#d79a3c", "#ffb14a", "#ffd9a0"],
        ["#0a1020", "#aeb4c0", "#c98a5a", "#ffa463", "#c4d8ff"],
        ["#140a10", "#c8b3a0", "#c8a24a", "#ffc65c", "#ffc9b8"],
    ],
    cello: [
        ["#5a2110", "#c9742c", "#f2c078", "#ff8a3c", "#ffb27a"],
        ["#3a1512", "#a8452a", "#e8a56a", "#ff6a3a", "#ff9a7c"],
        ["#4a2c12", "#b98a3a", "#f3dca0", "#ffb24a", "#ffdc9a"],
    ],
    corno: [
        ["#2a1608", "#b07a24", "#f2cf74", "#ffa82e", "#ffd07a"],
        ["#241012", "#a85a34", "#f0b088", "#ff7a3c", "#ffae8c"],
        ["#1a1c12", "#8c8434", "#ecdf96", "#e8d048", "#f0ea9e"],
    ],
    coro: [
        ["#26356e", "#8fa6d2", "#d98fb8", "#7fe8e0", "#b4e4ff"],
        ["#432a6c", "#b196d0", "#7fb8dc", "#e49cff", "#dcc0ff"],
        ["#1d4d5c", "#93c2bc", "#dba888", "#86ffd0", "#b0fff0"],
    ],
    fagot: [
        ["#0d3a40", "#5c1a22", "#b8674a", "#3fe6cf", "#ff9a94"],
        ["#122c4a", "#4a1c34", "#a8607a", "#58b4ff", "#f09ac4"],
        ["#1c3a24", "#5a2a16", "#c08a4c", "#a4f060", "#ffbe8a"],
    ],
};
const CLOUDS = { piano: 0.32, cello: 0.0, corno: 0.28, coro: 0.5, fagot: 0.42 };

// Cada receta devuelve altura h, color, brillo de superficie g y luz propia e.
const RECIPES = {
    // Laca negra y marfil, con ríos de oro como un jarrón reparado con kintsugi.
    piano: `
        vec3 q = p * 1.5 + uSeed, w = warp(q, 5);
        float land = fbm(q + w * 1.1, 10) + 0.03, m = smoothstep(-0.012, 0.02, land);
        vec3 r = p * 2.1 + w * 1.3 + uSeed.zxy; float v = pow(clamp(1.0 - abs(fbm(r, 7)) * 11.0, 0.0, 1.0), 2.0);
        float hi = fbm(p * 7.0 + w, 8), strata = 0.5 + 0.5 * sin(land * 60.0 + hi * 5.0);
        h = m * (0.5 + land * 0.9 + hi * 0.35 + ridge(q * 2.4 + w, 7) * 0.35) - v * 0.12;
        col = mix(uA * (0.7 + 0.6 * (hi + 0.5)), uB * (0.62 + 0.3 * strata + hi * 0.5), m);
        col = mix(col, uB * 0.35, m * smoothstep(0.03, 0.0, land) * 0.7);
        col = mix(col, uC, v * (0.35 + 0.65 * m)); g = mix(1.0, 0.12, m) + v * 0.5; e = v * (0.5 + 0.5 * m);`,
    // Gigante de barniz: el flujo dibuja la veta de una tapa de arce.
    cello: `
        vec3 c0 = normalize(vec3(0.5, -0.26, 0.82)); float dd = acos(clamp(dot(p, c0), -1.0, 1.0));
        float an = 5.5 * exp(-dd * dd * 14.0); vec3 k = cross(c0, p); p = normalize(p * cos(an) + k * sin(an) + c0 * dot(c0, p) * (1.0 - cos(an)));
        vec3 w = warp(vec3(p.x * 1.3, p.y * 4.0, p.z * 1.3) + uSeed, 6);
        float f = p.y * 7.5 + w.x * 1.5 + fbm(vec3(p.x * 2.0, p.y * 9.0, p.z * 2.0) + w * 1.8, 7) * 1.1;
        float band = 0.5 + 0.5 * sin(f * 2.6), fine = 0.5 + 0.5 * sin(f * 21.0 + w.y * 7.0), flame = fbm(vec3(p.x * 9.0, p.y * 2.0, p.z * 9.0) + w * 2.0, 6);
        col = mix(uA, uB, smoothstep(0.1, 0.8, band)); col = mix(col, uC, pow(band, 4.0) * 0.75);
        col *= 0.74 + 0.36 * fine; col *= 1.0 + flame * 0.7; col = mix(col, uA * 0.55, smoothstep(0.62, 1.0, fine) * (1.0 - band) * 0.7);
        h = band * 0.12 + fine * 0.05 + flame * 0.08; g = 0.3; e = pow(clamp(1.0 - abs(w.z + flame * 0.4) * 7.0, 0.0, 1.0), 3.0) * 0.8;`,
    // Latón repujado: dunas batidas y mares de metal fundido.
    corno: `
        vec3 q = p * 1.7 + uSeed, w = warp(q, 5); float base = fbm(q + w * 1.4, 9), rd = ridge(q * 1.6 + w * 0.9, 9);
        vec2 cell = worley(p * 7.0 + w * 2.4); float ham = smoothstep(0.0, 0.5, cell.x);
        float dune = 0.5 + 0.5 * sin((p.x * 26.0 + p.y * 15.0 + w.y * 30.0));
        float low = smoothstep(-0.02, -0.16, base), crack = pow(clamp(1.0 - (cell.y - cell.x) * 8.0, 0.0, 1.0), 2.0);
        h = base * 0.9 + rd * 0.55 + dune * 0.05 - ham * 0.06; h = mix(h, -0.12, low);
        col = mix(uA, uB, smoothstep(-0.1, 0.45, base + rd * 0.4)); col = mix(col, uC, pow(clamp(rd, 0.0, 1.0), 2.2) * 0.85); col *= 0.78 + 0.3 * dune;
        col = mix(col, uC * 0.75, low); g = 0.55 + low * 0.45; e = low * (0.25 + 0.75 * smoothstep(0.35, 0.9, rd)) * 0.8 + crack * smoothstep(0.1, -0.1, base) * 0.9;`,
    // Perla y velos: voces que se cruzan sobre un océano de hielo.
    coro: `
        vec3 q = p * 1.15 + uSeed, w = warp(q, 6), w2 = warp(q * 1.7 + w * 2.2, 6);
        float a = fbm(q * 1.6 + w2 * 2.4, 9) * 0.5 + 0.5, b = 0.5 + 0.5 * sin((w2.x + w.y) * 9.0 + a * 6.0), t = pow(clamp(1.0 - abs(w2.z) * 5.0, 0.0, 1.0), 2.0);
        col = mix(uA, uB, smoothstep(0.3, 0.72, a)); col = mix(col, uC, b * 0.45 * smoothstep(0.35, 0.8, a)); col = mix(col, vec3(0.82, 0.86, 0.95), pow(t, 2.0) * 0.45);
        h = a * 0.42 + t * 0.12; g = 0.75 - a * 0.4; e = t * smoothstep(0.2, 0.75, b) * 0.75;`,
    // Cañones de palisandro y mares que brillan de noche.
    fagot: `
        vec3 q = p * 1.45 + uSeed, w = warp(q, 5); float land = fbm(q + w * 1.2, 10) + 0.05, m = smoothstep(-0.008, 0.012, land);
        float hi = land + ridge(q * 2.0 + w * 0.8, 8) * 0.24, step_ = floor(hi * 15.0) / 15.0, ter = mix(hi, step_ + smoothstep(0.6, 1.0, fract(hi * 15.0)) / 15.0, 0.8);
        float str = 0.5 + 0.5 * sin(hi * 95.0 + w.x * 4.0), can = pow(clamp(1.0 - abs(fbm(q * 2.2 + w * 1.6 + 8.0, 7)) * 9.0, 0.0, 1.0), 1.5);
        h = m * (0.3 + ter * 1.6 - can * 0.3); col = mix(uB * 0.7, uC, smoothstep(0.05, 0.6, hi) * (0.45 + 0.55 * str)); col = mix(col, uB * 0.3, can * 0.8);
        vec3 sea = uA * (0.5 + 0.9 * smoothstep(-0.3, 0.0, land)); col = mix(sea, col, m); g = mix(0.95, 0.12, m);
        float net = pow(clamp(1.0 - abs(fbm(p * 5.0 + w * 2.0, 6)) * 8.0, 0.0, 1.0), 2.5);
        e = (1.0 - m) * (smoothstep(-0.12, 0.0, land) * 0.55 + net * 0.5) + m * can * 0.55;`,
    // Roca de luna: cráteres y grietas por las que se asoma la nota.
    luna: `
        vec3 w = warp(p * 1.4 + uSeed, 4); h = fbm(p * 2.2 + w, 9) * 0.55;
        for (int i = 0; i < 4; i++) { float s = 1.7 * pow(1.9, float(i)); float d = worley(p * s + float(i) * 7.7 + w * 0.3).x; float c = smoothstep(0.42, 0.0, d); h += (smoothstep(0.52, 0.42, d) * smoothstep(0.34, 0.42, d) * 0.30 - c * 0.42) / (1.0 + float(i) * 0.9); }
        vec2 k = worley(p * 1.55 + w * 0.7 + 3.0), k2 = worley(p * 3.4 + w + 9.0); float cr = pow(clamp(1.0 - (k.y - k.x) * 7.0, 0.0, 1.0), 2.0) + pow(clamp(1.0 - (k2.y - k2.x) * 11.0, 0.0, 1.0), 3.0) * 0.45;
        h -= cr * 0.3; col = mix(vec3(0.16, 0.15, 0.17), vec3(0.62, 0.59, 0.56), smoothstep(-0.5, 0.5, h + fbm(p * 9.0, 5) * 0.4)); g = 0.08; e = clamp(cr, 0.0, 1.0);`,
};

const bakeShader = (kind) => /* glsl */`
uniform int uPass; uniform vec3 uSeed; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
void world(vec3 p, out float h, out vec3 col, out float g, out float e) { ${RECIPES[kind]} }
void main() {
    vec3 col; float h, g, e;
    world(normalize(vDir), h, col, g, e);
    gl_FragColor = uPass == 0 ? vec4(sqrt(clamp(col, 0.0, 1.0)), clamp(g, 0.0, 1.0)) : vec4(h, e, 0.0, 1.0);
}`;

// Relieve: normales a partir del cubo de alturas; la luz propia viaja en el alfa.
const RELIEF = /* glsl */`
uniform int uPass; uniform samplerCube tHeight; uniform float uRelief; uniform float uStep;
void main() {
    vec3 d = normalize(vDir), t = normalize(cross(d, abs(d.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), b = cross(d, t);
    float x = textureCube(tHeight, d + t * uStep).r - textureCube(tHeight, d - t * uStep).r, y = textureCube(tHeight, d + b * uStep).r - textureCube(tHeight, d - b * uStep).r;
    vec3 n = normalize(d - (t * x + b * y) / (2.0 * uStep) * uRelief);
    gl_FragColor = vec4(n * 0.5 + 0.5, clamp(textureCube(tHeight, d).g, 0.0, 1.0));
}`;

const CLOUD = /* glsl */`
uniform int uPass;
void main() {
    vec3 d = normalize(vDir), w = warp(d * vec3(1.6, 2.6, 1.6), 5), w2 = warp(d * 3.0 + w * 1.6, 5);
    float c = fbm(d * vec3(2.6, 4.2, 2.6) + w * 1.8 + w2 * 0.7, 9) * 0.5 + 0.5;
    gl_FragColor = vec4(vec3(smoothstep(0.46, 0.78, c)), 1.0);
}`;

/** Texturas de todos los mundos; se hornean la primera vez que se piden. */
export class WorldLibrary {
    constructor(renderer, quality) {
        this.renderer = renderer;
        this.size = quality.cube;
        this.cache = new Map();
        const material = bakeMaterial(CLOUD);
        this.clouds = runNow(cubeSteps(renderer, material, Math.min(512, this.size)));
        material.dispose();
    }

    get(kind, variant = 0) {
        const key = `${kind}-${variant}`;
        if (!this.cache.has(key)) runNow(this.steps(kind, variant));
        return this.cache.get(key);
    }

    /** Hornea un mundo cara por cara. */
    *steps(kind, variant = 0) {
        const key = `${kind}-${variant}`;
        if (!this.cache.has(key)) {
            const pal = (PALETTES[kind]?.[variant] ?? ["#000", "#000", "#000", "#000", "#000"]).map((c) => new THREE.Color(c));
            const material = bakeMaterial(bakeShader(kind), {
                uSeed: { value: new THREE.Vector3(variant * 5.1 + 1.3, variant * 2.7 + 0.6, variant * 8.9 + 2.2) },
                uA: { value: pal[0] }, uB: { value: pal[1] }, uC: { value: pal[2] },
            });
            const size = kind === "luna" ? 384 : this.size;
            const color = yield* cubeSteps(this.renderer, material, size, { pass: 0 }), height = yield* cubeSteps(this.renderer, material, size, { pass: 1, half: true });
            this.reliefBake ??= bakeMaterial(RELIEF, { tHeight: { value: null }, uRelief: { value: 0 }, uStep: { value: 0 } });
            const r = this.reliefBake.uniforms; r.tHeight.value = height.texture; r.uStep.value = 2 / size; r.uRelief.value = { luna: 0.32, cello: 0.1, coro: 0.09 }[kind] ?? 0.16;
            const relief = yield* cubeSteps(this.renderer, this.reliefBake, size);
            height.dispose();
            this.cache.set(key, {
                color, relief, glow: pal[3], air: pal[4], accent: pal[2], clouds: CLOUDS[kind] ?? 0,
            });
            material.dispose();
        }
    }

    dispose() {
        this.reliefBake?.dispose();
        this.clouds.dispose();
        for (const w of this.cache.values()) { w.color.dispose(); w.relief.dispose(); }
    }
}

const BODY_VERT = /* glsl */`
varying vec3 vO; varying vec3 vN; varying vec3 vW;
void main() { vO = position; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const BODY_FRAG = /* glsl */`
uniform samplerCube tColor; uniform samplerCube tRelief; uniform samplerCube tClouds;
uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uAir; uniform vec3 uGlow; uniform vec3 uWakeDir; uniform vec3 uCenter; uniform vec4 uRing; uniform vec2 uRingR;
uniform float uWake; uniform float uTime; uniform float uClouds; uniform float uPulse; uniform float uHover; uniform mat3 uRot;
varying vec3 vO; varying vec3 vN; varying vec3 vW;
void main() {
    vec3 o = normalize(vO), g = normalize(vN), v = normalize(cameraPosition - vW);
    vec4 a = textureCube(tColor, o), b = textureCube(tRelief, o);
    vec3 n = normalize(uRot * (b.rgb * 2.0 - 1.0));
    float ct = uTime * 0.006, cs = sin(ct), cc = cos(ct); mat2 cr = mat2(cc, cs, -cs, cc);
    vec3 od = o; od.xz = cr * od.xz; vec3 sunO = uSun * uRot;
    float cl = textureCube(tClouds, od).r * uClouds * 1.9; vec3 os = normalize(o + sunO * 0.018); os.xz = cr * os.xz;
    float cSh = textureCube(tClouds, os).r * uClouds * 1.5;
    // Frente del despertar: avanza desde la luna cantada hasta cubrir el mundo.
    float e = (1.0 - dot(g, uWakeDir)) * 0.5 + (a.g - 0.45) * 0.16 + (b.r - 0.5) * 0.1, k = uWake * 1.36 - 0.16;
    float on = 1.0 - smoothstep(k - 0.05, k, e), edge = exp(-abs(e - k) * 58.0) * smoothstep(0.0, 0.03, uWake) * smoothstep(1.0, 0.97, uWake);
    vec3 col = a.rgb * a.rgb; float lum = dot(col, vec3(0.3, 0.55, 0.15));
    vec3 sleep = mix(vec3(0.17, 0.2, 0.29), vec3(lum) * vec3(0.72, 0.82, 1.1), 0.72) * 0.8 + col * 0.1;
    col = mix(sleep, col, on);
    float nl = dot(n, uSun), ng = dot(g, uSun), day = smoothstep(-0.1, 0.22, ng) * max(nl * 0.88 + 0.12, 0.0), rim = 1.0 - max(dot(g, v), 0.0);
    // Sombra del anillo sobre el mundo.
    float dn = dot(uSun, uRing.xyz), sh = 1.0;
    if (uRing.w > 0.0) { vec3 q = vW - uCenter; float t = -dot(q, uRing.xyz) / dn; float rr = length(q + uSun * t); sh = 1.0 - uRing.w * step(0.0, t) * smoothstep(uRingR.x, uRingR.x * 1.03, rr) * smoothstep(uRingR.y * 1.03, uRingR.y, rr); }
    vec3 sun = uSunCol * 2.0;
    vec3 c = col * sun * day * sh * (1.0 - cSh * 0.55) + col * (vec3(0.022, 0.024, 0.05) + uAir * 0.02);
    vec3 hv = normalize(uSun + v); float gl = a.a * mix(0.45, 1.0, on);
    c += sun * sh * gl * (pow(max(dot(n, hv), 0.0), 90.0) * 1.3 + pow(max(dot(n, hv), 0.0), 14.0) * 0.1) * smoothstep(0.0, 0.2, ng) * (1.0 - cl);
    vec3 cloud = mix(vec3(0.42, 0.47, 0.6), mix(vec3(0.95), uAir, 0.3), on);
    c = mix(c, cloud * (sun * 0.62 * smoothstep(-0.12, 0.5, ng) * sh + 0.012), clamp(cl, 0.0, 0.92));
    float night = 1.0 - smoothstep(-0.12, 0.3, ng);
    c += uGlow * b.a * on * (0.16 + 1.7 * night) * (0.85 + 0.15 * sin(uTime * 0.9 + e * 14.0) + uPulse * 0.7) * (1.0 - cl * 0.8);
    c += uGlow * b.a * (1.0 - on) * 0.045 * (1.0 + uPulse * 7.0);
    vec3 air = mix(vec3(0.42, 0.55, 0.85), uAir, on) * mix(0.55, 1.0, on);
    c = mix(c, air * uSunCol * 1.25 * smoothstep(-0.25, 0.55, ng), pow(rim, 3.2) * 0.85 * smoothstep(-0.3, 0.2, ng));
    c += air * vec3(1.0, 0.5, 0.3) * pow(max(1.0 - abs(ng + 0.02) * 4.5, 0.0), 2.0) * 0.12;
    c += mix(uGlow, vec3(1.0, 0.95, 0.85), 0.5) * edge * (1.3 + b.a * 1.4);
    c += air * pow(rim, 2.4) * uHover * 0.55;
    gl_FragColor = vec4(c, 1.0);
}`;

const HALO_FRAG = /* glsl */`
uniform vec3 uSun; uniform vec3 uAir; uniform vec3 uGlow; uniform float uWake; uniform float uPulse; uniform float uHover;
varying vec3 vO; varying vec3 vN; varying vec3 vW;
void main() {
    vec3 n = normalize(vN), v = normalize(vW - cameraPosition); float e = max(dot(n, v), 0.0), s = smoothstep(-0.45, 0.6, dot(n, uSun));
    vec3 air = mix(vec3(0.42, 0.55, 0.85) * 0.5, uAir, uWake);
    gl_FragColor = vec4((air * (s * 0.95 + 0.04 + uHover * 0.35) + uGlow * uPulse * 0.5) * pow(min(e * 2.0, 1.0), 3.4) * 0.8, 1.0);
}`;

const SPHERE = new THREE.SphereGeometry(1, 96, 64);

/** Cuerpo y halo de un mundo de radio 1. `shared`: { uSun, uSunCol, uTime }. */
export function createBody(library, kind, variant, shared) {
    const w = library.get(kind, variant);
    const uniforms = {
        ...shared, tColor: { value: w.color.texture }, tRelief: { value: w.relief.texture }, tClouds: { value: library.clouds.texture },
        uAir: { value: w.air }, uGlow: { value: w.glow }, uWakeDir: { value: new THREE.Vector3(0, 0, 1) }, uWake: { value: 0 }, uClouds: { value: w.clouds },
        uPulse: { value: 0 }, uHover: { value: 0 }, uRot: { value: new THREE.Matrix3() }, uCenter: { value: new THREE.Vector3() },
        uRing: { value: new THREE.Vector4(0, 1, 0, 0) }, uRingR: { value: new THREE.Vector2(1.4, 2) },
    };
    const body = new THREE.Mesh(SPHERE, new THREE.ShaderMaterial({ vertexShader: BODY_VERT, fragmentShader: BODY_FRAG, uniforms }));
    const halo = new THREE.Mesh(SPHERE, new THREE.ShaderMaterial({
        vertexShader: BODY_VERT, fragmentShader: HALO_FRAG, uniforms, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    halo.scale.setScalar(1.12);
    return { body, halo, uniforms, look: w };
}

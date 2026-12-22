// «Diapasón», la nave: dos puntas de diapasón al frente y una campana de corno por motor.
// Todo se modela en código con secciones (sin archivos que descargar) y se une por material.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const SEG = 36;

/** Piel entre secciones superelípticas: { z, x, y, w, h, n }. */
function loft(sections, rings = 48) {
    const pos = [], uv = [], idx = [], keys = ["z", "x", "y", "w", "h", "n"], S = sections.map((s) => ({ x: 0, y: 0, n: 2.4, ...s }));
    const at = (t) => {
        const f = t * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), u = f - i, out = {};
        const [a, b, c, d] = [S[Math.max(0, i - 1)], S[i], S[i + 1], S[Math.min(S.length - 1, i + 2)]];
        for (const k of keys) out[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
        return out;
    };
    for (let i = 0; i <= rings; i++) {
        const s = at(i / rings);
        for (let j = 0; j <= SEG; j++) {
            const a = (j / SEG) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), e = 2 / Math.max(1.2, s.n);
            pos.push(s.x + Math.sign(c) * Math.abs(c) ** e * Math.max(0.002, s.w), s.y + Math.sign(n) * Math.abs(n) ** e * Math.max(0.002, s.h), s.z);
            uv.push((j / SEG) * 2, s.z * 0.3);
            if (i < rings && j < SEG) { const k = i * (SEG + 1) + j; idx.push(k, k + SEG + 1, k + 1, k + 1, k + SEG + 1, k + SEG + 2); }
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    // Las secciones van de proa (−z) a popa: si la piel queda hacia dentro, se voltea.
    g.computeVertexNormals();
    const p = g.attributes.position, nn = g.attributes.normal, m = Math.floor(rings / 2) * (SEG + 1), mid = at(0.5);
    if ((p.getX(m) - mid.x) * nn.getX(m) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
    // Costura: misma normal en el primer y último vértice de cada anillo.
    for (let i = 0; i <= rings; i++) { const a = i * (SEG + 1), b = a + SEG, v = new THREE.Vector3().fromBufferAttribute(nn, a).add(new THREE.Vector3().fromBufferAttribute(g.attributes.normal, b)).normalize(); g.attributes.normal.setXYZ(a, v.x, v.y, v.z); g.attributes.normal.setXYZ(b, v.x, v.y, v.z); }
    return g;
}

function mirror(g) {
    const m = g.clone().scale(-1, 1, 1), i = m.index.array.slice();
    for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]];
    m.setIndex(new THREE.BufferAttribute(i, 1)); m.computeVertexNormals();
    return m;
}
const both = (g) => [g, mirror(g)];
const lathe = (pts, seg = 72) => new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg).rotateX(Math.PI / 2);
const tube = (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 8);
const merge = (list) => mergeGeometries(list.map((g) => { const c = g.index ? g : g.clone(); for (const k of Object.keys(c.attributes)) if (!["position", "normal", "uv"].includes(k)) c.deleteAttribute(k); return c; }));

/** Paneles, remaches y desgaste: un lienzo para relieve y rugosidad. */
function panelTextures() {
    const S = 1024, make = () => { const c = document.createElement("canvas"); c.width = c.height = S; return c; };
    const bump = make(), rough = make(), b = bump.getContext("2d"), r = rough.getContext("2d");
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    b.fillStyle = "#808080"; b.fillRect(0, 0, S, S); r.fillStyle = "#808080"; r.fillRect(0, 0, S, S);
    const split = (x, y, w, h, d) => {
        if (d > 0 && (w > 110 || h > 110)) {
            const k = 0.3 + rnd() * 0.4;
            if (w > h * (0.7 + rnd() * 0.6)) { split(x, y, w * k, h, d - 1); split(x + w * k, y, w * (1 - k), h, d - 1); } else { split(x, y, w, h * k, d - 1); split(x, y + h * k, w, h * (1 - k), d - 1); }
            return;
        }
        const v = 122 + rnd() * 14; b.fillStyle = `rgb(${v},${v},${v})`; b.fillRect(x, y, w, h);
        b.strokeStyle = "#1a1a1a"; b.lineWidth = 2.6; b.strokeRect(x, y, w, h);
        const q = 104 + rnd() * 52; r.fillStyle = `rgb(${q},${q},${q})`; r.fillRect(x, y, w, h); r.strokeStyle = "#e0e0e0"; r.lineWidth = 3; r.strokeRect(x, y, w, h);
        if (rnd() < 0.4) for (let i = 14; i < w - 8; i += 22) for (const yy of [y + 9, y + h - 9]) { b.fillStyle = "#5a5a5a"; b.beginPath(); b.arc(x + i, yy, 2.1, 0, 7); b.fill(); }
        if (rnd() < 0.18 && w > 60 && h > 40) { b.fillStyle = "#4c4c4c"; for (let i = 0; i < 5; i++) b.fillRect(x + w * 0.25, y + h * 0.3 + i * 7, w * 0.5, 3); }
    };
    split(0, 0, S, S, 7);
    r.globalAlpha = 0.06; for (let i = 0; i < 900; i++) { r.strokeStyle = rnd() < 0.5 ? "#fff" : "#222"; r.lineWidth = 0.6 + rnd() * 1.6; const x = rnd() * S, y = rnd() * S, l = 20 + rnd() * 120; r.beginPath(); r.moveTo(x, y); r.lineTo(x + (rnd() - 0.5) * 12, y + l); r.stroke(); }
    return [bump, rough].map((c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; });
}

const GLOW_FRAG = /* glsl */`
uniform float uTime; uniform float uThrust; uniform vec3 uHot; uniform vec3 uCold; varying vec2 vUv; varying vec3 vP;
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }`;

export const createSpaceship = () => {
    const root = new THREE.Group(), hull = new THREE.Group();
    root.add(hull);
    const [bump, rough] = panelTextures();
    const ivory = new THREE.MeshPhysicalMaterial({ color: "#d9cfbf", roughness: 0.62, metalness: 0.15, roughnessMap: rough, bumpMap: bump, bumpScale: 1.4, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 1.5 });
    const dark = new THREE.MeshStandardMaterial({ color: "#1c1b24", roughness: 0.55, metalness: 0.75, roughnessMap: rough, bumpMap: bump, bumpScale: 1.2, envMapIntensity: 1.8 });
    const brass = new THREE.MeshStandardMaterial({ color: "#d99a3a", roughness: 0.2, metalness: 1, envMapIntensity: 2.2, side: THREE.DoubleSide });
    const glass = new THREE.MeshPhysicalMaterial({ color: "#071018", roughness: 0.06, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 3, iridescence: 0.6, iridescenceIOR: 1.6 });
    const light = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb45a").multiplyScalar(2.4) });

    const core = loft([{ z: -2.3, y: -0.02, w: 0.02, h: 0.02 }, { z: -1.95, y: 0, w: 0.2, h: 0.12 }, { z: -1.1, y: 0.04, w: 0.42, h: 0.27 }, { z: 0, y: 0.08, w: 0.56, h: 0.38, n: 2.8 }, { z: 1.0, y: 0.06, w: 0.52, h: 0.4, n: 2.6 }, { z: 1.75, y: 0.02, w: 0.4, h: 0.36, n: 2.2 }, { z: 2.1, y: 0, w: 0.34, h: 0.33, n: 2 }], 72);
    const prong = loft([{ z: -5.3, x: 0.86, w: 0.012, h: 0.03, y: -0.05 }, { z: -5.05, x: 0.86, w: 0.045, h: 0.09, y: -0.05, n: 3 }, { z: -3.6, x: 0.87, w: 0.075, h: 0.15, y: -0.04, n: 3.4 }, { z: -2.0, x: 0.88, w: 0.1, h: 0.19, y: -0.02, n: 3.4 }, { z: -0.9, x: 0.84, w: 0.15, h: 0.22, n: 3 }, { z: -0.1, x: 0.66, w: 0.24, h: 0.25, y: 0.02, n: 2.6 }, { z: 0.8, x: 0.44, w: 0.3, h: 0.26, y: 0.03 }, { z: 1.5, x: 0.28, w: 0.14, h: 0.12, y: 0.02 }], 84);
    // Alas: secciones a lo largo de la envergadura (se gira el eje z hacia x).
    const wing = loft([{ z: 0, x: 0.15, w: 1.15, h: 0.1, n: 2 }, { z: 0.7, x: 0.42, w: 0.95, h: 0.075, y: -0.05, n: 2 }, { z: 1.5, x: 0.92, w: 0.66, h: 0.05, y: -0.17, n: 2 }, { z: 2.3, x: 1.5, w: 0.4, h: 0.032, y: -0.34, n: 2 }, { z: 2.75, x: 1.95, w: 0.2, h: 0.02, y: -0.4, n: 2 }, { z: 2.95, x: 2.2, w: 0.03, h: 0.008, y: -0.4, n: 2 }], 48);
    const wingR = wing.clone(); { const p = wingR.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, z + 0.4, p.getY(i), x + 0.35); } const k = wingR.index.array; for (let i = 0; i < k.length; i += 3) [k[i], k[i + 1]] = [k[i + 1], k[i]]; wingR.computeVertexNormals(); }
    const fin = loft([{ z: 0, x: 0, w: 0.5, h: 0.045, n: 2 }, { z: 0.5, x: 0.26, w: 0.36, h: 0.034, n: 2 }, { z: 1.05, x: 0.62, w: 0.18, h: 0.018, n: 2 }, { z: 1.2, x: 0.78, w: 0.03, h: 0.006, n: 2 }], 26);
    { const p = fin.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, y, z, x); } fin.computeVertexNormals(); const nr = fin.attributes.normal, mid = 13 * (SEG + 1) + 9; if (nr.getX(mid) * p.getX(mid) < 0) { const k = fin.index.array; for (let i = 0; i < k.length; i += 3) [k[i], k[i + 1]] = [k[i + 1], k[i]]; fin.computeVertexNormals(); } fin.rotateZ(-0.42).translate(0.36, 0.26, 1.15); }
    const spine = loft([{ z: -0.4, y: 0.42, w: 0.02, h: 0.02 }, { z: 0.1, y: 0.46, w: 0.13, h: 0.09 }, { z: 1.1, y: 0.44, w: 0.15, h: 0.12 }, { z: 1.9, y: 0.32, w: 0.08, h: 0.08 }], 24);
    const collar = lathe([[0.36, 1.85], [0.47, 1.9], [0.5, 2.0], [0.47, 2.1], [0.38, 2.14]]);
    const nacelle = loft([{ z: -0.2, x: 1.28, y: -0.2, w: 0.02, h: 0.02 }, { z: 0.05, x: 1.28, y: -0.2, w: 0.13, h: 0.13 }, { z: 0.8, x: 1.28, y: -0.2, w: 0.18, h: 0.18 }, { z: 1.6, x: 1.28, y: -0.2, w: 0.13, h: 0.13 }], 30);

    // Campana: boca exponencial con labio enrollado, por fuera y por dentro.
    const bell = [], B = 26;
    for (let i = 0; i <= B; i++) { const t = i / B; bell.push([0.33 + 0.08 * t + 0.42 * t ** 5, 2.05 + t * 1.25]); }
    bell.push([0.855, 3.33], [0.865, 3.36], [0.84, 3.375], [0.8, 3.35]);
    for (let i = B; i >= 0; i--) { const t = i / B; bell.push([0.29 + 0.08 * t + 0.4 * t ** 5, 2.07 + t * 1.25]); }
    const smallBell = [[0.09, 1.5], [0.11, 1.75], [0.15, 1.9], [0.24, 2.0], [0.25, 2.015], [0.22, 2.0], [0.13, 1.9], [0.08, 1.7]];
    const bellSmall = lathe(smallBell, 36).translate(1.28, -0.2, 0);
    const rings = [1.0, 1.35, 1.6].map((z, i) => new THREE.TorusGeometry(0.02, 0.02, 6, 6).translate(0, -9, z + i));   // reserva invisible para el lote
    const bands = [[-0.62, 0.52, 0.34], [0.52, 0.58, 0.44], [1.5, 0.47, 0.41]].map(([z, w, h]) => { const c = new THREE.TorusGeometry(1, 0.03, 8, 64); c.scale(w, h, 1); return c.translate(0, 0.05, z); });
    const fork = [];
    for (const s of [1, -1]) {
        fork.push(tube([[0.795 * s, 0.09, -0.7], [0.8 * s, 0.07, -2.2], [0.8 * s, 0.05, -3.7], [0.82 * s, -0.02, -5.0]], 0.016));
        fork.push(tube([[1.1 * s, 0.0, -0.45], [1.75 * s, -0.12, 0.32], [2.6 * s, -0.29, 1.3], [3.22 * s, -0.4, 2.2]], 0.024));
        for (const z of [-1.3, -2.4, -3.5]) { const c = new THREE.TorusGeometry(1, 0.13, 8, 28); c.scale(0.13, 0.2, 0.2); fork.push(c.translate(0.875 * s, -0.03, z)); }
    }
    // Efes de violonchelo en las alas, encendidas por dentro.
    const f = (s) => { const y = 0.0, pts = [[0.86, 0.9], [0.8, 0.98], [0.86, 1.05], [0.98, 0.98], [1.1, 0.7], [1.22, 0.42], [1.34, 0.35], [1.4, 0.42], [1.34, 0.5]]; return [tube(pts.map(([x, z]) => [x * s, y + 0.045 - (x - 0.4) * 0.075, z]), 0.017, 60), new THREE.SphereGeometry(0.036, 12, 8).translate(0.86 * s, 0.03, 0.98), new THREE.SphereGeometry(0.036, 12, 8).translate(1.34 * s, -0.005, 0.43)]; };
    const strips = [];
    for (const s of [1, -1]) { strips.push(...f(s)); strips.push(tube([[0.765 * s, -0.05, -1.1], [0.785 * s, -0.05, -3.0], [0.81 * s, -0.05, -4.9]], 0.02)); strips.push(new THREE.SphereGeometry(0.045, 12, 8).translate(3.34 * s, -0.4, 2.55)); }
    const canopy = new THREE.SphereGeometry(1, 40, 24).scale(0.27, 0.2, 0.82).translate(0, 0.28, -0.75);

    const parts = [
        [merge([core, ...both(prong), ...both(wingR), ...both(fin)]), ivory],
        [merge([spine, collar, ...both(nacelle)]), dark],
        [merge([lathe(bell, 96), bellSmall, mirror(bellSmall), ...bands, ...fork, ...rings]), brass],
        [canopy, glass], [merge(strips), light],
    ];
    for (const [g, m] of parts) { const mesh = new THREE.Mesh(g, m); mesh.castShadow = m !== light; mesh.receiveShadow = m !== light; hull.add(mesh); }

    // Fondo encendido de la campana y chorro.
    const uniforms = { uTime: { value: 0 }, uThrust: { value: 0 }, uHot: { value: new THREE.Color("#ffd9a0") }, uCold: { value: new THREE.Color("#ff7a2e") } };
    const vert = "varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48).translate(0, 0, 2.62), new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: `${GLOW_FRAG}
        void main() { float r = length(vP.xy) / 0.4, a = atan(vP.y, vP.x); float bl = 0.65 + 0.35 * sin(a * 12.0 + uTime * 5.0 * (0.4 + uThrust)); float c = exp(-r * r * 4.0) * 2.6 + bl * smoothstep(1.0, 0.4, r) * 0.7 + smoothstep(0.06, 0.0, abs(r - 0.82)) * 0.9;
        gl_FragColor = vec4(mix(uCold, uHot, exp(-r * r * 3.0)) * c * (0.45 + uThrust * 1.7), 1.0); }` }));
    const plume = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.62, 1, 40, 16, true).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: `uniform float uThrust; uniform float uTime; varying vec2 vUv; varying vec3 vP; varying float vF; void main() { vUv = uv; vec3 p = position; float t = p.z; p.xy = normalize(p.xy) * mix(0.4, 0.05, pow(t, 0.7)) * (1.0 + 0.1 * sin(t * 26.0 - uTime * 30.0) * (1.0 - t)); p.z = 2.65 + t * (0.5 + uThrust * 5.6); vP = vec3(position.xy, t);
            vec4 v = modelViewMatrix * vec4(p, 1.0); vF = abs(dot(normalize(normalMatrix * vec3(normalize(position.xy), 0.12)), normalize(-v.xyz))); gl_Position = projectionMatrix * v; }`,
        fragmentShader: `${GLOW_FRAG} varying float vF; void main() { float t = vP.z, a = atan(vP.y, vP.x); float k = n(vec2(a * 3.0, t * 7.0 - uTime * 14.0)) * 0.6 + 0.55; float dia = 0.7 + 0.5 * pow(max(sin(t * 24.0 - 1.0), 0.0), 3.0) * (1.0 - t);
            gl_FragColor = vec4(mix(uHot, uCold, smoothstep(0.0, 0.45, t)) * pow(1.0 - t, 1.7) * k * dia * pow(vF, 1.4) * (0.12 + uThrust * 1.25), 1.0); }` }));
    plume.renderOrder = 4; plume.frustumCulled = false;
    const glow = new THREE.PointLight("#ff9a4a", 0, 14, 1.6); glow.position.set(0, 0.2, 3.6);
    hull.add(disc, plume, glow);

    root.userData = {
        hull, uniforms, glow, light, muzzle: new THREE.Vector3(0, -0.04, -5.1), tips: [new THREE.Vector3(3.34, -0.4, 2.6), new THREE.Vector3(-3.34, -0.4, 2.6)],
        /** thrust 0–1; song 0–1: el diapasón se enciende con la voz. */
        update(time, thrust, song) {
            uniforms.uTime.value = time; uniforms.uThrust.value += (thrust - uniforms.uThrust.value) * 0.09;
            glow.intensity = 3 + uniforms.uThrust.value * 26;
            light.color.set("#ffb45a").multiplyScalar(1.5 + 0.35 * Math.sin(time * 1.8) + song * 5);
        },
        dispose() { hull.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); bump.dispose(); rough.dispose(); },
    };
    return root;
};

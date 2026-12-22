// Anillos: cada mundo lleva el cuerpo de su instrumento en órbita.
//   piano → hilos de oro, de tres en tres, y polvo de marfil · cello → cuatro cuerdas · corno → tubo enrollado con campana
//   coro → velos de luz · fagot → tubo de palisandro con llaves de plata

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** El mundo hace sombra sobre su anillo; `vibrate` añade desplazamiento en el vértice. */
function ringMaterial(params, u, vibrate = "") {
    const m = new THREE.MeshStandardMaterial({ envMapIntensity: params.metalness > 0.5 ? 2.6 : 1.2, ...params });
    // Un velo de luz propia: el metal pulido no desaparece cuando refleja cielo oscuro.
    if (params.metalness > 0.5) { m.emissive.set(params.color); m.emissiveIntensity = 0.03; }
    m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { uSunW: u.uSun, uCenterW: u.uCenter, uRadius: u.uRadius, uClock: u.uTime, uPlay: u.uPulse, uAwake: u.uWake });
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; uniform float uClock; uniform float uPlay; uniform float uAwake; attribute float aKey;")
            .replace("#include <begin_vertex>", `#include <begin_vertex>\n${vibrate}`)
            .replace("#include <project_vertex>", `#include <project_vertex>
                vec4 wp4 = vec4(transformed, 1.0);
                #ifdef USE_INSTANCING
                wp4 = instanceMatrix * wp4;
                #endif
                vWp = (modelMatrix * wp4).xyz;`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; uniform vec3 uSunW; uniform vec3 uCenterW; uniform float uRadius; uniform float uAwake;")
            .replace("#include <opaque_fragment>", `{ vec3 q = vWp - uCenterW; float al = dot(q, uSunW), off = length(q - uSunW * al) / uRadius;
                float lit = al < 0.0 ? smoothstep(0.94, 1.05, off) : 1.0; outgoingLight *= mix(0.1, 1.0, lit);
                outgoingLight = mix(vec3(dot(outgoingLight, vec3(0.3, 0.55, 0.15))) * vec3(0.7, 0.8, 1.05), outgoingLight, 0.25 + 0.75 * uAwake); }
                #include <opaque_fragment>`);
    };
    // Mismo programa para materiales con el mismo desplazamiento.
    m.customProgramCacheKey = () => `ring${vibrate.length}`;
    return m;
}

const keyed = (geo, value = 0) => geo.setAttribute("aKey", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(value), 1));

function instanced(geo, material, matrices, keys) {
    const g = geo.clone();
    g.deleteAttribute("aKey");
    g.setAttribute("aKey", new THREE.InstancedBufferAttribute(Float32Array.from(keys), 1));
    const mesh = new THREE.InstancedMesh(g, material, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.frustumCulled = false;
    return mesh;
}

/** Tubo de radio variable a lo largo de una curva. */
export function taperedTube(curve, radiusAt, steps, sides) {
    const frames = curve.computeFrenetFrames(steps, false), pos = [], nor = [], uv = [], idx = [], p = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i <= steps; i++) {
        const t = i / steps, r = radiusAt(t); curve.getPointAt(t, p);
        for (let j = 0; j <= sides; j++) {
            const a = (j / sides) * Math.PI * 2;
            n.copy(frames.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
            nor.push(n.x, n.y, n.z); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); uv.push(j / sides, t);
            if (i < steps && j < sides) { const k = i * (sides + 1) + j; idx.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1); }
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
}

const M = (x, y, z, ry, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));

// Disco de polvo translúcido, común a varios anillos.
function dustDisc(u, inner, outer, color, strength) {
    const mat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide, transparent: true, depthWrite: false,
        uniforms: { ...u, uTint: { value: new THREE.Color(color) }, uIn: { value: inner }, uOut: { value: outer }, uStr: { value: strength } },
        vertexShader: "varying vec3 vP; varying vec3 vWq; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vWq = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: `uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uCenter; uniform vec3 uTint; uniform float uRadius; uniform float uIn; uniform float uOut; uniform float uStr; uniform float uWake; uniform float uPulse;
            varying vec3 vP; varying vec3 vWq; float h(float x) { return fract(sin(x * 91.7) * 4371.3); } float n1(float x) { float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.0), f * f * (3.0 - 2.0 * f)); }
            void main() { float r = length(vP.xz), t = (r - uIn) / (uOut - uIn);
                float a = (0.25 + 0.75 * n1(r * 34.0)) * (0.45 + 0.55 * n1(r * 130.0)) * smoothstep(0.22, 0.5, n1(r * 11.0 + 4.0)) * smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.8, t);
                vec3 q = vWq - uCenter; float al = dot(q, uSun), off = length(q - uSun * al) / uRadius, lit = al < 0.0 ? smoothstep(0.95, 1.05, off) : 1.0;
                vec3 v = normalize(cameraPosition - vWq); float fw = pow(max(dot(-v, uSun), 0.0), 6.0);
                vec3 tint = mix(vec3(0.42, 0.48, 0.62), uTint, 0.2 + 0.8 * uWake);
                gl_FragColor = vec4(tint * uSunCol * (0.05 + (0.95 + fw * 2.0) * lit) * (1.0 + uPulse), a * uStr); }`,
    });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 160, 1).rotateX(-Math.PI / 2), mat);
    mesh.renderOrder = 2;
    return mesh;
}

const BUILD = {
    piano(u) {
        const g = new THREE.Group();
        const mat = new THREE.ShaderMaterial({
            side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...u },
            // Toda la lámina de cuerdas ondula: cada registro con su propia onda, más viva al sonar el acorde.
            vertexShader: `uniform float uTime; uniform float uPulse; uniform float uWake; varying vec3 vP; varying vec3 vWq; varying vec3 vT; void main() { vP = position; vec3 p = position; float r = length(p.xz), a = atan(p.z, p.x);
                p.y += (sin(a * 5.0 + r * 9.0 - uTime * 0.6) * 0.012 + sin(a * 12.0 + r * 23.0) * sin(uTime * 15.0 + r * 31.0) * 0.018 * uPulse) * (0.3 + 0.7 * uWake);
                vT = mat3(modelMatrix) * vec3(-position.z, 0.0, position.x); vec4 w = modelMatrix * vec4(p, 1.0); vWq = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
            fragmentShader: `uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uCenter; uniform float uRadius; uniform float uTime; uniform float uWake; uniform float uPulse; varying vec3 vP; varying vec3 vWq; varying vec3 vT;
                float h(float x) { return fract(sin(x * 91.7) * 4371.3); }
                void main() { float r = length(vP.xz), s = (r - 1.42) / 0.0145, id = floor(s), f = fract(s) - 0.5, fw = max(fwidth(s), 0.001);
                    // Tres cuerdas juntas y un respiro, como en el arpa de un piano.
                    float on = step(0.5, mod(id, 4.0)) * step(0.0, s) * step(r, 2.3), half_ = 0.075 + 0.05 * step(2.0, r);
                    float line = clamp((half_ + fw * 0.5 - abs(f)) / fw, 0.0, 1.0) * min(1.0, 2.0 * half_ / max(fw, 0.12) + 0.12);
                    vec3 q = vWq - uCenter; float al = dot(q, uSun), off = length(q - uSun * al) / uRadius, lit = al < 0.0 ? smoothstep(0.95, 1.05, off) : 1.0;
                    vec3 v = normalize(cameraPosition - vWq), hv = normalize(uSun + v), t = normalize(vT); float th = dot(t, hv), sp = pow(max(1.0 - th * th, 0.0), 70.0);
                    float run = pow(max(sin(atan(vP.z, vP.x) - uTime * (0.25 + 0.3 * h(floor(id / 4.0))) + h(floor(id / 4.0)) * 40.0), 0.0), 40.0) * uWake;
                    vec3 gold = mix(vec3(0.5, 0.56, 0.7), mix(vec3(1.0, 0.68, 0.28), vec3(1.0, 0.9, 0.72), h(floor(id / 4.0) + 3.0)), 0.2 + 0.8 * uWake);
                    vec3 c = gold * (uSunCol * lit * (0.55 + sp * 3.2) + 0.05) + gold * (run * 1.6 + uPulse * 0.7);
                    float a = on * line * (0.55 + 0.45 * h(id)); gl_FragColor = vec4(c, clamp(a, 0.0, 1.0)); }`,
        });
        const strings = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.32, 320, 24).rotateX(-Math.PI / 2), mat);
        strings.renderOrder = 2;
        g.add(strings, dustDisc(u, 1.5, 2.72, "#efe2c8", 0.26));
        g.userData.shadow = [1.42, 2.3, 0.22];
        return g;
    },
    cello(u) {
        const g = new THREE.Group();
        const vibe = "{ float an = atan(position.z, position.x); transformed.y += sin(an * (6.0 + aKey * 2.0)) * sin(uClock * (17.0 + aKey * 6.0)) * (0.006 * uAwake + 0.075 * uPlay); }";
        ["#e8c27a", "#e2b468", "#d9d4cc", "#eceae6"].forEach((color, i) => {
            const t = new THREE.TorusGeometry(1.5 + i * 0.17, 0.013 - i * 0.0022, 8, 260).rotateX(Math.PI / 2);
            g.add(new THREE.Mesh(keyed(t, i), ringMaterial({ color, roughness: 0.24, metalness: 1 }, u, vibe)));
        });
        // Puentes de arce que sostienen las cuerdas, con clavijas de ébano.
        const bridge = mergeGeometries([new RoundedBoxGeometry(0.66, 0.022, 0.022, 2, 0.009).translate(1.755, -0.03, 0), new THREE.SphereGeometry(0.03, 14, 10).toNonIndexed().translate(1.42, -0.03, 0), new THREE.SphereGeometry(0.03, 14, 10).toNonIndexed().translate(2.09, -0.03, 0)]);
        const at = Array.from({ length: 12 }, (_, i) => M(0, 0, 0, (i / 12) * Math.PI * 2));
        g.add(instanced(bridge, ringMaterial({ color: "#8a4a1e", roughness: 0.38, metalness: 0 }, u, ""), at, at.map(() => 0)));
        g.add(dustDisc(u, 2.2, 2.75, "#f0a860", 0.55));
        g.userData.shadow = [1.5, 2.02, 0.3];
        return g;
    },
    corno(u) {
        const g = new THREE.Group(), pts = [], turns = 2.35, N = 150;
        for (let i = 0; i <= N; i++) {
            const t = i / N, a = -t * turns * Math.PI * 2, r = 1.42 + 0.34 * t + Math.max(0, t - 0.92) * 2.2;
            pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(t * Math.PI * turns * 2) * 0.05 + (t - 0.5) * 0.2 + Math.max(0, t - 0.93) * 2.0, Math.sin(a) * r));
        }
        const tube = taperedTube(new THREE.CatmullRomCurve3(pts), (t) => 0.012 + 0.018 * t + Math.pow(Math.max(0, (t - 0.94) / 0.06), 2.6) * 0.17, 420, 20);
        const brass = ringMaterial({ color: "#e0a03c", roughness: 0.2, metalness: 1, side: THREE.DoubleSide }, u, "");
        g.add(new THREE.Mesh(keyed(tube), brass));
        // Casquillos de unión y tres válvulas.
        const sleeve = new THREE.TorusGeometry(0.026, 0.007, 8, 20), at = [];
        for (let i = 0; i < 16; i++) { const k = Math.floor((i / 16) * N * 0.84) + 3, d = pts[k + 1].clone().sub(pts[k]).normalize(), s = 0.6 + (k / N) * 0.75; at.push(new THREE.Matrix4().compose(pts[k], new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d), new THREE.Vector3(s, s, s))); }
        g.add(instanced(sleeve, ringMaterial({ color: "#f3e2c0", roughness: 0.18, metalness: 1 }, u, ""), at, at.map(() => 0)));
        const valve = mergeGeometries([new THREE.CylinderGeometry(0.075, 0.075, 0.26, 20), new THREE.CylinderGeometry(0.088, 0.088, 0.03, 20).translate(0, 0.13, 0), new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12).translate(0, 0.2, 0)]);
        const vs = [-0.07, 0, 0.07].map((a) => M(Math.cos(a) * 1.6, 0.02, Math.sin(a) * 1.6, 0, 0.5, 0.5, 0.5));
        g.add(instanced(valve, brass, vs, vs.map(() => 0)));
        g.add(dustDisc(u, 1.95, 2.5, "#f0c070", 0.35));
        g.userData.shadow = [1.42, 1.74, 0.35];
        return g;
    },
    coro(u, look) {
        const g = new THREE.Group();
        for (let i = 0; i < 4; i++) {
            const r = 1.36 + i * 0.2, geo = new THREE.CylinderGeometry(r, r * 1.05, 0.62 - i * 0.07, 200, 1, true);
            const mat = new THREE.ShaderMaterial({
                side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
                uniforms: { ...u, uK: { value: i }, uC1: { value: look.glow }, uC2: { value: look.accent } },
                vertexShader: `uniform float uTime; uniform float uK; uniform float uPulse; varying vec2 vU; void main() { vU = uv; vec3 p = position; float a = uv.x * 6.28318;
                    float w = sin(a * 3.0 + uTime * 0.4 + uK * 1.7) * 0.5 + sin(a * 5.0 - uTime * 0.3 + uK) * 0.3; p.y += w * (0.13 + uPulse * 0.16); p.xz *= 1.0 + sin(a * 4.0 + uTime * 0.27 + uK * 2.0) * 0.035;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
                fragmentShader: `uniform float uTime; uniform float uK; uniform float uWake; uniform float uPulse; uniform vec3 uC1; uniform vec3 uC2; varying vec2 vU; void main() { float a = vU.x * 6.28318;
                    float s = 0.5 + 0.5 * sin(a * 60.0 + sin(a * 9.0 + uTime * 0.5) * 5.0 + uK * 3.0), s2 = 0.5 + 0.5 * sin(a * 7.0 - uTime * 0.35 + uK * 2.0);
                    float y = vU.y, v = smoothstep(0.0, 0.12, y) * pow(1.0 - y, 1.8);
                    gl_FragColor = vec4(mix(mix(vec3(0.3, 0.38, 0.6), uC1, uWake), mix(vec3(0.3, 0.34, 0.5), uC2, uWake), y + s2 * 0.3) * v * (0.22 + 0.5 * s) * (0.25 + s2) * (0.4 + 0.75 * uWake + uPulse * 1.6), 1.0); }`,
            });
            const m = new THREE.Mesh(geo, mat); m.renderOrder = 3; g.add(m);
        }
        const pearls = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2, s = 0.018 + 0.03 * ((i * 7) % 5) / 5; return M(Math.cos(a) * 2.12, Math.sin(a * 3) * 0.05, Math.sin(a) * 2.12, 0, s, s, s); });
        g.add(instanced(new THREE.SphereGeometry(1, 16, 12), ringMaterial({ color: "#f3ecf4", roughness: 0.2, metalness: 0.25 }, u, ""), pearls, pearls.map(() => 0)));
        g.userData.shadow = [1.4, 2, 0];
        return g;
    },
    fagot(u) {
        const g = new THREE.Group();
        const wood = ringMaterial({ color: "#6e1f1a", roughness: 0.26, metalness: 0.05 }, u, ""), silver = ringMaterial({ color: "#dfe3ea", roughness: 0.16, metalness: 1 }, u, "transformed.y -= max(0.0, sin(aKey * 1.7 - uClock * 6.0)) * uPlay * 0.35;");
        g.add(new THREE.Mesh(keyed(new THREE.TorusGeometry(1.66, 0.034, 18, 260).rotateX(Math.PI / 2)), wood));
        g.add(new THREE.Mesh(keyed(new THREE.TorusGeometry(1.8, 0.02, 14, 260).rotateX(Math.PI / 2)), wood));
        const band = [], cup = [], rod = [], K = 60;
        for (let i = 0; i < K; i++) {
            const a = (i / K) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
            if (i % 5 === 0) band.push(new THREE.Matrix4().makeRotationY(-a).multiply(M(1.66, 0, 0, 0)), new THREE.Matrix4().makeRotationY(-a).multiply(M(1.8, 0, 0, 0, 0.6, 0.6, 0.6)));
            else { const k = 0.34 + ((i * 3) % 4) * 0.08; cup.push(M(c * 1.66, 0.042, s * 1.66, 0, k, k, k)); rod.push(new THREE.Matrix4().makeRotationY(-a).multiply(M(1.73, 0.046, 0, 0, 0.62, 0.5, 0.5))); }
        }
        g.add(instanced(new THREE.TorusGeometry(0.037, 0.007, 8, 28), silver, band, band.map(() => 0)));
        g.add(instanced(mergeGeometries([new THREE.CylinderGeometry(0.062, 0.05, 0.03, 24), new THREE.TorusGeometry(0.058, 0.01, 6, 24).rotateX(Math.PI / 2).translate(0, 0.016, 0)]), silver, cup, cup.map((_, i) => i)));
        g.add(instanced(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 8).rotateZ(Math.PI / 2), silver, rod, rod.map((_, i) => i)));
        g.add(dustDisc(u, 2.05, 2.5, "#e89a84", 0.45));
        g.userData.shadow = [1.62, 1.82, 0.45];
        return g;
    },
};

export const createRing = (kind, uniforms, look) => BUILD[kind](uniforms, look);

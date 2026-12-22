// La sorpresa: una ballena hecha de estrellas que acude cuando varios mundos vuelven a sonar.

import * as THREE from "three";

const N = 90, K = 44;
// Perfil del lomo y del vientre a lo largo del cuerpo (0 = hocico, 1 = pedúnculo).
const body = (t) => { const head = Math.min(1, t / 0.32) ** 0.55, tail = 1 - Math.max(0, (t - 0.36) / 0.64) ** 1.25; return Math.max(0.018, 0.17 * head * tail); };

function surface() {
    const pos = [], along = [], idx = [];
    const patch = (nu, nv, fn) => { const base = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, y, z, s] = fn(i / nu, j / nv); pos.push(x, y, z); along.push(s); if (i < nu && j < nv) { const k = base + i * (nv + 1) + j; idx.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); } } };
    patch(N, K, (t, v) => { const a = v * Math.PI * 2, r = body(t), c = Math.cos(a), s = Math.sin(a), belly = s < 0 ? 1.12 - 0.02 * Math.cos(a * 26) * (t < 0.5 ? 1 : 0) : 0.82; return [c * r * 0.92, s * r * belly - (t < 0.3 ? 0.03 * (1 - t / 0.3) : 0), t - 0.42, t]; });
    for (const s of [1, -1]) {
        // Aletas pectorales y cola: láminas con cuerda y flecha.
        patch(22, 8, (u, v) => { const ch = 0.095 * (1 - u ** 2.2) + 0.006; return [s * (0.13 + u * 0.36), -0.08 - u * 0.12 - Math.sin(u * 2.4) * 0.03, -0.17 + u * 0.24 + (v - 0.5) * ch * 1.6, 0.25 + u * 0.12]; });
        patch(20, 7, (u, v) => { const ch = 0.12 * (1 - u ** 1.7) + 0.004; return [s * (0.004 + u * 0.25), 0.0, 0.565 + u * 0.12 - Math.sin(u * 3.1) * 0.03 + (v - 0.4) * ch, 1 + u * 0.12]; });
    }
    patch(8, 6, (u, v) => [0, body(0.7) * 0.8 + u * 0.05, 0.26 + u * 0.05 + (v - 0.5) * 0.09 * (1 - u), 0.7]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 1)); g.setIndex(idx); g.computeVertexNormals();
    return g;
}

const SWIM = "uniform float uTime; attribute float aAlong; vec3 swim(vec3 p) { float s = max(aAlong - 0.12, 0.0); p.y += sin(aAlong * 3.6 - uTime * 0.85) * 0.095 * s * s * 1.6; p.y += sin(uTime * 0.85 - 0.6) * abs(p.x) * abs(p.x) * 0.7 * step(aAlong, 0.6); return p; }";

export class Whale {
    constructor(shared) {
        this.group = new THREE.Group(); this.group.visible = false; this.show = 0; this.target = 0; this.length = 150;
        const g = surface(), u = { uTime: shared.uTime, uShow: { value: 0 }, uPx: { value: 1 } };
        this.u = u;
        const skin = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
            vertexShader: `${SWIM} varying vec3 vN; varying vec3 vV; varying float vS; void main() { vec4 v = modelViewMatrix * vec4(swim(position), 1.0); vN = normalMatrix * normal; vV = -v.xyz; vS = aAlong; gl_Position = projectionMatrix * v; }`,
            fragmentShader: "uniform float uShow; uniform float uTime; varying vec3 vN; varying vec3 vV; varying float vS; void main() { float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); vec3 c = mix(vec3(0.3, 0.75, 0.95), vec3(1.0, 0.66, 0.36), smoothstep(0.1, 1.0, vS)); gl_FragColor = vec4(c * (pow(f, 2.6) * 0.42 + 0.018 + 0.05 * pow(max(sin(vS * 9.0 - uTime * 1.3), 0.0), 8.0)) * uShow, 1.0); }" }));
        const pg = new THREE.BufferGeometry(), src = g.attributes.position, pick = [], count = src.count, jitter = [], al = [];
        for (let i = 0; i < 4600; i++) { const k = Math.floor(Math.random() * count); pick.push(src.getX(k) + (Math.random() - 0.5) * 0.012, src.getY(k) + (Math.random() - 0.5) * 0.012, src.getZ(k) + (Math.random() - 0.5) * 0.012); jitter.push(Math.random()); al.push(g.attributes.aAlong.getX(k)); }
        pg.setAttribute("position", new THREE.Float32BufferAttribute(pick, 3)); pg.setAttribute("aRnd", new THREE.Float32BufferAttribute(jitter, 1)); pg.setAttribute("aAlong", new THREE.Float32BufferAttribute(al, 1));
        const stars = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: `${SWIM} attribute float aRnd; uniform float uShow; uniform float uPx; varying vec3 vC; void main() { vec3 p = swim(position); p += normalize(p + 0.001) * (1.0 - uShow) * (0.2 + aRnd * 0.9); vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; float big = pow(aRnd, 14.0);
                gl_PointSize = clamp((0.35 + big * 2.4) * uPx * 1000.0 / max(-v.z, 1.0), 1.0, 22.0); vC = mix(vec3(0.55, 0.88, 1.0), vec3(1.0, 0.78, 0.5), smoothstep(0.1, 1.0, aAlong)) * (0.35 + big * 2.2) * (0.6 + 0.4 * sin(uTime * (1.0 + aRnd * 3.0) + aRnd * 60.0)) * uShow; }`,
            fragmentShader: "varying vec3 vC; void main() { float r = length(gl_PointCoord * 2.0 - 1.0); gl_FragColor = vec4(vC * exp(-r * r * 4.5), 1.0); }" }));
        this.group.add(skin, stars); this.group.scale.setScalar(this.length); this.group.traverse((o) => { o.frustumCulled = false; o.renderOrder = 1; });
        this.origin = new THREE.Vector3(); this.side = new THREE.Vector3(); this.path = new THREE.Vector3(); this.t = 0; this.look = new THREE.Vector3();
    }

    /** Cruza por delante del jugador, a cierta altura. */
    call(position, forward, up) {
        if (this.group.visible) return;
        this.side.crossVectors(forward, up).normalize(); this.origin.copy(position).addScaledVector(forward, 330).addScaledVector(up, 75);
        this.path.copy(forward).multiplyScalar(-0.25); this.t = -1; this.group.visible = true; this.target = 1; this.group.up.copy(up);
    }

    update(dt, px) {
        if (!this.group.visible) return;
        this.t += dt / 26; this.u.uPx.value = px;
        if (this.t > 0.75) this.target = 0;
        this.show += (this.target - this.show) * (1 - Math.exp(-0.55 * dt)); this.u.uShow.value = this.show;
        const at = (t, out) => out.copy(this.origin).addScaledVector(this.side, t * 330).addScaledVector(this.path, t * 260).addScaledVector(this.group.up, Math.sin(t * 2.2) * 34);
        at(this.t, this.group.position); at(this.t - 0.02, this.look); this.group.lookAt(this.look);
        if (this.target === 0 && this.show < 0.01) { this.group.visible = false; this.show = 0; }
    }

    dispose() { this.group.children.forEach((c) => { c.geometry.dispose(); c.material.dispose(); }); }
}

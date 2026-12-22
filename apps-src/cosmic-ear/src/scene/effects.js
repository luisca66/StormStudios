// Efectos: chispas en la GPU, cuerdas de luz (voz y constelación), onda expansiva, polvo y estelas.

import * as THREE from "three";

const MAX = 3000;

/** Chispas: estallan libres o viajan en arco hasta un destino. */
export class Sparks {
    constructor(shared) {
        const g = new THREE.BufferGeometry();
        this.a = {};
        for (const [name, size] of [["position", 3], ["aVel", 3], ["aEnd", 3], ["aCol", 3], ["aLife", 4]]) { this.a[name] = new THREE.BufferAttribute(new Float32Array(MAX * size), size).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, this.a[name]); }
        this.next = 0; this.shared = shared;
        this.px = { value: 1 };
        this.points = new THREE.Points(g, new THREE.ShaderMaterial({
            uniforms: { uTime: shared.uTime, uPx: this.px }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: `attribute vec3 aVel; attribute vec3 aEnd; attribute vec3 aCol; attribute vec4 aLife; uniform float uTime; uniform float uPx; varying vec3 vC;
                void main() { float t = (uTime - aLife.x) / max(aLife.y, 0.001); vec3 p; float s = uTime - aLife.x;
                    if (t < 0.0 || t > 1.0 || aLife.y <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
                    if (aLife.w > 0.5) { float e = t * t * (3.0 - 2.0 * t); vec3 c = position + aVel; p = mix(mix(position, c, e), mix(c, aEnd, e), e); } else p = position + aVel * (1.0 - exp(-1.7 * s)) / 1.7;
                    vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(aLife.z * uPx * 620.0 / max(-v.z, 1.0), 1.0, 46.0);
                    vC = aCol * smoothstep(0.0, 0.06, t) * pow(1.0 - t, aLife.w > 0.5 ? 0.4 : 1.5); }`,
            fragmentShader: "varying vec3 vC; void main() { float r = length(gl_PointCoord * 2.0 - 1.0); gl_FragColor = vec4(vC * exp(-r * r * 5.0), 1.0); }",
        }));
        this.points.frustumCulled = false; this.points.renderOrder = 7;
    }

    emit(p, v, color, life, size, end = null) {
        const i = this.next++ % MAX, a = this.a;
        a.position.setXYZ(i, p.x, p.y, p.z); a.aVel.setXYZ(i, v.x, v.y, v.z); a.aCol.setXYZ(i, color.r, color.g, color.b);
        a.aEnd.setXYZ(i, end?.x ?? 0, end?.y ?? 0, end?.z ?? 0); a.aLife.setXYZW(i, this.shared.uTime.value + (end ? Math.random() * 0.7 : 0), life, size, end ? 1 : 0);
        for (const k in a) a[k].needsUpdate = true;
    }

    /** La luna se rompe: esquirlas y un río de luz hacia el mundo. */
    shatter(from, to, radius, color) {
        const v = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Vector3(), hot = color.clone().multiplyScalar(2.2), pale = color.clone().lerp(new THREE.Color("#fff2dc"), 0.6).multiplyScalar(2.6);
        for (let i = 0; i < 260; i++) { v.randomDirection(); p.copy(from).addScaledVector(v, radius * 0.8); this.emit(p, v.multiplyScalar(radius * (1.2 + Math.random() * 6)), i % 3 ? hot : pale, 0.8 + Math.random() * 1.5, radius * (0.02 + Math.random() * 0.06)); }
        for (let i = 0; i < 280; i++) { v.randomDirection().multiplyScalar(radius * (1 + Math.random() * 2.4)); p.copy(from).addScaledVector(e.randomDirection(), radius * 0.4); e.randomDirection().multiplyScalar(radius * 1.4).add(to); this.emit(p, v, i % 4 ? hot : pale, 0.9 + Math.random() * 0.9, radius * (0.03 + Math.random() * 0.05), e); }
    }

    /** Lluvia de luz alrededor de un mundo que despierta. */
    bloom(center, radius, color) {
        const v = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
        for (let i = 0; i < 900; i++) { v.randomDirection(); p.copy(center).addScaledVector(v, radius * 1.04); c.copy(color).lerp(new THREE.Color("#fff0d0"), Math.random() * 0.8).multiplyScalar(1.7); this.emit(p, v.multiplyScalar(radius * (0.25 + Math.random() * 1.7)), c, 1.8 + Math.random() * 2.6, 0.06 + Math.random() * 0.16); }
    }

    dispose() { this.points.geometry.dispose(); this.points.material.dispose(); }
}

const STRIP = new THREE.PlaneGeometry(1, 2, 80, 1).translate(0.5, 0, 0);

/** Cuerda de luz entre dos puntos; vibra con `amp`. */
export function createString(shared, { width = 1, strands = 3, color = "#ffe2b0" } = {}) {
    const u = { uTime: shared.uTime, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uWidth: { value: width }, uAmp: { value: 0 }, uCol: { value: new THREE.Color(color) }, uPower: { value: 0 }, uFocus: { value: 0 }, uGrow: { value: 1 } };
    const mesh = new THREE.Mesh(STRIP, new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, defines: { STRANDS: strands },
        vertexShader: `uniform vec3 uA; uniform vec3 uB; uniform float uWidth; varying vec2 vS; void main() { vS = position.xy; vec3 p = mix(uA, uB, position.x), s = normalize(cross(uB - uA, cameraPosition - p)); gl_Position = projectionMatrix * viewMatrix * vec4(p + s * position.y * uWidth, 1.0); }`,
        fragmentShader: `uniform float uTime; uniform float uAmp; uniform float uPower; uniform float uFocus; uniform float uGrow; uniform vec3 uCol; varying vec2 vS; void main() { float x = vS.x, env = pow(max(sin(3.14159 * x), 0.0), 0.7), g = 0.0;
            for (int i = 0; i < STRANDS; i++) { float k = float(i); float f = mix(1.6 + k * 0.9, 3.0, uFocus), sp = mix(9.0 + k * 3.3, 12.0, uFocus), ph = mix(k * 2.1, 0.0, uFocus * 0.85);
                float y = env * uAmp * (0.75 - k * 0.1) * sin(x * f * 6.28318 - uTime * sp + ph), d = abs(vS.y - y); g += 0.010 / (d + 0.012) * smoothstep(1.0, 0.55, abs(vS.y)); }
            float cut = smoothstep(uGrow + 0.002, uGrow - 0.02, x) + exp(-abs(x - uGrow) * 60.0) * step(uGrow, 0.999) * 3.0;
            gl_FragColor = vec4(uCol * max(g - 0.03, 0.0) * uPower * cut * smoothstep(0.0, 0.02, x) * smoothstep(1.0, 0.98, x), 1.0); }`,
    }));
    mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false;
    return { mesh, u, set(a, b) { u.uA.value.copy(a); u.uB.value.copy(b); }, dispose() { mesh.removeFromParent(); mesh.material.dispose(); } };
}

/** Onda expansiva esférica, vista solo en su filo. */
export class Shockwave {
    constructor() {
        this.u = { uT: { value: 1 }, uCol: { value: new THREE.Color() } };
        this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({
            uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
            vertexShader: "varying vec3 vN; varying vec3 vW; void main() { vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
            fragmentShader: "uniform float uT; uniform vec3 uCol; varying vec3 vN; varying vec3 vW; void main() { float e = 1.0 - abs(dot(normalize(vN), normalize(vW - cameraPosition))); gl_FragColor = vec4(uCol * (pow(e, 9.0) * 2.6 + pow(e, 3.0) * 0.12) * pow(1.0 - uT, 1.6), 1.0); }",
        }));
        this.mesh.visible = false; this.mesh.renderOrder = 6;
    }
    fire(center, radius, color) { this.t = 0; this.radius = radius; this.mesh.position.copy(center); this.u.uCol.value.copy(color).lerp(new THREE.Color("#ffeccc"), 0.5); this.mesh.visible = true; }
    update(dt) { if (!this.mesh.visible) return; this.t += dt / 2.6; this.u.uT.value = this.t; this.mesh.scale.setScalar(this.radius * (1.02 + (1 - (1 - Math.min(1, this.t)) ** 3) * 4.6)); if (this.t >= 1) this.mesh.visible = false; }
    dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

/** Polvo que rodea a la cámara: motas en calma, líneas al correr, túnel al saltar. */
export class Dust {
    constructor(count) {
        const pos = new Float32Array(count * 6), side = new Float32Array(count * 2), v = new THREE.Vector3();
        for (let i = 0; i < count; i++) { v.set(Math.random(), Math.random(), Math.random()); v.toArray(pos, i * 6); v.toArray(pos, i * 6 + 3); side[i * 2 + 1] = 1; }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aSide", new THREE.BufferAttribute(side, 1));
        this.u = { uOffset: { value: new THREE.Vector3() }, uStretch: { value: new THREE.Vector3() }, uCol: { value: new THREE.Color("#ffe6c4") }, uPower: { value: 0.3 } };
        this.mesh = new THREE.LineSegments(g, new THREE.ShaderMaterial({
            uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: `attribute float aSide; uniform vec3 uOffset; uniform vec3 uStretch; uniform float uPower; varying float vA; void main() { vec3 p = (fract(position - uOffset / 130.0) - 0.5) * 130.0; float d = length(p);
                p += uStretch * (aSide - 0.5) * (0.5 + position.x); vA = smoothstep(65.0, 30.0, d) * smoothstep(3.0, 9.0, d) * uPower * (0.4 + position.y); gl_Position = projectionMatrix * viewMatrix * vec4(p + cameraPosition, 1.0); }`,
            fragmentShader: "uniform vec3 uCol; varying float vA; void main() { gl_FragColor = vec4(uCol * vA, 1.0); }",
        }));
        this.mesh.frustumCulled = false; this.mesh.renderOrder = 4;
        this.travel = new THREE.Vector3();
    }
    /** velocity en unidades/s; warp 0–1 alarga las líneas. */
    update(dt, velocity, warp, up) {
        this.travel.addScaledVector(velocity, dt);
        this.travel.set(this.travel.x % 130, this.travel.y % 130, this.travel.z % 130);
        this.u.uOffset.value.copy(this.travel);
        this.u.uStretch.value.copy(velocity).multiplyScalar(0.022 + warp * 0.05).addScaledVector(up, 0.07);
        this.u.uPower.value = 0.22 + Math.min(0.5, velocity.length() / 300) + warp * 0.9;
    }
    dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

/** Estelas de las puntas de ala. */
export class Trail {
    constructor(length = 26) {
        this.n = length; this.points = Array.from({ length }, () => new THREE.Vector3()); this.ready = false;
        const g = new THREE.BufferGeometry(), idx = [], al = new Float32Array(length * 2);
        for (let i = 0; i < length; i++) { al[i * 2] = al[i * 2 + 1] = 1 - i / (length - 1); if (i < length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
        this.pos = new THREE.BufferAttribute(new Float32Array(length * 6), 3).setUsage(THREE.DynamicDrawUsage);
        g.setAttribute("position", this.pos); g.setAttribute("aAge", new THREE.BufferAttribute(al, 1)); g.setIndex(idx);
        this.u = { uPower: { value: 0 } };
        this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
            vertexShader: "attribute float aAge; varying float vA; void main() { vA = aAge; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
            fragmentShader: "uniform float uPower; varying float vA; void main() { gl_FragColor = vec4(vec3(1.0, 0.72, 0.4) * vA * vA * uPower, 1.0); }" }));
        this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.acc = 0; this.up = new THREE.Vector3();
    }
    reset() { this.ready = false; }
    update(dt, tip, up, power) {
        if (!this.ready) { this.points.forEach((p) => p.copy(tip)); this.ready = true; }
        this.acc += dt;
        if (this.acc > 1 / 60) { this.acc = 0; const last = this.points.pop(); this.points.unshift(last); }
        this.points[0].copy(tip);
        this.points.forEach((p, i) => { const w = 0.017 * (1 - i / this.n); this.pos.setXYZ(i * 2, p.x + up.x * w, p.y + up.y * w, p.z + up.z * w); this.pos.setXYZ(i * 2 + 1, p.x - up.x * w, p.y - up.y * w, p.z - up.z * w); });
        this.pos.needsUpdate = true; this.u.uPower.value = power;
    }
    dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

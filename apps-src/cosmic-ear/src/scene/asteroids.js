// Rocas a la deriva: cinturones en algunos mundos y un campo suelto. Adorno, sin colisión.

import * as THREE from "three";

const VERT = /* glsl */`
attribute vec4 aSpin; uniform float uTime; varying vec3 vO; varying vec3 vNw; varying vec3 vWp; varying vec4 vQ;
vec3 rot(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() { float a = uTime * aSpin.w; vQ = vec4(aSpin.xyz * sin(a), cos(a)); vO = position; vec3 p = rot(position, vQ); mat3 m = mat3(modelMatrix) * mat3(instanceMatrix);
    vNw = normalize(m * rot(normal, vQ)); vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = /* glsl */`
uniform samplerCube tColor; uniform samplerCube tRelief; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uRim; varying vec3 vO; varying vec3 vNw; varying vec3 vWp; varying vec4 vQ;
vec3 rot(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() { vec3 o = normalize(vO), b = textureCube(tRelief, o).rgb * 2.0 - 1.0, c = textureCube(tColor, o).rgb; vec3 n = normalize(vNw + rot(normalize(b) - o, vQ) * 1.2), v = normalize(cameraPosition - vWp);
    float nl = max(dot(n, uSun), 0.0), rim = pow(1.0 - max(dot(vNw, v), 0.0), 3.0);
    vec3 col = c * c * vec3(1.05, 0.9, 0.8) * (uSunCol * 2.1 * nl + vec3(0.03, 0.03, 0.05)) + uRim * rim * 0.10 * smoothstep(-0.4, 0.4, dot(vNw, uSun) + 0.3); gl_FragColor = vec4(col, 1.0); }`;

const rocks = Array.from({ length: 3 }, (_, v) => {
    const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, d = new THREE.Vector3(), dirs = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(Math.sin(i * 12.9 + v * 7), Math.sin(i * 78.2 + v * 3), Math.sin(i * 37.7 + v * 11)).normalize());
    for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let r = 1; dirs.forEach((k, j) => { const c = d.dot(k); r = Math.min(r, (0.72 + 0.03 * j) / Math.max(0.3, c)); }); r *= 1 + 0.07 * Math.sin(d.x * 5 + v) * Math.sin(d.y * 6) + 0.03 * Math.sin(d.z * 15); p.setXYZ(i, d.x * r * (1 + v * 0.12), d.y * r * (0.8 + v * 0.05), d.z * r); }
    g.computeVertexNormals();
    // La icosfera no comparte vértices: se promedia la normal por posición para que la roca sea suave.
    const map = new Map(), n = g.attributes.normal, key = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    for (let i = 0; i < p.count; i++) { const k = key(i); if (!map.has(k)) map.set(k, new THREE.Vector3()); map.get(k).add(d.fromBufferAttribute(n, i)); }
    for (let i = 0; i < p.count; i++) { d.copy(map.get(key(i))).normalize(); n.setXYZ(i, d.x, d.y, d.z); }
    return g;
});

export function createAsteroids(library, planets, shared, extent) {
    const root = new THREE.Group(), w = library.get("luna", 1), spots = [];
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...shared, tColor: { value: w.color.texture }, tRelief: { value: w.relief.texture }, uRim: { value: new THREE.Color("#ffb890") } } });
    planets.filter((_, i) => i % 3 === 1).forEach((pl) => {
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5 * Math.random(), 0, 0.6 * (Math.random() - 0.5)));
        for (let i = 0; i < 44; i++) { const a = Math.random() * Math.PI * 2, r = pl.radius * (3.9 + Math.random() * 1.1); spots.push({ p: new THREE.Vector3(Math.cos(a) * r, (Math.random() - 0.5) * pl.radius * 0.4, Math.sin(a) * r).applyQuaternion(q).add(pl.group.position), s: 0.35 + Math.random() ** 3 * 3.4 }); }
    });
    for (let tries = 0, n = 0; n < 110 && tries < 1500; tries++) {
        const p = new THREE.Vector3((Math.random() - 0.5) * 2 * extent, (Math.random() - 0.5) * extent * 0.7, (Math.random() - 0.5) * 2 * extent);
        if (p.length() < 40 || planets.some((pl) => pl.group.position.distanceTo(p) < pl.radius * 3.6)) continue;
        spots.push({ p, s: 0.6 + Math.random() ** 3 * 5 }); n++;
    }
    rocks.forEach((geo, v) => {
        const mine = spots.filter((_, i) => i % rocks.length === v), g = geo.clone(), spin = new Float32Array(mine.length * 4), mesh = new THREE.InstancedMesh(g, mat, mine.length), m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), ax = new THREE.Vector3();
        mine.forEach((s, i) => { ax.randomDirection().toArray(spin, i * 4); spin[i * 4 + 3] = (Math.random() - 0.5) * 0.3; q.setFromEuler(e.set(Math.random() * 6, Math.random() * 6, 0)); mesh.setMatrixAt(i, m.compose(s.p, q, new THREE.Vector3(s.s, s.s, s.s))); });
        g.setAttribute("aSpin", new THREE.InstancedBufferAttribute(spin, 4)); mesh.frustumCulled = false; root.add(mesh);
    });
    root.userData.dispose = () => { root.children.forEach((c) => { c.geometry.dispose(); c.dispose(); }); mat.dispose(); root.removeFromParent(); };
    return root;
}

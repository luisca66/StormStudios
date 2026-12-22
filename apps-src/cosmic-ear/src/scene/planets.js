// Mundos del juego: el acorde (igual que siempre), su cuerpo, su anillo y sus lunas.

import * as THREE from "three";
import { INSTRUMENTS, NOTES, NOTE_COLORS, shuffleArray } from "../config.js";
import { createRing } from "./rings.js";
import { createBody } from "./worlds.js";

const NAMES = ["Arioso", "Vesper", "Notturno", "Fermata", "Cadenza", "Barcarola", "Serenata", "Cantabile", "Elegía", "Aurora", "Rondó", "Sarabanda", "Pavana", "Berceuse", "Partita", "Lontano", "Dolce", "Maestoso", "Tarantela", "Preludio", "Romanza", "Sonora", "Largo", "Vivace", "Toccata", "Siciliana", "Chacona", "Gavota", "Morendo", "Celesta"];
export const planetNames = () => shuffleArray(NAMES);

export const generatePlanet = (id, pos, numMoons, instrumentOption, name = NAMES[id % NAMES.length]) => {
    const notes = [];
    const semitones = shuffleArray(Array.from({ length: 60 }, (_, i) => i)).slice(0, numMoons);
    for (const semitone of semitones) {
        const ni = semitone % 12;
        const octave = 2 + Math.floor(semitone / 12);
        notes.push({ note: NOTES[ni], index: ni, octave, solved: false });
    }
    notes.sort((a, b) => a.octave !== b.octave ? a.octave - b.octave : a.index - b.index);
    return { id, position: pos, notes, instrument: instrumentOption, name, completed: false };
};

// El instrumento decide el mundo; con «Aleatorio» se reparte por id.
export const planetKind = (instrument, id) => (INSTRUMENTS.includes(instrument) ? instrument : INSTRUMENTS[id % INSTRUMENTS.length]).toLowerCase();

const MOON_VERT = "varying vec3 vO; varying vec3 vN; varying vec3 vW; void main() { vO = position; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
const MOON_FRAG = /* glsl */`
uniform samplerCube tColor; uniform samplerCube tRelief; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uNote; uniform mat3 uRot;
uniform float uHeat; uniform float uOpen; uniform float uTime; varying vec3 vO; varying vec3 vN; varying vec3 vW;
void main() {
    vec3 o = normalize(vO), g = normalize(vN), v = normalize(cameraPosition - vW); vec4 a = textureCube(tColor, o), b = textureCube(tRelief, o);
    float d = a.r * 0.8 + (1.0 - b.a) * 0.35 - uOpen * 1.35; if (d < 0.0) discard;
    vec3 n = normalize(uRot * (b.rgb * 2.0 - 1.0)), col = a.rgb * a.rgb; float nl = max(dot(n, uSun), 0.0) * smoothstep(-0.05, 0.2, dot(g, uSun)), rim = pow(1.0 - max(dot(g, v), 0.0), 3.0);
    vec3 c = col * uSunCol * 2.2 * nl + col * (vec3(0.03, 0.032, 0.05) + uNote * 0.1);
    float beat = 0.75 + 0.25 * sin(uTime * 2.4);
    c += uNote * b.a * (0.75 * beat + uHeat * 5.5) + uNote * rim * (0.35 + uHeat * 1.4) + uNote * exp(-d * 16.0) * step(0.001, uOpen) * 5.0;
    gl_FragColor = vec4(c, 1.0);
}`;
const MOON_GEO = new THREE.SphereGeometry(1, 40, 28), CORE_GEO = new THREE.SphereGeometry(1, 20, 14), QUAD = new THREE.PlaneGeometry(2, 2);

// Destello con el arco de sostén: aparece alrededor de la luna que toca cantar.
const FLARE_VERT = "uniform float uSize; varying vec2 vU; void main() { vU = position.xy; vec4 v = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); v.xy += position.xy * uSize; gl_Position = projectionMatrix * v; }";
const FLARE_FRAG = /* glsl */`
uniform vec3 uNote; uniform float uGlow; uniform float uActive; uniform float uHold; uniform float uMatch; uniform float uVoice; uniform float uTime; varying vec2 vU;
void main() {
    float r = length(vU); vec3 c = uNote * (exp(-r * r * 26.0) * 1.1 + 0.02 / (r * r * 8.0 + 0.05) * smoothstep(1.0, 0.3, r)) * uGlow;
    float a = fract(atan(vU.x, vU.y) / 6.28318 + 1.0), R = 0.56 + 0.012 * sin(uTime * 3.0) * (1.0 - uMatch);
    float line = smoothstep(0.012, 0.0, abs(r - R)), wide = smoothstep(0.034, 0.012, abs(r - R)), tick = smoothstep(0.012, 0.004, abs(r - R - 0.07)) * step(0.5, fract(a * 36.0));
    float arc = step(a, uHold) * step(0.002, uHold);
    float w1 = sin(a * 6.28318 * 9.0 + uTime * 7.0) * 0.034 * uVoice; float wave = (smoothstep(0.014, 0.0, abs(r - R - 0.13 - w1)) + smoothstep(0.014, 0.0, abs(r - R - 0.13 + w1))) * uVoice;
    vec3 ivory = vec3(1.0, 0.92, 0.78);
    c += uActive * (ivory * line * 0.55 + ivory * tick * 0.3 + mix(ivory, uNote, 0.45) * wide * arc * 3.2 + mix(ivory * 0.5, uNote * 1.6, uMatch) * wave * 0.8);
    gl_FragColor = vec4(c, 1.0);
}`;

const noteColor = (note) => { const c = new THREE.Color(NOTE_COLORS[note]), h = {}; c.getHSL(h); return c.setHSL(h.h, 0.92, 0.56); };
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
const ease = (x) => x * x * (3 - 2 * x);

export class Planet {
    constructor(library, data, { radius, variant = 0, kind, shared, axis, spin = 1 }) {
        this.data = data; this.kind = kind; this.radius = radius; this.spin = spin;
        this.group = new THREE.Group();
        this.group.position.copy(data.position);
        const { body, halo, uniforms, look } = createBody(library, kind, variant, shared);
        this.body = body; this.halo = halo; this.uniforms = uniforms; this.look = look;
        uniforms.uRadius = { value: radius };
        this.tilt = new THREE.Group();
        this.tilt.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
        this.tilt.scale.setScalar(radius);
        this.ring = createRing(kind, uniforms, look);
        this.tilt.add(body, this.ring);
        halo.scale.multiplyScalar(radius);
        this.group.add(this.tilt, halo);
        const [r0, r1, k] = this.ring.userData.shadow;
        uniforms.uRing.value.set(axis.x, axis.y, axis.z, k);
        uniforms.uRingR.value.set(r0 * radius, r1 * radius);
        this.wake = 0; this.wakeTarget = 0; this.pulse = 0; this.hover = 0; this.arrange = 0; this.arrangeTarget = 0; this.slots = null;
        this.moons = data.notes.map((note, i) => this.makeMoon(library, note, i, shared));
    }

    makeMoon(library, note, i, shared) {
        const w = library.get("luna", i % 3), color = noteColor(note.note), root = new THREE.Group();
        const u = { ...shared, tColor: { value: w.color.texture }, tRelief: { value: w.relief.texture }, uNote: { value: color }, uRot: { value: new THREE.Matrix3() }, uHeat: { value: 0 }, uOpen: { value: 0 } };
        const shell = new THREE.Mesh(MOON_GEO, new THREE.ShaderMaterial({ vertexShader: MOON_VERT, fragmentShader: MOON_FRAG, uniforms: u, side: THREE.DoubleSide }));
        const size = this.radius * (0.105 + 0.018 * ((i * 2) % 3));
        shell.scale.setScalar(size);
        const core = new THREE.Mesh(CORE_GEO, new THREE.MeshBasicMaterial({ color: color.clone().lerp(new THREE.Color(1, 1, 1), 0.35).multiplyScalar(2.6) }));
        core.scale.setScalar(size * 0.42); core.visible = false;
        const f = { uTime: shared.uTime, uNote: { value: color }, uSize: { value: size * 3.1 }, uGlow: { value: 0.12 }, uActive: { value: 0 }, uHold: { value: 0 }, uMatch: { value: 0 }, uVoice: { value: 0 } };
        const flare = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({ vertexShader: FLARE_VERT, fragmentShader: FLARE_FRAG, uniforms: f, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        flare.frustumCulled = false; flare.renderOrder = 6;
        root.add(shell, core, flare);
        this.group.add(root);
        return { root, shell, core, u, f, color, size, orbit: this.radius * (2.35 + i * 0.2), speed: 0.16 + i * 0.045, offset: (i / this.data.notes.length) * Math.PI * 2, tilt: 0.35 + i * 0.22, open: 0, solved: note.solved, heat: 0, active: 0 };
    }

    /** Coloca las lunas en arco frente al jugador (de grave a aguda) o las devuelve a su órbita. */
    setArrangement(slots) { if (slots) this.slots = slots; this.arrangeTarget = slots ? 1 : 0; }

    solveMoon(i, direction) {
        this.moons[i].solved = true;
        if (this.wakeTarget === 0) this.uniforms.uWakeDir.value.copy(direction);
        this.wakeTarget = this.moons.filter((m) => m.solved).length / this.moons.length;
        this.pulse = 1;
    }

    awaken() { this.wake = this.wakeTarget = 1; }

    /** voice: { active, hold, match, level } solo para el mundo que se está cantando. */
    update(dt, time, camera, voice) {
        const u = this.uniforms, k = (rate) => 1 - Math.exp(-rate * dt);
        this.wake += (this.wakeTarget - this.wake) * k(1.1);
        if (this.wakeTarget - this.wake < 0.004) this.wake = this.wakeTarget;
        this.pulse *= Math.exp(-1.15 * dt);
        this.hoverNow = (this.hoverNow ?? 0) + (this.hover - (this.hoverNow ?? 0)) * k(8);
        this.arrange += THREE.MathUtils.clamp(this.arrangeTarget - this.arrange, -dt / 1.4, dt / 1.4);
        u.uWake.value = this.wake; u.uPulse.value = this.pulse; u.uHover.value = this.hoverNow;
        u.uCenter.value.copy(this.group.position);
        this.body.rotation.y += dt * 0.022 * this.spin;
        this.ring.rotation.y += dt * 0.035 * this.spin * (0.3 + 0.7 * this.wake);
        this.group.updateMatrixWorld();
        u.uRot.value.setFromMatrix4(this.body.matrixWorld).multiplyScalar(1 / this.radius);
        const far = camera.position.distanceTo(this.group.position), near = far < this.radius * 26;
        const arr = ease(this.arrange);
        this.moons.forEach((m, i) => {
            const a = time * m.speed + m.offset;
            tmpA.set(Math.cos(a) * m.orbit, Math.sin(a) * Math.sin(m.tilt) * m.orbit * 0.55, Math.sin(a) * m.orbit);
            if (arr > 0 && this.slots) { tmpB.copy(this.slots[i]); tmpB.y += Math.sin(time * 0.9 + i * 1.3) * m.size * 0.14; tmpA.lerp(tmpB, arr); }
            m.root.position.copy(tmpA);
            const on = voice && voice.active === i ? 1 : 0;
            m.active += (on - m.active) * k(7);
            m.heat += ((on ? voice.hold * 0.8 + voice.match * 0.35 : 0) - m.heat) * k(10);
            m.open += ((m.solved ? 1 : 0) - m.open) * k(m.solved ? 1.7 : 6);
            m.shell.visible = near && m.open < 0.985;
            m.core.visible = m.open > 0.02 && near;
            m.shell.rotation.set(m.tilt, time * 0.12 + i, 0);
            m.shell.scale.setScalar(m.size * (1 + m.open * 0.16));
            m.shell.updateMatrixWorld();
            m.u.uRot.value.setFromMatrix4(m.shell.matrixWorld).multiplyScalar(1 / m.shell.scale.x);
            m.u.uHeat.value = m.heat; m.u.uOpen.value = m.open;
            const f = m.f;
            f.uGlow.value = 0.1 + m.heat * 0.7 + m.open * (0.8 + 1.8 * (1 - m.open)) + (near ? 0 : 0.5);
            f.uSize.value = m.size * (near ? 3.1 : 2.2);
            f.uActive.value = m.active; f.uHold.value = on ? voice.hold : 0; f.uMatch.value = on ? voice.match : 0; f.uVoice.value = on ? voice.level : 0;
        });
    }

    moonPosition(i, target) { return target.copy(this.moons[i].root.position).add(this.group.position); }

    dispose() {
        this.group.traverse((o) => {
            if (!o.material) return;
            (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
            if (![MOON_GEO, CORE_GEO, QUAD, this.body.geometry].includes(o.geometry)) o.geometry.dispose();
            if (o.isInstancedMesh) o.dispose();
        });
        this.group.removeFromParent();
    }
}

// El escenario completo: menú, vuelo, canto, salto entre sistemas y final. React lo crea una vez y
// solo le manda órdenes; el escenario avisa por `hooks`. Ni la pedagogía ni el audio viven aquí.

import * as THREE from "three";
import { INSTRUMENTS } from "../config.js";
import { createAsteroids } from "./asteroids.js";
import { createString, Dust, Shockwave, Sparks, Trail } from "./effects.js";
import { generatePlanet, Planet, planetKind, planetNames } from "./planets.js";
import { PostChain } from "./post.js";
import { pickQuality, ResolutionGovernor } from "./quality.js";
import { Sky, SYSTEMS } from "./sky.js";
import { createSpaceship } from "./spaceship.js";
import { WorldLibrary } from "./worlds.js";
import { Whale } from "./whale.js";

const WORLDS = 15, EXTENT = 520, REACH = 62;           // REACH: distancia a la superficie para poder cantar
// Paseo, no carrera: Luis pidió ir despacio para disfrutar los escenarios.
const CRUISE = 40, BOOST = 96, DRAG = 1.2, TOP = BOOST / DRAG, AUTO = 46;
const STEER = ["KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyQ", "KeyE"];
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const V = () => new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0);
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const ease = (x) => x * x * (3 - 2 * x);

/**
 * hooks: isTunerOpen(), onPlanetClicked(planet), onEscape(), onNearest(info), onSpeed(pct), onEngine(speed, thrust),
 *        onSteering(bool), onReady(), onArrive(), onSystem(n), marker(): elemento DOM del indicador
 */
export class Stage {
    constructor(mount, hooks) {
        this.mount = mount; this.hooks = hooks; this.keys = {};
        const renderer = this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", stencil: false });
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
        renderer.domElement.className = "stage-canvas";
        mount.appendChild(renderer.domElement);
        this.quality = pickQuality(renderer.getContext()); this.governor = new ResolutionGovernor();
        this.post = new PostChain(renderer, this.quality); this.post.dim = 0;
        this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(52, 1, 0.3, 4000);

        this.sky = new Sky(renderer, this.quality);
        this.shared = { uSun: { value: this.sky.sunDirection }, uSunCol: { value: this.sky.sunColor }, uTime: { value: 0 } };
        this.scene.add(this.sky.group);
        this.sun = new THREE.DirectionalLight(0xffffff, 3.1); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.02;
        Object.assign(this.sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
        this.fill = new THREE.HemisphereLight("#8fa4e8", "#5a2c3c", 0.7);
        this.scene.add(this.sun, this.sun.target, this.fill);

        this.ship = createSpaceship(); this.scene.add(this.ship);
        this.sparks = new Sparks(this.shared); this.dust = new Dust(this.quality.dust); this.shock = new Shockwave(); this.whale = new Whale(this.shared);
        this.trails = this.ship.userData.tips.map(() => new Trail());
        this.voiceString = createString(this.shared, { width: 2.6, strands: 4 });
        this.scene.add(this.sparks.points, this.dust.mesh, this.shock.mesh, this.whale.group, this.voiceString.mesh, ...this.trails.map((t) => t.mesh));

        this.planets = []; this.threads = []; this.heroes = []; this.awakened = []; this.jobs = [];
        this.velocity = V(); this.spin = V(); this.camQuat = new THREE.Quaternion(); this.look = V(); this.voice = { active: -1, level: 0, match: 0, hold: 0, listening: false };
        this.pointer = new THREE.Vector2(9, 9); this.ray = new THREE.Raycaster(); this.shake = 0; this.warp = 0; this.fov = 52; this.system = 0;
        this.mode = "loading"; this.menu = { instrument: "Piano", moons: 2 };
        this.time = 0; this.clock = new THREE.Clock(); this.lastNearest = 0;
        this.listen(); this.resize();
        this.job(this.boot());
        this.frame = requestAnimationFrame(this.tick);
    }

    // ---- Trabajo repartido entre cuadros ------------------------------------------------------------

    job(steps) { this.jobs.push(steps); }
    work(budget) {
        const start = performance.now();
        while (this.jobs.length && performance.now() - start < budget) if (this.jobs[0].next().done) this.jobs.shift();
    }

    *boot() {
        yield* this.sky.systemSteps(0); this.sky.apply(); this.skyIndex = 0; this.scene.environment = this.sky.env.texture;
        this.library = new WorldLibrary(this.renderer, this.quality);
        yield;
        for (let v = 0; v < 3; v++) yield* this.library.steps("luna", v);
        yield* this.library.steps(planetKind(this.menu.instrument, 0), 0);
        this.placeMenu(); this.showHero(true);
        this.mode = "menu"; this.governor.rest(2);
        this.hooks.onReady?.();
        // El resto de los instrumentos se prepara mientras el jugador elige.
        for (const inst of INSTRUMENTS) yield* this.library.steps(inst.toLowerCase(), 0);
    }

    // ---- Menú ---------------------------------------------------------------------------------------

    /** Encuadre del menú: el sol a un costado para que el mundo se vea esculpido por la luz. */
    placeMenu() {
        const s = this.sky.sunDirection, f = V().set(s.x, 0, s.z).normalize().applyAxisAngle(Y, -THREE.MathUtils.degToRad(104));
        this.basis = { f, r: V().crossVectors(f, Y).normalize() };
    }

    /** Eje del anillo inclinado hacia quien mira en la dirección `f`. */
    ringAxis(f, toward, side) { return Y.clone().addScaledVector(f, -toward).addScaledVector(V().crossVectors(f, Y), side).normalize(); }

    setMenu(config) {
        const kindChanged = config.instrument !== this.menu.instrument, moonsChanged = config.moons !== this.menu.moons;
        this.menu = { ...config };
        if (this.mode !== "menu" || (!kindChanged && !moonsChanged)) return;
        this.showHero(kindChanged); this.randomClock = 0;
    }

    showHero(slide) {
        const id = this.heroId = (this.heroId ?? -1) + (this.menu.instrument === "random" ? 1 : 0), kind = planetKind(this.menu.instrument, Math.max(0, id));
        const old = this.heroes[this.heroes.length - 1];
        const planet = new Planet(this.library, generatePlanet(0, V(), this.menu.moons, this.menu.instrument), { radius: 15, kind, shared: this.shared, axis: this.ringAxis(this.basis.f, 0.4, 0.24) });
        planet.awaken();
        planet.group.traverse((o) => { o.castShadow = false; });
        if (!slide && old) { planet.body.rotation.y = old.planet.body.rotation.y; planet.ring.rotation.y = old.planet.ring.rotation.y; this.heroes.pop(); old.planet.dispose(); } else if (old) old.target = -1;
        this.scene.add(planet.group);
        this.heroes.push({ planet, at: slide && old ? 1 : slide ? 0.35 : 0, target: 0, grow: 0 });
    }

    menuFrame(dt) {
        const { f, r } = this.basis, t = this.time, wide = clamp((this.camera.aspect - 0.9) / 0.9, 0, 1), sway = Math.sin(t * 0.13) * 1.3, bob = Math.sin(t * 0.19) * 0.6;
        this.camera.position.set(0, 1.2 + bob, 0).addScaledVector(r, sway); this.camera.up.copy(Y);
        this.look.copy(this.camera.position).addScaledVector(f, 60).addScaledVector(r, -sway * 0.7); this.camera.lookAt(this.look);
        if (this.menu.instrument === "random") { this.randomClock = (this.randomClock ?? 0) + dt; if (this.randomClock > 5.5 && !this.jobs.length) { this.randomClock = 0; this.showHero(true); } }
        for (let i = this.heroes.length - 1; i >= 0; i--) {
            const h = this.heroes[i]; h.at += (h.target - h.at) * damp(2.1, dt); h.grow = Math.min(1, h.grow + dt / 1.1);
            h.planet.group.position.copy(f).multiplyScalar(61 + Math.max(0, h.at) * 50 - Math.min(0, h.at) * 25).addScaledVector(r, lerp(0, 21, wide) + h.at * 105).setY(3.4);
            h.planet.moons.forEach((m, k) => m.root.scale.setScalar(ease(clamp(h.grow * 1.6 - k * 0.1, 0.001, 1))));
            h.planet.update(dt, t, this.camera, null);
            if (h.target < 0 && h.at < -0.97) { h.planet.dispose(); this.heroes.splice(i, 1); }
        }
        const ship = this.ship;
        ship.position.copy(f).multiplyScalar(14.5).addScaledVector(r, lerp(0, 1.4, wide) + Math.sin(t * 0.31) * 0.2).setY(-2.35 + Math.sin(t * 0.6) * 0.12);
        this.look.copy(f).multiplyScalar(80).addScaledVector(r, 36).setY(6); this.faceShip(this.look, Y);
        ship.userData.hull.rotation.set(0, 0, -0.16 + Math.sin(t * 0.45) * 0.04);
        this.fov += (46 - this.fov) * damp(3, dt);
        return { thrust: 0.28, song: 0.12 + 0.12 * Math.sin(t * 0.9) };
    }

    faceShip(target, up) { const m = new THREE.Matrix4().lookAt(this.ship.position, target, up); this.ship.quaternion.setFromRotationMatrix(m); }

    // ---- Misión -------------------------------------------------------------------------------------

    startMission(config) {
        this.mission = { ...config }; this.jump = { t: 0, ready: false, swapped: false }; this.mode = "jump"; this.hooks.onJump?.();
        this.jobs.length = 0; this.job(this.prepareSystem(this.system));
    }

    nextSystem() {
        this.jump = { t: 0, ready: false, swapped: false }; this.mode = "jump"; this.hooks.onJump?.();
        this.system = (this.system + 1) % SYSTEMS.length;
        this.job(this.prepareSystem(this.system));
        this.hooks.onSystem?.();
    }

    *prepareSystem(index) {
        const { moons, instrument } = this.mission;
        if (index !== this.skyIndex) yield* this.sky.systemSteps(index);
        this.incomingSky = index;
        const s = new THREE.Vector3().fromArray(SYSTEMS[index].dir), forward = V().set(s.x, 0, s.z).normalize().applyAxisAngle(Y, -THREE.MathUtils.degToRad(104));
        const spots = [], radii = [];
        // El primer mundo recibe al jugador de frente; los demás se reparten con aire entre ellos.
        spots.push(forward.clone().multiplyScalar(165).addScaledVector(V().crossVectors(forward, Y), 24).setY(6)); radii.push(19);
        for (let gap = 165, tries = 0; spots.length < WORLDS; tries++) {
            if (tries > 400) { gap *= 0.9; tries = 0; }
            const p = V().randomDirection().multiplyScalar(EXTENT * Math.cbrt(Math.random())); p.y *= 0.45;
            if (p.length() < 120 || spots.some((q) => q.distanceTo(p) < gap)) continue;
            spots.push(p); radii.push(13 + Math.random() * 11);
        }
        const names = planetNames(), next = [];
        for (let i = 0; i < WORLDS; i++) {
            const kind = planetKind(instrument, i), variant = instrument === "random" ? Math.floor(i / 5) % 2 : i % 3;
            yield* this.library.steps(kind, variant);
            const p = new Planet(this.library, generatePlanet(i, spots[i], moons, instrument, names[i]), { radius: radii[i], variant, kind, shared: this.shared, axis: i === 0 ? this.ringAxis(forward, 0.34, -0.26) : V().set((Math.random() - 0.5) * 1.1, 1, (Math.random() - 0.5) * 1.1).normalize(), spin: Math.random() < 0.5 ? -1 : 1 });
            next.push(p); yield;
        }
        this.incoming = { planets: next, forward }; this.jump.ready = true;
    }

    enterSystem() {
        this.clearWorld(); this.sky.apply(); this.skyIndex = this.incomingSky; this.scene.environment = this.sky.env.texture;
        this.planets = this.incoming.planets; this.planets.forEach((p) => this.scene.add(p.group));
        this.rocks = createAsteroids(this.library, this.planets, this.shared, EXTENT); this.scene.add(this.rocks);
        this.ship.position.set(0, 0, 0); this.look.copy(this.incoming.forward).multiplyScalar(100); this.faceShip(this.look, Y);
        this.camQuat.copy(this.ship.quaternion); this.velocity.copy(this.incoming.forward).multiplyScalar(150); this.spin.set(0, 0, 0);
        this.trails.forEach((t) => t.reset()); this.incoming = null; this.auto = null; this.sing = null; this.governor.rest(3);
    }

    clearWorld() {
        this.heroes.forEach((h) => h.planet.dispose()); this.heroes = [];
        this.planets.forEach((p) => p.dispose()); this.planets = [];
        this.threads.forEach((t) => t.dispose()); this.threads = []; this.awakened = [];
        this.rocks?.userData.dispose(); this.rocks = null; this.hovered = null;
    }

    /** Vuelve al menú (salir o terminar). */
    toMenu() {
        this.jobs.length = 0; this.incoming?.planets.forEach((p) => p.dispose()); this.incoming = null; this.jump = null;
        this.sky.pending?.cube.dispose(); this.sky.pending?.env.dispose(); this.sky.pending = null;
        if (this.mode === "loading") return;
        this.clearWorld(); this.mode = "menu"; this.voiceString.mesh.visible = false; this.sing = null; this.velocity.set(0, 0, 0); this.warp = 0;
        this.system = 0; this.whale.group.visible = false; this.whale.show = 0;
        this.job((function* () {
            if (this.skyIndex !== 0) { yield* this.sky.systemSteps(0); this.sky.apply(); this.skyIndex = 0; this.scene.environment = this.sky.env.texture; this.placeMenu(); }
        }).call(this));
        this.placeMenu(); this.showHero(true); this.post.dim = 0; this.governor.rest(2);
    }

    finish() { this.mode = "end"; this.endAngle = 0; this.voiceString.mesh.visible = false; if (this.sing) { this.sing.planet.setArrangement(null); this.sing = null; } }

    jumpFrame(dt) {
        const j = this.jump; j.t += dt;
        if (!j.swapped) {
            this.warp += (1 - this.warp) * damp(1.5, dt);
            const dir = V().set(0, 0, -1).applyQuaternion(this.ship.quaternion);
            this.velocity.lerp(dir.multiplyScalar(380), damp(1.6, dt)); this.ship.position.addScaledVector(this.velocity, dt * 0.35);
            this.heroes.forEach((h) => h.planet.update(dt, this.time, this.camera, null));
            if (j.ready && j.t > 1.9) { this.enterSystem(); this.post.flash = 1; this.warp = 1; j.swapped = true; j.t = 0; this.hooks.onArrival?.(); }
            this.follow(dt, 1);
            return { thrust: 1, song: 0.6 };
        }
        this.warp *= Math.exp(-2.3 * dt);
        this.velocity.multiplyScalar(Math.exp(-1.7 * dt)); this.ship.position.addScaledVector(this.velocity, dt);
        this.follow(dt, 0.4);
        if (j.t > 1.5) { this.mode = "fly"; this.warp = 0; }
        return { thrust: 0.5 * Math.exp(-j.t), song: 0.2 };
    }

    // ---- Vuelo --------------------------------------------------------------------------------------

    flyFrame(dt) {
        const k = this.keys, ship = this.ship, on = (...c) => (c.some((x) => k[x]) ? 1 : 0), steering = STEER.some((c) => k[c]);
        const thrust = k.Space || k.ShiftLeft || k.ShiftRight, boost = k.ShiftLeft || k.ShiftRight;
        if (steering || thrust) this.auto = null;
        const want = V().set(on("KeyW", "ArrowUp") - on("KeyS", "ArrowDown"), on("KeyA", "ArrowLeft") - on("KeyD", "ArrowRight"), on("KeyQ") - on("KeyE")).multiply(V().set(1.25, 1.35, 1.8));
        this.spin.lerp(want, damp(5.5, dt));
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.spin.x * dt, this.spin.y * dt, this.spin.z * dt));
        ship.quaternion.multiply(q).normalize();
        const forward = V().set(0, 0, -1).applyQuaternion(ship.quaternion);
        let power = thrust ? (boost ? 1 : 0.55) : 0;
        if (this.auto) power = this.autopilot(dt, forward); else {
            if (thrust) this.velocity.addScaledVector(forward, (boost ? BOOST : CRUISE) * dt);
            // La nave se agarra a su rumbo: la deriva lateral muere antes que el avance.
            const along = forward.clone().multiplyScalar(this.velocity.dot(forward)); this.velocity.sub(along).multiplyScalar(Math.exp(-1.9 * dt)).add(along);
            this.velocity.multiplyScalar(Math.exp(-DRAG * dt));
        }
        ship.position.addScaledVector(this.velocity, dt);
        for (const p of this.planets) {
            const off = V().subVectors(ship.position, p.group.position), d = off.length(), min = p.radius + 9;
            if (d < min) { off.divideScalar(d); ship.position.copy(p.group.position).addScaledVector(off, min); const into = this.velocity.dot(off); if (into < 0) { this.velocity.addScaledVector(off, -into * 1.2); this.shake = Math.min(1, this.shake - into * 0.01); } }
        }
        const speed = this.velocity.length();
        this.hooks.onEngine(speed / TOP, power > 0.1); this.hooks.onSteering(steering); this.speed = speed;
        const hull = ship.userData.hull; hull.rotation.z += (this.spin.y * 0.42 - hull.rotation.z) * damp(4, dt); hull.rotation.x += (this.spin.x * 0.12 - hull.rotation.x) * damp(4, dt); hull.rotation.y += (this.spin.y * 0.1 - hull.rotation.y) * damp(4, dt);
        this.follow(dt, clamp(speed / TOP, 0, 1)); this.pick();
        return { thrust: power, song: 0 };
    }

    autopilot(dt, forward) {
        const p = this.auto, to = V().subVectors(p.group.position, this.ship.position), d = to.length() - p.radius; to.normalize();
        // Rodea los mundos que estorban en el camino.
        for (const o of this.planets) { if (o === p) continue; const off = V().subVectors(o.group.position, this.ship.position), al = off.dot(to); if (al < 0 || al > Math.min(d + p.radius, 170)) continue; const side = V().copy(to).multiplyScalar(al).sub(off), sd = side.length(), need = o.radius * 1.9; if (sd < need) to.addScaledVector(side.normalize(), (1 - sd / need) * 1.3 + 0.15).normalize(); }
        const m = new THREE.Matrix4().lookAt(V(), to, V().set(0, 1, 0).applyQuaternion(this.ship.quaternion)), goal = new THREE.Quaternion().setFromRotationMatrix(m);
        const angle = this.ship.quaternion.angleTo(goal), before = this.ship.quaternion.clone(); this.ship.quaternion.slerp(goal, damp(angle > 1 ? 1.7 : 2.6, dt));
        const turn = V().set(1, 0, 0).applyQuaternion(this.ship.quaternion).dot(V().set(0, 0, -1).applyQuaternion(before)); this.spin.y = lerp(this.spin.y, clamp(turn / Math.max(dt, 0.001), -1.3, 1.3), 0.1) ;
        const left = d - 40, cruise = clamp(left * 0.95, 0, AUTO) * smoothstep(1.5 - angle, 0.1, 1.2);
        this.velocity.lerp(forward.clone().multiplyScalar(cruise), damp(1.7, dt));
        if (left < 6) this.auto = null;
        return clamp(cruise / TOP, 0.05, 1);
    }

    /** Cámara de persecución con peso: se retrasa, se abre con la velocidad y tiembla con los golpes. */
    follow(dt, rush) {
        const ship = this.ship; this.camQuat.slerp(ship.quaternion, damp(5.2, dt)); this.shake *= Math.exp(-4 * dt);
        const back = 10.2 + rush * 2.4 + this.warp * 2, j = this.shake * 0.5 + rush * 0.02 + this.warp * 0.08, t = this.time * 40;
        this.camera.position.set(Math.sin(t) * j, 3.1 + Math.sin(t * 1.3) * j, back).applyQuaternion(this.camQuat).add(ship.position);
        this.camera.up.copy(Y).applyQuaternion(this.camQuat);
        this.look.set(0, 1.1, -16).applyQuaternion(this.camQuat).add(ship.position); this.camera.lookAt(this.look);
        this.fov += (56 + rush * 17 + this.warp * 34 - this.fov) * damp(3.5, dt);
    }

    pick() {
        this.ray.setFromCamera(this.pointer, this.camera); let best = null, near = Infinity;
        for (const p of this.planets) {
            p.hover = 0; if (p.data.completed) continue;
            const s = new THREE.Sphere(p.group.position, p.radius * 1.5), hit = this.ray.ray.intersectSphere(s, V());
            if (hit) { const d = hit.distanceTo(this.camera.position); if (d < near) { near = d; best = p; } }
        }
        this.hovered = best; if (best) best.hover = 1;
        this.renderer.domElement.style.cursor = best ? "pointer" : "default";
    }

    distance(p) { return this.ship.position.distanceTo(p.group.position) - p.radius; }

    interact(p) {
        if (!p || this.mode !== "fly" || this.hooks.isTunerOpen() || p.data.completed) return;
        if (this.distance(p) < REACH) { this.auto = null; this.hooks.onPlanetClicked(p); } else this.auto = p;
    }

    nearest() { let best = null, d = Infinity; for (const p of this.planets) { if (p.data.completed) continue; const k = this.distance(p); if (k < d) { d = k; best = p; } } return best; }

    // ---- Canto --------------------------------------------------------------------------------------

    openPlanet(p) {
        const sun = this.sky.sunDirection, from = V().subVectors(this.ship.position, p.group.position), d0 = from.length(); from.normalize();
        // Si se llega por la cara oscura, la nave rodea el mundo hasta que el sol lo esculpa de lado.
        const to = from.clone(), lit = to.dot(sun), goal = clamp(lit, 0.12, 0.72);
        if (Math.abs(goal - lit) > 0.01) { const flat = to.clone().addScaledVector(sun, -lit); if (flat.lengthSq() < 0.01) flat.crossVectors(sun, Y); flat.normalize(); to.copy(sun).multiplyScalar(goal).addScaledVector(flat, Math.sqrt(1 - goal * goal)); }
        const up = V().set(0, 1, 0).applyQuaternion(this.ship.quaternion); up.addScaledVector(to, -up.dot(to)); if (up.lengthSq() < 0.05) up.crossVectors(to, sun); up.normalize();
        const right = V().crossVectors(up, to).normalize(), n = p.moons.length, R = p.radius;
        const slots = p.moons.map((_, i) => { const x = n === 1 ? 0 : (i / (n - 1)) * 2 - 1, w = R * Math.min(1.5, 0.52 + n * 0.17); return V().copy(to).multiplyScalar(R * 1.42).addScaledVector(right, x * w).addScaledVector(up, R * (0.6 - x * x * 0.3)); });
        p.setArrangement(slots); this.velocity.set(0, 0, 0); this.hovered = null; p.hover = 0; this.auto = null;
        this.sing = { planet: p, from, to, up, d0, d1: R + 33 + R * 0.55, t: 0, q0: this.ship.quaternion.clone(), camera: this.camera.position.clone(), quat: this.camera.quaternion.clone(), away: 0 };
        this.mode = "sing"; this.hooks.onEngine(0, false); this.hooks.onSteering(false); this.renderer.domElement.style.cursor = "default";
    }

    closePlanet() {
        if (this.sing) { this.sing.planet.setArrangement(null); this.camQuat.copy(this.camera.quaternion); }
        this.sing = null; this.voice.active = -1; this.voice.listening = false; this.voiceString.mesh.visible = false; if (this.mode === "sing") this.mode = "fly";
        this.keys = {}; this.spin.set(0, 0, 0);
        if (this.planets.length && this.planets.every((p) => p.data.completed)) this.nextSystem();
    }

    singFrame(dt) {
        const s = this.sing, p = s.planet, ship = this.ship; s.t = Math.min(1, s.t + dt / 2.4); const e = ease(s.t);
        const angle = s.from.angleTo(s.to), dir = s.from.clone();
        if (angle > 0.001) { const sn = Math.sin(angle); dir.multiplyScalar(Math.sin((1 - e) * angle) / sn).addScaledVector(s.to, Math.sin(e * angle) / sn); }
        s.away += ((p.data.completed ? 1 : 0) - s.away) * damp(0.7, dt);
        const breathe = Math.sin(this.time * 0.7) * 0.12;
        ship.position.copy(p.group.position).addScaledVector(dir, lerp(s.d0, s.d1, e) + s.away * 9).addScaledVector(s.up, breathe);
        const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(ship.position, p.group.position, s.up)); ship.quaternion.copy(s.q0).slerp(q, ease(clamp(s.t * 1.5, 0, 1)));
        const hull = ship.userData.hull; hull.rotation.z += (Math.sin(this.time * 0.5) * 0.05 - hull.rotation.z) * damp(3, dt); hull.rotation.x *= Math.exp(-3 * dt); hull.rotation.y *= Math.exp(-3 * dt);
        const right = V().crossVectors(s.up, dir).normalize(), sway = Math.sin(this.time * 0.16);
        const cam = ship.position.clone().addScaledVector(dir, 10.5 + s.away * 5).addScaledVector(s.up, 3.5 + s.away * 1.5).addScaledVector(right, (4.6 + sway * 0.8) * clamp(this.camera.aspect - 0.7, 0, 1) - s.away * 2);
        const look = p.group.position.clone().addScaledVector(s.up, p.radius * -0.34); this.camera.up.copy(s.up);
        const cq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(cam, look, s.up)), m = ease(clamp(s.t * 1.25, 0, 1));
        this.camera.position.lerpVectors(s.camera, cam, m); this.camera.quaternion.copy(s.quat).slerp(cq, m);
        this.fov += (50 + s.away * 6 - this.fov) * damp(2.4, dt);
        // La voz: una cuerda de luz del diapasón a la luna.
        const v = this.voice, str = this.voiceString, a = v.active, sound = v.listening && a >= 0 ? v.level : 0;
        this.vocal = (this.vocal ?? 0) + (sound - (this.vocal ?? 0)) * damp(9, dt); this.tune = (this.tune ?? 0) + (v.match - (this.tune ?? 0)) * damp(8, dt);
        str.mesh.visible = a >= 0 && this.vocal > 0.02;
        if (str.mesh.visible) {
            ship.updateMatrixWorld(); const tip = hull.localToWorld(ship.userData.muzzle.clone()), moon = p.moonPosition(a, V());
            str.set(tip, moon.addScaledVector(V().subVectors(tip, moon).normalize(), p.moons[a].size * 0.8));
            str.u.uAmp.value = 0.1 + this.vocal * 0.34; str.u.uFocus.value = this.tune; str.u.uPower.value = Math.min(1, this.vocal * 1.6) * (0.45 + this.tune * 1.5);
            str.u.uCol.value.set("#ffe6c0").lerp(p.moons[a].color, this.tune * 0.75);
            if (v.match && Math.random() < 0.6) { const c = p.moons[a]; this.sparks.emit(moon, V().randomDirection().multiplyScalar(c.size * 2.4), c.color.clone().multiplyScalar(1.6), 0.7 + Math.random() * 0.5, 0.05 + Math.random() * 0.06); }
        }
        return { thrust: 0.06, song: Math.max(this.vocal * 0.35, this.tune) };
    }

    /** La nota cantada rompe su luna y despierta una parte del mundo. */
    solveMoon(p, i) {
        const at = p.moonPosition(i, V()), dir = V().subVectors(at, p.group.position).normalize(), before = p.wakeTarget;
        p.solveMoon(i, dir); this.sparks.shatter(at, p.group.position, p.moons[i].size, p.moons[i].color); this.shake = 0.12;
        if (before < 1 && p.wakeTarget === 1) this.awaken(p);
    }

    awaken(p) {
        p.pulse = 2.2; this.shock.fire(p.group.position, p.radius, p.look.glow); this.sparks.bloom(p.group.position, p.radius, p.look.glow); this.post.flash = 0.05; this.shake = 0.35;
        const last = this.awakened[this.awakened.length - 1];
        if (last) {
            const th = createString(this.shared, { width: 2.4, strands: 2, color: p.look.air }), d = V().subVectors(p.group.position, last.group.position).normalize();
            th.set(last.group.position.clone().addScaledVector(d, last.radius * 1.1), p.group.position.clone().addScaledVector(d, -p.radius * 1.1));
            th.u.uAmp.value = 0.35; th.u.uPower.value = 0.7; th.u.uGrow.value = 0; th.mesh.visible = true; this.scene.add(th.mesh); this.threads.push(th);
        }
        this.awakened.push(p);
        if (this.awakened.length % 4 === 3) this.whaleDue = 5;
    }

    endFrame(dt) {
        // Final: vuelta lenta alrededor del último mundo despierto (o del más cercano).
        const p = this.awakened[this.awakened.length - 1] ?? this.nearest() ?? this.planets[0]; this.endAngle += dt * 0.07;
        if (!p) return { thrust: 0, song: 0 };
        const s = this.sky.sunDirection, base = V().set(s.x, 0, s.z).normalize().applyAxisAngle(Y, 1.1 + this.endAngle), pos = p.group.position.clone().addScaledVector(base, p.radius * 4.6).addScaledVector(Y, p.radius * 0.9);
        this.camera.position.lerp(pos, damp(1.2, dt)); this.camera.up.lerp(Y, damp(1.2, dt)).normalize();
        const m = new THREE.Matrix4().lookAt(this.camera.position, p.group.position, this.camera.up); this.camera.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(m), damp(2, dt)); this.fov += (48 - this.fov) * damp(2, dt);
        this.velocity.multiplyScalar(Math.exp(-dt)); this.hooks.onEngine(0, false); this.hooks.onSteering(false);
        return { thrust: 0.05, song: 0.3 };
    }

    // ---- Cuadro -------------------------------------------------------------------------------------

    tick = () => {
        this.frame = requestAnimationFrame(this.tick);
        const raw = this.clock.getDelta(), dt = Math.min(raw, 0.05);
        this.step(dt, raw);
    };

    step(dt, raw = dt) {
        this.time += dt; this.shared.uTime.value = this.time;
        if (this.jobs.length) { this.work(this.mode === "menu" ? 5 : 22); this.governor.rest(1.5); }
        if (this.mode === "loading") { this.renderer.setRenderTarget(null); this.renderer.setClearColor(0x05040c); this.renderer.clear(); return; }
        const mode = this.mode, act = mode === "menu" ? this.menuFrame(dt) : mode === "jump" ? this.jumpFrame(dt) : mode === "sing" ? this.singFrame(dt) : mode === "end" ? this.endFrame(dt) : this.flyFrame(dt);
        const ship = this.ship, up = V().set(0, 1, 0).applyQuaternion(ship.quaternion);
        ship.visible = mode !== "end";
        ship.userData.update(this.time, act.thrust, act.song); ship.updateMatrixWorld();
        const tr = mode === "fly" || mode === "jump" ? clamp((this.velocity.length() - 16) / 64, 0, 1) * 0.8 : 0;
        this.trails.forEach((t, i) => { t.mesh.visible = tr > 0.01; t.update(dt, ship.userData.hull.localToWorld(ship.userData.tips[i].clone()), up, tr); });
        this.camera.fov = this.fov; this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld();
        const singing = this.sing?.planet;
        for (const p of this.planets) p.update(dt, this.time, this.camera, p === singing && this.voice.listening ? this.voice : null);
        for (const t of this.threads) { t.u.uGrow.value = Math.min(1, t.u.uGrow.value + dt / 3.2); t.u.uAmp.value = 0.12 + 0.1 * Math.sin(this.time * 0.8); }
        if (this.whaleDue > 0 && mode === "fly") { this.whaleDue -= dt; if (this.whaleDue <= 0) this.whale.call(ship.position, V().set(0, 0, -1).applyQuaternion(ship.quaternion), up); }
        const px = this.renderer.domElement.height / 1080;
        this.whale.update(dt, px); this.shock.update(dt); this.sparks.px.value = px;
        this.dust.update(dt, this.velocity, this.warp, up);
        this.sky.update(this.time, Math.max(0.8, px));
        this.sun.color.copy(this.sky.sunColor); this.sun.target.position.copy(ship.position); this.sun.position.copy(ship.position).addScaledVector(this.sky.sunDirection, 20);
        this.post.flash *= Math.exp(-2.6 * dt); this.post.warp = this.warp; this.post.dim += (1 - this.post.dim) * damp(1.8, dt);
        this.report();
        // Antes de dibujar: cambiar el tamaño borra el lienzo y, después, dejaría un destello negro.
        if (this.governor.update(raw)) this.resize();
        this.post.render(this.scene, this.camera, this.sky.sunDirection, this.time);
    }

    /** Avisos a la interfaz e indicador del mundo elegido, pegado al borde si queda fuera de cuadro. */
    report() {
        const el = this.hooks.marker?.(), flying = this.mode === "fly", target = flying ? this.auto ?? this.hovered ?? this.nearest() : null;
        if (el) {
            el.style.opacity = target ? "1" : "0";
            if (target) {
                const w = this.mount.clientWidth, h = this.mount.clientHeight, v = target.group.position.clone().applyMatrix4(this.camera.matrixWorldInverse), behind = v.z > 0, n = target.group.position.clone().project(this.camera);
                let x = n.x, y = n.y; if (behind) { x = -x; y = -y; }
                const mx = 1 - 170 / w, my = 1 - 230 / h, out = behind || Math.abs(x) > mx || Math.abs(y) > my;
                const px = target.radius * 1.32 / Math.max(1, -v.z) / Math.tan(THREE.MathUtils.degToRad(this.fov / 2)) * h / 2;
                if (out) { const k = Math.max(Math.abs(x) / mx, Math.abs(y) / my, 0.001); x /= k; y /= k; if (y < -0.4) { y = Math.max(y, -0.5); if (Math.abs(x) < 0.5) x = x < 0 ? -0.5 : 0.5; } }
                el.style.transform = `translate(${(x * 0.5 + 0.5) * w}px, ${(0.5 - y * 0.5) * h}px)`;
                el.style.setProperty("--r", `${out ? 22 : clamp(px, 22, h * 0.36)}px`); el.style.setProperty("--a", `${Math.atan2(-y * h, x * w)}rad`);
                el.classList.toggle("out", out); el.classList.toggle("left", x > 0.45); el.classList.toggle("close", this.distance(target) < REACH); el.classList.toggle("auto", target === this.auto);
            }
        }
        if (this.time - this.lastNearest < 0.12) return;
        this.lastNearest = this.time;
        this.hooks.onSpeed(flying ? Math.round(clamp((this.speed ?? 0) / TOP, 0, 1) * 100) : 0);
        this.hooks.onNearest(target ? { name: target.data.name, distance: Math.round(this.distance(target)), notes: target.data.notes.length, solved: target.data.notes.filter((n) => n.solved).length, close: this.distance(target) < REACH, auto: target === this.auto } : null);
    }

    // ---- Entrada y tamaño ---------------------------------------------------------------------------

    listen() {
        const el = this.renderer.domElement, ctl = this.abort = new AbortController(), o = { signal: ctl.signal };
        window.addEventListener("keydown", (e) => {
            if (e.target instanceof HTMLButtonElement && (e.code === "Space" || e.code === "Enter") && this.mode === "menu") return;
            this.keys[e.code] = true;
            if (["Space", "ArrowUp", "ArrowDown"].includes(e.code) && this.mode !== "menu") e.preventDefault();
            if (e.repeat) return;
            if (e.code === "Escape" && this.hooks.isTunerOpen()) this.hooks.onEscape();
            if (e.code === "Enter" && this.mode === "fly") this.interact(this.nearest());
        }, o);
        window.addEventListener("keyup", (e) => { this.keys[e.code] = false; }, o);
        window.addEventListener("blur", () => { this.keys = {}; }, o);
        window.addEventListener("pointermove", (e) => { this.pointer.set((e.clientX / this.mount.clientWidth) * 2 - 1, 1 - (e.clientY / this.mount.clientHeight) * 2); }, o);
        el.addEventListener("click", () => { if (this.mode === "fly") { this.pick(); this.interact(this.hovered); } }, o);
        window.addEventListener("resize", () => this.resize(), o);
    }

    resize() {
        const w = Math.max(2, this.mount.clientWidth), h = Math.max(2, this.mount.clientHeight), dpr = Math.min(window.devicePixelRatio || 1, 2);
        const ratio = Math.min(dpr, Math.sqrt(this.quality.maxPixels / (w * h))) * this.governor.scale;
        this.renderer.setPixelRatio(1); this.renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
        this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.post.resize(Math.round(w * ratio), Math.round(h * ratio));
    }

    dispose() {
        cancelAnimationFrame(this.frame); this.abort.abort(); this.jobs.length = 0; this.incoming?.planets.forEach((p) => p.dispose());
        this.clearWorld(); this.library?.dispose(); this.sky.dispose(); this.post.dispose(); this.ship.userData.dispose();
        for (const o of [this.sparks, this.dust, this.shock, this.whale, this.voiceString, ...this.trails]) o.dispose();
        this.renderer.domElement.remove(); this.renderer.dispose();
    }
}

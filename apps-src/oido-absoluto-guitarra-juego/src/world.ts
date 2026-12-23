import * as THREE from "three";
import { installAtmosphere } from "./art/atmosphere";
import { PULSE, PULSE_COLOR, setGroundTime } from "./art/ground";
import { PostChain } from "./art/post";
import { gpuName, pickQuality, ResolutionGovernor, savedQuality, type Quality } from "./art/quality";
import { AWAKE, Stage } from "./art/stage";
import type { EnvironmentId } from "./environments";
import { generateMaze, type MazeLayout } from "./maze";
import { animateRobot, createRobot, reactRobot, type RobotRig } from "./robot";
import { scenery } from "./worlds";
import { BOUNDS, buildMazeMesh, disposeMaze, FLOOR_Y, PORTAL_Z, Rosette, SoundNode, StreakLamps, type Scenery } from "./worlds/common";

type WorldCallbacks = {
  onNodeReached: () => void;
  onPortalEntered: () => void;
  onFootstep?: (intensity: number) => void;
};

const NODE_COLORS = [0x74c7c9, 0xf0b04e, 0xe0708c, 0x8ea4f0, 0xf2dcae];
const PLAYER_RADIUS = 0.62;
/** Los muros brotan del suelo y se hunden en él; ocultos quedan a esta profundidad. */
const SUNK = -2.6;

export class GuitarWorld {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.2, 1200);
  private clock = new THREE.Clock();
  private readonly stage: Stage;
  private readonly post: PostChain;
  private quality: Quality;
  private readonly governor = new ResolutionGovernor();
  private frame = 0;
  private player = new THREE.Group();
  private robotRig!: RobotRig;
  private mazeGroup: THREE.Group | null = null;
  private sinking: THREE.Group[] = [];
  private place: Scenery | null = null;
  private lamps: StreakLamps | null = null;
  private envId: EnvironmentId | undefined;
  private awakeTarget = 0;
  private mazeWalls: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  private currentMaze: MazeLayout | null = null;
  private target: SoundNode | null = null;
  private targetReady = false;
  private readonly rosette = new Rosette("#ffd08a");
  private portal = this.rosette.root;
  private gateUnlocked = false;
  private portalFocusTime = 0;
  private gameplayEnabled = false;
  private cameraSnap = true;
  private readonly heading = new THREE.Vector3();
  private readonly focus = new THREE.Vector3();
  private movementEnabled = false;
  private yaw = 0;
  private speed = 0;
  private keys = new Set<string>();
  private virtualKeys = new Set<string>();
  private disposed = false;
  private reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(canvas: HTMLCanvasElement, private callbacks: WorldCallbacks) {
    installAtmosphere(); // antes del renderer: los materiales heredan esta bruma al compilarse
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // el revelado final lo hace PostChain
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.quality = pickQuality(savedQuality(), gpuName(this.renderer.getContext()));
    this.stage = new Stage(this.scene, this.renderer);
    this.post = new PostChain(this.renderer, this.quality);
    this.scene.add(this.portal);
    this.buildPlayer();
    this.resetPlayer();
    this.resize();

    window.addEventListener("resize", this.resize);
    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
    window.addEventListener("blur", this.clearKeys);
    this.animate();
  }

  /** Cambia el paisaje del laberinto. La pedagogía no cambia: solo el mundo que se recorre. */
  setEnvironment(id: EnvironmentId) {
    if (this.envId === id) return;
    this.envId = id;
    if (this.place) this.scene.remove(this.place.root);
    if (this.lamps) { this.scene.remove(this.lamps.root); this.lamps.dispose(); }
    this.clearSinking();
    const place = this.place = scenery(id);
    place.root.position.y = FLOOR_Y;
    this.lamps = new StreakLamps(place);
    this.scene.add(place.root, this.lamps.root);
    this.stage.setWorld(id, this.quality);
    this.post.setLook(this.stage.world.look);
    this.post.rayMat.uniforms.uRayFloor.value = this.stage.world.rayFloor;
    this.camera.far = this.stage.world.far;
    this.camera.updateProjectionMatrix();
    this.rosette.setAccent(place.accent);
    this.portal.position.set(0, FLOOR_Y + place.portalY, PORTAL_Z - 2.2);
    if (this.mazeGroup && this.currentMaze) {
      this.scene.remove(this.mazeGroup); disposeMaze(this.mazeGroup); this.mazeGroup = null;
      this.buildMaze(this.currentMaze);
    } else if (!this.gameplayEnabled) this.buildMaze(generateMaze());
    this.governor.rest(5);
  }

  setQuality() {
    this.quality = pickQuality(savedQuality(), gpuName(this.renderer.getContext()));
    this.post.setQuality(this.quality);
    this.stage.configureShadows(this.quality);
    this.governor.scale = 1; this.governor.rest(4);
    this.resize();
  }

  /** La racha enciende el mundo: lámparas, cuerdas, aurora y rosetón. */
  setStreak(streak: number, goal: number) {
    this.awakeTarget = Math.min(1, streak / goal);
    this.lamps?.set(Math.round(this.awakeTarget * 20));
  }

  setGameplay(enabled: boolean) {
    this.gameplayEnabled = enabled;
    this.movementEnabled = enabled;
    this.player.visible = enabled;
    this.removeTarget();
    this.removeMaze();
    this.lockPortal();
    this.setStreak(0, 1);
    this.cameraSnap = true;
    if (!enabled && this.place) this.buildMaze(generateMaze()); // el menú también enseña un laberinto
  }

  setMovement(enabled: boolean) {
    this.movementEnabled = enabled;
    if (!enabled) this.speed = 0;
  }

  setVirtualControl(control: string, active: boolean) {
    if (active) this.virtualKeys.add(control);
    else this.virtualKeys.delete(control);
  }

  spawnNode() {
    this.removeTarget();
    const nextStart = this.currentMaze?.goal;
    const preservedPosition = nextStart ? this.player.position.clone() : null;
    const maze = generateMaze(nextStart);
    this.buildMaze(maze, preservedPosition ?? undefined);
    const node = new SoundNode(NODE_COLORS[Math.floor(Math.random() * NODE_COLORS.length)]);
    node.root.position.set(maze.goalPosition.x, 2.4, maze.goalPosition.z);
    this.target = node;
    this.scene.add(node.root);
    this.targetReady = true;
    if (preservedPosition) {
      this.player.position.copy(preservedPosition);
      this.speed = 0;
    } else {
      this.resetPlayer();
    }
  }

  resolveCorrect() {
    if (!this.target) return;
    reactRobot(this.robotRig, true);
    this.place?.pulse?.();
    const target = this.target;
    this.sendPulse(target.root.position, this.place?.accent ?? "#ffc873", 1);
    target.burst();
    window.setTimeout(() => {
      if (this.target === target) this.removeTarget();
    }, 520);
  }

  resolveWrong() {
    reactRobot(this.robotRig, false);
    this.sendPulse(this.player.position, "#c2405c", 0.6);
    this.spawnNode();
  }

  private sendPulse(at: THREE.Vector3, color: string, strength: number) {
    PULSE.value.set(at.x, at.z, 0, this.reducedMotion ? 0 : strength);
    PULSE_COLOR.value.set(color);
  }

  unlockPortal() {
    this.gateUnlocked = true;
    this.setMovement(false);
    this.removeMaze();
    this.portalFocusTime = this.reducedMotion ? 0.45 : 2.35;
    this.rosette.setOpen(true);
    this.place?.pulse?.();
  }

  lockPortal() {
    this.gateUnlocked = false;
    this.portalFocusTime = 0;
    this.rosette.setOpen(false);
  }

  resetPlayer() {
    const start = this.currentMaze?.startPosition ?? { x: 0, z: 53 };
    this.player.position.set(start.x, 1.1, start.z);
    this.yaw = 0;
    this.player.rotation.y = 0;
    this.speed = 0;
  }

  debugReachNode() {
    if (!this.target || !this.targetReady) return;
    this.targetReady = false;
    this.speed = 0;
    this.callbacks.onNodeReached();
  }

  debugEnterPortal() {
    if (!this.gateUnlocked) return;
    this.gateUnlocked = false;
    this.callbacks.onPortalEntered();
  }

  getTelemetry() {
    const destination = this.gateUnlocked ? this.portal.position : this.target?.root.position;
    if (!destination) return { distance: 0, bearing: 0, destination: "node" as const, routeSeconds: 0 };
    const dx = destination.x - this.player.position.x;
    const dz = destination.z - this.player.position.z;
    const absoluteBearing = Math.atan2(dx, -dz);
    let bearing = absoluteBearing - this.yaw;
    while (bearing > Math.PI) bearing -= Math.PI * 2;
    while (bearing < -Math.PI) bearing += Math.PI * 2;
    return {
      distance: Math.round(Math.hypot(dx, dz)),
      bearing,
      destination: this.gateUnlocked ? "portal" as const : "node" as const,
      routeSeconds: this.currentMaze ? Math.round(this.currentMaze.estimatedSeconds) : 0,
    };
  }

  private buildMaze(layout: MazeLayout, clearAt?: THREE.Vector3) {
    this.removeMaze();
    this.currentMaze = layout;
    this.mazeWalls = [];
    const keptWalls: MazeLayout["walls"] = [];
    layout.walls.forEach((wall) => {
      const clearance = PLAYER_RADIUS + 0.22;
      if (clearAt &&
        clearAt.x + clearance > wall.x - wall.width / 2 &&
        clearAt.x - clearance < wall.x + wall.width / 2 &&
        clearAt.z + clearance > wall.z - wall.depth / 2 &&
        clearAt.z - clearance < wall.z + wall.depth / 2
      ) return;
      keptWalls.push(wall);
      this.mazeWalls.push({
        minX: wall.x - wall.width / 2,
        maxX: wall.x + wall.width / 2,
        minZ: wall.z - wall.depth / 2,
        maxZ: wall.z + wall.depth / 2,
      });
    });
    if (!this.place) return;
    this.mazeGroup = buildMazeMesh(this.place.walls, keptWalls);
    this.mazeGroup.name = "Laberinto";
    if (this.gameplayEnabled && !this.reducedMotion) this.mazeGroup.position.y = FLOOR_Y + SUNK;
    this.scene.add(this.mazeGroup);
  }

  /** El laberinto viejo deja de estorbar al instante y se hunde en el suelo. */
  private removeMaze() {
    if (this.mazeGroup) {
      if (this.gameplayEnabled && !this.reducedMotion) this.sinking.push(this.mazeGroup);
      else { this.scene.remove(this.mazeGroup); disposeMaze(this.mazeGroup); }
    }
    this.mazeGroup = null;
    this.mazeWalls = [];
    this.currentMaze = null;
  }

  private clearSinking() {
    for (const group of this.sinking) { this.scene.remove(group); disposeMaze(group); }
    this.sinking = [];
  }

  private moveWalls(delta: number) {
    if (this.mazeGroup) this.mazeGroup.position.y = Math.min(FLOOR_Y, THREE.MathUtils.damp(this.mazeGroup.position.y, FLOOR_Y + 0.02, 4.5, delta));
    for (const group of this.sinking) group.position.y -= delta * 4.2;
    if (this.sinking.length && this.sinking[0].position.y < FLOOR_Y + SUNK) {
      const [done] = this.sinking.splice(0, 1);
      this.scene.remove(done); disposeMaze(done);
    }
  }

  private buildPlayer() {
    this.robotRig = createRobot();
    this.player = this.robotRig.root;
    this.player.visible = false;
    this.scene.add(this.player);
  }

  private removeTarget() {
    if (!this.target) return;
    this.scene.remove(this.target.root);
    this.target.dispose();
    this.target = null;
    this.targetReady = false;
  }

  private keyDown = (event: KeyboardEvent) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
    this.keys.add(event.key.toLowerCase());
  };

  private keyUp = (event: KeyboardEvent) => {
    this.keys.delete(event.key.toLowerCase());
  };

  private clearKeys = () => {
    this.keys.clear();
    this.virtualKeys.clear();
  };

  private pressed(...keys: string[]) {
    return keys.some((key) => this.keys.has(key) || this.virtualKeys.has(key));
  }

  private resize = () => {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    const wanted = Math.min(devicePixelRatio, 1.75), budget = Math.sqrt(this.quality.maxPixels / Math.max(1, innerWidth * innerHeight));
    this.renderer.setPixelRatio(Math.min(wanted, budget) * this.governor.scale);
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.post.resize(this.renderer.domElement.width, this.renderer.domElement.height);
  };

  private animate = () => {
    if (this.disposed) return;
    requestAnimationFrame(this.animate);
    const real = this.clock.getDelta();
    // Antes de dibujar: cambiar el tamaño borra el lienzo y, después, dejaría un destello negro.
    if (this.governor.update(real)) this.resize();
    this.step(Math.min(real, 0.05));
  };

  /** Un cuadro. Público para poder avanzar a mano en las pruebas. */
  step(delta: number) {
    const time = this.clock.elapsedTime;
    AWAKE.value = THREE.MathUtils.damp(AWAKE.value, this.awakeTarget, 1.8, delta);
    setGroundTime(time);
    if (PULSE.value.w > 0) { PULSE.value.z += delta * 34; PULSE.value.w = Math.max(0, PULSE.value.w - delta * 0.55); }
    this.place?.update?.(time, delta);
    this.lamps?.update(time, delta);
    this.rosette.update(time, delta);
    this.target?.update(time, delta);
    this.moveWalls(delta);

    if (this.gameplayEnabled) {
      this.updatePlayer(delta);
      if (animateRobot(this.robotRig, time, this.speed, delta)) {
        this.callbacks.onFootstep?.(Math.min(1, Math.abs(this.speed) / 8.8));
      }
      if (this.target) this.target.root.position.y = 2.4 + Math.sin(time * 2.3) * 0.2;
      if (this.portalFocusTime > 0) {
        this.portalFocusTime = Math.max(0, this.portalFocusTime - delta);
        if (this.portalFocusTime === 0 && this.gateUnlocked) this.setMovement(true);
      }
      this.updateCamera(delta);
      this.stage.update(this.player.position, this.heading.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw)), time, this.renderer.getPixelRatio());
    } else {
      // Paseo del menú: un vaivén lento a la altura de los arcos.
      const t = this.reducedMotion ? 0 : time * 0.045;
      this.camera.position.set(Math.sin(t * 1.3) * 7, 8.2 + Math.sin(t * 0.9) * 1.6, 34 + Math.cos(t) * 16);
      this.camera.lookAt(Math.sin(t * 0.7 + 1) * 5, 4.2, -30);
      this.stage.update(this.focus.set(0, 0, this.camera.position.z - 14), this.heading.set(0, 0, -1), time, this.renderer.getPixelRatio());
    }

    // Las sombras se renuevan un cuadro sí y uno no: nadie lo nota y se ahorra media pasada.
    this.renderer.shadowMap.needsUpdate = this.frame++ % 2 === 0;
    this.post.render(this.scene, this.camera, this.stage.sunDirection, this.stage.world.rays, time, 0);
  }

  private updatePlayer(delta: number) {
    if (this.movementEnabled) {
      const turn = (this.pressed("d", "arrowright", "right") ? 1 : 0) - (this.pressed("a", "arrowleft", "left") ? 1 : 0);
      this.yaw += turn * delta * 1.75;
      const thrust = (this.pressed("w", "arrowup", " ", "forward") ? 1 : 0) - (this.pressed("s", "arrowdown", "back") ? 1 : 0);
      const targetSpeed = thrust * (thrust > 0 ? 8.8 : 4.2);
      this.speed = THREE.MathUtils.damp(this.speed, targetSpeed, 5.5, delta);
      const direction = new THREE.Vector3(Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const movement = direction.multiplyScalar(this.speed * delta);
      this.movePlayer(movement.x, movement.z);
      this.player.rotation.y = -this.yaw;
      this.player.position.y = 1.1 + Math.sin(this.clock.elapsedTime * 6) * Math.min(Math.abs(this.speed) / 65, 0.1);
    }

    if (this.target && this.targetReady && this.player.position.distanceTo(this.target.root.position) < 2.55) {
      this.targetReady = false;
      this.speed = 0;
      this.callbacks.onNodeReached();
    }
    if (this.gateUnlocked && Math.hypot(this.player.position.x - this.portal.position.x, this.player.position.z - this.portal.position.z) < 4) {
      this.gateUnlocked = false;
      this.callbacks.onPortalEntered();
    }
  }

  private movePlayer(deltaX: number, deltaZ: number) {
    const nextX = this.player.position.x + deltaX;
    if (!this.collides(nextX, this.player.position.z)) this.player.position.x = nextX;
    else this.speed *= 0.42;

    const nextZ = this.player.position.z + deltaZ;
    if (!this.collides(this.player.position.x, nextZ)) this.player.position.z = nextZ;
    else this.speed *= 0.42;
  }

  private collides(x: number, z: number) {
    if (Math.abs(x) > BOUNDS.x || z < BOUNDS.north || z > BOUNDS.south) return true;
    return this.mazeWalls.some((wall) =>
      x + PLAYER_RADIUS > wall.minX &&
      x - PLAYER_RADIUS < wall.maxX &&
      z + PLAYER_RADIUS > wall.minZ &&
      z - PLAYER_RADIUS < wall.maxZ,
    );
  }

  private updateCamera(delta: number) {
    const { camera, player, heading } = this;
    if (this.portalFocusTime > 0) {
      this.focus.copy(this.portal.position).add(new THREE.Vector3(0, 1.4, 17));
      camera.position.lerp(this.focus, 1 - Math.exp(-delta * 2.8));
      camera.lookAt(this.portal.position);
      this.cameraSnap = false;
      return;
    }
    heading.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.focus.copy(player.position).addScaledVector(heading, -11.2);
    // Cerca de un costado la cámara no puede salirse del camino: se queda dentro y sube.
    const x = THREE.MathUtils.clamp(this.focus.x, -20.4, 20.4), z = THREE.MathUtils.clamp(this.focus.z, -68, 63);
    const lost = Math.hypot(this.focus.x - x, this.focus.z - z);
    this.focus.set(x, player.position.y + 6.9 + lost * 0.32, z);
    if (this.cameraSnap) camera.position.copy(this.focus);
    else camera.position.lerp(this.focus, 1 - Math.exp(-delta * 5.2));
    this.cameraSnap = false;
    camera.lookAt(this.focus.copy(player.position).addScaledVector(heading, 8.5).setY(1.7));
  }
}

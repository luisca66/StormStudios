import * as THREE from "three";
import { ARENA_SIZES, GameStateManager } from "@/game/state";
import { Question } from "@/game/progression";
import { PlayerController } from "./player";
import { LevelEnvironment } from "./environment";
import { LevelGate } from "./gate";
import { SearchRadar } from "../ui/radar";
import { BlenderClam, buildBlenderClam, isClamReady } from "./blender-clam";
import { BlenderBalloon, buildBlenderBalloon, isBalloonReady } from "./blender-balloon";
import { buildModel } from "../../../shared-3d/src";
import { noteCubeKit } from "./blender-pradera-kits";
import { buildNoteCrystal, noteCrystalKit, radialTexture } from "./blender-cosmos";
import { assetsReady } from "./assets-ready";
import { installAtmosphere } from "./art/atmosphere";
import { PostChain } from "./art/post";
import { gpuName, pickQuality, ResolutionGovernor, savedQuality, saveQuality, type Quality, type QualityChoice } from "./art/quality";
import { SHOWCASE } from "./art/showcase";
import { Stage } from "./art/stage";
import type { GameState } from "@/game/state";

/** Qué mundo se ve detrás de cada pantalla. */
function worldFor(state: GameState, manager: GameStateManager, current: number): number {
  if (state.activeScreen === "level-selection") return state.selectedWorld;
  if (state.activeScreen === "menu") return manager.continueScenario();
  if (state.activeScreen === "statistics" && current) return current;
  return state.scenario;
}

export class Game3DRenderer {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  
  private player: PlayerController | null = null;
  private environment: LevelEnvironment | null = null;
  private gate: LevelGate | null = null;
  private radar: SearchRadar | null = null;
  
  // Note target object state
  private activeNoteMesh: THREE.Group | null = null;
  private activeNotePos = new THREE.Vector3();
  private activeNoteColor = 0; // índice en la paleta, sorteado; nunca la nota
  private activeNoteChallenge: Question | null = null;
  private noteFloatingOffset = 0;
  private noteHasBeenTriggered = false;
  private activeClam: BlenderClam | null = null; // objetivo de nota del nivel 2
  private activeBalloon: BlenderBalloon | null = null; // objetivo de nota del nivel 5
  private noteSpawnTime = 0;

  private loadedScenario = 0;
  private wasPlaying = false;
  private isDisposed = false;
  private loggedFrameError = false;
  private clock = new THREE.Clock();

  // Camera Cutscene (Pan to gate)
  private cutsceneActive = false;
  private cutsceneTime = 0;
  private cutsceneDuration = 3.0; // 3 seconds total
  private snapCamera = false; // place the camera behind the player on the first frame of a level

  // Imagen: cielo y luz del mundo, revelado de película y nivel de gráficos
  private readonly stage: Stage;
  private readonly post: PostChain;
  private readonly governor = new ResolutionGovernor();
  private readonly gpu: string;
  private choice: QualityChoice = savedQuality();
  private quality: Quality;
  /** 0 = imagen plena · 1 = negro. Tapa el cambio de mundo. */
  private veil = 1;
  private wantedWorld = 0;
  private ready = false;
  private pan = 0;
  private lift = 0;
  private readonly forward = new THREE.Vector3();
  private readonly lookTarget = new THREE.Vector3();

  constructor(canvasId: string, private stateManager: GameStateManager) {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!this.canvas) throw new Error("Canvas element not found");

    this.radar = new SearchRadar(this.stateManager);

    // Init Three.js
    this.scene = new THREE.Scene();
    
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    installAtmosphere(); // antes de compilar cualquier material
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false, // el suavizado vive en el lienzo HDR
      powerPreference: "high-performance"
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.info.autoReset = false;
    this.gpu = gpuName(this.renderer.getContext());
    this.quality = pickQuality(this.choice, this.gpu);
    this.post = new PostChain(this.renderer, this.quality);
    this.stage = new Stage(this.scene, this.renderer);
    this.onWindowResize();

    // Solo en desarrollo: acceso desde la consola para revisar niveles (mover al jugador, leer
    // renderer.info con draw calls y triángulos). No llega al build publicado.
    if (import.meta.env.DEV) (window as unknown as { __apm: unknown }).__apm = this;

    // Handle Window Resize
    window.addEventListener("resize", this.onWindowResize);

    // Subscribe to state changes to reload environment/players
    this.stateManager.subscribe((state) => {
      const entering = state.isPlaying && !this.wasPlaying;
      const leaving = !state.isPlaying && this.wasPlaying;
      this.wasPlaying = state.isPlaying;
      this.wantedWorld = worldFor(state, this.stateManager, this.loadedScenario);
      if (entering) this.enterGame();
      else if (leaving) this.leaveGame();

      // Handle Gate Unlocking
      if (state.isGateUnlocked && this.gate) {
        this.gate.unlock();
      }
    });

    // Los modelos llegan por red: el primer mundo se arma cuando ya están todos (o fallaron,
    // y entonces entran las reservas de primitivas).
    assetsReady().then(() => {
      this.ready = true;
      if (this.stateManager.getState().isPlaying) this.enterGame();
    });

    // Atajo de desarrollo (solo en `npm run dev`): permite inspeccionar y teletransportar
    // el jugador junto al objetivo desde la consola, sin jugar la partida entera.
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__game = this;

    // Start loop
    this.animate();
  }

  private onWindowResize = () => {
    const width = window.innerWidth, height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    const budget = Math.sqrt(this.quality.maxPixels / (width * height));
    const ratio = Math.min(window.devicePixelRatio, 2, budget) * this.governor.scale;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.post.resize(Math.max(2, Math.round(width * ratio)), Math.max(2, Math.round(height * ratio)));
  };

  public getQuality(): QualityChoice { return this.choice; }

  /** Cambia el nivel de gráficos. Rehace el mundo si no hay una partida en curso. */
  public setQuality(choice: QualityChoice): void {
    this.choice = choice;
    saveQuality(choice);
    this.quality = pickQuality(choice, this.gpu);
    this.post.setQuality(this.quality);
    this.governor.scale = 1;
    this.onWindowResize();
    if (this.loadedScenario) {
      if (this.stateManager.getState().isPlaying) this.stage.configureShadows(this.quality);
      else this.loadedScenario = 0; // el fondo del menú se rehace con la nueva densidad
    }
  }

  private enterGame(): void {
    if (!this.ready) return;
    const state = this.stateManager.getState();
    if (!this.player || this.loadedScenario !== state.scenario) {
      this.loadScenario(state.scenario);
    } else {
      // Keep the scenery; only reset the player, portal and exercise.
      this.player.resetPosition();
      this.gate?.clear();
      this.gate = new LevelGate(state.scenario, this.scene, ARENA_SIZES[state.scenario]);
    }
    if (state.isGateUnlocked) this.gate?.unlock();
    this.snapCamera = true;
    this.veil = Math.max(this.veil, 0.85);
    this.spawnNextChallenge();
  }

  private leaveGame(): void {
    if (this.activeNoteMesh) this.scene.remove(this.activeNoteMesh);
    this.activeNoteMesh = null;
    this.activeNoteChallenge = null;
    this.activeClam = null;
    this.activeBalloon = null;
    this.cutsceneActive = false;
    this.veil = Math.max(this.veil, 0.85);
  }

  public loadScenario(scenario: number): void {
    this.clearLevel();

    const arenaSize = ARENA_SIZES[scenario];

    // 1. Spawnea el environment
    this.stage.setWorld(scenario, this.quality);
    this.post.setLook(this.stage.world.look);
    this.post.rayMat.uniforms.uRayFloor.value = this.stage.world.rayFloor;
    this.camera.far = this.stage.world.far;
    this.camera.updateProjectionMatrix();
    this.environment = new LevelEnvironment(scenario, this.scene, arenaSize, this.quality.density);

    // 2. Spawnea el Player
    this.player = new PlayerController(scenario, this.stateManager.audio);
    this.scene.add(this.player.mesh);

    // 3. Spawnea el Gate
    this.gate = new LevelGate(scenario, this.scene, arenaSize);

    this.loadedScenario = scenario;
    if (this.stateManager.getState().isGateUnlocked) this.gate.unlock();

    this.snapCamera = true;
    this.governor.rest(5);
    this.clock.getDelta(); // reset clock
  }

  public clearLevel(): void {
    this.stopNoteSound();
    if (this.player) {
      this.scene.remove(this.player.mesh);
      this.player = null;
    }
    if (this.environment) {
      this.environment.clear();
      this.environment = null;
    }
    if (this.gate) {
      this.gate.clear();
      this.gate = null;
    }
    if (this.activeNoteMesh) {
      this.scene.remove(this.activeNoteMesh);
      this.activeNoteMesh = null;
    }
    this.activeNoteChallenge = null;
    this.activeClam = null;
    this.activeBalloon = null;
    this.cutsceneActive = false;
    
    // Clear leftover lighting/lights
    while (this.scene.children.length > 0) {
      this.scene.remove(this.scene.children[0]);
    }
    this.loadedScenario = 0;
  }

  // Triggered when note is answered or initial warmup confirmed
  public spawnNextChallenge(): void {
    if (this.activeNoteMesh) {
      this.scene.remove(this.activeNoteMesh);
      this.activeNoteMesh = null;
    }
    this.activeClam = null;
    this.activeBalloon = null;
    this.noteSpawnTime = this.clock.getElapsedTime();
    this.noteHasBeenTriggered = false;

    const state = this.stateManager.getState();
    if (!state.isPlaying || state.isGateUnlocked || state.feedback) {
      this.activeNoteChallenge = null;
      return;
    }

    const challengeNote = this.stateManager.nextQuestion();
    this.activeNoteChallenge = challengeNote;

    // Generate random far coordinate
    const arenaSize = ARENA_SIZES[state.scenario];
    const half = arenaSize / 2 - 15;
    const playerPos = this.player ? this.player.mesh.position : new THREE.Vector3(0,0,0);

    // Search distance
    let minDist = 80;
    let maxDist = 130;
    if (state.scenario === 3) {
      minDist = 180;
      maxDist = 260;
    } else if (state.scenario === 5) {
      minDist = 80;
      maxDist = 160;
    }

    // Una nota dentro de un castillo, un tronco o una roca no se puede alcanzar: se busca un lugar despejado.
    const flat = state.scenario === 1 || state.scenario === 4;
    const clear = (x: number, z: number) => !flat || !this.environment || !this.player
      || this.environment.checkCollisions(new THREE.Vector3(x, playerPos.y, z), this.player.collisionRadius + 1).lengthSq() === 0;
    let targetX = 0, targetZ = 0;
    for (let attempts = 0; attempts < 200; attempts++) {
      const dist = minDist + Math.random() * (maxDist - minDist);
      const angle = Math.random() * Math.PI * 2;
      const px = Math.max(-half, Math.min(half, playerPos.x + Math.cos(angle) * dist));
      const pz = Math.max(-half, Math.min(half, playerPos.z + Math.sin(angle) * dist));
      
      const realDist = Math.sqrt((px - playerPos.x)**2 + (pz - playerPos.z)**2);
      if (realDist >= minDist && clear(px, pz)) {
        targetX = px;
        targetZ = pz;
        break;
      }
    }

    let targetY = 1.5;
    if (state.scenario === 2) {
      targetY = -35 + Math.random() * 45; // -35m to +10m
    } else if (state.scenario === 3) {
      targetY = playerPos.y + (Math.random() - 0.5) * 20.0;
    } else if (state.scenario === 4) {
      targetY = 1.0 + Math.random() * 1.5;
    } else if (state.scenario === 5) {
      targetY = playerPos.y + (Math.random() - 0.5) * 16.0;
    }

    if (this.environment) targetY = Math.max(targetY, this.environment.getClearanceHeight(targetX, targetZ));
    this.activeNotePos.set(targetX, targetY, targetZ);
    if (!flat && this.environment && this.player) this.activeNotePos.add(this.environment.checkCollisions(this.activeNotePos, this.player.collisionRadius + 1));
    this.noteFloatingOffset = Math.random() * Math.PI * 2;

    // Render Note Mesh
    // El color se sortea aparte de la nota: si dependiera de ella, se podría contestar sin oír.
    this.activeNoteColor = Math.floor(Math.random() * 12);
    this.activeNoteMesh = this.buildNoteTargetMesh(state.scenario, this.activeNoteColor);
    this.activeNoteMesh.position.copy(this.activeNotePos);
    this.scene.add(this.activeNoteMesh);

    // A new note spawned: start the search timer (radar appears after the hint delay)
    if (this.radar) this.radar.resetSearch();
  }

  // Triggered when answering incorrectly: teleports note and player
  public resetChallengePosition(): void {
    if (!this.stateManager.getState().isPlaying) return;
    this.player?.resetPosition();
    this.spawnNextChallenge();
  }

  // Build the 3D visual target representation
  private buildNoteTargetMesh(level: number, colorIndex: number): THREE.Group {
    const group = new THREE.Group();
    const noteColors = [
      0xff0000, 0xff4500, 0xffa500, 0xffd700, 0xffff00, 0x9acd32,
      0x008000, 0x00ced1, 0x0000ff, 0x8a2be2, 0xee82ee, 0xc71585
    ];
    const color = noteColors[colorIndex] || 0xffffff;
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.1,
      metalness: 0.2,
      emissive: color,
      emissiveIntensity: 1.5
    });

    if (level === 1 && noteCubeKit.ready()) {
      // Cubo de Blender (art/blender/cubo-nota/, Gemini): la gema toma el color emisivo de la nota.
      const built = buildModel(noteCubeKit.model(), { castShadow: true });
      const [glow] = built.byPart("glow");
      glow.material = mat;
      built.root.position.y = -glow.position.y; // centro del cubo en el origen del grupo
      group.add(built.root);
    }
    else if (level === 1) {
      // Color Cube
      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), mat);
      group.add(cube);
    } 
    else if (level === 2 && isClamReady()) {
      // Almeja con perla (Blender). Espera abierta: la perla es el faro de la búsqueda.
      this.activeClam = buildBlenderClam(color);
      group.add(this.activeClam.root);
    }
    else if (level === 2) {
      // Reserva por si el JSON de la almeja aún no llegó: piñata del prototipo.
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.1, emissive: 0xffd700, emissiveIntensity: 0.25 })
      );
      group.add(core);

      const coneColors = [0xff2b6e, 0xff8c00, 0xffd700, 0x00d4ff, 0xcc44ff];
      const directions = [
        new THREE.Vector3(0, 1, 0), // Up
        new THREE.Vector3(0.7, -0.4, 0.5).normalize(),
        new THREE.Vector3(-0.7, -0.4, 0.5).normalize(),
        new THREE.Vector3(-0.7, -0.4, -0.5).normalize(),
        new THREE.Vector3(0.7, -0.4, -0.5).normalize()
      ];

      for (let i = 0; i < 5; i++) {
        const cMat = new THREE.MeshStandardMaterial({
          color: coneColors[i],
          emissive: coneColors[i],
          emissiveIntensity: 0.35,
          roughness: 0.3
        });
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.8, 12), cMat);
        
        // Align Y axis (+Y is cone tip) to direction vector
        const dir = directions[i];
        cone.position.copy(dir).multiplyScalar(0.7);
        
        const up = new THREE.Vector3(0, 1, 0);
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(up, dir);
        cone.setRotationFromQuaternion(quaternion);

        group.add(cone);
      }
    } 
    else if (level === 3 && noteCrystalKit.ready()) {
      // Cristal-estrella de Blender (art/blender/cristal-nota/, Gemini), teñido con la nota.
      group.add(buildNoteCrystal(color));
      group.add(new THREE.PointLight(color, 9, 40));
    }
    else if (level === 3) {
      // Space crystal: glowing core + 6 spikes + orbital ring + own light (Godot _build_space_crystal)
      const base = new THREE.Color(color);
      const white = new THREE.Color(1, 1, 1);
      const yAxis = new THREE.Vector3(0, 1, 0);
      const crystal = new THREE.Group();
      crystal.scale.setScalar(2.5); // Godot scales the crystal node by 2.5

      const coreMat = new THREE.MeshStandardMaterial({ color: base, roughness: 0.05, metalness: 0.2, emissive: base, emissiveIntensity: 1.4 });
      crystal.add(new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), coreMat));

      const dirs = [
        new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)
      ];
      const dist = 0.7 + 2.2 * 0.5 - 0.1;
      for (const dir of dirs) {
        const sc = base.clone().lerp(white, Math.random() * 0.25);
        const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.55, 2.2, 8),
          new THREE.MeshStandardMaterial({ color: sc, emissive: sc, emissiveIntensity: 1.1, roughness: 0.05, metalness: 0.2 }));
        spike.quaternion.setFromUnitVectors(yAxis, dir);
        spike.position.copy(dir).multiplyScalar(dist);
        crystal.add(spike);
      }

      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.2, 8, 32), new THREE.MeshBasicMaterial({ color: base }));
      ring.rotation.x = 0.5 + Math.random() * 0.5;
      crystal.add(ring);

      group.add(crystal);
      group.add(new THREE.PointLight(base, 9, 40)); // crystal beacon glow
    }
    else if (level === 4) {
      // Will-o'-the-wisp (fuego fatuo): bright unshaded core + translucent ghostly
      // auras + flame tail + its own light. Faithful to Godot NoteCube _build_will_o_wisp.
      const base = new THREE.Color(color);
      const wisp = new THREE.Color(
        Math.min(base.r * 0.3, 1.0),
        Math.min(base.g * 0.5 + 0.4, 1.0),
        Math.min(base.b * 0.4 + 0.5, 1.0)
      );
      const wispLight = wisp.clone().lerp(new THREE.Color(1, 1, 1), 0.7);

      const core = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), new THREE.MeshBasicMaterial({ color: wispLight }));
      core.scale.y = 1.2;
      const aura = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8),
        new THREE.MeshBasicMaterial({ color: wisp, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }));
      const aura2 = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 6),
        new THREE.MeshBasicMaterial({ color: wisp, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.24, 0.85, 10),
        new THREE.MeshBasicMaterial({ color: wisp, transparent: true, opacity: 0.45, depthWrite: false }));
      tail.position.y = -0.5;

      // Strong own light so the wisp lights up the surrounding swamp
      const glow = new THREE.PointLight(wisp, 22.0, 18);
      group.add(core, aura, aura2, tail, glow);
    }
    else if (level === 5 && isBalloonReady()) {
      // Globo aerostático (Blender): los gajos de color llevan la nota.
      this.activeBalloon = buildBlenderBalloon(color);
      group.add(this.activeBalloon.root);
    }
    else if (level === 5) {
      // Reserva por si el JSON del globo aún no llegó: globo del prototipo.
      const env = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 12, 12),
        mat
      );
      env.scale.set(1, 1.4, 1); // egg-like envelope
      env.position.y = 0.8;

      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.3, 0.4, 8),
        new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.9 })
      );
      basket.position.y = -0.5;

      // Draw 4 strings connecting env to basket
      const stringMat = new THREE.MeshBasicMaterial({ color: 0x8b6b5a });
      const offsets = [[-0.2, -0.2], [-0.2, 0.2], [0.2, -0.2], [0.2, 0.2]];
      for (const offset of offsets) {
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 4), stringMat);
        str.position.set(offset[0], 0.1, offset[1]);
        group.add(str);
      }

      group.add(env, basket);
    }

    if (level !== 2 && level !== 5) {
      // Resplandor propio: el objetivo es la luz más viva del paisaje.
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture(), color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      halo.scale.setScalar(level === 3 ? 17 : level === 4 ? 6.5 : 4.6);
      group.add(halo);
    }
    return group;
  }

  private stopNoteSound(): void {
    // Stops active notes
    this.stateManager.audio.stopAllNotes();
  }

  public triggerGateCutscene(): void {
    this.cutsceneActive = true;
    this.cutsceneTime = 0;
  }

  /** Fondo de los menús: el mundo elegido, vivo, con su personaje en una toma lenta. */
  private showcase(delta: number, time: number, state: GameState): void {
    if (!this.player || !this.environment || !this.gate) return;
    const shot = SHOWCASE[this.loadedScenario];
    this.player.mesh.position.fromArray(shot.at);
    if (this.loadedScenario !== 1 && this.loadedScenario !== 4) this.player.mesh.position.y += Math.sin(time * 0.8) * 0.12;
    this.player.mesh.rotation.set(0, shot.yaw, 0);
    this.player.idle(delta);
    this.gate.update(delta, time);
    this.environment.focus.copy(this.player.mesh.position);
    this.environment.update(delta, time, this.camera.position);
    const swing = shot.angle + Math.sin(time * 0.09) * shot.sway;
    this.camera.up.set(0, 1, 0);
    this.camera.position.copy(this.player.mesh.position).add(this.lookTarget.set(Math.sin(swing) * shot.distance, shot.height + Math.sin(time * 0.13) * 0.15, Math.cos(swing) * shot.distance));
    this.camera.lookAt(this.lookTarget.copy(this.player.mesh.position).add(new THREE.Vector3(0, shot.look, 0)));
    // El personaje cede el lado donde está el panel de cada pantalla.
    const side = state.activeScreen === "level-selection" ? 0.27 : state.activeScreen === "menu" ? -0.2 : state.activeScreen === "warmup" ? -0.25 : 0;
    // En el menú, además, sube por encima del camino de mundos.
    this.lift = THREE.MathUtils.damp(this.lift, state.activeScreen === "menu" && window.innerWidth > 900 ? 0.13 : 0, this.snapCamera ? 1000 : 3, delta);
    this.setPan(THREE.MathUtils.damp(this.pan, window.innerWidth > 900 ? side : 0, this.snapCamera ? 1000 : 3, delta));
    this.snapCamera = false;
  }

  private setPan(pan: number): void {
    this.pan = pan;
    const w = window.innerWidth, h = window.innerHeight;
    if (Math.abs(pan) > 0.001 || this.lift > 0.001) this.camera.setViewOffset(w, h, pan * w, this.lift * h, w, h);
    else if (this.camera.view?.enabled) this.camera.clearViewOffset();
  }

  private animate = () => {
    if (this.isDisposed) return;
    requestAnimationFrame(this.animate);

    const raw = this.clock.getDelta();
    const delta = Math.min(raw, 0.1); // clamp delta
    const time = this.clock.elapsedTime;

    const state = this.stateManager.getState();
    if (!state.isPlaying && this.ready) {
      if (this.wantedWorld !== this.loadedScenario) {
        // Primero a negro, luego se arma el mundo nuevo.
        this.veil = Math.min(1, this.veil + delta * 5);
        if (this.veil >= 1) this.loadScenario(this.wantedWorld);
      } else this.veil = Math.max(0, this.veil - delta * 1.6);
      this.showcase(delta, time, state);
    } else if (state.isPlaying) {
      this.veil = Math.max(0, this.veil - delta * 1.6);
      if (this.pan !== 0 || this.lift !== 0) { this.lift = 0; this.setPan(0); }
    }

    if (state.isPlaying && this.player && this.environment && this.gate) {
      try {
      // 1. Update player physics and inputs
      const arenaSize = ARENA_SIZES[state.scenario];
      if (!state.feedback) this.player.update(delta, arenaSize);

      // 2. Check environment obstacle collisions and displace player
      const displacement = this.environment.checkCollisions(this.player.mesh.position, this.player.collisionRadius);
      this.player.mesh.position.add(displacement);

      // Keep the swimmer above the sand basin (level 2 rim is the world boundary)
      const floorY = this.environment.getFloorHeight(this.player.mesh.position.x, this.player.mesh.position.z);
      if (this.player.mesh.position.y < floorY + 2) this.player.mesh.position.y = floorY + 2;

      // 3. Update active gate open animation and check trigger
      this.gate.update(delta, time);
      if (state.isGateUnlocked && this.gate.checkTrigger(this.player.mesh.position)) {
        this.stateManager.completeLevel();
      }

      // 4. Update decorative moving meshes
      this.environment.focus.copy(this.player.mesh.position);
      this.environment.update(delta, time, this.camera.position);

      // 5. Float and rotate active Note Object
      if (this.activeNoteMesh) {
        // La almeja gira más despacio: es ancha y la perla debe leerse desde cualquier lado.
        this.activeNoteMesh.rotation.y += delta * (this.activeClam ? 0.35 : 0.8);
        this.activeClam?.update(delta, time - this.noteSpawnTime);
        this.activeBalloon?.update(time - this.noteSpawnTime);
        this.activeNoteMesh.position.y = this.activeNotePos.y + Math.sin(time * 2.0 + this.noteFloatingOffset) * 0.15;

        // Check proximity collision with note
        const dist = this.player.mesh.position.distanceTo(this.activeNoteMesh.position);
        if (dist < 3.2 && !this.noteHasBeenTriggered && !state.feedback && !state.isGateUnlocked) {
          this.noteHasBeenTriggered = true;
          this.stateManager.setChallenge(this.activeNoteChallenge!);
          
          if (this.activeClam) {
            // La concha se cierra de golpe sobre la perla al sonar la nota.
            this.activeClam.snapShut();
          } else {
            // Animate small bounce scale
            const m = this.activeNoteMesh;
            m.scale.set(1.4, 1.4, 1.4);
            setTimeout(() => {
              m.scale.set(1.0, 1.0, 1.0);
            }, 120);
          }
        }
      }

      // 6. Camera Follow System with Cutscene Support
      if (this.cutsceneActive) {
        this.cutsceneTime += delta;
        if (this.cutsceneTime >= this.cutsceneDuration) {
          this.cutsceneActive = false;
        }

        // Panning camera looking at the unlocked Gate
        const gatePos = this.gate.position;
        const panCamPos = gatePos.clone().add(new THREE.Vector3(0, 6.0, -15.0)); // Look closer
        
        this.camera.position.lerp(panCamPos, delta * 3.5);
        this.camera.lookAt(gatePos.x, gatePos.y + 2.0, gatePos.z);
      } 
      else {
        // Normal Gameplay camera follow
        const playerForward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.player.mesh.quaternion);
        const playerUp = new THREE.Vector3(0, 1, 0).applyQuaternion(this.player.mesh.quaternion);

        let camOffset: THREE.Vector3;
        if (state.scenario === 1 || state.scenario === 4) {
          // Terrestrial follow behind. The crocodile (lvl 4) is larger, so sit
          // the camera further back and higher (matches Godot's croc cam).
          const isCroc = state.scenario === 4;
          const relativeOffset = isCroc ? new THREE.Vector3(0, 3.7, -9.0) : new THREE.Vector3(0, 3.1, -7.4);
          camOffset = relativeOffset.applyMatrix4(this.player.mesh.matrixWorld);
          this.camera.position.lerp(camOffset, this.snapCamera ? 1 : delta * 6.0);
          // Mira un poco por delante: el personaje queda en el tercio bajo y manda el paisaje.
          const lookY = this.player.mesh.position.y + (isCroc ? 1.5 : 2.1);
          this.camera.up.set(0, 1, 0); // Always upright in terrestrial
          this.camera.lookAt(this.lookTarget.copy(this.player.mesh.position).addScaledVector(playerForward, 3).setY(lookY));
        } else {
          // 6DOF follow behind and copy local up vector for rolls.
          // Level 5's unicorn is taller, so pull the camera further back and higher
          // and look slightly ahead so it sits in the lower third (like Godot).
          const isUnicorn = state.scenario === 5;
          const back = isUnicorn ? -9.0 : -5.5;
          const up = isUnicorn ? 4.0 : 1.8;
          camOffset = this.player.mesh.position.clone()
            .addScaledVector(playerForward, back)
            .addScaledVector(playerUp, up);

          this.camera.position.lerp(camOffset, this.snapCamera ? 1 : delta * 5.0);
          this.camera.up.copy(playerUp);
          if (isUnicorn) {
            const lookAt = this.player.mesh.position.clone().addScaledVector(playerForward, 5.0).addScaledVector(playerUp, 1.0);
            this.camera.lookAt(lookAt);
          } else {
            this.camera.lookAt(this.player.mesh.position);
          }
        }
      }

      this.snapCamera = false;

      // Update Search Radar
      if (this.radar) {
        this.radar.update(
          delta,
          this.player ? this.player.mesh.position : null,
          this.activeNoteMesh ? this.activeNotePos : null,
          this.camera,
          this.activeNoteColor
        );
      }
      } catch (err) {
        // Never let one bad frame freeze the canvas: log once, keep rendering.
        if (!this.loggedFrameError) {
          this.loggedFrameError = true;
          console.error("Gameplay update threw (rendering continues):", err);
        }
      }
    }

    // Render step
    if (!this.loadedScenario) return;
    // Antes de dibujar: cambiar el tamaño borra el lienzo y, después, dejaría un destello negro.
    if (this.governor.update(raw)) this.onWindowResize();
    this.camera.getWorldDirection(this.forward).setY(0).normalize();
    this.stage.update(this.player?.mesh.position ?? this.camera.position, this.forward, time, this.renderer.getPixelRatio());
    this.renderer.info.reset();
    this.post.render(this.scene, this.camera, this.stage.sunDirection, this.stage.world.rays, time, -this.veil * this.veil * (3 - 2 * this.veil));
  };

  public getActiveNotePosition(): THREE.Vector3 | null {
    if (!this.activeNoteMesh) return null;
    return this.activeNotePos;
  }

  public getPlayerPosition(): THREE.Vector3 | null {
    if (!this.player) return null;
    return this.player.mesh.position;
  }

  public getCameraTransform(): THREE.PerspectiveCamera {
    return this.camera;
  }

  public dispose(): void {
    this.isDisposed = true;
    window.removeEventListener("resize", this.onWindowResize);
    this.clearLevel();
    this.renderer.dispose();
  }
}

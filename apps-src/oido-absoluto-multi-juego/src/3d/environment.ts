import * as THREE from "three";
import { buildReefField, preloadBlenderReef, ReefField, ReefPart, ReefPlacement } from "./blender-reef";
import { BlenderWhale, buildBlenderWhale, preloadBlenderWhale } from "./blender-whale";
import { BlenderTurtle, buildBlenderTurtle, preloadBlenderTurtle } from "./blender-turtle";
import { BlenderAtlantis, buildBlenderAtlantis, preloadBlenderAtlantis } from "./blender-atlantis";
import { BlenderCrab, buildBlenderCrab, preloadBlenderCrab } from "./blender-crab";
import { preloadBlenderSkyKit, skyMesh } from "./blender-sky-kit";
import { BlenderCastle, buildBlenderCastle, isCastleReady } from "./blender-castle";
import { buildKitField, KitPlacement } from "./blender-kit-field";
import { hedgesKit, ROCK_PARTS, rocksKit, wallKit } from "./blender-pradera-kits";
import { radialTexture } from "./blender-cosmos";
import { buildAsteroids, buildPlanets, buildSpaceDressing, type Tumbler } from "./art/cosmos";
import { buildReef, type Schools } from "./art/reef";
import { buildMeadow, MeadowPlan, type Spot } from "./art/meadow";
import { dress } from "./art/surfaces";
import { type Placement, buildSpider, buildSwampField, mushroomsKit, spiderKit, swampPlantsKit, swampRocksKit } from "./blender-pantano";
import { buildBog, glowPools, type Pool } from "./art/bog";
import { motes } from "./art/fields";
import { bushModel } from "./art/flora";
import { cloudBank, rainbow, type CloudBank, type CloudSpot } from "./art/skyland";

export interface Obstacle {
  x: number;
  y: number;
  z: number;
  radius: number;
  height?: number; // Optional height for cylinder collision shapes
}

export class LevelEnvironment {
  public group: THREE.Group;
  private obstacles: Obstacle[] = [];
  public altarCrystal?: THREE.Mesh; // Reference to animate rotating crystal
  
  // Decorative moving items
  private animatedMeshes: { mesh: THREE.Object3D; type: string; meta: any }[] = [];
  private schools?: Schools;
  private reef?: ReefField;
  private clouds?: CloudBank;
  private atlantis?: BlenderAtlantis;
  private castle?: BlenderCastle;
  private cosmosAnims: { update(delta: number, time: number): void }[] = [];
  private shootingStarTimer = 3.0; // level 3: time until next shooting star
  /** Dónde está el jugador: las estrellas fugaces nacen a la vista de él. */
  public readonly focus = new THREE.Vector3();
  
  constructor(private level: number, private scene: THREE.Scene, private arenaSize: number, private density = 1) {
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.buildEnvironment();
  }

  // Sea-floor height at (x, z). Level 2 is a basin: flat sand at -50 that rises
  // into a rim near the arena edge, replacing the old glass "fish-tank" walls.
  // Other levels have no terrain height (returns -Infinity).
  public getFloorHeight(x: number, z: number): number {
    if (this.level !== 2) return -Infinity;
    return LevelEnvironment.oceanFloorHeight(x, z, this.arenaSize);
  }

  /**
   * Altura mínima libre en (x, z): el suelo o, si ahí hay un edificio (obstáculo cilíndrico),
   * su techo. Sirve para que un objetivo de nota no aparezca dentro de Atlántida.
   */
  public getClearanceHeight(x: number, z: number, margin = 4): number {
    // Solo el océano es 3D con edificios; en los niveles de tierra la nota va al ras del suelo.
    if (this.level !== 2) return -Infinity;
    let top = this.getFloorHeight(x, z);
    for (const obs of this.obstacles) {
      if (obs.height === undefined) continue; // esferas móviles (ballena, tortugas): no cuentan
      if (Math.hypot(x - obs.x, z - obs.z) < obs.radius + margin) {
        top = Math.max(top, obs.y + obs.height);
      }
    }
    return top + margin;
  }

  private static oceanFloorHeight(x: number, z: number, arenaSize: number): number {
    const half = arenaSize / 2;
    // Rounded-square distance so the rim follows the square arena without sharp corners
    const d = Math.pow(Math.pow(Math.abs(x), 6) + Math.pow(Math.abs(z), 6), 1 / 6);
    const start = half - 25, end = half + 10;
    const t = THREE.MathUtils.clamp((d - start) / (end - start), 0, 1);
    const rim = t * t * (3 - 2 * t) * 42;
    // Gentle dunes so the sand isn't a perfect plane
    const dunes = Math.sin(x * 0.045) * Math.cos(z * 0.038) * 0.6 + Math.sin((x + z) * 0.021) * 0.4;
    return -50 + rim + dunes * (1 - t * 0.5);
  }

  public getObstacles(): Obstacle[] {
    return this.obstacles;
  }

  public clear(): void {
    this.scene.remove(this.group);
    this.obstacles = [];
    this.animatedMeshes = [];
    this.schools = undefined;
    this.reef = undefined;
    this.clouds = undefined;
    this.atlantis = undefined;
    this.castle = undefined;
    this.cosmosAnims = [];
    this.altarCrystal = undefined;
  }

  private buildEnvironment(): void {
    if (this.level === 1) {
      this.buildPrairie();
    } else if (this.level === 2) {
      this.buildOcean();
    } else if (this.level === 3) {
      this.buildCosmos();
    } else if (this.level === 4) {
      this.buildSwamp();
    } else if (this.level === 5) {
      this.buildClouds();
    }
  }

  // Check and push back player from obstacles (returns displacement vector)
  public checkCollisions(playerPos: THREE.Vector3, playerRadius: number): THREE.Vector3 {
    const displacement = new THREE.Vector3(0, 0, 0);

    for (const obs of this.obstacles) {
      const dx = playerPos.x - obs.x;
      const dz = playerPos.z - obs.z;
      
      // If obstacle is a cylinder shape (has height)
      if (obs.height !== undefined) {
        const dist2D = Math.sqrt(dx*dx + dz*dz);
        const minDist = obs.radius + playerRadius;
        
        // Check if player is within Y bounds plus player radius
        const withinY = (playerPos.y >= obs.y - playerRadius && playerPos.y <= obs.y + obs.height + playerRadius);
        
        if (dist2D < minDist && withinY) {
          // Horizontal overlap to escape
          const overlapH = minDist - dist2D;
          
          // Vertical overlap to escape (either pushing UP above top cap, or DOWN below bottom cap)
          const distToTop = (obs.y + obs.height + playerRadius) - playerPos.y;
          const distToBottom = playerPos.y - (obs.y - playerRadius);
          
          // Un edificio apoyado en la arena no tiene «por debajo»: jamás se sale hundiéndose.
          const grounded = obs.y <= this.getFloorHeight(obs.x, obs.z) + 5;
          const pushUp = grounded || distToTop < distToBottom;
          const overlapV = pushUp ? distToTop : distToBottom;
          
          // Choose the direction of the shortest exit vector (smallest overlap)
          if (overlapH < overlapV) {
            // Push horizontally
            const pushDir = new THREE.Vector3(dx, 0, dz);
            if (pushDir.lengthSq() < 0.0001) {
              pushDir.set(Math.random() - 0.5, 0, Math.random() - 0.5);
            }
            pushDir.normalize();
            displacement.addScaledVector(pushDir, overlapH);
          } else {
            // Push vertically
            displacement.y += pushUp ? overlapV : -overlapV;
          }
        }
        continue;
      }
      
      // Default sphere/3D/2D collision check
      const is3D = (this.level === 2 || this.level === 3 || this.level === 5);
      const dy = is3D ? (playerPos.y - obs.y) : 0;
      
      const distance = Math.sqrt(dx*dx + dy*dy + dz*dz);
      const minDistance = obs.radius + playerRadius;
      
      if (distance < minDistance) {
        // Collided! Push player back
        const overlap = minDistance - distance;
        const pushDir = new THREE.Vector3(dx, is3D ? dy : 0, dz);
        
        if (pushDir.lengthSq() < 0.0001) {
          // If perfectly overlapping, push to random direction
          pushDir.set(Math.random() - 0.5, 0, Math.random() - 0.5);
        }
        pushDir.normalize();
        
        // Accumulate displacement
        displacement.addScaledVector(pushDir, overlap);
      }
    }

    return displacement;
  }

  // Update animated details
  public update(delta: number, time: number, camera = this.focus): void {
    this.castle?.update(time);
    for (const a of this.cosmosAnims) a.update(delta, time);
    for (const item of this.animatedMeshes) {
      const { mesh, type, meta } = item;
      
      if (type === "butterfly") {
        meta.angle += delta * meta.speed;
        mesh.position.x = meta.centerX + Math.cos(meta.angle) * meta.radius;
        mesh.position.z = meta.centerZ + Math.sin(meta.angle) * meta.radius;
        mesh.position.y = meta.centerY + Math.sin(time * 5.0) * 0.3;
        mesh.rotation.y = -meta.angle + Math.PI / 2;
        // Wing flapping
        const leftWing = mesh.children[0];
        const rightWing = mesh.children[1];
        if (leftWing && rightWing) {
          leftWing.rotation.z = Math.sin(time * 25.0) * 0.8;
          rightWing.rotation.z = -Math.sin(time * 25.0) * 0.8;
        }
      } 
      else if (type === "turtle") {
        meta.angle += delta * meta.speed;
        mesh.position.x = Math.cos(meta.angle) * meta.radius;
        mesh.position.z = Math.sin(meta.angle) * meta.radius;
        mesh.position.y = meta.centerY + Math.sin(time * 0.5 + meta.offset) * 3.0;
        // Cabeza a +Z, igual que la ballena: el rumbo es el opuesto del ángulo de órbita.
        mesh.rotation.y = -meta.angle;
        // Se inclina un poco hacia donde sube o baja.
        mesh.rotation.x = Math.cos(time * 0.5 + meta.offset) * 0.12;
        meta.turtle?.update(time, meta.offset);
        if (meta.obsRef) {
          meta.obsRef.x = mesh.position.x;
          meta.obsRef.y = mesh.position.y;
          meta.obsRef.z = mesh.position.z;
        }
      } 
      else if (type === "whale") {
        meta.swimAngle += 0.08 * delta;
        const radius = 80.0;
        
        // Target positions (in world coordinates)
        const tx = Math.cos(meta.swimAngle) * radius;
        const tz = Math.sin(meta.swimAngle) * radius;
        const ty = -15.0 + Math.sin(time * 0.3) * 5.0; // majestic rising and diving
        
        // Lerp position
        mesh.position.lerp(new THREE.Vector3(tx, ty, tz), 1.5 * delta);
        
        // Lerp rotation.y (tangent direction)
        // Modelo con la cabeza a +Z: el rumbo es el opuesto del angulo de orbita
        // (comprobado midiendo morro contra velocidad, no a ojo).
        const targetAngle = -meta.swimAngle;
        mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, targetAngle, 1.5 * delta);
        
        // Pitch bobbing
        mesh.rotation.x = Math.sin(time * 1.5) * 0.05;
        
        // Cola, pectorales y mandíbula (valores de la entrega de Astra)
        meta.whale?.update(delta, time);

        // Burbujas del espiráculo, en el punto que marca el propio modelo
        if (meta.whale && time - meta.lastBubbleTime > 0.25) {
          meta.lastBubbleTime = time;
          mesh.updateMatrixWorld();
          this.spawnBlowholeBubble(meta.whale.blowhole.clone().applyMatrix4(mesh.matrixWorld));
        }

        // Update collider position dynamically
        if (meta.obsRef) {
          meta.obsRef.x = mesh.position.x;
          meta.obsRef.y = mesh.position.y;
          meta.obsRef.z = mesh.position.z;
        }
      }
      else if (type === "blowhole_bubble") {
        // Ascend
        mesh.position.y += delta * meta.speed;
        // Zigzag wiggle
        mesh.position.x += Math.sin(time * 3.0 + meta.phase) * 0.9 * delta;
        // Grow gently
        const s = mesh.scale.x + 0.18 * delta;
        mesh.scale.set(s, s, s);
        
        // Mark for deletion if too high
        if (mesh.position.y > meta.spawnY + 20.0) {
          meta.dead = true;
        }
      }
      else if (type === "spider") {
        this.updateSpider(mesh, meta, delta);
      }
      else if (type === "shooting_star") {
        meta.age += delta;
        mesh.position.addScaledVector(meta.dir, meta.speed * delta);
        const m = (mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        const fade = Math.max(0, 1 - meta.age / meta.lifetime);
        if (m) m.opacity = fade;
        if (meta.head) (meta.head as THREE.Sprite).material.opacity = fade;
        if (meta.age >= meta.lifetime) meta.dead = true;
      }
      else if (type === "crab") {
        this.updateCrab(mesh, meta, delta, time);
      }
      // ===== Level 5 — Las Nubes =====
      else if (type === "sky_island") {
        mesh.position.y = meta.baseY + Math.sin(time * 0.5 + meta.bobOffset) * 0.8;
      }
      else if (type === "kite") {
        const b = meta.base, off = meta.off;
        mesh.position.x = b.x + Math.sin(time * 0.40 + off * 0.7) * 0.8;
        mesh.position.y = b.y + Math.sin(time * 0.75 + off) * 1.2;
        mesh.rotation.z = Math.sin(time * 0.55 + off) * 0.08;
        mesh.rotation.y = Math.sin(time * 0.35 + off * 1.2) * 0.06;
        const bows = meta.bows as THREE.Object3D[];
        const n = bows.length;
        for (let bi = 0; bi < n; bi++) {
          const frac = (bi + 1) / (n + 1);
          bows[bi].position.set(
            Math.sin(time * 0.8 + off + frac * 1.5) * 0.4 * frac,
            -1.8 - frac * 2.6,
            Math.sin(time * 0.6 + off * 1.3 + frac * 1.2) * 0.18 * frac
          );
          bows[bi].rotation.z = Math.sin(time * 0.9 + off + frac * 2.0) * 0.25;
        }
      }
      else if (type === "bird") {
        this.updateBird(mesh, meta, delta, time);
      }
    }

    this.clouds?.update(camera);

    // Level 3: spawn periodic shooting stars (sometimes in bursts)
    if (this.level === 2) {
      this.reef?.update(time);
      this.atlantis?.update(time);
      this.schools?.update(time);
    }

    if (this.level === 3) {
      this.shootingStarTimer -= delta;
      if (this.shootingStarTimer <= 0) {
        this.shootingStarTimer = 2.5 + Math.random() * 4.0;
        const burst = Math.random() < 0.7 ? 1 : (Math.random() < 0.6 ? 2 : 3);
        for (let b = 0; b < burst; b++) this.spawnShootingStar(this.arenaSize / 2);
      }
    }

    // Rotate Atlantis altar crystal
    if (this.altarCrystal) {
      this.altarCrystal.rotation.y = time * 0.5;
      this.altarCrystal.rotation.x = Math.sin(time * 0.3) * 0.2;
    }

    // Clean up dead animated meshes (e.g. popped bubbles)
    for (let i = this.animatedMeshes.length - 1; i >= 0; i--) {
      const item = this.animatedMeshes[i];
      if (item.meta && item.meta.dead) {
        this.group.remove(item.mesh);
        if (item.type === "shooting_star") {
          const star = item.mesh as THREE.Mesh;
          star.geometry.dispose();
          (star.material as THREE.Material).dispose();
          (item.meta.head as THREE.Sprite | undefined)?.material.dispose();
        }
        this.animatedMeshes.splice(i, 1);
      }
    }
  }

  private generateStoneTexture(): THREE.CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    
    // Base gray
    ctx.fillStyle = "#5c5c63";
    ctx.fillRect(0, 0, 256, 256);
    
    ctx.strokeStyle = "#323235";
    ctx.lineWidth = 2.5;
    const rows = 12;
    const cols = 6;
    const h = 256 / rows;
    const w = 256 / cols;
    
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * h);
      ctx.lineTo(256, r * h);
      ctx.stroke();
    }
    
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (w / 2);
      for (let c = 0; c <= cols + 1; c++) {
        ctx.beginPath();
        ctx.moveTo(c * w - offset, r * h);
        ctx.lineTo(c * w - offset, (r + 1) * h);
        ctx.stroke();
      }
    }
    
    for (let i = 0; i < 3000; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const shade = 65 + Math.random() * 25;
      ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade + 5}, 0.08)`;
      ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  // ==================== LEVEL 1: PRAIRIE ====================
  private buildPrairie(): void {
    // Cielo, sol y bruma los pone art/stage.ts; el suelo y la vegetación, art/meadow.ts.
    const plan = new MeadowPlan(this.arenaSize);

    // Shared stone material
    const stoneTex = this.generateStoneTexture();
    stoneTex.repeat.set(4, 4);
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.9,
      metalness: 0.05
    });

    // Outer stone perimeter walls
    this.buildOuterWalls(6.0, stoneMat);

    // Medieval Castle
    this.buildCastle(0, 0, -40, stoneMat);

    // Hedge Maze
    this.buildHedgeMaze(60, 50);

    // 90 árboles sólidos. Los robles nuevos conservan el tronco y el bloqueo de los anteriores;
    // solo se descarta el sitio que caería sobre un sendero.
    const trees: Spot[] = [], bushes: Spot[] = [];
    for (let i = 0; i < 90; i++) {
      const x = (Math.random() - 0.5) * (this.arenaSize - 40);
      const z = (Math.random() - 0.5) * (this.arenaSize - 40);
      if (Math.hypot(x, z) <= 15 || Math.hypot(x, z + 40) <= 25 || plan.busy(x, z) > 0.05) continue;
      const bush = i % 5 === 4;
      const scale = 0.75 + Math.random() * 1.05;
      (bush ? bushes : trees).push({ x, z, scale: bush ? scale * 1.15 : 0.72 + (scale - 0.75) * 0.5, rotY: Math.random() * Math.PI * 2, kind: i % 5 === 2 ? 2 : i % 2 });
      // Trunk-only collision so Glub walks under the big canopies; bushes block their whole body.
      this.obstacles.push({ x, y: 0, z, radius: (bush ? 1.0 : 0.4) * scale });
    }
    this.group.add(buildMeadow(this.arenaSize, plan, trees, bushes, this.density));

    // Spawn 40 rocks: the Blender kit (Gemini) as 3 instanced draw calls, or the old dodecahedra
    const rocks: KitPlacement[] = [];
    for (let i = 0; i < 40; i++) {
      const rx = (Math.random() - 0.5) * (this.arenaSize - 30);
      const rz = (Math.random() - 0.5) * (this.arenaSize - 30);
      const distToCenter = Math.sqrt(rx*rx + rz*rz);
      const distToCastle = Math.sqrt(rx*rx + (rz + 40)*(rz + 40));
      
      if (distToCenter > 15 && distToCastle > 25 && plan.busy(rx, rz) < 0.05) {
        if (rocksKit.ready()) {
          // The kit rocks are ~1.4 m wide at scale 1; ×1.4 keeps the old footprint.
          const scale = (0.5 + Math.random() * 1.5) * 1.4;
          rocks.push({ part: ROCK_PARTS[i % ROCK_PARTS.length], x: rx, z: rz, scale, rotY: Math.random() * Math.PI * 2 });
          this.obstacles.push({ x: rx, y: 0, z: rz, radius: scale * 0.7 });
        } else {
          this.spawnRock(rx, rz);
        }
      }
    }
    if (rocks.length) {
      const field = buildKitField(rocksKit.model(), rocks);
      dress(field, "rock", { scale: 0.32, world: true, top: "#5f6d2c", topAmount: 0.85 });
      this.group.add(field);
    }

    // Spawn 15 animated butterflies
    for (let i = 0; i < 15; i++) {
      this.spawnButterfly();
    }

  }

  private buildOuterWalls(height: number, stoneMat: THREE.Material): void {
    const thickness = 1.5;
    const size = this.arenaSize;

    if (wallKit.ready()) {
      this.buildKitWalls(size, thickness);
      return;
    }

    // North (Gate wall: leave a gap at the center for the wood gate)
    const wallNLeft = new THREE.Mesh(new THREE.BoxGeometry(size / 2 - 6, height, thickness), stoneMat);
    wallNLeft.position.set(-size / 4 - 3, height / 2, -size / 2);
    const wallNRight = new THREE.Mesh(new THREE.BoxGeometry(size / 2 - 6, height, thickness), stoneMat);
    wallNRight.position.set(size / 4 + 3, height / 2, -size / 2);
    this.group.add(wallNLeft, wallNRight);

    // South (complete wall)
    const wallS = new THREE.Mesh(new THREE.BoxGeometry(size, height, thickness), stoneMat);
    wallS.position.set(0, height / 2, size / 2);
    this.group.add(wallS);

    // East
    const wallE = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, size), stoneMat);
    wallE.position.set(size / 2, height / 2, 0);
    this.group.add(wallE);

    // West
    const wallW = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, size), stoneMat);
    wallW.position.set(-size / 2, height / 2, 0);
    this.group.add(wallW);

    // Add wall obstacles to block player (several sphere checks along walls)
    for (let i = -size / 2; i <= size / 2; i += 8) {
      this.obstacles.push({ x: i, y: 0, z: size / 2, radius: thickness * 1.2 }); // South wall complete
      this.obstacles.push({ x: size / 2, y: 0, z: i, radius: thickness * 1.2 });
      this.obstacles.push({ x: -size / 2, y: 0, z: i, radius: thickness * 1.2 });
      
      // North wall: skip center gap around x=0
      if (Math.abs(i) > 4) {
        this.obstacles.push({ x: i, y: 0, z: -size / 2, radius: thickness * 1.2 });
      }
    }
  }

  // Muralla de Blender (Gemini): tramos de 8 m instanciados, torretas en las esquinas y dos junto al
  // portón, que cubren el hueco entre los postes (x = ±3.4) y el muro. Mismos colisionadores.
  private buildKitWalls(size: number, thickness: number): void {
    const half = size / 2;
    const pieces: KitPlacement[] = [];
    const segment = (x: number, z: number, rotY: number) => pieces.push({ part: "wall_segment", x, z, scale: 1, rotY });
    const tower = (x: number, z: number) => {
      pieces.push({ part: "wall_tower", x, z, scale: 1, rotY: 0 });
      this.obstacles.push({ x, y: 0, z, radius: 2.2 });
    };
    for (let c = -half + 4; c <= half - 4; c += 8) {
      segment(c, half, 0);             // south
      segment(half, c, Math.PI / 2);   // east
      segment(-half, c, Math.PI / 2);  // west
    }
    for (let c = 10; c <= half - 4; c += 8) {
      segment(c, -half, 0);            // north, leaving the gate gap
      segment(-c, -half, 0);
    }
    for (const [x, z] of [[half, half], [-half, half], [half, -half], [-half, -half], [5.2, -half], [-5.2, -half]]) {
      tower(x, z);
    }
    const wall = buildKitField(wallKit.model(), pieces);
    dress(wall, "stone", { scale: 0.3, world: true, top: "#64722f", topAmount: 0.8 });
    this.group.add(wall);

    for (let i = -half; i <= half; i += 8) {
      this.obstacles.push({ x: i, y: 0, z: half, radius: thickness * 1.2 });
      this.obstacles.push({ x: half, y: 0, z: i, radius: thickness * 1.2 });
      this.obstacles.push({ x: -half, y: 0, z: i, radius: thickness * 1.2 });
      if (Math.abs(i) > 4) this.obstacles.push({ x: i, y: 0, z: -half, radius: thickness * 1.2 });
    }
  }

  private spawnRock(x: number, z: number): void {
    const scale = 0.5 + Math.random() * 1.5;
    const rockGeo = new THREE.DodecahedronGeometry(scale, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x757575, roughness: 0.9 });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.set(x, scale * 0.4, z);
    rock.scale.set(1.4, 0.8, 1.2);
    this.group.add(rock);

    this.obstacles.push({ x, y: 0, z, radius: scale * 1.1 });
  }

  // Ala de mariposa (dos lóbulos) acostada en XZ, con la bisagra sobre el cuerpo (x = 0):
  // así el aleteo en Z la abre y cierra desde el tórax. Una sola geometría por lado.
  private static butterflyWings?: { left: THREE.BufferGeometry; right: THREE.BufferGeometry };
  private static butterflyMats = new Map<number, THREE.MeshStandardMaterial>();

  private static getButterflyWings(): { left: THREE.BufferGeometry; right: THREE.BufferGeometry } {
    if (!LevelEnvironment.butterflyWings) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.02);
      shape.bezierCurveTo(0.12, 0.28, 0.36, 0.26, 0.3, 0.08);   // lóbulo delantero
      shape.bezierCurveTo(0.28, 0.0, 0.3, -0.04, 0.24, -0.1);
      shape.bezierCurveTo(0.22, -0.24, 0.06, -0.22, 0, -0.04);  // lóbulo trasero
      shape.lineTo(0, 0.02);
      const right = new THREE.ShapeGeometry(shape, 8);
      right.rotateX(-Math.PI / 2);
      const left = right.clone();
      left.scale(-1, 1, 1);
      LevelEnvironment.butterflyWings = { left, right };
    }
    return LevelEnvironment.butterflyWings;
  }

  private spawnButterfly(): void {
    const bGroup = new THREE.Group();
    // Colores de la paleta de La Pradera (PLAN-PRADERA-BLENDER.md §2)
    const palette = [0xffd84d, 0xff8fb1, 0xffffff, 0xb28dff, 0x7fc8ff, 0xffa24d];
    const color = palette[Math.floor(Math.random() * palette.length)];
    let wingMat = LevelEnvironment.butterflyMats.get(color);
    if (!wingMat) {
      wingMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.18 });
      LevelEnvironment.butterflyMats.set(color, wingMat);
    }
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0x2a1f24 });

    const wings = LevelEnvironment.getButterflyWings();
    const wingL = new THREE.Mesh(wings.left, wingMat);
    const wingR = new THREE.Mesh(wings.right, wingMat);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.22, 5), bodyMat);
    body.rotation.x = Math.PI / 2;

    bGroup.add(wingL, wingR, body);
    this.group.add(bGroup);

    this.animatedMeshes.push({
      mesh: bGroup,
      type: "butterfly",
      meta: {
        centerX: (Math.random() - 0.5) * (this.arenaSize - 40),
        centerY: 1.5 + Math.random() * 3.0,
        centerZ: (Math.random() - 0.5) * (this.arenaSize - 40),
        angle: Math.random() * Math.PI * 2,
        radius: 3.0 + Math.random() * 6.0,
        speed: 0.5 + Math.random() * 0.8
      }
    });
  }

  private buildCastle(x: number, y: number, z: number, stoneMat: THREE.Material): void {
    const castle = new THREE.Group();
    castle.position.set(x, y, z);

    const castleHalf = 20.0;
    const wh = 6.0;
    const wd = 2.0;
    const towerRadius = 3.0;
    const towerHeight = 10.0;
    const gateWidth = 6.0;
    const gateHeight = 5.0;
    const keepSize = new THREE.Vector3(10, 15, 10);

    // Castillo de Blender (art/blender/castillo/, Astra). Misma planta que el procedural de abajo,
    // así que conserva sus colisionadores (paso 5); el procedural queda de reserva.
    if (isCastleReady()) {
      this.castle = buildBlenderCastle();
      this.castle.root.position.set(x, y, z);
      dress(this.castle.root, (mesh) => mesh.userData.part === "flag" ? ["cloth", { scale: 1.2, sss: 0.5 }] : ["stone", { scale: 0.3, world: true, top: "#64722f", topAmount: 0.5 }]);
      this.group.add(this.castle.root);
      for (const corner of [[castleHalf, castleHalf], [-castleHalf, castleHalf], [castleHalf, -castleHalf], [-castleHalf, -castleHalf]]) {
        this.obstacles.push({ x: x + corner[0], y: 0, z: z + corner[1], radius: towerRadius * 1.1 });
      }
      this.pushCastleWallColliders(x, z, castleHalf, wd, gateWidth, keepSize);
      return;
    }

    const roofMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.85 });

    // 1. Towers at the 4 corners
    const towerGeo = new THREE.CylinderGeometry(towerRadius, towerRadius, towerHeight, 16);
    const roofGeo = new THREE.ConeGeometry(towerRadius + 1.0, 4.0, 16);

    const towerCorners = [
      [castleHalf, castleHalf],
      [-castleHalf, castleHalf],
      [castleHalf, -castleHalf],
      [-castleHalf, -castleHalf]
    ];

    for (const corner of towerCorners) {
      const tower = new THREE.Mesh(towerGeo, stoneMat);
      tower.position.set(corner[0], towerHeight / 2, corner[1]);
      
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(corner[0], towerHeight + 2.0, corner[1]);

      castle.add(tower, roof);
      
      // Colliders for the 4 corner towers (mapped to absolute positions)
      this.obstacles.push({ x: x + corner[0], y: 0, z: z + corner[1], radius: towerRadius * 1.1 });
    }

    // 2. Walls
    // Back wall
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(castleHalf * 2, wh, wd), stoneMat);
    wallBack.position.set(0, wh / 2, -castleHalf);
    castle.add(wallBack);

    // Left wall
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(wd, wh, castleHalf * 2), stoneMat);
    wallLeft.position.set(-castleHalf, wh / 2, 0);
    castle.add(wallLeft);

    // Right wall
    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(wd, wh, castleHalf * 2), stoneMat);
    wallRight.position.set(castleHalf, wh / 2, 0);
    castle.add(wallRight);

    // Front wall (two segments leaving a gateWidth gap)
    const frontSegW = (castleHalf * 2 - gateWidth) / 2;
    const frontSegL = new THREE.Mesh(new THREE.BoxGeometry(frontSegW, wh, wd), stoneMat);
    frontSegL.position.set(-(frontSegW / 2 + gateWidth / 2), wh / 2, castleHalf);
    const frontSegR = new THREE.Mesh(new THREE.BoxGeometry(frontSegW, wh, wd), stoneMat);
    frontSegR.position.set(frontSegW / 2 + gateWidth / 2, wh / 2, castleHalf);
    castle.add(frontSegL, frontSegR);

    // Lintel over the front gate
    const lintelH = wh - gateHeight;
    if (lintelH > 0) {
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(gateWidth + 0.5, lintelH, wd + 0.1), stoneMat);
      lintel.position.set(0, gateHeight + lintelH / 2, castleHalf);
      castle.add(lintel);
    }

    // 3. Battlements (Almenas) on all walls
    const spacing = 2.2;
    const battCount = Math.floor(castleHalf * 2.0 / spacing);

    // Back & Front Battlements
    for (let i = 0; i < battCount; i++) {
      const bx = -castleHalf + spacing * 0.5 + i * spacing;
      
      // Back wall battlement
      const bMeshBack = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, wd + 0.3), stoneMat);
      bMeshBack.position.set(bx, wh + 0.5, -castleHalf);
      castle.add(bMeshBack);

      // Front wall battlement (skip gate width gap)
      if (Math.abs(bx) >= gateWidth / 2 + 1.0) {
        const bMeshFront = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, wd + 0.3), stoneMat);
        bMeshFront.position.set(bx, wh + 0.5, castleHalf);
        castle.add(bMeshFront);
      }
    }

    // Left & Right Battlements
    for (let i = 0; i < battCount; i++) {
      const bz = -castleHalf + spacing * 0.5 + i * spacing;
      
      const bMeshL = new THREE.Mesh(new THREE.BoxGeometry(wd + 0.3, 1.0, 1.0), stoneMat);
      bMeshL.position.set(-castleHalf, wh + 0.5, bz);
      
      const bMeshR = new THREE.Mesh(new THREE.BoxGeometry(wd + 0.3, 1.0, 1.0), stoneMat);
      bMeshR.position.set(castleHalf, wh + 0.5, bz);
      
      castle.add(bMeshL, bMeshR);
    }

    // 4. Central Keep (Torreón central)
    const keep = new THREE.Mesh(new THREE.BoxGeometry(keepSize.x, keepSize.y, keepSize.z), stoneMat);
    keep.position.set(0, keepSize.y / 2, 0);
    castle.add(keep);

    // Keep Battlements
    const kSpacing = 2.0;
    const kw = keepSize.x / 2;
    const kd = keepSize.z / 2;
    const ky = keepSize.y + 0.5;

    for (let i = 0; i < Math.floor(keepSize.x / kSpacing); i++) {
      const kx = -kw + kSpacing * 0.5 + i * kSpacing;
      
      const bKeepFront = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.6), stoneMat);
      bKeepFront.position.set(kx, ky, kd);
      const bKeepBack = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.6), stoneMat);
      bKeepBack.position.set(kx, ky, -kd);
      
      castle.add(bKeepFront, bKeepBack);
    }

    for (let i = 0; i < Math.floor(keepSize.z / kSpacing); i++) {
      const kz = -kd + kSpacing * 0.5 + i * kSpacing;
      
      const bKeepLeft = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.8), stoneMat);
      bKeepLeft.position.set(-kw, ky, kz);
      const bKeepRight = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.8), stoneMat);
      bKeepRight.position.set(kw, ky, kz);
      
      castle.add(bKeepLeft, bKeepRight);
    }

    this.group.add(castle);

    // 5. Add wall colliders to push player back (represented as sphere obstacles along walls)
    this.pushCastleWallColliders(x, z, castleHalf, wd, gateWidth, keepSize);
  }

  private pushCastleWallColliders(x: number, z: number, castleHalf: number, wd: number, gateWidth: number, keepSize: THREE.Vector3): void {
    for (let bx = -castleHalf; bx <= castleHalf; bx += 4) {
      this.obstacles.push({ x: x + bx, y: 0, z: z - castleHalf, radius: wd * 1.1 });
      this.obstacles.push({ x: x - castleHalf, y: 0, z: z + bx, radius: wd * 1.1 });
      this.obstacles.push({ x: x + castleHalf, y: 0, z: z + bx, radius: wd * 1.1 });
      if (Math.abs(bx) >= gateWidth / 2) {
        this.obstacles.push({ x: x + bx, y: 0, z: z + castleHalf, radius: wd * 1.1 });
      }
    }

    // Central Keep collider
    this.obstacles.push({ x, y: 0, z, radius: Math.max(keepSize.x, keepSize.z) * 0.85 });
  }

  private buildHedgeMaze(x: number, z: number): void {
    const maze = new THREE.Group();
    maze.position.set(x, 0, z);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1b5e20, roughness: 0.9 });

    // Simple procedural block walls representing hedges
    const wallConfigs = [
      { px: 0, pz: 0, w: 12, h: 2, d: 2 },
      { px: -5, pz: 5, w: 2, h: 2, d: 8 },
      { px: 5, pz: -5, w: 2, h: 2, d: 8 },
      { px: -2, pz: -4, w: 8, h: 2, d: 2 },
      { px: 2, pz: 4, w: 8, h: 2, d: 2 }
    ];

    const useKit = hedgesKit.ready();
    const pieces: KitPlacement[] = [];
    for (const w of wallConfigs) {
      if (useKit) {
        // Blender kit (Gemini): fill the wall with 4 m modules and a 2 m one for the remainder.
        const alongX = w.w >= w.d;
        const length = Math.max(w.w, w.d);
        const rotY = alongX ? 0 : Math.PI / 2;
        let cursor = -length / 2;
        while (length / 2 - cursor > 0.5) {
          const long = length / 2 - cursor >= 4;
          const size = long ? 4 : 2;
          const c = cursor + size / 2;
          pieces.push({ part: long ? "hedge_long" : "hedge_short", x: w.px + (alongX ? c : 0), z: w.pz + (alongX ? 0 : c), scale: 1, rotY });
          cursor += size;
        }
      } else {
        const hedge = new THREE.Mesh(new THREE.BoxGeometry(w.w, w.h, w.d), leafMat);
        hedge.position.set(w.px, w.h / 2, w.pz);
        maze.add(hedge);
      }
      
      // Map wall as round obstacles for simplification
      const rad = Math.max(w.w, w.d) / 2;
      this.obstacles.push({ x: x + w.px, y: 0, z: z + w.pz, radius: rad });
    }

    if (useKit) {
      // Topiaries at the four outer corners of the maze
      for (const [tx, tz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
        pieces.push({ part: "topiary", x: tx, z: tz, scale: 1, rotY: Math.random() * Math.PI * 2 });
        this.obstacles.push({ x: x + tx, y: 0, z: z + tz, radius: 0.6 });
      }
      const hedges = buildKitField(hedgesKit.model(), pieces);
      dress(hedges, "leaf", { scale: 0.8, world: true });
      maze.add(hedges);
    }
    this.group.add(maze);
  }

  // ==================== LEVEL 2: OCEAN ====================
  private buildOcean(): void {
    // Atlántida de Blender, posada en la arena en el centro del mapa
    this.buildAtlantis(0, -50, 0);

    // Arena, superficie, columnas de luz, pastos marinos y cardúmenes (art/reef.ts).
    const reef = buildReef(this.arenaSize, (x, z) => this.getFloorHeight(x, z), this.density);
    this.group.add(reef.group);
    this.schools = reef.schools;

    this.sowReef();

    // Tortugas marinas (sustituyen a los 8 calamares de primitivas)
    for (let i = 0; i < 4; i++) {
      this.spawnTurtle(i);
    }

    // Whale
    this.spawnWhale();

    // Crabs scuttling on the floor
    this.spawnCrabs();

  }

  // Siembra del arrecife: corales y anémonas por el llano, rocas y algas también en la
  // ladera del borde, que hasta ahora estaba pelada. Un InstancedMesh por variante.
  private sowReef(): void {
    const half = this.arenaSize / 2;
    const placements: ReefPlacement[] = [];
    const corals: ReefPart[] = ["coral_branch", "coral_brain", "coral_cup", "coral_table"];
    const rocks: ReefPart[] = ["rock_a", "rock_b", "rock_c"];

    const put = (part: ReefPart, x: number, z: number, scale: number, sink = 0.2) => {
      placements.push({
        part, x, z,
        y: this.getFloorHeight(x, z) - sink,
        scale,
        rotation: Math.random() * Math.PI * 2,
      });
    };

    // Llano: se respeta la huella de Atlántida. La plataforma de Astra mide 47.4 u de radio; se
    // deja un margen para que los corales no nazcan pegados a la escalinata.
    const ATLANTIS_CLEARING = 53;
    const scatter = (count: number, pick: () => ReefPart, minScale: number, maxScale: number) => {
      for (let placed = 0, tries = 0; placed < count && tries < count * 6; tries++) {
        const x = (Math.random() - 0.5) * (this.arenaSize - 40);
        const z = (Math.random() - 0.5) * (this.arenaSize - 40);
        if (Math.hypot(x, z) < ATLANTIS_CLEARING) continue;
        placed++;
        put(pick(), x, z, minScale + Math.random() * (maxScale - minScale));
      }
    };
    scatter(34, () => rocks[Math.floor(Math.random() * rocks.length)], 0.7, 2.0);
    scatter(40, () => "kelp", 1.4, 2.8);
    // Macizos de coral: una roca madre y, alrededor, colonias que se aprietan hacia el centro.
    const heads = Math.round(46 * Math.min(1.2, this.density));
    for (let h = 0; h < heads; h++) {
      const ring = h < heads * 0.45;
      const angle = Math.random() * Math.PI * 2, r = ring ? ATLANTIS_CLEARING + 4 + Math.random() * 16 : 74 + Math.random() * 62;
      const cx = Math.cos(angle) * r, cz = Math.sin(angle) * r, wide = 3.5 + Math.random() * 4;
      put(rocks[h % rocks.length], cx, cz, 1.6 + Math.random() * 1.6, 0.7);
      for (let k = 0; k < 9; k++) {
        const a = Math.random() * Math.PI * 2, d = wide * (0.3 + 0.7 * Math.sqrt(Math.random()));
        const part: ReefPart = k === 0 ? "anemone" : k === 1 ? "kelp" : corals[Math.floor(Math.random() * corals.length)];
        put(part, cx + Math.cos(a) * d, cz + Math.sin(a) * d, (k < 2 ? 1.3 : 1.5) + Math.random() * 2 * (1.2 - d / (wide * 1.2)));
      }
    }

    // Cinturón del borde: la ladera se viste de rocas grandes, algas y algún coral.
    for (let i = 0; i < 150; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = half - 28 + Math.random() * 34;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const roll = Math.random();
      const part: ReefPart = roll < 0.5 ? rocks[Math.floor(Math.random() * rocks.length)]
        : roll < 0.8 ? "kelp"
        : corals[Math.floor(Math.random() * corals.length)];
      put(part, x, z, part.startsWith("rock") ? 1.4 + Math.random() * 2.6 : 1.0 + Math.random() * 1.4, 0.6);
    }

    preloadBlenderReef().then(() => {
      // El nivel pudo descargarse mientras llegaba el JSON.
      if (!this.group.parent) return;
      this.reef = buildReefField(placements);
      dress(this.reef.group, (mesh) => {
        const rock = /rock/.test(mesh.name);
        return [rock ? "rock" : "coral", rock ? { scale: 0.3, top: "#5d7f4a", topAmount: 0.6 } : { scale: 0.7, sss: 0.45, rim: 0.5 }];
      });
      this.reef.group.traverse((o) => { o.castShadow = o.receiveShadow = true; });
      this.group.add(this.reef.group);
    }).catch((error: unknown) => console.error("Arrecife de Blender:", error));
  }

  private spawnCrabs(): void {
    const spots = [[-65, -75], [75, -50], [-80, 55], [45, -90]];
    for (const s of spots) this.spawnCrab(s[0], s[1]);
  }

  // Cangrejo de Blender (art/blender/cangrejo/, Astra): camina de lado alrededor de su rincón.
  private spawnCrab(x: number, z: number): void {
    const root = new THREE.Group();
    root.position.set(x, this.getFloorHeight(x, z), z);
    this.group.add(root);

    const meta: {
      center: THREE.Vector3; angle: number; radius: number; speed: number; crab?: BlenderCrab;
    } = {
      center: root.position.clone(),
      angle: Math.random() * Math.PI * 2,
      radius: 12 + Math.random() * 16,
      speed: 0.12 + Math.random() * 0.14,
    };
    this.animatedMeshes.push({ mesh: root, type: "crab", meta });

    preloadBlenderCrab().then(() => {
      if (!this.group.parent) return; // el nivel pudo descargarse mientras llegaba el JSON
      const crab = buildBlenderCrab();
      dress(crab.root, "scales", { scale: 1.6, rim: 0.5 });
      root.add(crab.root);
      meta.crab = crab;
    }).catch((error: unknown) => console.error("Cangrejo de Blender:", error));
  }

  private updateCrab(mesh: THREE.Object3D, meta: any, delta: number, time: number): void {
    const half = this.arenaSize / 2 - 20;
    meta.angle += meta.speed * delta;
    const tx = Math.max(-half, Math.min(half, meta.center.x + Math.cos(meta.angle) * meta.radius));
    const tz = Math.max(-half, Math.min(half, meta.center.z + Math.sin(meta.angle) * meta.radius));
    const prevX = mesh.position.x, prevZ = mesh.position.z;
    mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, tx, 2.5 * delta);
    mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, tz, 2.5 * delta);
    // Las patas apoyan en y = 0 del modelo: se sigue la arena por donde pisa.
    mesh.position.y = this.getFloorHeight(mesh.position.x, mesh.position.z);

    // Camina de lado: su eje X (el de marcha) se alinea con la dirección de avance.
    const dx = mesh.position.x - prevX, dz = mesh.position.z - prevZ;
    const step = Math.hypot(dx, dz);
    if (step > 0.0005) {
      const target = Math.atan2(-dz, dx);
      // Giro por el camino corto: sin la vuelta completa que daba el lerp de ángulos crudo.
      let turn = target - mesh.rotation.y;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      mesh.rotation.y += turn * Math.min(1, 2.5 * delta);
    }
    // Cuánto camina (0..1) según la velocidad real, para acompasar el paso de las patas.
    const walk = Math.min(1, (step / Math.max(delta, 0.0001)) / 1.5);
    meta.crab?.update(delta, time, walk);
  }

  // Atlántida hundida (art/blender/atlantida/, Astra). Los colisionadores vienen del propio
  // modelo (meta.colliders), así que si Astra cambia la planta no hay que tocar este código.
  private buildAtlantis(x: number, y: number, z: number): void {
    preloadBlenderAtlantis().then(() => {
      if (!this.group.parent) return; // el nivel pudo descargarse mientras llegaba el JSON
      const atlantis = buildBlenderAtlantis();
      atlantis.root.position.set(x, y, z);
      dress(atlantis.root, "stone", { scale: 0.22, top: "#4f8a63", topAmount: 0.55 });
      atlantis.root.traverse((o) => { o.castShadow = o.receiveShadow = true; });
      this.group.add(atlantis.root);
      this.atlantis = atlantis;
      this.altarCrystal = atlantis.crystal; // update() ya lo gira: y = t·0.5, x = sin(t·0.3)·0.2

      for (const c of atlantis.colliders) {
        this.obstacles.push({ x: x + c.x, y: y + c.base, z: z + c.z, radius: c.radius, height: c.height });
      }
    }).catch((error: unknown) => console.error("Atlántida de Blender:", error));
  }

  private spawnTurtle(index: number): void {
    const pivot = new THREE.Group();
    const scale = 0.9 + Math.random() * 0.5;
    pivot.scale.setScalar(scale);
    const radius = 35 + Math.random() * 50;
    const angle = (index / 4) * Math.PI * 2 + Math.random() * 0.6;
    const centerY = -30 + Math.random() * 30;
    pivot.position.set(Math.cos(angle) * radius, centerY, Math.sin(angle) * radius);
    this.group.add(pivot);

    const obsRef = { x: pivot.position.x, y: pivot.position.y, z: pivot.position.z, radius: 2.5 * scale };
    this.obstacles.push(obsRef);

    const meta: {
      angle: number; radius: number; centerY: number; speed: number; offset: number;
      obsRef: typeof obsRef; turtle?: BlenderTurtle;
    } = {
      angle,
      radius,
      centerY,
      speed: 0.05 + Math.random() * 0.06, // vuelta completa en 1.5–2 min
      offset: Math.random() * Math.PI * 2,
      obsRef,
    };
    this.animatedMeshes.push({ mesh: pivot, type: "turtle", meta });

    preloadBlenderTurtle().then(() => {
      if (!this.group.parent) return; // el nivel pudo descargarse mientras llegaba el JSON
      const turtle = buildBlenderTurtle();
      dress(turtle.root, "scales", { scale: 0.9, rim: 0.5, sss: 0.25 });
      turtle.root.traverse((o) => { o.castShadow = true; });
      pivot.add(turtle.root);
      meta.turtle = turtle;
    }).catch((error: unknown) => console.error("Tortuga de Blender:", error));
  }

  private spawnWhale(): void {
    const pivot = new THREE.Group();
    pivot.position.set(60, -10, 60);
    this.group.add(pivot);

    const obsRef = { x: pivot.position.x, y: pivot.position.y, z: pivot.position.z, radius: 12.5 };
    this.obstacles.push(obsRef);

    const meta: { swimAngle: number; obsRef: typeof obsRef; lastBubbleTime: number; whale?: BlenderWhale } = {
      swimAngle: Math.random() * Math.PI * 2,
      obsRef,
      lastBubbleTime: 0,
    };
    this.animatedMeshes.push({ mesh: pivot, type: "whale", meta });

    preloadBlenderWhale().then(() => {
      if (!this.group.parent) return; // el nivel pudo descargarse mientras llegaba el JSON
      const whale = buildBlenderWhale();
      dress(whale.root, "skin", { scale: 0.16, rim: 0.45 });
      whale.root.traverse((o) => { o.castShadow = true; });
      pivot.add(whale.root);
      meta.whale = whale;
    }).catch((error: unknown) => console.error("Ballena de Blender:", error));
  }

  private spawnBlowholeBubble(worldPos: THREE.Vector3): void {
    const scaleVal = 0.4 + Math.random() * 0.8;
    const r = 0.4 * scaleVal;
    
    // Bubble mesh
    const bubbleGeo = new THREE.SphereGeometry(r, 6, 6);
    const bubbleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f7fa,
      opacity: 0.5,
      transparent: true
    });
    const bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
    
    // Position with slight dispersion
    bubble.position.set(
      worldPos.x + (Math.random() - 0.5) * 2.0,
      worldPos.y,
      worldPos.z + (Math.random() - 0.5) * 2.0
    );
    
    this.group.add(bubble);

    this.animatedMeshes.push({
      mesh: bubble,
      type: "blowhole_bubble",
      meta: {
        spawnY: worldPos.y,
        speed: 3.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2
      }
    });
  }

  // ==================== LEVEL 3: COSMOS ====================
  // ==================== LEVEL 3: COSMOS (El Cosmos) ====================
  // Faithful port of Godot Level03_Cosmos.gd — starfield, nebula clusters,
  // ringed planets, tumbling asteroids and periodic shooting stars.
  private buildCosmos(): void {
    const half = this.arenaSize / 2;

    // Cielo, estrellas y nebulosa: art/stage.ts. Planetas en su sitio de siempre y, al fondo,
    // un gigante gaseoso inalcanzable que le da escala a todo.
    const planets = buildPlanets([
      { kind: "gas", position: new THREE.Vector3(-820, 60, 1500), radius: 470, ring: "#ffd9b0", tilt: 0.42 },
      { kind: "ocean", position: new THREE.Vector3(250, -40, 180), radius: 20, tilt: 0.3 },
      { kind: "lava", position: new THREE.Vector3(-260, 60, -200), radius: 14, tilt: 0.2 },
      { kind: "ice", position: new THREE.Vector3(180, 90, -270), radius: 18, ring: "#bfeaff", tilt: 0.5 },
    ]);
    this.group.add(planets.group, buildSpaceDressing(this.density));
    this.cosmosAnims.push({ update: (_delta, time) => planets.update(time) });

    // Asteroides que dan tumbos; son obstáculos (radio 2–8.5 m)
    const rocks: Tumbler[] = [];
    for (let i = 0; i < 40; i++) {
      const ax = (Math.random() - 0.5) * (this.arenaSize - 60);
      const ay = (Math.random() - 0.5) * 350;
      const az = (Math.random() - 0.5) * (this.arenaSize - 60);
      if (Math.hypot(ax, ay, az) < 35) continue; // keep spawn clear
      const radius = 2.0 + Math.random() * 6.5;
      rocks.push({ position: new THREE.Vector3(ax, ay, az), radius });
      this.obstacles.push({ x: ax, y: ay, z: az, radius });
    }
    const field = buildAsteroids(rocks);
    this.group.add(field.group);
    this.cosmosAnims.push({ update: (_delta, time) => field.update(time) });
  }

  private spawnShootingStar(half: number): void {
    const dir = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 0.5 - 0.4, Math.random() * 2 - 1).normalize();
    const speed = 120 + Math.random() * 80;
    // Nace a 70–150 m del jugador, arriba de él, y cruza su cielo.
    const origin = new THREE.Vector3(Math.random() * 2 - 1, 0.3 + Math.random() * 0.7, Math.random() * 2 - 1)
      .normalize().multiplyScalar(70 + Math.random() * 80).add(this.focus);
    origin.clampScalar(-half, half);
    const trailLen = 25 + Math.random() * 20;
    const colors = [0xffffff, 0xffe66d, 0x7ff0e4, 0xff8fd8];
    const color = colors[(Math.random() * colors.length) | 0];
    // Estela que se afila hacia atrás, aditiva; +Y es el frente (la cabeza).
    const star = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.0, trailLen, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
    const head = new THREE.Sprite(new THREE.SpriteMaterial({
      map: radialTexture(), color, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    head.scale.setScalar(5);
    head.position.y = trailLen / 2;
    star.add(head);
    star.position.copy(origin);
    star.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); // align trail with travel
    this.group.add(star);
    this.animatedMeshes.push({
      mesh: star, type: "shooting_star",
      meta: { dir, speed, age: 0, lifetime: 1.5 + Math.random() * 1.3, dead: false, head }
    });
  }

  // ==================== LEVEL 4: SWAMP ====================
  // ==================== LEVEL 4: SWAMP (El Pantano) ====================
  // Faithful port of Godot Level04_Swamp.gd — moody mangrove swamp with water
  // patches, lily pads, reeds, fireflies, bushes, ripples and wandering spiders.
  private buildSwamp(): void {
    const HALF = this.arenaSize / 2; // 140 when arenaSize = 280

    // Oscuro y húmedo, como lo pidió Luis: luna baja entre la bruma y luces propias (art/bog.ts).
    this.spawnSwampKits(HALF, this.placePools(HALF));
    this.spawnSpiders(HALF);
  }

  /** Pantano con los kits de Blender (PLAN-PANTANO-BLENDER.md): todo instanciado, una malla por pieza. */
  private spawnSwampKits(half: number, pools: { x: number; z: number; r: number }[]): void {
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const turn = () => Math.random() * Math.PI * 2;
    const inPool = (x: number, z: number, pad = 0) => pools.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + pad);
    const MUSH = ["mush_tall", "mush_cluster", "mush_flat"];
    const trees: Spot[] = [], border: Spot[] = [], bushes: Spot[] = [], rocks: Placement[] = [], plants: Placement[] = [], shrooms: Placement[] = [];

    // Manglares del interior, con hongos al pie de algunos
    for (let i = 0; i < 120; i++) {
      const x = rnd(-1, 1) * (half - 6), z = rnd(-1, 1) * (half - 6);
      if (Math.hypot(x, z) < 12) continue;
      const scale = rnd(0.75, 1.25);
      trees.push({ kind: i % 3, x, z, scale, rotY: turn() });
      this.obstacles.push({ x, y: 0, z, radius: 0.6 * scale });
      if (Math.random() < 0.4) shrooms.push({ part: MUSH[i % 3], x: x + rnd(-1.8, 1.8), z: z + rnd(-1.8, 1.8), scale: rnd(0.8, 1.5), rotY: turn() });
    }

    // Borde de selva cerrada: dos filas escalonadas de árboles grandes con arbustos entre ellos (pedido de Luis)
    for (let side = 0; side < 4; side++) {
      for (let row = 0; row < 2; row++) {
        const d = half + 2 + row * 9;
        const step = 17;
        for (let s = -half - 20 + (row * step) / 2; s <= half + 20; s += step) {
          const along = s + rnd(-3, 3), off = d + rnd(-2.5, 2.5);
          const [x, z] = side === 0 ? [along, -off] : side === 1 ? [along, off] : side === 2 ? [-off, along] : [off, along];
          border.push({ kind: row, x, z, scale: rnd(1.1, 1.5) * (row === 0 ? 1 : 1.35), rotY: turn() });
          if (row === 0) this.obstacles.push({ x, y: 0, z, radius: 1.2 });
          const [bx, bz] = side < 2 ? [along + step / 2, z * (half - 4) / Math.abs(z)] : [x * (half - 4) / Math.abs(x), along + step / 2];
          if (row === 0) bushes.push({ kind: 0, x: bx + rnd(-1, 1), z: bz + rnd(-1, 1), scale: rnd(3.4, 5.2), rotY: turn() });
        }
      }
    }

    // Arbustos húmedos del interior (colisión como antes)
    for (let i = 0; i < 70; i++) {
      const x = rnd(-1, 1) * (half - 10), z = rnd(-1, 1) * (half - 10);
      if (Math.hypot(x, z) < 18 || inPool(x, z)) continue;
      bushes.push({ kind: 0, x, z, scale: rnd(2.9, 3.6), rotY: turn() });
      this.obstacles.push({ x, y: 0, z, radius: 3.0 });
    }

    // Helechos sueltos y juncos, más densos en la orilla de las charcas
    for (let i = 0; i < 60; i++) {
      const x = rnd(-1, 1) * (half - 3), z = rnd(-1, 1) * (half - 3);
      if (inPool(x, z) || Math.hypot(x, z) < 8) continue;
      plants.push({ part: "fern", x, z, scale: rnd(0.8, 1.6), rotY: turn() });
    }
    for (const p of pools) {
      const n = Math.round(p.r * 1.2);
      for (let k = 0; k < n; k++) {
        const a = turn(), r = p.r + rnd(-0.5, 1.5);
        plants.push({ part: "reeds", x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, scale: rnd(0.8, 1.3), rotY: turn() });
      }
      // Nenúfares sobre el agua, algunos con flor
      const pads = Math.round(p.r * 0.9);
      for (let k = 0; k < pads; k++) {
        const a = turn(), r = Math.sqrt(Math.random()) * (p.r - 1);
        plants.push({ part: Math.random() < 0.3 ? "lily_flower" : "lily_pad", x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, y: 0.06, scale: rnd(0.7, 1.4), rotY: turn() });
      }
    }

    // Rocas con musgo, troncos caídos y tocones
    for (let i = 0; i < 24; i++) {
      const x = rnd(-1, 1) * (half - 4), z = rnd(-1, 1) * (half - 4);
      if (Math.hypot(x, z) < 14 || inPool(x, z)) continue;
      const scale = rnd(0.7, 1.5);
      rocks.push({ part: i % 2 ? "rock_moss_a" : "rock_moss_b", x, z, scale, rotY: turn() });
      this.obstacles.push({ x, y: 0, z, radius: 0.9 * scale });
      if (Math.random() < 0.5) shrooms.push({ part: MUSH[i % 3], x: x + rnd(-1.4, 1.4), z: z + rnd(-1.4, 1.4), scale: rnd(0.7, 1.2), rotY: turn() });
    }
    for (let i = 0; i < 12; i++) {
      const x = rnd(-1, 1) * (half - 8), z = rnd(-1, 1) * (half - 8);
      if (Math.hypot(x, z) < 16 || inPool(x, z, 2)) continue;
      const rotY = turn(), scale = rnd(0.9, 1.2);
      rocks.push({ part: "log", x, z, scale, rotY });
      // El tronco mira a lo largo de su X local: dos colisiones a lo largo del tronco
      for (const t of [-1.6, 0, 1.6]) this.obstacles.push({ x: x + Math.cos(rotY) * t * scale, y: 0, z: z - Math.sin(rotY) * t * scale, radius: 0.6 * scale });
    }
    for (let i = 0; i < 10; i++) {
      const x = rnd(-1, 1) * (half - 6), z = rnd(-1, 1) * (half - 6);
      if (Math.hypot(x, z) < 14 || inPool(x, z)) continue;
      const scale = rnd(0.8, 1.3);
      rocks.push({ part: "stump", x, z, scale, rotY: turn() });
      this.obstacles.push({ x, y: 0, z, radius: 0.75 * scale });
      shrooms.push({ part: "mush_flat", x: x + 0.6, z, scale: rnd(0.8, 1.2), rotY: turn() });
    }

    // Más hongos sueltos: los puntos de luz dentro de la niebla
    for (let i = 0; i < 40; i++) {
      const x = rnd(-1, 1) * (half - 4), z = rnd(-1, 1) * (half - 4);
      if (inPool(x, z)) continue;
      shrooms.push({ part: MUSH[i % 3], x, z, scale: rnd(0.8, 1.6), rotY: turn() });
    }

    this.group.add(buildBog(this.arenaSize, pools, trees, border, bushes, bushModel(6), this.density));
    this.group.add(glowPools(shrooms, "#14573d"));
    if (swampRocksKit.ready()) {
      const field = buildSwampField(swampRocksKit.model(), rocks);
      dress(field, (mesh) => /log|stump/.test(mesh.name) ? ["wood", { scale: 0.7, world: true, top: "#4a6a26", topAmount: 0.8 }] : ["rock", { scale: 0.4, world: true, top: "#48682a", topAmount: 0.95 }]);
      this.group.add(field);
    }
    if (swampPlantsKit.ready()) {
      const field = buildSwampField(swampPlantsKit.model(), plants, false);
      dress(field, "leaf", { scale: 0.9, world: true, sss: 0.4 });
      this.group.add(field);
    }
    if (mushroomsKit.ready()) {
      const field = buildSwampField(mushroomsKit.model(), shrooms, false);
      field.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.isMeshStandardMaterial) m.emissiveIntensity *= 0.9; });
      this.group.add(field);
    }
  }

  private placePools(half: number): Pool[] {
    const pools: Pool[] = [];
    for (let i = 0; i < 15; i++) {
      const r = 5 + Math.random() * 17;
      const x = (Math.random() * 2 - 1) * (half - 8), z = (Math.random() * 2 - 1) * (half - 8);
      if (Math.hypot(x, z) < r + 6) continue; // el cocodrilo no nace en el agua
      pools.push({ x, z, r });
    }
    return pools;
  }

  private spawnSpiders(half: number): void {
    const spots = [
      [15, 20, 1.10], [-20, -14, 0.90], [-100, -88, 1.0], [-42, -82, 1.20], [32, -98, 0.85], [92, -72, 1.15],
      [-72, -125, 0.95], [58, -118, 1.05], [-112, -28, 1.10], [-88, 22, 0.80], [88, -18, 1.0], [102, 32, 1.20],
      [-58, 82, 1.15], [32, 72, 0.85]
    ];
    const scale = half / 140; // keep proportions if arena differs
    for (const s of spots) {
      this.spawnSpider(s[0] * scale, s[2], s[1] * scale);
    }
    // Luis veía muy pocas: 16 más repartidas por el pantano (30 en total)
    for (let added = 0, tries = 0; added < 16 && tries < 200; tries++) {
      const x = (Math.random() * 2 - 1) * (half - 12), z = (Math.random() * 2 - 1) * (half - 12);
      if (Math.hypot(x, z) < 14) continue;
      this.spawnSpider(x, 0.8 + Math.random() * 0.4, z);
      added++;
    }
  }

  private spawnSpider(x: number, sc: number, z: number): void {
    const root = new THREE.Group();
    root.position.set(x, 0, z); root.scale.setScalar(sc * 0.7); // un poco más chicas (pedido de Luis)
    const chitin = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.052, 0.038, 0.036), roughness: 0.84, metalness: 0.08 });
    const legMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.072, 0.052, 0.048), roughness: 0.9 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.7, 0.0) });

    let ab: THREE.Object3D;
    let blenderLegs: THREE.Mesh[] | undefined;
    if (spiderKit.ready()) {
      // Arañita de Blender (art/blender/arana-pantano/, Astra): tierna, jade, ojos grandes.
      const spider = buildSpider();
      ab = spider.body;
      root.add(ab);
      blenderLegs = spider.legs;
    } else {
      ab = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), chitin);
      ab.scale.set(1.0, 0.6, 1.52); ab.position.set(0, 0.38, 0.17); root.add(ab);
      const ceph = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 8), chitin);
      ceph.scale.set(0.94, 0.74, 0.96); ceph.position.set(0, 0.39, -0.33); root.add(ceph);
      const waist = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), chitin);
      waist.position.set(0, 0.38, -0.05); root.add(waist);

      const eyeCfg = [[0.098, 0.51, -0.50, 0.046], [-0.098, 0.51, -0.50, 0.046], [0.052, 0.525, -0.535, 0.030], [-0.052, 0.525, -0.535, 0.030]];
      for (const e of eyeCfg) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(e[3], 8, 6), eyeMat);
        eye.position.set(e[0], e[1], e[2]); root.add(eye);
      }
    }

    // 8 legs (femur + tibia), pivots stored for the gait
    const legs: any[] = [];
    if (blenderLegs) {
      // segment = 2·i + (derecha ? 1 : 0): mismo orden y pivotes que las patas de código
      blenderLegs.forEach((leg, seg) => {
        root.add(leg);
        legs.push({ fp: leg, baseRx: 0, baseRz: 0, side: seg % 2 ? 1 : -1, idx: Math.floor(seg / 2) });
      });
    } else {
      const zOff = [-0.22, -0.07, 0.07, 0.20];
      for (let i = 0; i < 4; i++) {
        for (const side of [-1, 1]) {
          const socket = new THREE.Group();
          socket.position.set(side * 0.27, 0.34, zOff[i]); root.add(socket);
          const fp = new THREE.Group();
          fp.rotation.z = side * THREE.MathUtils.degToRad(52); fp.rotation.x = (i - 1.5) * 0.28 * side;
          socket.add(fp);
          const femurLen = 0.46;
          const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.038, femurLen, 6), legMat);
          femur.position.y = -femurLen * 0.5; fp.add(femur);
          const tp = new THREE.Group();
          tp.position.y = -femurLen; tp.rotation.z = side * THREE.MathUtils.degToRad(-80); fp.add(tp);
          const tibiaLen = 0.60;
          const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.007, tibiaLen, 5), legMat);
          tibia.position.y = -tibiaLen * 0.5; tp.add(tibia);
          legs.push({ fp, baseRx: fp.rotation.x, baseRz: fp.rotation.z, side, idx: i });
        }
      }

    }

    this.group.add(root);
    this.animatedMeshes.push({
      mesh: root, type: "spider",
      meta: {
        home: root.position.clone(), target: root.position.clone(), moving: false,
        wanderT: 0.3 + Math.random() * 4.7, animT: Math.random() * Math.PI * 2, body: ab, legs
      }
    });
  }

  private updateSpider(mesh: THREE.Object3D, meta: any, delta: number): void {
    const SPEED = 1.8, WANDER = 32;
    // Wander
    meta.wanderT -= delta;
    if (meta.wanderT <= 0) {
      meta.moving = !meta.moving;
      if (meta.moving) {
        meta.wanderT = 4 + Math.random() * 5;
        const ang = Math.random() * Math.PI * 2;
        const dist = 8 + Math.random() * (WANDER - 8);
        meta.target = meta.home.clone().add(new THREE.Vector3(Math.cos(ang) * dist, 0, Math.sin(ang) * dist));
      } else {
        meta.wanderT = 1.5 + Math.random() * 4;
      }
    }
    if (meta.moving) {
      const to = meta.target.clone().sub(mesh.position); to.y = 0;
      if (to.length() < 0.7) meta.moving = false;
      else {
        mesh.position.addScaledVector(to.normalize(), SPEED * delta);
        const want = Math.atan2(to.x, to.z) + Math.PI;
        mesh.rotation.y = want; // snap-ish; spiders turn quickly
      }
    }
    // Gait
    meta.animT += delta * (meta.moving ? 9.5 : 1.3);
    for (const leg of meta.legs) {
      const phase = (leg.idx % 2) * Math.PI + (leg.side < 0 ? 0 : Math.PI * 0.5);
      const wave = Math.sin(meta.animT + phase);
      const lift = Math.max(0, Math.cos(meta.animT + phase));
      if (meta.moving) {
        leg.fp.rotation.x = leg.baseRx + wave * 0.42;
        leg.fp.rotation.z = leg.baseRz - lift * 0.08 * Math.sign(leg.side);
      } else {
        leg.fp.rotation.x = THREE.MathUtils.lerp(leg.fp.rotation.x, leg.baseRx, 2.5 * delta);
        leg.fp.rotation.z = THREE.MathUtils.lerp(leg.fp.rotation.z, leg.baseRz, 3.0 * delta);
      }
    }
    if (meta.body) meta.body.position.y = 0.38 + (meta.moving ? Math.abs(Math.sin(meta.animT)) * 0.024 : Math.sin(meta.animT * 0.7) * 0.006);
  }

  // ==================== LEVEL 5: CLOUDS (Las Nubes) ====================
  // Faithful port of Godot Level05_Clouds.gd — pastel sky, volumetric clouds,
  // distant rainbows, floating islands with glowing flowers, sparkles, kites & birds.
  private buildClouds(): void {
    const HALF = this.arenaSize / 2; // 200 when arenaSize = 400

    const clouds: CloudSpot[] = [];
    this.spawnSkyClouds(HALF, clouds);
    this.spawnBigFeatureClouds(HALF, clouds);
    this.clouds = cloudBank(clouds);
    this.group.add(this.clouds.mesh);
    for (const [x, y, z, r] of [[-120, 0, -140, 46], [130, -6, -110, 38], [-90, 4, 120, 42]]) {
      this.group.add(rainbow(new THREE.Vector3(x, y, z), r, Math.atan2(-x, -z)));
    }
    this.group.add(motes({ count: Math.round(900 * this.density), size: 90, colors: ["#ffc4e4", "#c4d8ff", "#fff3b0", "#e0c4ff"], gain: 2.2, scale: 0.2, opacity: 0.95, wander: 1.6, blink: 0.7 }));
    // Islas, cometas y pájaros vienen del kit de Blender (art/blender/cielo/).
    preloadBlenderSkyKit().then(() => {
      if (!this.group.parent) return; // el nivel pudo descargarse mientras llegaba el JSON
      this.spawnSkyIslands();
      this.spawnKites();
      this.spawnSkyBirds();
    }).catch((error: unknown) => console.error("Kit del cielo de Blender:", error));
  }

  // Cúmulos pastel del kit de Blender (art/blender/nubes/), instanciados: ver blender-clouds.ts.
  private spawnSkyClouds(half: number, out: CloudSpot[]): void {
    const palette = [
      new THREE.Color(1.0, 0.97, 0.99), new THREE.Color(0.96, 0.93, 1.0),
      new THREE.Color(1.0, 0.93, 0.95), new THREE.Color(0.90, 0.96, 1.0),
      new THREE.Color(0.96, 1.0, 0.96)
    ];
    const kinds = ["puff_small", "puff_small", "puff_medium", "puff_medium", "flat_long"];
    for (let i = 0; i < 90; i++) {
      const cx = (Math.random() * 2 - 1) * (half - 20);
      const cy = -8 + Math.random() * 43; // -8 .. 35
      const cz = (Math.random() * 2 - 1) * (half - 20);
      if (Math.hypot(cx, cz) < 25) continue;
      const part = kinds[(Math.random() * kinds.length) | 0];
      out.push({
        part,
        position: new THREE.Vector3(cx, cy, cz),
        scale: (part === "puff_small" ? 1.3 : 0.9) + Math.random() * 0.7,
        rotation: Math.random() * Math.PI * 2,
        tint: palette[(Math.random() * palette.length) | 0],
        off: Math.random() * Math.PI * 2,
        spd: 0.3 + Math.random() * 0.6,
      });
    }
  }

  // Cúmulos gigantes, altos y lentos: el horizonte del nivel.
  private spawnBigFeatureClouds(half: number, out: CloudSpot[]): void {
    for (let i = 0; i < 20; i++) {
      const cx = (Math.random() * 2 - 1) * (half - 15);
      const cy = 28 + Math.random() * 40;
      const cz = (Math.random() * 2 - 1) * (half - 15);
      out.push({
        part: Math.random() < 0.7 ? "puff_large" : "flat_long",
        position: new THREE.Vector3(cx, cy, cz),
        scale: 1.8 + Math.random() * 1.2,
        rotation: Math.random() * Math.PI * 2,
        tint: new THREE.Color(0.98, 0.96, 1.0),
        off: Math.random() * Math.PI * 2,
        spd: 0.08 + Math.random() * 0.17,
      });
    }
  }

  private spawnSkyIslands(): void {
    const spots = [
      new THREE.Vector3(55, -4, 60), new THREE.Vector3(-70, 2, -55), new THREE.Vector3(80, 5, -75),
      new THREE.Vector3(-50, -3, 80), new THREE.Vector3(30, 8, -40)
    ];
    const flowerColors = [
      new THREE.Color(1.0, 0.55, 0.75), new THREE.Color(0.75, 0.55, 1.0), new THREE.Color(0.55, 0.85, 1.0)
    ];
    for (const p of spots) {
      if (Math.hypot(p.x, p.z) < 30) continue;
      const island = new THREE.Group();
      island.position.copy(p);
      island.rotation.y = Math.random() * Math.PI * 2;
      island.scale.setScalar(0.75);
      const rock = skyMesh("island_rock", { roughness: 0.9 });
      dress(rock, "rock", { scale: 0.22, top: "#7fae4a", topAmount: 0.35, rim: 0.4 });
      island.add(rock);
      island.add(skyMesh("island_cloud", { roughness: 1, emissive: new THREE.Color(0.5, 0.49, 0.56), emissiveIntensity: 1 }));

      // Flor mágica que brilla sobre el césped.
      const fcol = flowerColors[(Math.random() * 3) | 0];
      const stem = skyMesh("flower_stem");
      stem.position.set(1.2, 0.5, -0.8);
      stem.scale.setScalar(1.4);
      island.add(stem);
      const bloom = skyMesh("flower_bloom", { tint: fcol, emissive: fcol, emissiveIntensity: 1.8, roughness: 0.4, doubleSide: true });
      bloom.position.set(1.2, 0.5 + 2.2 * 1.4, -0.8);
      bloom.scale.setScalar(1.4);
      island.add(bloom);

      island.traverse((o) => { o.castShadow = o.receiveShadow = true; });
      this.group.add(island);
      this.animatedMeshes.push({
        mesh: island, type: "sky_island",
        meta: { baseY: p.y, bobOffset: Math.random() * Math.PI * 2 }
      });
    }
  }

  private spawnKites(): void {
    const bowPalette = [
      new THREE.Color(1.0, 0.40, 0.60), new THREE.Color(1.0, 0.80, 0.0), new THREE.Color(0.40, 0.87, 1.0),
      new THREE.Color(1.0, 0.53, 0.20), new THREE.Color(0.80, 0.40, 1.0), new THREE.Color(0.40, 0.90, 0.55)
    ];
    const spots = [
      [-80, 18, -60], [55, 12, -90], [-40, 25, 110], [100, 8, 40], [-120, 20, 20], [30, 30, -140], [-65, 14, -30],
      [90, 22, 80], [-30, 10, 75], [130, 16, -50], [-95, 28, 130], [45, 6, -170], [-150, 18, -80], [70, 32, 150]
    ];
    spots.forEach((s, ki) => {
      const root = new THREE.Group();
      root.position.set(s[0], s[1], s[2]);
      const sc = 0.9 + Math.random() * 0.7;
      root.scale.setScalar(sc);
      root.rotation.y = Math.random() * Math.PI * 2;
      const colorOffset = ki % 4;

      // Tilted body (flies into the wind)
      const body = new THREE.Group();
      body.rotation.x = -Math.PI / 4;
      root.add(body);

      // Vela abombada de Blender (dos combinaciones de paños) + varillas y botón.
      body.add(skyMesh(ki % 2 === 0 ? "kite_sail_a" : "kite_sail_b", { roughness: 0.35, doubleSide: true }));
      body.add(skyMesh("kite_frame", { roughness: 0.4 }));

      // Tail of 6 bows
      const bows: THREE.Object3D[] = [];
      for (let bi = 0; bi < 6; bi++) {
        const col = bowPalette[(bi + colorOffset) % bowPalette.length];
        const bow = skyMesh("kite_bow", { tint: col, emissive: col, emissiveIntensity: 0.15, roughness: 0.4, doubleSide: true });
        bow.scale.setScalar(1.3);
        body.add(bow);
        bows.push(bow);
      }

      // Long trailing string (child of root, not tilted)
      const strLen = 600;
      const stringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.68, 0.65, 0.72), transparent: true, opacity: 0.6 });
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, strLen, 4), stringMat);
      str.position.set(0, -(strLen * 0.5) - 1.0, 0);
      root.add(str);

      this.group.add(root);
      this.animatedMeshes.push({
        mesh: root, type: "kite",
        meta: { base: root.position.clone(), off: Math.random() * Math.PI * 2, bows }
      });
    });
  }

  private spawnSkyBirds(): void {
    const palettes = [
      { body: 0x54aaff, wing: 0x3387ed },
      { body: 0xff87ba, wing: 0xed5499 },
      { body: 0x54cc78, wing: 0x339955 },
      { body: 0xffde45, wing: 0xedaa12 },
      { body: 0xba78ed, wing: 0x9945cc },
      { body: 0xff8833, wing: 0xde5412 }
    ];
    for (let i = 0; i < 7; i++) {
      const pal = palettes[i % palettes.length];
      const bird = new THREE.Group();
      bird.visible = false;

      // Pájaro redondo de Blender: cuerpo teñido, pecho/pico/ojos con su color y alas espejadas.
      const bodyRoot = new THREE.Group();
      bird.add(bodyRoot);
      bodyRoot.add(skyMesh("bird_body", { tint: pal.body, roughness: 0.4 }));
      bodyRoot.add(skyMesh("bird_details", { roughness: 0.35 }));

      let wingL: THREE.Object3D | null = null, wingR: THREE.Object3D | null = null;
      for (const sgn of [-1, 1]) {
        const pivot = new THREE.Group();
        pivot.position.set(sgn * 0.55, 0.1, 0);
        bodyRoot.add(pivot);
        const wing = skyMesh("bird_wing", { tint: pal.wing, roughness: 0.35, doubleSide: true });
        wing.scale.x = sgn; // el ala del kit es la derecha (+X): se espeja para la izquierda
        pivot.add(wing);
        if (sgn === -1) wingL = pivot; else wingR = pivot;
      }

      this.group.add(bird);
      this.animatedMeshes.push({
        mesh: bird, type: "bird",
        meta: {
          state: "waiting", waitTimer: 0,
          waitDuration: 3.0 + i * 8.0 + Math.random() * (7.0 + i * 2.0),
          start: new THREE.Vector3(), end: new THREE.Vector3(),
          flySpeed: 14, flapPhase: 0, wingL, wingR, bodyRoot
        }
      });
    }
  }

  private startBirdCrossing(mesh: THREE.Object3D, meta: any): void {
    const H = 185;
    const y = 5 + Math.random() * 35;
    const dy = (Math.random() - 0.5) * 10;
    const r = () => (Math.random() * 2 - 1) * H;
    switch ((Math.random() * 4) | 0) {
      case 0: meta.start.set(r(), y, -H); meta.end.set(r(), y + dy, H); break;
      case 1: meta.start.set(r(), y, H); meta.end.set(r(), y + dy, -H); break;
      case 2: meta.start.set(H, y, r()); meta.end.set(-H, y + dy, r()); break;
      default: meta.start.set(-H, y, r()); meta.end.set(H, y + dy, r()); break;
    }
    meta.flySpeed = 12 + Math.random() * 8;
    meta.flapPhase = Math.random() * Math.PI * 2;
    mesh.position.copy(meta.start);
    const dir = meta.end.clone().sub(meta.start).normalize();
    mesh.rotation.y = Math.atan2(dir.x, dir.z);
    meta.state = "flying";
    mesh.visible = true;
  }

  private updateBird(mesh: THREE.Object3D, meta: any, delta: number, _time: number): void {
    if (meta.state === "waiting") {
      meta.waitTimer += delta;
      if (meta.waitTimer >= meta.waitDuration) {
        meta.waitTimer = 0;
        this.startBirdCrossing(mesh, meta);
      }
      return;
    }
    // flying
    meta.flapPhase += delta * 8.0;
    const flap = Math.sin(meta.flapPhase) * 0.70;
    if (meta.wingL) { meta.wingL.rotation.z = flap; meta.wingL.rotation.x = Math.sin(meta.flapPhase) * 0.15; }
    if (meta.wingR) { meta.wingR.rotation.z = -flap; meta.wingR.rotation.x = Math.sin(meta.flapPhase) * 0.15; }
    if (meta.bodyRoot) {
      meta.bodyRoot.position.y = Math.abs(Math.sin(meta.flapPhase * 0.5)) * 0.14;
      meta.bodyRoot.rotation.x = -0.12 + Math.sin(meta.flapPhase * 0.5) * 0.05;
    }
    const dir = meta.end.clone().sub(mesh.position).normalize();
    mesh.position.addScaledVector(dir, meta.flySpeed * delta);
    mesh.rotation.y = Math.atan2(dir.x, dir.z);
    mesh.rotation.z = -dir.x * 0.10;
    if (mesh.position.distanceTo(meta.end) < 6.0) {
      mesh.visible = false;
      meta.state = "waiting";
      meta.waitDuration = 12 + Math.random() * 28;
      meta.waitTimer = 0;
    }
  }
}

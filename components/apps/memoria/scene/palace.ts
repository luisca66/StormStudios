import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { DIGIT_COLORS, isCodeRange, rangeDigit } from "../colors";

/**
 * El palacio de la memoria: doce cuartos en corte, un patio y cinco torres.
 *
 * Solo dibuja; toda la interacción vive en el DOM. Se renderiza bajo demanda:
 * cuando nada se mueve, la GPU descansa.
 */

export type PalaceView =
  | { place: "palace" }
  | { place: "room"; index: number }
  | { place: "patio" }
  | { place: "towers" };

/** 0 = mañana, 1 = atardecer; "night" para el rato a ciegas. */
export type PalaceLight = number | "night";

export type RoomRect = { left: number; top: number; width: number; height: number };

export type Palace = {
  setView(view: PalaceView, instant?: boolean): void;
  setLight(light: PalaceLight): void;
  setDone(indices: number[]): void;
  setHover(index: number | null): void;
  setPaused(paused: boolean): void;
  petals(): void;
  resize(width: number, height: number): void;
  dispose(): void;
};

type Options = {
  ranges: string[];
  fontFamily: string;
  reducedMotion: boolean;
  /** Posición de cada cuarto en pantalla, en porcentaje del lienzo. */
  onRooms(rects: RoomRect[]): void;
};

const ROOM = { w: 4.4, h: 3.2, d: 3.2, slab: 0.22 };
const PATIO_X = 90;
const TOWERS_X = -120;
const BONE = "#e9dcd3";

type LightKey = {
  azimuth: number; elevation: number; sun: string; sunI: number;
  sky: string; ground: string; hemiI: number; top: string; horizon: string;
};
const MORNING: LightKey = { azimuth: -40, elevation: 34, sun: "#fff0dc", sunI: 2.05, sky: "#d3dbea", ground: "#e2b8a2", hemiI: 2.5, top: "#5b96c9", horizon: "#e9d3cc" };
const NOON: LightKey = { azimuth: -24, elevation: 23, sun: "#ffe9cc", sunI: 2.05, sky: "#d5d6e6", ground: "#e4b49c", hemiI: 2.45, top: "#5a8cc4", horizon: "#f0cfbd" };
const DUSK: LightKey = { azimuth: 18, elevation: 7, sun: "#ffc08e", sunI: 2.2, sky: "#c4b2d6", ground: "#d8937c", hemiI: 2.0, top: "#4c4c94", horizon: "#ee9a7c" };
const NIGHT: LightKey = { azimuth: 34, elevation: 40, sun: "#8ea4e6", sunI: 0.75, sky: "#4a4f92", ground: "#3a2750", hemiI: 1.3, top: "#14153a", horizon: "#4a3a78" };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mixKeys(a: LightKey, b: LightKey, t: number): LightKey {
  const color = (x: string, y: string) => `#${new THREE.Color(x).lerp(new THREE.Color(y), t).getHexString()}`;
  return {
    azimuth: lerp(a.azimuth, b.azimuth, t), elevation: lerp(a.elevation, b.elevation, t),
    sun: color(a.sun, b.sun), sunI: lerp(a.sunI, b.sunI, t),
    sky: color(a.sky, b.sky), ground: color(a.ground, b.ground), hemiI: lerp(a.hemiI, b.hemiI, t),
    top: color(a.top, b.top), horizon: color(a.horizon, b.horizon),
  };
}

function lightKey(light: PalaceLight): LightKey {
  if (light === "night") return NIGHT;
  const t = THREE.MathUtils.clamp(light, 0, 1);
  return t < 0.5 ? mixKeys(MORNING, NOON, t * 2) : mixKeys(NOON, DUSK, t * 2 - 1);
}

/** Aleatorio con semilla: el palacio es idéntico en cada visita. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D) => void, color = true) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createPalace(canvas: HTMLCanvasElement, options: Options): Palace {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const random = seeded(4099);

  // ── Materiales ────────────────────────────────────────────────────────────
  // Aplanado a mano: ondulación leve en relieve y rincones más oscuros.
  const plasterBump = canvasTexture(512, (g) => {
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const v = random() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${v},${v},${v},${0.012 + random() * 0.03})`;
      g.beginPath();
      g.ellipse(random() * 512, random() * 512, 6 + random() * 46, 3 + random() * 14, random() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }, false);
  plasterBump.wrapS = plasterBump.wrapT = THREE.RepeatWrapping;

  const cornerShade = canvasTexture(256, (g) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 256, 256);
    const side = (x0: number, y0: number, x1: number, y1: number, strength: number) => {
      const gradient = g.createLinearGradient(x0, y0, x1, y1);
      gradient.addColorStop(0, `rgba(52,20,58,${strength})`);
      gradient.addColorStop(0.45, `rgba(52,20,58,${strength * 0.25})`);
      gradient.addColorStop(1, "rgba(52,20,58,0)");
      g.fillStyle = gradient;
      g.fillRect(0, 0, 256, 256);
    };
    side(0, 0, 80, 0, 0.3);
    side(256, 0, 176, 0, 0.3);
    side(0, 0, 0, 96, 0.36);
    side(0, 256, 0, 196, 0.26);
  });

  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const plaster = (color: string, shaded = false) => {
    const key = color + shaded;
    let material = materials.get(key);
    if (!material) {
      material = new THREE.MeshStandardMaterial({
        color, roughness: 0.95, bumpMap: plasterBump, bumpScale: 0.6, map: shaded ? cornerShade : null,
      });
      materials.set(key, material);
    }
    return material;
  };
  const clay = new THREE.MeshStandardMaterial({ color: "#9c4a2e", roughness: 0.85, side: THREE.DoubleSide });
  const wood = new THREE.MeshStandardMaterial({ color: "#5b3524", roughness: 0.8 });
  const agave = new THREE.MeshStandardMaterial({ color: "#5d8468", roughness: 0.75 });
  const bark = new THREE.MeshStandardMaterial({ color: "#4a3540", roughness: 0.95 });

  const box = (
    parent: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number,
    material: THREE.Material,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // ── Cielo y luces ─────────────────────────────────────────────────────────
  const skyUniforms = { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, stars: { value: 0 } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(300, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: skyUniforms,
      vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `
        uniform vec3 top; uniform vec3 horizon; uniform float stars; varying vec3 vDir;
        float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
        void main(){
          vec3 dir = normalize(vDir);
          vec3 color = mix(horizon, top, smoothstep(-0.02, 0.5, dir.y));
          vec3 cell = floor(dir * 130.0);
          vec3 local = fract(dir * 130.0) - 0.5;
          float star = step(0.9965, hash(cell)) * smoothstep(0.32, 0.0, length(local));
          color += star * stars * smoothstep(0.05, 0.3, dir.y);
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(sky);

  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 2.5;
  const lamp = new THREE.PointLight("#ffd9a0", 0, 4.6, 1.4);
  scene.add(hemi, sun, sun.target, lamp);

  // Una esfera dorada premia el cuarto completado.
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), new THREE.MeshBasicMaterial({ color: "#6d5a7c", side: THREE.BackSide })));
  const envPanel = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({ color: "#fff2d8", side: THREE.DoubleSide }));
  envPanel.position.set(-3, 5, 6);
  envPanel.lookAt(0, 0, 0);
  envScene.add(envPanel);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  const gold = new THREE.MeshStandardMaterial({ color: "#e8ac3c", metalness: 1, roughness: 0.24, envMap: env.texture, envMapIntensity: 1.4 });

  // ── Utilería ──────────────────────────────────────────────────────────────
  const potGeometry = new THREE.LatheGeometry(
    [[0, 0], [0.2, 0], [0.34, 0.16], [0.4, 0.36], [0.34, 0.56], [0.2, 0.68], [0.24, 0.76], [0.2, 0.76], [0.16, 0.68]].map(([x, y]) => new THREE.Vector2(x, y)), 36,
  );
  const pot = (parent: THREE.Object3D, x: number, y: number, z: number, scale = 1) => {
    const mesh = new THREE.Mesh(potGeometry, clay);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  };
  const leafGeometry = new THREE.ConeGeometry(0.09, 1, 5);
  leafGeometry.translate(0, 0.5, 0);
  const agavePlant = (parent: THREE.Object3D, x: number, y: number, z: number, scale = 1) => {
    const leaves = new THREE.InstancedMesh(leafGeometry, agave, 34);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 34; i++) {
      const ring = i / 34;
      dummy.rotation.set(0, i * 2.4, 0);
      dummy.rotateX(1.25 - ring * 1.1);
      dummy.scale.set(1, 0.55 + ring * 0.3, 0.5);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }
    leaves.position.set(x, y, z);
    leaves.scale.setScalar(scale);
    leaves.castShadow = leaves.receiveShadow = true;
    parent.add(leaves);
  };
  const stairs = (parent: THREE.Object3D, side: number, y: number, material: THREE.Material) => {
    for (let i = 0; i < 8; i++) box(parent, 0.95, 0.09, 0.27, side * (ROOM.w / 2 - 0.55), y + 0.3 + i * 0.34, 1.1 - i * 0.29, material);
  };

  const petalShape = new THREE.CircleGeometry(0.075, 5);
  const jacaranda = (parent: THREE.Object3D, x: number, z: number, height: number, seed: number, count = 4200) => {
    const rnd = seeded(seed);
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    const tips: THREE.Vector3[] = [];
    const branch = (from: THREE.Vector3, dir: THREE.Vector3, length: number, radius: number, depth: number) => {
      const mid = from.clone().addScaledVector(dir, length * 0.5).add(new THREE.Vector3((rnd() - 0.5) * length * 0.22, 0, (rnd() - 0.5) * length * 0.22));
      const to = from.clone().addScaledVector(dir, length);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, to), 6, radius, 7), bark);
      mesh.castShadow = true;
      tree.add(mesh);
      if (depth === 0) { tips.push(to); return; }
      if (depth < 3) tips.push(to);
      const forks = depth === 3 ? 4 : 3;
      for (let i = 0; i < forks; i++) {
        const angle = (i / forks) * Math.PI * 2 + rnd() * 1.2;
        const spread = 0.65 + rnd() * 0.45;
        const next = dir.clone().multiplyScalar(0.75).add(new THREE.Vector3(Math.cos(angle) * spread, 0.25, Math.sin(angle) * spread)).normalize();
        branch(to, next, length * 0.62, radius * 0.58, depth - 1);
      }
    };
    branch(new THREE.Vector3(), new THREE.Vector3(0.08, 1, 0).normalize(), height * 0.42, height * 0.03, 3);
    const blossom = new THREE.InstancedMesh(petalShape, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.9, side: THREE.DoubleSide }), count);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const tip = tips[Math.floor(rnd() * tips.length)];
      const r = height * 0.13 * Math.cbrt(rnd());
      const a = rnd() * Math.PI * 2;
      const b = Math.acos(2 * rnd() - 1);
      dummy.position.set(tip.x + r * Math.sin(b) * Math.cos(a), tip.y + r * Math.cos(b) * 0.7, tip.z + r * Math.sin(b) * Math.sin(a));
      dummy.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
      dummy.scale.setScalar(0.7 + rnd() * 0.9);
      dummy.updateMatrix();
      blossom.setMatrixAt(i, dummy.matrix);
      blossom.setColorAt(i, tint.set("#8a6cc4").lerp(new THREE.Color("#c3a6e6"), rnd()));
    }
    blossom.castShadow = blossom.receiveShadow = true;
    tree.add(blossom);
    parent.add(tree);
  };

  const water = (parent: THREE.Object3D, w: number, d: number, x: number, y: number, z: number) => {
    const mirror = new Reflector(new THREE.PlaneGeometry(w, d), {
      textureWidth: 1024, textureHeight: 1024, clipBias: 0.002, multisample: 4,
      shader: {
        name: "Pool",
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
        vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vPos; void main(){ vUv = textureMatrix * vec4(position,1.0); vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `
          uniform sampler2D tDiffuse; varying vec4 vUv; varying vec3 vPos;
          void main(){
            vec4 uv = vUv;
            float wave = sin(vPos.y * 9.0 + sin(vPos.x * 1.3) * 1.4) * 0.5 + sin(vPos.y * 23.0 + vPos.x * 2.1) * 0.25;
            uv.x += wave * 0.006 * uv.w;
            uv.y += wave * 0.004 * uv.w;
            vec3 reflected = texture2DProj(tDiffuse, uv).rgb;
            gl_FragColor = vec4(mix(reflected * vec3(0.72,0.82,0.88), vec3(0.03,0.13,0.17), 0.2), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      },
    });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(x, y, z);
    parent.add(mirror);
  };

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 400), plaster("#c99a86"));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ── Palacio ───────────────────────────────────────────────────────────────
  let palace: THREE.Group | null = null;
  let columns = 0;
  let size = { w: 0, h: 0 };
  let done = new Set<number>();
  const centers: THREE.Vector3[] = [];
  const spheres: THREE.Mesh[] = [];
  const paint: THREE.MeshStandardMaterial[] = [];

  const PALETTES: Record<string, [side: string, accent: string]> = {
    "0": ["#cf2a70", "#e2a01c"], "1": ["#e56b2c", "#e8dccb"], "2": ["#e8dccb", "#cf2a70"], "3": ["#a585c8", "#e2a01c"],
    "4": ["#e2a01c", "#692044"], "5": ["#cf2a70", "#2f52a6"], "6": ["#e8dccb", "#e56b2c"], "7": ["#cf2a70", "#2f52a6"],
    "8": ["#2f52a6", "#e2a01c"], "9": ["#a23a26", "#a585c8"],
  };

  const disposeGroup = (group: THREE.Object3D) => {
    group.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (object instanceof Reflector) object.dispose();
      }
    });
    group.removeFromParent();
  };

  const buildPalace = (cols: number) => {
    if (palace) disposeGroup(palace);
    for (const material of paint) { material.map?.dispose(); material.dispose(); }
    centers.length = spheres.length = paint.length = 0;
    columns = cols;
    const rows = Math.ceil(options.ranges.length / cols);
    const pitchX = ROOM.w + ROOM.slab;
    const pitchY = ROOM.h + ROOM.slab;
    const base = 0.35;
    size = { w: cols * pitchX + ROOM.slab, h: rows * pitchY + ROOM.slab + base };
    const group = new THREE.Group();
    const bone = plaster(BONE);

    box(group, size.w + 1.2, base, ROOM.d + 1.2, 0, base / 2, 0.3, plaster("#8d6a68"));
    for (let r = 0; r <= rows; r++) box(group, size.w, ROOM.slab, ROOM.d + 0.2, 0, base + r * pitchY + ROOM.slab / 2, 0, bone);
    for (let c = 0; c <= cols; c++) box(group, ROOM.slab, size.h - base, ROOM.d + 0.2, -size.w / 2 + ROOM.slab / 2 + c * pitchX, base + (size.h - base) / 2, 0, bone);

    options.ranges.forEach((range, index) => {
      const c = index % cols;
      const r = rows - 1 - Math.floor(index / cols);
      const x = -size.w / 2 + ROOM.slab + ROOM.w / 2 + c * pitchX;
      const y = base + r * pitchY + ROOM.slab;
      const room = new THREE.Group();
      room.position.set(x, y, 0);
      group.add(room);
      centers.push(new THREE.Vector3(x, y + ROOM.h / 2, -ROOM.d / 2 + 0.06));

      const digit = rangeDigit(range);
      const code = isCodeRange(range);
      const back = digit ? DIGIT_COLORS[digit].wall : "#e6d5c8";
      const [side, accent] = digit ? PALETTES[digit] : code ? ["#e6d5c8", "#2f52a6"] : ["#2f52a6", "#e2a01c"];
      const backZ = -ROOM.d / 2 + 0.05;

      box(room, ROOM.w, ROOM.h, 0.1, 0, ROOM.h / 2, backZ - 0.05, plaster(back, true));
      if (code) {
        // Los diez dígitos, un muro cada uno.
        for (let i = 0; i < 10; i++) {
          const w = ROOM.w / 10;
          box(room, w, ROOM.h, 0.05 + (i % 3) * 0.05, -ROOM.w / 2 + w * (i + 0.5), ROOM.h / 2, backZ, plaster(DIGIT_COLORS[String(i)].wall));
        }
      }
      box(room, 0.06, ROOM.h, ROOM.d, -ROOM.w / 2 + 0.03, ROOM.h / 2, 0, plaster(side, true));
      box(room, 0.06, ROOM.h, ROOM.d, ROOM.w / 2 - 0.03, ROOM.h / 2, 0, plaster(index % 2 ? side : back, true));
      box(room, ROOM.w, 0.04, ROOM.d, 0, 0.02, 0, plaster(index % 3 === 0 ? "#7d5a5c" : "#b98a78"));

      if (!code) {
        const text = digit ? `${digit}0` : "0";
        const material = new THREE.MeshStandardMaterial({
          transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2,
          color: new THREE.Color(back).lerp(new THREE.Color(digit ? "#fff4ec" : "#2f52a6"), digit ? 0.62 : 0.85),
          map: canvasTexture(512, (g) => {
            g.fillStyle = "#fff";
            g.font = `600 400px ${options.fontFamily}`;
            g.textAlign = "center";
            g.textBaseline = "alphabetic";
            g.fillText(text, 256, 398, 500);
          }),
        });
        paint.push(material);
        const numeral = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7), material);
        numeral.position.set(0, ROOM.h / 2 + 0.12, backZ + 0.012);
        numeral.receiveShadow = true;
        room.add(numeral);
      }

      const kind = index % 6;
      const accentMaterial = plaster(accent);
      if (kind === 0) { box(room, 1.1, 0.42, 0.6, 1.2, 0.21, -0.7, accentMaterial); pot(room, -1.6, 0.04, -0.5, 0.9); }
      if (kind === 1) { stairs(room, 1, 0, accentMaterial); }
      if (kind === 2) { box(room, 0.14, 1.9, 1.5, -1.35, 0.95, -0.7, accentMaterial); pot(room, 1.55, 0.04, -0.6, 1.15); pot(room, 1.05, 0.04, -0.05, 0.62); }
      if (kind === 3) { for (let i = 0; i < 6; i++) box(room, 0.16, 0.2, ROOM.d - 0.1, -1.9 + i * 0.76, ROOM.h - 0.1, 0, wood); agavePlant(room, 1.5, 0.04, -0.3, 0.8); }
      if (kind === 4) { stairs(room, -1, 0, accentMaterial); }
      if (kind === 5) { box(room, 1.5, 1.15, 0.14, 1.35, 0.575, -0.4, accentMaterial); agavePlant(room, -1.5, 0.04, -0.4, 0.75); }

      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 28), gold);
      sphere.position.set(0.3, 0.4, 0.1);
      sphere.castShadow = true;
      sphere.visible = done.has(index);
      spheres.push(sphere);
      room.add(sphere);
    });

    // Azotea y muros sueltos: siluetas contra el cielo.
    const roof = size.h;
    box(group, 2.6, 0.9, 2, size.w / 2 - 1.7, roof + 0.45, -0.4, plaster("#a585c8"));
    box(group, 0.3, 1.35, 2.6, size.w / 2 - 3.4, roof + 0.67, -0.3, plaster("#cf2a70"));
    box(group, 4.2, 0.75, 0.25, -size.w / 2 + 2.6, roof + 0.37, 0.9, plaster("#e56b2c"));
    pot(group, -size.w / 2 + 5.4, roof, 0.6, 1.1);
    box(group, 7, size.h * 0.62, 0.4, -size.w / 2 - 4.4, size.h * 0.31, -1.2, plaster("#cf2a70"));
    box(group, 0.4, size.h * 0.42, 7, -size.w / 2 - 7.6, size.h * 0.21, 2, plaster("#2f52a6"));
    box(group, 8, size.h * 0.46, 0.4, size.w / 2 + 4.8, size.h * 0.23, -1.6, plaster("#e2a01c"));
    box(group, 0.4, size.h * 0.72, 5, size.w / 2 + 6.4, size.h * 0.36, -4, plaster("#a23a26"));
    jacaranda(group, -size.w / 2 - 3.6, 1.2, size.h * 0.62, 77);
    jacaranda(group, size.w / 2 + 3.4, -4.4, size.h * 0.8, 1234, 3200);
    agavePlant(group, size.w / 2 + 2.2, 0, 1.2, 1.5);
    agavePlant(group, size.w / 2 + 3.6, 0, 2, 1.1);

    const poolZ = 5.2;
    water(group, size.w * 0.86, 5, 0, 0.03, poolZ);
    const rim = plaster("#a8786c");
    box(group, size.w * 0.86 + 0.6, 0.16, 0.3, 0, 0.08, poolZ + 2.65, rim);
    box(group, size.w * 0.86 + 0.6, 0.16, 0.3, 0, 0.08, poolZ - 2.65, rim);
    box(group, 0.3, 0.16, 5.6, -size.w * 0.43 - 0.15, 0.08, poolZ, rim);
    box(group, 0.3, 0.16, 5.6, size.w * 0.43 + 0.15, 0.08, poolZ, rim);

    palace = group;
    scene.add(group);
  };

  // ── Patio de práctica ─────────────────────────────────────────────────────
  const patio = new THREE.Group();
  patio.position.x = PATIO_X;
  scene.add(patio);
  box(patio, 30, 9, 0.5, 0, 4.5, -3, plaster("#c42a6b"));
  box(patio, 0.5, 6.4, 14, -9.6, 3.2, 3.6, plaster("#2f52a6"));
  box(patio, 6, 3.4, 0.4, 10, 1.7, -0.8, plaster("#e2a01c"));
  box(patio, 8, 0.5, 0.5, -5.6, 4.7, -0.6, plaster("#a23a26"));
  box(patio, 30, 0.2, 3, 0, 0.1, -1.5, plaster("#9b6a66"));
  water(patio, 17, 4.6, -1, 0.05, 2.6);
  box(patio, 17.6, 0.18, 0.3, -1, 0.09, 5.05, plaster("#a8786c"));
  pot(patio, 7.2, 0.2, -1.1, 2);
  pot(patio, 6, 0.2, -0.6, 1.2);
  jacaranda(patio, -11, 9, 11, 505, 5200);
  agavePlant(patio, 10.4, 0, 1.6, 2);

  // ── Torres del reto ───────────────────────────────────────────────────────
  const towers = new THREE.Group();
  towers.position.x = TOWERS_X;
  scene.add(towers);
  ([
    ["#efe4dc", 15, -7.4, -3, 2.1], ["#e2a01c", 19, -3.2, -7, 2.3], ["#a23a26", 12.5, 0.6, -2.5, 1.9],
    ["#2f52a6", 23, 4.6, -8, 2.5], ["#efe4dc", 17, 8.6, -4, 2.1],
  ] as const).forEach(([color, height, x, z, width], index) => {
    const shape = new THREE.Shape([new THREE.Vector2(-width / 2, -width * 0.8), new THREE.Vector2(width / 2, -width * 0.8), new THREE.Vector2(index % 2 ? width * 0.2 : -width * 0.2, width * 1.1)]);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, plaster(color));
    // El filo del prisma mira al frente: una cara al sol y otra en sombra.
    mesh.rotation.y = Math.PI + (index - 2) * 0.09;
    mesh.position.set(x, 0, z);
    mesh.castShadow = mesh.receiveShadow = true;
    towers.add(mesh);
  });

  // ── Pétalos de los aciertos ───────────────────────────────────────────────
  const PETALS = 90;
  const petalMesh = new THREE.InstancedMesh(petalShape, new THREE.MeshStandardMaterial({ color: "#b494e0", side: THREE.DoubleSide, roughness: 0.9 }), PETALS);
  petalMesh.frustumCulled = false;
  petalMesh.visible = false;
  scene.add(petalMesh);
  const petalSeeds = Array.from({ length: PETALS }, () => [random(), random(), random(), random()]);
  let petalStart = 0;

  // ── Estado y animación ────────────────────────────────────────────────────
  let width = 1;
  let height = 1;
  let view: PalaceView = { place: "palace" };
  let paused = false;
  let disposed = false;
  let frame = 0;
  let lastTick = 0;
  let key = lightKey(0.4);
  let lightTween: { from: LightKey; to: LightKey; start: number; duration: number } | null = null;
  let stars = 0;
  let starsTo = 0;
  const pose = { position: new THREE.Vector3(), target: new THREE.Vector3() };
  let poseTween: { fromP: THREE.Vector3; fromT: THREE.Vector3; start: number } | null = null;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let paintOpacity = 1;
  let lampTo = 0;

  const isRoom = () => view.place === "room";
  const origin = () => (view.place === "patio" ? PATIO_X : view.place === "towers" ? TOWERS_X : 0);

  const goal = () => {
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const aspect = width / height;
    if (view.place === "room" && centers[view.index]) {
      const center = centers[view.index];
      const visible = Math.max(ROOM.h, ROOM.w / aspect);
      // Un poco más que el muro cuando cabe; en vertical el muro llena la pantalla.
      const cover = Math.min(ROOM.h * 1.1, visible * 1.1);
      const distance = cover / 2 / tan;
      return { position: new THREE.Vector3(center.x, center.y, center.z + distance), target: center.clone() };
    }
    if (view.place === "patio") {
      const distance = aspect > 1 ? 21 : 19;
      return { position: new THREE.Vector3(PATIO_X + 0.6, 2.7, -3 + distance), target: new THREE.Vector3(PATIO_X, 3.5, -3) };
    }
    if (view.place === "towers") {
      const distance = aspect > 1 ? 25 : 34;
      return { position: new THREE.Vector3(TOWERS_X - 1.5, 1.4, distance), target: new THREE.Vector3(TOWERS_X + 0.6, 9, -5) };
    }
    const sideMargin = aspect > 1 ? 2.6 : 0.5;
    const top = size.h + (aspect > 1 ? 3.7 : 3.9);
    const bottom = aspect > 1 ? -1.5 : -1.1;
    const tall = Math.max(top - bottom, (size.w + sideMargin) / aspect);
    const distance = tall / 2 / tan + ROOM.d / 2;
    const middle = (top + bottom) / 2;
    return { position: new THREE.Vector3(0, middle + 0.4, distance), target: new THREE.Vector3(0, middle, 0) };
  };

  const applyLight = () => {
    const azimuth = THREE.MathUtils.degToRad(key.azimuth);
    const elevation = THREE.MathUtils.degToRad(key.elevation);
    const x = origin();
    const reach = view.place === "towers" ? 34 : view.place === "patio" ? 22 : Math.max(size.w, size.h) / 2 + 8;
    const y = view.place === "towers" ? 8 : view.place === "patio" ? 3 : size.h / 2;
    sun.target.position.set(x, y, 0);
    sun.position.set(x + Math.sin(azimuth) * Math.cos(elevation) * 60, y + Math.sin(elevation) * 60, Math.cos(azimuth) * Math.cos(elevation) * 60);
    sun.color.set(key.sun);
    sun.intensity = key.sunI;
    const shadow = sun.shadow.camera;
    shadow.left = shadow.bottom = -reach;
    shadow.right = shadow.top = reach;
    shadow.near = 10;
    shadow.far = 120;
    shadow.updateProjectionMatrix();
    hemi.color.set(key.sky);
    hemi.groundColor.set(key.ground);
    hemi.intensity = key.hemiI;
    skyUniforms.top.value.set(key.top);
    skyUniforms.horizon.value.set(key.horizon);
    renderer.shadowMap.needsUpdate = true;
  };

  const corner = new THREE.Vector3();
  const reportRooms = () => {
    if (view.place !== "palace") return;
    options.onRooms(centers.map((center) => {
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        corner.set(center.x + sx * ROOM.w / 2, center.y + sy * ROOM.h / 2, ROOM.d / 2 + 0.1).project(camera);
        const px = (corner.x + 1) * 50;
        const py = (1 - corner.y) * 50;
        left = Math.min(left, px); right = Math.max(right, px);
        top = Math.min(top, py); bottom = Math.max(bottom, py);
      }
      return { left, top, width: right - left, height: bottom - top };
    }));
  };

  const petalObject = new THREE.Object3D();
  const tick = (now: number) => {
    frame = 0;
    if (disposed || paused) return;
    let active = false;
    // Mismo ritmo a 30, 60 o 144 cuadros por segundo.
    const steps = Math.min(30, Math.max(0.2, (now - lastTick) / 16.7));
    lastTick = now;

    if (poseTween) {
      const raw = Math.min(1, (now - poseTween.start) / 1250);
      const t = ease(raw);
      const to = goal();
      pose.position.lerpVectors(poseTween.fromP, to.position, t);
      pose.target.lerpVectors(poseTween.fromT, to.target, t);
      if (raw >= 1) poseTween = null;
      active = true;
    }
    if (lightTween) {
      const raw = Math.min(1, (now - lightTween.start) / lightTween.duration);
      key = mixKeys(lightTween.from, lightTween.to, ease(raw));
      if (raw >= 1) lightTween = null;
      applyLight();
      active = true;
    }
    const approach = (from: number, to: number, rate: number) => {
      if (Math.abs(to - from) < 0.004) return to;
      active = true;
      return from + (to - from) * (1 - Math.pow(1 - rate, steps));
    };
    stars = approach(stars, starsTo, 0.06);
    skyUniforms.stars.value = stars;
    paintOpacity = approach(paintOpacity, isRoom() ? 0 : 1, 0.12);
    for (const material of paint) material.opacity = paintOpacity;
    lamp.intensity = approach(lamp.intensity, lampTo, 0.18);
    pointer.x = approach(pointer.x, pointer.tx, 0.08);
    pointer.y = approach(pointer.y, pointer.ty, 0.08);

    if (petalMesh.visible) {
      const elapsed = (now - petalStart) / 1000;
      if (elapsed > 3.4) petalMesh.visible = false;
      else {
        petalSeeds.forEach(([a, b, c, d], i) => {
          const fall = Math.max(0, elapsed - a * 0.7);
          petalObject.position.set(
            PATIO_X - 9 + b * 18 + Math.sin(elapsed * (1 + c) + d * 6) * 0.6 + fall * 0.5,
            8.6 + c * 2 - fall * (2.6 + d * 1.4),
            -1.8 + d * 7,
          );
          petalObject.rotation.set(elapsed * 2 * (a + 0.4), elapsed * 3 * b, elapsed * c * 2);
          petalObject.scale.setScalar(1.3);
          petalObject.updateMatrix();
          petalMesh.setMatrixAt(i, petalObject.matrix);
        });
        petalMesh.instanceMatrix.needsUpdate = true;
        active = true;
      }
    }

    const sway = view.place === "room" ? 0 : view.place === "palace" ? 1.5 : 0.7;
    camera.position.copy(pose.position);
    camera.position.x += pointer.x * sway;
    camera.position.y += pointer.y * sway * 0.45;
    camera.lookAt(pose.target);
    camera.updateMatrixWorld();
    sky.position.set(camera.position.x, 0, 0);
    renderer.render(scene, camera);
    reportRooms();
    if (active) invalidate();
  };
  const invalidate = () => {
    if (!frame && !disposed && !paused) frame = requestAnimationFrame(tick);
  };

  const onPointer = (event: PointerEvent) => {
    if (options.reducedMotion || event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.ty = -((event.clientY - rect.top) / rect.height - 0.5) * 2;
    invalidate();
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const onRestore = () => {
    renderer.shadowMap.needsUpdate = true;
    invalidate();
  };
  canvas.addEventListener("webglcontextrestored", onRestore);

  return {
    setView(next, instant = false) {
      const before = origin();
      view = next;
      const moved = origin() !== before;
      if (instant || moved || options.reducedMotion) {
        poseTween = null;
        const to = goal();
        pose.position.copy(to.position);
        pose.target.copy(to.target);
      } else {
        poseTween = { fromP: pose.position.clone(), fromT: pose.target.clone(), start: performance.now() };
      }
      if (moved || instant) applyLight();
      invalidate();
    },
    setLight(light) {
      const to = lightKey(light);
      starsTo = light === "night" ? 1 : 0;
      if (options.reducedMotion) {
        key = to;
        lightTween = null;
        applyLight();
      } else {
        lightTween = { from: key, to, start: performance.now(), duration: 1500 };
      }
      invalidate();
    },
    setDone(indices) {
      done = new Set(indices);
      spheres.forEach((sphere, index) => { sphere.visible = done.has(index); });
      renderer.shadowMap.needsUpdate = true;
      invalidate();
    },
    setHover(index) {
      lampTo = index === null ? 0 : 7;
      if (index !== null && centers[index]) lamp.position.set(centers[index].x, centers[index].y + 0.5, 0.5);
      invalidate();
    },
    setPaused(next) {
      paused = next;
      if (paused && frame) { cancelAnimationFrame(frame); frame = 0; }
      invalidate();
    },
    petals() {
      if (options.reducedMotion) return;
      petalStart = performance.now();
      petalMesh.visible = true;
      invalidate();
    },
    resize(nextWidth, nextHeight) {
      if (nextWidth < 2 || nextHeight < 2) return;
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const cols = width / height > 1 ? 4 : 3;
      if (cols !== columns) buildPalace(cols);
      if (!poseTween) {
        const to = goal();
        pose.position.copy(to.position);
        pose.target.copy(to.target);
      }
      applyLight();
      invalidate();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("webglcontextrestored", onRestore);
      disposeGroup(scene);
      for (const material of [...materials.values(), ...paint, clay, wood, agave, bark, gold]) material.dispose();
      for (const texture of [plasterBump, cornerShade]) texture.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}

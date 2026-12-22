// cab.ts — Cabina de vapor modelada en Blender 4.5 (art/blender/modelar-cabina.py).
// Segunda versión: esmalte verde botella con filete dorado, nogal, hierro negro y latón.
// Las TRES VENTANAS conservan las medidas validadas y nada cruza la visual ojo→borde
// inferior del parabrisas.
//
// Blender entrega la geometría fusionada por material y cuantizada, con dos horneados por
// vértice: oclusión (en `color`) y luz de faroles y hogar (en `aGlow`). Aquí se arman los
// meshes, se sube esa luz cuando afuera oscurece y se animan las partes vivas: agujas,
// palanca del silbato, brasas y la lluvia sobre el cristal.
// Se engancha al ANCLA DEL TREN (swayObject), no a la cámara: al mirar con drag la
// cabina queda fija y ves por las ventanillas.

import * as THREE from "three";
import cabUrl from "./assets/cabina-vapor.json?url";
import { ATMO, ATMO_GLSL, noiseTextures } from "./atmosphere";
import { surface, type SurfaceKind } from "./materials";

/** Malla cuantizada en base64 (ver `pack` en el script de Blender). */
interface MeshData {
  material: string; count: number; wide: boolean;
  position: string; normal: string; color: string; index: string; glow?: string; uv?: string;
}

interface MaterialData {
  key: string;
  color: string;
  metalness: number;
  roughness: number;
  emissive: string;
  emissiveIntensity: number;
}

interface CabData {
  materials: MaterialData[];
  static: MeshData[];
  glass: MeshData[];
  lens: MeshData[];
  whistle: { pivot: [number, number, number]; meshes: MeshData[] };
  gauges: Array<{ kind: GaugeKind; radius: number; matrix: number[] }>;
}

/** Qué mide cada manómetro (lo decide el modelo de Blender). */
type GaugeKind = "SPEED" | "PRESSURE" | "STEADY";

export interface CabReadout {
  /** 0–1: velocidad real respecto a la de crucero. */
  speed: number;
  /** 0–1: "presión" — sube en zona muerta, cae mientras hay pregunta. */
  pressure: number;
  /** 0–1: tirón de la palanca del silbato (1 = a fondo). */
  whistlePull: number;
  /** 0–1: penumbra exterior; enciende los faroles. */
  dusk: number;
  /** 0–1: lluvia sobre el parabrisas. */
  rain: number;
}

// Escala de las carátulas: 270° en sentido horario desde abajo-izquierda (igual que las
// marcas modeladas en Blender: ángulo = 225° − 270°·valor).
const NEEDLE_START = THREE.MathUtils.degToRad(225);
const NEEDLE_SWEEP = THREE.MathUtils.degToRad(270);

/** Parabrisas: polvo en las esquinas, velo a contraluz y gotas cuando llueve. */
const GLASS = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { ...ATMO, uNoise: { value: noiseTextures().noise }, uRain: { value: 0 } },
  vertexShader: "varying vec3 vP; varying vec3 vRel; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
  fragmentShader: `${ATMO_GLSL}
    uniform sampler2D uNoise; uniform float uRain; varying vec3 vP; varying vec3 vRel;
    vec2 drops(vec2 p, float cells, float speed) {
      p.y += uAtmoMisc.z * speed * (0.6 + 0.5 * fract(sin(floor(p.x * cells) * 91.7) * 437.5));
      vec2 c = floor(p * cells), f = fract(p * cells) - 0.5;
      float h = fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5);
      vec2 o = f - (vec2(h, fract(h * 17.3)) - 0.5) * 0.55;
      o.y *= 0.72;
      float r = 0.1 + 0.16 * fract(h * 7.7), d = length(o);
      float on = step(1.0 - uRain * 0.5 * smoothstep(0.25, 0.7, texture2D(uNoise, p * 0.4).r), fract(h * 31.1));
      return vec2(smoothstep(r, r * 0.5, d) * on, o.y / r);
    }
    void main() {
      vec2 e = abs(vP.xy - vec2(0.0, 0.41)) / vec2(abs(vP.x) > 1.4 ? 9.0 : 1.27, 0.81);
      float edge = smoothstep(0.72, 1.05, max(e.x, e.y));
      float grime = texture2D(uNoise, vP.xy * 0.33).r * 0.6 + texture2D(uNoise, vP.xy * 1.9).a * 0.4;
      float s = pow(max(dot(normalize(vRel), uAtmoSun), 0.0), 7.0);
      vec3 c = uAmbSky * 0.55 + uAtmoSunColor * s * 1.6;
      float a = (0.012 + edge * 0.13 + s * 0.1) * smoothstep(0.3, 0.8, grime);
      if (uRain > 0.01) {
        vec2 d1 = drops(vP.xy, 9.0, 0.16), d2 = drops(vP.xy + 3.7, 21.0, 0.03);
        float d = max(d1.x, d2.x * 0.8), y = d1.x > d2.x ? d1.y : d2.y;
        c = mix(c, uAtmoHorizon * (y < 0.0 ? 1.7 : 0.35), d); a = max(a, d * 0.38);
      }
      gl_FragColor = vec4(c, a);
    }`,
});
/** Cristal de reloj: solo refleja; no tiñe la carátula. */
const LENS = new THREE.MeshPhysicalMaterial({ color: "#000000", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.03 });
const GLOW = { value: new THREE.Vector2(0, 1) };

/** Añade la luz horneada de faroles (x) y hogar (y) a un material ya preparado. */
function withGlow(material: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms.uGlow = GLOW;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aGlow; varying vec2 vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = aGlow;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec2 uGlow; varying vec2 vGlow;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += (diffuseColor.rgb + 0.012) * (vec3(1.0, 0.62, 0.3) * vGlow.x * uGlow.x + vec3(1.0, 0.3, 0.07) * vGlow.y * uGlow.y) * 2.55;`);
  };
  material.customProgramCacheKey = () => `${key}-glow`;
  return material;
}

/** Carátula esmaltada: numerales, firma y pátina. Las marcas son geometría de Blender. */
function dialTexture(): THREE.CanvasTexture {
  const S = 512, canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const g = canvas.getContext("2d")!;
  const base = g.createRadialGradient(S * 0.46, S * 0.4, 20, S / 2, S / 2, S / 2);
  base.addColorStop(0, "#fbf4e2"); base.addColorStop(0.72, "#efe3c6"); base.addColorStop(1, "#c9b388");
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  g.strokeStyle = "#2a211a"; g.lineWidth = 2;
  g.beginPath(); g.arc(S / 2, S / 2, S * 0.462, 0, 7); g.stroke();
  g.fillStyle = "#221a14"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "600 46px Georgia, serif";
  for (let k = 0; k <= 8; k++) {
    const a = THREE.MathUtils.degToRad(225 - (270 * k) / 8), r = S * 0.268;
    g.fillStyle = k >= 7 ? "#a32a20" : "#221a14";
    g.fillText(String(k * 10), S / 2 + Math.cos(a) * r, S / 2 - Math.sin(a) * r + 2);
  }
  g.fillStyle = "#4a3a2b";
  g.font = "italic 600 25px Georgia, serif"; g.fillText("Storm Studios", S / 2, S * 0.71);
  g.font = "17px Georgia, serif"; g.fillText("EXPRESO TONAL", S / 2, S * 0.765);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const NEEDLE = new THREE.MeshStandardMaterial({ color: "#3a1c12", roughness: 0.4, metalness: 0.3 });

const SURFACES: Record<string, SurfaceKind> = {
  paint: "paint", paintDark: "paint", brass: "metal", copper: "metal", iron: "metal", steel: "metal",
  wood: "wood", floor: "wood", cream: "paint", coal: "stone", checker: "metal", boiler: "metal",
};

let cabData: Promise<CabData> | null = null;
function loadCabData(): Promise<CabData> {
  return cabData ??= fetch(cabUrl).then((response) => {
    if (!response.ok) throw new Error(`Cabina de vapor: HTTP ${response.status}`);
    return response.json() as Promise<CabData>;
  }).catch((error: unknown) => {
    cabData = null;
    throw error;
  });
}

function buildGeometry(part: MeshData): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const bytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer;
  const short = new Int16Array(bytes(part.position)), position = new Float32Array(short.length);
  for (let i = 0; i < short.length; i++) position[i] = short[i] * (8 / 32767);
  // El color guarda hasta 1.275 (tinte por pieza × oclusión).
  const byte = new Uint8Array(bytes(part.color)), color = new Float32Array(byte.length);
  for (let i = 0; i < byte.length; i++) color[i] = byte[i] / 200;
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bytes(part.normal)), 3, true));
  geometry.setAttribute("color", new THREE.BufferAttribute(color, 3));
  geometry.setAttribute("aGlow", new THREE.BufferAttribute(part.glow ? new Uint8Array(bytes(part.glow)) : new Uint8Array(part.count * 2), 2, true));
  if (part.uv) geometry.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(bytes(part.uv)), 2, true));
  geometry.setIndex(new THREE.BufferAttribute(part.wide ? new Uint32Array(bytes(part.index)) : new Uint16Array(bytes(part.index)), 1));
  geometry.computeBoundingSphere();
  return geometry;
}

/** Aguja unitaria (radio 1) apuntando a +Y; cada instancia la escala a su carátula. */
function needleGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.045, -0.2);
  shape.lineTo(0.045, -0.2);
  shape.lineTo(0.012, 0.8);
  shape.lineTo(-0.012, 0.8);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape);
  const hub = new THREE.CircleGeometry(0.08, 12).translate(0, 0, 0.001);
  const merged = new THREE.BufferGeometry();
  const positions = [
    ...geometry.getAttribute("position").array,
    ...hub.getAttribute("position").array,
  ];
  const offset = geometry.getAttribute("position").count;
  const indices = [
    ...(geometry.getIndex()?.array ?? []),
    ...Array.from(hub.getIndex()?.array ?? [], (i) => i + offset),
  ];
  merged.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  merged.setIndex(indices);
  merged.computeVertexNormals();
  geometry.dispose();
  hub.dispose();
  return merged;
}

export class Cab {
  readonly group = new THREE.Group();
  /** Se resuelve cuando la geometría de Blender ya está en escena. */
  readonly ready: Promise<void>;

  private needles: THREE.InstancedMesh | null = null;
  private readonly needleBases: THREE.Matrix4[] = [];
  private readonly needleKinds: GaugeKind[] = [];
  private readonly needleValues: number[] = [];
  private whistlePivot: THREE.Object3D | null = null;
  private fire: THREE.MeshStandardMaterial | null = null;
  private fireBase = 0;
  private lamp: THREE.MeshStandardMaterial | null = null;
  private lampLevel = 0;
  private elapsed = 0;

  private readonly tmpMatrix = new THREE.Matrix4();
  private readonly tmpRotation = new THREE.Matrix4();

  constructor(anchor: THREE.Object3D) {
    this.group.name = "Cabina de vapor · Blender 4.5";
    anchor.add(this.group);
    this.ready = loadCabData().then((data) => this.build(data));
  }

  private build(data: CabData): void {
    const materials = new Map<string, THREE.MeshStandardMaterial>();
    for (const m of data.materials) {
      const material = new THREE.MeshStandardMaterial({
        color: m.color,
        metalness: m.metalness,
        roughness: m.roughness,
        emissive: m.emissive,
        emissiveIntensity: m.emissiveIntensity,
        vertexColors: true,
        envMapIntensity: m.metalness > 0.5 ? 1 : 0.8,
      });
      material.name = m.key;
      const kind = SURFACES[m.key];
      if (m.key === "gauge") { material.map = dialTexture(); material.color.set("#ffffff"); }
      if (m.key === "lamp") this.lamp = material;
      if (kind) surface(material, kind, { scale: kind === "wood" ? 0.8 : 1.4 });
      materials.set(m.key, withGlow(material));
    }
    const materialFor = (key: string) => materials.get(key) ?? materials.get("iron")!;

    for (const part of data.static) {
      const mesh = new THREE.Mesh(buildGeometry(part), materialFor(part.material));
      mesh.name = part.material;
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    this.fire = materials.get("fire") ?? null;
    this.fireBase = this.fire?.emissiveIntensity ?? 0;

    // Los cristales van con el material translúcido de siempre y se pintan al final.
    for (const part of data.glass) {
      const mesh = new THREE.Mesh(buildGeometry(part), GLASS);
      mesh.renderOrder = 1;
      this.group.add(mesh);
    }

    for (const part of data.lens) {
      const mesh = new THREE.Mesh(buildGeometry(part), LENS);
      mesh.renderOrder = 2;
      this.group.add(mesh);
    }

    // Palanca del silbato: la geometría llega relativa a su pivote.
    const pivot = new THREE.Object3D();
    pivot.position.fromArray(data.whistle.pivot);
    for (const part of data.whistle.meshes) {
      pivot.add(new THREE.Mesh(buildGeometry(part), materialFor(part.material)));
    }
    this.group.add(pivot);
    this.whistlePivot = pivot;

    // Agujas: una sola InstancedMesh; la base de cada una la fija Blender (centro de la
    // carátula, mirando al maquinista) y aquí solo se escala al radio de su esfera.
    for (const gauge of data.gauges) {
      const base = new THREE.Matrix4().fromArray(gauge.matrix);
      base.multiply(new THREE.Matrix4().makeScale(gauge.radius, gauge.radius, gauge.radius));
      this.needleBases.push(base);
      this.needleKinds.push(gauge.kind);
      this.needleValues.push(0);
    }
    const needles = new THREE.InstancedMesh(needleGeometry(), NEEDLE, this.needleBases.length);
    needles.frustumCulled = false;
    this.group.add(needles);
    this.needles = needles;
    this.applyNeedles();
  }

  /**
   * Anima agujas, palanca y el resplandor del hogar. Los valores llegan ya
   * normalizados: la cabina no sabe de reglas de juego, solo de lecturas.
   */
  update(dt: number, readout: CabReadout): void {
    this.elapsed += dt;
    if (!this.needles) return;

    for (let i = 0; i < this.needleValues.length; i++) {
      const kind = this.needleKinds[i];
      // La aguja "STEADY" solo tiembla: da vida sin fingir que mide algo.
      const target = kind === "SPEED" ? readout.speed
        : kind === "PRESSURE" ? readout.pressure
          : 0.45 + Math.sin(this.elapsed * 0.7 + i) * 0.06;
      // Inercia: una aguja real no salta, y el temblor del tren se nota.
      const jitter = Math.sin(this.elapsed * 11 + i * 2.1) * 0.008 * readout.speed;
      this.needleValues[i] = THREE.MathUtils.lerp(
        this.needleValues[i], THREE.MathUtils.clamp(target + jitter, 0, 1), 1 - Math.exp(-4 * dt),
      );
    }
    this.applyNeedles();

    if (this.whistlePivot) {
      // Positivo en X = la punta viene hacia el maquinista.
      this.whistlePivot.rotation.x = 0.62 * THREE.MathUtils.clamp(readout.whistlePull, 0, 1);
    }
    // Los faroles se encienden despacio, como mecha que toma cuerpo.
    this.lampLevel += (readout.dusk - this.lampLevel) * (1 - Math.exp(-1.6 * dt));
    GLOW.value.x = this.lampLevel * (0.97 + 0.03 * Math.sin(this.elapsed * 9.1)) * 2.4;
    if (this.lamp) this.lamp.emissiveIntensity = 0.25 + this.lampLevel * 3.4;
    GLASS.uniforms.uRain.value = readout.rain;
    if (this.fire) {
      // Brasas vivas: dos senos desafinados, nunca un parpadeo periódico evidente.
      const flicker = Math.sin(this.elapsed * 7.3) * 0.12 + Math.sin(this.elapsed * 12.9 + 1.7) * 0.08;
      this.fire.emissiveIntensity = this.fireBase * 2.2 * (0.9 + flicker);
      GLOW.value.y = (0.35 + 0.5 * this.lampLevel) * (0.95 + flicker);
    }
  }

  private applyNeedles(): void {
    if (!this.needles) return;
    for (let i = 0; i < this.needleBases.length; i++) {
      const angle = NEEDLE_START - this.needleValues[i] * NEEDLE_SWEEP;
      // La aguja apunta a +Y: girar (ángulo − 90°) la lleva a la marca correspondiente.
      this.tmpRotation.makeRotationZ(angle - Math.PI / 2);
      this.tmpMatrix.multiplyMatrices(this.needleBases[i], this.tmpRotation);
      this.needles.setMatrixAt(i, this.tmpMatrix);
    }
    this.needles.instanceMatrix.needsUpdate = true;
  }
}

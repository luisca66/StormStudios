// landmarks.ts — Landmarks de los biomas modelados en Blender (art/blender/modelar-landmarks.py).
//
// Torre de agua y molino (Valle), viaducto, río de barranca, montaña del túnel y cascada
// (Sierra), carreta abandonada (Desierto), faro (Costa) y estanque con observatorio
// (Páramo). El color va horneado en vertex colors; la geometría se comparte entre todas
// las apariciones y NO se dispone con los chunks (no lleva `userData.ownedGeometry`).

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import landmarksUrl from "./assets/landmarks.json?url";
import propsUrl from "./assets/utileria.json?url";
import { ATMO, ATMO_GLSL } from "./atmosphere";
import { surface } from "./materials";

export type LandmarkName =
  | "waterTower" | "mill" | "millWheel" | "viaductSpan" | "gorgeRiver" | "tunnelHill"
  | "cascade" | "wagonWreck" | "lighthouse" | "lighthouseBeam" | "frozenPond"
  // Utilería ferroviaria (art/blender/utileria, modelada por Astra)
  | "semaphoreMast" | "semaphoreArm" | "semaphoreLamp" | "advanceMast" | "advanceDisc"
  | "telegraphPole" | "milestone" | "balloon" | "ship" | "bufferLamp" | "fence";

type Kind = "paint" | "metal" | "lamp" | "water" | "beam";
interface Bucket { kind: Kind; position: number[]; normal: number[]; color: number[]; index: number[] }
interface LandmarkData {
  pieces: Record<LandmarkName, Bucket[]>;
  pivots: Partial<Record<LandmarkName, [number, number, number]>>;
}

const materials: Record<Kind, THREE.Material> = {
  paint: surface(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0 }), "paint", { scale: 0.32 }),
  metal: surface(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.7 }), "metal", { scale: 0.5 }),
  // Ventanas y linterna: sin luz de escena, brillan con su propio color.
  lamp: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(3.2, 2.7, 2) }),
  water: new THREE.MeshStandardMaterial({
    vertexColors: true, color: "#4f6f70", roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.82,
    side: THREE.DoubleSide, depthWrite: false,
  }),
  beam: new THREE.MeshBasicMaterial({
    color: "#fff1c4", transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide, depthWrite: false,
  }),
};

let pieces: Map<LandmarkName, Array<{ geometry: THREE.BufferGeometry; kind: Kind }>> | null = null;
let pivots: LandmarkData["pivots"] = {};
let loading: Promise<void> | null = null;

export function loadLandmarks(): Promise<void> {
  const get = async (url: string): Promise<LandmarkData> => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Modelos: HTTP ${response.status}`);
    return response.json() as Promise<LandmarkData>;
  };
  return loading ??= Promise.all([get(landmarksUrl), get(propsUrl)]).then(([marks, props]) => {
    const data: LandmarkData = { pieces: { ...marks.pieces, ...props.pieces }, pivots: { ...marks.pivots, ...props.pivots } };
    const built = new Map<LandmarkName, Array<{ geometry: THREE.BufferGeometry; kind: Kind }>>();
    for (const [name, buckets] of Object.entries(data.pieces) as Array<[LandmarkName, Bucket[]]>) {
      built.set(name, buckets.map((b) => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(b.position, 3));
        geometry.setAttribute("normal", new THREE.Float32BufferAttribute(b.normal, 3));
        geometry.setAttribute("color", new THREE.Float32BufferAttribute(b.color, 3));
        geometry.setIndex(b.index);
        geometry.computeBoundingSphere();
        return { geometry, kind: b.kind };
      }));
    }
    pivots = data.pivots;
    pieces = built;
  }).catch((error: unknown) => { loading = null; throw error; });
}

export function landmarksReady(): boolean {
  return pieces !== null;
}

/** Una instancia nueva de la pieza (grupo de meshes que comparten geometría). */
export function landmark(name: LandmarkName): THREE.Group {
  const group = new THREE.Group();
  group.name = name;
  for (const { geometry, kind } of pieces?.get(name) ?? []) {
    const mesh = new THREE.Mesh(geometry, materials[kind]);
    if (kind === "beam" || kind === "water") mesh.renderOrder = 2;
    else { mesh.castShadow = kind !== "lamp"; mesh.receiveShadow = true; }
    group.add(mesh);
  }
  return group;
}

const BEAM_LENGTH = 78;
let beam: { geometry: THREE.BufferGeometry; material: THREE.ShaderMaterial } | null = null;

/**
 * Haz del faro: dos conos opuestos de luz en el aire. El brillo sigue el espesor que
 * atraviesa la mirada (máximo en el eje, nada en la orilla) y se apaga con la distancia,
 * así que no hay borde que se vea. Sustituye a las láminas cruzadas del modelo.
 */
export function lighthouseBeam(): THREE.Mesh {
  if (!beam) {
    const cone = (sign: number) => new THREE.CylinderGeometry(5.2, 0.45, BEAM_LENGTH, 40, 12, true)
      .translate(0, BEAM_LENGTH / 2, 0).rotateZ(-sign * Math.PI / 2);
    const material = new THREE.ShaderMaterial({
      uniforms: { ...ATMO }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vRel; varying vec3 vN; varying float vAlong;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vRel = w.xyz - cameraPosition; vN = mat3(modelMatrix) * normal; vAlong = abs(position.x) / ${BEAM_LENGTH.toFixed(1)};
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `${ATMO_GLSL}
        varying vec3 vRel; varying vec3 vN; varying float vAlong;
        void main() {
          float core = max(-dot(normalize(vN), normalize(vRel)), 0.0);
          float fade = pow(1.0 - vAlong, 1.7) * smoothstep(0.0, 0.03, vAlong);
          float light = pow(core, 2.6) * fade * 0.5 * (1.0 - atmoFogAmount(vRel) * 0.8);
          gl_FragColor = vec4(vec3(1.0, 0.9, 0.68) * light, 1.0);
        }`,
    });
    beam = { geometry: mergeGeometries([cone(1), cone(-1)], false)!, material };
  }
  const mesh = new THREE.Mesh(beam.geometry, beam.material);
  mesh.renderOrder = 2;
  return mesh;
}

/** Dónde va una parte viva (rueda del molino, haz del faro) dentro de su pieza madre. */
export function landmarkPivot(name: LandmarkName): THREE.Vector3 {
  return new THREE.Vector3().fromArray(pivots[name] ?? [0, 0, 0]);
}

/** Geometría y material sueltos, para instanciar piezas repetidas. */
export function landmarkParts(name: LandmarkName): Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }> {
  return (pieces?.get(name) ?? []).map(({ geometry, kind }) => ({ geometry, material: materials[kind] }));
}

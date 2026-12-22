import * as THREE from "three";
import type { Quality } from "../quality";
import type { Look } from "../post";
import type { SkySpec } from "../sky";

export interface Frame { t: number; dt: number; aim: number; charge: number; enemy: THREE.Vector3; near: number }

export interface World {
  accent: string;
  sky: SkySpec;
  /** Luz principal; si no se da dirección, viene del sol del cielo. */
  key: { color: string; power: number; dir?: [number, number, number] };
  hemi: { sky: string; ground: string; power: number };
  env: number;
  rim: string;
  fog: { color: string; density: number; sun: string };
  look: Look;
  rays: number;
  group: THREE.Group;
  vehicle: {
    /** No gira con la mira. */
    body: THREE.Object3D;
    /** Gira con la mira; mira hacia -Z. */
    turret: THREE.Object3D;
    /** Boca del arma, en el espacio de la torreta. */
    muzzle: THREE.Vector3;
    recoil?: THREE.Object3D;
    onFire?: () => void;
  };
  enemy: { group: THREE.Object3D; y: number };
  shot: { group: THREE.Object3D; arc: number; color: string; smoky: boolean; size: number };
  burst: { colors: string[]; shard: string; gravity: number };
  laneY: number;
  camera?: { height?: number; distance?: number };
  menu?: { yaw: number; height: number; distance: number };
  update(f: Frame): void;
}

export type Builder = (q: Quality) => World;

/** Superficie que une secciones transversales: cascos, alas, cuerpos. */
export function loft(sections: [number, number, number][][], closed = false): THREE.BufferGeometry {
  const pos: number[] = [], n = sections[0].length, m = closed ? n : n - 1;
  const quad = (a: number[], b: number[], c: number[], d: number[]) => pos.push(...a, ...b, ...c, ...b, ...d, ...c);
  for (let i = 0; i < sections.length - 1; i++) for (let j = 0; j < m; j++) {
    const k = (j + 1) % n;
    quad(sections[i][j], sections[i][k], sections[i + 1][j], sections[i + 1][k]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Coloca un objeto y lo devuelve, para añadirlo en la misma línea. */
export function at<T extends THREE.Object3D>(o: T, p: THREE.Vector3, s?: THREE.Vector3): T {
  o.position.copy(p); if (s) o.scale.copy(s);
  return o;
}

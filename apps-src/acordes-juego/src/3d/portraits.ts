// portraits.ts — Retratos de la bitácora: cada especie capturada se fotografía con su propio
// modelo 3D y el color de la familia del acorde. Uno por cuadro, para no congelar la pantalla.

import * as THREE from "three";
import { SPECIES } from "./creatures/species";
import { livingSkin } from "./art/surfaces";

const W = 300, H = 220;

export class Portraits {
  private cache = new Map<string, ImageData>();
  private target: THREE.WebGLRenderTarget | null = null;
  private job = 0;

  constructor(private renderer: THREE.WebGLRenderer) {}

  fill(canvases: Iterable<HTMLCanvasElement>): void {
    const queue = [...canvases], job = ++this.job;
    const step = () => {
      const canvas = queue.shift();
      if (!canvas || job !== this.job) return;
      canvas.width = W; canvas.height = H;
      canvas.getContext("2d")!.putImageData(this.shoot(canvas.dataset.species!, Number(canvas.dataset.color)), 0, 0);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  private shoot(id: string, color: number): ImageData {
    const key = `${id}:${color}`, hit = this.cache.get(key);
    if (hit) return hit;
    const visual = SPECIES.find((s) => s.id === id)!.build(color), scene = new THREE.Scene();
    livingSkin(visual.group, { value: new THREE.Color(0.12, 0.26, 0.32) });
    for (const m of visual.glowMaterials) m.emissiveIntensity *= 1.2;
    visual.animate(0.016, 1.3);
    visual.group.rotation.y = 0.75;
    const key3 = new THREE.DirectionalLight(0xe6f6ff, 2.4); key3.position.set(2, 4, 3);
    const back = new THREE.DirectionalLight(color, 2.2); back.position.set(-3, 1, -3);
    scene.add(visual.group, key3, back, new THREE.HemisphereLight(0x9fd8f0, 0x0b2230, 0.9));
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3(), part = new THREE.Box3();
    visual.group.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (o instanceof THREE.InstancedMesh) o.computeBoundingBox(); else o.geometry.computeBoundingBox();
      part.copy(((o as THREE.InstancedMesh).boundingBox ?? o.geometry.boundingBox)!).applyMatrix4(o.matrixWorld);
      box.union(part);
    });
    const center = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), tan = Math.tan(Math.PI / 12);
    const distance = Math.max(size.y / 2 / tan, Math.max(size.x, size.z) / 2 / (tan * W / H)) * 1.02 + size.z / 2;
    const camera = new THREE.PerspectiveCamera(30, W / H, distance * 0.02, distance * 4);
    camera.position.copy(center).add(new THREE.Vector3(0, distance * 0.08, distance));
    camera.lookAt(center);

    this.target ??= new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const before = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.target);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear();
    this.renderer.render(scene, camera);
    const raw = new Uint16Array(W * H * 4);
    this.renderer.readRenderTargetPixels(this.target, 0, 0, W, H, raw);
    this.renderer.setRenderTarget(before);

    const image = new ImageData(W, H), tone = (v: number) => 255 * (1 - Math.exp(-v * 1.5)) ** (1 / 2.2);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const from = ((H - 1 - y) * W + x) * 4, to = (y * W + x) * 4;
      let peak = 0;
      for (let c = 0; c < 3; c++) { const v = tone(THREE.DataUtils.fromHalfFloat(raw[from + c])); image.data[to + c] = v; peak = Math.max(peak, v); }
      // Los halos aditivos no escriben opacidad: se toma de su brillo.
      image.data[to + 3] = Math.max(Math.min(1, THREE.DataUtils.fromHalfFloat(raw[from + 3])) * 255, peak);
    }
    visual.group.traverse((o) => {
      if (o instanceof THREE.Mesh) { o.geometry.dispose(); for (const m of [o.material].flat()) (m as THREE.Material).dispose(); }
      else if (o instanceof THREE.Sprite) o.material.dispose();
    });
    this.cache.set(key, image);
    return image;
  }
}

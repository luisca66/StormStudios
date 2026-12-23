// ground.ts — Suelos pintados en el shader, anclados al mundo: baldosa, hojarasca, hielo, tablones,
// mármol, arena, agua y nieve. Nada se descarga. Todos comparten la onda de luz (PULSE) que se abre
// desde el nodo cuando el alumno responde.

import * as THREE from "three";
import { noiseTextures } from "./atmosphere";

export type GroundKind = "patio" | "forest" | "meadow" | "ice" | "snow" | "planks" | "water" | "marble" | "sand";

/** xy centro · z radio · w fuerza. */
export const PULSE = { value: new THREE.Vector4(0, 0, 0, 0) };
export const PULSE_COLOR = { value: new THREE.Color("#ffc873") };
const TIME = { value: 0 };
export const setGroundTime = (t: number) => { TIME.value = t; };

// Variables que puede tocar cada suelo: diffuseColor.rgb, gRough, gN (inclinación) y gGlow.
const PAINT: Record<GroundKind, string> = {
  patio: `
    // Losas de barro a 45° con olambrillas azules en los cruces y una cenefa junto a los arcos.
    vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gp / 1.75;
    vec2 id = floor(q), f = fract(q) - 0.5;
    float h = fract(sin(dot(id, vec2(12.98, 78.23))) * 4375.85);
    vec3 clay = mix(vec3(0.19, 0.088, 0.056), vec3(0.33, 0.165, 0.1), h) * (0.62 + 0.72 * t1.g) * (0.75 + 0.5 * t2.r);
    float joint = max(line(0.5 - abs(f.x), 0.018), line(0.5 - abs(f.y), 0.018));
    vec2 c = abs(fract(q + 0.5) - 0.5);
    float tile = step(c.x + c.y, 0.2);
    float star = step(max(c.x, c.y) + 0.35 * min(c.x, c.y), 0.105);
    vec3 blue = mix(vec3(0.02, 0.085, 0.24), vec3(0.62, 0.6, 0.5), star);
    diffuseColor.rgb = mix(clay, vec3(0.055, 0.045, 0.045), joint * (1.0 - tile));
    diffuseColor.rgb = mix(diffuseColor.rgb, blue, tile);
    float side = abs(gp.x) - 19.6;
    float band = step(abs(side), 1.05);
    vec2 b = vec2(fract(gp.y / 1.5) - 0.5, side / 1.5);
    float zig = abs(abs(b.x) - 0.25 - b.y * 0.35);
    vec3 trim = mix(vec3(0.02, 0.1, 0.24), vec3(0.6, 0.57, 0.46), smoothstep(0.09, 0.07, zig));
    trim = mix(trim, vec3(0.5, 0.25, 0.04), line(abs(side) - 0.9, 0.05));
    diffuseColor.rgb = mix(diffuseColor.rgb, trim, band);
    gRough = mix(0.5, 0.24, max(tile, band)) + (t1.g - 0.5) * 0.2 + joint * 0.3;
    gN = (nT.xy * 2.0 - 1.0) * 0.05 + (h - 0.5) * 0.02;`,
  forest: `
    // Tierra apisonada bajo una capa de hojas: tres vueltas de celdas con tonos distintos.
    vec3 soil = mix(vec3(0.075, 0.045, 0.026), vec3(0.17, 0.11, 0.062), t1.g);
    diffuseColor.rgb = soil * (0.7 + 0.6 * t2.r);
    for (int i = 0; i < 2; i++) {
      float k = float(i);
      float ca = cos(k * 1.9 + 0.4), sa = sin(k * 1.9 + 0.4); vec2 lp = mat2(ca, sa, -sa, ca) * gp * vec2(0.17 + 0.05 * k, 0.29 + 0.06 * k) + k * 0.37;
      float cell = texture2D(uNoise, lp).b, tone = texture2D(uNoise, lp * 0.63 + 0.2).g;
      float on = smoothstep(0.16, 0.42, cell) * smoothstep(0.42, 0.62, texture2D(uNoise, gp * 0.03 + k * 0.29).r);
      vec3 leaf = mix(vec3(0.24, 0.05, 0.022), vec3(0.46, 0.22, 0.05), smoothstep(0.3, 0.7, tone + k * 0.08));
      diffuseColor.rgb = mix(diffuseColor.rgb, leaf * (0.72 + 0.42 * cell) * (0.7 + 0.6 * t1.g), on * 0.8);
    }
    gRough = 0.88; gN = (nT.xy * 2.0 - 1.0) * 0.3 + (nT.zw * 2.0 - 1.0) * 0.12;`,
  meadow: `
    vec3 grass = mix(vec3(0.06, 0.095, 0.03), vec3(0.17, 0.18, 0.06), t2.r) * (0.55 + 0.8 * t1.g);
    diffuseColor.rgb = mix(grass, vec3(0.33, 0.13, 0.03) * (0.5 + t1.b), smoothstep(0.5, 0.75, t2.r + (t1.b - 0.5) * 0.4) * 0.6);
    gRough = 0.95; gN = (nT.xy * 2.0 - 1.0) * 0.5;`,
  ice: `
    // Hielo negro: hondura azul, grietas blancas en dos capas y nieve arrastrada por el viento.
    float deep = texture2D(uNoise, gp * 0.018 + vView2 * 0.5).r;
    vec3 body = mix(vec3(0.006, 0.026, 0.062), vec3(0.035, 0.13, 0.2), deep);
    vec2 w = (vec2(texture2D(uNoise, gp * 0.05).r, texture2D(uNoise, gp * 0.05 + 0.5).r) - 0.5) * 3.0;
    float c1 = abs(texture2D(uNoise, (gp + w) * 0.021).r - 0.5), c2 = abs(texture2D(uNoise, (gp - w) * 0.043 + 0.31 + vView2 * 0.7).r - 0.5);
    body += vec3(0.42, 0.6, 0.72) * (line(c1, 0.0016) + smoothstep(0.03, 0.0, c1) * 0.12);
    body += vec3(0.1, 0.24, 0.34) * (line(c2, 0.003) * 0.7 + smoothstep(0.035, 0.0, c2) * 0.16);
    float drift = smoothstep(0.56, 0.74, t2.r + (t1.g - 0.5) * 0.34);
    diffuseColor.rgb = mix(body, vec3(0.7, 0.76, 0.83) * (0.85 + 0.25 * t1.g), drift);
    gRough = mix(0.1 + 0.12 * t1.g, 0.85, drift); gN = (nT.xy * 2.0 - 1.0) * mix(0.018, 0.2, drift);`,
  snow: `
    diffuseColor.rgb = vec3(0.7, 0.75, 0.82) * (0.86 + 0.2 * t1.g) * (0.85 + 0.25 * t2.r);
    gRough = 0.82; gN = (nT.xy * 2.0 - 1.0) * 0.2;
    gGlow = vec3(0.55, 0.75, 1.0) * step(0.985, fract(sin(dot(floor(gp * 9.0), vec2(12.9, 78.2))) * 4375.8)) * 0.35 * smoothstep(40.0, 6.0, length(vFogRel));`,
  planks: `
    // Tarima de tablones atravesados, gastada por la humedad.
    float row = gp.y / 0.92; float r = floor(row), fy = fract(row);
    float off = fract(sin(r * 91.7) * 437.5), col = gp.x / 6.2 + off; float cid = floor(col), fx = fract(col);
    float h = fract(sin(dot(vec2(r, cid), vec2(41.3, 17.9))) * 4375.85);
    float grain = texture2D(uNoise, vec2(gp.y * 0.34 + h, gp.x * 0.035 + h * 3.0)).a;
    vec3 wood = mix(vec3(0.125, 0.1, 0.078), vec3(0.29, 0.235, 0.18), h) * (0.42 + 1.05 * grain);
    wood = mix(wood, vec3(0.085, 0.1, 0.035) * (0.6 + t1.g), smoothstep(0.55, 0.8, t2.r + (t1.g - 0.5) * 0.3) * 0.65);
    float gap = max(smoothstep(0.045, 0.02, min(fy, 1.0 - fy)), smoothstep(0.006, 0.003, min(fx, 1.0 - fx)));
    float nail = smoothstep(0.05, 0.03, length(vec2((min(fx, 1.0 - fx) - 0.025) * 6.2, (abs(fy - 0.5) - 0.28) * 0.92)));
    diffuseColor.rgb = mix(wood, vec3(0.008), gap * smoothstep(70.0, 20.0, length(vFogRel)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03), nail);
    float wet = smoothstep(0.5, 0.7, t2.g + (t2.r - 0.5));
    gRough = mix(0.78, 0.3, wet) - grain * 0.1; gN = vec2((h - 0.5) * 0.03, (grain - 0.5) * 0.12);`,
  water: `
    vec2 n1 = texture2D(uNormals, gp * 0.045 + vec2(uTimeG * 0.008, uTimeG * 0.005)).xy, n2 = texture2D(uNormals, gp * 0.11 - vec2(uTimeG * 0.011, 0.0)).xy;
    diffuseColor.rgb = mix(vec3(0.01, 0.034, 0.04), vec3(0.035, 0.06, 0.045), t2.r);
    gRough = mix(0.09, 0.5, smoothstep(15.0, 130.0, length(vFogRel))); gN = (n1 + n2 - 1.0) * 0.07 * smoothstep(110.0, 12.0, length(vFogRel));`,
  marble: `
    // Losas de mármol en damero con filete dorado y rosas de compás en el eje.
    vec2 q = gp / 2.85; vec2 id = floor(q), f = fract(q);
    float dark = mod(id.x + id.y, 2.0), h = fract(sin(dot(id, vec2(12.98, 78.23))) * 4375.85);
    vec2 vp = gp * 0.05 + h * 7.0;
    float vein = abs(texture2D(uNoise, vp + (texture2D(uNoise, vp * 2.0).rg - 0.5) * 0.3).r - 0.5);
    vec3 stone = mix(vec3(0.6, 0.56, 0.49), vec3(0.2, 0.235, 0.27), dark) * (0.86 + 0.2 * h);
    stone *= 0.82 + 0.3 * smoothstep(0.0, 0.09, vein);
    vec2 e = min(f, 1.0 - f) * 2.85;
    float joint = line(min(e.x, e.y), 0.02);
    diffuseColor.rgb = mix(stone, vec3(0.42, 0.27, 0.1), joint * 0.8);
    vec2 rp = vec2(gp.x, mod(gp.y + 11.4, 22.8) - 11.4); float rr = length(rp), ra = atan(rp.y, rp.x);
    float petal = abs(rr - 5.1 - 0.9 * cos(ra * 12.0));
    float rose = max(max(line(rr - 7.0, 0.05), line(rr - 3.2, 0.04)), line(petal, 0.05));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.31, 0.1), rose * 0.85);
    gRough = 0.3 + 0.18 * t1.g; gN = vec2(h - 0.5, fract(h * 7.0) - 0.5) * 0.012;`,
  sand: `
    vec2 rw = gp + (vec2(t2.r, t2.a) - 0.5) * 9.0;
    float ripple = sin(rw.y * 5.2 + sin(rw.x * 0.55) * 1.8);
    diffuseColor.rgb = mix(vec3(0.36, 0.17, 0.085), vec3(0.6, 0.35, 0.19), t2.r) * (0.75 + 0.4 * t1.g) * (0.94 + 0.09 * ripple);
    float stone = smoothstep(0.7, 0.8, t1.b) * smoothstep(0.55, 0.7, t2.g + t2.r * 0.3);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.12, 0.07), stone * 0.7);
    gRough = 0.92; gN = vec2(0.0, cos(rw.y * 5.2 + sin(rw.x * 0.55) * 1.8) * 0.16 * smoothstep(48.0, 14.0, length(vFogRel))) + (nT.xy * 2.0 - 1.0) * 0.16;`,
};

export function groundMaterial(kind: GroundKind): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, metalness: 0 });
  const { noise, normals } = noiseTextures();
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoise: { value: noise }, uNormals: { value: normals }, uPulse: PULSE, uPulseColor: PULSE_COLOR, uTimeG: TIME });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vG;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvG = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2D uNoise; uniform sampler2D uNormals; uniform vec4 uPulse; uniform vec3 uPulseColor; uniform float uTimeG;
        varying vec3 vG; float gRough = 0.8; vec2 gN = vec2(0.0); vec3 gGlow = vec3(0.0);
        // Filete que no hierve a lo lejos: nunca es más fino que un píxel, pero pierde fuerza.
        float line(float d, float w) { float f = fwidth(d) + 1e-5; return (1.0 - smoothstep(w, w + f, abs(d))) * min(1.0, 1.6 * w / f + 0.12); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec2 gp = vG.xz; vec4 t1 = texture2D(uNoise, gp * 0.11), t2 = texture2D(uNoise, gp * 0.013 + 0.37), nT = texture2D(uNormals, gp * 0.16);
        vec2 vView2 = normalize(vFogRel).xz * 0.02;
        ${PAINT[kind]}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(gRough, 0.05, 1.0);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(gN.x, 0.0, gN.y, 0.0)).xyz);")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float pd = distance(gp, uPulse.xy) - uPulse.z;
        totalEmissiveRadiance += gGlow + uPulseColor * uPulse.w * (exp(-pd * pd * 1.1) + 0.16 * step(pd, 0.0) * exp(pd * 0.22));`);
  };
  m.customProgramCacheKey = () => `suelo-${kind}`;
  return m;
}

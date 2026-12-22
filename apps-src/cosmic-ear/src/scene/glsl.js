// Ruido compartido por los horneados (cielo, mundos, rocas). Solo se usa al hornear: en cada cuadro
// los sombreadores leen las texturas ya hechas.

// uZero siempre vale 0: impide que el compilador de Windows desenrolle los ciclos (tardaba decenas de segundos).
export const NOISE = /* glsl */`
uniform int uZero;
vec3 h33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0;
}
float h13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) {
    vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return 1.25 * mix(mix(mix(dot(h33(i), f), dot(h33(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                   mix(dot(h33(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(h33(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(h33(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(h33(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                   mix(dot(h33(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(h33(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
}
float fbm(vec3 p, int o) { float a = 0.5, s = 0.0; for (int i = uZero; i < o + uZero; i++) { s += a * gn(p); p = p.yzx * 2.02 + 11.7; a *= 0.5; } return s; }
float ridge(vec3 p, int o) { float a = 0.5, s = 0.0, w = 1.0; for (int i = uZero; i < o + uZero; i++) { float r = 1.0 - abs(gn(p)) * 1.6; r *= r; s += a * r * w; w = clamp(r * 1.4, 0.0, 1.0); p = p.zxy * 2.07 + 5.3; a *= 0.5; } return s; }
vec3 warp(vec3 p, int o) { vec3 r = vec3(0.0); for (int i = uZero; i < 3 + uZero; i++) r[i] = fbm(p + float(i) * 31.4, o); return r; }
vec2 worley(vec3 p) {
    vec3 i = floor(p), f = fract(p); vec2 d = vec2(9.0);
    for (int k = uZero; k < 27 + uZero; k++) {
        vec3 g = vec3(k % 3, (k / 3) % 3, k / 9) - 1.0, r = g + h33(i + g) * 0.5 + 0.5 - f; float l = dot(r, r);
        if (l < d.x) { d.y = d.x; d.x = l; } else if (l < d.y) d.y = l;
    }
    return sqrt(d);
}`;

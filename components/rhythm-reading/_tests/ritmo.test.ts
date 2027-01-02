import { describe, expect, it } from "vitest";
import { ETAPAS, etapaDe } from "../_lib/etapas";
import { compasLleno, fichasDe, generar, generarHueco, mismoSonido, patronPulso } from "../_lib/generador";
import { evaluar, evaluarPulso, ventanaDe } from "../_lib/evaluacion";
import type { Toque } from "../_lib/evaluacion";
import { duracionDe, esSilencio, firmaDe, largoCelula, leerPatron, PULSO, sonidosDe } from "../_lib/tipos";
import type { Patron } from "../_lib/tipos";
import { ajustePara, conFallos, conPaso, leerProgreso, superada, VACIO } from "../_lib/progreso";

const N = 400;
const conNotas = ETAPAS.slice(1);
const perfecto = (p: Patron, bpm: number, inicio = 0): Toque[] => {
  const u = 60000 / bpm / PULSO;
  return sonidosDe(p).map((s) => ({ t: inicio + s.inicio * u, fin: inicio + (s.inicio + s.duracion) * u - 30 }));
};

describe("las 12 etapas", () => {
  it("cada célula llena pulsos completos y el repaso ya se enseñó antes", () => {
    const vistas = new Set<string>();
    for (const e of ETAPAS) {
      for (const c of e.repaso) expect(vistas, `etapa ${e.n}: ${c}`).toContain(c);
      for (const c of e.nuevas) { expect(largoCelula(c) % PULSO).toBe(0); vistas.add(c); }
    }
    expect(ETAPAS.map((e) => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  for (const e of conNotas) it(`etapa ${e.n}: patrones llenos, legibles y con la novedad`, () => {
    const usadas = new Set<string>();
    for (const largo of [1, 2, 4, 8]) for (let s = 1; s <= N; s++) {
      const p = generar(s, e, largo);
      expect(p.compases).toHaveLength(largo);
      for (const c of p.compases) {
        expect(compasLleno(c, p.compas)).toBe(true);
        let t = 0;
        for (const ev of c) {
          const d = duracionDe(ev.figura);
          // Una nota que cruza el pulso solo puede venir de la síncopa enseñada.
          if (t % PULSO && Math.floor(t / PULSO) !== Math.floor((t + d - 1) / PULSO)) expect(ev.celula).toBe("8 q 8");
          t += d;
        }
      }
      const celulas = p.compases.flat().map((x) => x.celula);
      celulas.forEach((c) => usadas.add(c));
      if (!(e.n === 4 && p.compas === "2/4")) expect(celulas.some((c) => e.nuevas.includes(c))).toBe(true);
      if (largo > 1) expect(sonidosDe(p).length).toBeGreaterThan(largo);
    }
    for (const c of [...e.nuevas, ...e.repaso]) expect(usadas, c).toContain(c);
  });

  it("es determinista y evita repetir los recientes", () => {
    const e = etapaDe(5);
    expect(generar(9, e, 2)).toEqual(generar(9, e, 2));
    const vistos: string[] = [];
    for (let i = 0; i < 6; i++) vistos.push(firmaDe(generar(9, e, 2, {}, vistos)));
    expect(new Set(vistos).size).toBe(6);
  });

  it("las células que fallan vuelven más", () => {
    const cuenta = (f: Record<string, number>) => Array.from({ length: N }, (_, s) => generar(s + 1, etapaDe(10), 4, f))
      .flatMap((p) => p.compases.flat()).filter((e) => e.celula === "16 16 8").length;
    expect(cuenta({ "16 16 8": 6 })).toBeGreaterThan(cuenta({}) * 1.3);
  });
});

describe("evaluación", () => {
  for (const e of conNotas) it(`etapa ${e.n}: tocar bien aprueba y aporrear nunca`, () => {
    for (let s = 1; s <= N; s++) {
      const p = generar(s, e, 2);
      const o = { inicioMs: 1000, bpm: e.bpm, sostener: e.sostener };
      expect(evaluar(p, perfecto(p, e.bpm, 1000), o).score).toBe(100);
      const fin = 1000 + p.compases.length * 4 * (60000 / e.bpm);
      for (const cada of [60, 110, 150]) {
        const mazo: Toque[] = [];
        for (let t = 1000; t < fin; t += cada) mazo.push({ t, fin: t + 30 });
        expect(evaluar(p, mazo, o).aprobado, `${firmaDe(p)} cada ${cada}`).toBe(false);
      }
    }
  });

  it("marca adelantada, atrasada, omitida y de más en silencio", () => {
    const p = leerPatron("4/4", "q q q q | q q qr q");
    const t = perfecto(p, 60);
    t[0].t -= 200; t[1].t += 200; t.splice(2, 1);
    t.push({ t: 6100, fin: 6150 });
    const r = evaluar(p, t, { inicioMs: 0, bpm: 60 });
    expect(r.notas.slice(0, 4).map((n) => n.estado)).toEqual(["temprano", "tarde", "omitida", "bien"]);
    expect(r.extras).toEqual([{ ms: 6100, enSilencio: true }]);
    expect(r.aprobado).toBe(false);
  });

  it("en notas sostenidas distingue la que se suelta antes y la que invade el silencio", () => {
    const p = leerPatron("4/4", "h q qr | w");
    const t = perfecto(p, 60);
    t[0].fin = 400; t[1].fin = 3900;
    expect(evaluar(p, t, { inicioMs: 0, bpm: 60, sostener: true }).notas.map((n) => n.estado)).toEqual(["corta", "larga", "bien"]);
    expect(evaluar(p, t, { inicioMs: 0, bpm: 60 }).score).toBe(100);
  });

  it("acepta el primer toque adelantado y el último dieciseisavo atrasado", () => {
    const p = leerPatron("2/4", "q 16 16 16 16");
    const t = perfecto(p, 60);
    t[0].t -= 100; t[4].t += 100;
    expect(evaluar(p, t, { inicioMs: 0, bpm: 60 }).score).toBe(100);
    expect(ventanaDe(p, 60)).toBeCloseTo(112.5);
  });

  it("la etapa 1 descuenta el retraso del equipo, pero no el pulso irregular", () => {
    const { patron } = patronPulso();
    const lento = perfecto(patron, 72).map((q) => ({ t: q.t + 220 }));
    expect(evaluarPulso(patron, lento, { inicioMs: 0, bpm: 72 })).toMatchObject({ ajusteMs: 220, resultado: { score: 100 } });
    const irregular = lento.map((q, i) => ({ t: q.t + (i % 2 ? 190 : -190) }));
    expect(evaluarPulso(patron, irregular, { inicioMs: 0, bpm: 72 }).resultado.aprobado).toBe(false);
  });
});

describe("completa y dictado", () => {
  for (const e of conNotas) it(`etapa ${e.n}: una sola respuesta llena el compás y el dictado se puede escribir`, () => {
    for (let s = 1; s <= N; s++) {
      const h = generarHueco(s, e);
      const falta = duracionDe(h.respuesta);
      expect(h.opciones.length).toBeGreaterThanOrEqual(3);
      expect(h.opciones.filter((o) => duracionDe(o) === falta)).toEqual([h.respuesta]);
      expect(new Set(h.opciones.map((o) => esSilencio(o))).size).toBe(1);
      const p = generar(s, e, 2);
      const fichas = fichasDe(e, p.compas);
      for (const ev of p.compases.flat()) expect(fichas).toContain(ev.celula);
    }
  });

  it("acepta otra escritura solo si suena igual", () => {
    const punto = leerPatron("2/4", "qd 8");
    expect(mismoSonido(punto, leerPatron("2/4", "q~ 8 8"), true)).toBe(true);
    expect(mismoSonido(punto, leerPatron("2/4", "q 8r 8"), false)).toBe(true);
    expect(mismoSonido(punto, leerPatron("2/4", "q 8r 8"), true)).toBe(false);
    expect(mismoSonido(punto, leerPatron("2/4", "q 8 8"), false)).toBe(false);
  });
});

describe("progreso", () => {
  it("ignora datos dañados o ajenos", () => {
    expect(leerProgreso("{")).toEqual(VACIO);
    const bt = leerProgreso(JSON.stringify({ ajusteMs: 30, ajusteLat: 280 }));
    expect([ajustePara(bt, 290), ajustePara(bt, 20), ajustePara(leerProgreso('{"ajusteMs":180}'), 20)]).toEqual([30, 0, 0]);
    expect(leerProgreso(JSON.stringify({ etapa: 99, pasos: { 2: ["lee", "x"], 40: ["lee"] }, fallos: { q: 3, zz: 2, h: "9" }, ajusteMs: 9999 })))
      .toEqual({ etapa: 1, pasos: { 2: ["lee"] }, retos: {}, fallos: { q: 3 }, ajusteMs: 0 });
  });
  it("pide lectura y dictado para superar una etapa", () => {
    const p = conPaso(VACIO, 2, "lee");
    expect(superada(p, 2)).toBe(false);
    expect(superada(conPaso(p, 2, "dictado"), 2)).toBe(true);
    expect(superada(conPaso(VACIO, 1, "lee"), 1)).toBe(true);
  });
  it("suma las células falladas y las olvida al dominarlas", () => {
    const patron = leerPatron("2/4", "8 8 8 8");
    const o = { inicioMs: 0, bpm: 60 };
    const mal = conFallos(VACIO, evaluar(patron, [], o));
    expect(Object.values(mal.fallos)).toEqual([2]);
    const bien = evaluar(patron, perfecto(patron, 60), o);
    expect(conFallos(conFallos(mal, bien), bien).fallos).toEqual({});
  });
});

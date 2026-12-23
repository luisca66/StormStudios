import { useCallback, useEffect, useRef, useState } from "react";
import { AUDIO_ASSETS, AUDIO_BASE_URL } from "@/data/apps/memoria-data";

type Effect = keyof typeof AUDIO_ASSETS.effects;

/** Efectos cortos; se crean la primera vez que suenan. */
export function useSfx() {
  const sounds = useRef(new Map<Effect, HTMLAudioElement>());
  return useCallback((effect: Effect) => {
    let audio = sounds.current.get(effect);
    if (!audio) {
      audio = new Audio(`${AUDIO_BASE_URL}/${AUDIO_ASSETS.effects[effect]}`);
      sounds.current.set(effect, audio);
    }
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);
}

/** Música de fondo: una pista al azar por partida, en bucle. */
export function useMusic() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState(false);
  // Solo es verdad entre el primer gesto de la partida y su final.
  const playing = useRef(false);

  const stop = useCallback(() => {
    playing.current = false;
    audio.current?.pause();
    audio.current = null;
  }, []);

  const ensure = useCallback((silent: boolean) => {
    playing.current = true;
    if (silent || audio.current) return;
    const track = AUDIO_ASSETS.tracks[Math.floor(Math.random() * AUDIO_ASSETS.tracks.length)];
    const next = new Audio(`${AUDIO_BASE_URL}/${AUDIO_ASSETS.musicPath}/${track}.mp3`);
    next.loop = true;
    audio.current = next;
    next.play().catch(() => {});
  }, []);

  const start = useCallback(() => ensure(muted), [ensure, muted]);

  const toggle = useCallback(() => {
    const next = !muted;
    setMuted(next);
    if (audio.current) audio.current.muted = next;
    else if (!next && playing.current) ensure(false);
  }, [ensure, muted]);

  useEffect(() => stop, [stop]);
  return { muted, start, stop, toggle };
}

/** Temporizadores que se cancelan al reiniciar o al salir de la pestaña. */
export function useTimeouts() {
  const ids = useRef(new Set<number>());
  const clear = useCallback(() => {
    ids.current.forEach((id) => window.clearTimeout(id));
    ids.current.clear();
  }, []);
  const later = useCallback((action: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      ids.current.delete(id);
      action();
    }, ms);
    ids.current.add(id);
  }, []);
  useEffect(() => clear, [clear]);
  return { later, clear };
}

/**
 * Cuenta regresiva por hora de término; avisa una sola vez al llegar a cero.
 * Si `onEnd` devuelve segundos, encadena otra cuenta.
 */
export function useCountdown(onEnd: () => number | void) {
  const [left, setLeft] = useState(0);
  const interval = useRef<number | undefined>(undefined);
  const latest = useRef(onEnd);
  useEffect(() => {
    latest.current = onEnd;
  });

  const stop = useCallback(() => {
    window.clearInterval(interval.current);
    interval.current = undefined;
  }, []);

  const start = useCallback(function run(seconds: number) {
    stop();
    const deadline = performance.now() + seconds * 1000;
    setLeft(seconds);
    interval.current = window.setInterval(() => {
      const remaining = Math.max(0, (deadline - performance.now()) / 1000);
      setLeft(remaining);
      if (remaining > 0) return;
      stop();
      const next = latest.current();
      if (next) run(next);
    }, 100);
  }, [stop]);

  useEffect(() => stop, [stop]);
  return { left, start, stop };
}

export function formatTime(totalSeconds: number) {
  const whole = Math.ceil(totalSeconds);
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}

import type { Palace, PalaceLight, PalaceView, RoomRect } from "./scene/palace";

/**
 * Puente entre React y el palacio 3D. Recuerda lo último que se pidió, así que
 * da igual si la escena termina de cargar antes o después que la interfaz, y si
 * el navegador no tiene WebGL todas las llamadas quedan en nada.
 */
export class Stage {
  private palace: Palace | null = null;
  private view: PalaceView = { place: "palace" };
  private light: PalaceLight = 0.4;
  private done: number[] = [];
  private paused = false;
  private roomsListener: ((rects: RoomRect[]) => void) | null = null;
  private rects: RoomRect[] = [];

  attach(palace: Palace) {
    this.palace = palace;
    palace.setView(this.view, true);
    palace.setLight(this.light);
    palace.setDone(this.done);
    palace.setPaused(this.paused);
  }

  detach() {
    this.palace = null;
  }

  show(view: PalaceView, light: PalaceLight) {
    this.view = view;
    this.light = light;
    this.palace?.setView(view);
    this.palace?.setLight(light);
  }

  setLight(light: PalaceLight) {
    this.light = light;
    this.palace?.setLight(light);
  }

  setDone(indices: number[]) {
    this.done = indices;
    this.palace?.setDone(indices);
  }

  setHover(index: number | null) {
    this.palace?.setHover(index);
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.palace?.setPaused(paused);
  }

  petals() {
    this.palace?.petals();
  }

  handleRooms = (rects: RoomRect[]) => {
    this.rects = rects;
    this.roomsListener?.(rects);
  };

  onRooms(listener: (rects: RoomRect[]) => void) {
    this.roomsListener = listener;
    if (this.rects.length) listener(this.rects);
    return () => {
      if (this.roomsListener === listener) this.roomsListener = null;
    };
  }
}

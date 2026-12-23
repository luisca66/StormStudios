import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource/vt323/latin-400.css';
import './style.css';
import { Game } from './ui/Game';

const game = new Game();
// Solo en desarrollo: permite saltar de sector al revisar el juego.
if (import.meta.env.DEV) Object.assign(window, { game });

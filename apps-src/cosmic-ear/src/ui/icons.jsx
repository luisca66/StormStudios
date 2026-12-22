// Iconos SVG de la interfaz.

import React from "react";

const Svg = ({ size = 18, children }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
export const IconMic = () => <Svg><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"/></Svg>;
export const IconExit = () => <Svg size={16}><path d="M9 20.5H4.5v-17H9M15.5 16.5 20 12l-4.5-4.5M20 12H9.5"/></Svg>;
export const IconFull = ({ on }) => <Svg size={16}><path d={on ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"}/></Svg>;
export const IconRepeat = () => <Svg size={16}><path d="M4 12a8 8 0 0 1 13.700-5.600L20 8.700M20 4v4.700h-4.700M20 12a8 8 0 0 1-13.700 5.600L4 15.300M4 20v-4.700h4.700"/></Svg>;
export const IconSpeaker = ({ off }) => <Svg size={17}><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>{off ? <path d="m16 9.500 5 5M21 9.500l-5 5"/> : <path d="M15.500 9a4.500 4.500 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11"/>}</Svg>;
export const IconClose = () => <Svg size={16}><path d="m6 6 12 12M18 6 6 18"/></Svg>;

// Un dibujo mínimo por instrumento.
const GLYPHS = {
    Piano: <><path d="M4 6h16v12H4zM9.3 6v7.5M14.7 6v7.5M8 6v5.5h2.6V6M13.4 6v5.5H16V6"/></>,
    Cello: <><path d="M12 2.5v6M10.6 3.2h2.8M9 9.5c0-1.3 1.2-2 3-2s3 .7 3 2-1 1.7-1 3 2.6 2 2.6 4.6-2 3.9-4.6 3.9-4.6-1.3-4.6-3.9S10 13.800 10 12.500s-1-1.700-1-3ZM12 21v1.500M10 15.500v2M14 15.500v2"/></>,
    Corno: <><circle cx="10.500" cy="10.500" r="6.500"/><circle cx="10.500" cy="10.500" r="3.200"/><path d="M15.500 14.800c1 1.500 2 2.300 5 2.700M14.200 16c.8 1.600 1 3 .8 5.500M20.500 17.500 15 21.500"/></>,
    Coro: <><path d="M5 9c2.300-2.500 4.700-2.500 7 0s4.700 2.500 7 0M5 14c2.300-2.500 4.700-2.500 7 0s4.700 2.500 7 0M5 19c2.300-2.500 4.700-2.500 7 0s4.700 2.500 7 0"/></>,
    Fagot: <><path d="M14 2.500v14.500a2.500 2.500 0 0 1-5 0V9M14 6.500h2.500M9 9 5.500 6.500M14 10h2M14 13.500h2M12.700 2.500h2.600"/></>,
    random: <><path d="M12 3.500v2.500M12 18v2.500M3.500 12H6M18 12h2.500M6 6l1.800 1.800M16.200 16.200 18 18M6 18l1.800-1.800M16.200 7.800 18 6"/><circle cx="12" cy="12" r="2.600"/></>,
};
export const InstrumentGlyph = ({ name }) => <Svg size={26}>{GLYPHS[name]}</Svg>;

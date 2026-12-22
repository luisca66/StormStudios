// Pantallas: menú, instrumentos de vuelo, canto y final. Solo dibujan; la lógica está en main.jsx.

import React, { useEffect, useState } from "react";
import { INSTRUMENT_OPTIONS, instrumentLabel } from "../config.js";
import { t } from "../i18n.js";
import { fullscreenSupported, isFullscreen, onFullscreenChange, toggleFullscreen } from "./fullscreen.js";
import { IconClose, IconExit, IconFull, IconMic, IconRepeat, IconSpeaker, InstrumentGlyph } from "./icons.jsx";

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function FullscreenButton() {
    const [on, setOn] = useState(isFullscreen);
    useEffect(() => {
        const key = (e) => { if (e.key.toLowerCase() === 'f' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFullscreen(); };
        window.addEventListener('keydown', key);
        const off = onFullscreenChange(() => setOn(isFullscreen()));
        return () => { window.removeEventListener('keydown', key); off(); };
    }, []);
    if (!fullscreenSupported()) return null;
    return <button type="button" className="ghost" onClick={(e) => { e.currentTarget.blur(); toggleFullscreen(); }}><IconFull on={on} />{on ? t.exitFullscreen : t.fullscreen}</button>;
}

export function Menu({ worldsReady, soundsReady, progress, micReady, micError, instrument, moons, minutes, onInstrument, onMoons, onMinutes, onMic, onStart }) {
    const ready = worldsReady && soundsReady;
    return (
        <main className={`menu ${worldsReady ? 'in' : ''}`}>
            <div className="corner"><FullscreenButton /></div>
            <div className="menu-col">
                <header>
                    <p className="menu-sub">{t.subtitle}</p>
                    <h1>Cosmic Ear</h1>
                    <p className="menu-intro">{t.intro}</p>
                </header>

                <fieldset>
                    <legend>{t.instrument}</legend>
                    <div className="instruments">
                        {INSTRUMENT_OPTIONS.map((name) => (
                            <button key={name} type="button" aria-pressed={instrument === name} onClick={() => onInstrument(name)}>
                                <InstrumentGlyph name={name} /><span>{instrumentLabel(name)}</span>
                            </button>
                        ))}
                    </div>
                </fieldset>

                <div className="menu-row">
                    <fieldset>
                        <legend>{t.moonCount}</legend>
                        <div className="moons">
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                <button key={n} type="button" aria-pressed={moons === n} className={n <= moons ? 'lit' : ''} onClick={() => onMoons(n)}><span>{n}</span></button>
                            ))}
                        </div>
                        <p className="hint">{t.moonHint(moons)}</p>
                    </fieldset>
                    <fieldset>
                        <legend>{t.missionDuration}</legend>
                        <div className="stepper">
                            <button type="button" aria-label={t.less} disabled={minutes <= 3} onClick={() => onMinutes(Math.max(3, minutes - 1))}>−</button>
                            <output>{minutes}<small>{t.minutes}</small></output>
                            <button type="button" aria-label={t.more} onClick={() => onMinutes(minutes + 1)}>+</button>
                        </div>
                    </fieldset>
                </div>

                <div className="launch">
                    {!ready ? (
                        <div className="loading" role="status">
                            <span>{worldsReady ? t.loadingSounds : t.loadingWorlds}</span><span>{progress}%</span>
                            <i style={{ transform: `scaleX(${progress / 100})` }} />
                        </div>
                    ) : micReady ? (
                        <button type="button" className="primary" onClick={onStart}>{t.startMission}</button>
                    ) : (
                        <button type="button" className="primary" onClick={onMic}><IconMic />{t.enableMicrophone}</button>
                    )}
                    <p className={micError ? 'hint error' : 'hint'} role={micError ? 'alert' : undefined}>{micError || (micReady ? t.micActive : t.micHint)}</p>
                </div>
                <p className="credit">{t.developedBy} Luis Cárdenas {t.forLabel} <a href="https://www.stormstudios.com.mx" target="_blank" rel="noopener noreferrer">Storm Studios Learning</a></p>
            </div>
        </main>
    );
}

export function FlightHud({ score, timeLeft, awake, near, speed, singing, notice, onExit, markerRef }) {
    return (
        <div className="hud">
            <div className="hud-top">
                <div className="hud-actions"><button type="button" className="ghost" onClick={onExit}><IconExit />{t.exit}</button><FullscreenButton /></div>
                <dl>
                    <div><dt>{t.score}</dt><dd>{score}</dd></div>
                    <div className={timeLeft <= 30 ? 'time urgent' : 'time'}><dt>{t.time}</dt><dd>{clock(timeLeft)}</dd></div>
                    <div><dt>{t.worlds}</dt><dd>{awake}</dd></div>
                </dl>
            </div>

            <div className="marker" ref={markerRef}>
                <i className="reticle" /><i className="arrow" />
                {near && !singing && (
                    <div className="marker-tag">
                        <strong>{near.name}</strong>
                        <span>{near.distance} · {t.moonsLeft(near.notes - near.solved)}</span>
                        <em>{near.close ? t.close : near.auto ? t.auto : t.far}</em>
                    </div>
                )}
            </div>

            {notice && <p className="notice" role="status">{notice}</p>}

            {!singing && (
                <div className="hud-bottom">
                    <div className="speed" aria-label={`${t.speed} ${speed}%`}><i style={{ transform: `scaleX(${speed / 100})` }} /></div>
                    <ul className="keys">
                        <li><kbd>WASD</kbd>{t.direction}</li><li><kbd>Q E</kbd>{t.roll}</li><li><kbd>{t.spaceKey}</kbd>{t.accelerate}</li><li><kbd>Shift</kbd>{t.turbo}</li><li><kbd>{t.click}</kbd>{t.travel}</li>
                    </ul>
                </div>
            )}
        </div>
    );
}

// Sin letras ni aguja a propósito: es entrenamiento auditivo puro.
export function SingPanel({ planet, statuses, current, phase, matching, hold, volume, elapsed, points, muted, onMute, onReplay, onLeave }) {
    const total = planet.notes.length, audible = total - muted.length, listening = phase === 'listening';
    const title = phase === 'playing' ? (total === 1 ? t.listenNote : t.listenPrompt) : phase === 'success' ? t.completedPrompt : matching ? t.holdPrompt : t.singPrompt(current + 1, total);
    return (
        <section className={`sing ${phase} ${matching ? 'match' : ''}`}>
            <p className="sing-world">{planet.name}<span>{clock(elapsed)}</span></p>
            <h2 role="status" aria-live="polite">{title}</h2>
            {phase === 'success' ? <p className="points">+{points}</p> : (
                <ol className="sing-moons">
                    {planet.notes.map((_, i) => (
                        <li key={i} className={statuses[i] === 'correct' ? 'done' : listening && i === current ? 'now' : ''} style={listening && i === current ? { '--hold': hold } : undefined}><span>{i + 1}</span>
                            {total > 1 && <button type="button" aria-pressed={muted.includes(i)} aria-label={t.muteMoon(i + 1)} title={(muted.includes(i) ? t.unmuteMoon : t.muteMoon)(i + 1)} onClick={() => onMute(i)}><IconSpeaker off={muted.includes(i)} /></button>}
                        </li>
                    ))}
                </ol>
            )}
            <div className="voice" aria-hidden="true"><i style={{ transform: `scaleX(${listening ? Math.min(1, volume / 70) : 0})` }} /></div>
            {phase !== 'success' && (
                <div className="sing-actions">
                    <button type="button" className="ghost" disabled={audible === 0} onClick={onReplay}><IconRepeat />{total === 1 ? t.replayNote : audible === total ? t.replayChord : t.replaySome(audible, total)}<kbd>R</kbd></button>
                    <button type="button" className="ghost" onClick={onLeave}><IconClose />{t.leave}</button>
                </div>
            )}
        </section>
    );
}

export function EndScreen({ score, awake, notes, minutes, onAgain }) {
    // El veredicto mide ritmo de notas acertadas por minuto: vale para cualquier número de lunas.
    const pace = notes / Math.max(1, minutes), level = pace >= 5 ? 3 : pace >= 3 ? 2 : pace >= 1 ? 1 : 0;
    return (
        <section className="end">
            <h2>{t.timeUp}</h2>
            <p className="end-verdict">{t.verdict[level]}</p>
            <dl>
                <div><dt>{t.worldsAwake}</dt><dd>{awake}</dd></div>
                <div><dt>{t.notesSung}</dt><dd>{notes}</dd></div>
                <div><dt>{t.finalScore}</dt><dd>{score}</dd></div>
            </dl>
            <button type="button" className="primary" onClick={onAgain}>{t.newMission}</button>
        </section>
    );
}

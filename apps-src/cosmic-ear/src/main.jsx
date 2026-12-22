import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { NOTE_HUSH_MS, NOTE_REPLAY_MS, TUNER_LISTENING_DELAY_MS } from "./config.js";
import { t } from "./i18n.js";
import { PitchTrackerV2 } from "./pitch/pitch-tracker.js";
import { SoundBank } from "./audio/sound-bank.js";
import { Microphone } from "./audio/microphone.js";
import { Stage } from "./scene/stage.js";
import { EndScreen, FlightHud, Menu, SingPanel } from "./ui/screens.jsx";

function App() {
    const [gameState, setGameState] = useState('intro');
    const [numMoons, setNumMoons] = useState(2);
    const [selectedInstrument, setSelectedInstrument] = useState('Piano');
    const [gameDuration, setGameDuration] = useState(5); // Duración en minutos (3+)
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);
    const [micReady, setMicReady] = useState(false);
    const [micError, setMicError] = useState(null);
    const [score, setScore] = useState(0);
    const [nearestPlanet, setNearestPlanet] = useState(null);
    const [worldsReady, setWorldsReady] = useState(false);
    const [awakeCount, setAwakeCount] = useState(0);
    const [notesSung, setNotesSung] = useState(0);
    const [notice, setNotice] = useState(null);
    const [speed, setSpeed] = useState(0);
    const [tunerActive, setTunerActive] = useState(false);
    const [activePlanet, setActivePlanet] = useState(null);
    const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
    const [noteStatuses, setNoteStatuses] = useState([]);
    const [inputVolume, setInputVolume] = useState(0);
    const [isMatching, setIsMatching] = useState(false);
    const [holdProgress, setHoldProgress] = useState(0);
    const [tunerPhase, setTunerPhase] = useState('playing');
    const [muted, setMuted] = useState([]);   // lunas que no suenan al repetir el acorde
    const [earned, setEarned] = useState(0);
    const [gameTimeLeft, setGameTimeLeft] = useState(5 * 60); // Ahora usa gameDuration
    const [gameOver, setGameOver] = useState(false);
    const [planetTimeElapsed, setPlanetTimeElapsed] = useState(0); // Cronómetro que cuenta hacia adelante

    const mountRef = useRef(null);
    const markerRef = useRef(null);
    const levelRef = useRef(0);
    const stageRef = useRef(null);
    const soundsRef = useRef(new SoundBank());
    const micRef = useRef(new Microphone());
    const pitchTrackerRef = useRef(new PitchTrackerV2());
    const pitchPollRef = useRef(null);
    const activeWorldRef = useRef(null);
    const tunerListeningTimeoutRef = useRef(null);
    // La escena se crea una vez por misión: lee el afinador por referencia, no por estado.
    const tunerActiveRef = useRef(false);
    useEffect(() => { tunerActiveRef.current = tunerActive; }, [tunerActive]);

    useEffect(() => {
        soundsRef.current.preload(setLoadingProgress).then(() => setIsLoaded(true));
    }, []);

    const requestMicPermission = async () => {
        try {
            setMicError(null);
            const ctx = await soundsRef.current.context();
            await micRef.current.open(ctx, (frame) => {
                pitchTrackerRef.current.handleFrame(frame);
                levelRef.current = Math.min(100, Math.max(0, frame.rms * 800));
            });

            if (pitchPollRef.current) clearInterval(pitchPollRef.current);
            pitchPollRef.current = setInterval(() => {
                const state = pitchTrackerRef.current.getState();
                setIsMatching(state.isOnPitch);
                setHoldProgress(state.holdProgress);
                setInputVolume(Math.round(levelRef.current));
                // La escena dibuja la voz: solo volumen y acierto, nunca si va alta o baja.
                const stage = stageRef.current;
                if (stage) Object.assign(stage.voice, { level: Math.min(1, levelRef.current / 60), match: state.isOnPitch ? 1 : 0, hold: state.holdProgress });
            }, 50);

            console.info('[Mic] Cosmic Ear afinador v2 activo — hold 1.5s, gracia 0.25s, mediana 5 frames');
            setMicReady(true);
        } catch (err) {
            setMicError(err.name === 'NotAllowedError' ? t.micPermissionDenied : t.micError);
        }
    };

    const exitGameRef = useRef(null);
    const gameStateRef = useRef('intro');
    gameStateRef.current = gameState;
    const releaseMicrophone = () => {
        if (pitchPollRef.current) {
            clearInterval(pitchPollRef.current);
            pitchPollRef.current = null;
        }
        pitchTrackerRef.current.stop();
        micRef.current.close();
        setMicReady(false);
    };

    useEffect(() => {
        const handleVisibility = () => {
            if (document.hidden) exitGameRef.current?.();
        };
        const handleLeave = () => releaseMicrophone();
        document.addEventListener('visibilitychange', handleVisibility);
        window.addEventListener('pagehide', handleLeave);
        window.addEventListener('beforeunload', handleLeave);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibility);
            window.removeEventListener('pagehide', handleLeave);
            window.removeEventListener('beforeunload', handleLeave);
            releaseMicrophone();
        };
    }, []);

    // Game timer countdown
    useEffect(() => {
        if (gameState !== 'playing' || gameOver) return;

        const timer = setInterval(() => {
            setGameTimeLeft(prev => {
                if (prev <= 1) {
                    setGameOver(true);
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [gameState, gameOver]);

    // Fin del tiempo: la escena pasa a la vista final y se apagan el canto y el micrófono.
    useEffect(() => {
        if (!gameOver) return;
        if (tunerListeningTimeoutRef.current) clearTimeout(tunerListeningTimeoutRef.current);
        pitchTrackerRef.current.stop();
        activeWorldRef.current = null;
        setTunerActive(false);
        setActivePlanet(null);
        soundsRef.current.stopEngines();
        stageRef.current?.finish();
    }, [gameOver]);

    // Planet timer - counts UP from 0 to measure how long player takes
    useEffect(() => {
        if (!tunerActive) {
            setPlanetTimeElapsed(0);
            return;
        }

        const startTime = Date.now();
        const timer = setInterval(() => {
            setPlanetTimeElapsed(Math.floor((Date.now() - startTime) / 1000));
        }, 100); // Update every 100ms for smooth display

        return () => clearInterval(timer);
    }, [tunerActive]);

    const calculatePlanetScore = (numNotes, startTime) => {
        // Calcular tiempo transcurrido con mínimo de 0.5 segundos
        let timeElapsed = (Date.now() - startTime) / 1000; // segundos
        timeElapsed = Math.max(0.5, timeElapsed);

        // Multiplicadores según número de notas
        const multipliers = { 1: 1.0, 2: 1.5, 3: 2.5, 4: 4.0, 5: 6.0, 6: 9.0 };
        const multiplier = multipliers[numNotes] || 1.0;

        // Fórmula: 100 * (1 / tiempo) * multiplicador
        const basePoints = 100 * (1 / timeElapsed) * multiplier;

        // Máximo 2000 puntos por planeta
        return Math.min(2000, Math.round(basePoints));
    };

    const openTunerForPlanet = (world) => {
        const pl = world.data;
        if (pl.completed) return;
        const firstUnsolved = pl.notes.findIndex(n => !n.solved);
        if (firstUnsolved === -1) return;
        if (tunerListeningTimeoutRef.current) clearTimeout(tunerListeningTimeoutRef.current);

        setActivePlanet({...pl});
        setCurrentNoteIndex(firstUnsolved);
        setNoteStatuses(pl.notes.map(n => n.solved ? 'correct' : 'pending'));
        setTunerPhase('playing');
        setIsMatching(false);
        setHoldProgress(0);
        pitchTrackerRef.current.stop();
        activeWorldRef.current = world;
        stageRef.current?.openPlanet(world);
        setTunerActive(true);
        soundsRef.current.pauseMusic();

        // Iniciar cronómetro si es la primera vez que se abre este planeta
        if (!world.startTime) {
            world.startTime = Date.now();
        }

        setMuted([]);
        soundNotes(world, pl.notes);
    };

    // Suenan las notas y después se escucha al jugador. Mientras suenan, el afinador descansa:
    // si no, el micrófono podría dar por buena la nota que sale de las bocinas.
    const soundNotes = (world, notes) => {
        const sounds = soundsRef.current, alone = notes.length === 1;
        if (tunerListeningTimeoutRef.current) clearTimeout(tunerListeningTimeoutRef.current);
        pitchTrackerRef.current.stop();
        setHoldProgress(0);
        setIsMatching(false);
        setTunerPhase('playing');
        sounds.hushNotes(world.data.notes.filter(n => !notes.includes(n)));
        sounds.playChord(notes, world.data.instrument);
        const listen = () => {
            tunerListeningTimeoutRef.current = null;
            if (activeWorldRef.current === world) setTunerPhase('listening');
        };
        tunerListeningTimeoutRef.current = setTimeout(() => {
            if (!alone) { listen(); return; }
            sounds.hushNotes(notes);
            tunerListeningTimeoutRef.current = setTimeout(listen, NOTE_HUSH_MS);
        }, alone ? NOTE_REPLAY_MS : TUNER_LISTENING_DELAY_MS);
    };

    // Repetir sin límite, conservando las lunas ya cantadas. El alumno desglosa el acorde:
    // elige qué notas callar, pero el juego nunca le ofrece la nota suelta.
    const replay = () => {
        const world = activeWorldRef.current;
        if (!world || world.data.completed) return;
        const audible = world.data.notes.filter((_, i) => !muted.includes(i));
        if (audible.length) soundNotes(world, audible);
    };
    const toggleMute = (i) => {
        const world = activeWorldRef.current;
        if (!world || world.data.completed || world.data.notes.length < 2 || i >= world.data.notes.length) return;
        if (!muted.includes(i)) soundsRef.current.hushNotes([world.data.notes[i]]);
        setMuted(muted.includes(i) ? muted.filter(m => m !== i) : [...muted, i]);
    };
    const singKeysRef = useRef(null);
    singKeysRef.current = { replay, toggleMute };
    useEffect(() => {
        if (!tunerActive) return;
        const onKey = (e) => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.key.toLowerCase() === 'r') singKeysRef.current.replay();
            else if (/^[1-6]$/.test(e.key)) singKeysRef.current.toggleMute(Number(e.key) - 1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [tunerActive]);

    const closeTuner = ({ restartMusic = false } = {}) => {
        if (tunerListeningTimeoutRef.current) {
            clearTimeout(tunerListeningTimeoutRef.current);
            tunerListeningTimeoutRef.current = null;
        }
        pitchTrackerRef.current.stop();
        setHoldProgress(0);
        setIsMatching(false);
        setTunerActive(false);
        setActivePlanet(null);
        activeWorldRef.current = null;
        tunerActiveRef.current = false;
        stageRef.current?.closePlanet();
        if (restartMusic) soundsRef.current.playRandomMusic();
        else soundsRef.current.resumeMusic();
    };

    // Reinicia el objetivo v2 cada vez que cambia la luna activa.
    useEffect(() => {
        if (!tunerActive || tunerPhase !== 'listening' || !activePlanet) return;
        const world = activeWorldRef.current;
        if (!world) return;
        const realPlanetData = world.data;
        const currentUnsolved = realPlanetData.notes.findIndex((n, i) => !n.solved && i >= currentNoteIndex);
        if (currentUnsolved === -1) return;
        const target = realPlanetData.notes[currentUnsolved];
        const midi = (target.octave + 1) * 12 + target.index;
        const targetFrequency = 440 * Math.pow(2, (midi - 69) / 12);
        pitchTrackerRef.current.start(targetFrequency);
        setHoldProgress(0);
        setIsMatching(false);
        return () => pitchTrackerRef.current.stop();
    }, [tunerActive, tunerPhase, currentNoteIndex, activePlanet]);

    // Completa la luna cuando el afinador v2 llega a 1.5 s sostenidos.
    useEffect(() => {
        if (holdProgress < 1 || !tunerActive || tunerPhase !== 'listening' || !activePlanet) return;
        const world = activeWorldRef.current;
        if (!world) return;
        const realPlanetData = world.data;
        const currentUnsolved = realPlanetData.notes.findIndex((n, i) => !n.solved && i >= currentNoteIndex);
        if (currentUnsolved === -1) return;
        pitchTrackerRef.current.stop();
        setHoldProgress(0);
        setIsMatching(false);

        const successSoundDone = soundsRef.current.playSuccess();
        stageRef.current?.solveMoon(world, currentUnsolved);
        setNotesSung(n => n + 1);
        realPlanetData.notes[currentUnsolved].solved = true;
        setNoteStatuses(prev => { const n = [...prev]; n[currentUnsolved] = 'correct'; return n; });

        const remaining = realPlanetData.notes.filter(n => !n.solved);
        if (remaining.length === 0) {
            const earnedPoints = calculatePlanetScore(realPlanetData.notes.length, world.startTime);
            setScore(s => s + earnedPoints);
            setEarned(earnedPoints);
            setAwakeCount(n => n + 1);
            realPlanetData.completed = true;
            setTunerPhase('success');
            successSoundDone.then(() => {
                if (activeWorldRef.current === world) closeTuner({ restartMusic: true });
            });
        } else {
            const next = realPlanetData.notes.findIndex((n, i) => !n.solved && i > currentUnsolved);
            setCurrentNoteIndex(next !== -1 ? next : realPlanetData.notes.findIndex(n => !n.solved));
        }
    }, [holdProgress, tunerActive, tunerPhase, currentNoteIndex, activePlanet]);

    const exitGame = () => {
        if (tunerListeningTimeoutRef.current) {
            clearTimeout(tunerListeningTimeoutRef.current);
            tunerListeningTimeoutRef.current = null;
        }
        soundsRef.current.stopEngines();
        soundsRef.current.stopMusic();
        releaseMicrophone();
        setHoldProgress(0);
        setIsMatching(false);
        setGameState('intro');
        setScore(0);
        setTunerActive(false);
        setActivePlanet(null);
        activeWorldRef.current = null;
        setGameOver(false);
        setGameTimeLeft(gameDuration * 60);
        setNotice(null);
        tunerActiveRef.current = false;
        if (gameStateRef.current !== 'intro') stageRef.current?.toMenu();
    };
    exitGameRef.current = exitGame;

    // El escenario se crea una vez; los avisos pasan por una referencia para leer siempre el estado actual.
    const hooksRef = useRef({});
    hooksRef.current = {
        openTunerForPlanet, closeTuner,
        nearest: setNearestPlanet, speed: setSpeed,
    };
    useEffect(() => {
        const sounds = soundsRef.current;
        const stage = new Stage(mountRef.current, {
            isTunerOpen: () => tunerActiveRef.current,
            onPlanetClicked: (world) => { tunerActiveRef.current = true; hooksRef.current.openTunerForPlanet(world); },
            onEscape: () => { if (activeWorldRef.current && !activeWorldRef.current.data.completed) hooksRef.current.closeTuner(); },
            onNearest: (info) => hooksRef.current.nearest(prev => JSON.stringify(prev) === JSON.stringify(info) ? prev : info),
            onSpeed: (value) => hooksRef.current.speed(value),
            onEngine: (spd, thrust) => sounds.updateEngine(spd, thrust),
            onSteering: (steering) => sounds.setSteering(steering),
            onJump: () => sounds.startJump(),
            onArrival: () => sounds.endJump(),
            onReady: () => setWorldsReady(true),
            onSystem: () => { setNotice(t.newSystem); setTimeout(() => setNotice(null), 4200); },
            marker: () => markerRef.current,
        });
        stageRef.current = stage;
        if (import.meta.env.DEV) window.__cosmic = { stage, sounds, tracker: pitchTrackerRef.current };
        return () => { stage.dispose(); stageRef.current = null; };
    }, []);

    useEffect(() => { stageRef.current?.setMenu({ instrument: selectedInstrument, moons: numMoons }); }, [selectedInstrument, numMoons]);

    // La escena sabe qué luna toca cantar y si ya se está escuchando.
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;
        const listening = tunerActive && tunerPhase === 'listening';
        stage.voice.listening = listening;
        stage.voice.active = listening ? currentNoteIndex : -1;
        if (!listening) Object.assign(stage.voice, { hold: 0, match: 0 });
    }, [tunerActive, tunerPhase, currentNoteIndex]);

    const startGame = async () => {
        await soundsRef.current.context();
        soundsRef.current.resetMusicQueue();
        setGameTimeLeft(gameDuration * 60); // Use selected duration
        setGameOver(false);
        setScore(0);
        setAwakeCount(0);
        setNotesSung(0);
        setNotice(null);
        setGameState('playing');
        stageRef.current.startMission({ moons: numMoons, instrument: selectedInstrument });
        soundsRef.current.startEngines();
        soundsRef.current.playRandomMusic();
    };

    return (
        <div className="app">
            <div ref={mountRef} className="stage" />

            {gameState === 'intro' && (
                <Menu worldsReady={worldsReady} soundsReady={isLoaded} progress={loadingProgress} micReady={micReady} micError={micError}
                    instrument={selectedInstrument} moons={numMoons} minutes={gameDuration}
                    onInstrument={setSelectedInstrument} onMoons={setNumMoons} onMinutes={setGameDuration}
                    onMic={requestMicPermission} onStart={startGame} />
            )}

            {gameState === 'playing' && !gameOver && (
                <FlightHud score={score} timeLeft={gameTimeLeft} awake={awakeCount} near={nearestPlanet} speed={speed}
                    singing={tunerActive} notice={notice} onExit={exitGame} markerRef={markerRef} />
            )}

            {gameState === 'playing' && !gameOver && tunerActive && activePlanet && (
                <SingPanel planet={activePlanet} statuses={noteStatuses} current={currentNoteIndex} phase={tunerPhase} matching={isMatching}
                    hold={holdProgress} volume={inputVolume} elapsed={planetTimeElapsed} points={earned} muted={muted} onMute={toggleMute} onReplay={replay} onLeave={() => closeTuner()} />
            )}

            {gameOver && <EndScreen score={score} awake={awakeCount} notes={notesSung} minutes={gameDuration} onAgain={exitGame} />}
        </div>
    );
}

createRoot(document.getElementById('root')).render(<App />);

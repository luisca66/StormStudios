(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={es:{"app.title":`EXPRESO TONAL`,"app.tagline":`Escucha. Decide. Llega.`,"app.loading":`Preparando el viaje…`,"menu.route":`Elige tu ruta`,"menu.diatonic":`Diatónicos`,"menu.chromatic":`Cromáticos`,"menu.quality":`Gráficos`,"menu.key":`Tonalidad de {k} mayor`,"menu.seconds":`s para decidir`,"quality.AUTO":`Automático`,"quality.LOW":`Ligero`,"quality.MEDIUM":`Medio`,"quality.HIGH":`Alto`,"quality.ULTRA":`Ultra`,"menu.timbre":`Timbre`,"menu.speed":`Velocidad`,"menu.degrees":`Grados a trabajar`,"menu.onlyDiatonic":`Solo diatónicos`,"menu.all":`Todo`,"menu.min2":`Selecciona al menos 2 grados para que haya decisión que tomar.`,"menu.active":`activos`,"menu.volume":`Volumen`,"menu.salon":`Salón de Rutas`,"menu.start":`Iniciar viaje`,"menu.window":`ventana`,"speed.SLOW":`Lento`,"speed.NORMAL":`Normal`,"speed.FAST":`Rápido`,"speed.MASTER":`Maestro`,"biome.VALLE":`Valle Dorado`,"biome.DESIERTO":`Desierto de Agaves`,"biome.SIERRA":`Sierra de Niebla`,"biome.COSTA":`Costa de Salinas`,"biome.PARAMO":`Páramo de Estrellas`,"time.AMANECER":`amanecer`,"time.MEDIODIA":`mediodía`,"time.ATARDECER":`atardecer`,"time.NOCHE":`noche estrellada`,"time.CREPUSCULO":`crepúsculo`,"time.AURORA":`aurora`,"timbre.Piano":`Piano`,"timbre.Cello":`Cello`,"timbre.Corno":`Corno`,"timbre.Coro":`Coro`,"timbre.Fagot":`Fagot`,"timbre.Aleatorio":`Aleatorio`,"summary.title":`Parte de viaje`,"summary.retry":`Reintentar ruta`,"summary.menu":`Menú`,"salon.title":`Salón de Rutas`,"salon.back":`Volver`,"salon.route":`Ruta`,"salon.state":`Estado`,"salon.best":`Mejor`,"salon.streak":`Racha`,"salon.speed":`Velocidad`,"salon.since":`Desde`,"salon.arrived":`Llegada`,"salon.gala":`GALA`,"salon.degreeStats":`Precisión por grado`,"salon.empty":`Aún no has respondido ningún grado. El tablero se llena solo.`,"salon.wipe":`Borrar progreso`,"salon.wipeConfirm":`¿Seguro? Pulsa otra vez`,"pause.title":`Pausa`,"pause.note":`Si vuelves al menú, este viaje se pierde.`,"pause.resume":`Seguir el viaje`,"pause.quit":`Volver al menú`,"game.menu":`Menú`,"game.fullscreen":`Pantalla completa`,"game.exitFullscreen":`Salir de pantalla completa`,"hud.points":`Puntos`,"hud.streak":`Racha`,"hud.speed":`Velocidad`,"hud.whistle":`Silbato`,"hud.repeat":`Repetir`,"hud.listen":`Escucha…`,"hud.correct":`Correcto. Era`,"hud.wrong":`Desvío. Era`,"hud.timeout":`Sin respuesta. Era`,"hud.noOrder":`La aguja no recibió orden.`,"hud.whistleUsed":`Silbato: acorde de tónica.`,"hud.repeated":`Nota repetida.`,"hud.cadence":`Estableciendo el centro tonal…`,"hud.rolling":`Vía libre.`,"hud.detour":`APARTADERO.`,"medal.gold":`Medalla de oro`,"medal.silver":`Medalla de plata`,"medal.bronze":`Medalla de bronce`,"summary.gala":`¡LLEGADA DE GALA!`,"summary.points":`Puntos`,"summary.detours":`Desvíos`,"summary.accuracy":`Precisión`,"summary.bestStreak":`Mejor racha`,"summary.whistlesLeft":`Silbatos sin usar`,"toast.wip":`En construcción — esta parte llega en una fase posterior.`,"toast.configSaved":`Configuración lista.`,credit:`Desarrollado por Luis Cardenas para Storm Studios Learning`},en:{"app.title":`TONAL EXPRESS`,"app.tagline":`Listen. Decide. Arrive.`,"app.loading":`Preparing the journey…`,"menu.route":`Choose your route`,"menu.diatonic":`Diatonic`,"menu.chromatic":`Chromatic`,"menu.quality":`Graphics`,"menu.key":`Key of {k} major`,"menu.seconds":`s to decide`,"quality.AUTO":`Automatic`,"quality.LOW":`Light`,"quality.MEDIUM":`Medium`,"quality.HIGH":`High`,"quality.ULTRA":`Ultra`,"menu.timbre":`Timbre`,"menu.speed":`Speed`,"menu.degrees":`Degrees to train`,"menu.onlyDiatonic":`Diatonic only`,"menu.all":`All`,"menu.min2":`Select at least 2 degrees so there is a decision to make.`,"menu.active":`active`,"menu.volume":`Volume`,"menu.salon":`Hall of Routes`,"menu.start":`Start journey`,"menu.window":`window`,"speed.SLOW":`Slow`,"speed.NORMAL":`Normal`,"speed.FAST":`Fast`,"speed.MASTER":`Master`,"biome.VALLE":`Golden Valley`,"biome.DESIERTO":`Agave Desert`,"biome.SIERRA":`Mist Highlands`,"biome.COSTA":`Salt Flats Coast`,"biome.PARAMO":`Starlight Moor`,"time.AMANECER":`sunrise`,"time.MEDIODIA":`midday`,"time.ATARDECER":`sunset`,"time.NOCHE":`starry night`,"time.CREPUSCULO":`dusk`,"time.AURORA":`aurora`,"timbre.Piano":`Piano`,"timbre.Cello":`Cello`,"timbre.Corno":`Horn`,"timbre.Coro":`Choir`,"timbre.Fagot":`Bassoon`,"timbre.Aleatorio":`Random`,"summary.title":`Journey report`,"summary.retry":`Retry route`,"summary.menu":`Menu`,"salon.title":`Hall of Routes`,"salon.back":`Back`,"salon.route":`Route`,"salon.state":`Status`,"salon.best":`Best`,"salon.streak":`Streak`,"salon.speed":`Speed`,"salon.since":`Since`,"salon.arrived":`Arrived`,"salon.gala":`GALA`,"salon.degreeStats":`Accuracy by degree`,"salon.empty":`No degrees answered yet. The board fills itself.`,"salon.wipe":`Erase progress`,"salon.wipeConfirm":`Sure? Press again`,"pause.title":`Paused`,"pause.note":`If you go back to the menu, this journey is lost.`,"pause.resume":`Continue journey`,"pause.quit":`Back to menu`,"game.menu":`Menu`,"game.fullscreen":`Full screen`,"game.exitFullscreen":`Exit full screen`,"hud.points":`Points`,"hud.streak":`Streak`,"hud.speed":`Speed`,"hud.whistle":`Whistle`,"hud.repeat":`Repeat`,"hud.listen":`Listen…`,"hud.correct":`Correct. It was`,"hud.wrong":`Detour. It was`,"hud.timeout":`No answer. It was`,"hud.noOrder":`The switch received no order.`,"hud.whistleUsed":`Whistle: tonic chord.`,"hud.repeated":`Note repeated.`,"hud.cadence":`Establishing the tonal centre…`,"hud.rolling":`Line clear.`,"hud.detour":`SIDING.`,"medal.gold":`Gold medal`,"medal.silver":`Silver medal`,"medal.bronze":`Bronze medal`,"summary.gala":`GALA ARRIVAL!`,"summary.points":`Points`,"summary.detours":`Detours`,"summary.accuracy":`Accuracy`,"summary.bestStreak":`Best streak`,"summary.whistlesLeft":`Unused whistles`,"toast.wip":`Under construction — this part arrives in a later phase.`,"toast.configSaved":`Settings ready.`,credit:`Developed by Luis Cardenas for Storm Studios Learning`}},t=`es`;function n(){t=new URLSearchParams(window.location.search).get(`lang`)===`en`?`en`:`es`,document.documentElement.lang=t,document.querySelectorAll(`[data-i18n]`).forEach(e=>{let t=e.dataset.i18n;t&&(e.textContent=r(t))})}function r(n){return e[t][n]??e.es[n]??n}var i=[`C♭`,`C`,`C#`,`D♭`,`D`,`E♭`,`E`,`F`,`F#`,`G♭`,`G`,`A♭`,`A`,`B♭`,`B`],a=[`I`,`II`,`III`,`IV`,`V`,`VI`,`VII`],o=[`IVly`,`VImen`,`IIfr`,`VIIST`,`IIImen`],s=[...a,...o],c=[`Piano`,`Cello`,`Corno`,`Coro`,`Fagot`],l=`Aleatorio`,u=[...c,l];function d(e){return e===`Aleatorio`?c[Math.floor(Math.random()*c.length)]:e}var f=`A#2.A#3.A#4.A#5.A#6.A♭♭2.A♭♭3.A♭♭4.A♭♭5.A♭♭6.A♭2.A♭3.A♭4.A♭5.A♭6.A2.A3.A4.A5.A6.B#2.B#3.B#4.B#5.B#6.B♭♭2.B♭♭3.B♭♭4.B♭♭5.B♭♭6.B♭2.B♭3.B♭4.B♭5.B♭6.B2.B3.B4.B5.B6.C#2.C#3.C#4.C#5.C#6.C♭3.C♭4.C♭5.C♭6.C♭7.C2.C3.C4.C5.C6.C7.D#2.D#3.D#4.D#5.D#6.D♭♭2.D♭♭3.D♭♭4.D♭♭5.D♭♭6.D♭2.D♭3.D♭4.D♭5.D♭6.D2.D3.D4.D5.D6.E#2.E#3.E#4.E#5.E#6.E♭♭2.E♭♭3.E♭♭4.E♭♭5.E♭♭6.E♭2.E♭3.E♭4.E♭5.E♭6.E2.E3.E4.E5.E6.F##2.F##3.F##4.F##5.F##6.F#2.F#3.F#4.F#5.F#6.F♭2.F♭3.F♭4.F♭5.F♭6.F2.F3.F4.F5.F6.G#2.G#3.G#4.G#5.G#6.G♭♭2.G♭♭3.G♭♭4.G♭♭5.G♭♭6.G♭2.G♭3.G♭4.G♭5.G♭6.G2.G3.G4.G5.G6`.split(`.`),p={"C♭":{"C♭":`I`,"D♭":`II`,"D♭♭":`IIfr`,"E♭":`III`,"E♭♭":`IIImen`,"F♭":`IV`,F:`IVly`,"G♭":`V`,"A♭":`VI`,"A♭♭":`VImen`,"B♭":`VII`,"B♭♭":`VIIST`},C:{C:`I`,D:`II`,"D♭":`IIfr`,E:`III`,"E♭":`IIImen`,F:`IV`,"F#":`IVly`,G:`V`,A:`VI`,"A♭":`VImen`,B:`VII`,"B♭":`VIIST`},"C#":{"C#":`I`,"D#":`II`,D:`IIfr`,"E#":`III`,E:`IIImen`,"F#":`IV`,"F##":`IVly`,"G#":`V`,"A#":`VI`,A:`VImen`,"B#":`VII`,B:`VIIST`},"D♭":{"D♭":`I`,"E♭":`II`,"E♭♭":`IIfr`,F:`III`,"F♭":`IIImen`,"G♭":`IV`,G:`IVly`,"A♭":`V`,"B♭":`VI`,"B♭♭":`VImen`,C:`VII`,"C♭":`VIIST`},D:{D:`I`,E:`II`,"E♭":`IIfr`,"F#":`III`,F:`IIImen`,G:`IV`,"G#":`IVly`,A:`V`,B:`VI`,"B♭":`VImen`,"C#":`VII`,C:`VIIST`},"E♭":{"E♭":`I`,F:`II`,"F♭":`IIfr`,G:`III`,"G♭":`IIImen`,"A♭":`IV`,A:`IVly`,"B♭":`V`,C:`VI`,"C♭":`VImen`,D:`VII`,"D♭":`VIIST`},E:{E:`I`,"F#":`II`,F:`IIfr`,"G#":`III`,G:`IIImen`,A:`IV`,"A#":`IVly`,B:`V`,"C#":`VI`,C:`VImen`,"D#":`VII`,D:`VIIST`},F:{F:`I`,G:`II`,"G♭":`IIfr`,A:`III`,"A♭":`IIImen`,"B♭":`IV`,B:`IVly`,C:`V`,D:`VI`,"D♭":`VImen`,E:`VII`,"E♭":`VIIST`},"F#":{"F#":`I`,"G#":`II`,G:`IIfr`,"A#":`III`,A:`IIImen`,B:`IV`,"B#":`IVly`,"C#":`V`,"D#":`VI`,D:`VImen`,"E#":`VII`,E:`VIIST`},"G♭":{"G♭":`I`,"A♭":`II`,"A♭♭":`IIfr`,"B♭":`III`,"B♭♭":`IIImen`,"C♭":`IV`,C:`IVly`,"D♭":`V`,"E♭":`VI`,"E♭♭":`VImen`,F:`VII`,"F♭":`VIIST`},G:{G:`I`,A:`II`,"A♭":`IIfr`,B:`III`,"B♭":`IIImen`,C:`IV`,"C#":`IVly`,D:`V`,E:`VI`,"E♭":`VImen`,"F#":`VII`,F:`VIIST`},"A♭":{"A♭":`I`,"B♭":`II`,"B♭♭":`IIfr`,C:`III`,"C♭":`IIImen`,"D♭":`IV`,D:`IVly`,"E♭":`V`,F:`VI`,"F♭":`VImen`,G:`VII`,"G♭":`VIIST`},A:{A:`I`,B:`II`,"B♭":`IIfr`,"C#":`III`,C:`IIImen`,D:`IV`,"D#":`IVly`,E:`V`,"F#":`VI`,F:`VImen`,"G#":`VII`,G:`VIIST`},"B♭":{"B♭":`I`,C:`II`,"C♭":`IIfr`,D:`III`,"D♭":`IIImen`,"E♭":`IV`,E:`IVly`,F:`V`,G:`VI`,"G♭":`VImen`,A:`VII`,"A♭":`VIIST`},B:{B:`I`,"C#":`II`,C:`IIfr`,"D#":`III`,D:`IIImen`,E:`IV`,"E#":`IVly`,"F#":`V`,"G#":`VI`,G:`VImen`,"A#":`VII`,A:`VIIST`}},m={I:{es:`Tónica`,en:`Tonic`},II:{es:`Supertónica`,en:`Supertonic`},III:{es:`Mediante`,en:`Mediant`},IV:{es:`Subdominante`,en:`Subdominant`},V:{es:`Dominante`,en:`Dominant`},VI:{es:`Superdominante`,en:`Submediant`},VII:{es:`Sensible`,en:`Leading tone`},IVly:{es:`IV lidio (#4)`,en:`Lydian IV (#4)`},VImen:{es:`VI menor (♭6)`,en:`Minor VI (♭6)`},IIfr:{es:`II frigio (♭2)`,en:`Phrygian II (♭2)`},VIIST:{es:`VII subtónica (♭7)`,en:`Subtonic VII (♭7)`},IIImen:{es:`III menor (♭3)`,en:`Minor III (♭3)`}},h={IVly:`#4`,VImen:`♭6`,IIfr:`♭2`,VIIST:`♭7`,IIImen:`♭3`};function g(e){let t=s.indexOf(e);return t===-1?999:t}function _(e){return[...e].sort((e,t)=>g(e)-g(t))}function v(e){return e.length?e.slice(0,-1):e}function y(e,t){return p[e][t]}var b={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function x(e){let t=e.slice(1);if(t===``)return 0;if(t===`#`)return 1;if(t===`##`)return 2;if(t===`♭`)return-1;if(t===`♭♭`)return-2;throw Error(`Alteración desconocida en "${e}"`)}function S(e,t){let n=b[e[0]];if(n===void 0)throw Error(`Letra desconocida en "${e}"`);return 12*(t+1)+n+x(e)}var C={I:[`I`,`III`,`V`],IV:[`IV`,`VI`,`I`],V:[`V`,`VII`,`II`]},w=3;function T(e,t){let n=Object.entries(p[e]).find(([,e])=>e===t);if(!n)throw Error(`Grado ${t} sin clase en ${e}`);return n[0]}function E(e,t,n){let[r,i,a]=C[t],o=T(e,r),s=S(o,w),c=e=>{for(let t of[w,4]){let n=S(e,t)-s;if(n>0&&n<=12)return`${e}${t}`}throw Error(`Sin octava válida para ${e} sobre ${o}${w}`)};return[`${o}${w}`,c(i===r?o:T(e,i)),c(T(e,a))].map(e=>`${n}/${e}.mp3`)}var D=4,O=[`I`,`II`,`III`,`IV`,`V`,`VI`,`VII`];function k(e,t){let n=T(e,`I`),r=S(n,D),i=[],a=r;for(let t of O){let o=T(e,t);if(t===`I`){i.push(`${n}${D}`);continue}let s=null;for(let e of[D,5]){let t=S(o,e);if(t>a&&t<r+12){s=`${o}${e}`,a=t;break}}if(!s)throw Error(`Sin octava ascendente para ${o} en ${e}`);i.push(s)}for(let e of[5,6])if(S(n,e)===r+12){i.push(`${n}${e}`);break}if(i.length!==8)throw Error(`Escala incompleta en ${e}`);return i.map(e=>`${t}/${e}.mp3`)}var A=1.8,j=1.6,M=1.6,ee=20260719,te=[{id:`SLOW`,unitsPerSecond:8,scoreMultiplier:1},{id:`NORMAL`,unitsPerSecond:11,scoreMultiplier:1.25},{id:`FAST`,unitsPerSecond:16,scoreMultiplier:1.5},{id:`MASTER`,unitsPerSecond:25,scoreMultiplier:2}];function ne(e){return 100/e.unitsPerSecond}var re=`https://samples.stormstudios.com.mx`,ie=`expreso-tonal`,ae=re,oe=3500,se=.9,ce=.3,le=.8,ue=1.5,de=.05,fe=2.6,pe=.28,N=.3,me=.0035,he=1.4,P=.35,F=7.2,I=3.4,ge=1.3,L=[{scale:`C`,biome:`VALLE`,time:`MEDIODIA`},{scale:`G`,biome:`VALLE`,time:`AMANECER`},{scale:`F`,biome:`VALLE`,time:`ATARDECER`},{scale:`D`,biome:`DESIERTO`,time:`MEDIODIA`},{scale:`A`,biome:`DESIERTO`,time:`ATARDECER`},{scale:`E`,biome:`DESIERTO`,time:`AMANECER`},{scale:`E♭`,biome:`SIERRA`,time:`AMANECER`},{scale:`A♭`,biome:`SIERRA`,time:`MEDIODIA`},{scale:`B♭`,biome:`SIERRA`,time:`ATARDECER`},{scale:`F#`,biome:`COSTA`,time:`ATARDECER`},{scale:`B`,biome:`COSTA`,time:`MEDIODIA`},{scale:`D♭`,biome:`COSTA`,time:`AMANECER`},{scale:`C#`,biome:`PARAMO`,time:`NOCHE`},{scale:`C♭`,biome:`PARAMO`,time:`CREPUSCULO`},{scale:`G♭`,biome:`PARAMO`,time:`AURORA`}],_e={VALLE:`#c8b23c`,DESIERTO:`#d07840`,SIERRA:`#4e7d5b`,COSTA:`#3c9db0`,PARAMO:`#7b5fd0`};function ve(e){let t=L.find(t=>t.scale===e);if(!t)throw Error(`Ruta desconocida: ${e}`);return t}var ye=1e3,be=1001,xe=1002,Se=1003,Ce=1004,we=1005,Te=1006,Ee=1007,De=1008,Oe=1009,ke=1014,Ae=1015,je=1016,Me=1020,Ne=1023,Pe=1026,Fe=1027,Ie=2300,Le=2301,Re=2302,ze=2400,Be=2401,Ve=2402,He=3e3,Ue=3001,We=3200,Ge=3201,Ke=`srgb`,qe=`srgb-linear`,Je=`display-p3`,Ye=`display-p3-linear`,Xe=`linear`,Ze=`srgb`,Qe=`rec709`,$e=7680,et=35044,tt=35048,nt=1035,rt=2e3,it=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},at=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ot=1234567,st=Math.PI/180,ct=180/Math.PI;function lt(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(at[e&255]+at[e>>8&255]+at[e>>16&255]+at[e>>24&255]+`-`+at[t&255]+at[t>>8&255]+`-`+at[t>>16&15|64]+at[t>>24&255]+`-`+at[n&63|128]+at[n>>8&255]+`-`+at[n>>16&255]+at[n>>24&255]+at[r&255]+at[r>>8&255]+at[r>>16&255]+at[r>>24&255]).toLowerCase()}function ut(e,t,n){return Math.max(t,Math.min(n,e))}function dt(e,t){return(e%t+t)%t}function ft(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function pt(e,t,n){return e===t?0:(n-e)/(t-e)}function mt(e,t,n){return(1-n)*e+n*t}function ht(e,t,n,r){return mt(e,t,1-Math.exp(-n*r))}function gt(e,t=1){return t-Math.abs(dt(e,t*2)-t)}function _t(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function vt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function yt(e,t){return e+Math.floor(Math.random()*(t-e+1))}function bt(e,t){return e+Math.random()*(t-e)}function xt(e){return e*(.5-Math.random())}function St(e){e!==void 0&&(ot=e);let t=ot+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ct(e){return e*st}function wt(e){return e*ct}function Tt(e){return!(e&e-1)&&e!==0}function Et(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Dt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Ot(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:console.warn(`THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function kt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function At(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var R={DEG2RAD:st,RAD2DEG:ct,generateUUID:lt,clamp:ut,euclideanModulo:dt,mapLinear:ft,inverseLerp:pt,lerp:mt,damp:ht,pingpong:gt,smoothstep:_t,smootherstep:vt,randInt:yt,randFloat:bt,randFloatSpread:xt,seededRandom:St,degToRad:Ct,radToDeg:wt,isPowerOfTwo:Tt,ceilPowerOfTwo:Et,floorPowerOfTwo:Dt,setQuaternionFromProperEuler:Ot,normalize:At,denormalize:kt},z=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},B=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(jt.makeScale(e,t)),this}rotate(e){return this.premultiply(jt.makeRotation(-e)),this}translate(e,t){return this.premultiply(jt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},jt=new B;function Mt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Nt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Pt(){let e=Nt(`canvas`);return e.style.display=`block`,e}var Ft={};function It(e){e in Ft||(Ft[e]=!0,console.warn(e))}var Lt=new B().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Rt=new B().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),zt={[qe]:{transfer:Xe,primaries:Qe,toReference:e=>e,fromReference:e=>e},[Ke]:{transfer:Ze,primaries:Qe,toReference:e=>e.convertSRGBToLinear(),fromReference:e=>e.convertLinearToSRGB()},[Ye]:{transfer:Xe,primaries:`p3`,toReference:e=>e.applyMatrix3(Rt),fromReference:e=>e.applyMatrix3(Lt)},[Je]:{transfer:Ze,primaries:`p3`,toReference:e=>e.convertSRGBToLinear().applyMatrix3(Rt),fromReference:e=>e.applyMatrix3(Lt).convertLinearToSRGB()}},Bt=new Set([qe,Ye]),Vt={enabled:!0,_workingColorSpace:qe,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(e){if(!Bt.has(e))throw Error(`Unsupported working color space, "${e}".`);this._workingColorSpace=e},convert:function(e,t,n){if(this.enabled===!1||t===n||!t||!n)return e;let r=zt[t].toReference,i=zt[n].fromReference;return i(r(e))},fromWorkingColorSpace:function(e,t){return this.convert(e,this._workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this._workingColorSpace)},getPrimaries:function(e){return zt[e].primaries},getTransfer:function(e){return e===``?Xe:zt[e].transfer}};function Ht(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Ut(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Wt,Gt=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Wt===void 0&&(Wt=Nt(`canvas`)),Wt.width=e.width,Wt.height=e.height;let n=Wt.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Wt}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Nt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Ht(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Ht(t[e]/255)*255):t[e]=Ht(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Kt=0,qt=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Kt++}),this.uuid=lt(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Jt(r[t].image)):e.push(Jt(r[t]))}else e=Jt(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Jt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Gt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var Yt=0,Xt=class e extends it{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=be,i=be,a=Te,o=De,s=Ne,c=Oe,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yt++}),this.uuid=lt(),this.name=``,this.source=new qt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new z(0,0),this.repeat=new z(1,1),this.center=new z(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new B,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof u==`string`?this.colorSpace=u:(It(`THREE.Texture: Property .encoding has been replaced by .colorSpace.`),this.colorSpace=u===3001?Ke:``),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ye:e.x-=Math.floor(e.x);break;case be:e.x=e.x<0?0:1;break;case xe:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case ye:e.y-=Math.floor(e.y);break;case be:e.y=e.y<0?0:1;break;case xe:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return It(`THREE.Texture: Property .encoding has been replaced by .colorSpace.`),this.colorSpace===`srgb`?Ue:He}set encoding(e){It(`THREE.Texture: Property .encoding has been replaced by .colorSpace.`),this.colorSpace=e===3001?Ke:``}};Xt.DEFAULT_IMAGE=null,Xt.DEFAULT_MAPPING=300,Xt.DEFAULT_ANISOTROPY=1;var Zt=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Qt=class extends it{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Zt(0,0,e,t),this.scissorTest=!1,this.viewport=new Zt(0,0,e,t);let r={width:e,height:t,depth:1};n.encoding!==void 0&&(It(`THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace.`),n.colorSpace=n.encoding===3001?Ke:``),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Te,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Xt(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new qt(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},$t=class extends Qt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},en=class extends Xt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Se,this.minFilter=Se,this.wrapR=be,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},tn=class extends Xt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Se,this.minFilter=Se,this.wrapR=be,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},nn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ut(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),r=2*Math.PI*Math.random(),i=2*Math.PI*Math.random();return this.set(t*Math.cos(r),n*Math.sin(i),n*Math.cos(i),t*Math.sin(r))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(an.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(an.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return rn.copy(this).projectOnVector(e),this.sub(rn)}reflect(e){return this.sub(rn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},rn=new V,an=new nn,on=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(cn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(cn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=cn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,cn):cn.fromBufferAttribute(r,t),cn.applyMatrix4(e.matrixWorld),this.expandByPoint(cn);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ln.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ln.copy(e.boundingBox)),ln.applyMatrix4(e.matrixWorld),this.union(ln)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,cn),cn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(gn),_n.subVectors(this.max,gn),un.subVectors(e.a,gn),dn.subVectors(e.b,gn),fn.subVectors(e.c,gn),pn.subVectors(dn,un),mn.subVectors(fn,dn),hn.subVectors(un,fn);let t=[0,-pn.z,pn.y,0,-mn.z,mn.y,0,-hn.z,hn.y,pn.z,0,-pn.x,mn.z,0,-mn.x,hn.z,0,-hn.x,-pn.y,pn.x,0,-mn.y,mn.x,0,-hn.y,hn.x,0];return!bn(t,un,dn,fn,_n)||(t=[1,0,0,0,1,0,0,0,1],!bn(t,un,dn,fn,_n))?!1:(vn.crossVectors(pn,mn),t=[vn.x,vn.y,vn.z],bn(t,un,dn,fn,_n))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,cn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(cn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(sn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),sn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),sn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),sn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),sn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),sn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),sn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),sn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(sn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},sn=[new V,new V,new V,new V,new V,new V,new V,new V],cn=new V,ln=new on,un=new V,dn=new V,fn=new V,pn=new V,mn=new V,hn=new V,gn=new V,_n=new V,vn=new V,yn=new V;function bn(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){yn.fromArray(e,a);let o=i.x*Math.abs(yn.x)+i.y*Math.abs(yn.y)+i.z*Math.abs(yn.z),s=t.dot(yn),c=n.dot(yn),l=r.dot(yn);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var xn=new on,Sn=new V,Cn=new V,wn=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?xn.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Sn.subVectors(e,this.center);let t=Sn.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Sn,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Cn.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Sn.copy(e.center).add(Cn)),this.expandByPoint(Sn.copy(e.center).sub(Cn))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Tn=new V,En=new V,Dn=new V,On=new V,kn=new V,An=new V,jn=new V,Mn=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Tn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Tn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Tn.copy(this.origin).addScaledVector(this.direction,t),Tn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){En.copy(e).add(t).multiplyScalar(.5),Dn.copy(t).sub(e).normalize(),On.copy(this.origin).sub(En);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Dn),o=On.dot(this.direction),s=-On.dot(Dn),c=On.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(En).addScaledVector(Dn,d),f}intersectSphere(e,t){Tn.subVectors(e.center,this.origin);let n=Tn.dot(this.direction),r=Tn.dot(Tn)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Tn)!==null}intersectTriangle(e,t,n,r,i){kn.subVectors(t,e),An.subVectors(n,e),jn.crossVectors(kn,An);let a=this.direction.dot(jn),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;On.subVectors(this.origin,e);let s=o*this.direction.dot(An.crossVectors(On,An));if(s<0)return null;let c=o*this.direction.dot(kn.cross(On));if(c<0||s+c>a)return null;let l=-o*On.dot(jn);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},H=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/Nn.setFromMatrixColumn(e,0).length(),i=1/Nn.setFromMatrixColumn(e,1).length(),a=1/Nn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Fn,e,In)}lookAt(e,t,n){let r=this.elements;return zn.subVectors(e,t),zn.lengthSq()===0&&(zn.z=1),zn.normalize(),Ln.crossVectors(n,zn),Ln.lengthSq()===0&&(Math.abs(n.z)===1?zn.x+=1e-4:zn.z+=1e-4,zn.normalize(),Ln.crossVectors(n,zn)),Ln.normalize(),Rn.crossVectors(zn,Ln),r[0]=Ln.x,r[4]=Rn.x,r[8]=zn.x,r[1]=Ln.y,r[5]=Rn.y,r[9]=zn.y,r[2]=Ln.z,r[6]=Rn.z,r[10]=zn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],ee=r[3],te=r[7],ne=r[11],re=r[15];return i[0]=a*x+o*T+s*k+c*ee,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*ne,i[12]=a*w+o*O+s*M+c*re,i[1]=l*x+u*T+d*k+f*ee,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*ne,i[13]=l*w+u*O+d*M+f*re,i[2]=p*x+m*T+h*k+g*ee,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*ne,i[14]=p*w+m*O+h*M+g*re,i[3]=_*x+v*T+y*k+b*ee,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*ne,i[15]=_*w+v*O+y*M+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=Nn.set(r[0],r[1],r[2]).length(),a=Nn.set(r[4],r[5],r[6]).length(),o=Nn.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],Pn.copy(this);let s=1/i,c=1/a,l=1/o;return Pn.elements[0]*=s,Pn.elements[1]*=s,Pn.elements[2]*=s,Pn.elements[4]*=c,Pn.elements[5]*=c,Pn.elements[6]*=c,Pn.elements[8]*=l,Pn.elements[9]*=l,Pn.elements[10]*=l,t.setFromRotationMatrix(Pn),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=rt){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=rt){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Nn=new V,Pn=new H,Fn=new V(0,0,0),In=new V(1,1,1),Ln=new V,Rn=new V,zn=new V,Bn=new H,Vn=new nn,Hn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(ut(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-ut(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(ut(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-ut(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(ut(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-ut(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Bn.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Bn,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Vn.setFromEuler(this),this.setFromQuaternion(Vn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Hn.DEFAULT_ORDER=`XYZ`;var Un=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Wn=0,Gn=new V,Kn=new nn,qn=new H,Jn=new V,Yn=new V,Xn=new V,Zn=new nn,Qn=new V(1,0,0),$n=new V(0,1,0),er=new V(0,0,1),tr={type:`added`},nr={type:`removed`},rr=class e extends it{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wn++}),this.uuid=lt(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new Hn,r=new nn,i=new V(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new H},normalMatrix:{value:new B}}),this.matrix=new H,this.matrixWorld=new H,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Un,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Kn.setFromAxisAngle(e,t),this.quaternion.multiply(Kn),this}rotateOnWorldAxis(e,t){return Kn.setFromAxisAngle(e,t),this.quaternion.premultiply(Kn),this}rotateX(e){return this.rotateOnAxis(Qn,e)}rotateY(e){return this.rotateOnAxis($n,e)}rotateZ(e){return this.rotateOnAxis(er,e)}translateOnAxis(e,t){return Gn.copy(e).applyQuaternion(this.quaternion),this.position.add(Gn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Qn,e)}translateY(e){return this.translateOnAxis($n,e)}translateZ(e){return this.translateOnAxis(er,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(qn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Jn.copy(e):Jn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Yn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?qn.lookAt(Yn,Jn,this.up):qn.lookAt(Jn,Yn,this.up),this.quaternion.setFromRotationMatrix(qn),r&&(qn.extractRotation(r.matrixWorld),Kn.setFromRotationMatrix(qn),this.quaternion.premultiply(Kn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(tr)):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(nr)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),qn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),qn.multiply(e.parent.matrixWorld)),e.applyMatrix4(qn),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yn,e,Xn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yn,Zn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++){let r=t[n];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++){let n=e[t];n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxGeometryCount=this._maxGeometryCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};rr.DEFAULT_UP=new V(0,1,0),rr.DEFAULT_MATRIX_AUTO_UPDATE=!0,rr.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ir=new V,ar=new V,or=new V,sr=new V,cr=new V,lr=new V,ur=new V,dr=new V,fr=new V,pr=new V,mr=!1,hr=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ir.subVectors(e,t),r.cross(ir);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ir.subVectors(r,t),ar.subVectors(n,t),or.subVectors(e,t);let a=ir.dot(ir),o=ir.dot(ar),s=ir.dot(or),c=ar.dot(ar),l=ar.dot(or),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,sr)!==null&&sr.x>=0&&sr.y>=0&&sr.x+sr.y<=1}static getUV(e,t,n,r,i,a,o,s){return mr===!1&&(console.warn(`THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation().`),mr=!0),this.getInterpolation(e,t,n,r,i,a,o,s)}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,sr)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,sr.x),s.addScaledVector(a,sr.y),s.addScaledVector(o,sr.z),s)}static isFrontFacing(e,t,n,r){return ir.subVectors(n,t),ar.subVectors(e,t),ir.cross(ar).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ir.subVectors(this.c,this.b),ar.subVectors(this.a,this.b),ir.cross(ar).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getUV(t,n,r,i,a){return mr===!1&&(console.warn(`THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation().`),mr=!0),e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;cr.subVectors(r,n),lr.subVectors(i,n),dr.subVectors(e,n);let s=cr.dot(dr),c=lr.dot(dr);if(s<=0&&c<=0)return t.copy(n);fr.subVectors(e,r);let l=cr.dot(fr),u=lr.dot(fr);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(cr,a);pr.subVectors(e,i);let f=cr.dot(pr),p=lr.dot(pr);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(lr,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ur.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ur,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(cr,a).addScaledVector(lr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},gr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},_r={h:0,s:0,l:0},vr={h:0,s:0,l:0};function yr(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ke){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Vt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=Vt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Vt.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=Vt.workingColorSpace){if(e=dt(e,1),t=ut(t,0,1),n=ut(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=yr(i,r,e+1/3),this.g=yr(i,r,e),this.b=yr(i,r,e-1/3)}return Vt.toWorkingColorSpace(this,r),this}setStyle(e,t=Ke){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ke){let n=gr[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ht(e.r),this.g=Ht(e.g),this.b=Ht(e.b),this}copyLinearToSRGB(e){return this.r=Ut(e.r),this.g=Ut(e.g),this.b=Ut(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ke){return Vt.fromWorkingColorSpace(br.copy(this),e),Math.round(ut(br.r*255,0,255))*65536+Math.round(ut(br.g*255,0,255))*256+Math.round(ut(br.b*255,0,255))}getHexString(e=Ke){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Vt.workingColorSpace){Vt.fromWorkingColorSpace(br.copy(this),t);let n=br.r,r=br.g,i=br.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Vt.workingColorSpace){return Vt.fromWorkingColorSpace(br.copy(this),t),e.r=br.r,e.g=br.g,e.b=br.b,e}getStyle(e=Ke){Vt.fromWorkingColorSpace(br.copy(this),e);let t=br.r,n=br.g,r=br.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(_r),this.setHSL(_r.h+e,_r.s+t,_r.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(_r),e.getHSL(vr);let n=mt(_r.h,vr.h,t),r=mt(_r.s,vr.s,t),i=mt(_r.l,vr.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},br=new U;U.NAMES=gr;var xr=0,Sr=class extends it{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xr++}),this.uuid=lt(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=$e,this.stencilZFail=$e,this.stencilZPass=$e,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Cr=class extends Sr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},wr=new V,Tr=new z,W=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=et,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Ae,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn(`THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead.`),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Tr.fromBufferAttribute(this,t),Tr.applyMatrix3(e),this.setXY(t,Tr.x,Tr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.applyMatrix3(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.applyMatrix4(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.applyNormalMatrix(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.transformDirection(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=kt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=At(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=kt(t,this.array)),t}setX(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=kt(t,this.array)),t}setY(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=kt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=kt(t,this.array)),t}setW(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),n=At(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),n=At(n,this.array),r=At(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),n=At(n,this.array),r=At(r,this.array),i=At(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},Er=class extends W{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Dr=class extends W{constructor(e,t,n){super(new Uint32Array(e),t,n)}},G=class extends W{constructor(e,t,n){super(new Float32Array(e),t,n)}},Or=0,kr=new H,Ar=new rr,jr=new V,Mr=new on,Nr=new on,Pr=new V,K=class e extends it{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Or++}),this.uuid=lt(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Mt(e)?Dr:Er)(e,1):e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new B().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return kr.makeRotationFromQuaternion(e),this.applyMatrix4(kr),this}rotateX(e){return kr.makeRotationX(e),this.applyMatrix4(kr),this}rotateY(e){return kr.makeRotationY(e),this.applyMatrix4(kr),this}rotateZ(e){return kr.makeRotationZ(e),this.applyMatrix4(kr),this}translate(e,t,n){return kr.makeTranslation(e,t,n),this.applyMatrix4(kr),this}scale(e,t,n){return kr.makeScale(e,t,n),this.applyMatrix4(kr),this}lookAt(e){return Ar.lookAt(e),Ar.updateMatrix(),this.applyMatrix4(Ar.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(jr).negate(),this.translate(jr.x,jr.y,jr.z),this}setFromPoints(e){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}return this.setAttribute(`position`,new G(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new on);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Mr.setFromBufferAttribute(n),this.morphTargetsRelative?(Pr.addVectors(this.boundingBox.min,Mr.min),this.boundingBox.expandByPoint(Pr),Pr.addVectors(this.boundingBox.max,Mr.max),this.boundingBox.expandByPoint(Pr)):(this.boundingBox.expandByPoint(Mr.min),this.boundingBox.expandByPoint(Mr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(Mr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Nr.setFromBufferAttribute(n),this.morphTargetsRelative?(Pr.addVectors(Mr.min,Nr.min),Mr.expandByPoint(Pr),Pr.addVectors(Mr.max,Nr.max),Mr.expandByPoint(Pr)):(Mr.expandByPoint(Nr.min),Mr.expandByPoint(Nr.max))}Mr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Pr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Pr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Pr.fromBufferAttribute(a,t),o&&(jr.fromBufferAttribute(e,t),Pr.add(jr)),r=Math.max(r,n.distanceToSquared(Pr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=e.array,r=t.position.array,i=t.normal.array,a=t.uv.array,o=r.length/3;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new W(new Float32Array(4*o),4));let s=this.getAttribute(`tangent`).array,c=[],l=[];for(let e=0;e<o;e++)c[e]=new V,l[e]=new V;let u=new V,d=new V,f=new V,p=new z,m=new z,h=new z,g=new V,_=new V;function v(e,t,n){u.fromArray(r,e*3),d.fromArray(r,t*3),f.fromArray(r,n*3),p.fromArray(a,e*2),m.fromArray(a,t*2),h.fromArray(a,n*2),d.sub(u),f.sub(u),m.sub(p),h.sub(p);let i=1/(m.x*h.y-h.x*m.y);isFinite(i)&&(g.copy(d).multiplyScalar(h.y).addScaledVector(f,-m.y).multiplyScalar(i),_.copy(f).multiplyScalar(m.x).addScaledVector(d,-h.x).multiplyScalar(i),c[e].add(g),c[t].add(g),c[n].add(g),l[e].add(_),l[t].add(_),l[n].add(_))}let y=this.groups;y.length===0&&(y=[{start:0,count:n.length}]);for(let e=0,t=y.length;e<t;++e){let t=y[e],r=t.start,i=t.count;for(let e=r,t=r+i;e<t;e+=3)v(n[e+0],n[e+1],n[e+2])}let b=new V,x=new V,S=new V,C=new V;function w(e){S.fromArray(i,e*3),C.copy(S);let t=c[e];b.copy(t),b.sub(S.multiplyScalar(S.dot(t))).normalize(),x.crossVectors(C,t);let n=x.dot(l[e])<0?-1:1;s[e*4]=b.x,s[e*4+1]=b.y,s[e*4+2]=b.z,s[e*4+3]=n}for(let e=0,t=y.length;e<t;++e){let t=y[e],r=t.start,i=t.count;for(let e=r,t=r+i;e<t;e+=3)w(n[e+0]),w(n[e+1]),w(n[e+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new W(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Pr.fromBufferAttribute(e,t),Pr.normalize(),e.setXYZ(t,Pr.x,Pr.y,Pr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new W(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},Fr=new H,Ir=new Mn,Lr=new wn,Rr=new V,zr=new V,Br=new V,Vr=new V,Hr=new V,Ur=new V,Wr=new z,Gr=new z,Kr=new z,qr=new V,Jr=new V,Yr=new V,Xr=new V,Zr=new V,q=class extends rr{constructor(e=new K,t=new Cr){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Ur.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Hr.fromBufferAttribute(s,e),a?Ur.addScaledVector(Hr,r):Ur.addScaledVector(Hr.sub(t),r))}t.add(Ur)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Lr.copy(n.boundingSphere),Lr.applyMatrix4(i),Ir.copy(e.ray).recast(e.near),Lr.containsPoint(Ir.origin)===!1&&(Ir.intersectSphere(Lr,Rr)===null||Ir.origin.distanceToSquared(Rr)>(e.far-e.near)**2)||(Fr.copy(i).invert(),Ir.copy(e.ray).applyMatrix4(Fr),(n.boundingBox===null||Ir.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ir)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=$r(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=$r(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=$r(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=$r(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Qr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Zr.copy(s),Zr.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Zr);return l<n.near||l>n.far?null:{distance:l,point:Zr.clone(),object:e}}function $r(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,zr),e.getVertexPosition(c,Br),e.getVertexPosition(l,Vr);let u=Qr(e,t,n,r,zr,Br,Vr,Xr);if(u){i&&(Wr.fromBufferAttribute(i,s),Gr.fromBufferAttribute(i,c),Kr.fromBufferAttribute(i,l),u.uv=hr.getInterpolation(Xr,zr,Br,Vr,Wr,Gr,Kr,new z)),a&&(Wr.fromBufferAttribute(a,s),Gr.fromBufferAttribute(a,c),Kr.fromBufferAttribute(a,l),u.uv1=hr.getInterpolation(Xr,zr,Br,Vr,Wr,Gr,Kr,new z),u.uv2=u.uv1),o&&(qr.fromBufferAttribute(o,s),Jr.fromBufferAttribute(o,c),Yr.fromBufferAttribute(o,l),u.normal=hr.getInterpolation(Xr,zr,Br,Vr,qr,Jr,Yr,new V),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let e={a:s,b:c,c:l,normal:new V,materialIndex:0};hr.getNormal(zr,Br,Vr,e.normal),u.face=e}return u}var ei=class e extends K{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new G(c,3)),this.setAttribute(`normal`,new G(l,3)),this.setAttribute(`uv`,new G(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ti(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function ni(e){let t={};for(let n=0;n<e.length;n++){let r=ti(e[n]);for(let e in r)t[e]=r[e]}return t}function ri(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ii(e){return e.getRenderTarget()===null?e.outputColorSpace:Vt.workingColorSpace}var ai={clone:ti,merge:ni},oi=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,si=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ci=class extends Sr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=oi,this.fragmentShader=si,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ti(e.uniforms),this.uniformsGroups=ri(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},li=class extends rr{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new H,this.projectionMatrix=new H,this.projectionMatrixInverse=new H,this.coordinateSystem=rt}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ui=class extends li{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ct*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(st*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ct*2*Math.atan(Math.tan(st*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(st*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},di=-90,fi=1,pi=class extends rr{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ui(di,fi,e,t);r.layers=this.layers,this.add(r);let i=new ui(di,fi,e,t);i.layers=this.layers,this.add(i);let a=new ui(di,fi,e,t);a.layers=this.layers,this.add(a);let o=new ui(di,fi,e,t);o.layers=this.layers,this.add(o);let s=new ui(di,fi,e,t);s.layers=this.layers,this.add(s);let c=new ui(di,fi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},mi=class extends Xt{constructor(e,t,n,r,i,a,o,s,c,l){e=e===void 0?[]:e,t=t===void 0?301:t,super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},hi=class extends $t{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];t.encoding!==void 0&&(It(`THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace.`),t.colorSpace=t.encoding===3001?Ke:``),this.texture=new mi(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter===void 0?Te:t.minFilter}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ei(5,5,5),i=new ci({name:`CubemapFromEquirect`,uniforms:ti(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new q(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Te),new pi(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},gi=new V,_i=new V,vi=new B,yi=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=gi.subVectors(n,t).cross(_i.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(gi),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||vi.getNormalMatrix(e),r=this.coplanarPoint(gi).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},bi=new wn,xi=new V,Si=class{constructor(e=new yi,t=new yi,n=new yi,r=new yi,i=new yi,a=new yi){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=rt){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],g=r[12],_=r[13],v=r[14],y=r[15];if(n[0].setComponents(s-i,d-c,h-f,y-g).normalize(),n[1].setComponents(s+i,d+c,h+f,y+g).normalize(),n[2].setComponents(s+a,d+l,h+p,y+_).normalize(),n[3].setComponents(s-a,d-l,h-p,y-_).normalize(),n[4].setComponents(s-o,d-u,h-m,y-v).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,y+v).normalize();else if(t===2001)n[5].setComponents(o,u,m,v).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bi)}intersectsSprite(e){return bi.center.set(0,0,0),bi.radius=.7071067811865476,bi.applyMatrix4(e.matrixWorld),this.intersectsSphere(bi)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(xi.x=r.normal.x>0?e.max.x:e.min.x,xi.y=r.normal.y>0?e.max.y:e.min.y,xi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(xi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Ci(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function wi(e,t){let n=t.isWebGL2,r=new WeakMap;function i(t,r){let i=t.array,a=t.usage,o=i.byteLength,s=e.createBuffer();e.bindBuffer(r,s),e.bufferData(r,i,a),t.onUploadCallback();let c;if(i instanceof Float32Array)c=e.FLOAT;else if(i instanceof Uint16Array){if(t.isFloat16BufferAttribute){if(n)c=e.HALF_FLOAT;else throw Error(`THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.`)}else c=e.UNSIGNED_SHORT}else if(i instanceof Int16Array)c=e.SHORT;else if(i instanceof Uint32Array)c=e.UNSIGNED_INT;else if(i instanceof Int32Array)c=e.INT;else if(i instanceof Int8Array)c=e.BYTE;else if(i instanceof Uint8Array)c=e.UNSIGNED_BYTE;else if(i instanceof Uint8ClampedArray)c=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+i);return{buffer:s,type:c,bytesPerElement:i.BYTES_PER_ELEMENT,version:t.version,size:o}}function a(t,r,i){let a=r.array,o=r._updateRange,s=r.updateRanges;if(e.bindBuffer(i,t),o.count===-1&&s.length===0&&e.bufferSubData(i,0,a),s.length!==0){for(let t=0,r=s.length;t<r;t++){let r=s[t];n?e.bufferSubData(i,r.start*a.BYTES_PER_ELEMENT,a,r.start,r.count):e.bufferSubData(i,r.start*a.BYTES_PER_ELEMENT,a.subarray(r.start,r.start+r.count))}r.clearUpdateRanges()}o.count!==-1&&(n?e.bufferSubData(i,o.offset*a.BYTES_PER_ELEMENT,a,o.offset,o.count):e.bufferSubData(i,o.offset*a.BYTES_PER_ELEMENT,a.subarray(o.offset,o.offset+o.count)),o.count=-1),r.onUploadCallback()}function o(e){return e.isInterleavedBufferAttribute&&(e=e.data),r.get(e)}function s(t){t.isInterleavedBufferAttribute&&(t=t.data);let n=r.get(t);n&&(e.deleteBuffer(n.buffer),r.delete(t))}function c(e,t){if(e.isGLBufferAttribute){let t=r.get(e);(!t||t.version<e.version)&&r.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}e.isInterleavedBufferAttribute&&(e=e.data);let n=r.get(e);if(n===void 0)r.set(e,i(e,t));else if(n.version<e.version){if(n.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);a(n.buffer,e,t),n.version=e.version}}return{get:o,remove:s,update:c}}var Ti=class e extends K{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},J={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_fragment:`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Y={common:{diffuse:{value:new U(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new B}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new B}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new B}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new B},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new B},normalScale:{value:new z(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new B},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new B}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new B}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new B}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new U(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0},uvTransform:{value:new B}},sprite:{diffuse:{value:new U(16777215)},opacity:{value:1},center:{value:new z(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}}},Ei={basic:{uniforms:ni([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:J.meshbasic_vert,fragmentShader:J.meshbasic_frag},lambert:{uniforms:ni([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new U(0)}}]),vertexShader:J.meshlambert_vert,fragmentShader:J.meshlambert_frag},phong:{uniforms:ni([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30}}]),vertexShader:J.meshphong_vert,fragmentShader:J.meshphong_frag},standard:{uniforms:ni([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag},toon:{uniforms:ni([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new U(0)}}]),vertexShader:J.meshtoon_vert,fragmentShader:J.meshtoon_frag},matcap:{uniforms:ni([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:J.meshmatcap_vert,fragmentShader:J.meshmatcap_frag},points:{uniforms:ni([Y.points,Y.fog]),vertexShader:J.points_vert,fragmentShader:J.points_frag},dashed:{uniforms:ni([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:J.linedashed_vert,fragmentShader:J.linedashed_frag},depth:{uniforms:ni([Y.common,Y.displacementmap]),vertexShader:J.depth_vert,fragmentShader:J.depth_frag},normal:{uniforms:ni([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:J.meshnormal_vert,fragmentShader:J.meshnormal_frag},sprite:{uniforms:ni([Y.sprite,Y.fog]),vertexShader:J.sprite_vert,fragmentShader:J.sprite_frag},background:{uniforms:{uvTransform:{value:new B},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:J.background_vert,fragmentShader:J.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:J.backgroundCube_vert,fragmentShader:J.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:J.cube_vert,fragmentShader:J.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:J.equirect_vert,fragmentShader:J.equirect_frag},distanceRGBA:{uniforms:ni([Y.common,Y.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:J.distanceRGBA_vert,fragmentShader:J.distanceRGBA_frag},shadow:{uniforms:ni([Y.lights,Y.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:J.shadow_vert,fragmentShader:J.shadow_frag}};Ei.physical={uniforms:ni([Ei.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new B},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new B},clearcoatNormalScale:{value:new z(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new B},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new B},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new B},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new B},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new B},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new B},transmissionSamplerSize:{value:new z},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new B},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new B},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new B},anisotropyVector:{value:new z},anisotropyMap:{value:null},anisotropyMapTransform:{value:new B}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag};var Di={r:0,b:0,g:0};function Oi(e,t,n,r,i,a,o){let s=new U(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(a,m){let g=!1,_=m.isScene===!0?m.background:null;_&&_.isTexture&&(_=(m.backgroundBlurriness>0?n:t).get(_)),_===null?h(s,c):_&&_.isColor&&(h(_,1),g=!0);let v=e.xr.getEnvironmentBlendMode();v===`additive`?r.buffers.color.setClear(0,0,0,1,o):v===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||g)&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),_&&(_.isCubeTexture||_.mapping===306)?(u===void 0&&(u=new q(new ei(1,1,1),new ci({name:`BackgroundCubeMaterial`,uniforms:ti(Ei.backgroundCube.uniforms),vertexShader:Ei.backgroundCube.vertexShader,fragmentShader:Ei.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),u.material.uniforms.envMap.value=_,u.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,u.material.toneMapped=Vt.getTransfer(_.colorSpace)!==Ze,(d!==_||f!==_.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=_,f=_.version,p=e.toneMapping),u.layers.enableAll(),a.unshift(u,u.geometry,u.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new q(new Ti(2,2),new ci({name:`BackgroundMaterial`,uniforms:ti(Ei.background.uniforms),vertexShader:Ei.background.vertexShader,fragmentShader:Ei.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,l.material.toneMapped=Vt.getTransfer(_.colorSpace)!==Ze,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(d!==_||f!==_.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=_,f=_.version,p=e.toneMapping),l.layers.enableAll(),a.unshift(l,l.geometry,l.material,0,0,null))}function h(t,n){t.getRGB(Di,ii(e)),r.buffers.color.setClear(Di.r,Di.g,Di.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:m}}function ki(e,t,n,r){let i=e.getParameter(e.MAX_VERTEX_ATTRIBS),a=r.isWebGL2?null:t.get(`OES_vertex_array_object`),o=r.isWebGL2||a!==null,s={},c=g(null),l=c,u=!1;function d(t,r,i,a,s){let c=!1;if(o){let e=h(a,i,r);l!==e&&(l=e,p(l.object)),c=_(t,a,i,s),c&&v(t,a,i,s)}else{let e=r.wireframe===!0;(l.geometry!==a.id||l.program!==i.id||l.wireframe!==e)&&(l.geometry=a.id,l.program=i.id,l.wireframe=e,c=!0)}s!==null&&n.update(s,e.ELEMENT_ARRAY_BUFFER),(c||u)&&(u=!1,w(t,r,i,a),s!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(s).buffer))}function f(){return r.isWebGL2?e.createVertexArray():a.createVertexArrayOES()}function p(t){return r.isWebGL2?e.bindVertexArray(t):a.bindVertexArrayOES(t)}function m(t){return r.isWebGL2?e.deleteVertexArray(t):a.deleteVertexArrayOES(t)}function h(e,t,n){let r=n.wireframe===!0,i=s[e.id];i===void 0&&(i={},s[e.id]=i);let a=i[t.id];a===void 0&&(a={},i[t.id]=a);let o=a[r];return o===void 0&&(o=g(f()),a[r]=o),o}function g(e){let t=[],n=[],r=[];for(let e=0;e<i;e++)t[e]=0,n[e]=0,r[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:n,attributeDivisors:r,object:e,attributes:{},index:null}}function _(e,t,n,r){let i=l.attributes,a=t.attributes,o=0,s=n.getAttributes();for(let t in s)if(s[t].location>=0){let n=i[t],r=a[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;o++}return l.attributesNum!==o||l.index!==r}function v(e,t,n,r){let i={},a=t.attributes,o=0,s=n.getAttributes();for(let t in s)if(s[t].location>=0){let n=a[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,o++}l.attributes=i,l.attributesNum=o,l.index=r}function y(){let e=l.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function b(e){x(e,0)}function x(n,i){let a=l.newAttributes,o=l.enabledAttributes,s=l.attributeDivisors;a[n]=1,o[n]===0&&(e.enableVertexAttribArray(n),o[n]=1),s[n]!==i&&((r.isWebGL2?e:t.get(`ANGLE_instanced_arrays`))[r.isWebGL2?`vertexAttribDivisor`:`vertexAttribDivisorANGLE`](n,i),s[n]=i)}function S(){let t=l.newAttributes,n=l.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function C(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function w(i,a,o,s){if(r.isWebGL2===!1&&(i.isInstancedMesh||s.isInstancedBufferGeometry)&&t.get(`ANGLE_instanced_arrays`)===null)return;y();let c=s.attributes,l=o.getAttributes(),u=a.defaultAttributeValues;for(let t in l){let a=l[t];if(a.location>=0){let o=c[t];if(o===void 0&&(t===`instanceMatrix`&&i.instanceMatrix&&(o=i.instanceMatrix),t===`instanceColor`&&i.instanceColor&&(o=i.instanceColor)),o!==void 0){let t=o.normalized,c=o.itemSize,l=n.get(o);if(l===void 0)continue;let u=l.buffer,d=l.type,f=l.bytesPerElement,p=r.isWebGL2===!0&&(d===e.INT||d===e.UNSIGNED_INT||o.gpuType===1013);if(o.isInterleavedBufferAttribute){let n=o.data,r=n.stride,l=o.offset;if(n.isInstancedInterleavedBuffer){for(let e=0;e<a.locationSize;e++)x(a.location+e,n.meshPerAttribute);i.isInstancedMesh!==!0&&s._maxInstanceCount===void 0&&(s._maxInstanceCount=n.meshPerAttribute*n.count)}else for(let e=0;e<a.locationSize;e++)b(a.location+e);e.bindBuffer(e.ARRAY_BUFFER,u);for(let e=0;e<a.locationSize;e++)C(a.location+e,c/a.locationSize,d,t,r*f,(l+c/a.locationSize*e)*f,p)}else{if(o.isInstancedBufferAttribute){for(let e=0;e<a.locationSize;e++)x(a.location+e,o.meshPerAttribute);i.isInstancedMesh!==!0&&s._maxInstanceCount===void 0&&(s._maxInstanceCount=o.meshPerAttribute*o.count)}else for(let e=0;e<a.locationSize;e++)b(a.location+e);e.bindBuffer(e.ARRAY_BUFFER,u);for(let e=0;e<a.locationSize;e++)C(a.location+e,c/a.locationSize,d,t,c*f,c/a.locationSize*e*f,p)}}else if(u!==void 0){let n=u[t];if(n!==void 0)switch(n.length){case 2:e.vertexAttrib2fv(a.location,n);break;case 3:e.vertexAttrib3fv(a.location,n);break;case 4:e.vertexAttrib4fv(a.location,n);break;default:e.vertexAttrib1fv(a.location,n)}}}}S()}function T(){O();for(let e in s){let t=s[e];for(let e in t){let n=t[e];for(let e in n)m(n[e].object),delete n[e];delete t[e]}delete s[e]}}function E(e){if(s[e.id]===void 0)return;let t=s[e.id];for(let e in t){let n=t[e];for(let e in n)m(n[e].object),delete n[e];delete t[e]}delete s[e.id]}function D(e){for(let t in s){let n=s[t];if(n[e.id]===void 0)continue;let r=n[e.id];for(let e in r)m(r[e].object),delete r[e];delete n[e.id]}}function O(){k(),u=!0,l!==c&&(l=c,p(l.object))}function k(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:d,reset:O,resetDefaultState:k,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfProgram:D,initAttributes:y,enableAttribute:b,disableUnusedAttributes:S}}function Ai(e,t,n,r){let i=r.isWebGL2,a;function o(e){a=e}function s(t,r){e.drawArrays(a,t,r),n.update(r,a,1)}function c(r,o,s){if(s===0)return;let c,l;if(i)c=e,l=`drawArraysInstanced`;else if(c=t.get(`ANGLE_instanced_arrays`),l=`drawArraysInstancedANGLE`,c===null){console.error(`THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.`);return}c[l](a,r,o,s),n.update(o,a,s)}function l(e,r,i){if(i===0)return;let o=t.get(`WEBGL_multi_draw`);if(o===null)for(let t=0;t<i;t++)this.render(e[t],r[t]);else{o.multiDrawArraysWEBGL(a,e,0,r,0,i);let t=0;for(let e=0;e<i;e++)t+=r[e];n.update(t,a,1)}}this.setMode=o,this.render=s,this.renderInstances=c,this.renderMultiDraw=l}function ji(e,t,n){let r;function i(){if(r!==void 0)return r;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);r=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=typeof WebGL2RenderingContext<`u`&&e.constructor.name===`WebGL2RenderingContext`,s=n.precision===void 0?`highp`:n.precision,c=a(s);c!==s&&(console.warn(`THREE.WebGLRenderer:`,s,`not supported, using`,c,`instead.`),s=c);let l=o||t.has(`WEBGL_draw_buffers`),u=n.logarithmicDepthBuffer===!0,d=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=e.getParameter(e.MAX_TEXTURE_SIZE),m=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),h=e.getParameter(e.MAX_VERTEX_ATTRIBS),g=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),_=e.getParameter(e.MAX_VARYING_VECTORS),v=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),y=f>0,b=o||t.has(`OES_texture_float`),x=y&&b,S=o?e.getParameter(e.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:i,getMaxPrecision:a,precision:s,logarithmicDepthBuffer:u,maxTextures:d,maxVertexTextures:f,maxTextureSize:p,maxCubemapSize:m,maxAttributes:h,maxVertexUniforms:g,maxVaryings:_,maxFragmentUniforms:v,vertexTextures:y,floatFragmentTextures:b,floatVertexTextures:x,maxSamples:S}}function Mi(e){let t=this,n=null,r=0,i=!1,a=!1,o=new yi,s=new B,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function Ni(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(r){if(r&&r.isTexture){let a=r.mapping;if(a===303||a===304){if(t.has(r)){let e=t.get(r).texture;return n(e,r.mapping)}{let a=r.image;if(a&&a.height>0){let o=new hi(a.height/2);return o.fromEquirectangularTexture(e,r),t.set(r,o),r.addEventListener(`dispose`,i),n(o.texture,r.mapping)}return null}}}return r}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function a(){t=new WeakMap}return{get:r,dispose:a}}var Pi=class extends li{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Fi=4,Ii=[.125,.215,.35,.446,.526,.582],Li=20,Ri=new Pi,zi=new U,Bi=null,Vi=0,Hi=0,Ui=(1+Math.sqrt(5))/2,Wi=1/Ui,Gi=[new V(1,1,1),new V(-1,1,1),new V(1,1,-1),new V(-1,1,-1),new V(0,Ui,Wi),new V(0,Ui,-Wi),new V(Wi,0,Ui),new V(-Wi,0,Ui),new V(Ui,Wi,0),new V(-Ui,Wi,0)],Ki=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){Bi=this._renderer.getRenderTarget(),Vi=this._renderer.getActiveCubeFace(),Hi=this._renderer.getActiveMipmapLevel(),this._setSize(256);let i=this._allocateTargets();return i.depthBuffer=!0,this._sceneToCubeUV(e,n,r,i),t>0&&this._blur(i,0,0,t),this._applyPMREM(i),this._cleanup(i),i}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Qi(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zi(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Bi,Vi,Hi),e.scissorTest=!1,Yi(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Bi=this._renderer.getRenderTarget(),Vi=this._renderer.getActiveCubeFace(),Hi=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Te,minFilter:Te,generateMipmaps:!1,type:je,format:Ne,colorSpace:qe,depthBuffer:!1},r=Ji(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ji(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=qi(r)),this._blurMaterial=Xi(r,e,t)}return r}_compileMaterial(e){let t=new q(this._lodPlanes[0],e);this._renderer.compile(t,Ri)}_sceneToCubeUV(e,t,n,r){let i=new ui(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],s=this._renderer,c=s.autoClear,l=s.toneMapping;s.getClearColor(zi),s.toneMapping=0,s.autoClear=!1;let u=new Cr({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),d=new q(new ei,u),f=!1,p=e.background;p?p.isColor&&(u.color.copy(p),e.background=null,f=!0):(u.color.copy(zi),f=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(i.up.set(0,a[t],0),i.lookAt(o[t],0,0)):n===1?(i.up.set(0,0,a[t]),i.lookAt(0,o[t],0)):(i.up.set(0,a[t],0),i.lookAt(0,0,o[t]));let c=this._cubeSize;Yi(r,n*c,t>2?c:0,c,c),s.setRenderTarget(r),f&&s.render(d,i),s.render(e,i)}d.geometry.dispose(),d.material.dispose(),s.toneMapping=l,s.autoClear=c,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Qi()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Zi());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new q(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Yi(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Ri)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let t=1;t<this._lodPlanes.length;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),r=Gi[(t-1)%Gi.length];this._blur(e,t-1,t,n,r)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new q(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):Li;m>Li&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Li}`);let h=[],g=0;for(let e=0;e<Li;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];Yi(t,3*v*(r>_-Fi?r-_+Fi:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,Ri)}};function qi(e){let t=[],n=[],r=[],i=e,a=e-Fi+1+Ii.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-Fi?s=Ii[o-e+Fi-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new K;h.setAttribute(`position`,new W(f,3)),h.setAttribute(`uv`,new W(p,2)),h.setAttribute(`faceIndex`,new W(m,1)),t.push(h),i>Fi&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function Ji(e,t,n){let r=new $t(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Yi(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Xi(e,t,n){let r=new Float32Array(Li),i=new V(0,1,0);return new ci({name:`SphericalGaussianBlur`,defines:{n:Li,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:$i(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Zi(){return new ci({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:$i(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Qi(){return new ci({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:$i(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function $i(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ea(e){let t=new WeakMap,n=null;function r(r){if(r&&r.isTexture){let o=r.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){if(r.isRenderTargetTexture&&r.needsPMREMUpdate===!0){r.needsPMREMUpdate=!1;let i=t.get(r);return n===null&&(n=new Ki(e)),i=s?n.fromEquirectangular(r,i):n.fromCubemap(r,i),t.set(r,i),i.texture}if(t.has(r))return t.get(r).texture;{let o=r.image;if(s&&o&&o.height>0||c&&o&&i(o)){n===null&&(n=new Ki(e));let i=s?n.fromEquirectangular(r):n.fromCubemap(r);return t.set(r,i),r.addEventListener(`dispose`,a),i.texture}return null}}}return r}function i(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:r,dispose:o}}function ta(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(e){e.isWebGL2?(n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`)):(n(`WEBGL_depth_texture`),n(`OES_texture_float`),n(`OES_texture_half_float`),n(`OES_texture_half_float_linear`),n(`OES_standard_derivatives`),n(`OES_element_index_uint`),n(`OES_vertex_array_object`),n(`ANGLE_instanced_arrays`)),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`)},get:function(e){let t=n(e);return t===null&&console.warn(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function na(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);for(let e in s.morphAttributes){let n=s.morphAttributes[e];for(let e=0,r=n.length;e<r;e++)t.remove(n[e])}s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER);let i=n.morphAttributes;for(let n in i){let r=i[n];for(let n=0,i=r.length;n<i;n++)t.update(r[n],e.ARRAY_BUFFER)}}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(Mt(n)?Dr:Er)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function ra(e,t,n,r){let i=r.isWebGL2,a;function o(e){a=e}let s,c;function l(e){s=e.type,c=e.bytesPerElement}function u(t,r){e.drawElements(a,r,s,t*c),n.update(r,a,1)}function d(r,o,l){if(l===0)return;let u,d;if(i)u=e,d=`drawElementsInstanced`;else if(u=t.get(`ANGLE_instanced_arrays`),d=`drawElementsInstancedANGLE`,u===null){console.error(`THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.`);return}u[d](a,o,s,r*c,l),n.update(o,a,l)}function f(e,r,i){if(i===0)return;let o=t.get(`WEBGL_multi_draw`);if(o===null)for(let t=0;t<i;t++)this.render(e[t]/c,r[t]);else{o.multiDrawElementsWEBGL(a,r,0,s,e,0,i);let t=0;for(let e=0;e<i;e++)t+=r[e];n.update(t,a,1)}}this.setMode=o,this.setIndex=l,this.render=u,this.renderInstances=d,this.renderMultiDraw=f}function ia(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function aa(e,t){return e[0]-t[0]}function oa(e,t){return Math.abs(t[1])-Math.abs(e[1])}function sa(e,t,n){let r={},i=new Float32Array(8),a=new WeakMap,o=new Zt,s=[];for(let e=0;e<8;e++)s[e]=[e,0];function c(c,l,u){let d=c.morphTargetInfluences;if(t.isWebGL2===!0){let r=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,i=r===void 0?0:r.length,s=a.get(l);if(s===void 0||s.count!==i){s!==void 0&&s.texture.dispose();let e=l.morphAttributes.position!==void 0,n=l.morphAttributes.normal!==void 0,r=l.morphAttributes.color!==void 0,c=l.morphAttributes.position||[],u=l.morphAttributes.normal||[],d=l.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),r===!0&&(f=3);let p=l.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*i),g=new en(h,p,m,i);g.type=Ae,g.needsUpdate=!0;let _=f*4;for(let t=0;t<i;t++){let i=c[t],a=u[t],s=d[t],l=p*m*4*t;for(let t=0;t<i.count;t++){let c=t*_;e===!0&&(o.fromBufferAttribute(i,t),h[l+c+0]=o.x,h[l+c+1]=o.y,h[l+c+2]=o.z,h[l+c+3]=0),n===!0&&(o.fromBufferAttribute(a,t),h[l+c+4]=o.x,h[l+c+5]=o.y,h[l+c+6]=o.z,h[l+c+7]=0),r===!0&&(o.fromBufferAttribute(s,t),h[l+c+8]=o.x,h[l+c+9]=o.y,h[l+c+10]=o.z,h[l+c+11]=s.itemSize===4?o.w:1)}}s={count:i,texture:g,size:new z(p,m)},a.set(l,s);function v(){g.dispose(),a.delete(l),l.removeEventListener(`dispose`,v)}l.addEventListener(`dispose`,v)}let c=0;for(let e=0;e<d.length;e++)c+=d[e];let f=l.morphTargetsRelative?1:1-c;u.getUniforms().setValue(e,`morphTargetBaseInfluence`,f),u.getUniforms().setValue(e,`morphTargetInfluences`,d),u.getUniforms().setValue(e,`morphTargetsTexture`,s.texture,n),u.getUniforms().setValue(e,`morphTargetsTextureSize`,s.size)}else{let t=d===void 0?0:d.length,n=r[l.id];if(n===void 0||n.length!==t){n=[];for(let e=0;e<t;e++)n[e]=[e,0];r[l.id]=n}for(let e=0;e<t;e++){let t=n[e];t[0]=e,t[1]=d[e]}n.sort(oa);for(let e=0;e<8;e++)e<t&&n[e][1]?(s[e][0]=n[e][0],s[e][1]=n[e][1]):(s[e][0]=2**53-1,s[e][1]=0);s.sort(aa);let a=l.morphAttributes.position,o=l.morphAttributes.normal,c=0;for(let e=0;e<8;e++){let t=s[e],n=t[0],r=t[1];n!==2**53-1&&r?(a&&l.getAttribute(`morphTarget`+e)!==a[n]&&l.setAttribute(`morphTarget`+e,a[n]),o&&l.getAttribute(`morphNormal`+e)!==o[n]&&l.setAttribute(`morphNormal`+e,o[n]),i[e]=r,c+=r):(a&&l.hasAttribute(`morphTarget`+e)===!0&&l.deleteAttribute(`morphTarget`+e),o&&l.hasAttribute(`morphNormal`+e)===!0&&l.deleteAttribute(`morphNormal`+e),i[e]=0)}let f=l.morphTargetsRelative?1:1-c;u.getUniforms().setValue(e,`morphTargetBaseInfluence`,f),u.getUniforms().setValue(e,`morphTargetInfluences`,i)}}return{update:c}}function ca(e,t,n,r){let i=new WeakMap;function a(a){let o=r.render.frame,c=a.geometry,l=t.get(a,c);if(i.get(l)!==o&&(t.update(l),i.set(l,o)),a.isInstancedMesh&&(a.hasEventListener(`dispose`,s)===!1&&a.addEventListener(`dispose`,s),i.get(a)!==o&&(n.update(a.instanceMatrix,e.ARRAY_BUFFER),a.instanceColor!==null&&n.update(a.instanceColor,e.ARRAY_BUFFER),i.set(a,o))),a.isSkinnedMesh){let e=a.skeleton;i.get(e)!==o&&(e.update(),i.set(e,o))}return l}function o(){i=new WeakMap}function s(e){let t=e.target;t.removeEventListener(`dispose`,s),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:a,dispose:o}}var la=class extends Xt{constructor(e,t,n,r,i,a,o,s,c,l){if(l=l===void 0?Pe:l,l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);n===void 0&&l===1026&&(n=ke),n===void 0&&l===1027&&(n=Me),super(null,r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o===void 0?Se:o,this.minFilter=s===void 0?Se:s,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ua=new Xt,da=new la(1,1);da.compareFunction=515;var fa=new en,pa=new tn,ma=new mi,ha=[],ga=[],_a=new Float32Array(16),va=new Float32Array(9),ya=new Float32Array(4);function ba(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ha[i];if(a===void 0&&(a=new Float32Array(i),ha[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function xa(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Sa(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Ca(e,t){let n=ga[t];n===void 0&&(n=new Int32Array(t),ga[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function wa(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Ta(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xa(n,t))return;e.uniform2fv(this.addr,t),Sa(n,t)}}function Ea(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(xa(n,t))return;e.uniform3fv(this.addr,t),Sa(n,t)}}function Da(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xa(n,t))return;e.uniform4fv(this.addr,t),Sa(n,t)}}function Oa(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xa(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Sa(n,t)}else{if(xa(n,r))return;ya.set(r),e.uniformMatrix2fv(this.addr,!1,ya),Sa(n,r)}}function ka(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xa(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Sa(n,t)}else{if(xa(n,r))return;va.set(r),e.uniformMatrix3fv(this.addr,!1,va),Sa(n,r)}}function Aa(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xa(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Sa(n,t)}else{if(xa(n,r))return;_a.set(r),e.uniformMatrix4fv(this.addr,!1,_a),Sa(n,r)}}function ja(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Ma(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xa(n,t))return;e.uniform2iv(this.addr,t),Sa(n,t)}}function Na(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xa(n,t))return;e.uniform3iv(this.addr,t),Sa(n,t)}}function Pa(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xa(n,t))return;e.uniform4iv(this.addr,t),Sa(n,t)}}function Fa(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Ia(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xa(n,t))return;e.uniform2uiv(this.addr,t),Sa(n,t)}}function La(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xa(n,t))return;e.uniform3uiv(this.addr,t),Sa(n,t)}}function Ra(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xa(n,t))return;e.uniform4uiv(this.addr,t),Sa(n,t)}}function za(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a=this.type===e.SAMPLER_2D_SHADOW?da:ua;n.setTexture2D(t||a,i)}function Ba(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||pa,i)}function Va(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||ma,i)}function Ha(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||fa,i)}function Ua(e){switch(e){case 5126:return wa;case 35664:return Ta;case 35665:return Ea;case 35666:return Da;case 35674:return Oa;case 35675:return ka;case 35676:return Aa;case 5124:case 35670:return ja;case 35667:case 35671:return Ma;case 35668:case 35672:return Na;case 35669:case 35673:return Pa;case 5125:return Fa;case 36294:return Ia;case 36295:return La;case 36296:return Ra;case 35678:case 36198:case 36298:case 36306:case 35682:return za;case 35679:case 36299:case 36307:return Ba;case 35680:case 36300:case 36308:case 36293:return Va;case 36289:case 36303:case 36311:case 36292:return Ha}}function Wa(e,t){e.uniform1fv(this.addr,t)}function Ga(e,t){let n=ba(t,this.size,2);e.uniform2fv(this.addr,n)}function Ka(e,t){let n=ba(t,this.size,3);e.uniform3fv(this.addr,n)}function qa(e,t){let n=ba(t,this.size,4);e.uniform4fv(this.addr,n)}function Ja(e,t){let n=ba(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ya(e,t){let n=ba(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Xa(e,t){let n=ba(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Za(e,t){e.uniform1iv(this.addr,t)}function Qa(e,t){e.uniform2iv(this.addr,t)}function $a(e,t){e.uniform3iv(this.addr,t)}function eo(e,t){e.uniform4iv(this.addr,t)}function to(e,t){e.uniform1uiv(this.addr,t)}function no(e,t){e.uniform2uiv(this.addr,t)}function ro(e,t){e.uniform3uiv(this.addr,t)}function io(e,t){e.uniform4uiv(this.addr,t)}function ao(e,t,n){let r=this.cache,i=t.length,a=Ca(n,i);xa(r,a)||(e.uniform1iv(this.addr,a),Sa(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||ua,a[e])}function oo(e,t,n){let r=this.cache,i=t.length,a=Ca(n,i);xa(r,a)||(e.uniform1iv(this.addr,a),Sa(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||pa,a[e])}function so(e,t,n){let r=this.cache,i=t.length,a=Ca(n,i);xa(r,a)||(e.uniform1iv(this.addr,a),Sa(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||ma,a[e])}function co(e,t,n){let r=this.cache,i=t.length,a=Ca(n,i);xa(r,a)||(e.uniform1iv(this.addr,a),Sa(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||fa,a[e])}function lo(e){switch(e){case 5126:return Wa;case 35664:return Ga;case 35665:return Ka;case 35666:return qa;case 35674:return Ja;case 35675:return Ya;case 35676:return Xa;case 5124:case 35670:return Za;case 35667:case 35671:return Qa;case 35668:case 35672:return $a;case 35669:case 35673:return eo;case 5125:return to;case 36294:return no;case 36295:return ro;case 36296:return io;case 35678:case 36198:case 36298:case 36306:case 35682:return ao;case 35679:case 36299:case 36307:return oo;case 35680:case 36300:case 36308:case 36293:return so;case 36289:case 36303:case 36311:case 36292:return co}}var uo=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ua(t.type)}},fo=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=lo(t.type)}},po=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},mo=/(\w+)(\])?(\[|\.)?/g;function ho(e,t){e.seq.push(t),e.map[t.id]=t}function go(e,t,n){let r=e.name,i=r.length;for(mo.lastIndex=0;;){let a=mo.exec(r),o=mo.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){ho(n,l===void 0?new uo(s,e,t):new fo(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new po(s),ho(n,e)),n=e}}}var _o=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);go(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function vo(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var yo=37297,bo=0;function xo(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}function So(e){let t=Vt.getPrimaries(Vt.workingColorSpace),n=Vt.getPrimaries(e),r;switch(t===n?r=``:t===`p3`&&n===`rec709`?r=`LinearDisplayP3ToLinearSRGB`:t===`rec709`&&n===`p3`&&(r=`LinearSRGBToLinearDisplayP3`),e){case qe:case Ye:return[r,`LinearTransferOETF`];case Ke:case Je:return[r,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space:`,e),[r,`LinearTransferOETF`]}}function Co(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=e.getShaderInfoLog(t).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+xo(e.getShaderSource(t),r)}return i}function wo(e,t){let n=So(t);return`vec4 ${e}( vec4 value ) { return ${n[0]}( ${n[1]}( value ) ); }`}function To(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`OptimizedCineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}function Eo(e){return[e.extensionDerivatives||e.envMapCubeUVHeight||e.bumpMap||e.normalMapTangentSpace||e.clearcoatNormalMap||e.flatShading||e.shaderID===`physical`?`#extension GL_OES_standard_derivatives : enable`:``,(e.extensionFragDepth||e.logarithmicDepthBuffer)&&e.rendererExtensionFragDepth?`#extension GL_EXT_frag_depth : enable`:``,e.extensionDrawBuffers&&e.rendererExtensionDrawBuffers?`#extension GL_EXT_draw_buffers : require`:``,(e.extensionShaderTextureLOD||e.envMap||e.transmission)&&e.rendererExtensionShaderTextureLod?`#extension GL_EXT_shader_texture_lod : enable`:``].filter(Ao).join(`
`)}function Do(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``].filter(Ao).join(`
`)}function Oo(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function ko(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Ao(e){return e!==``}function jo(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Mo(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var No=/^[ \t]*#include +<([\w\d./]+)>/gm;function Po(e){return e.replace(No,Io)}var Fo=new Map([[`encodings_fragment`,`colorspace_fragment`],[`encodings_pars_fragment`,`colorspace_pars_fragment`],[`output_fragment`,`opaque_fragment`]]);function Io(e,t){let n=J[t];if(n===void 0){let e=Fo.get(t);if(e!==void 0)n=J[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return Po(n)}var Lo=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ro(e){return e.replace(Lo,zo)}function zo(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Bo(e){let t=`precision `+e.precision+` float;
precision `+e.precision+` int;`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function Vo(e){let t=`SHADOWMAP_TYPE_BASIC`;return e.shadowMapType===1?t=`SHADOWMAP_TYPE_PCF`:e.shadowMapType===2?t=`SHADOWMAP_TYPE_PCF_SOFT`:e.shadowMapType===3&&(t=`SHADOWMAP_TYPE_VSM`),t}function Ho(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function Uo(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function Wo(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function Go(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Ko(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Vo(n),l=Ho(n),u=Uo(n),d=Wo(n),f=Go(n),p=n.isWebGL2?``:Eo(n),m=Do(n),h=Oo(a),g=i.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(Ao).join(`
`),_.length>0&&(_+=`
`),v=[p,`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(Ao).join(`
`),v.length>0&&(v+=`
`)):(_=[Bo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors&&n.isWebGL2?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0&&n.isWebGL2?`#define MORPHTARGETS_TEXTURE`:``,n.morphTargetsCount>0&&n.isWebGL2?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0&&n.isWebGL2?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.useLegacyLights?`#define LEGACY_LIGHTS`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.logarithmicDepthBuffer&&n.rendererExtensionFragDepth?`#define USE_LOGDEPTHBUF_EXT`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )`,`	attribute vec3 morphTarget0;`,`	attribute vec3 morphTarget1;`,`	attribute vec3 morphTarget2;`,`	attribute vec3 morphTarget3;`,`	#ifdef USE_MORPHNORMALS`,`		attribute vec3 morphNormal0;`,`		attribute vec3 morphNormal1;`,`		attribute vec3 morphNormal2;`,`		attribute vec3 morphNormal3;`,`	#else`,`		attribute vec3 morphTarget4;`,`		attribute vec3 morphTarget5;`,`		attribute vec3 morphTarget6;`,`		attribute vec3 morphTarget7;`,`	#endif`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Ao).join(`
`),v=[p,Bo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.useLegacyLights?`#define LEGACY_LIGHTS`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.logarithmicDepthBuffer&&n.rendererExtensionFragDepth?`#define USE_LOGDEPTHBUF_EXT`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:J.tonemapping_pars_fragment,n.toneMapping===0?``:To(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,J.colorspace_pars_fragment,wo(`linearToOutputTexel`,n.outputColorSpace),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Ao).join(`
`)),o=Po(o),o=jo(o,n),o=Mo(o,n),s=Po(s),s=jo(s,n),s=Mo(s,n),o=Ro(o),s=Ro(s),n.isWebGL2&&n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`precision mediump sampler2DArray;`,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`precision mediump sampler2DArray;`,`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+o,x=y+v+s,S=vo(i,i.VERTEX_SHADER,b),C=vo(i,i.FRAGMENT_SHADER,x);i.attachShader(g,S),i.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&i.bindAttribLocation(g,0,`position`):i.bindAttribLocation(g,0,n.index0AttributeName),i.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(g).trim(),r=i.getShaderInfoLog(S).trim(),a=i.getShaderInfoLog(C).trim(),o=!0,s=!0;if(i.getProgramParameter(g,i.LINK_STATUS)===!1){if(o=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,g,S,C);else{let e=Co(i,S,`vertex`),t=Co(i,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(g,i.VALIDATE_STATUS)+`

Program Info Log: `+n+`
`+e+`
`+t)}}else n===``?(r===``||a===``)&&(s=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,n);s&&(t.diagnostics={runnable:o,programLog:n,vertexShader:{log:r,prefix:_},fragmentShader:{log:a,prefix:v}})}i.deleteShader(S),i.deleteShader(C),T=new _o(i,g),E=ko(i,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=i.getProgramParameter(g,yo)),D},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=bo++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var qo=0,Jo=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Yo(e),t.set(e,n)),n}},Yo=class{constructor(e){this.id=qo++,this.code=e,this.usedTimes=0}};function Xo(e,t,n,r,i,a,o){let s=new Un,c=new Jo,l=[],u=i.isWebGL2,d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return e===0?`uv`:`uv${e}`}function g(a,s,l,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision),p!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`));let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0;y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3);let D,O,k,A;if(C){let e=Ei[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),M=_.isInstancedMesh===!0,ee=_.isBatchedMesh===!0,te=!!a.map,ne=!!a.matcap,re=!!x,ie=!!a.aoMap,ae=!!a.lightMap,oe=!!a.bumpMap,se=!!a.normalMap,ce=!!a.displacementMap,le=!!a.emissiveMap,ue=!!a.metalnessMap,de=!!a.roughnessMap,fe=a.anisotropy>0,pe=a.clearcoat>0,N=a.iridescence>0,me=a.sheen>0,he=a.transmission>0,P=fe&&!!a.anisotropyMap,F=pe&&!!a.clearcoatMap,I=pe&&!!a.clearcoatNormalMap,ge=pe&&!!a.clearcoatRoughnessMap,L=N&&!!a.iridescenceMap,_e=N&&!!a.iridescenceThicknessMap,ve=me&&!!a.sheenColorMap,ye=me&&!!a.sheenRoughnessMap,be=!!a.specularMap,xe=!!a.specularColorMap,Se=!!a.specularIntensityMap,Ce=he&&!!a.transmissionMap,we=he&&!!a.thicknessMap,Te=!!a.gradientMap,Ee=!!a.alphaMap,De=a.alphaTest>0,Oe=!!a.alphaHash,ke=!!a.extensions,Ae=!!y.attributes.uv1,je=!!y.attributes.uv2,Me=!!y.attributes.uv3,Ne=0;return a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(Ne=e.toneMapping),{isWebGL2:u,shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:ee,instancing:M,instancingColor:M&&_.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:qe,map:te,matcap:ne,envMap:re,envMapMode:re&&x.mapping,envMapCubeUVHeight:S,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:f&&ce,emissiveMap:le,normalMapObjectSpace:se&&a.normalMapType===1,normalMapTangentSpace:se&&a.normalMapType===0,metalnessMap:ue,roughnessMap:de,anisotropy:fe,anisotropyMap:P,clearcoat:pe,clearcoatMap:F,clearcoatNormalMap:I,clearcoatRoughnessMap:ge,iridescence:N,iridescenceMap:L,iridescenceThicknessMap:_e,sheen:me,sheenColorMap:ve,sheenRoughnessMap:ye,specularMap:be,specularColorMap:xe,specularIntensityMap:Se,transmission:he,transmissionMap:Ce,thicknessMap:we,gradientMap:Te,opaque:a.transparent===!1&&a.blending===1,alphaMap:Ee,alphaTest:De,alphaHash:Oe,combine:a.combine,mapUv:te&&h(a.map.channel),aoMapUv:ie&&h(a.aoMap.channel),lightMapUv:ae&&h(a.lightMap.channel),bumpMapUv:oe&&h(a.bumpMap.channel),normalMapUv:se&&h(a.normalMap.channel),displacementMapUv:ce&&h(a.displacementMap.channel),emissiveMapUv:le&&h(a.emissiveMap.channel),metalnessMapUv:ue&&h(a.metalnessMap.channel),roughnessMapUv:de&&h(a.roughnessMap.channel),anisotropyMapUv:P&&h(a.anisotropyMap.channel),clearcoatMapUv:F&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:I&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ge&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:L&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:_e&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:ye&&h(a.sheenRoughnessMap.channel),specularMapUv:be&&h(a.specularMap.channel),specularColorMapUv:xe&&h(a.specularColorMap.channel),specularIntensityMapUv:Se&&h(a.specularIntensityMap.channel),transmissionMapUv:Ce&&h(a.transmissionMap.channel),thicknessMapUv:we&&h(a.thicknessMap.channel),alphaMapUv:Ee&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(se||fe),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,vertexUv1s:Ae,vertexUv2s:je,vertexUv3s:Me,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(te||Ee),fog:!!v,useFog:a.fog===!0,fogExp2:v&&v.isFogExp2,flatShading:a.flatShading===!0,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ne,useLegacyLights:e._useLegacyLights,decodeVideoTexture:te&&a.map.isVideoTexture===!0&&Vt.getTransfer(a.map.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionDerivatives:ke&&a.extensions.derivatives===!0,extensionFragDepth:ke&&a.extensions.fragDepth===!0,extensionDrawBuffers:ke&&a.extensions.drawBuffers===!0,extensionShaderTextureLOD:ke&&a.extensions.shaderTextureLOD===!0,extensionClipCullDistance:ke&&a.extensions.clipCullDistance&&r.has(`WEBGL_clip_cull_distance`),rendererExtensionFragDepth:u||r.has(`EXT_frag_depth`),rendererExtensionDrawBuffers:u||r.has(`WEBGL_draw_buffers`),rendererExtensionShaderTextureLod:u||r.has(`EXT_shader_texture_lod`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()}}function _(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(v(n,t),y(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function v(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function y(e,t){s.disableAll(),t.isWebGL2&&s.enable(0),t.supportsVertexTextures&&s.enable(1),t.instancing&&s.enable(2),t.instancingColor&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.skinning&&s.enable(4),t.morphTargets&&s.enable(5),t.morphNormals&&s.enable(6),t.morphColors&&s.enable(7),t.premultipliedAlpha&&s.enable(8),t.shadowMapEnabled&&s.enable(9),t.useLegacyLights&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),e.push(s.mask)}function b(e){let t=m[e.type],n;if(t){let e=Ei[t];n=ai.clone(e.uniforms)}else n=e.uniforms;return n}function x(t,n){let r;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new Ko(e,n,t,a),l.push(r)),r}function S(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),e.destroy()}}function C(e){c.remove(e)}function w(){c.dispose()}return{getParameters:g,getProgramCacheKey:_,getUniforms:b,acquireProgram:x,releaseProgram:S,releaseShaderCache:C,programs:l,dispose:w}}function Zo(){let e=new WeakMap;function t(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function n(t){e.delete(t)}function r(t,n,r){e.get(t)[n]=r}function i(){e=new WeakMap}return{get:t,remove:n,update:r,dispose:i}}function Qo(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function $o(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function es(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}function s(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.push(u):a.transparent===!0?i.push(u):n.push(u)}function c(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function l(e,t){n.length>1&&n.sort(e||Qo),r.length>1&&r.sort(t||$o),i.length>1&&i.sort(t||$o)}function u(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:s,unshift:c,finish:u,sort:l}}function ts(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new es,e.set(t,[i])):n>=r.length?(i=new es,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function ns(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new V,color:new U};break;case`SpotLight`:n={position:new V,direction:new V,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}function rs(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z};break;case`SpotLight`:n={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z};break;case`PointLight`:n={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var is=0;function as(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function os(e,t){let n=new ns,r=rs(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)i.probe.push(new V);let a=new V,o=new H,s=new H;function c(a,o){let s=0,c=0,l=0;for(let e=0;e<9;e++)i.probe[e].set(0,0,0);let u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;a.sort(as);let x=o===!0?Math.PI:1;for(let e=0,t=a.length;e<t;e++){let t=a[e],o=t.color,S=t.intensity,C=t.distance,w=t.shadow&&t.shadow.map?t.shadow.map.texture:null;if(t.isAmbientLight)s+=o.r*S*x,c+=o.g*S*x,l+=o.b*S*x;else if(t.isLightProbe){for(let e=0;e<9;e++)i.probe[e].addScaledVector(t.sh.coefficients[e],S);b++}else if(t.isDirectionalLight){let e=n.get(t);if(e.color.copy(t.color).multiplyScalar(t.intensity*x),t.castShadow){let e=t.shadow,n=r.get(t);n.shadowBias=e.bias,n.shadowNormalBias=e.normalBias,n.shadowRadius=e.radius,n.shadowMapSize=e.mapSize,i.directionalShadow[u]=n,i.directionalShadowMap[u]=w,i.directionalShadowMatrix[u]=t.shadow.matrix,h++}i.directional[u]=e,u++}else if(t.isSpotLight){let e=n.get(t);e.position.setFromMatrixPosition(t.matrixWorld),e.color.copy(o).multiplyScalar(S*x),e.distance=C,e.coneCos=Math.cos(t.angle),e.penumbraCos=Math.cos(t.angle*(1-t.penumbra)),e.decay=t.decay,i.spot[f]=e;let a=t.shadow;if(t.map&&(i.spotLightMap[v]=t.map,v++,a.updateMatrices(t),t.castShadow&&y++),i.spotLightMatrix[f]=a.matrix,t.castShadow){let e=r.get(t);e.shadowBias=a.bias,e.shadowNormalBias=a.normalBias,e.shadowRadius=a.radius,e.shadowMapSize=a.mapSize,i.spotShadow[f]=e,i.spotShadowMap[f]=w,_++}f++}else if(t.isRectAreaLight){let e=n.get(t);e.color.copy(o).multiplyScalar(S),e.halfWidth.set(t.width*.5,0,0),e.halfHeight.set(0,t.height*.5,0),i.rectArea[p]=e,p++}else if(t.isPointLight){let e=n.get(t);if(e.color.copy(t.color).multiplyScalar(t.intensity*x),e.distance=t.distance,e.decay=t.decay,t.castShadow){let e=t.shadow,n=r.get(t);n.shadowBias=e.bias,n.shadowNormalBias=e.normalBias,n.shadowRadius=e.radius,n.shadowMapSize=e.mapSize,n.shadowCameraNear=e.camera.near,n.shadowCameraFar=e.camera.far,i.pointShadow[d]=n,i.pointShadowMap[d]=w,i.pointShadowMatrix[d]=t.shadow.matrix,g++}i.point[d]=e,d++}else if(t.isHemisphereLight){let e=n.get(t);e.skyColor.copy(t.color).multiplyScalar(S*x),e.groundColor.copy(t.groundColor).multiplyScalar(S*x),i.hemi[m]=e,m++}}p>0&&(t.isWebGL2?e.has(`OES_texture_float_linear`)===!0?(i.rectAreaLTC1=Y.LTC_FLOAT_1,i.rectAreaLTC2=Y.LTC_FLOAT_2):(i.rectAreaLTC1=Y.LTC_HALF_1,i.rectAreaLTC2=Y.LTC_HALF_2):e.has(`OES_texture_float_linear`)===!0?(i.rectAreaLTC1=Y.LTC_FLOAT_1,i.rectAreaLTC2=Y.LTC_FLOAT_2):e.has(`OES_texture_half_float_linear`)===!0?(i.rectAreaLTC1=Y.LTC_HALF_1,i.rectAreaLTC2=Y.LTC_HALF_2):console.error(`THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.`)),i.ambient[0]=s,i.ambient[1]=c,i.ambient[2]=l;let S=i.hash;(S.directionalLength!==u||S.pointLength!==d||S.spotLength!==f||S.rectAreaLength!==p||S.hemiLength!==m||S.numDirectionalShadows!==h||S.numPointShadows!==g||S.numSpotShadows!==_||S.numSpotMaps!==v||S.numLightProbes!==b)&&(i.directional.length=u,i.spot.length=f,i.rectArea.length=p,i.point.length=d,i.hemi.length=m,i.directionalShadow.length=h,i.directionalShadowMap.length=h,i.pointShadow.length=g,i.pointShadowMap.length=g,i.spotShadow.length=_,i.spotShadowMap.length=_,i.directionalShadowMatrix.length=h,i.pointShadowMatrix.length=g,i.spotLightMatrix.length=_+v-y,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=y,i.numLightProbes=b,S.directionalLength=u,S.pointLength=d,S.spotLength=f,S.rectAreaLength=p,S.hemiLength=m,S.numDirectionalShadows=h,S.numPointShadows=g,S.numSpotShadows=_,S.numSpotMaps=v,S.numLightProbes=b,i.version=is++)}function l(e,t){let n=0,r=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=i.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),a.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(a),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=i.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),a.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(a),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=i.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s.identity(),o.copy(f.matrixWorld),o.premultiply(d),s.extractRotation(o),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(s),e.halfHeight.applyMatrix4(s),l++}else if(f.isPointLight){let e=i.point[r];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),r++}else if(f.isHemisphereLight){let e=i.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}}return{setup:c,setupView:l,state:i}}function ss(e,t){let n=new os(e,t),r=[],i=[];function a(){r.length=0,i.length=0}function o(e){r.push(e)}function s(e){i.push(e)}function c(e){n.setup(r,e)}function l(e){n.setupView(r,e)}return{init:a,state:{lightsArray:r,shadowsArray:i,lights:n},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function cs(e,t){let n=new WeakMap;function r(r,i=0){let a=n.get(r),o;return a===void 0?(o=new ss(e,t),n.set(r,[o])):i>=a.length?(o=new ss(e,t),a.push(o)):o=a[i],o}function i(){n=new WeakMap}return{get:r,dispose:i}}var ls=class extends Sr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=We,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},us=class extends Sr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},ds=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fs=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function ps(e,t,n){let r=new Si,i=new z,a=new z,o=new Zt,s=new ls({depthPacking:Ge}),c=new us,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new ci({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new z},radius:{value:4}},vertexShader:ds,fragmentShader:fs}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new K;m.setAttribute(`position`,new W(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new q(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==3&&this.type===3,m=_===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:Se,magFilter:Se};d.map!==null&&d.map.dispose(),d.map=new $t(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),b(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new $t(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)b(c[e],i,a,o,s)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function ms(e,t,n){let r=n.isWebGL2;function i(){let t=!1,n=new Zt,r=null,i=new Zt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function a(){let t=!1,n=null,r=null,i=null;return{setTest:function(t){t?fe(e.DEPTH_TEST):pe(e.DEPTH_TEST)},setMask:function(r){n!==r&&!t&&(e.depthMask(r),n=r)},setFunc:function(t){if(r!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}r=t}},setLocked:function(e){t=e},setClear:function(t){i!==t&&(e.clearDepth(t),i=t)},reset:function(){t=!1,n=null,r=null,i=null}}}function o(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?fe(e.STENCIL_TEST):pe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let s=new i,c=new a,l=new o,u=new WeakMap,d=new WeakMap,f={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new U(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),te=!1,ne=0,re=e.getParameter(e.VERSION);re.indexOf(`WebGL`)===-1?re.indexOf(`OpenGL ES`)!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(re)[1]),te=ne>=2):(ne=parseFloat(/^WebGL (\d)/.exec(re)[1]),te=ne>=1);let ie=null,ae={},oe=e.getParameter(e.SCISSOR_BOX),se=e.getParameter(e.VIEWPORT),ce=new Zt().fromArray(oe),le=new Zt().fromArray(se);function ue(t,n,i,a){let o=new Uint8Array(4),s=e.createTexture();e.bindTexture(t,s),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let s=0;s<i;s++)r&&(t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY)?e.texImage3D(n,0,e.RGBA,1,1,a,0,e.RGBA,e.UNSIGNED_BYTE,o):e.texImage2D(n+s,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,o);return s}let de={};de[e.TEXTURE_2D]=ue(e.TEXTURE_2D,e.TEXTURE_2D,1),de[e.TEXTURE_CUBE_MAP]=ue(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),r&&(de[e.TEXTURE_2D_ARRAY]=ue(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),de[e.TEXTURE_3D]=ue(e.TEXTURE_3D,e.TEXTURE_3D,1,1)),s.setClear(0,0,0,1),c.setClear(1),l.setClear(0),fe(e.DEPTH_TEST),c.setFunc(3),L(!1),_e(1),fe(e.CULL_FACE),I(0);function fe(t){f[t]!==!0&&(e.enable(t),f[t]=!0)}function pe(t){f[t]!==!1&&(e.disable(t),f[t]=!1)}function N(t,n){return p[t]!==n&&(e.bindFramebuffer(t,n),p[t]=n,r&&(t===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=n)),!0)}function me(r,i){let a=h,o=!1;if(r){if(a=m.get(i),a===void 0&&(a=[],m.set(i,a)),r.isWebGLMultipleRenderTargets){let t=r.texture;if(a.length!==t.length||a[0]!==e.COLOR_ATTACHMENT0){for(let n=0,r=t.length;n<r;n++)a[n]=e.COLOR_ATTACHMENT0+n;a.length=t.length,o=!0}}else a[0]!==e.COLOR_ATTACHMENT0&&(a[0]=e.COLOR_ATTACHMENT0,o=!0)}else a[0]!==e.BACK&&(a[0]=e.BACK,o=!0);o&&(n.isWebGL2?e.drawBuffers(a):t.get(`WEBGL_draw_buffers`).drawBuffersWEBGL(a))}function he(t){return g!==t&&(e.useProgram(t),g=t,!0)}let P={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};if(r)P[103]=e.MIN,P[104]=e.MAX;else{let e=t.get(`EXT_blend_minmax`);e!==null&&(P[103]=e.MIN_EXT,P[104]=e.MAX_EXT)}let F={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function I(t,n,r,i,a,o,s,c,l,u){if(t===0)_===!0&&(pe(e.BLEND),_=!1);else if(_===!1&&(fe(e.BLEND),_=!0),t!==5){if(t!==v||u!==D){if((y!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),E=0,v=t,D=u}}else a||=n,o||=r,s||=i,(n!==y||a!==S)&&(e.blendEquationSeparate(P[n],P[a]),y=n,S=a),(r!==b||i!==x||o!==C||s!==w)&&(e.blendFuncSeparate(F[r],F[i],F[o],F[s]),b=r,x=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),v=t,D=!1}function ge(t,n){t.side===2?pe(e.CULL_FACE):fe(e.CULL_FACE);let r=t.side===1;n&&(r=!r),L(r),t.blending===1&&t.transparent===!1?I(0):I(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),c.setFunc(t.depthFunc),c.setTest(t.depthTest),c.setMask(t.depthWrite),s.setMask(t.colorWrite);let i=t.stencilWrite;l.setTest(i),i&&(l.setMask(t.stencilWriteMask),l.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),l.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ye(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?fe(e.SAMPLE_ALPHA_TO_COVERAGE):pe(e.SAMPLE_ALPHA_TO_COVERAGE)}function L(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function _e(t){t===0?pe(e.CULL_FACE):(fe(e.CULL_FACE),t!==k&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),k=t}function ve(t){t!==A&&(te&&e.lineWidth(t),A=t)}function ye(t,n,r){t?(fe(e.POLYGON_OFFSET_FILL),(j!==n||M!==r)&&(e.polygonOffset(n,r),j=n,M=r)):pe(e.POLYGON_OFFSET_FILL)}function be(t){t?fe(e.SCISSOR_TEST):pe(e.SCISSOR_TEST)}function xe(t){t===void 0&&(t=e.TEXTURE0+ee-1),ie!==t&&(e.activeTexture(t),ie=t)}function Se(t,n,r){r===void 0&&(r=ie===null?e.TEXTURE0+ee-1:ie);let i=ae[r];i===void 0&&(i={type:void 0,texture:void 0},ae[r]=i),(i.type!==t||i.texture!==n)&&(ie!==r&&(e.activeTexture(r),ie=r),e.bindTexture(t,n||de[t]),i.type=t,i.texture=n)}function Ce(){let t=ae[ie];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function we(){try{e.compressedTexImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Te(){try{e.compressedTexImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ee(){try{e.texSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function De(){try{e.texSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Oe(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function ke(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ae(){try{e.texStorage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function je(){try{e.texStorage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Me(){try{e.texImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ne(){try{e.texImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Pe(t){ce.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ce.copy(t))}function Fe(t){le.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),le.copy(t))}function Ie(t,n){let r=d.get(n);r===void 0&&(r=new WeakMap,d.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Le(t,n){let r=d.get(n).get(t);u.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),u.set(n,r))}function Re(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),r===!0&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null)),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),f={},ie=null,ae={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new U(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,ce.set(0,0,e.canvas.width,e.canvas.height),le.set(0,0,e.canvas.width,e.canvas.height),s.reset(),c.reset(),l.reset()}return{buffers:{color:s,depth:c,stencil:l},enable:fe,disable:pe,bindFramebuffer:N,drawBuffers:me,useProgram:he,setBlending:I,setMaterial:ge,setFlipSided:L,setCullFace:_e,setLineWidth:ve,setPolygonOffset:ye,setScissorTest:be,activeTexture:xe,bindTexture:Se,unbindTexture:Ce,compressedTexImage2D:we,compressedTexImage3D:Te,texImage2D:Me,texImage3D:Ne,updateUBOMapping:Ie,uniformBlockBinding:Le,texStorage2D:Ae,texStorage3D:je,texSubImage2D:Ee,texSubImage3D:De,compressedTexSubImage2D:Oe,compressedTexSubImage3D:ke,scissor:Pe,viewport:Fe,reset:Re}}function hs(e,t,n,r,i,a,o){let s=i.isWebGL2,c=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,l=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function m(e,t){return p?new OffscreenCanvas(e,t):Nt(`canvas`)}function h(e,t,n,r){let i=1;if((e.width>r||e.height>r)&&(i=r/Math.max(e.width,e.height)),i<1||t===!0){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let r=t?Dt:Math.floor,a=r(i*e.width),o=r(i*e.height);d===void 0&&(d=m(a,o));let s=n?m(a,o):d;return s.width=a,s.height=o,s.getContext(`2d`).drawImage(e,0,0,a,o),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+e.width+`x`+e.height+`) to (`+a+`x`+o+`).`),s}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+e.width+`x`+e.height+`).`),e}return e}function g(e){return Tt(e.width)&&Tt(e.height)}function _(e){return s?!1:e.wrapS!==1001||e.wrapT!==1001||e.minFilter!==1003&&e.minFilter!==1006}function v(e,t){return e.generateMipmaps&&t&&e.minFilter!==1003&&e.minFilter!==1006}function y(t){e.generateMipmap(t)}function b(n,r,i,a,o=!1){if(s===!1)return r;if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c=r;if(r===e.RED&&(i===e.FLOAT&&(c=e.R32F),i===e.HALF_FLOAT&&(c=e.R16F),i===e.UNSIGNED_BYTE&&(c=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(c=e.R8UI),i===e.UNSIGNED_SHORT&&(c=e.R16UI),i===e.UNSIGNED_INT&&(c=e.R32UI),i===e.BYTE&&(c=e.R8I),i===e.SHORT&&(c=e.R16I),i===e.INT&&(c=e.R32I)),r===e.RG&&(i===e.FLOAT&&(c=e.RG32F),i===e.HALF_FLOAT&&(c=e.RG16F),i===e.UNSIGNED_BYTE&&(c=e.RG8)),r===e.RGBA){let t=o?Xe:Vt.getTransfer(a);i===e.FLOAT&&(c=e.RGBA32F),i===e.HALF_FLOAT&&(c=e.RGBA16F),i===e.UNSIGNED_BYTE&&(c=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(c=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(c=e.RGB5_A1)}return(c===e.R16F||c===e.R32F||c===e.RG16F||c===e.RG32F||c===e.RGBA16F||c===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),c}function x(e,t,n){return v(e,n)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function S(t){return t===1003||t===1004||t===1005?e.NEAREST:e.LINEAR}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),T(t),t.isVideoTexture&&u.delete(t)}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),D(t)}function T(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=f.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&f.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=f.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=t.texture,i=r.get(t),a=r.get(n);if(a.__webglTexture!==void 0&&(e.deleteTexture(a.__webglTexture),o.memory.textures--),t.depthTexture&&t.depthTexture.dispose(),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(i.__webglFramebuffer[t]))for(let n=0;n<i.__webglFramebuffer[t].length;n++)e.deleteFramebuffer(i.__webglFramebuffer[t][n]);else e.deleteFramebuffer(i.__webglFramebuffer[t]);i.__webglDepthbuffer&&e.deleteRenderbuffer(i.__webglDepthbuffer[t])}else{if(Array.isArray(i.__webglFramebuffer))for(let t=0;t<i.__webglFramebuffer.length;t++)e.deleteFramebuffer(i.__webglFramebuffer[t]);else e.deleteFramebuffer(i.__webglFramebuffer);if(i.__webglDepthbuffer&&e.deleteRenderbuffer(i.__webglDepthbuffer),i.__webglMultisampledFramebuffer&&e.deleteFramebuffer(i.__webglMultisampledFramebuffer),i.__webglColorRenderbuffer)for(let t=0;t<i.__webglColorRenderbuffer.length;t++)i.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(i.__webglColorRenderbuffer[t]);i.__webglDepthRenderbuffer&&e.deleteRenderbuffer(i.__webglDepthRenderbuffer)}if(t.isWebGLMultipleRenderTargets)for(let t=0,i=n.length;t<i;t++){let i=r.get(n[t]);i.__webglTexture&&(e.deleteTexture(i.__webglTexture),o.memory.textures--),r.remove(n[t])}r.remove(n),r.remove(t)}let O=0;function k(){O=0}function A(){let e=O;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),O+=1,e}function j(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function M(t,i){let a=r.get(t);if(t.isVideoTexture&&ge(t),t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{ce(a,t,i);return}}n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)}function te(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function ne(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let re={[ye]:e.REPEAT,[be]:e.CLAMP_TO_EDGE,[xe]:e.MIRRORED_REPEAT},ie={[Se]:e.NEAREST,[Ce]:e.NEAREST_MIPMAP_NEAREST,[we]:e.NEAREST_MIPMAP_LINEAR,[Te]:e.LINEAR,[Ee]:e.LINEAR_MIPMAP_NEAREST,[De]:e.LINEAR_MIPMAP_LINEAR},ae={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function oe(n,a,o){if(o?(e.texParameteri(n,e.TEXTURE_WRAP_S,re[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,re[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,re[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ie[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ie[a.minFilter])):(e.texParameteri(n,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(n,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,e.CLAMP_TO_EDGE),(a.wrapS!==1001||a.wrapT!==1001)&&console.warn(`THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping.`),e.texParameteri(n,e.TEXTURE_MAG_FILTER,S(a.magFilter)),e.texParameteri(n,e.TEXTURE_MIN_FILTER,S(a.minFilter)),a.minFilter!==1003&&a.minFilter!==1006&&console.warn(`THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.`)),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ae[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){let o=t.get(`EXT_texture_filter_anisotropic`);if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1||s===!1&&a.type===1016&&t.has(`OES_texture_half_float_linear`)===!1)return;(a.anisotropy>1||r.get(a).__currentAnisotropy)&&(e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy)}}function se(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,C));let i=n.source,a=f.get(i);a===void 0&&(a={},f.set(i,a));let s=j(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ce(t,o,c){let l=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(l=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(l=e.TEXTURE_3D);let u=se(t,o),d=o.source;n.bindTexture(l,t.__webglTexture,e.TEXTURE0+c);let f=r.get(d);if(d.version!==f.__version||u===!0){n.activeTexture(e.TEXTURE0+c);let t=Vt.getPrimaries(Vt.workingColorSpace),r=o.colorSpace===``?null:Vt.getPrimaries(o.colorSpace),p=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,p);let m=_(o)&&g(o.image)===!1,S=h(o.image,m,!1,i.maxTextureSize);S=L(o,S);let C=g(S)||s,w=a.convert(o.format,o.colorSpace),T=a.convert(o.type),E=b(o.internalFormat,w,T,o.colorSpace,o.isVideoTexture);oe(l,o,C);let D,O=o.mipmaps,k=s&&o.isVideoTexture!==!0&&E!==36196,A=f.__version===void 0||u===!0,j=x(o,S,C);if(o.isDepthTexture)E=e.DEPTH_COMPONENT,s?E=o.type===1015?e.DEPTH_COMPONENT32F:o.type===1014?e.DEPTH_COMPONENT24:o.type===1020?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT16:o.type===1015&&console.error(`WebGLRenderer: Floating point depth texture requires WebGL2.`),o.format===1026&&E===e.DEPTH_COMPONENT&&o.type!==1012&&o.type!==1014&&(console.warn(`THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture.`),o.type=ke,T=a.convert(o.type)),o.format===1027&&E===e.DEPTH_COMPONENT&&(E=e.DEPTH_STENCIL,o.type!==1020&&(console.warn(`THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture.`),o.type=Me,T=a.convert(o.type))),A&&(k?n.texStorage2D(e.TEXTURE_2D,1,E,S.width,S.height):n.texImage2D(e.TEXTURE_2D,0,E,S.width,S.height,0,w,T,null));else if(o.isDataTexture){if(O.length>0&&C){k&&A&&n.texStorage2D(e.TEXTURE_2D,j,E,O[0].width,O[0].height);for(let t=0,r=O.length;t<r;t++)D=O[t],k?n.texSubImage2D(e.TEXTURE_2D,t,0,0,D.width,D.height,w,T,D.data):n.texImage2D(e.TEXTURE_2D,t,E,D.width,D.height,0,w,T,D.data);o.generateMipmaps=!1}else k?(A&&n.texStorage2D(e.TEXTURE_2D,j,E,S.width,S.height),n.texSubImage2D(e.TEXTURE_2D,0,0,0,S.width,S.height,w,T,S.data)):n.texImage2D(e.TEXTURE_2D,0,E,S.width,S.height,0,w,T,S.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){k&&A&&n.texStorage3D(e.TEXTURE_2D_ARRAY,j,E,O[0].width,O[0].height,S.depth);for(let t=0,r=O.length;t<r;t++)D=O[t],o.format===1023?k?n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,D.width,D.height,S.depth,w,T,D.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,E,D.width,D.height,S.depth,0,w,T,D.data):w===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):k?n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,D.width,D.height,S.depth,w,D.data,0,0):n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,E,D.width,D.height,S.depth,0,D.data,0,0)}else{k&&A&&n.texStorage2D(e.TEXTURE_2D,j,E,O[0].width,O[0].height);for(let t=0,r=O.length;t<r;t++)D=O[t],o.format===1023?k?n.texSubImage2D(e.TEXTURE_2D,t,0,0,D.width,D.height,w,T,D.data):n.texImage2D(e.TEXTURE_2D,t,E,D.width,D.height,0,w,T,D.data):w===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):k?n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,D.width,D.height,w,D.data):n.compressedTexImage2D(e.TEXTURE_2D,t,E,D.width,D.height,0,D.data)}}else if(o.isDataArrayTexture)k?(A&&n.texStorage3D(e.TEXTURE_2D_ARRAY,j,E,S.width,S.height,S.depth),n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,S.width,S.height,S.depth,w,T,S.data)):n.texImage3D(e.TEXTURE_2D_ARRAY,0,E,S.width,S.height,S.depth,0,w,T,S.data);else if(o.isData3DTexture)k?(A&&n.texStorage3D(e.TEXTURE_3D,j,E,S.width,S.height,S.depth),n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,S.width,S.height,S.depth,w,T,S.data)):n.texImage3D(e.TEXTURE_3D,0,E,S.width,S.height,S.depth,0,w,T,S.data);else if(o.isFramebufferTexture){if(A){if(k)n.texStorage2D(e.TEXTURE_2D,j,E,S.width,S.height);else{let t=S.width,r=S.height;for(let i=0;i<j;i++)n.texImage2D(e.TEXTURE_2D,i,E,t,r,0,w,T,null),t>>=1,r>>=1}}}else if(O.length>0&&C){k&&A&&n.texStorage2D(e.TEXTURE_2D,j,E,O[0].width,O[0].height);for(let t=0,r=O.length;t<r;t++)D=O[t],k?n.texSubImage2D(e.TEXTURE_2D,t,0,0,w,T,D):n.texImage2D(e.TEXTURE_2D,t,E,w,T,D);o.generateMipmaps=!1}else k?(A&&n.texStorage2D(e.TEXTURE_2D,j,E,S.width,S.height),n.texSubImage2D(e.TEXTURE_2D,0,0,0,w,T,S)):n.texImage2D(e.TEXTURE_2D,0,E,w,T,S);v(o,C)&&y(l),f.__version=d.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function le(t,o,c){if(o.image.length!==6)return;let l=se(t,o),u=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+c);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+c);let t=Vt.getPrimaries(Vt.workingColorSpace),r=o.colorSpace===``?null:Vt.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=o.isCompressedTexture||o.image[0].isCompressedTexture,m=o.image[0]&&o.image[0].isDataTexture,_=[];for(let e=0;e<6;e++)!p&&!m?_[e]=h(o.image[e],!1,!0,i.maxCubemapSize):_[e]=m?o.image[e].image:o.image[e],_[e]=L(o,_[e]);let S=_[0],C=g(S)||s,w=a.convert(o.format,o.colorSpace),T=a.convert(o.type),E=b(o.internalFormat,w,T,o.colorSpace),D=s&&o.isVideoTexture!==!0,O=d.__version===void 0||l===!0,k=x(o,S,C);oe(e.TEXTURE_CUBE_MAP,o,C);let A;if(p){D&&O&&n.texStorage2D(e.TEXTURE_CUBE_MAP,k,E,S.width,S.height);for(let t=0;t<6;t++){A=_[t].mipmaps;for(let r=0;r<A.length;r++){let i=A[r];o.format===1023?D?n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,w,T,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,E,i.width,i.height,0,w,T,i.data):w===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):D?n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,w,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,E,i.width,i.height,0,i.data)}}}else{A=o.mipmaps,D&&O&&(A.length>0&&k++,n.texStorage2D(e.TEXTURE_CUBE_MAP,k,E,_[0].width,_[0].height));for(let t=0;t<6;t++)if(m){D?n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,_[t].width,_[t].height,w,T,_[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,E,_[t].width,_[t].height,0,w,T,_[t].data);for(let r=0;r<A.length;r++){let i=A[r].image[t].image;D?n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,w,T,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,E,i.width,i.height,0,w,T,i.data)}}else{D?n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,w,T,_[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,E,w,T,_[t]);for(let r=0;r<A.length;r++){let i=A[r];D?n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,w,T,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,E,w,T,i.image[t])}}}v(o,C)&&y(e.TEXTURE_CUBE_MAP),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ue(t,i,o,s,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=b(o.internalFormat,d,f,o.colorSpace);if(!r.get(i).__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),I(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,s,l,r.get(o).__webglTexture,0,F(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,s,l,r.get(o).__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer&&!n.stencilBuffer){let i=s===!0?e.DEPTH_COMPONENT24:e.DEPTH_COMPONENT16;if(r||I(n)){let t=n.depthTexture;t&&t.isDepthTexture&&(t.type===1015?i=e.DEPTH_COMPONENT32F:t.type===1014&&(i=e.DEPTH_COMPONENT24));let r=F(n);I(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,r,i,n.width,n.height):e.renderbufferStorageMultisample(e.RENDERBUFFER,r,i,n.width,n.height)}else e.renderbufferStorage(e.RENDERBUFFER,i,n.width,n.height);e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,t)}else if(n.depthBuffer&&n.stencilBuffer){let i=F(n);r&&I(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,i,e.DEPTH24_STENCIL8,n.width,n.height):I(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,i,e.DEPTH24_STENCIL8,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_STENCIL,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.RENDERBUFFER,t)}else{let t=n.isWebGLMultipleRenderTargets===!0?n.texture:[n.texture];for(let i=0;i<t.length;i++){let o=t[i],s=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=b(o.internalFormat,s,l,o.colorSpace),d=F(n);r&&I(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):I(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function fe(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);r.get(i.depthTexture).__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),M(i.depthTexture,0);let a=r.get(i.depthTexture).__webglTexture,o=F(i);if(i.depthTexture.format===1026)I(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,a,0,o):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,a,0);else if(i.depthTexture.format===1027)I(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,a,0,o):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,a,0);else throw Error(`Unknown depthTexture format`)}function pe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);fe(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1)}else n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);n.bindFramebuffer(e.FRAMEBUFFER,null)}function N(t,n,i){let a=r.get(t);n!==void 0&&ue(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&pe(t)}function me(t){let c=t.texture,l=r.get(t),u=r.get(c);t.addEventListener(`dispose`,w),t.isWebGLMultipleRenderTargets!==!0&&(u.__webglTexture===void 0&&(u.__webglTexture=e.createTexture()),u.__version=c.version,o.memory.textures++);let d=t.isWebGLCubeRenderTarget===!0,f=t.isWebGLMultipleRenderTargets===!0,p=g(t)||s;if(d){l.__webglFramebuffer=[];for(let t=0;t<6;t++)if(s&&c.mipmaps&&c.mipmaps.length>0){l.__webglFramebuffer[t]=[];for(let n=0;n<c.mipmaps.length;n++)l.__webglFramebuffer[t][n]=e.createFramebuffer()}else l.__webglFramebuffer[t]=e.createFramebuffer()}else{if(s&&c.mipmaps&&c.mipmaps.length>0){l.__webglFramebuffer=[];for(let t=0;t<c.mipmaps.length;t++)l.__webglFramebuffer[t]=e.createFramebuffer()}else l.__webglFramebuffer=e.createFramebuffer();if(f){if(i.drawBuffers){let n=t.texture;for(let t=0,i=n.length;t<i;t++){let i=r.get(n[t]);i.__webglTexture===void 0&&(i.__webglTexture=e.createTexture(),o.memory.textures++)}}else console.warn(`THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.`)}if(s&&t.samples>0&&I(t)===!1){let r=f?c:[c];l.__webglMultisampledFramebuffer=e.createFramebuffer(),l.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer);for(let n=0;n<r.length;n++){let i=r[n];l.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let o=a.convert(i.format,i.colorSpace),s=a.convert(i.type),c=b(i.internalFormat,o,s,i.colorSpace,t.isXRRenderTarget===!0),u=F(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,l.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(l.__webglDepthRenderbuffer=e.createRenderbuffer(),de(l.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(d){n.bindTexture(e.TEXTURE_CUBE_MAP,u.__webglTexture),oe(e.TEXTURE_CUBE_MAP,c,p);for(let n=0;n<6;n++)if(s&&c.mipmaps&&c.mipmaps.length>0)for(let r=0;r<c.mipmaps.length;r++)ue(l.__webglFramebuffer[n][r],t,c,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ue(l.__webglFramebuffer[n],t,c,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);v(c,p)&&y(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(f){let i=t.texture;for(let a=0,o=i.length;a<o;a++){let o=i[a],s=r.get(o);n.bindTexture(e.TEXTURE_2D,s.__webglTexture),oe(e.TEXTURE_2D,o,p),ue(l.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+a,e.TEXTURE_2D,0),v(o,p)&&y(e.TEXTURE_2D)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(s?r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY:console.error(`THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.`)),n.bindTexture(r,u.__webglTexture),oe(r,c,p),s&&c.mipmaps&&c.mipmaps.length>0)for(let n=0;n<c.mipmaps.length;n++)ue(l.__webglFramebuffer[n],t,c,e.COLOR_ATTACHMENT0,r,n);else ue(l.__webglFramebuffer,t,c,e.COLOR_ATTACHMENT0,r,0);v(c,p)&&y(r),n.unbindTexture()}t.depthBuffer&&pe(t)}function he(t){let i=g(t)||s,a=t.isWebGLMultipleRenderTargets===!0?t.texture:[t.texture];for(let o=0,s=a.length;o<s;o++){let s=a[o];if(v(s,i)){let i=t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:e.TEXTURE_2D,a=r.get(s).__webglTexture;n.bindTexture(i,a),y(i),n.unbindTexture()}}}function P(t){if(s&&t.samples>0&&I(t)===!1){let i=t.isWebGLMultipleRenderTargets?t.texture:[t.texture],a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=[],u=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,d=r.get(t),f=t.isWebGLMultipleRenderTargets===!0;if(f)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,d.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,d.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,d.__webglMultisampledFramebuffer),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,d.__webglFramebuffer);for(let n=0;n<i.length;n++){c.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&c.push(u);let p=d.__ignoreDepthValues!==void 0&&d.__ignoreDepthValues;if(p===!1&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),f&&e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,d.__webglColorRenderbuffer[n]),p===!0&&(e.invalidateFramebuffer(e.READ_FRAMEBUFFER,[u]),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[u])),f){let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),l&&e.invalidateFramebuffer(e.READ_FRAMEBUFFER,c)}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),f)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,d.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,d.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,d.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,d.__webglMultisampledFramebuffer)}}function F(e){return Math.min(i.maxSamples,e.samples)}function I(e){let n=r.get(e);return s&&e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ge(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function L(e,n){let r=e.colorSpace,i=e.format,a=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||e.format===1035||r!==`srgb-linear`&&r!==``&&(Vt.getTransfer(r)===`srgb`?s===!1?t.has(`EXT_sRGB`)===!0&&i===1023?(e.format=nt,e.minFilter=Te,e.generateMipmaps=!1):n=Gt.sRGBToLinear(n):(i!==1023||a!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,r)),n}this.allocateTextureUnit=A,this.resetTextureUnits=k,this.setTexture2D=M,this.setTexture2DArray=ee,this.setTexture3D=te,this.setTextureCube=ne,this.rebindTextures=N,this.setupRenderTarget=me,this.updateRenderTargetMipmap=he,this.updateMultisampleRenderTarget=P,this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=I}function gs(e,t,n){let r=n.isWebGL2;function i(n,i=``){let a,o=Vt.getTransfer(i);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return r?e.HALF_FLOAT:(a=t.get(`OES_texture_half_float`),a===null?null:a.HALF_FLOAT_OES);if(n===1021)return e.ALPHA;if(n===1023)return e.RGBA;if(n===1024)return e.LUMINANCE;if(n===1025)return e.LUMINANCE_ALPHA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1035)return a=t.get(`EXT_sRGB`),a===null?null:a.SRGB_ALPHA_EXT;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(o===`srgb`){if(a=t.get(`WEBGL_compressed_texture_s3tc_srgb`),a!==null){if(n===33776)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(a=t.get(`WEBGL_compressed_texture_s3tc`),a!==null){if(n===33776)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(a=t.get(`WEBGL_compressed_texture_pvrtc`),a!==null){if(n===35840)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196)return a=t.get(`WEBGL_compressed_texture_etc1`),a===null?null:a.COMPRESSED_RGB_ETC1_WEBGL;if(n===37492||n===37496){if(a=t.get(`WEBGL_compressed_texture_etc`),a!==null){if(n===37492)return o===`srgb`?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===37496)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(a=t.get(`WEBGL_compressed_texture_astc`),a!==null){if(n===37808)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(a=t.get(`EXT_texture_compression_bptc`),a!==null){if(n===36492)return o===`srgb`?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(a=t.get(`EXT_texture_compression_rgtc`),a!==null){if(n===36492)return a.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?r?e.UNSIGNED_INT_24_8:(a=t.get(`WEBGL_depth_texture`),a===null?null:a.UNSIGNED_INT_24_8_WEBGL):e[n]===void 0?null:e[n]}return{convert:i}}var _s=class extends ui{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},vs=class extends rr{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ys={type:`move`},bs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ys)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new vs;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},xs=class extends it{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=t.getContextAttributes(),h=null,g=null,_=[],v=[],y=new z,b=null,x=new ui;x.layers.enable(1),x.viewport=new Zt;let S=new ui;S.layers.enable(2),S.viewport=new Zt;let C=[x,S],w=new _s;w.layers.enable(1),w.layers.enable(2);let T=null,E=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=_[e];return t===void 0&&(t=new bs,_[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=_[e];return t===void 0&&(t=new bs,_[e]=t),t.getGripSpace()},this.getHand=function(e){let t=_[e];return t===void 0&&(t=new bs,_[e]=t),t.getHandSpace()};function D(e){let t=v.indexOf(e.inputSource);if(t===-1)return;let n=_[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function O(){r.removeEventListener(`select`,D),r.removeEventListener(`selectstart`,D),r.removeEventListener(`selectend`,D),r.removeEventListener(`squeeze`,D),r.removeEventListener(`squeezestart`,D),r.removeEventListener(`squeezeend`,D),r.removeEventListener(`end`,O),r.removeEventListener(`inputsourceschange`,k);for(let e=0;e<_.length;e++){let t=v[e];t!==null&&(v[e]=null,_[e].disconnect(t))}T=null,E=null,e.setRenderTarget(h),f=null,d=null,u=null,r=null,g=null,ie.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(y.width,y.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(h=e.getRenderTarget(),r.addEventListener(`select`,D),r.addEventListener(`selectstart`,D),r.addEventListener(`selectend`,D),r.addEventListener(`squeeze`,D),r.addEventListener(`squeezestart`,D),r.addEventListener(`squeezeend`,D),r.addEventListener(`end`,O),r.addEventListener(`inputsourceschange`,k),m.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(y),r.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let n={antialias:r.renderState.layers!==void 0||m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),g=new $t(f.framebufferWidth,f.framebufferHeight,{format:Ne,type:Oe,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let n=null,a=null,o=null;m.depth&&(o=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=m.stencil?Fe:Pe,a=m.stencil?Me:ke);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=new XRWebGLBinding(r,t),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),g=new $t(d.textureWidth,d.textureHeight,{format:Ne,type:Oe,depthTexture:new la(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0});let c=e.properties.get(g);c.__ignoreDepthValues=d.ignoreDepthValues}g.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ie.setContext(r),ie.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode};function k(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=v.indexOf(n);r>=0&&(v[r]=null,_[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=v.indexOf(n);if(r===-1){for(let e=0;e<_.length;e++)if(e>=v.length){v.push(n),r=e;break}else if(v[e]===null){v[e]=n,r=e;break}if(r===-1)break}let i=_[r];i&&i.connect(n)}}let A=new V,j=new V;function M(e,t,n){A.setFromMatrixPosition(t.matrixWorld),j.setFromMatrixPosition(n.matrixWorld);let r=A.distanceTo(j),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert();let g=o+m,_=s+m,v=f-h,y=p+(r-h),b=c*s/_*g,x=l*s/_*g;e.projectionMatrix.makePerspective(v,y,b,x,g,_),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;w.near=S.near=x.near=e.near,w.far=S.far=x.far=e.far,(T!==w.near||E!==w.far)&&(r.updateRenderState({depthNear:w.near,depthFar:w.far}),T=w.near,E=w.far);let t=e.parent,n=w.cameras;ee(w,t);for(let e=0;e<n.length;e++)ee(n[e],t);n.length===2?M(w,x,S):w.projectionMatrix.copy(x.projectionMatrix),te(e,w,t)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ct*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return w},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)};let ne=null;function re(t,r){if(l=r.getViewerPose(c||a),p=r,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(g,f.framebuffer),e.setRenderTarget(g));let n=!1;t.length!==w.cameras.length&&(w.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(f!==null)a=f.getViewport(i);else{let t=u.getViewSubImage(d,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(g,t.colorTexture,d.ignoreDepthValues?void 0:t.depthStencilTexture),e.setRenderTarget(g))}let o=C[r];o===void 0&&(o=new ui,o.layers.enable(r),o.viewport=new Zt,C[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(w.matrix.copy(o.matrix),w.matrix.decompose(w.position,w.quaternion,w.scale)),n===!0&&w.cameras.push(o)}}for(let e=0;e<_.length;e++){let t=v[e],n=_[e];t!==null&&n!==void 0&&n.update(t,r,c||a)}ne&&ne(t,r),r.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:r}),p=null}let ie=new Ci;ie.setAnimationLoop(re),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}};function Ss(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ii(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isMeshBasicMaterial||t.isMeshLambertMaterial?a(e,t):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(r,i){r.opacity.value=i.opacity,i.color&&r.diffuse.value.copy(i.color),i.emissive&&r.emissive.value.copy(i.emissive).multiplyScalar(i.emissiveIntensity),i.map&&(r.map.value=i.map,n(i.map,r.mapTransform)),i.alphaMap&&(r.alphaMap.value=i.alphaMap,n(i.alphaMap,r.alphaMapTransform)),i.bumpMap&&(r.bumpMap.value=i.bumpMap,n(i.bumpMap,r.bumpMapTransform),r.bumpScale.value=i.bumpScale,i.side===1&&(r.bumpScale.value*=-1)),i.normalMap&&(r.normalMap.value=i.normalMap,n(i.normalMap,r.normalMapTransform),r.normalScale.value.copy(i.normalScale),i.side===1&&r.normalScale.value.negate()),i.displacementMap&&(r.displacementMap.value=i.displacementMap,n(i.displacementMap,r.displacementMapTransform),r.displacementScale.value=i.displacementScale,r.displacementBias.value=i.displacementBias),i.emissiveMap&&(r.emissiveMap.value=i.emissiveMap,n(i.emissiveMap,r.emissiveMapTransform)),i.specularMap&&(r.specularMap.value=i.specularMap,n(i.specularMap,r.specularMapTransform)),i.alphaTest>0&&(r.alphaTest.value=i.alphaTest);let a=t.get(i).envMap;if(a&&(r.envMap.value=a,r.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,r.reflectivity.value=i.reflectivity,r.ior.value=i.ior,r.refractionRatio.value=i.refractionRatio),i.lightMap){r.lightMap.value=i.lightMap;let t=e._useLegacyLights===!0?Math.PI:1;r.lightMapIntensity.value=i.lightMapIntensity*t,n(i.lightMap,r.lightMapTransform)}i.aoMap&&(r.aoMap.value=i.aoMap,r.aoMapIntensity.value=i.aoMapIntensity,n(i.aoMap,r.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,r){e.metalness.value=r.metalness,r.metalnessMap&&(e.metalnessMap.value=r.metalnessMap,n(r.metalnessMap,e.metalnessMapTransform)),e.roughness.value=r.roughness,r.roughnessMap&&(e.roughnessMap.value=r.roughnessMap,n(r.roughnessMap,e.roughnessMapTransform)),t.get(r).envMap&&(e.envMapIntensity.value=r.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Cs(e,t,n,r){let i={},a={},o=[],s=n.isWebGL2?e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(m(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(p(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=h(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=h(r),o=n%16;o!==0&&16-o<a.boundary&&(n+=16-o),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function g(t){let n=t.target;n.removeEventListener(`dispose`,g);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:_}}var ws=class{constructor(e={}){let{canvas:t=Pt(),context:n=null,depth:r=!0,stencil:i=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let d;d=n===null?a:n.getContextAttributes().alpha;let f=new Uint32Array(4),p=new Int32Array(4),m=null,h=null,g=[],_=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ke,this._useLegacyLights=!1,this.toneMapping=0,this.toneMappingExposure=1;let v=this,y=!1,b=0,x=0,S=null,C=-1,w=null,T=new Zt,E=new Zt,D=null,O=new U(0),k=0,A=t.width,j=t.height,M=1,ee=null,te=null,ne=new Zt(0,0,A,j),re=new Zt(0,0,A,j),ie=!1,ae=new Si,oe=!1,se=!1,ce=null,le=new H,ue=new z,de=new V,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function pe(){return S===null?M:1}let N=n;function me(e,n){for(let r=0;r<e.length;r++){let i=e[r],a=t.getContext(i,n);if(a!==null)return a}return null}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r160`),t.addEventListener(`webglcontextlost`,Be,!1),t.addEventListener(`webglcontextrestored`,Ve,!1),t.addEventListener(`webglcontextcreationerror`,He,!1),N===null){let t=[`webgl2`,`webgl`,`experimental-webgl`];if(v.isWebGL1Renderer===!0&&t.shift(),N=me(t,e),N===null)throw me(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}typeof WebGLRenderingContext<`u`&&N instanceof WebGLRenderingContext&&console.warn(`THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163.`),N.getShaderPrecisionFormat===void 0&&(N.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let he,P,F,I,ge,L,_e,ve,ye,be,xe,Se,Ce,we,Te,Ee,ke,Ae,Me,Ne,Pe,Fe,Ie,Le;function Re(){he=new ta(N),P=new ji(N,he,e),he.init(P),Fe=new gs(N,he,P),F=new ms(N,he,P),I=new ia(N),ge=new Zo,L=new hs(N,he,F,ge,P,Fe,I),_e=new Ni(v),ve=new ea(v),ye=new wi(N,P),Ie=new ki(N,he,ye,P),be=new na(N,ye,I,Ie),xe=new ca(N,be,ye,I),Me=new sa(N,P,L),Ee=new Mi(ge),Se=new Xo(v,_e,ve,he,P,Ie,Ee),Ce=new Ss(v,ge),we=new ts,Te=new cs(he,P),Ae=new Oi(v,_e,ve,F,xe,d,s),ke=new ps(v,xe,P),Le=new Cs(N,I,P,F),Ne=new Ai(N,he,I,P),Pe=new ra(N,he,I,P),I.programs=Se.programs,v.capabilities=P,v.extensions=he,v.properties=ge,v.renderLists=we,v.shadowMap=ke,v.state=F,v.info=I}Re();let ze=new xs(v,N);this.xr=ze,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let e=he.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=he.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return M},this.setPixelRatio=function(e){e!==void 0&&(M=e,this.setSize(A,j,!1))},this.getSize=function(e){return e.set(A,j)},this.setSize=function(e,n,r=!0){ze.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(A=e,j=n,t.width=Math.floor(e*M),t.height=Math.floor(n*M),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(A*M,j*M).floor()},this.setDrawingBufferSize=function(e,n,r){A=e,j=n,M=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(T)},this.getViewport=function(e){return e.copy(ne)},this.setViewport=function(e,t,n,r){e.isVector4?ne.set(e.x,e.y,e.z,e.w):ne.set(e,t,n,r),F.viewport(T.copy(ne).multiplyScalar(M).floor())},this.getScissor=function(e){return e.copy(re)},this.setScissor=function(e,t,n,r){e.isVector4?re.set(e.x,e.y,e.z,e.w):re.set(e,t,n,r),F.scissor(E.copy(re).multiplyScalar(M).floor())},this.getScissorTest=function(){return ie},this.setScissorTest=function(e){F.setScissorTest(ie=e)},this.setOpaqueSort=function(e){ee=e},this.setTransparentSort=function(e){te=e},this.getClearColor=function(e){return e.copy(Ae.getClearColor())},this.setClearColor=function(){Ae.setClearColor.apply(Ae,arguments)},this.getClearAlpha=function(){return Ae.getClearAlpha()},this.setClearAlpha=function(){Ae.setClearAlpha.apply(Ae,arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(S!==null){let t=S.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=S.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=Ae.getClearColor(),r=Ae.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(f[0]=i,f[1]=a,f[2]=o,f[3]=r,N.clearBufferuiv(N.COLOR,0,f)):(p[0]=i,p[1]=a,p[2]=o,p[3]=r,N.clearBufferiv(N.COLOR,0,p))}else r|=N.COLOR_BUFFER_BIT}t&&(r|=N.DEPTH_BUFFER_BIT),n&&(r|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Be,!1),t.removeEventListener(`webglcontextrestored`,Ve,!1),t.removeEventListener(`webglcontextcreationerror`,He,!1),we.dispose(),Te.dispose(),ge.dispose(),_e.dispose(),ve.dispose(),xe.dispose(),Ie.dispose(),Le.dispose(),Se.dispose(),ze.dispose(),ze.removeEventListener(`sessionstart`,Ze),ze.removeEventListener(`sessionend`,Qe),ce&&=(ce.dispose(),null),$e.stop()};function Be(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),y=!0}function Ve(){console.log(`THREE.WebGLRenderer: Context Restored.`),y=!1;let e=I.autoReset,t=ke.enabled,n=ke.autoUpdate,r=ke.needsUpdate,i=ke.type;Re(),I.autoReset=e,ke.enabled=t,ke.autoUpdate=n,ke.needsUpdate=r,ke.type=i}function He(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ue(e){let t=e.target;t.removeEventListener(`dispose`,Ue),We(t)}function We(e){Ge(e),ge.remove(e)}function Ge(e){let t=ge.get(e).programs;t!==void 0&&(t.forEach(function(e){Se.releaseProgram(e)}),e.isShaderMaterial&&Se.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=fe);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=ct(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=be.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Ie.setup(i,r,s,n,c);let h,g=Ne;if(c!==null&&(h=ye.get(c),g=Pe,g.setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*pe()),g.setMode(N.LINES)):g.setMode(N.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*pe()),i.isLineSegments?g.setMode(N.LINES):i.isLineLoop?g.setMode(N.LINE_LOOP):g.setMode(N.LINE_STRIP)}else i.isPoints?g.setMode(N.POINTS):i.isSprite&&g.setMode(N.TRIANGLES);if(i.isBatchedMesh)g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Je(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,at(e,t,n),e.side=0,e.needsUpdate=!0,at(e,t,n),e.side=2):at(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),h=Te.get(n),h.init(),_.push(h),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(h.pushLight(e),e.castShadow&&h.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(h.pushLight(e),e.castShadow&&h.pushShadow(e))}),h.setupLights(v._useLegacyLights);let r=new Set;return e.traverse(function(e){let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];Je(a,n,e),r.add(a)}else Je(t,n,e),r.add(t)}}),_.pop(),h=null,r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){ge.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}he.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ye=null;function Xe(e){Ye&&Ye(e)}function Ze(){$e.stop()}function Qe(){$e.start()}let $e=new Ci;$e.setAnimationLoop(Xe),typeof self<`u`&&$e.setContext(self),this.setAnimationLoop=function(e){Ye=e,ze.setAnimationLoop(e),e===null?$e.stop():$e.start()},ze.addEventListener(`sessionstart`,Ze),ze.addEventListener(`sessionend`,Qe),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(y===!0)return;e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ze.enabled===!0&&ze.isPresenting===!0&&(ze.cameraAutoUpdate===!0&&ze.updateCamera(t),t=ze.getCamera()),e.isScene===!0&&e.onBeforeRender(v,e,t,S),h=Te.get(e,_.length),h.init(),_.push(h),le.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ae.setFromProjectionMatrix(le),se=this.localClippingEnabled,oe=Ee.init(this.clippingPlanes,se),m=we.get(e,g.length),m.init(),g.push(m),et(e,t,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(ee,te),this.info.render.frame++,oe===!0&&Ee.beginShadows();let n=h.state.shadowsArray;if(ke.render(n,e,t),oe===!0&&Ee.endShadows(),this.info.autoReset===!0&&this.info.reset(),Ae.render(m,e),h.setupLights(v._useLegacyLights),t.isArrayCamera){let n=t.cameras;for(let t=0,r=n.length;t<r;t++){let r=n[t];tt(m,e,r,r.viewport)}}else tt(m,e,t);S!==null&&(L.updateMultisampleRenderTarget(S),L.updateRenderTargetMipmap(S)),e.isScene===!0&&e.onAfterRender(v,e,t),Ie.resetDefaultState(),C=-1,w=null,_.pop(),h=_.length>0?_[_.length-1]:null,g.pop(),m=g.length>0?g[g.length-1]:null};function et(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)h.pushLight(e),e.castShadow&&h.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||ae.intersectsSprite(e)){r&&de.setFromMatrixPosition(e.matrixWorld).applyMatrix4(le);let t=xe.update(e),i=e.material;i.visible&&m.push(e,t,i,n,de.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||ae.intersectsObject(e))){let t=xe.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),de.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),de.copy(e.boundingSphere.center)),de.applyMatrix4(e.matrixWorld).applyMatrix4(le)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&m.push(e,t,s,n,de.z,o)}}else i.visible&&m.push(e,t,i,n,de.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)et(i[e],t,n,r)}function tt(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;h.setupLightsView(n),oe===!0&&Ee.setGlobalState(v.clippingPlanes,n),a.length>0&&nt(i,a,t,n),r&&F.viewport(T.copy(r)),i.length>0&&rt(i,t,n),a.length>0&&rt(a,t,n),o.length>0&&rt(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function nt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;let i=P.isWebGL2;ce===null&&(ce=new $t(1,1,{generateMipmaps:!0,type:he.has(`EXT_color_buffer_half_float`)?je:Oe,minFilter:De,samples:i?4:0})),v.getDrawingBufferSize(ue),i?ce.setSize(ue.x,ue.y):ce.setSize(Dt(ue.x),Dt(ue.y));let a=v.getRenderTarget();v.setRenderTarget(ce),v.getClearColor(O),k=v.getClearAlpha(),k<1&&v.setClearColor(16777215,.5),v.clear();let o=v.toneMapping;v.toneMapping=0,rt(e,n,r),L.updateMultisampleRenderTarget(ce),L.updateRenderTargetMipmap(ce);let s=!1;for(let e=0,i=t.length;e<i;e++){let i=t[e],a=i.object,o=i.geometry,c=i.material,l=i.group;if(c.side===2&&a.layers.test(r.layers)){let e=c.side;c.side=1,c.needsUpdate=!0,it(a,n,r,o,c,l),c.side=e,c.needsUpdate=!0,s=!0}}s===!0&&(L.updateMultisampleRenderTarget(ce),L.updateRenderTargetMipmap(ce)),v.setRenderTarget(a),v.setClearColor(O,k),v.toneMapping=o}function rt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=r===null?a.material:r,l=a.group;o.layers.test(n.layers)&&it(o,t,n,s,c,l)}}function it(e,t,n,r,i,a){e.onBeforeRender(v,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(v,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,v.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,v.renderBufferDirect(n,t,r,i,e,a),i.side=2):v.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(v,t,n,r,i,a)}function at(e,t,n){t.isScene!==!0&&(t=fe);let r=ge.get(e),i=h.state.lights,a=h.state.shadowsArray,o=i.state.version,s=Se.getParameters(e,i.state,a,t,n),c=Se.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?ve:_e).get(e.envMap||r.environment),l===void 0&&(e.addEventListener(`dispose`,Ue),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return st(e,s),u}else s.uniforms=Se.getUniforms(e),e.onBuild(n,s,v),e.onBeforeCompile(s,v),u=Se.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=Ee.uniform),st(e,s),r.needsLights=ut(e),r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function ot(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=_o.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function st(e,t){let n=ge.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ct(e,t,n,r,i){t.isScene!==!0&&(t=fe),L.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=S===null?v.outputColorSpace:S.isXRRenderTarget===!0?S.texture.colorSpace:qe,c=(r.isMeshStandardMaterial?ve:_e).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(S===null||S.isXRRenderTarget===!0)&&(m=v.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,y=ge.get(r),b=h.state.lights;if(oe===!0&&(se===!0||e!==w)){let t=e===w&&r.id===C;Ee.setState(r,e,t)}let x=!1;r.version===y.__version?y.needsLights&&y.lightsStateVersion!==b.state.version?x=!0:y.outputColorSpace===s?i.isBatchedMesh&&y.batching===!1||!i.isBatchedMesh&&y.batching===!0||i.isInstancedMesh&&y.instancing===!1||!i.isInstancedMesh&&y.instancing===!0||i.isSkinnedMesh&&y.skinning===!1||!i.isSkinnedMesh&&y.skinning===!0||i.isInstancedMesh&&y.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&y.instancingColor===!1&&i.instanceColor!==null?x=!0:y.envMap===c?r.fog===!0&&y.fog!==a||y.numClippingPlanes!==void 0&&(y.numClippingPlanes!==Ee.numPlanes||y.numIntersection!==Ee.numIntersection)?x=!0:y.vertexAlphas===l&&y.vertexTangents===u&&y.morphTargets===d&&y.morphNormals===f&&y.morphColors===p&&y.toneMapping===m?P.isWebGL2===!0&&y.morphTargetsCount!==_&&(x=!0):x=!0:x=!0:x=!0:(x=!0,y.__version=r.version);let T=y.currentProgram;x===!0&&(T=at(r,t,i));let E=!1,D=!1,O=!1,k=T.getUniforms(),A=y.uniforms;if(F.useProgram(T.program)&&(E=!0,D=!0,O=!0),r.id!==C&&(C=r.id,D=!0),E||w!==e){k.setValue(N,`projectionMatrix`,e.projectionMatrix),k.setValue(N,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(N,de.setFromMatrixPosition(e.matrixWorld)),P.logarithmicDepthBuffer&&k.setValue(N,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(N,`isOrthographic`,e.isOrthographicCamera===!0),w!==e&&(w=e,D=!0,O=!0)}if(i.isSkinnedMesh){k.setOptional(N,i,`bindMatrix`),k.setOptional(N,i,`bindMatrixInverse`);let e=i.skeleton;e&&(P.floatVertexTextures?(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(N,`boneTexture`,e.boneTexture,L)):console.warn(`THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required.`))}i.isBatchedMesh&&(k.setOptional(N,i,`batchingTexture`),k.setValue(N,`batchingTexture`,i._matricesTexture,L));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0&&P.isWebGL2===!0)&&Me.update(i,n,T),(D||y.receiveShadow!==i.receiveShadow)&&(y.receiveShadow=i.receiveShadow,k.setValue(N,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),D&&(k.setValue(N,`toneMappingExposure`,v.toneMappingExposure),y.needsLights&&lt(A,O),a&&r.fog===!0&&Ce.refreshFogUniforms(A,a),Ce.refreshMaterialUniforms(A,r,M,j,ce),_o.upload(N,ot(y),A,L)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(_o.upload(N,ot(y),A,L),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(N,`center`,i.center),k.setValue(N,`modelViewMatrix`,i.modelViewMatrix),k.setValue(N,`normalMatrix`,i.normalMatrix),k.setValue(N,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++)if(P.isWebGL2){let n=e[t];Le.update(n,T),Le.bind(n,T)}else console.warn(`THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.`)}return T}function lt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function ut(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return x},this.getRenderTarget=function(){return S},this.setRenderTargetTextures=function(e,t,n){ge.get(e.texture).__webglTexture=t,ge.get(e.depthTexture).__webglTexture=n;let r=ge.get(e);r.__hasExternalTextures=!0,r.__hasExternalTextures&&(r.__autoAllocateDepthBuffer=n===void 0,r.__autoAllocateDepthBuffer||he.has(`WEBGL_multisampled_render_to_texture`)===!0&&(console.warn(`THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided`),r.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(e,t){let n=ge.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){S=e,b=t,x=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=ge.get(e);s.__useDefaultFramebuffer===void 0?s.__webglFramebuffer===void 0?L.setupRenderTarget(e):s.__hasExternalTextures&&L.rebindTextures(e,ge.get(e.texture).__webglTexture,ge.get(e.depthTexture).__webglTexture):(F.bindFramebuffer(N.FRAMEBUFFER,null),r=!1);let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=ge.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=P.isWebGL2&&e.samples>0&&L.useMultisampledRTT(e)===!1?ge.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,T.copy(e.viewport),E.copy(e.scissor),D=e.scissorTest}else T.copy(ne).multiplyScalar(M).floor(),E.copy(re).multiplyScalar(M).floor(),D=ie;if(F.bindFramebuffer(N.FRAMEBUFFER,i)&&P.drawBuffers&&r&&F.drawBuffers(e,i),F.viewport(T),F.scissor(E),F.setScissorTest(D),a){let r=ge.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=ge.get(e.texture),i=t||0;N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,r.__webglTexture,n||0,i)}C=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let s=ge.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){F.bindFramebuffer(N.FRAMEBUFFER,s);try{let o=e.texture,s=o.format,c=o.type;if(s!==1023&&Fe.convert(s)!==N.getParameter(N.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}let l=c===1016&&(he.has(`EXT_color_buffer_half_float`)||P.isWebGL2&&he.has(`EXT_color_buffer_float`));if(c!==1009&&Fe.convert(c)!==N.getParameter(N.IMPLEMENTATION_COLOR_READ_TYPE)&&!(c===1015&&(P.isWebGL2||he.has(`OES_texture_float`)||he.has(`WEBGL_color_buffer_float`)))&&!l){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&N.readPixels(t,n,r,i,Fe.convert(s),Fe.convert(c),a)}finally{let e=S===null?null:ge.get(S).__webglFramebuffer;F.bindFramebuffer(N.FRAMEBUFFER,e)}}},this.copyFramebufferToTexture=function(e,t,n=0){let r=2**-n,i=Math.floor(t.image.width*r),a=Math.floor(t.image.height*r);L.setTexture2D(t,0),N.copyTexSubImage2D(N.TEXTURE_2D,n,0,0,e.x,e.y,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n,r=0){let i=t.image.width,a=t.image.height,o=Fe.convert(n.format),s=Fe.convert(n.type);L.setTexture2D(n,0),N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,n.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,n.unpackAlignment),t.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,r,e.x,e.y,i,a,o,s,t.image.data):t.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,r,e.x,e.y,t.mipmaps[0].width,t.mipmaps[0].height,o,t.mipmaps[0].data):N.texSubImage2D(N.TEXTURE_2D,r,e.x,e.y,o,s,t.image),r===0&&n.generateMipmaps&&N.generateMipmap(N.TEXTURE_2D),F.unbindTexture()},this.copyTextureToTexture3D=function(e,t,n,r,i=0){if(v.isWebGL1Renderer){console.warn(`THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.`);return}let a=e.max.x-e.min.x+1,o=e.max.y-e.min.y+1,s=e.max.z-e.min.z+1,c=Fe.convert(r.format),l=Fe.convert(r.type),u;if(r.isData3DTexture)L.setTexture3D(r,0),u=N.TEXTURE_3D;else if(r.isDataArrayTexture||r.isCompressedArrayTexture)L.setTexture2DArray(r,0),u=N.TEXTURE_2D_ARRAY;else{console.warn(`THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.`);return}N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,r.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,r.unpackAlignment);let d=N.getParameter(N.UNPACK_ROW_LENGTH),f=N.getParameter(N.UNPACK_IMAGE_HEIGHT),p=N.getParameter(N.UNPACK_SKIP_PIXELS),m=N.getParameter(N.UNPACK_SKIP_ROWS),h=N.getParameter(N.UNPACK_SKIP_IMAGES),g=n.isCompressedTexture?n.mipmaps[i]:n.image;N.pixelStorei(N.UNPACK_ROW_LENGTH,g.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,g.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,e.min.x),N.pixelStorei(N.UNPACK_SKIP_ROWS,e.min.y),N.pixelStorei(N.UNPACK_SKIP_IMAGES,e.min.z),n.isDataTexture||n.isData3DTexture?N.texSubImage3D(u,i,t.x,t.y,t.z,a,o,s,c,l,g.data):n.isCompressedArrayTexture?(console.warn(`THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture.`),N.compressedTexSubImage3D(u,i,t.x,t.y,t.z,a,o,s,c,g.data)):N.texSubImage3D(u,i,t.x,t.y,t.z,a,o,s,c,l,g),N.pixelStorei(N.UNPACK_ROW_LENGTH,d),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,f),N.pixelStorei(N.UNPACK_SKIP_PIXELS,p),N.pixelStorei(N.UNPACK_SKIP_ROWS,m),N.pixelStorei(N.UNPACK_SKIP_IMAGES,h),i===0&&r.generateMipmaps&&N.generateMipmap(u),F.unbindTexture()},this.initTexture=function(e){e.isCubeTexture?L.setTextureCube(e,0):e.isData3DTexture?L.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?L.setTexture2DArray(e,0):L.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){b=0,x=0,S=null,F.reset(),Ie.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return rt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===`display-p3`?`display-p3`:`srgb`,t.unpackColorSpace=Vt.workingColorSpace===`display-p3-linear`?`display-p3`:`srgb`}get outputEncoding(){return console.warn(`THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead.`),this.outputColorSpace===`srgb`?Ue:He}set outputEncoding(e){console.warn(`THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead.`),this.outputColorSpace=e===3001?Ke:qe}get useLegacyLights(){return console.warn(`THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733.`),this._useLegacyLights}set useLegacyLights(e){console.warn(`THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733.`),this._useLegacyLights=e}},Ts=class extends ws{};Ts.prototype.isWebGL1Renderer=!0;var Es=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new U(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Ds=class extends rr{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}},Os=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=et,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=lt()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn(`THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead.`),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=lt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=lt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},ks=new V,As=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)ks.fromBufferAttribute(this,t),ks.applyMatrix4(e),this.setXYZ(t,ks.x,ks.y,ks.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ks.fromBufferAttribute(this,t),ks.applyNormalMatrix(e),this.setXYZ(t,ks.x,ks.y,ks.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ks.fromBufferAttribute(this,t),ks.transformDirection(e),this.setXYZ(t,ks.x,ks.y,ks.z);return this}setX(e,t){return this.normalized&&(t=At(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=At(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=At(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=At(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=kt(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=kt(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=kt(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=kt(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=At(t,this.array),n=At(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=At(t,this.array),n=At(n,this.array),r=At(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=At(t,this.array),n=At(n,this.array),r=At(r,this.array),i=At(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){console.log(`THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new W(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log(`THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},js=class extends Xt{constructor(e=null,t=1,n=1,r,i,a,o,s,c=Se,l=Se,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ms=class extends W{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ns=new H,Ps=new H,Fs=[],Is=new on,Ls=new H,Rs=new q,zs=new wn,Bs=class extends q{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ms(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ls)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new on),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ns),Is.copy(e.boundingBox).applyMatrix4(Ns),this.boundingBox.union(Is)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new wn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ns),zs.copy(e.boundingSphere).applyMatrix4(Ns),this.boundingSphere.union(zs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Rs.geometry=this.geometry,Rs.material=this.material,Rs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zs.copy(this.boundingSphere),zs.applyMatrix4(n),e.ray.intersectsSphere(zs)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Ns),Ps.multiplyMatrices(n,Ns),Rs.matrixWorld=Ps,Rs.raycast(e,Fs);for(let e=0,n=Fs.length;e<n;e++){let n=Fs[e];n.instanceId=i,n.object=this,t.push(n)}Fs.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ms(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:`dispose`})}},Vs=class extends Sr{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new U(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Hs=new V,Us=new V,Ws=new H,Gs=new Mn,Ks=new wn,qs=class extends rr{constructor(e=new K,t=new Vs){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Hs.fromBufferAttribute(t,e-1),Us.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Hs.distanceTo(Us);e.setAttribute(`lineDistance`,new G(n,1))}else console.warn(`THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ks.copy(n.boundingSphere),Ks.applyMatrix4(r),Ks.radius+=i,e.ray.intersectsSphere(Ks)===!1)return;Ws.copy(r).invert(),Gs.copy(e.ray).applyMatrix4(Ws);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=new V,l=new V,u=new V,d=new V,f=this.isLineSegments?2:1,p=n.index,m=n.attributes.position;if(p!==null){let n=Math.max(0,a.start),r=Math.min(p.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=f){let n=p.getX(i),r=p.getX(i+1);if(c.fromBufferAttribute(m,n),l.fromBufferAttribute(m,r),Gs.distanceSqToSegment(c,l,d,u)>s)continue;d.applyMatrix4(this.matrixWorld);let a=e.ray.origin.distanceTo(d);a<e.near||a>e.far||t.push({distance:a,point:u.clone().applyMatrix4(this.matrixWorld),index:i,face:null,faceIndex:null,object:this})}}else{let n=Math.max(0,a.start),r=Math.min(m.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=f){if(c.fromBufferAttribute(m,i),l.fromBufferAttribute(m,i+1),Gs.distanceSqToSegment(c,l,d,u)>s)continue;d.applyMatrix4(this.matrixWorld);let n=e.ray.origin.distanceTo(d);n<e.near||n>e.far||t.push({distance:n,point:u.clone().applyMatrix4(this.matrixWorld),index:i,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}},Js=new V,Ys=new V,Xs=class extends qs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Js.fromBufferAttribute(t,e),Ys.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Js.distanceTo(Ys);e.setAttribute(`lineDistance`,new G(n,1))}else console.warn(`THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Zs=class extends Sr{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new U(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Qs=new H,$s=new Mn,ec=new wn,tc=new V,nc=class extends rr{constructor(e=new K,t=new Zs){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ec.copy(n.boundingSphere),ec.applyMatrix4(r),ec.radius+=i,e.ray.intersectsSphere(ec)===!1)return;Qs.copy(r).invert(),$s.copy(e.ray).applyMatrix4(Qs);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);tc.fromBufferAttribute(l,n),rc(tc,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)tc.fromBufferAttribute(l,a),rc(tc,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function rc(e,t,n,r,i,a,o){let s=$s.distanceSqToPoint(e);if(s<n){let n=new V;$s.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,object:o})}}var ic=class extends Xt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ac=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200}getPoint(){return console.warn(`THREE.Curve: .getPoint() not implemented.`),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new z:new V);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new V,r=[],i=[],a=[],o=new V,s=new H;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new V)}i[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(ut(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(ut(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},oc=class extends ac{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t){let n=t||new z,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},sc=class extends oc{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function cc(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var lc=new V,uc=new cc,dc=new cc,fc=new cc,pc=class extends ac{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new V){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(lc.subVectors(r[0],r[1]).add(r[0]),c=lc);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(lc.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=lc),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),uc.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),dc.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),fc.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(uc.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),dc.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),fc.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(uc.calc(s),dc.calc(s),fc.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function mc(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function hc(e,t){let n=1-e;return n*n*t}function gc(e,t){return 2*(1-e)*e*t}function _c(e,t){return e*e*t}function vc(e,t,n,r){return hc(e,t)+gc(e,n)+_c(e,r)}function yc(e,t){let n=1-e;return n*n*n*t}function bc(e,t){let n=1-e;return 3*n*n*e*t}function xc(e,t){return 3*(1-e)*e*e*t}function Sc(e,t){return e*e*e*t}function Cc(e,t,n,r,i){return yc(e,t)+bc(e,n)+xc(e,r)+Sc(e,i)}var wc=class extends ac{constructor(e=new z,t=new z,n=new z,r=new z){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new z){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Cc(e,r.x,i.x,a.x,o.x),Cc(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Tc=class extends ac{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Cc(e,r.x,i.x,a.x,o.x),Cc(e,r.y,i.y,a.y,o.y),Cc(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ec=class extends ac{constructor(e=new z,t=new z){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new z){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new z){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Dc=class extends ac{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new V){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oc=class extends ac{constructor(e=new z,t=new z,n=new z){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new z){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(vc(e,r.x,i.x,a.x),vc(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},kc=class extends ac{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(vc(e,r.x,i.x,a.x),vc(e,r.y,i.y,a.y),vc(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ac=class extends ac{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new z){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(mc(o,s.x,c.x,l.x,u.x),mc(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new z().fromArray(n))}return this}},jc=Object.freeze({__proto__:null,ArcCurve:sc,CatmullRomCurve3:pc,CubicBezierCurve:wc,CubicBezierCurve3:Tc,EllipseCurve:oc,LineCurve:Ec,LineCurve3:Dc,QuadraticBezierCurve:Oc,QuadraticBezierCurve3:kc,SplineCurve:Ac}),Mc=class extends ac{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new jc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new jc[n.type]().fromJSON(n))}return this}},Nc=class extends Mc{constructor(e){super(),this.type=`Path`,this.currentPoint=new z,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Ec(this.currentPoint.clone(),new z(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Oc(this.currentPoint.clone(),new z(e,t),new z(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new wc(this.currentPoint.clone(),new z(e,t),new z(n,r),new z(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Ac([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new oc(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Pc=class e extends K{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new V,l=new z;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new G(a,3)),this.setAttribute(`normal`,new G(o,3)),this.setAttribute(`uv`,new G(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Fc=class e extends K{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new G(u,3)),this.setAttribute(`normal`,new G(d,3)),this.setAttribute(`uv`,new G(f,2));function _(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let e=0;e<r;e++)for(let t=0;t<i;t++){let n=m[t][e],r=m[t+1][e],i=m[t+1][e+1],a=m[t][e+1];l.push(n,r,a),l.push(r,i,a),v+=6}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new z,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ic=class e extends Fc{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Lc=class e extends K{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new G(i,3)),this.setAttribute(`normal`,new G(i.slice(),3)),this.setAttribute(`uv`,new G(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new V,r=new V,i=new V;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new V;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new V;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new V,t=new V,n=new V,r=new V,o=new z,s=new z,c=new z;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.details)}},Rc=class extends Nc{constructor(e){super(e),this.uuid=lt(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Nc().fromJSON(n))}return this}},zc={triangulate:function(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Bc(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l,u,d,f,p;if(r&&(a=qc(e,t,a,n)),e.length>80*n){s=l=e[0],c=u=e[1];for(let t=n;t<i;t+=n)d=e[t],f=e[t+1],d<s&&(s=d),f<c&&(c=f),d>l&&(l=d),f>u&&(u=f);p=Math.max(l-s,u-c),p=p===0?0:32767/p}return Hc(a,o,n,s,c,p,0),o}};function Bc(e,t,n,r,i){let a,o;if(i===gl(e,t,n,r)>0)for(a=t;a<n;a+=r)o=pl(a,e[a],e[a+1],o);else for(a=n-r;a>=t;a-=r)o=pl(a,e[a],e[a+1],o);return o&&al(o,o.next)&&(ml(o),o=o.next),o}function Vc(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(al(n,n.next)||il(n.prev,n,n.next)===0)){if(ml(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Hc(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Qc(e,r,i,a);let s=e,c,l;for(;e.prev!==e.next;)if(c=e.prev,l=e.next,a?Wc(e,r,i,a):Uc(e))t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),ml(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=Gc(Vc(e),t,n),Hc(e,t,n,r,i,a,2)):o===2&&Kc(e,t,n,r,i,a):Hc(Vc(e),t,n,r,i,a,1);break}}function Uc(e){let t=e.prev,n=e,r=e.next;if(il(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=i<a?i<o?i:o:a<o?a:o,d=s<c?s<l?s:l:c<l?c:l,f=i>a?i>o?i:o:a>o?a:o,p=s>c?s>l?s:l:c>l?c:l,m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&nl(i,s,a,c,o,l,m.x,m.y)&&il(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Wc(e,t,n,r){let i=e.prev,a=e,o=e.next;if(il(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=s<c?s<l?s:l:c<l?c:l,m=u<d?u<f?u:f:d<f?d:f,h=s>c?s>l?s:l:c>l?c:l,g=u>d?u>f?u:f:d>f?d:f,_=el(p,m,t,n,r),v=el(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&nl(s,u,c,d,l,f,y.x,y.y)&&il(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&nl(s,u,c,d,l,f,b.x,b.y)&&il(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&nl(s,u,c,d,l,f,y.x,y.y)&&il(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&nl(s,u,c,d,l,f,b.x,b.y)&&il(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Gc(e,t,n){let r=e;do{let i=r.prev,a=r.next.next;!al(i,a)&&ol(i,r,r.next,a)&&ul(i,a)&&ul(a,i)&&(t.push(i.i/n|0),t.push(r.i/n|0),t.push(a.i/n|0),ml(r),ml(r.next),r=e=a),r=r.next}while(r!==e);return Vc(r)}function Kc(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&rl(o,e)){let s=fl(o,e);o=Vc(o,o.next),s=Vc(s,s.next),Hc(o,t,n,r,i,a,0),Hc(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function qc(e,t,n,r){let i=[],a,o,s,c,l;for(a=0,o=t.length;a<o;a++)s=t[a]*r,c=a<o-1?t[a+1]*r:e.length,l=Bc(e,s,c,r,!1),l===l.next&&(l.steiner=!0),i.push(tl(l));for(i.sort(Jc),a=0;a<i.length;a++)n=Yc(i[a],n);return n}function Jc(e,t){return e.x-t.x}function Yc(e,t){let n=Xc(e,t);if(!n)return t;let r=fl(n,e);return Vc(r,r.next),Vc(n,n.next)}function Xc(e,t){let n=t,r=-1/0,i,a=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){let e=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=a&&e>r&&(r=e,i=n.x<n.next.x?n:n.next,e===a))return i}n=n.next}while(n!==t);if(!i)return null;let s=i,c=i.x,l=i.y,u=1/0,d;n=i;do a>=n.x&&n.x>=c&&a!==n.x&&nl(o<l?a:r,o,c,l,o<l?r:a,o,n.x,n.y)&&(d=Math.abs(o-n.y)/(a-n.x),ul(n,e)&&(d<u||d===u&&(n.x>i.x||n.x===i.x&&Zc(i,n)))&&(i=n,u=d)),n=n.next;while(n!==s);return i}function Zc(e,t){return il(e.prev,e,t.prev)<0&&il(t.next,e,e.next)<0}function Qc(e,t,n,r){let i=e;do i.z===0&&(i.z=el(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,$c(i)}function $c(e){let t,n,r,i,a,o,s,c,l=1;do{for(n=e,e=null,a=null,o=0;n;){for(o++,r=n,s=0,t=0;t<l&&(s++,r=r.nextZ,r);t++);for(c=l;s>0||c>0&&r;)s!==0&&(c===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,s--):(i=r,r=r.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;n=r}a.nextZ=null,l*=2}while(o>1);return e}function el(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function tl(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function nl(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function rl(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!ll(e,t)&&(ul(e,t)&&ul(t,e)&&dl(e,t)&&(il(e.prev,e,t.prev)||il(e,t.prev,t))||al(e,t)&&il(e.prev,e,e.next)>0&&il(t.prev,t,t.next)>0)}function il(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function al(e,t){return e.x===t.x&&e.y===t.y}function ol(e,t,n,r){let i=cl(il(e,t,n)),a=cl(il(e,t,r)),o=cl(il(n,r,e)),s=cl(il(n,r,t));return!!(i!==a&&o!==s||i===0&&sl(e,n,t)||a===0&&sl(e,r,t)||o===0&&sl(n,e,r)||s===0&&sl(n,t,r))}function sl(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function cl(e){return e>0?1:e<0?-1:0}function ll(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&ol(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function ul(e,t){return il(e.prev,e,e.next)<0?il(e,t,e.next)>=0&&il(e,e.prev,t)>=0:il(e,t,e.prev)<0||il(e,e.next,t)<0}function dl(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function fl(e,t){let n=new hl(e.i,e.x,e.y),r=new hl(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function pl(e,t,n,r){let i=new hl(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function ml(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function hl(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function gl(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var _l=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];vl(e),yl(n,e);let a=e.length;t.forEach(vl);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,yl(n,t[e]);let o=zc.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function vl(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function yl(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var bl=class e extends K{constructor(e=new Rc([new z(.5,.5),new z(-.5,.5),new z(-.5,-.5),new z(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++){let n=e[t];a(n)}this.setAttribute(`position`,new G(r,3)),this.setAttribute(`uv`,new G(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?xl:t.UVGenerator,g,_=!1,v,y,b,x;m&&(g=m.getSpacedPoints(s),_=!0,l=!1,v=m.computeFrenetFrames(s,!1),y=new V,b=new V,x=new V),l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!_l.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];_l.isClockWise(t)&&(w[e]=t.reverse())}}let T=_l.triangulateShape(C,w),E=C;for(let e=0,t=w.length;e<t;e++){let t=w[e];C=C.concat(t)}function D(e,t,n){return t||console.error(`THREE.ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let O=C.length,k=T.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new z(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new z(r/a,i/a)}let j=[];for(let e=0,t=E.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(E[e],E[n],E[r]);let M=[],ee,te=j.concat();for(let e=0,t=w.length;e<t;e++){let t=w[e];ee=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),ee[e]=A(t[e],t[r],t[i]);M.push(ee),te=te.concat(ee)}for(let e=0;e<p;e++){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=E.length;e<t;e++){let t=D(E[e],j[e],r);oe(t.x,t.y,-n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];ee=M[e];for(let e=0,i=t.length;e<i;e++){let i=D(t[e],ee[e],r);oe(i.x,i.y,-n)}}}let ne=d+f;for(let e=0;e<O;e++){let t=l?D(C[e],te[e],ne):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),oe(x.x,x.y,x.z)):oe(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<O;t++){let n=l?D(C[t],te[t],ne):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),oe(x.x,x.y,x.z)):oe(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=E.length;e<t;e++){let t=D(E[e],j[e],r);oe(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];ee=M[e];for(let e=0,i=t.length;e<i;e++){let i=D(t[e],ee[e],r);_?oe(i.x,i.y+g[s-1].y,g[s-1].x+n):oe(i.x,i.y,c+n)}}}re(),ie();function re(){let e=r.length/3;if(l){let e=0,t=O*e;for(let e=0;e<k;e++){let n=T[e];se(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=O*e;for(let e=0;e<k;e++){let n=T[e];se(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<k;e++){let t=T[e];se(t[2],t[1],t[0])}for(let e=0;e<k;e++){let t=T[e];se(t[0]+O*s,t[1]+O*s,t[2]+O*s)}}n.addGroup(e,r.length/3-e,0)}function ie(){let e=r.length/3,t=0;ae(E,t),t+=E.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ae(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function ae(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=O*e,a=O*(e+1);ce(t+r+n,t+i+n,t+i+a,t+r+a)}}}function oe(e,t,n){a.push(e),a.push(t),a.push(n)}function se(e,t,i){le(e),le(t),le(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ue(o[0]),ue(o[1]),ue(o[2])}function ce(e,t,i,a){le(e),le(t),le(a),le(t),le(i),le(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ue(s[0]),ue(s[1]),ue(s[3]),ue(s[1]),ue(s[2]),ue(s[3])}function le(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ue(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Sl(t,n,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new jc[i.type]().fromJSON(i)),new e(r,t.options)}},xl={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new z(a,o),new z(s,c),new z(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new z(o,1-c),new z(l,1-d),new z(f,1-m),new z(h,1-_)]:[new z(s,1-c),new z(u,1-d),new z(p,1-m),new z(g,1-_)]}};function Sl(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var Cl=class e extends Lc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},wl=class e extends K{constructor(e=new Rc([new z(0,.5),new z(-.5,-.5),new z(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new G(r,3)),this.setAttribute(`normal`,new G(i,3)),this.setAttribute(`uv`,new G(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;_l.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];_l.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=_l.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Tl(t,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function Tl(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var El=class e extends K{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Dl=class e extends K{constructor(e=new kc(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new V,s=new V,c=new z,l=new V,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new G(u,3)),this.setAttribute(`normal`,new G(d,3)),this.setAttribute(`uv`,new G(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new jc[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},X=class extends Sr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:``},this.type=`MeshStandardMaterial`,this.color=new U(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new z(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ol=class extends X{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new z(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ut(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new U(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new U(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new U(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},kl=class extends Sr{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new U(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new z(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Al(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function jl(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}var Ml=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},Nl=class extends Ml{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ze,endingEnd:ze}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Be:i=e,o=2*t-n;break;case Ve:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Be:a=e,s=2*n-t;break;case Ve:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Pl=class extends Ml{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Fl=class extends Ml{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Il=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Al(t,this.TimeBufferType),this.values=Al(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Al(e.times,Array),values:Al(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Fl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Pl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Nl(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ie:t=this.InterpolantFactoryMethodDiscrete;break;case Le:t=this.InterpolantFactoryMethodLinear;break;case Re:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ie;case this.InterpolantFactoryMethodLinear:return Le;case this.InterpolantFactoryMethodSmooth:return Re}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&jl(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Re,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};Il.prototype.TimeBufferType=Float32Array,Il.prototype.ValueBufferType=Float32Array,Il.prototype.DefaultInterpolation=Le;var Ll=class extends Il{};Ll.prototype.ValueTypeName=`bool`,Ll.prototype.ValueBufferType=Array,Ll.prototype.DefaultInterpolation=Ie,Ll.prototype.InterpolantFactoryMethodLinear=void 0,Ll.prototype.InterpolantFactoryMethodSmooth=void 0;var Rl=class extends Il{};Rl.prototype.ValueTypeName=`color`;var zl=class extends Il{};zl.prototype.ValueTypeName=`number`;var Bl=class extends Ml{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)nn.slerpFlat(i,0,a,c-o,a,c,s);return i}},Vl=class extends Il{InterpolantFactoryMethodLinear(e){return new Bl(this.times,this.values,this.getValueSize(),e)}};Vl.prototype.ValueTypeName=`quaternion`,Vl.prototype.DefaultInterpolation=Le,Vl.prototype.InterpolantFactoryMethodSmooth=void 0;var Hl=class extends Il{};Hl.prototype.ValueTypeName=`string`,Hl.prototype.ValueBufferType=Array,Hl.prototype.DefaultInterpolation=Ie,Hl.prototype.InterpolantFactoryMethodLinear=void 0,Hl.prototype.InterpolantFactoryMethodSmooth=void 0;var Ul=class extends Il{};Ul.prototype.ValueTypeName=`vector`;var Wl=class extends rr{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},Gl=new H,Kl=new V,ql=new V,Jl=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new z(512,512),this.map=null,this.mapPass=null,this.matrix=new H,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Si,this._frameExtents=new z(1,1),this._viewportCount=1,this._viewports=[new Zt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Kl.setFromMatrixPosition(e.matrixWorld),t.position.copy(Kl),ql.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(ql),t.updateMatrixWorld(),Gl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Gl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Gl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Yl=class extends Jl{constructor(){super(new Pi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Xl=class extends Wl{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(rr.DEFAULT_UP),this.updateMatrix(),this.target=new rr,this.shadow=new Yl}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Zl=class extends Wl{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},Ql=class extends K{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},$l=`\\[\\]\\.:\\/`,eu=RegExp(`[\\[\\]\\.:\\/]`,`g`),tu=`[^\\[\\]\\.:\\/]`,nu=`[^`+$l.replace(`\\.`,``)+`]`,ru=`((?:WC+[\\/:])*)`.replace(`WC`,tu),iu=`(WCOD+)?`.replace(`WCOD`,nu),au=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,tu),ou=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,tu),su=RegExp(`^`+ru+iu+au+ou+`$`),cu=[`material`,`materials`,`bones`,`map`],lu=class{constructor(e,t,n){let r=n||uu.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},uu=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(eu,``)}static parseTrackName(e){let t=su.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);cu.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};uu.Composite=lu,uu.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},uu.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},uu.prototype.GetterByBindingType=[uu.prototype._getValue_direct,uu.prototype._getValue_array,uu.prototype._getValue_arrayElement,uu.prototype._getValue_toArray],uu.prototype.SetterByBindingTypeAndVersioning=[[uu.prototype._setValue_direct,uu.prototype._setValue_direct_setNeedsUpdate,uu.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[uu.prototype._setValue_array,uu.prototype._setValue_array_setNeedsUpdate,uu.prototype._setValue_array_setMatrixWorldNeedsUpdate],[uu.prototype._setValue_arrayElement,uu.prototype._setValue_arrayElement_setNeedsUpdate,uu.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[uu.prototype._setValue_fromArray,uu.prototype._setValue_fromArray_setNeedsUpdate,uu.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var du=class extends Os{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}};typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`160`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`160`);var fu=`data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA`;function pu(e){return re+`/`+e.split(`/`).map(encodeURIComponent).join(`/`)}function mu(e){return`${ae}/${ie}/${encodeURIComponent(e)}`}function hu(e,t){return`${e}/Major Chords/${t}major.mp3`}var gu=class{cache=new Map;activeAudios=[];volume=.8;unlocked=!1;unlockAudio=null;walkToken=0;unlock(){if(this.unlocked||this.unlockAudio)return;let e=new Audio(fu);e.volume=0,this.unlockAudio=e,e.play().then(()=>{this.unlocked=!0,e.pause(),this.unlockAudio=null}).catch(()=>{this.unlockAudio=null})}setVolume(e){this.volume=Math.max(0,Math.min(1,e))}getVolume(){return this.volume}preload(e){let t=pu(e),n=this.cache.get(t);return n?Promise.resolve(n):new Promise(e=>{let n=new Audio,r=!1,i=0,a=()=>{r||(r=!0,window.clearTimeout(i),n.removeEventListener(`canplaythrough`,a),n.removeEventListener(`loadeddata`,a),n.removeEventListener(`error`,a),this.cache.set(t,n),e(n))};i=window.setTimeout(a,oe),n.addEventListener(`canplaythrough`,a),n.addEventListener(`loadeddata`,a),n.addEventListener(`error`,a),n.src=t,n.load()})}async preloadEffects(){await Promise.all([this.preload(`acierto.mp3`),this.preload(`error.mp3`)])}playUrl(e,t){let n=this.cache.get(e),r=n?n.cloneNode():new Audio(e);r.volume=Math.max(0,Math.min(1,t)),r.play().catch(e=>{e instanceof DOMException&&e.name===`NotAllowedError`||console.warn(`Audio no disponible:`,e)}),this.activeAudios.push(r),r.addEventListener(`ended`,()=>{this.activeAudios=this.activeAudios.filter(e=>e!==r)},{once:!0})}async playNote(e,t=1){this.unlock(),await this.preload(e),this.playUrl(pu(e),this.volume*t)}async playTonicChord(e,t,n=1){this.unlock();let r=hu(e,t);await this.preload(r),this.playUrl(pu(r),this.volume*n)}async playTriad(e,t=1){this.unlock(),await Promise.all(e.map(e=>this.preload(e)));let n=1/Math.sqrt(Math.max(1,e.length));for(let r of e)this.playUrl(pu(r),this.volume*t*n)}async playScaleWalk(e,t,n=1){this.unlock();let r=++this.walkToken;await Promise.all(e.map(e=>this.preload(e)));for(let i of e){if(this.walkToken!==r)return;this.playUrl(pu(i),this.volume*n),await new Promise(e=>window.setTimeout(e,t))}}stopAll(){this.walkToken++;for(let e of this.activeAudios)try{e.pause(),e.currentTime=0}catch{}this.activeAudios=[]}playCorrect(e=1){this.playUrl(pu(`acierto.mp3`),this.volume*e)}playIncorrect(e=1){this.playUrl(pu(`error.mp3`),this.volume*e)}},_u=mu(`smooth_train_sound.mp3`),vu=class{audio=new Audio;masterVolume=.8;duck=1;active=!1;context=null;dryGain=null;wetGain=null;feedbackGain=null;constructor(){this.audio.crossOrigin=`anonymous`,this.audio.src=_u,this.audio.loop=!0,this.audio.preload=`auto`}start(e){this.ensureEffects(),this.context?.resume(),this.masterVolume=Math.max(0,Math.min(1,e)),this.active=!0,this.audio.currentTime=0,this.audio.volume=0,this.audio.play().catch(()=>{})}update(e,t){if(!this.active)return;let n=Math.max(0,Math.min(1,e/Math.max(1,t)));this.audio.playbackRate=Math.max(.7,Math.min(1.55,e/11)),this.audio.volume=this.masterVolume*(.18+n*.62)*this.duck}setDuck(e){this.duck=Math.max(0,Math.min(1,e))}playClunk(){if(this.masterVolume<=.001)return;this.ensureEffects();let e=this.context;if(!e)return;e.resume();let t=e.currentTime,n=.22,r=Math.ceil(e.sampleRate*n),i=e.createBuffer(1,r,e.sampleRate),a=i.getChannelData(0);for(let e=0;e<r;e++)a[e]=(Math.random()*2-1)*Math.exp(-e/(r*.16));let o=e.createBufferSource();o.buffer=i;let s=e.createBiquadFilter();s.type=`bandpass`,s.frequency.value=1750,s.Q.value=2.4;let c=e.createGain();c.gain.setValueAtTime(Math.max(2e-4,this.masterVolume*.55),t),c.gain.exponentialRampToValueAtTime(2e-4,t+n),o.connect(s).connect(c).connect(e.destination),o.start(t),o.stop(t+n+.02)}pause(){this.audio.pause()}resume(){this.active&&this.audio.play().catch(()=>{})}stop(){this.active=!1,this.audio.pause(),this.audio.currentTime=0}setVolume(e){this.masterVolume=Math.max(0,Math.min(1,e))}setTunnel(e){if(!this.context||!this.dryGain||!this.wetGain||!this.feedbackGain)return;let t=Math.max(0,Math.min(1,e)),n=this.context.currentTime;this.dryGain.gain.setTargetAtTime(1-t*.18,n,.08),this.wetGain.gain.setTargetAtTime(t*.32,n,.08),this.feedbackGain.gain.setTargetAtTime(.16+t*.18,n,.08)}playHorn(e,t=1.3){if(this.masterVolume<=.001)return;this.ensureEffects();let n=this.context;if(!n)return;n.resume();let r=n.currentTime,i=n.createBufferSource(),a=Math.ceil(n.sampleRate*t),o=n.createBuffer(1,a,n.sampleRate),s=o.getChannelData(0);for(let e=0;e<a;e++)s[e]=Math.random()*2-1;i.buffer=o;let c=n.createBiquadFilter(),l=n.createBiquadFilter();c.type=l.type=`bandpass`,c.Q.value=7.5,l.Q.value=6,c.frequency.setValueAtTime(430,r),l.frequency.setValueAtTime(611,r),c.frequency.exponentialRampToValueAtTime(320,r+t),l.frequency.exponentialRampToValueAtTime(455,r+t);let u=n.createGain();if(u.gain.setValueAtTime(1e-4,r),u.gain.exponentialRampToValueAtTime(Math.max(2e-4,this.masterVolume*.5),r+.09),u.gain.setTargetAtTime(1e-4,r+t*.45,t*.28),i.connect(c).connect(u),i.connect(l).connect(u),typeof n.createStereoPanner==`function`){let i=n.createStereoPanner(),a=e?-.85:.85;i.pan.setValueAtTime(a,r),i.pan.linearRampToValueAtTime(-a,r+t),u.connect(i).connect(n.destination)}else u.connect(n.destination);i.start(r),i.stop(r+t+.05)}playBell(e=1){if(this.masterVolume<=.001)return;this.ensureEffects();let t=this.context;if(!t)return;t.resume();let n=[1,2.76,5.4,8.93];for(let r=0;r<e;r++){let e=t.currentTime+r*1.15;for(let r of n){let n=t.createOscillator();n.type=`sine`,n.frequency.value=233*r;let i=t.createGain(),a=this.masterVolume*.16/r;i.gain.setValueAtTime(1e-4,e),i.gain.exponentialRampToValueAtTime(Math.max(2e-4,a),e+.008),i.gain.exponentialRampToValueAtTime(2e-4,e+3.2/Math.sqrt(r)),n.connect(i).connect(t.destination),n.start(e),n.stop(e+3.4)}}}playBrakes(e=3){if(this.masterVolume<=.001)return;this.ensureEffects();let t=this.context;if(!t)return;t.resume();let n=t.currentTime,r=Math.ceil(t.sampleRate*e),i=t.createBuffer(1,r,t.sampleRate),a=i.getChannelData(0);for(let e=0;e<r;e++)a[e]=Math.random()*2-1;let o=t.createBufferSource();o.buffer=i;let s=t.createBiquadFilter();s.type=`bandpass`,s.Q.value=12,s.frequency.setValueAtTime(3400,n),s.frequency.exponentialRampToValueAtTime(900,n+e);let c=t.createGain();c.gain.setValueAtTime(1e-4,n),c.gain.exponentialRampToValueAtTime(Math.max(2e-4,this.masterVolume*.22),n+.3),c.gain.exponentialRampToValueAtTime(2e-4,n+e),o.connect(s).connect(c).connect(t.destination),o.start(n),o.stop(n+e+.05)}ensureEffects(){if(!this.context)try{let e=new AudioContext,t=e.createMediaElementSource(this.audio),n=e.createGain(),r=e.createGain(),i=e.createDelay(.4),a=e.createGain();i.delayTime.value=.115,r.gain.value=0,a.gain.value=.16,t.connect(n).connect(e.destination),t.connect(i),i.connect(r).connect(e.destination),i.connect(a).connect(i),this.context=e,this.dryGain=n,this.wetGain=r,this.feedbackGain=a}catch{}}};function yu(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new K,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=bu(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=bu(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}return c}function bu(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(s.isInterleavedBufferAttribute)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. InterleavedBufferAttributes are not supported.`),null;if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.array.length}let o=new t(a),s=0;for(let t=0;t<e.length;++t)o.set(e[t].array,s),s+=e[t].array.length;let c=new W(o,n,r);return i!==void 0&&(c.gpuType=i),c}var xu=(e=0,t=0,n=0)=>({value:{x:e,y:t,z:n}}),Su=(e=0,t=0,n=0,r=0)=>({value:{x:e,y:t,z:n,w:r}}),Cu={uAtmoZenith:xu(.1,.25,.6),uAtmoHorizon:xu(.7,.8,.9),uAtmoGlow:xu(1,.7,.4),uAtmoSun:xu(0,1,0),uAtmoSunColor:xu(1,.9,.7),uAtmoFog:Su(.0012,.02,0,.6),uAtmoMisc:Su(1,.5,0,1),uAmbSky:xu(.5,.6,.7),uAmbGround:xu(.2,.2,.15)};function wu(e,t,n=1){t instanceof U?(e.value.x=t.r*n,e.value.y=t.g*n,e.value.z=t.b*n):(e.value.x=t.x*n,e.value.y=t.y*n,e.value.z=t.z*n)}var Tu=`
#ifndef ATMO_DECL
#define ATMO_DECL
uniform vec3 uAtmoZenith;
uniform vec3 uAtmoHorizon;
uniform vec3 uAtmoGlow;
uniform vec3 uAtmoSun;
uniform vec3 uAtmoSunColor;
uniform vec4 uAtmoFog;
uniform vec4 uAtmoMisc;
uniform vec3 uAmbSky;
uniform vec3 uAmbGround;
vec3 atmoHaze(vec3 dir) {
  float s = max(dot(dir, uAtmoSun), 0.0);
  float s2 = s * s;
  float wide = s2 * s2;
  float tight = wide * wide * wide;
  return uAtmoHorizon + uAtmoGlow * (wide * 0.55 + tight * 0.9) * uAtmoFog.w;
}
float atmoFogAmount(vec3 rel) {
  float dist = length(rel);
  float b = max(uAtmoFog.y, 1e-4);
  float drop = clamp(b * rel.y, -8.0, 8.0);
  float integral = abs(drop) < 1e-3 ? 1.0 : (1.0 - exp(-drop)) / drop;
  float start = exp(-b * max(cameraPosition.y - uAtmoFog.z, -40.0));
  return 1.0 - exp(-uAtmoFog.x * dist * start * integral);
}
vec3 atmoApply(vec3 color, vec3 rel) {
  return mix(color, atmoHaze(normalize(rel)), atmoFogAmount(rel));
}
float atmoCloudShade(vec2 p) {
  p += vec2(uAtmoMisc.z * 5.0, uAtmoMisc.z * 2.2);
  float a = sin(p.x * 0.0110 + sin(p.y * 0.0071) * 1.9);
  float b = sin(p.y * 0.0093 + sin(p.x * 0.0087 + 1.7) * 2.1);
  float c = sin((p.x + p.y) * 0.021 + a * 1.3);
  return 1.0 - uAtmoMisc.y * smoothstep(0.05, 0.62, a * b + c * 0.22);
}
#endif
`,Eu=`
uniform sampler2D uNoise;
uniform vec4 uSkyCloud;   // cobertura · escala · brillo · altura del velo alto
uniform vec4 uSkyDisc;    // tamaño del disco · brillo · es luna · vía láctea
uniform vec3 uSkyGround;
uniform vec4 uSkyRidge;   // altura · aspereza · nieve · —
// Cordilleras lejanas: dos siluetas azuladas pintadas en el propio cielo.
vec3 skyRidges(vec3 col, vec3 dir) {
  if (uSkyRidge.x <= 0.0 || dir.y > 0.3) return col;
  float az = atan(dir.x, -dir.z) / 6.2831853;
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 q = vec2(az * (3.0 - k), 0.137 + k * 0.31);
    float h = texture2D(uNoise, q).r * 0.62 + texture2D(uNoise, q * 3.0 + 0.2).r * 0.26 * uSkyRidge.y + texture2D(uNoise, q * 11.0).r * 0.1 * uSkyRidge.y;
    h = uSkyRidge.x * (h - 0.16 - k * 0.14);
    float m = smoothstep(0.0, 0.0022, h - dir.y);
    float up = clamp(dir.y / max(h, 0.001), 0.0, 1.0);
    vec3 r = mix(uAtmoHorizon, uAtmoZenith * 0.55 + uAtmoHorizon * 0.12, (0.3 + 0.26 * k) * (0.35 + 0.65 * up));
    float snow = uSkyRidge.z * smoothstep(0.42, 0.8, up + (texture2D(uNoise, vec2(az * 16.0, dir.y * 3.0)).r - 0.5) * 0.9);
    r = mix(r, uAtmoHorizon * 0.8 + uAtmoSunColor * 0.32, snow * 0.6);
    r += uAtmoGlow * pow(max(dot(dir, uAtmoSun), 0.0), 8.0) * 0.4;
    col = mix(col, r, m);
  }
  return col;
}
float skyFbm(vec2 p) {
  return texture2D(uNoise, p).r * 0.62 + texture2D(uNoise, p * 2.7 + 0.31).r * 0.26
       + texture2D(uNoise, p * 7.1 + 0.77).g * 0.12;
}
vec3 skyBase(vec3 dir) {
  float y = max(dir.y, 0.0);
  float t = 1.0 - exp(-y * 4.2);
  vec3 col = mix(atmoHaze(dir), uAtmoZenith, t);
  float s = max(dot(dir, uAtmoSun), 0.0);
  col += uAtmoGlow * pow(s, 24.0) * 0.35 * (1.0 - t * 0.5);
  return col;
}
vec3 skyColor(vec3 dir, float detail) {
  if (dir.y < 0.0) return mix(atmoHaze(dir), uSkyGround, smoothstep(0.0, -0.14, dir.y) * detail);
  vec3 col = skyBase(dir);
  float sd = max(dot(dir, uAtmoSun), 0.0);
  // Disco: nítido, con corona.
  float disc = smoothstep(uSkyDisc.x, uSkyDisc.x + (1.0 - uSkyDisc.x) * 0.35, sd);
  vec3 sunCol = uAtmoSunColor * uSkyDisc.y * disc;
  // Cúmulos: plano a altura fija; el grosor hacia el sol da la sombra propia.
  float y = max(dir.y, 0.015);
  vec2 uv = dir.xz / (y + 0.13) * 0.105 + vec2(uAtmoMisc.z * 0.0009, uAtmoMisc.z * 0.0004);
  float cover = uSkyCloud.x;
  vec2 warp = vec2(texture2D(uNoise, uv * 1.9).r, texture2D(uNoise, uv * 1.9 + 0.5).r) - 0.5;
  float n = skyFbm(uv + warp * 0.05);
  float edge = 1.0 - cover;
  float dens = smoothstep(edge, edge + 0.1, n);
  vec2 toSun = normalize(uAtmoSun.xz + 1e-4);
  float thick = 0.0;
  for (int i = 1; i <= 3; i++) thick += max(skyFbm(uv + warp * 0.05 + toSun * 0.014 * float(i)) - edge, 0.0);
  float core = clamp((n - edge) * 3.4, 0.0, 1.0);
  float lit = exp(-thick * 3.6) * (1.0 - core * 0.35);
  float silver = pow(sd, 6.0) * (1.0 - dens * 0.75);
  vec3 cloudCol = mix(mix(uAtmoZenith, uAtmoHorizon, 0.55) * 0.66, uAtmoHorizon * 0.6 + uAtmoSunColor * 0.95, lit)
                * uSkyCloud.z + uAtmoSunColor * silver * 1.1;
  float horizonFade = smoothstep(0.015, 0.16, dir.y);
  // Velo alto de cirros, muy fino.
  float cirrus = smoothstep(0.46, 0.86, texture2D(uNoise, uv * vec2(0.22, 0.07) + 0.5).r) * uSkyCloud.w;
  col = mix(col, uAtmoHorizon + uAtmoSunColor * (0.18 + 0.7 * pow(sd, 8.0)), cirrus * horizonFade * 0.42);
  col += sunCol * (1.0 - dens * 0.92);
  col = mix(col, cloudCol, dens * horizonFade * 0.95);
  return skyRidges(col, dir);
}
`,Du=!1;function Ou(){if(Du)return;Du=!0;let e=J;e.fog_pars_vertex=`#ifdef USE_FOG
    varying vec3 vFogRel;
  #endif`,e.fog_vertex=`#ifdef USE_FOG
    vFogRel = mvPosition.xyz * mat3(viewMatrix);
  #endif`,e.fog_pars_fragment=`#ifdef USE_FOG
    varying vec3 vFogRel;
    uniform vec3 fogColor;
    uniform float fogDensity;
    ${Tu}
  #endif`,e.fog_fragment=`#ifdef USE_FOG
    #ifdef FOG_FADE
      gl_FragColor.a *= 1.0 - atmoFogAmount(vFogRel);
    #else
      gl_FragColor.rgb = atmoApply(gl_FragColor.rgb, vFogRel);
    #endif
  #endif`,e.lights_fragment_begin=e.lights_fragment_begin.replace(`getDirectionalLightInfo( directionalLight, directLight );`,`getDirectionalLightInfo( directionalLight, directLight );
    #ifdef USE_FOG
      directLight.color *= atmoCloudShade(vFogRel.xz + cameraPosition.xz);
    #endif`),e.envmap_physical_pars_fragment=`uniform vec4 uEnvGain;
`+e.envmap_physical_pars_fragment.replace(`PI * envMapColor.rgb * envMapIntensity`,`PI * envMapColor.rgb * envMapIntensity * uEnvGain.x`).replace(`return envMapColor.rgb * envMapIntensity;`,`return envMapColor.rgb * envMapIntensity * uEnvGain.y;`);for(let e of Object.values(Ei))e.uniforms&&`fogColor`in e.uniforms&&Object.assign(e.uniforms,Cu,{uEnvGain:ku})}var ku=Su(1,1,0,0);function Au(e,t,n){let r=new Float32Array(t*t),i=n*2654435761>>>0;for(let e=0;e<r.length;e++)i=Math.imul(i,1664525)+1013904223>>>0,r[e]=i/4294967296;let a=new Float32Array(e*e);for(let n=0;n<e;n++){let i=n/e*t,o=Math.floor(i),s=i-o,c=s*s*s*(s*(s*6-15)+10),l=o%t*t,u=(o+1)%t*t;for(let i=0;i<e;i++){let o=i/e*t,s=Math.floor(o),d=o-s,f=d*d*d*(d*(d*6-15)+10),p=s%t,m=(s+1)%t,h=r[l+p]+(r[l+m]-r[l+p])*f,g=r[u+p]+(r[u+m]-r[u+p])*f;a[n*e+i]=h+(g-h)*c}}return a}function ju(e,t,n,r){let i=new Float32Array(e*e),a=.5,o=0,s=t;for(let t=0;t<n&&s<e;t++){let n=Au(e,s,r+t*17);for(let e=0;e<i.length;e++)i[e]+=n[e]*a;o+=a,a*=.52,s*=2}let c=1/0,l=-1/0;for(let e of i)c=Math.min(c,e),l=Math.max(l,e);for(let e=0;e<i.length;e++)i[e]=(i[e]-c)/(l-c);return i}function Mu(e,t,n){let r=new Float32Array(t*t),i=new Float32Array(t*t),a=new Float32Array(t*t),o=n*2246822519>>>0,s=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;for(let e=0;e<r.length;e++)r[e]=s(),i[e]=s(),a[e]=.55+s()*.45;let c=new Float32Array(e*e);for(let n=0;n<e;n++)for(let o=0;o<e;o++){let s=o/e*t,l=n/e*t,u=Math.floor(s),d=Math.floor(l),f=9,p=9,m=0;for(let e=-1;e<=1;e++)for(let n=-1;n<=1;n++){let o=(d+e+t)%t*t+(u+n+t)%t,c=u+n+r[o]-s,h=d+e+i[o]-l,g=Math.hypot(c,h);g<f?(p=f,f=g,m=a[o]):g<p&&(p=g)}let h=Math.min(1,(p-f)*2.4);c[n*e+o]=Math.sqrt(h)*m}return c}var Nu=null;function Pu(){if(Nu)return Nu;let e=ju(512,4,7,11),t=ju(512,32,4,53),n=Mu(512,26,7),r=new Float32Array(262144),i=ju(512,8,6,91);for(let e=0;e<512;e++)for(let n=0;n<512;n++)r[e*512+n]=i[e*8%512*512+n]*.7+t[e*4%512*512+(n>>2)%512]*.3;let a=new Uint8Array(1048576),o=new Uint8Array(1048576),s=(e,t,n,r)=>[R.clamp((e(t-1,n)-e(t+1,n))*r,-1,1),R.clamp((e(t,n-1)-e(t,n+1))*r,-1,1)],c=e=>(t,n)=>e[(n+512)%512*512+(t+512)%512],l=c(t),u=c(n),d=c(e);for(let i=0;i<512;i++)for(let c=0;c<512;c++){let f=i*512+c,p=f*4;a[p]=e[f]*255,a[p+1]=t[f]*255,a[p+2]=n[f]*255,a[p+3]=r[f]*255;let m=s((e,t)=>l(e,t)+d(e,t)*2,c,i,3.2),h=s(u,c,i,2.6);o[p]=(m[0]*.5+.5)*255,o[p+1]=(m[1]*.5+.5)*255,o[p+2]=(h[0]*.5+.5)*255,o[p+3]=(h[1]*.5+.5)*255}let f=e=>{let t=new js(e,512,512,Ne);return t.wrapS=t.wrapT=ye,t.minFilter=De,t.magFilter=Te,t.generateMipmaps=!0,t.anisotropy=4,t.needsUpdate=!0,t};return Nu={noise:f(a),normals:f(o)}}var Fu=`
uniform sampler2D uNoise;
uniform sampler2D uNormals;
varying vec3 vSurfP;
varying vec3 vSurfN;
vec4 surfTex; vec4 surfBig; vec2 surfUv;
float surfRough = 0.0; float surfMetal = -1.0; float surfBump = 0.0;
`,Iu={paint:`
    float grime = smoothstep(0.5, 0.85, surfBig.r * 0.7 + surfTex.a * 0.35);
    diffuseColor.rgb *= 0.86 + 0.26 * surfTex.g;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.36, 0.3), grime * 0.55);
    surfRough = grime * 0.3 + (surfTex.g - 0.5) * 0.3; surfBump = 0.12;`,metal:`
    float worn = smoothstep(0.45, 0.8, surfBig.r);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.5, 0.38), worn * 0.5);
    diffuseColor.rgb *= 0.9 + 0.2 * surfTex.a;
    surfRough = (surfTex.a - 0.45) * 0.34 + worn * 0.24; surfBump = 0.05;`,wood:`
    float vein = surfTex.a;
    diffuseColor.rgb *= 0.55 + 0.85 * vein;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.06, 1.0, 0.92), 0.22 * surfBig.r);
    surfRough = (0.5 - vein) * 0.3; surfBump = 0.3;`,stone:`
    diffuseColor.rgb *= 0.72 + 0.5 * surfTex.g * (0.6 + 0.6 * surfBig.r);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.52, 0.46), smoothstep(0.55, 0.8, surfBig.a) * 0.6);
    surfBump = 0.5;`,rock:`
    float strat = texture2D(uNoise, vec2(surfBig.r * 0.3, vSurfP.y * 0.09)).r;
    diffuseColor.rgb *= (0.62 + 0.6 * surfTex.g) * (0.75 + 0.5 * strat);
    diffuseColor.rgb = mix(diffuseColor.rgb, uTop, smoothstep(0.45, 0.85, vSurfN.y + (surfTex.r - 0.5) * 0.7) * uTopAmount);
    surfBump = 0.9;`,ballast:`
    // Dos capas de piedra giradas entre sí: la de arriba tapa las juntas de la de abajo.
    vec2 uvB = mat2(0.8, 0.6, -0.6, 0.8) * surfUv * 1.37 + 0.21;
    vec4 sA = texture2D(uNoise, surfUv), sB = texture2D(uNoise, uvB);
    float upper = step(sA.b, sB.b);
    float stone = max(sA.b, sB.b);
    float tone = fract(floor(stone * 9.0) * 0.37 + mix(sA.r, sB.r, upper) * 3.0);
    diffuseColor.rgb = mix(vec3(0.018, 0.016, 0.014), mix(vec3(0.115, 0.1, 0.085), vec3(0.3, 0.285, 0.265), tone), smoothstep(0.3, 0.72, stone));
    diffuseColor.rgb *= 0.75 + 0.5 * texture2D(uNoise, surfUv * 3.1).g;
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.56, 0.42), smoothstep(0.35, 0.75, surfBig.r) * 0.7);
    surfRough = 0.0; surfBump = 1.5;`,rail:`
    float top = smoothstep(0.86, 0.985, vSurfN.y);
    vec3 rust = mix(vec3(0.16, 0.07, 0.035), vec3(0.3, 0.14, 0.07), surfTex.g);
    diffuseColor.rgb = mix(rust, vec3(0.4, 0.4, 0.42), top);
    surfMetal = mix(0.25, 1.0, top);
    surfRough = mix(0.55, -0.02 + surfTex.a * 0.22, top); surfBump = 0.25 * (1.0 - top);`};function Lu(e,t,n={}){let{noise:r,normals:i}=Pu(),a={uNoise:{value:r},uNormals:{value:i},uSurfScale:{value:n.scale??.5},uTop:{value:new U(n.top??`#ffffff`)},uTopAmount:{value:n.topAmount??0}};return e.userData.surface=a,e.onBeforeCompile=e=>{Object.assign(e.uniforms,a),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vSurfP;
varying vec3 vSurfN;`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vec4 surfPos = vec4(transformed, 1.0);
        vec3 surfNor = objectNormal;
        #if defined(USE_INSTANCING) && ${+!!n.world}
          surfPos = instanceMatrix * surfPos;
          surfNor = mat3(instanceMatrix) * surfNor;
        #endif
        ${n.world?`surfPos = modelMatrix * surfPos; surfNor = mat3(modelMatrix) * surfNor;`:``}
        vSurfP = surfPos.xyz; vSurfN = normalize(surfNor);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        ${Fu}
        uniform float uSurfScale; uniform vec3 uTop; uniform float uTopAmount;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        vec3 surfA = abs(vSurfN);
        surfUv = (surfA.y > surfA.x && surfA.y > surfA.z ? vSurfP.xz : (surfA.x > surfA.z ? vSurfP.zy : vSurfP.xy)) * uSurfScale;
        surfTex = texture2D(uNoise, surfUv);
        surfBig = texture2D(uNoise, surfUv * 0.17 + 0.37);
        ${Iu[t]}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + surfRough, 0.06, 1.0);`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
        if (surfMetal >= 0.0) metalnessFactor = surfMetal;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
        vec4 surfNm = texture2D(uNormals, surfUv) * 2.0 - 1.0;
        vec2 surfB = ${t===`ballast`?`(mix(surfNm.zw, texture2D(uNormals, mat2(0.8, 0.6, -0.6, 0.8) * surfUv * 1.37 + 0.21).zw * 2.0 - 1.0, step(texture2D(uNoise, surfUv).b, texture2D(uNoise, mat2(0.8, 0.6, -0.6, 0.8) * surfUv * 1.37 + 0.21).b)))`:`surfNm.xy`} * surfBump;
        vec3 surfT = normalize(dFdx(vViewPosition)), surfBt = normalize(cross(normal, surfT));
        normal = normalize(normal + surfT * surfB.x + surfBt * surfB.y);`)},e.customProgramCacheKey=()=>`surface-${t}-${+!!n.world}`,e}var Ru=null;function zu(){return Ru??=Lu(new X({roughness:.95}),`ballast`,{scale:.3,world:!0})}var Bu=null;function Vu(){return Bu??=Lu(new X({roughness:.3,metalness:1}),`rail`,{scale:.9,world:!0})}var Hu=null;function Uu(){return Hu??=Lu(new X({vertexColors:!0,roughness:.88}),`wood`,{scale:.55})}function Wu(e,t){let n=new U(t),r=e.getAttribute(`position`).count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i.set([n.r,n.g,n.b],e*3);return e.setAttribute(`color`,new W(i,3)),e.deleteAttribute(`uv`),e.index?e.toNonIndexed():e}var Gu=null;function Ku(){if(Gu)return Gu;let e=new Rc,t=.27,n=.085;e.moveTo(-.27,-.085),e.lineTo(t,-.085),e.lineTo(t,.05500000000000001),e.lineTo(.24000000000000002,n),e.lineTo(-.24000000000000002,n),e.lineTo(-.27,.05500000000000001),e.closePath();let r=[Wu(new bl(e,{depth:2.6,bevelEnabled:!1}).translate(0,0,-1.3).rotateY(Math.PI/2),`#5d4938`)];for(let e of[-.8,.8]){r.push(Wu(new ei(.36,.02,.3).translate(e,.093,0),`#4a2d1f`));for(let t of[-.13,.13])for(let n of[-.09,.09])r.push(Wu(new ei(.05,.05,.05).translate(e+t,.12000000000000001,n),`#6b4530`))}return Gu=yu(r,!1)}function qu(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296)}function Ju(e,t,n,r,i,a){let o=i*i,s=o*i;return a.set(.5*(2*t.x+(-e.x+n.x)*i+(2*e.x-5*t.x+4*n.x-r.x)*o+(-e.x+3*t.x-3*n.x+r.x)*s),.5*(2*t.y+(-e.y+n.y)*i+(2*e.y-5*t.y+4*n.y-r.y)*o+(-e.y+3*t.y-3*n.y+r.y)*s),.5*(2*t.z+(-e.z+n.z)*i+(2*e.z-5*t.z+4*n.z-r.z)*o+(-e.z+3*t.z-3*n.z+r.z)*s)),a}function Yu(e,t,n,r,i,a){let o=i*i;return a.set(.5*(-e.x+n.x+2*(2*e.x-5*t.x+4*n.x-r.x)*i+3*(-e.x+3*t.x-3*n.x+r.x)*o),.5*(-e.y+n.y+2*(2*e.y-5*t.y+4*n.y-r.y)*i+3*(-e.y+3*t.y-3*n.y+r.y)*o),.5*(-e.z+n.z+2*(2*e.z-5*t.z+4*n.z-r.z)*i+3*(-e.z+3*t.z-3*n.z+r.z)*o)),a}var Xu=-.16,Zu=[[-.12,-.15],[-.12,-.125],[-.022,-.105],[-.022,-.05],[-.06,-.04],[-.06,-.006],[-.045,.004],[.045,.004],[.06,-.006],[.06,-.04],[.022,-.05],[.022,-.105],[.12,-.125],[.12,-.15]],Qu=[[-3.5,-.8],[-2.7,-.6],[-1.95,-.3],[-1.5,-.215],[-.75,-.235],[0,-.2],[.75,-.235],[1.5,-.215],[1.95,-.3],[2.7,-.6],[3.5,-.8]];function $u(e,t,n,r=0){let i=t.length-1,a=new Float32Array(e.length*i*2*3),o=new Float32Array(a.length),s=[],c=0;for(let l=0;l<e.length;l++){let u=e[l],d=typeof n==`number`?n:n(l);for(let n=0;n<i;n++){let[f,p]=t[n],[m,h]=t[n+1],g=Math.hypot(m-f,h-p)||1,_=-(h-p)/g,v=(m-f)/g;for(let[e,i]of[t[n],t[n+1]])a[c]=u.pos.x+u.right.x*(d+e)+u.up.x*(i+r),a[c+1]=u.pos.y+u.right.y*(d+e)+u.up.y*(i+r),a[c+2]=u.pos.z+u.right.z*(d+e)+u.up.z*(i+r),o[c]=u.right.x*_+u.up.x*v,o[c+1]=u.right.y*_+u.up.y*v,o[c+2]=u.right.z*_+u.up.z*v,c+=3;if(l<e.length-1){let e=(l*i+n)*2,t=e+i*2;s.push(e,e+1,t,e+1,t+1,t)}}}let l=new K;return l.setAttribute(`position`,new W(a,3)),l.setAttribute(`normal`,new W(o,3)),l.setIndex(s),l}var ed=class{scene;rng=qu(1);ctrl=[];heading=0;headingVel=0;yVel=0;frames=[];builtIntervals=0;chunks=[];pendingChunks=[];constructor(e){this.scene=e}straight=null;rawEnd=new V;straighten(e){if(this.straight)return;this.ensureReach(e+1);let t=nd();this.frameAt(e,t);let n=Math.hypot(t.tan.x,t.tan.z);this.straight={dist:e,pos:t.pos.clone(),dir:new V(t.tan.x/n,0,t.tan.z/n),slope:t.tan.y/n,bank:t.bank};for(let e of this.frames)this.align(e)}align(e){let t=this.straight;if(!t||e.dist<=t.dist)return;let n=e.dist-t.dist,r=Math.exp(-n/20);e.pos.copy(t.pos).addScaledVector(t.dir,n),e.pos.y+=t.slope*20*(1-r),e.tan.copy(t.dir).setY(t.slope*r).normalize(),e.right.crossVectors(e.tan,new V(0,1,0)).normalize(),e.up.crossVectors(e.right,e.tan).normalize(),e.bank=t.bank*r}reset(e){for(let e of this.chunks)this.disposeChunk(e);this.chunks=[],this.pendingChunks=[],this.frames=[],this.ctrl=[],this.builtIntervals=0,this.rng=qu(e),this.heading=0,this.headingVel=0,this.yVel=0,this.straight=null;for(let e=0;e<4;e++)this.ctrl.push(new V(0,1.2,-e*35));this.ensureBuilt(0)}ensureReach(e){for(;this.endDistance()<e;)this.extendOneInterval()}ensureBuilt(e){let t=e+420;for(this.ensureReach(t),this.flushChunks(t);this.chunks.length&&this.chunks[0].endDist<e-200;)this.disposeChunk(this.chunks.shift())}endDistance(){return this.frames.length?this.frames[this.frames.length-1].dist:0}chunkCount(){return this.chunks.length}frameAt(e,t){let n=this.frames,r=Math.max(n[0].dist,Math.min(e,n[n.length-1].dist)),i=0,a=n.length-1;for(;a-i>1;){let e=i+a>>1;n[e].dist<=r?i=e:a=e}let o=n[i],s=n[a],c=s.dist>o.dist?(r-o.dist)/(s.dist-o.dist):0;t.pos.lerpVectors(o.pos,s.pos,c),t.tan.lerpVectors(o.tan,s.tan,c).normalize(),t.right.lerpVectors(o.right,s.right,c).normalize(),t.up.lerpVectors(o.up,s.up,c).normalize(),t.bank=o.bank+(s.bank-o.bank)*c,t.dist=r}frameAtZ(e,t){let n=this.frames,r=0;for(;n[n.length-1].pos.z>e&&r++<200;)this.extendOneInterval();if(e>=n[0].pos.z){this.frameAt(0,t),t.pos.z=e;return}let i=0,a=n.length-1;for(;a-i>1;){let t=i+a>>1;n[t].pos.z>=e?i=t:a=t}let o=n[i],s=n[a],c=o.pos.z-s.pos.z,l=c>1e-6?R.clamp((o.pos.z-e)/c,0,1):0;t.pos.lerpVectors(o.pos,s.pos,l),t.tan.lerpVectors(o.tan,s.tan,l).normalize(),t.right.lerpVectors(o.right,s.right,l).normalize(),t.up.lerpVectors(o.up,s.up,l).normalize(),t.bank=o.bank+(s.bank-o.bank)*l,t.dist=o.dist+(s.dist-o.dist)*l}addControlPoint(){this.headingVel+=(this.rng()-.5)*P,this.headingVel*=.72,this.headingVel=R.clamp(this.headingVel,-.28,.28),this.heading+=this.headingVel,this.heading*=.94,this.heading=R.clamp(this.heading,-30/40,30/40),this.yVel+=(this.rng()-.5)*.5,this.yVel*=.7;let e=this.ctrl[this.ctrl.length-1],t=R.clamp(e.y+this.yVel,.8,6.8),n=new V(Math.sin(this.heading),0,-Math.cos(this.heading)),r=e.clone().addScaledVector(n,35);r.y=t,this.ctrl.push(r)}extendOneInterval(){for(;this.ctrl.length<this.builtIntervals+4;)this.addControlPoint();let e=this.builtIntervals+1,[t,n,r,i]=[this.ctrl[e-1],this.ctrl[e],this.ctrl[e+1],this.ctrl[e+2]],a=this.frames.length,o=n.distanceTo(r),s=Math.max(4,Math.ceil(o/2)),c=new V,l=a?this.frames[a-1].dist:0,u=a?this.rawEnd.clone():null,d=null;for(let e=a===0?0:1;e<=s;e++){let a=e/s,o=Ju(t,n,r,i,a,new V);Yu(t,n,r,i,a,c),c.lengthSq()<1e-9&&c.set(0,0,-1);let f=c.clone().normalize(),p=new V().crossVectors(f,new V(0,1,0)).normalize(),m=new V().crossVectors(p,f).normalize(),h=u?l+o.distanceTo(u):0,g=Math.atan2(f.x,-f.z),_=0;if(d!==null&&h>l){let e=g-d;e>Math.PI&&(e-=2*Math.PI),e<-Math.PI&&(e+=2*Math.PI);let t=e/(h-l);_=R.clamp(t*40*(Math.PI/180)*10,-R.degToRad(ue),R.degToRad(ue))}this.frames.push({pos:o.clone(),tan:f,right:p,up:m,bank:_,dist:h}),l=h,u=o,this.rawEnd.copy(o),d=g}for(let e=Math.max(1,a);e<this.frames.length-1;e++)this.frames[e].bank=(this.frames[e-1].bank+this.frames[e].bank+this.frames[e+1].bank)/3;if(this.straight)for(let e=a;e<this.frames.length;e++)this.align(this.frames[e]);this.pendingChunks.push([a===0?0:a-1,this.frames.length-1]),this.builtIntervals+=1}flushChunks(e){for(;this.pendingChunks.length&&this.frames[this.pendingChunks[0][0]].dist<=e;){let[e,t]=this.pendingChunks.shift();this.buildChunk(e,t)}}buildChunk(e,t){let n=this.frames.slice(e,t+1);if(n.length<2)return;let r=new q($u(n,Qu,0),zu());r.receiveShadow=!0;let i=new q(yu([$u(n,Zu,-j/2),$u(n,Zu,j/2)],!1),Vu());i.receiveShadow=!0;let a=n[0].dist,o=n[n.length-1].dist,s=Math.max(1,Math.floor((o-a)/M)),c=new Bs(Ku(),Uu(),s);c.receiveShadow=!0;let l=new H,u={pos:new V,tan:new V,right:new V,up:new V,bank:0,dist:0},d=new H,f=new H;for(let e=0;e<s;e++){let t=a+(e+.5)*M;this.frameAt(t,u),d.makeBasis(u.right,u.up,u.tan.clone().negate());let n=Math.sin(t*127.1)*43758.5453,r=n-Math.floor(n);l.copy(d).multiply(f.makeRotationY((r-.5)*.045)).setPosition(u.pos.x+u.up.x*Xu,u.pos.y+u.up.y*Xu,u.pos.z+u.up.z*Xu),c.setMatrixAt(e,l)}c.instanceMatrix.needsUpdate=!0,this.scene.add(r,i,c),this.chunks.push({startDist:a,endDist:o,ballast:r,ribbon:i,sleepers:c})}disposeChunk(e){this.scene.remove(e.ballast,e.ribbon,e.sleepers),e.ballast.geometry.dispose(),e.ribbon.geometry.dispose(),e.sleepers.dispose()}};function td(e,t,n,r,i,a=M){e.ensureReach(n+4);let o=[],s=[],c=Math.max(2,Math.ceil((n-t)/2.5));for(let i=0;i<=c;i++){let a=nd(),l=t+(n-t)*i/c;e.frameAt(l,a),o.push(a),s.push(r(l))}let l=e=>t=>s[t]+e,u=new q($u(o,Qu,l(0),i),zu()),d=new q(yu([$u(o,Zu,l(-j/2),i),$u(o,Zu,l(j/2),i)],!1),Vu());u.receiveShadow=d.receiveShadow=!0;let f=Math.floor((n-t)/a),p=new Bs(Ku(),Uu(),f);p.receiveShadow=!0;let m=nd(),h=new H;for(let n=0;n<f;n++){let o=t+(n+.5)*a;e.frameAt(o,m);let s=r(o);h.makeBasis(m.right,m.up,m.tan.clone().negate()).setPosition(m.pos.x+m.right.x*s,m.pos.y+m.right.y*s+Xu+i,m.pos.z+m.right.z*s),p.setMatrixAt(n,h)}return p.computeBoundingSphere(),{meshes:[u,d],sleepers:p}}function nd(){return{pos:new V,tan:new V(0,0,-1),right:new V(1,0,0),up:new V(0,1,0),bank:0,dist:0}}var rd=5,id=250,ad=class{track;root=new rr;swayObject=new rr;lookYawObject=new rr;pitchObject=new rr;distance=0;speed=0;lateralOffset=0;lateralSlope=0;cruiseSpeed=11;externalDrive=!1;rampElapsed=0;running=!1;elapsed=0;frame=nd();basis=new H;bankedUp=new V;bankedRight=new V;quat=new nn;dragging=!1;dragMoved=!1;dragStart={x:0,y:0,t:0};lastPointer={x:0,y:0};sinceDrag=999;neutralPitch=R.degToRad(-8);onTap=null;constructor(e,t,n){this.track=e,this.pitchObject.add(t),t.position.set(0,pe,N),this.lookYawObject.add(this.pitchObject),this.swayObject.add(this.lookYawObject),this.swayObject.position.y=fe,this.root.add(this.swayObject),n.addEventListener(`pointerdown`,e=>this.onPointerDown(e)),window.addEventListener(`pointermove`,e=>this.onPointerMove(e)),window.addEventListener(`pointerup`,e=>this.onPointerUp(e))}get cabAnchor(){return this.swayObject}startJourney(e){this.cruiseSpeed=e,this.distance=0,this.speed=0,this.lateralOffset=0,this.lateralSlope=0,this.externalDrive=!1,this.rampElapsed=0,this.elapsed=0,this.lookYawObject.rotation.y=0,this.pitchObject.rotation.x=this.neutralPitch,this.running=!0}setRunning(e){this.running=e}isRunning(){return this.running}setExternalDrive(e){this.externalDrive=e}update(e){if(this.running&&!this.externalDrive){this.elapsed+=e,this.rampElapsed+=e;let t=this.distance%140<40?A:1,n=this.cruiseSpeed*t;this.rampElapsed<3&&(n*=this.rampElapsed/3),this.speed+=(n-this.speed)*Math.min(1,he*e),this.distance+=this.speed*e}this.running&&this.track.ensureBuilt(this.distance),this.track.frameAt(this.distance,this.frame),this.root.position.copy(this.frame.pos).addScaledVector(this.frame.right,this.lateralOffset);let t=this.quat.setFromAxisAngle(this.frame.tan,-this.frame.bank);this.bankedRight.copy(this.frame.right).applyQuaternion(t),this.bankedUp.copy(this.frame.up).applyQuaternion(t),this.basis.makeBasis(this.bankedRight,this.bankedUp,this.frame.tan.clone().negate()),this.root.quaternion.setFromRotationMatrix(this.basis),this.lateralSlope&&this.root.rotateY(-Math.atan(this.lateralSlope));let n=Math.min(1,this.speed/25),r=R.degToRad(le)*(.35+.65*n);this.swayObject.rotation.z=Math.sin(this.elapsed*.9)*r+Math.sin(this.elapsed*1.7+1.3)*r*.5,this.swayObject.rotation.x=Math.sin(this.elapsed*1.3+.7)*r*.4;let i=(Math.sin(this.elapsed*37)+Math.sin(this.elapsed*53+2))*de*.5*n;if(this.swayObject.position.y=fe+i,!this.dragging){this.sinceDrag+=e;let t=Math.min(1,3/2*e);this.lookYawObject.rotation.y+=(0-this.lookYawObject.rotation.y)*t,this.pitchObject.rotation.x+=(this.neutralPitch-this.pitchObject.rotation.x)*t}}segmentPosition(){return{index:Math.floor(this.distance/140),along:this.distance%140}}onPointerDown(e){this.dragging=!0,this.dragMoved=!1,this.dragStart={x:e.clientX,y:e.clientY,t:performance.now()},this.lastPointer={x:e.clientX,y:e.clientY}}onPointerMove(e){if(!this.dragging)return;let t=e.clientX-this.lastPointer.x,n=e.clientY-this.lastPointer.y;if(this.lastPointer={x:e.clientX,y:e.clientY},(Math.abs(e.clientX-this.dragStart.x)>rd||Math.abs(e.clientY-this.dragStart.y)>rd)&&(this.dragMoved=!0),!this.dragMoved)return;let r=R.degToRad(100),i=R.degToRad(35);this.lookYawObject.rotation.y=R.clamp(this.lookYawObject.rotation.y-t*me,-r,r),this.pitchObject.rotation.x=R.clamp(this.pitchObject.rotation.x-n*me,this.neutralPitch-i,this.neutralPitch+i)}onPointerUp(e){if(!this.dragging)return;this.dragging=!1,this.sinceDrag=0;let t=performance.now()-this.dragStart.t;!this.dragMoved&&t<id&&this.onTap?.(e.clientX,e.clientY)}},od=new URL(`cabina-vapor-CNiE6eyS.json`,import.meta.url).href,sd=R.degToRad(225),cd=R.degToRad(270),ld=new ci({transparent:!0,depthWrite:!1,uniforms:{...Cu,uNoise:{value:Pu().noise},uRain:{value:0}},vertexShader:`varying vec3 vP; varying vec3 vRel; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`${Tu}
    uniform sampler2D uNoise; uniform float uRain; varying vec3 vP; varying vec3 vRel;
    vec2 drops(vec2 p, float cells, float speed) {
      p.y += uAtmoMisc.z * speed * (0.6 + 0.5 * fract(sin(floor(p.x * cells) * 91.7) * 437.5));
      vec2 c = floor(p * cells), f = fract(p * cells) - 0.5;
      float h = fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5);
      vec2 o = f - (vec2(h, fract(h * 17.3)) - 0.5) * 0.55;
      o.y *= 0.72;
      float r = 0.1 + 0.16 * fract(h * 7.7), d = length(o);
      float on = step(1.0 - uRain * 0.5 * smoothstep(0.25, 0.7, texture2D(uNoise, p * 0.4).r), fract(h * 31.1));
      return vec2(smoothstep(r, r * 0.5, d) * on, o.y / r);
    }
    void main() {
      vec2 e = abs(vP.xy - vec2(0.0, 0.41)) / vec2(abs(vP.x) > 1.4 ? 9.0 : 1.27, 0.81);
      float edge = smoothstep(0.72, 1.05, max(e.x, e.y));
      float grime = texture2D(uNoise, vP.xy * 0.33).r * 0.6 + texture2D(uNoise, vP.xy * 1.9).a * 0.4;
      float s = pow(max(dot(normalize(vRel), uAtmoSun), 0.0), 7.0);
      vec3 c = uAmbSky * 0.55 + uAtmoSunColor * s * 1.6;
      float a = (0.012 + edge * 0.13 + s * 0.1) * smoothstep(0.3, 0.8, grime);
      if (uRain > 0.01) {
        vec2 d1 = drops(vP.xy, 9.0, 0.16), d2 = drops(vP.xy + 3.7, 21.0, 0.03);
        float d = max(d1.x, d2.x * 0.8), y = d1.x > d2.x ? d1.y : d2.y;
        c = mix(c, uAtmoHorizon * (y < 0.0 ? 1.7 : 0.35), d); a = max(a, d * 0.38);
      }
      gl_FragColor = vec4(c, a);
    }`}),ud=new Ol({color:`#000000`,roughness:.04,metalness:0,transparent:!0,opacity:.16,depthWrite:!1,clearcoat:1,clearcoatRoughness:.03}),dd={value:new z(0,1)};function fd(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();return e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.uGlow=dd,n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec2 aGlow; varying vec2 vGlow;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vGlow = aGlow;`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec2 uGlow; varying vec2 vGlow;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        totalEmissiveRadiance += (diffuseColor.rgb + 0.012) * (vec3(1.0, 0.62, 0.3) * vGlow.x * uGlow.x + vec3(1.0, 0.3, 0.07) * vGlow.y * uGlow.y) * 2.55;`)},e.customProgramCacheKey=()=>`${n}-glow`,e}function pd(){let e=document.createElement(`canvas`);e.width=e.height=512;let t=e.getContext(`2d`),n=t.createRadialGradient(235.52,204.8,20,256,256,256);n.addColorStop(0,`#fbf4e2`),n.addColorStop(.72,`#efe3c6`),n.addColorStop(1,`#c9b388`),t.fillStyle=n,t.fillRect(0,0,512,512),t.strokeStyle=`#2a211a`,t.lineWidth=2,t.beginPath(),t.arc(256,256,236.544,0,7),t.stroke(),t.fillStyle=`#221a14`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=`600 46px Georgia, serif`;for(let e=0;e<=8;e++){let n=R.degToRad(225-270*e/8),r=137.216;t.fillStyle=e>=7?`#a32a20`:`#221a14`,t.fillText(String(e*10),256+Math.cos(n)*r,256-Math.sin(n)*r+2)}t.fillStyle=`#4a3a2b`,t.font=`italic 600 25px Georgia, serif`,t.fillText(`Storm Studios`,256,363.52),t.font=`17px Georgia, serif`,t.fillText(`EXPRESO TONAL`,256,391.68);let r=new ic(e);return r.colorSpace=Ke,r.anisotropy=8,r}var md=new X({color:`#3a1c12`,roughness:.4,metalness:.3}),hd={paint:`paint`,paintDark:`paint`,brass:`metal`,copper:`metal`,iron:`metal`,steel:`metal`,wood:`wood`,floor:`wood`,cream:`paint`,coal:`stone`,checker:`metal`,boiler:`metal`},gd=null;function _d(){return gd??=fetch(od).then(e=>{if(!e.ok)throw Error(`Cabina de vapor: HTTP ${e.status}`);return e.json()}).catch(e=>{throw gd=null,e})}function vd(e){let t=new K,n=e=>Uint8Array.from(atob(e),e=>e.charCodeAt(0)).buffer,r=new Int16Array(n(e.position)),i=new Float32Array(r.length);for(let e=0;e<r.length;e++)i[e]=r[e]*(8/32767);let a=new Uint8Array(n(e.color)),o=new Float32Array(a.length);for(let e=0;e<a.length;e++)o[e]=a[e]/200;return t.setAttribute(`position`,new W(i,3)),t.setAttribute(`normal`,new W(new Int8Array(n(e.normal)),3,!0)),t.setAttribute(`color`,new W(o,3)),t.setAttribute(`aGlow`,new W(e.glow?new Uint8Array(n(e.glow)):new Uint8Array(e.count*2),2,!0)),e.uv&&t.setAttribute(`uv`,new W(new Uint16Array(n(e.uv)),2,!0)),t.setIndex(new W(e.wide?new Uint32Array(n(e.index)):new Uint16Array(n(e.index)),1)),t.computeBoundingSphere(),t}function yd(){let e=new Rc;e.moveTo(-.045,-.2),e.lineTo(.045,-.2),e.lineTo(.012,.8),e.lineTo(-.012,.8),e.closePath();let t=new wl(e),n=new Pc(.08,12).translate(0,0,.001),r=new K,i=[...t.getAttribute(`position`).array,...n.getAttribute(`position`).array],a=t.getAttribute(`position`).count,o=[...t.getIndex()?.array??[],...Array.from(n.getIndex()?.array??[],e=>e+a)];return r.setAttribute(`position`,new G(i,3)),r.setIndex(o),r.computeVertexNormals(),t.dispose(),n.dispose(),r}var bd=class{group=new vs;ready;needles=null;needleBases=[];needleKinds=[];needleValues=[];whistlePivot=null;fire=null;fireBase=0;lamp=null;lampLevel=0;elapsed=0;tmpMatrix=new H;tmpRotation=new H;constructor(e){this.group.name=`Cabina de vapor · Blender 4.5`,e.add(this.group),this.ready=_d().then(e=>this.build(e))}build(e){let t=new Map;for(let n of e.materials){let e=new X({color:n.color,metalness:n.metalness,roughness:n.roughness,emissive:n.emissive,emissiveIntensity:n.emissiveIntensity,vertexColors:!0,envMapIntensity:n.metalness>.5?1:.8});e.name=n.key;let r=hd[n.key];n.key===`gauge`&&(e.map=pd(),e.color.set(`#ffffff`)),n.key===`lamp`&&(this.lamp=e),r&&Lu(e,r,{scale:r===`wood`?.8:1.4}),t.set(n.key,fd(e))}let n=e=>t.get(e)??t.get(`iron`);for(let t of e.static){let e=new q(vd(t),n(t.material));e.name=t.material,e.castShadow=e.receiveShadow=!0,this.group.add(e)}this.fire=t.get(`fire`)??null,this.fireBase=this.fire?.emissiveIntensity??0;for(let t of e.glass){let e=new q(vd(t),ld);e.renderOrder=1,this.group.add(e)}for(let t of e.lens){let e=new q(vd(t),ud);e.renderOrder=2,this.group.add(e)}let r=new rr;r.position.fromArray(e.whistle.pivot);for(let t of e.whistle.meshes)r.add(new q(vd(t),n(t.material)));this.group.add(r),this.whistlePivot=r;for(let t of e.gauges){let e=new H().fromArray(t.matrix);e.multiply(new H().makeScale(t.radius,t.radius,t.radius)),this.needleBases.push(e),this.needleKinds.push(t.kind),this.needleValues.push(0)}let i=new Bs(yd(),md,this.needleBases.length);i.frustumCulled=!1,this.group.add(i),this.needles=i,this.applyNeedles()}update(e,t){if(this.elapsed+=e,this.needles){for(let n=0;n<this.needleValues.length;n++){let r=this.needleKinds[n],i=r===`SPEED`?t.speed:r===`PRESSURE`?t.pressure:.45+Math.sin(this.elapsed*.7+n)*.06,a=Math.sin(this.elapsed*11+n*2.1)*.008*t.speed;this.needleValues[n]=R.lerp(this.needleValues[n],R.clamp(i+a,0,1),1-Math.exp(-4*e))}if(this.applyNeedles(),this.whistlePivot&&(this.whistlePivot.rotation.x=.62*R.clamp(t.whistlePull,0,1)),this.lampLevel+=(t.dusk-this.lampLevel)*(1-Math.exp(-1.6*e)),dd.value.x=this.lampLevel*(.97+.03*Math.sin(this.elapsed*9.1))*2.4,this.lamp&&(this.lamp.emissiveIntensity=.25+this.lampLevel*3.4),ld.uniforms.uRain.value=t.rain,this.fire){let e=Math.sin(this.elapsed*7.3)*.12+Math.sin(this.elapsed*12.9+1.7)*.08;this.fire.emissiveIntensity=this.fireBase*2.2*(.9+e),dd.value.y=(.35+.5*this.lampLevel)*(.95+e)}}}applyNeedles(){if(this.needles){for(let e=0;e<this.needleBases.length;e++){let t=sd-this.needleValues[e]*cd;this.tmpRotation.makeRotationZ(t-Math.PI/2),this.tmpMatrix.multiplyMatrices(this.needleBases[e],this.tmpRotation),this.needles.setMatrixAt(e,this.tmpMatrix)}this.needles.instanceMatrix.needsUpdate=!0}}},xd={AMANECER:{from:{elevation:9,zenith:[`#4a76b4`,.55],horizon:[`#f3c3a2`,.72],glow:[`#ff8a45`,.95],sun:[`#ffb277`,4.6],ambient:.95,exposure:1.12},to:{elevation:38,zenith:[`#3d7ec8`,.75],horizon:[`#dfe0d6`,.86],glow:[`#ffd9a0`,.5],sun:[`#ffe6c4`,5.8],ambient:1,exposure:1},look:{contrast:1.17,saturation:1.24,shadow:`rgb(94%,99%,108%)`,light:`rgb(104%,100%,95%)`,bloom:.62},disc:[.99955,34,0],stars:0,aurora:0,rays:.34},MEDIODIA:{from:{elevation:58,zenith:[`#1f63c0`,.72],horizon:[`#a9cbe4`,.8],glow:[`#fff0cf`,.32],sun:[`#fff1da`,6.4],ambient:1,exposure:.98},to:{elevation:38,zenith:[`#2668bc`,.7],horizon:[`#c2d3da`,.8],glow:[`#ffe6b4`,.45],sun:[`#ffecca`,6.2],ambient:1,exposure:.98},look:{contrast:1.2,saturation:1.22,shadow:`rgb(95%,99%,106%)`,light:`rgb(102%,100%,97%)`,bloom:.48},disc:[.9996,40,0],stars:0,aurora:0,rays:.16},ATARDECER:{from:{elevation:30,zenith:[`#2c66b4`,.6],horizon:[`#f2bd80`,.78],glow:[`#ffb35e`,.75],sun:[`#ffd096`,5.8],ambient:.95,exposure:1.02},to:{elevation:6.5,zenith:[`#34508c`,.46],horizon:[`#f09a68`,.66],glow:[`#ff6a2a`,1.25],sun:[`#ff9552`,4.6],ambient:.9,exposure:1.14},look:{contrast:1.2,saturation:1.2,shadow:`rgb(93%,97%,110%)`,light:`rgb(106%,100%,92%)`,bloom:.72},disc:[.9994,30,0],stars:0,aurora:0,rays:.42},NOCHE:{from:{elevation:20,zenith:[`#0a1636`,.34],horizon:[`#27406e`,.3],glow:[`#8fb0e8`,.13],sun:[`#a9c4ff`,1.25],ambient:.85,exposure:1.75},to:{elevation:30,zenith:[`#081230`,.32],horizon:[`#22386a`,.28],glow:[`#8fb0e8`,.13],sun:[`#b4ccff`,1.4],ambient:.85,exposure:1.75},look:{contrast:1.16,saturation:1.18,shadow:`rgb(90%,98%,116%)`,light:`rgb(100%,101%,102%)`,bloom:.75},disc:[.99972,9,1],stars:1,aurora:.5,rays:.12},CREPUSCULO:{from:{elevation:11,zenith:[`#2b3a80`,.4],horizon:[`#d98f9e`,.5],glow:[`#ff7a4e`,.9],sun:[`#ff9a6a`,3.4],ambient:.9,exposure:1.28},to:{elevation:2.6,zenith:[`#1a1f58`,.32],horizon:[`#a86090`,.42],glow:[`#ff5a3a`,1],sun:[`#ff7850`,2.3],ambient:.88,exposure:1.45},look:{contrast:1.17,saturation:1.26,shadow:`rgb(93%,95%,113%)`,light:`rgb(105%,99%,97%)`,bloom:.8},disc:[.9993,20,0],stars:.45,aurora:.22,rays:.4},AURORA:{from:{elevation:12,zenith:[`#06182e`,.34],horizon:[`#1f4a5c`,.3],glow:[`#7fd0c8`,.12],sun:[`#9fd0e8`,1],ambient:.95,exposure:1.8},to:{elevation:24,zenith:[`#07142c`,.32],horizon:[`#26486a`,.3],glow:[`#9fc0e8`,.13],sun:[`#b0ccf0`,1.2],ambient:.95,exposure:1.75},look:{contrast:1.16,saturation:1.25,shadow:`rgb(90%,102%,112%)`,light:`rgb(100%,102%,101%)`,bloom:.85},disc:[.99972,7,1],stars:.85,aurora:1.15,rays:.1}},Sd={VALLE:{fog:85e-5,falloff:.011,clouds:.5,cirrus:.6,tint:`#ffffff`,tintAmount:0,ground:`#6f7a3c`,shade:.42,ridge:[.15,.8,0]},SIERRA:{fog:.0021,falloff:.017,clouds:.56,cirrus:.5,tint:`#b9c8cc`,tintAmount:.3,ground:`#3f4d30`,shade:.4,ridge:[.34,1.5,.8]},DESIERTO:{fog:75e-5,falloff:.008,clouds:.3,cirrus:.9,tint:`#f2cda2`,tintAmount:.3,ground:`#b07a4a`,shade:.25,ridge:[.12,1.1,0]},COSTA:{fog:.0011,falloff:.014,clouds:.49,cirrus:.8,tint:`#d8f0f2`,tintAmount:.22,ground:`#8a9470`,shade:.36,ridge:[.07,1,0]},PARAMO:{fog:.0012,falloff:.013,clouds:.36,cirrus:.4,tint:`#a9b6e0`,tintAmount:.15,ground:`#aab8d0`,shade:.3,ridge:[.3,1.5,1]}},Cd=`
varying vec3 vDir;
void main() {
  vDir = (modelMatrix * vec4(position, 0.0)).xyz;
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * vDir, 1.0);
  gl_Position = p.xyww;
}`,wd=`
attribute float aSize; varying float vTw; varying vec3 vTint; uniform float uTime; uniform float uPx;
void main() {
  float h = fract(position.x * 12.9 + position.z * 7.7);
  vTw = 0.72 + 0.28 * sin(uTime * (1.2 + h * 2.6) + h * 40.0);
  vTint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.88, 0.7), fract(h * 9.0));
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
  gl_PointSize = aSize * uPx;
}`,Td=class{scene;sunDirection=new V(0,1,0);look={exposure:1,contrast:1.2,saturation:1.2,shadow:`rgb(100%,100%,100%)`,light:`rgb(100%,100%,100%)`,bloom:.5};rayStrength=0;dusk=0;sunLight=new Xl(`#fff3bd`,5);dome;skyUniforms;envScene=new Ds;pmrem;envTarget=null;envProgress=-1;route=null;stars=null;auroras=null;elapsed=0;grey=0;zenith=new U;horizon=new U;glow=new U;sunColor=new U;tmp=new U;tmp2=new U;storm=new U(`#4b535c`);center=new V;right=new V;up=new V;fog=new Es(`#ffffff`,.001);constructor(e,t){this.scene=e,this.skyUniforms={...Cu,uNoise:{value:Pu().noise},uSkyCloud:{value:new Zt(.45,.05,1,.5)},uSkyDisc:{value:new Zt(.9995,30,0,0)},uSkyRidge:{value:new Zt(.1,1,0,0)},uSkyGround:{value:new U},uDetail:{value:0}};let n=new ci({side:1,depthWrite:!1,fog:!1,uniforms:this.skyUniforms,vertexShader:Cd,fragmentShader:`${Tu}${Eu}
        varying vec3 vDir;
        void main() {
          vec3 dir = normalize(vDir);
          vec3 c = skyColor(dir, 0.0);
          if (uSkyDisc.w > 0.0 && dir.y > 0.0) {
            // Vía láctea: una banda inclinada con polvo oscuro.
            float band = dot(dir, normalize(vec3(0.55, 0.32, 0.42)));
            vec2 q = vec2(atan(dir.x, dir.z) * 0.6, band * 1.8);
            float dust = texture2D(uNoise, q * 0.7).r, fine = texture2D(uNoise, q * 2.6).g;
            float m = exp(-band * band * 16.0) * smoothstep(0.24, 0.8, dust * 0.7 + fine * 0.4);
            c += mix(vec3(0.11, 0.13, 0.24), vec3(0.3, 0.2, 0.24), dust) * m * uSkyDisc.w * smoothstep(0.02, 0.3, dir.y) * 0.62;
          }
          gl_FragColor = vec4(c, 1.0);
        }`});this.dome=new q(new El(10,48,32),n),this.dome.frustumCulled=!1,this.dome.renderOrder=.5,this.scene.add(this.dome,this.sunLight,this.sunLight.target),this.scene.fog=this.fog;let r=n.clone();r.uniforms={...this.skyUniforms,uSkyDisc:{value:new Zt(1,0,0,0)}},r.fragmentShader=`${Tu}${Eu}
      varying vec3 vDir;
      void main() { gl_FragColor = vec4(min(skyColor(normalize(vDir), 1.0), vec3(12.0)), 1.0); }`,this.envScene.add(new q(new El(10,32,24),r)),this.pmrem=new Ki(t)}configureShadows(e){let t=this.sunLight;t.castShadow=!0,t.shadow.mapSize.set(e.shadowSize,e.shadowSize),t.shadow.map?.dispose(),t.shadow.map=null;let n=t.shadow.camera;n.left=n.bottom=-58,n.right=n.top=58,n.near=1,n.far=420,n.updateProjectionMatrix(),t.shadow.bias=-4e-4,t.shadow.normalBias=.05}setRoute(e,t=1){this.route=e,this.elapsed=t%97*3,this.grey=0,this.envProgress=-1,this.clearSky();let n=xd[e.time],r=Sd[e.biome];Object.assign(this.look,n.look),this.skyUniforms.uSkyCloud.value.set(r.clouds,.05,1,r.cirrus),this.skyUniforms.uSkyRidge.value.set(r.ridge[0],r.ridge[1],r.ridge[2],0),this.skyUniforms.uSkyDisc.value.set(n.disc[0],n.disc[1],n.disc[2],n.stars),n.stars>0&&this.scene.add(this.stars=Ed(t,n.stars)),n.aurora>0&&this.scene.add(this.auroras=Dd(n.aurora)),this.apply(0,0)}setDetourGrey(e){this.grey=R.clamp(e,0,1)}mixKey(e,t,n,r){return e.set(t[0]).multiplyScalar(t[1]),this.tmp.set(n[0]).multiplyScalar(n[1]),e.lerp(this.tmp,r)}apply(e,t){let n=this.route,r=xd[n.time],i=Sd[n.biome],{from:a,to:o}=r,s=R.lerp,c=this.grey,l=R.degToRad(s(a.elevation,o.elevation,e)),u=s(-.62,.5,e);this.sunDirection.set(Math.sin(u)*Math.cos(l),Math.sin(l),-Math.cos(u)*Math.cos(l)),wu(Cu.uAtmoSun,this.sunDirection),this.mixKey(this.zenith,a.zenith,o.zenith,e),this.mixKey(this.horizon,a.horizon,o.horizon,e),this.mixKey(this.glow,a.glow,o.glow,e),this.mixKey(this.sunColor,a.sun,o.sun,e);let d=this.horizon.r*.3+this.horizon.g*.6+this.horizon.b*.1;this.horizon.lerp(this.tmp.set(i.tint).multiplyScalar(d),i.tintAmount*(n.time===`MEDIODIA`?1:.35));let f=d<.2;this.tmp.copy(this.storm).multiplyScalar(f?.35:1),this.horizon.lerp(this.tmp,c*.94),this.zenith.lerp(this.tmp.multiplyScalar(.42),c*.94),this.glow.multiplyScalar(1-c),wu(Cu.uAtmoZenith,this.zenith),wu(Cu.uAtmoHorizon,this.horizon),wu(Cu.uAtmoGlow,this.glow);let p=1-.93*c;wu(Cu.uAtmoSunColor,this.sunColor,p*.19),Cu.uAtmoFog.value.x=s(i.fog,i.fog*3.4,c)*s(1,1.3,t),Cu.uAtmoFog.value.y=i.falloff*(1-.6*c),Cu.uAtmoFog.value.w=1,Cu.uAtmoMisc.value.y=i.shade*(1-c),Cu.uAtmoMisc.value.w=1+c*2.2,this.skyUniforms.uSkyCloud.value.x=s(i.clouds,.86,c),this.skyUniforms.uSkyCloud.value.z=s(1,.55,c),this.sunLight.color.copy(this.sunColor).multiplyScalar(.2),this.sunLight.intensity=5*p*(1-.97*t);let m=s(a.ambient,o.ambient,e)*(1-.93*t)*(1-.12*c);ku.value.x=m,ku.value.y=m,this.tmp.copy(this.zenith).lerp(this.horizon,.5),wu(Cu.uAmbSky,this.tmp,1.05*m);let h=Math.max(.08,this.sunDirection.y);this.tmp2.set(i.ground);let g=this.tmp2.multiply(this.tmp.add(this.sunColor.clone().multiplyScalar(h*.24*p)));wu(Cu.uAmbGround,g,.8*m),this.skyUniforms.uSkyGround.value.copy(g);let _=1-R.smoothstep(this.sunDirection.y,.06,.32);this.dusk=Math.max(f?1:_*.75,c*.9,t),this.look.exposure=s(a.exposure,o.exposure,e)*s(1,1.5,t)*s(1,1.6,c),this.look.saturation=r.look.saturation*(1-.62*c),this.rayStrength=r.rays*(1-t)*(1-c),this.fog.color.copy(this.horizon)}bake(e){if(!this.route)return;let t=Math.round(e*8)+(this.grey>.5?100:0);if(t===this.envProgress)return;this.envProgress=t;let n=this.pmrem.fromScene(this.envScene,0,.1,100);this.scene.environment=n.texture,this.envTarget?.dispose(),this.envTarget=n}update(e,t,n,r=0){if(!this.route)return;if(this.elapsed+=r,Cu.uAtmoMisc.value.z=this.elapsed,this.apply(t,n),this.stars){let e=this.stars.material.uniforms;e.uTime.value=this.elapsed,e.uOpacity.value=xd[this.route.time].stars*(1-this.grey)}if(this.auroras){this.auroras.position.set(e.x,e.y+90,e.z);let t=this.auroras.material.uniforms;t.uTime.value=this.elapsed,t.uIntensity.value=xd[this.route.time].aurora*(1-this.grey)}let i=this.sunLight;this.center.set(e.x,e.y,e.z-34),this.right.crossVectors(rr.DEFAULT_UP,this.sunDirection).normalize(),this.up.crossVectors(this.sunDirection,this.right);let a=116/i.shadow.mapSize.x,o=this.center.dot(this.right),s=this.center.dot(this.up);this.center.addScaledVector(this.right,Math.round(o/a)*a-o).addScaledVector(this.up,Math.round(s/a)*a-s),i.target.position.copy(this.center),i.position.copy(this.center).addScaledVector(this.sunDirection,210),i.target.updateMatrixWorld()}clearSky(){for(let e of[this.stars,this.auroras])e&&(this.scene.remove(e),e.geometry.dispose(),e.material.dispose());this.stars=null,this.auroras=null}dispose(){this.clearSky()}};function Ed(e,t){let n=2600,r=new Float32Array(n*3),i=new Float32Array(n),a=e>>>0,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;for(let e=0;e<n;e++){let t=o()*Math.PI*2,n=o()*.97+.02,a=Math.sqrt(1-n*n);r.set([Math.cos(t)*a,n,Math.sin(t)*a],e*3);let s=o();i[e]=s<.02?5.2:s<.12?3.2:1.5+o()}let s=new K;s.setAttribute(`position`,new W(r,3)),s.setAttribute(`aSize`,new W(i,1));let c=new nc(s,new ci({transparent:!0,depthWrite:!1,fog:!1,blending:2,uniforms:{uOpacity:{value:t},uTime:{value:0},uPx:{value:1}},vertexShader:wd,fragmentShader:`
      uniform float uOpacity; varying float vTw; varying vec3 vTint;
      void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vTint * 1.5, smoothstep(0.5, 0.0, d) * uOpacity * vTw); }`}));return c.frustumCulled=!1,c.renderOrder=.6,c}function Dd(e){let t=new q(new Fc(1500,1500,1e3,128,1,!0),new ci({side:2,transparent:!0,depthWrite:!1,fog:!1,blending:2,uniforms:{uTime:{value:0},uIntensity:{value:e},uNoise:{value:Pu().noise}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; vec4 p = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, 420.0, 0.0), 1.0); gl_Position = vec4(p.xy, p.w * 0.99998, p.w); }`,fragmentShader:`
      uniform float uTime; uniform float uIntensity; uniform sampler2D uNoise; varying vec2 vUv;
      float curtain(vec2 uv, float k, float s) {
        float fold = texture2D(uNoise, vec2(uv.x * k + uTime * 0.0016 * s, 0.13 + uTime * 0.0011)).r;
        float base = 0.1 + 0.3 * fold;
        float ray = texture2D(uNoise, vec2(uv.x * k * 14.0 + fold * 0.1 - uTime * 0.004 * s, 0.6 + uTime * 0.002)).r;
        float mask = smoothstep(0.42, 0.72, texture2D(uNoise, vec2(uv.x * k * 1.6 - uTime * 0.001, 0.41)).r);
        float h = uv.y - base;
        return mask * smoothstep(0.0, 0.035, h) * exp(-max(h, 0.0) * (4.0 + 5.0 * (1.0 - ray))) * (0.35 + 1.1 * ray * ray);
      }
      void main() {
        float a = curtain(vUv, 2.0, 1.0), b = curtain(vUv + vec2(0.37, 0.09), 3.0, -1.4);
        vec3 c = a * mix(vec3(0.1, 1.0, 0.45), vec3(0.5, 0.2, 1.0), smoothstep(0.18, 0.62, vUv.y));
        c += b * mix(vec3(0.05, 0.75, 0.7), vec3(0.85, 0.2, 0.7), smoothstep(0.25, 0.7, vUv.y)) * 0.7;
        gl_FragColor = vec4(c * uIntensity * (1.0 - smoothstep(0.72, 1.0, vUv.y)) * 0.85, 1.0);
      }`}));return t.frustumCulled=!1,t.renderOrder=.7,t}var Z=(e=0,t=0,n=0)=>new V(e,t,n);function Od(e,t,n=e){let r=document.createElement(`canvas`);r.width=e,r.height=n;let i=r.getContext(`2d`,{willReadFrequently:!0});t(i,e);let a=i.getImageData(0,0,e,n).data,o=0,s=0,c=0,l=0;for(let e=0;e<a.length;e+=4)a[e+3]>200&&(o+=a[e],s+=a[e+1],c+=a[e+2],l++);l=Math.max(1,l);let u=new Uint8Array(a.length);for(let t=0;t<n;t++)for(let r=0;r<e;r++){let i=(t*e+r)*4,d=((n-1-t)*e+r)*4,f=a[i+3]>60;u[d]=f?a[i]:o/l,u[d+1]=f?a[i+1]:s/l,u[d+2]=f?a[i+2]:c/l,u[d+3]=a[i+3]}let d=new js(u,e,n,Ne);return d.colorSpace=Ke,d.minFilter=De,d.magFilter=Te,d.generateMipmaps=!0,d.anisotropy=4,d.needsUpdate=!0,d}function kd(e,t,n){return`hsl(${e},${t}%,${n}%)`}function Ad(e,t,n,r,i=1){let a=qu(e*131+7);return Od(512,(o,s)=>{o.lineCap=`round`;let c=(n,s,c,l)=>{let u=(15+a()*10)*i,d=u*(.42+a()*.18),f=e+(a()-.5)*r;o.save(),o.translate(n,s),o.rotate(c),o.scale(1,.55+a()*.45);let p=o.createLinearGradient(0,-d,0,d);p.addColorStop(0,kd(f+4,t,l*1.16)),p.addColorStop(.5,kd(f,t,l)),p.addColorStop(1,kd(f-4,t,l*.7)),o.fillStyle=p,o.beginPath(),o.moveTo(0,0),o.quadraticCurveTo(u*.7,-d*1.5,u*2,0),o.quadraticCurveTo(u*.7,d*1.5,0,0),o.fill(),o.restore()},l=[],u=(e,t,n,r,i)=>{let c=e,d=t,f=n;for(let e=1;e<=9;e++){f+=(a()-.5)*.34;let t=c+Math.cos(f)*r/9,n=d+Math.sin(f)*r/9;if(o.strokeStyle=kd(30,22,17),o.lineWidth=1.2+i*1.5,o.beginPath(),o.moveTo(c,d),o.lineTo(t,n),o.stroke(),c=t,d=n,Math.hypot(c-s/2,d-s/2)>s*.44)return;l.push({x:c,y:d,a:f,t:e/9}),i>0&&e%2==0&&u(c,d,f+(a()<.5?-1:1)*(.5+a()*.6),r*.55,i-1)}};for(let e=0;e<7;e++)u(s/2,s/2,e/7*6.283+a()*.6,s*(.34+a()*.14),2);for(let e=0;e<3;e++)for(let t of l){if(a()<.6)continue;let r=n-13+e*9+a()*12;c(t.x+(a()-.5)*12,t.y+(a()-.5)*12,t.a+(a()<.5?-1:1)*(.3+a()*1),r)}})}function jd(e,t,n){let r=qu(e*77+3);return Od(256,(i,a)=>{i.lineCap=`round`;let o=(a,o,s,c,l)=>{i.strokeStyle=kd(26,28,17),i.lineWidth=3,i.beginPath(),i.moveTo(a,o),i.lineTo(s,c),i.stroke();let u=s-a,d=c-o,f=Math.hypot(u,d),p=u/f,m=d/f;for(let s=0;s<90;s++)for(let c of[-1,1]){let f=s/90,h=l*(1-f*.6)*(.75+r()*.4),g=a+u*f,_=o+d*f,v=n>0&&r()<n;i.strokeStyle=v?kd(215,30,80+r()*14):kd(e+r()*14-7,30+r()*12,t-5+r()*12),i.lineWidth=v?3:1.7,i.beginPath(),i.moveTo(g,_),i.lineTo(g+(p*.75-m*c)*h,_+(m*.75+p*c)*h),i.stroke()}};for(let e=0;e<7;e++){let t=a*(.06+e*.12),n=a*.4*(1-e*.105);for(let e of[-1,1])o(t,a/2,t+n*.72,a/2+e*n,17)}o(4,a/2,a-6,a/2,20)})}function Md(){let e=qu(5);return Od(256,(t,n)=>{for(let r=0;r<44;r++)for(let i of[-1,1]){let a=r/44,o=6+a*(n-16),s=Math.sin(Math.min(1,a*1.25+.16)*Math.PI)*128*.5;t.strokeStyle=kd(84+e()*22+(a>.9?-25:0),38,22+e()*15),t.lineWidth=3.4,t.beginPath(),t.moveTo(o,64),t.quadraticCurveTo(o+14,64+i*s*.6,o+22+e()*6,64+i*s),t.stroke()}t.strokeStyle=kd(62,35,42),t.lineWidth=5,t.beginPath(),t.moveTo(0,64),t.lineTo(n-8,64),t.stroke()},128)}function Nd(e){let t=qu(e.length*991),n={meadow:[`#d8321e`,`#e2431f`,`#f3efe2`,`#f5c22b`,`#7a5fd0`],fern:[`#6f8d3a`],desert:[`#f2c230`,`#e88a2a`],dune:[`#d667a0`,`#f0e6ea`,`#efc93c`]};return Od(256,(r,i)=>{if(r.lineCap=`round`,e===`fern`)for(let e=0;e<9;e++){let n=-Math.PI/2+(e-4)*.27,a=i*(.62+t()*.25);for(let o=0;o<34;o++){let s=o/34,c=s*s*(e-4)*.11,l=i/2+Math.cos(n+c)*a*s,u=i-3+Math.sin(n+c)*a*s,d=21*Math.sin((s*.86+.14)*Math.PI);r.strokeStyle=kd(84+t()*16,30,12+t()*10),r.lineWidth=3,r.beginPath(),r.moveTo(l-Math.sin(n+c)*d,u+Math.cos(n+c)*d-d*.4),r.lineTo(l,u),r.lineTo(l+Math.sin(n+c)*d,u-Math.cos(n+c)*d-d*.4),r.stroke()}}else for(let a=0;a<30;a++){let a=i*(.25+t()*.5),o=a+(t()-.5)*i*.5,s=i*(.08+t()*.55);r.strokeStyle=kd(80+t()*20,38,24+t()*10),r.lineWidth=2.6,r.beginPath(),r.moveTo(a,i),r.quadraticCurveTo(a,(i+s)/2,o,s),r.stroke();let c=n[e][Math.floor(t()*n[e].length)],l=7+t()*6;r.fillStyle=c;for(let e=0;e<6;e++){let t=e/6*6.283;r.beginPath(),r.ellipse(o+Math.cos(t)*l*.62,s+Math.sin(t)*l*.45,l*.6,l*.46,t,0,7),r.fill()}r.fillStyle=c===`#f3efe2`||c===`#f0e6ea`?`#e8b52a`:`#33200f`,r.beginPath(),r.arc(o,s,l*.3,0,7),r.fill()}})}var Pd=class{p=[];n=[];c=[];u=[];i=[];vert(e,t,n,r,i){return this.p.push(e.x,e.y,e.z),this.n.push(t.x,t.y,t.z),typeof n==`number`?this.c.push(n,n,n):this.c.push(n.r,n.g,n.b),this.u.push(r,i),this.p.length/3-1}tube(e,t,n,r,i=0){let a=this.p.length/3,o=Z(),s=Z(),c=Z(),l=Z(),u=Z(1,0,.13).normalize();e.forEach((a,d)=>{o.copy(e[Math.min(e.length-1,d+1)]).sub(e[Math.max(0,d-1)]).normalize(),s.copy(u).addScaledVector(o,-u.dot(o)).normalize(),u=s.clone(),c.crossVectors(o,s);for(let e=0;e<=n;e++){let o=e/n*Math.PI*2,u=i?1+.13*Math.cos(o*i):1;l.copy(s).multiplyScalar(Math.cos(o)).addScaledVector(c,Math.sin(o));let f=i?.72+.32*(u-.87)/.26:1;this.vert(a.clone().addScaledVector(l,t[d]*u),l,r.clone().multiplyScalar(f),e/n*2,d*.5)}});let d=n+1;for(let t=0;t<e.length-1;t++)for(let e=0;e<n;e++){let n=a+t*d+e;this.i.push(n,n+1,n+d,n+1,n+d+1,n+d)}}card(e,t,n,r,i){let a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,o])=>this.vert(e.clone().addScaledVector(t,a).addScaledVector(n,o),r,i,(a+1)/2,(o+1)/2));this.i.push(a[0],a[1],a[2],a[0],a[2],a[3])}build(){let e=new K;return e.setAttribute(`position`,new G(this.p,3)),e.setAttribute(`normal`,new G(this.n,3)),e.setAttribute(`color`,new G(this.c,3)),e.setAttribute(`uv`,new G(this.u,2)),e.setIndex(this.i),e.computeBoundingSphere(),e}},Fd=e=>{let t=e()*2-1,n=e()*6.283,r=Math.sqrt(1-t*t);return Z(Math.cos(n)*r,t,Math.sin(n)*r)};function Id(e,t,n,r,i,a,o=260){let s=qu(e),c=new Pd,l=new Pd,u=new U(i),d=r>1.5,f=t*(d?.017:.027),p=Z((s()-.5)*.8,0,(s()-.5)*.8),m=t*(d?.9:.6),h=t=>Z(p.x*t*t+Math.sin(t*5+e)*.14,m*t,p.z*t*t+Math.cos(t*4+e)*.14-.14);c.tube([0,.04,.12,.3,.55,.8,1].map(e=>h(e).add(Z(0,e===0?-.3:0,0))),[1.9,1.3,1.05,.9,.68,.42,.16].map(e=>e*f),8,u);let g=[];if(d)for(let e=0;e<20;e++){let r=.16+e/20*.9,i=e*2.4,a=n*Math.sin(Math.min(1,r*.86+.12)*Math.PI)**.7*.62,o=h(Math.min(1,r)),l=o.clone().add(Z(Math.cos(i)*a,t*.07,Math.sin(i)*a));e%2&&c.tube([o,l],[f*.24,f*.06],3,u),g.push({c:l,r:n*(.3+s()*.16)+a*.15})}else{for(let e=0;e<7;e++){let r=.42+e/7*.58,i=e*2.4+s()*.8,a=h(r),o=n*(.92-e/7*.5)*(.72+s()*.42),l=t*(.08+e/7*.24)*(.7+s()*.6),d=a.clone().add(Z(Math.cos(i)*o,l,Math.sin(i)*o)),p=a.clone().lerp(d,.5).add(Z((s()-.5)*.4,l*.12,(s()-.5)*.4));c.tube([a,p,d],[f*.5,f*.32,f*.09],5,u);for(let e=0;e<4;e++){let t=i+(s()-.5)*2.2,r=p.clone().lerp(d,e/4),a=r.clone().add(Z(Math.cos(t)*n*.34,n*(.02+s()*.3),Math.sin(t)*n*.34));c.tube([r,a],[f*.2,f*.05],3,u),g.push({c:a,r:n*(.2+s()*.15)})}g.push({c:d,r:n*(.24+s()*.12)})}for(let e=0;e<5;e++)g.push({c:h(1).add(Z((s()-.5)*n*.7,t*(.08+s()*.2),(s()-.5)*n*.7)),r:n*(.24+s()*.1)})}let _=Z(p.x*.5,t*(d?.55:.6),p.z*.5),v=t;for(let e=0;e<o;e++){let r=g[e%g.length],i=Fd(s),a=r.c.clone().addScaledVector(i,r.r*Math.cbrt(s())*1.05),o=n*(d?.42:.235)*(.75+s()*.5),c=Fd(s),u=Z().crossVectors(c,Fd(s)).normalize(),f=a.clone().sub(_),p=R.clamp(Math.hypot(f.x/n,f.y/(t*.46),f.z/n),0,1);d&&(f.y*=.3);let m=f.normalize().multiplyScalar(.7).addScaledVector(a.clone().sub(r.c).normalize(),.6).add(Z(0,.28,0)).normalize(),h=R.clamp((a.y-r.c.y)/r.r*.5+.5,0,1);l.card(a,c.multiplyScalar(o),u.multiplyScalar(o),m,(.34+.66*p*p)*(.62+.5*h)),v=Math.max(v,a.y+o*1.1)}return{wood:c.build(),leaf:l.build(),height:v,width:n*2.75,leafKey:a}}function Ld(e,t,n,r){let i=qu(e),a=new Pd,o=new Pd,s=new U(`#4c3a2c`),c=t*.021;a.tube([Z(0,-.3),Z(0,t*.3),Z(0,t*.7),Z(0,t*.99)],[c*1.5,c,c*.55,.02],6,s);let l=Math.round(t*1.35);for(let e=0;e<l;e++){let r=e/(l-1),a=t*(.13+.84*r),s=n*.5*(1-r)**.82*(.84+i()*.32)+.16,c=r>.85?4:6;for(let t=0;t<c;t++){let n=t/c*6.283+e*1.1+i()*.4,l=-.16-.26*(1-r)+i()*.12,u=Z(Math.cos(n),l,Math.sin(n)).normalize(),d=Z(-Math.sin(n),(i()-.5)*.35,Math.cos(n)).normalize(),f=s*(.86+i()*.28),p=Z(0,a,0).addScaledVector(u,f*.5),m=Z(Math.cos(n)*.75,.62,Math.sin(n)*.75).normalize();o.card(p,u.clone().multiplyScalar(f*.54),d.clone().multiplyScalar(f*.44),m,.58+.42*r+(i()-.5)*.14)}}return o.card(Z(0,t*.97,0),Z(0,t*.05,0),Z(.2,0,0),Z(0,1,0),1),{wood:a.build(),leaf:o.build(),height:t*1.03,width:n*1.12,leafKey:r}}function Rd(e,t){let n=qu(e),r=new Pd,i=new Pd,a=new U(`#8a7355`),o=.9+n()*1.5,s=[],c=[];for(let e=0;e<=12;e++){let n=e/12;s.push(Z(n**1.7*o,t*n-(e?0:.3),Math.sin(n*2)*.15)),c.push((e===0?.34:.21-.07*n)*(e%2?1.08:.95))}r.tube(s,c,7,a);let l=s[12];for(let e=0;e<3;e++)r.tube([l.clone().add(Z(Math.cos(e*2)*.2,-.34,Math.sin(e*2)*.2)),l.clone().add(Z(Math.cos(e*2)*.2,-.02,Math.sin(e*2)*.2))],[.15,.12],5,new U(`#5a3d22`));for(let e=0;e<26;e++){let t=e*2.399,r=1.05-e/26*1.6,a=3.1+n()*.8,o=Z(Math.cos(t),0,Math.sin(t)),s=Z(-Math.sin(t),0,Math.cos(t)),c=[];for(let e=0;e<=6;e++){let t=e/6;c.push(l.clone().addScaledVector(o,a*t*(.95-.16*t)).add(Z(0,a*(r*t-.78*t*t),0)))}for(let t of[-1,1])for(let n=0;n<6;n++){let r=Z(o.x*.3+s.x*t*.3,.9,o.z*.3+s.z*t*.3).normalize(),a=.62+.38*(1-e/26)+n/6*.08,l=e=>c[e].clone().addScaledVector(s,t*.5).add(Z(0,-.3,0)),u=[i.vert(c[n],r,a,n/6,.5),i.vert(c[n+1],r,a,(n+1)/6,.5),i.vert(l(n+1),r,a*.9,(n+1)/6,.5+t*.5),i.vert(l(n),r,a*.9,n/6,.5+t*.5)];i.i.push(u[0],u[1],u[2],u[0],u[2],u[3])}}return{wood:r.build(),leaf:i.build(),height:t+2.3,width:8.2,leafKey:`frond`}}function zd(e,t){let n=qu(e),r=new Pd,i=new U(`#5f7d45`),a=(e,t)=>{let n=e[e.length-1],a=e[e.length-2],o=n.clone().sub(a).normalize(),s=[...e,n.clone().addScaledVector(o,t*.55),n.clone().addScaledVector(o,t*.86),n.clone().addScaledVector(o,t)];r.tube(s,[...e.map((e,n)=>t*(n===0?.86:1)),t*.84,t*.5,.01],22,i,11)};a([Z(0,-.2),Z(0,t*.35),Z(.04,t*.7),Z(0,t)],t*.062);let o=1+Math.floor(n()*3);for(let e=0;e<o;e++){let r=e*2.5+n()*1.2,i=t*(.34+n()*.2),o=t*.15,s=t*(.24+n()*.16),c=Z(Math.cos(r),0,Math.sin(r)),l=(e,t)=>c.clone().multiplyScalar(e).add(Z(0,i+t,0));a([l(.1,0),l(o*.72,.03),l(o,o*.36),l(o*1.04,s*.6),l(o*1.02,s)],t*.042)}return{wood:r.build(),leaf:null,height:t*1.08,width:t*.55,leafKey:``}}function Bd(e){let t=qu(e),n=new Pd;for(let e=0;e<26;e++){let r=e*2.399,i=.18+e/26*1.12,a=1.25-(e<6?.3:0)+t()*.2,o=Z(Math.cos(r)*Math.sin(i),Math.cos(i),Math.sin(r)*Math.sin(i)),s=Z(-Math.sin(r),0,Math.cos(r)),c=Z().crossVectors(s,o);c.y<0&&c.negate();let l=[];for(let e=0;e<=4;e++){let t=e/4,r=.13*Math.sin((.24+t*.76)*Math.PI)+(e===4?0:.012),u=o.clone().multiplyScalar(a*t).add(Z(0,.03+.18*t*t*(1-i*.5),0)),d=n=>new U(`#7f9c8a`).multiplyScalar((.5+.55*t)*n).lerp(new U(`#4a2a1c`),e===4?.8:0);l.push([n.vert(u.clone().addScaledVector(s,-r).addScaledVector(c,r*.5),c.clone().addScaledVector(s,.5).normalize(),d(1.12),0,t),n.vert(u,c,d(.82),.5,t),n.vert(u.clone().addScaledVector(s,r).addScaledVector(c,r*.5),c.clone().addScaledVector(s,-.5).normalize(),d(1.12),1,t)])}for(let e=0;e<4;e++)for(let t=0;t<2;t++)n.i.push(l[e][t],l[e][t+1],l[e+1][t],l[e][t+1],l[e+1][t+1],l[e+1][t])}return n.build()}function Vd(e){let t=qu(e),n=new Pd;for(let e=0;e<46;e++){let r=Fd(t);r.y=Math.abs(r.y);let i=Z(Math.cos(e%5*1.257)*.42,e%3*.12,Math.sin(e%5*1.257)*.42).addScaledVector(r,.45*Math.cbrt(t())).add(Z(0,.12,0)),a=Fd(t),o=Z().crossVectors(a,Fd(t)).normalize(),s=.3+t()*.16;n.card(i,a.multiplyScalar(s),o.multiplyScalar(s),r.clone().add(Z(0,.5,0)).normalize(),.36+.64*Math.min(1,i.y*1.3))}return n.build()}function Hd(e){let t=qu(e),n=new Cl(1,4);n.deleteAttribute(`uv`);let r=n.getAttribute(`position`),i=Z(),a=Array.from({length:13},()=>({n:Fd(t),d:.58+t()*.3})),o=Z(1+t()*.5,.68+t()*.3,.8+t()*.4);for(let t=0;t<r.count;t++){i.fromBufferAttribute(r,t);for(let e of a){let t=i.dot(e.n)-e.d;t>0&&i.addScaledVector(e.n,-t*.94)}i.multiplyScalar(1+.025*Math.sin(i.x*19+e)*Math.sin(i.y*23)*Math.sin(i.z*17)),r.setXYZ(t,i.x*o.x,i.y*o.y,i.z*o.z)}return n.computeVertexNormals(),n=n.index?n.toNonIndexed():n,n.computeVertexNormals(),n}function Ud(e){let t=new kl({map:e.map??null,vertexColors:!e.impostor,color:e.tint??`#ffffff`,alphaTest:e.map?.5:0,side:e.doubleSide===!1?0:2});return t.onBeforeCompile=t=>{Object.assign(t.uniforms,{uWind:{value:e.wind},uTrans:{value:e.translucency},uAmbSkyP:Cu.uAmbSky,uAmbGroundP:Cu.uAmbGround}),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
        uniform float uWind; uniform vec4 uAtmoMisc; varying vec3 vTintP; varying vec3 vPlantN;`).replace(`#include <beginnormal_vertex>`,e.impostor?`
        vec3 iC = instanceMatrix[3].xyz; vec2 iD = normalize(cameraPosition.xz - iC.xz + 1e-3);
        vec2 iU = uv * 2.0 - 1.0; iU.y = uv.y * 1.5 - 0.35;
        vec3 objectNormal = normalize(vec3(iD.x, 0.0, iD.y) * 0.55 + vec3(iD.y, 0.0, -iD.x) * iU.x * 0.8 + vec3(0.0, iU.y * 0.75, 0.0));`:`#include <beginnormal_vertex>`).replace(`#include <begin_vertex>`,e.impostor?`
        vec3 transformed = vec3(position.x * iD.y, position.y, -position.x * iD.x);`:`#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 wC = instanceMatrix[3].xyz;
          float gust = sin(uAtmoMisc.z * 1.1 + wC.x * 0.05 + wC.z * 0.07) * 0.6 + 0.6;
          float sway = uWind * uAtmoMisc.w * position.y * position.y * 0.004;
          transformed.x += sway * (gust + 0.35 * sin(uAtmoMisc.z * 2.3 + wC.z));
          transformed += uWind * uAtmoMisc.w * 0.045 * gust * sin(uAtmoMisc.z * 4.7 + position.yzx * 3.1 + wC.x) * length(position.xz);
        #endif`).replace(`#include <color_vertex>`,`#include <color_vertex>
        vTintP = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
          ${e.impostor?`vTintP = vec3(instanceColor.g); vColor = vec3(1.0);`:`vColor.xyz = color.xyz * instanceColor.g;`}
        #endif`).replace(`#include <uv_vertex>`,e.impostor?`#include <uv_vertex>
        vMapUv = vec2((uv.x + floor(instanceColor.r * 8.0 + 0.5)) / ${Wd}.0, uv.y);`:`#include <uv_vertex>`).replace(`#include <fog_vertex>`,`#include <fog_vertex>
vPlantN = inverseTransformDirection(transformedNormal, viewMatrix);`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uTrans; uniform vec3 uAmbSkyP; uniform vec3 uAmbGroundP; varying vec3 vTintP; varying vec3 vPlantN;`).replace(`#include <normal_fragment_begin>`,`float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
        diffuseColor.rgb *= vTintP;
        vec3 pN = normalize(vPlantN); vec3 pV = normalize(vFogRel);
        reflectedLight.directDiffuse *= vTintP;
        reflectedLight.indirectDiffuse += diffuseColor.rgb * mix(uAmbGroundP, uAmbSkyP, pN.y * 0.5 + 0.5);
        float back = pow(max(dot(pV, uAtmoSun), 0.0), 4.0) * 0.9 + 0.3 * max(dot(-pN, uAtmoSun), 0.0);
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.15, 1.1, 0.55) * uAtmoSunColor * back * uTrans * 2.4 * atmoCloudShade(vFogRel.xz + cameraPosition.xz);`)},t.customProgramCacheKey=()=>`planta-${+!!e.impostor}`,t}var Wd=4,Gd=256,Kd=384;function qd(e,t){let n=yu([0,Math.PI/3,-Math.PI/3].map(n=>new Ti(e,t).translate(0,t/2-.04,0).rotateY(n)),!1),r=n.getAttribute(`normal`),i=r.count;for(let e=0;e<i;e++)r.setXYZ(e,0,1,0);return n.setAttribute(`color`,new W(new Float32Array(i*3).fill(1),3)),n}function Jd(e,t){let n={},r=e=>n[e]??=e===`oak`?Ad(82,33,25,24):e===`poplar`?Ad(70,36,30,22,.9):e===`pine`?jd(116,21,0):e===`snowpine`?jd(150,21,.4):e===`frond`?Md():e===`larch`?jd(58,34,0):e===`dune`?Ad(78,26,36,18,.8):e===`scrub`?Ad(62,26,36,20,.6):Ad(104,30,22,18),i=e===`VALLE`?[Id(3,11.5,5,1,`#54473a`,`oak`,340),Id(8,8.6,4,1,`#5a4a3c`,`oak`,280),Id(21,16.5,1.7,2,`#7b705e`,`poplar`,300)]:e===`SIERRA`?[Ld(4,13.5,5.2,`pine`),Ld(9,9.5,4.3,`pine`),Ld(14,11.5,4.4,`larch`)]:e===`DESIERTO`?[zd(2,5.6),zd(7,4.2),Id(31,4.2,2.7,1,`#5a4433`,`scrub`,170)]:e===`COSTA`?[Rd(2,7.2),Rd(6,9),Id(12,6,3,1,`#5f5140`,`dune`,200)]:[Ld(5,11.5,4.4,`snowpine`),Ld(11,7.5,3.6,`snowpine`)],a=Lu(new X({vertexColors:!0,roughness:1}),`wood`,{scale:.6}),o=new X({vertexColors:!0,roughness:.78}),s=new Map,c=i.map((e,t)=>(e.leafKey&&!s.has(e.leafKey)&&s.set(e.leafKey,Ud({map:r(e.leafKey),wind:1,translucency:/pine/.test(e.leafKey)?.3:.75})),{model:e,cell:t,wood:e.leaf?a:o,leaf:e.leafKey?s.get(e.leafKey):null})),l=new $t(Gd*Wd,Kd,{generateMipmaps:!0,minFilter:De,colorSpace:Ke}),u=new Ds,d=new Pi(-1,1,1,0,-50,50),f=t.getRenderTarget(),p=t.getClearColor(new U),m=t.getClearAlpha(),h=t.autoClear,g=e===`DESIERTO`?`#4c5a34`:e===`PARAMO`?`#5a6a70`:`#34461e`;t.setRenderTarget(l),t.setClearColor(g,0),t.clear(),t.autoClear=!1;for(let e of c){let n=e.model.width/2;d.left=-n,d.right=n,d.top=e.model.height,d.bottom=0,d.updateProjectionMatrix();let i=new vs;e.model.wood&&i.add(new q(e.model.wood,new Cr({vertexColors:!0,fog:!1}))),e.model.leaf&&i.add(new q(e.model.leaf,new Cr({vertexColors:!0,fog:!1,map:r(e.model.leafKey),alphaTest:.4,side:2}))),u.add(i),l.viewport.set(Gd*e.cell,0,Gd,Kd),l.scissor.set(Gd*e.cell,0,Gd,Kd),l.scissorTest=!0,t.setRenderTarget(l),t.render(u,d),u.remove(i),i.traverse(e=>{e instanceof q&&e.material.dispose()})}t.autoClear=h,t.setClearColor(p,m),t.setRenderTarget(f);let _=Ud({map:l.texture,wind:0,translucency:.3,impostor:!0});_.alphaTest=.3;let v=c.map(e=>new Ti(e.model.width,e.model.height).translate(0,e.model.height/2-.15,0)),y=e===`DESIERTO`?`scrub`:e===`COSTA`?`dune`:e===`SIERRA`||e===`PARAMO`?`heath`:`oak`,b={geometry:Vd(3),material:Ud({map:r(y),wind:.8,translucency:.6,tint:e===`PARAMO`?`#c8d4e6`:`#ffffff`})},x={VALLE:`meadow`,SIERRA:`fern`,DESIERTO:`desert`,COSTA:`dune`}[e];x&&(n.bloom=Nd(x));let S=x?{geometry:qd(x===`fern`?1.3:.95,x===`fern`?.85:.72),material:Ud({map:n.bloom,wind:3,translucency:.8})}:null,[C,w,T]={VALLE:[`#8f8874`,`#5f6f34`,.65],SIERRA:[`#7f8385`,`#4a5c2e`,.75],DESIERTO:[`#b26a42`,`#d6a870`,.4],COSTA:[`#a2967e`,`#e0cfa2`,.4],PARAMO:[`#626977`,`#e4ebf6`,1]}[e],E=Lu(new X({color:C,roughness:.94}),`rock`,{scale:.42,world:!0,top:w,topAmount:T}),D=e===`DESIERTO`?{geometry:Bd(4),material:new X({vertexColors:!0,roughness:.62,side:2})}:null,O=[Hd(3),Hd(17),Hd(41)];return{trees:c,impostor:_,impostorGeometry:v,bush:b,bloom:S,rocks:O,rockMaterial:E,agave:D,dispose(){for(let e of c)e.model.wood?.dispose(),e.model.leaf?.dispose();for(let e of[...v,...O,b.geometry,S?.geometry,D?.geometry])e?.dispose();for(let e of[a,o,_,b.material,S?.material,E,D?.material,...s.values()])e?.dispose();for(let e of Object.values(n))e.dispose();l.dispose()}}}function Yd(){let e=[],t=[],n=[];for(let r=0;r<3;r++){let i=r*1.05+.2,a=Math.cos(i)*.95,o=Math.sin(i)*.95,s=-Math.sin(i)*(r-1)*.28,c=Math.cos(i)*(r-1)*.28,l=e.length/3;e.push(s-a,0,c-o,s+a,0,c+o,s+a,1,c+o,s-a,1,c-o),t.push(0,0,1,0,1,1,0,1),n.push(l,l+1,l+2,l,l+2,l+3)}let r=new K;return r.setAttribute(`position`,new G(e,3)),r.setAttribute(`uv`,new G(t,2)),r.setIndex(n),r}var Xd=null;function Zd(){if(Xd)return Xd;let e=qu(404),t=Od(512,(t,n)=>{for(let r=0;r<74;r++){let i=r<40,a=n*(.05+.9*e()),o=n*.5*(i?.62+e()*.36:.3+e()*.5),s=(e()-.5)*90,c=3.4+e()*2.6,l=Math.round(70+e()*185),u=n/2;for(let e=0;e<14;e++){let n=e/14,r=(e+1.15)/14,i=e=>[a+s*e*e,u-o*e*(1-.1*e)],[d,f]=i(n),[p,m]=i(r),h=c*(1-n*.86),g=c*(1-Math.min(1,r)*.86);t.fillStyle=`rgb(${l},${Math.round(255*n)},0)`,t.beginPath(),t.moveTo(d-h,f),t.lineTo(d+h,f),t.lineTo(p+g,m),t.lineTo(p-g,m),t.fill()}}},256);return t.colorSpace=``,Xd=t}var Qd={VALLE:{root:`#3a4a1e`,tip:`#76863a`,dry:`#b0934c`,height:.62,density:1.3,tall:1},SIERRA:{root:`#293a1b`,tip:`#5a6e34`,dry:`#7d7342`,height:.5,density:1.25,tall:0},DESIERTO:{root:`#6a5232`,tip:`#a88a54`,dry:`#c0a672`,height:.48,density:.2,tall:0},COSTA:{root:`#475228`,tip:`#858c4a`,dry:`#bfa968`,height:.68,density:1,tall:0},PARAMO:{root:`#5f6455`,tip:`#cdd6de`,dry:`#a59a78`,height:.4,density:.3,tall:0}},$d=20,ef=class{scene;base=Yd();strips=[];material=null;perStrip=0;count=0;constructor(e){this.scene=e}reset(e,t){this.clear();let n=Qd[e];this.perStrip=Math.round(4600*n.density*t),this.count=8;let r=e=>({value:new U(e)});this.material=new ci({side:2,lights:!0,uniforms:{...ai.clone(Y.lights),...Cu,uNoise:{value:Pu().noise},uBlades:{value:Zd()},uRoot:r(n.root),uTip:r(n.tip),uDry:r(n.dry)},vertexShader:`
        #include <common>
        #include <shadowmap_pars_vertex>
        attribute vec4 aPos; attribute vec2 aVar;
        uniform vec4 uAtmoMisc; uniform sampler2D uNoise;
        varying vec2 vBl; varying float vThin; varying vec3 vRel; varying vec2 vVar; varying float vMac;
        void main() {
          float aT = position.y; float s = aPos.w, a = aVar.x * 6.283; vec3 p = position; p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
          float d = distance(cameraPosition.xz, aPos.xz);
          float fade = 1.0 - smoothstep(78.0, 122.0, d + aVar.x * 22.0);
          p.y *= s * fade; p.xz *= 0.16 + 0.95 * s;
          vThin = smoothstep(14.0, 70.0, d);
          float t = uAtmoMisc.z;
          float wave = texture2D(uNoise, aPos.xz * 0.012 - vec2(t * 0.045, t * 0.02)).r;
          float bend = (wave - 0.28) * 1.15 * uAtmoMisc.w * aT * aT * s;
          p.x += bend * 0.62; p.z += bend * 0.28; p.y -= bend * bend * 0.35;
          vec4 worldPosition = vec4(aPos.xyz + p, 1.0);
          vBl = uv; vVar = aVar; vRel = worldPosition.xyz - cameraPosition;
          vMac = texture2D(uNoise, aPos.xz * 0.019 + 0.3).r + wave * 0.35;
          vec3 transformedNormal = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
          #include <shadowmap_vertex>
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }`,fragmentShader:`
        #include <common>
        #include <packing>
        #include <lights_pars_begin>
        #include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>
        ATMO_HERE
        uniform vec3 uRoot; uniform vec3 uTip; uniform vec3 uDry;
        uniform sampler2D uBlades; varying vec2 vBl; varying float vThin; varying vec3 vRel; varying vec2 vVar; varying float vMac;
        void main() {
          vec4 bl = texture2D(uBlades, vBl);
          // De lejos el mipmap adelgaza las briznas: se afloja el recorte para conservar el manto.
          if (bl.a < mix(0.45, 0.2, vThin)) discard;
          float vT = vBl.y;
          vec3 tip = mix(uTip, uDry, clamp(vVar.y + (vMac - 0.62) * 0.9, 0.0, 1.0));
          vec3 col = mix(uRoot, tip, smoothstep(0.0, 0.85, vT)) * (0.8 + 0.3 * vVar.x) * (0.62 + 0.6 * bl.r);
          float ao = 0.5 + 0.5 * smoothstep(0.0, 0.6, vT);
          float shade = getShadowMask() * atmoCloudShade(vRel.xz + cameraPosition.xz);
          vec3 V = normalize(vRel);
          float back = pow(max(dot(V, uAtmoSun), 0.0), 5.0) * vT * vT;
          vec3 light = uAmbSky * ao + uAtmoSunColor * shade * ao * (1.15 * max(uAtmoSun.y, 0.16) + 0.22 + back * 2.6);
          gl_FragColor = vec4(atmoApply(col * light, vRel), 1.0);
        }`.replace(`ATMO_HERE`,Tu)})}update(e,t){if(!this.material||!this.perStrip)return;let n=Math.floor((e-8)/$d),r=new Set(this.strips.map(e=>e.key));for(let i=n;i<n+this.count;i++){if(r.has(i))continue;let a=this.strips.find(e=>e.key<n||e.key>=n+this.count);if(!a){if(this.strips.length>=this.count)break;a=this.make()}if(this.sow(a,i,t),e>1)break}for(let t of this.strips){let n=Math.max(0,t.key*$d-e);t.geometry.instanceCount=Math.floor(t.total*(1-.6*R.smoothstep(n,30,120)))}}make(){let e=new Ql;e.index=this.base.index,e.setAttribute(`position`,this.base.getAttribute(`position`)),e.setAttribute(`uv`,this.base.getAttribute(`uv`));let t=new Float32Array(this.perStrip*6),n=new du(t,6);n.setUsage(tt),e.setAttribute(`aPos`,new As(n,4,0)),e.setAttribute(`aVar`,new As(n,2,4));let r=new q(e,this.material);r.frustumCulled=!0,r.receiveShadow=!0,this.scene.add(r);let i={key:-9999,mesh:r,geometry:e,data:t,total:0};return this.strips.push(i),i}sow(e,t,n){let r=0,i=Z(1e9,1e9,1e9),a=Z(-1e9,-1e9,-1e9),o=Z();for(let s=0;s<this.perStrip;s++)n(t,t*$d,$d,s,e.data,r*6)&&(o.fromArray(e.data,r*6),i.min(o),a.max(o),r++);e.key=t,e.total=r,e.geometry.getAttribute(`aPos`).data.needsUpdate=!0,e.geometry.boundingSphere=new wn(i.clone().add(a).multiplyScalar(.5),i.distanceTo(a)/2+2)}invalidate(){for(let e of this.strips)e.key=-9999}clear(){for(let e of this.strips)this.scene.remove(e.mesh),e.geometry.dispose();this.strips=[],this.material?.dispose(),this.material=null}},tf=new URL(`landmarks-DiGB4cde.json`,import.meta.url).href,nf=new URL(`utileria-T9fbdAYZ.json`,import.meta.url).href,rf={paint:Lu(new X({vertexColors:!0,roughness:.84,metalness:0}),`paint`,{scale:.32}),metal:Lu(new X({vertexColors:!0,roughness:.42,metalness:.7}),`metal`,{scale:.5}),lamp:new Cr({vertexColors:!0,color:new U(3.2,2.7,2)}),water:new X({vertexColors:!0,color:`#4f6f70`,roughness:.12,metalness:.1,transparent:!0,opacity:.82,side:2,depthWrite:!1}),beam:new Cr({color:`#fff1c4`,transparent:!0,opacity:.14,blending:2,side:2,depthWrite:!1})},af=null,of={},sf=null;function cf(){let e=async e=>{let t=await fetch(e);if(!t.ok)throw Error(`Modelos: HTTP ${t.status}`);return t.json()};return sf??=Promise.all([e(tf),e(nf)]).then(([e,t])=>{let n={pieces:{...e.pieces,...t.pieces},pivots:{...e.pivots,...t.pivots}},r=new Map;for(let[e,t]of Object.entries(n.pieces))r.set(e,t.map(e=>{let t=new K;return t.setAttribute(`position`,new G(e.position,3)),t.setAttribute(`normal`,new G(e.normal,3)),t.setAttribute(`color`,new G(e.color,3)),t.setIndex(e.index),t.computeBoundingSphere(),{geometry:t,kind:e.kind}}));of=n.pivots,af=r}).catch(e=>{throw sf=null,e})}function lf(){return af!==null}function uf(e){let t=new vs;t.name=e;for(let{geometry:n,kind:r}of af?.get(e)??[]){let e=new q(n,rf[r]);r===`beam`||r===`water`?e.renderOrder=2:(e.castShadow=r!==`lamp`,e.receiveShadow=!0),t.add(e)}return t}var df=78,ff=null;function pf(){if(!ff){let e=e=>new Fc(5.2,.45,df,40,12,!0).translate(0,df/2,0).rotateZ(-e*Math.PI/2),t=new ci({uniforms:{...Cu},transparent:!0,depthWrite:!1,blending:2,vertexShader:`varying vec3 vRel; varying vec3 vN; varying float vAlong;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vRel = w.xyz - cameraPosition; vN = mat3(modelMatrix) * normal; vAlong = abs(position.x) / ${df.toFixed(1)};
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,fragmentShader:`${Tu}
        varying vec3 vRel; varying vec3 vN; varying float vAlong;
        void main() {
          float core = max(-dot(normalize(vN), normalize(vRel)), 0.0);
          float fade = pow(1.0 - vAlong, 1.7) * smoothstep(0.0, 0.03, vAlong);
          float light = pow(core, 2.6) * fade * 0.5 * (1.0 - atmoFogAmount(vRel) * 0.8);
          gl_FragColor = vec4(vec3(1.0, 0.9, 0.68) * light, 1.0);
        }`});ff={geometry:yu([e(1),e(-1)],!1),material:t}}let e=new q(ff.geometry,ff.material);return e.renderOrder=2,e}function mf(e){return new V().fromArray(of[e]??[0,0,0])}function hf(e){return(af?.get(e)??[]).map(({geometry:e,kind:t})=>({geometry:e,material:rf[t]}))}var gf=28,_f=21,vf=-.74,yf={chunk:3,from:40,to:110,depth:32,span:18},bf={start:203,length:38},xf={VALLE:{a:`#465c22`,b:`#66752f`,dry:`#8f7d45`,rock:`#8a8069`,rock2:`#5f5a4c`,hills:15,hillSize:150,mountains:150,mountainSize:620,snow:9999,fields:1,strata:0,wet:`#5a4c34`},SIERRA:{a:`#31471f`,b:`#4a5a2c`,dry:`#5a5033`,rock:`#7d7f80`,rock2:`#4d5052`,hills:30,hillSize:130,mountains:420,mountainSize:560,snow:175,fields:0,strata:.25,wet:`#3e3a2c`},DESIERTO:{a:`#94704e`,b:`#7e5638`,dry:`#ab8a60`,rock:`#9c6142`,rock2:`#6b3b29`,hills:7,hillSize:120,mountains:170,mountainSize:430,snow:9999,fields:0,strata:1,wet:`#8a5a38`},COSTA:{a:`#66783a`,b:`#86874e`,dry:`#cdba8c`,rock:`#a89c84`,rock2:`#6e675a`,hills:26,hillSize:170,mountains:130,mountainSize:480,snow:9999,fields:0,strata:.35,wet:`#a88f66`},PARAMO:{a:`#c9d3e2`,b:`#aebdd2`,dry:`#7d7a6e`,rock:`#666c7a`,rock2:`#3f4450`,hills:14,hillSize:140,mountains:380,mountainSize:600,snow:-99,fields:0,strata:.2,wet:`#8fa6bd`}},Sf=(()=>{let e=[0,2.4,4.4,7,10,13.5,17.5,22];for(;e[e.length-1]<1500;)e.push(e[e.length-1]*1.095);return[...e.slice(1).reverse().map(e=>-e),...e]})(),Cf=class{track;biome=`VALLE`;seaSide=1;perm=new Uint8Array(512);frame=nd();pads=[];station=null;constructor(e){this.track=e}reset(e,t,n){this.biome=e,this.seaSide=n,this.pads=[],this.station=null;let r=qu(t+9091),i=Array.from({length:256},(e,t)=>t);for(let e=255;e>0;e--){let t=Math.floor(r()*(e+1));[i[e],i[t]]=[i[t],i[e]]}for(let e=0;e<512;e++)this.perm[e]=i[e&255]}clearPads(){this.pads=[]}addPad(e){this.pads.push(e)}setStation(e){this.station=e}noise(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*i*(i*(i*6-15)+10),s=a*a*a*(a*(a*6-15)+10),c=this.perm,l=n&255,u=r&255,d=(e,t,n)=>{switch(e&7){case 0:return t+n;case 1:return t-n;case 2:return-t+n;case 3:return-t-n;case 4:return t*1.414;case 5:return-t*1.414;case 6:return n*1.414;default:return-n*1.414}},f=c[c[l]+u],p=c[c[l+1]+u],m=c[c[l]+u+1],h=c[c[l+1]+u+1],g=d(f,i,a)+(d(p,i-1,a)-d(f,i,a))*o;return g+(d(m,i,a-1)+(d(h,i-1,a-1)-d(m,i,a-1))*o-g)*s}fbm(e,t,n){let r=0,i=.5;for(let a=0;a<n;a++)r+=this.noise(e,t)*i,e=e*2.03+17.1,t=t*2.03-9.7,i*=.5;return r}ridged(e,t,n){let r=0,i=.55,a=1;for(let o=0;o<n;o++){let n=this.noise(e,t),o=1-Math.sqrt(n*n+.006);o*=o,r+=o*i*a,a=o,e=e*2.07+5.3,t=t*2.07+11.9,i*=.5}return r}riverCenter(e){let t=(e-357)/560*Math.PI*2;return 44+11*Math.sin(t*2)+5*Math.sin(t*3)}waterLevel(e){return this.biome===`VALLE`?e-2.05:this.biome===`COSTA`?-1.2:null}row(e){return this.track.frameAtZ(e,this.frame),this.frame}height(e,t){return this.heightFrom(this.row(t),e,t)}heightFrom(e,t,n){let r=(t-e.pos.x)*Math.abs(e.tan.z),i=Math.abs(r),a=e.pos.y+vf,o=xf[this.biome],s=0;if(i>_f){let e=R.smoothstep(i,_f,115),r=R.smoothstep(i,130,760),a=this.fbm(t/o.hillSize,n/o.hillSize,4);s+=e*(a*1.5+.28)*o.hills,r>0&&(s+=r*this.mountains(t,n,o)),s+=e*this.noise(t/17,n/17)*.7}else i>4.2&&(s+=this.noise(t/9,n/9)*.1*R.smoothstep(i,4.2,9)-.06);for(let e of this.pads){let r=Math.hypot(t-e.x,n-e.z);r<e.outer&&(s*=R.smoothstep(r,e.inner,e.outer))}if(this.station){let e=this.station,r=t-e.x,i=n-e.z,a=r*e.dx+i*e.dz,o=Math.abs(r*-e.dz+i*e.dx),c=Math.max(o-e.half,-a-60,a-e.length,0);c<90&&(s=s*R.smoothstep(c,0,90)-.12*(1-R.smoothstep(c,0,20)))}if(this.biome===`VALLE`&&r>12&&r<100){let t=Math.abs(r-this.riverCenter(e.dist)),n=1-R.smoothstep(t,5.5,17);s=s*(1-n)-4.2*n}if(this.biome===`COSTA`){let e=r*this.seaSide;if(e>20){let r=R.smoothstep(e,21,60);return a+(-r*(a+6.5)+this.noise(t/30,n/30)*.7*(1-r))-Math.max(0,e-60)*.05}}if(this.biome===`SIERRA`){let r=Math.max(bf.start+5-e.dist,e.dist-bf.start-bf.length+5,0);if(r<70&&i>10){let e=1-R.smoothstep(r,0,14+Math.min(56,i*.7)),a=R.smoothstep(i,11,40)*(1-R.smoothstep(i,90,260));s+=e*a*(27+this.noise(t/24,n/24)*9+this.noise(t/9,n/9)*2.5)}let a=(e.dist-yf.chunk*140-yf.from)/(yf.to-yf.from);if(a>0&&a<1){let e=1-R.smoothstep(i,170,330);s-=yf.depth*Math.sqrt(Math.sin(Math.PI*a))*e*(1+.12*this.noise(t/22,n/22))}}return a+s}mountains(e,t,n){let r=e/n.mountainSize,i=t/n.mountainSize;if(this.biome===`DESIERTO`){let e=this.fbm(r*1.5,i*1.5,3)+.1,t=R.smoothstep(e,.05,.11),a=R.smoothstep(e,.2,.25);return(t*.5+a*.42)*n.mountains+this.fbm(r*9,i*9,2)*14*t}return this.biome===`VALLE`||this.biome===`COSTA`?(this.fbm(r,i,4)*.9+.38)*n.mountains:this.ridged(r,i,5)**1.55*n.mountains}};function wf(e){let t=xf[e],{noise:n,normals:r}=Pu(),i=e=>({value:new U(e)}),a={uNoise:{value:n},uNormals:{value:r},uA:i(t.a),uB:i(t.b),uDry:i(t.dry),uRock:i(t.rock),uRock2:i(t.rock2),uWet:i(t.wet),uG:{value:new Zt(t.snow,t.fields,t.strata,+(e===`PARAMO`))}},o=new X({roughness:1,metalness:0});return o.onBeforeCompile=e=>{Object.assign(e.uniforms,a),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 aMask;
varying vec3 vMask;
varying vec3 vWN;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vMask = aMask; vWN = objectNormal;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        uniform sampler2D uNoise; uniform sampler2D uNormals;
        uniform vec3 uA; uniform vec3 uB; uniform vec3 uDry; uniform vec3 uRock; uniform vec3 uRock2; uniform vec3 uWet;
        uniform vec4 uG;
        varying vec3 vMask; varying vec3 vWN;
        float tRough; vec3 tNormal;
        float cellHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 9371.7); }`).replace(`#include <map_fragment>`,`
        vec3 wp = vFogRel + cameraPosition;
        float dist = length(vFogRel);
        vec3 wn = normalize(vWN);
        vec4 macro = texture2D(uNoise, wp.xz * 0.0021);
        vec4 mid = texture2D(uNoise, wp.xz * 0.019 + 0.3);
        vec4 fine = texture2D(uNoise, wp.xz * 0.23);
        float nearK = 1.0 - smoothstep(25.0, 160.0, dist);
        // Hierba / arena / nieve de base
        vec3 col = mix(uA, uB, smoothstep(0.3, 0.7, macro.r * 0.6 + mid.r * 0.4));
        col = mix(col, uDry, smoothstep(0.58, 0.82, mid.r * 0.55 + macro.a * 0.5) * 0.7);
        col *= 0.5 + 0.95 * mix(mid.g, fine.g, 0.35 + 0.35 * nearK);
        col *= 0.8 + 0.4 * texture2D(uNoise, wp.xz * 0.071).r;
        // Bajo el manto de hierba el suelo queda en penumbra.
        col *= mix(1.0, 0.66, uG.w > 0.5 || uG.z > 0.9 ? 0.0 : 1.0 - smoothstep(45.0, 85.0, vMask.x));
        tRough = 0.96;
        // Campos de cultivo a lo lejos
        if (uG.y > 0.5) {
          vec2 q = mat2(0.94, 0.34, -0.34, 0.94) * wp.xz;
          vec2 cell = floor(q / vec2(74.0, 118.0) + vec2(cellHash(vec2(floor(q.y / 118.0), 3.0)), 0.0));
          float h = cellHash(cell);
          vec2 fq = fract(q / vec2(74.0, 118.0) + vec2(cellHash(vec2(floor(q.y / 118.0), 3.0)), 0.0));
          float edge = min(min(fq.x, 1.0 - fq.x) * 74.0, min(fq.y, 1.0 - fq.y) * 118.0);
          vec3 crop = h < 0.3 ? vec3(0.34, 0.24, 0.075) : h < 0.52 ? vec3(0.1, 0.16, 0.035) : h < 0.7 ? vec3(0.24, 0.21, 0.08) : h < 0.82 ? vec3(0.12, 0.075, 0.042) : col;
          float rows = 0.84 + 0.16 * sin((h > 0.5 ? q.x : q.y) * 2.4) * (1.0 - smoothstep(60.0, 260.0, dist));
          float k = smoothstep(66.0, 92.0, vMask.x) * smoothstep(0.93, 0.975, wn.y) * step(0.05, vMask.y);
          col = mix(col, crop * rows * (0.8 + 0.4 * mid.g), k * 0.85);
          col = mix(col, vec3(0.05, 0.085, 0.022), k * (1.0 - smoothstep(1.6, 3.4, edge)));
        }
        // Roca en las pendientes, con estratos en desierto y cantiles
        float steep = 1.0 - smoothstep(0.62, 0.84, wn.y + (mid.r - 0.5) * 0.24);
        float bands = texture2D(uNoise, vec2(wp.y * 0.021 + mid.r * 0.06, 0.37)).r * 0.6 + texture2D(uNoise, vec2(wp.y * 0.083 + mid.r * 0.1, 0.71)).r * 0.4;
        vec3 rock = mix(uRock2, uRock, mix(mid.g * 0.7 + macro.r * 0.4, smoothstep(0.3, 0.68, bands), uG.z));
        rock *= 0.72 + 0.5 * texture2D(uNoise, vec2(wp.x + wp.z, wp.y * 1.6) * 0.017).g;
        col = mix(col, rock, steep);
        // Nieve: cumbres de la Sierra, todo el Páramo
        float snowLine = smoothstep(uG.x - 40.0, uG.x + 60.0, wp.y + (mid.r - 0.5) * 130.0) * smoothstep(0.5, 0.74, wn.y + (mid.g - 0.5) * 0.2);
        col = mix(col, vec3(0.8, 0.85, 0.93), snowLine * (uG.w > 0.5 ? 0.82 : 1.0));
        tRough = mix(tRough, 0.62, snowLine);
        // Orillas húmedas
        float wet = (1.0 - smoothstep(0.0, 1.1, vMask.y)) * step(vMask.y, 90.0);
        col = mix(col, uWet * (0.6 + 0.6 * fine.g), wet * 0.9);
        tRough = mix(tRough, 0.45, wet * 0.6);
        // Senda de servicio: grava apisonada junto al balasto
        float path = 1.0 - smoothstep(3.0, 5.6, vMask.x + (fine.r - 0.5) * 2.6 + (mid.g - 0.5) * 2.0);
        float peb = fine.b;
        col = mix(col, mix(vec3(0.13, 0.11, 0.085), vec3(0.34, 0.3, 0.24), peb * 0.7 + fine.g * 0.3), path * (uG.w > 0.5 ? 0.55 : 0.88));
        // Relieve fino
        vec4 nA = texture2D(uNormals, wp.xz * 0.23) * 2.0 - 1.0;
        vec4 nB = texture2D(uNormals, wp.xz * 0.019 + 0.3) * 2.0 - 1.0;
        vec2 bump = nB.xy * 0.55 + (nA.xy * (0.5 - 0.3 * snowLine) + nA.zw * path * 0.6) * nearK;
        bump += steep * (texture2D(uNormals, vec2(wp.x + wp.z, wp.y * 1.4) * 0.03).xy * 2.0 - 1.0) * 1.1;
        tNormal = normalize(wn + vec3(bump.x, 0.0, bump.y) * 0.62);
        diffuseColor.rgb = col;`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = tRough;`).replace(`#include <normal_fragment_maps>`,`normal = normalize((viewMatrix * vec4(tNormal, 0.0)).xyz);`).replace(`#include <clipping_planes_pars_fragment>`,`#include <clipping_planes_pars_fragment>`)},o.customProgramCacheKey=()=>`terreno`,o}function Tf(e){let{noise:t,normals:n}=Pu();return new ci({transparent:!0,uniforms:{...Ef(),uNoise:{value:t},uNormals:{value:n},uDeep:{value:new U(e?`#04303f`:`#10281f`)},uShallow:{value:new U(e?`#2fa39a`:`#4a5f3a`)},uSea:{value:+!!e}},vertexShader:`
      attribute float aDepth; varying float vDepthW; varying vec3 vRel;
      uniform float uSea; uniform vec4 uAtmoMisc;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        float t = uAtmoMisc.z;
        float k = uSea * smoothstep(0.4, 5.0, aDepth);
        w.y += k * (sin(w.x * 0.11 + t * 1.1) * 0.22 + sin(w.z * 0.16 - t * 0.9 + w.x * 0.05) * 0.18);
        vDepthW = aDepth; vRel = w.xyz - cameraPosition;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,fragmentShader:`
      ${Tu}
      uniform sampler2D uNoise; uniform sampler2D uNormals; uniform vec3 uDeep; uniform vec3 uShallow; uniform float uSea;
      varying float vDepthW; varying vec3 vRel;
      void main() {
        vec3 p = vRel + cameraPosition; float dist = length(vRel); vec3 V = vRel / dist; float t = uAtmoMisc.z;
        vec2 flow = uSea > 0.5 ? vec2(0.012, 0.018) : vec2(0.0, 0.045);
        vec2 n1 = texture2D(uNormals, p.xz * 0.045 + flow * t).xy * 2.0 - 1.0;
        vec2 n2 = texture2D(uNormals, p.zx * 0.021 - flow.yx * t * 0.7).xy * 2.0 - 1.0;
        vec2 n3 = texture2D(uNormals, p.xz * 0.19 + flow * t * 2.6).xy * 2.0 - 1.0;
        float calm = mix(0.3, 0.08, smoothstep(60.0, 700.0, dist));
        vec3 N = normalize(vec3((n1 + n2 * 1.2 + n3 * 0.5) * calm * (uSea > 0.5 ? 1.0 : 0.55), 1.0).xzy);
        vec3 R = reflect(V, N); R.y = abs(R.y);
        float fres = 0.02 + 0.98 * pow(1.0 - max(dot(-V, N), 0.0), 5.0);
        float ty = 1.0 - exp(-R.y * 4.2);
        vec3 sky = mix(atmoHaze(R), uAtmoZenith, ty);
        float cloud = texture2D(uNoise, R.xz / (R.y + 0.2) * 0.06 + t * 0.0011).r;
        sky = mix(sky, uAtmoHorizon + uAtmoSunColor * 0.3, smoothstep(0.52, 0.75, cloud) * 0.5);
        float d = clamp(vDepthW, 0.0, 12.0);
        vec3 light = uAmbSky + uAtmoSunColor * max(uAtmoSun.y, 0.05) * 0.8;
        vec3 body = mix(uShallow, uDeep, 1.0 - exp(-d * (uSea > 0.5 ? 0.42 : 0.8))) * light;
        body += uShallow * uAtmoSunColor * pow(max(dot(V, uAtmoSun), 0.0), 3.0) * 0.12;
        vec3 col = mix(body, sky, fres);
        float spec = pow(max(dot(R, uAtmoSun), 0.0), 420.0) * 26.0 + pow(max(dot(R, uAtmoSun), 0.0), 60.0) * 0.7;
        float shade = atmoCloudShade(p.xz);
        col += uAtmoSunColor * spec * shade;
        // Espuma en la orilla y crestas dispersas
        float fn = texture2D(uNoise, p.xz * 0.11 + flow * t).r * 0.6 + texture2D(uNoise, p.xz * 0.37 - flow * t * 2.0).g * 0.4;
        float lap = sin(vDepthW * 3.4 + t * 1.3 + fn * 5.0) * 0.5 + 0.5;
        float foam = smoothstep(0.42, 0.7, fn + lap * 0.25) * (1.0 - smoothstep(0.1, uSea > 0.5 ? 1.9 : 0.5, vDepthW)) * (uSea > 0.5 ? 1.0 : 0.35);
        foam += uSea * smoothstep(0.7, 0.86, fn) * smoothstep(3.0, 7.0, vDepthW) * 0.3;
        col = mix(col, (uAmbSky + uAtmoSunColor * 0.6 * shade) * 0.8, clamp(foam, 0.0, 1.0));
        float alpha = clamp(smoothstep(-0.05, uSea > 0.5 ? 1.3 : 0.9, vDepthW) * 0.95 + fres * 0.3 + foam, 0.0, 1.0) * step(-0.05, vDepthW);
        gl_FragColor = vec4(atmoApply(col, vRel), alpha);
      }`})}function Ef(){return{...Cu}}var Df=class{scene;field;tiles=new Map;ground=null;water=null;onTile=null;onDrop=null;constructor(e,t){this.scene=e,this.field=t}reset(){this.clear();let e=this.field.biome;this.ground=wf(e),(e===`COSTA`||e===`VALLE`)&&(this.water=Tf(e===`COSTA`))}invalidate(){for(let e of this.tiles.values())e.dirty=!0}update(e,t,n=1){let r=Math.floor(-e/140);for(let[e,n]of this.tiles)(e<r-2||e>r+t)&&(this.drop(n),this.tiles.delete(e));for(let e=r-2;e<=r+t&&n>0;e++){let t=this.tiles.get(e);(!t||t.dirty)&&(t&&(this.drop(t),this.tiles.delete(e)),this.build(e),--n)}}build(e){let t=this.field,n=Sf.length,r=140/gf,i=-e*140,a=n,o=new Float32Array(31*a),s=new Float32Array(31*a),c=new Float32Array(29*n*3),l=new Float32Array(29*n*3),u=new Float32Array(29*n*3),d=new Float32Array(29*n),f=new Float32Array(29*n*3),p=[];for(let e=-1;e<=29;e++){let c=i-e*r,l=t.row(c),u=l.pos.x;e>=0&&e<29&&p.push(t.waterLevel(l.pos.y));for(let r=0;r<n;r++){let n=u+Sf[r],i=(e+1)*a+r;s[i]=n,o[i]=t.heightFrom(l,n,c)}}for(let e=0;e<29;e++)for(let t=0;t<n;t++){let m=e*n+t,h=(e+1)*a+t,g=m*3,_=t>0?h-1:h,v=t<n-1?h+1:h,y=(o[v]-o[_])/(s[v]-s[_]),b=(o[h+a]-o[h-a]-y*(s[h+a]-s[h-a]))/10,x=1/Math.hypot(y,1,b);c[g]=s[h],c[g+1]=o[h],c[g+2]=i-e*r,l[g]=-y*x,l[g+1]=x,l[g+2]=b*x;let S=p[e];u[g]=Math.abs(Sf[t]),u[g+1]=S===null?99:o[h]-S,u[g+2]=0,S!==null&&(f[g]=s[h],f[g+1]=S,f[g+2]=c[g+2],d[m]=S-o[h])}let m=[],h=[];for(let e=0;e<gf;e++)for(let r=0;r<n-1;r++){let i=e*n+r,a=i+n;if(m.push(i,i+1,a,i+1,a+1,a),this.water&&Math.max(d[i],d[i+1],d[a],d[a+1])>-.4){let e=Math.abs(Sf[r]);(t.biome===`COSTA`?Sf[r]*t.seaSide>15:Sf[r]>10&&e<92)&&h.push(i,i+1,a,i+1,a+1,a)}}let g=new K;g.setAttribute(`position`,new W(c,3)),g.setAttribute(`normal`,new W(l,3)),g.setAttribute(`aMask`,new W(u,3)),g.setIndex(m);let _=new q(g,this.ground);_.receiveShadow=!0,_.name=`relieve ${e}`,this.scene.add(_);let v=null;if(h.length){let e=new K;e.setAttribute(`position`,new W(f,3)),e.setAttribute(`aDepth`,new W(d,1)),e.setIndex(h),v=new q(e,this.water),v.renderOrder=1,this.scene.add(v)}this.tiles.set(e,{index:e,ground:_,water:v,dirty:!1}),this.onTile?.(e,_)}drop(e){this.scene.remove(e.ground),e.ground.geometry.dispose(),e.water&&(this.scene.remove(e.water),e.water.geometry.dispose()),this.onDrop?.(e.index)}clear(){for(let e of this.tiles.values())this.drop(e);this.tiles.clear(),this.ground?.dispose(),this.water?.dispose(),this.ground=null,this.water=null}},Of=new V(0,1,0),kf=bf.start,Af=bf.length,jf={VALLE:{trees:26,near:21,far:92,bushes:34,blooms:420,rocks:10,agaves:0,forest:420,fence:!0,grove:.12},SIERRA:{trees:62,near:19,far:96,bushes:40,blooms:260,rocks:26,agaves:0,forest:1500,fence:!1,grove:-.35},DESIERTO:{trees:20,near:19,far:95,bushes:46,blooms:110,rocks:30,agaves:60,forest:150,fence:!1,grove:-.3},COSTA:{trees:28,near:19,far:90,bushes:44,blooms:170,rocks:16,agaves:0,forest:380,fence:!1,grove:0},PARAMO:{trees:30,near:20,far:100,bushes:22,blooms:0,rocks:34,agaves:0,forest:900,fence:!1,grove:.02}},Mf=new Vs({color:`#16181a`,transparent:!0,opacity:.6}),Nf=Lu(new X({color:`#6b6660`,roughness:.95,side:1}),`stone`,{scale:.2}),Pf=Lu(new X({vertexColors:!0,roughness:.95}),`rock`,{scale:.13,world:!0,top:`#3a4c22`,topAmount:.9}),Ff=new Cr({color:new U(5,3.1,1.3)});function If(){let e=[],t=(...t)=>e.push(...t);for(let e of[-1,1])t(0,.02,-.16,e*.5,.2,-.13,0,.02,.16),t(e*.5,.2,-.13,e*.46,.2,.12,0,.02,.16),t(e*.5,.2,-.13,e*1.12,.1,.2,e*.46,.2,.12),t(0,.05,-.42,e*.07,0,-.1,0,-.06,.1),t(0,.05,-.42,0,.08,0,e*.07,0,-.1),t(e*.07,0,-.1,0,.07,.05,0,.02,.52),t(0,.02,.3,e*.15,.02,.58,0,.02,.5);let n=new K;return n.setAttribute(`position`,new G(e,3)),n.computeVertexNormals(),n.rotateY(Math.PI)}function Lf(){let e=[new El(.3,8,6).scale(1.5,.85,1),new El(.17,8,6).translate(0,.2,-.36)];for(let t of[-1,1]){let n=new ei(.07,.34,.04);n.translate(t*.08,.45,-.36),e.push(n)}return yu(e,!1)??e[0]}var Rf=If(),zf=Lf(),Bf={VALLE:{kind:`BIRD`,material:new X({color:`#eee9dc`,roughness:.9}),size:1.1,altitude:17},DESIERTO:{kind:`BIRD`,material:new X({color:`#7c5c39`,roughness:.9}),size:1.3,altitude:27},SIERRA:{kind:`BIRD`,material:new X({color:`#3b4145`,roughness:.9}),size:.95,altitude:22},COSTA:{kind:`BIRD`,material:new X({color:`#f4f4ef`,roughness:.9}),size:1,altitude:13},PARAMO:{kind:`GROUND`,material:new X({color:`#ddd6c4`,roughness:.95}),size:1,altitude:0}},Vf=class{scene;track;renderer;quality;field;tiles;grass;forests=new Map;flora=null;floraBiome=null;route=null;seed=1;chunks=new Map;keepOut=null;pendingSpinners=[];pendingNear=[];pendingFar=[];pads=[];tunnel=null;frame=nd();basis=new H;seaSide=1;motes=null;fauna=null;faunaUnits=[];faunaSpec=null;faunaRng=Math.random;faunaSpawned=!1;trainFrame=nd();tmpVec=new V;landmarks=null;balloon=null;elapsed=0;matrix=new H;quat=new nn;scaleVec=new V;posVec=new V;constructor(e,t,n,r){this.scene=e,this.track=t,this.renderer=n,this.quality=r,this.field=new Cf(t),this.tiles=new Df(e,this.field),this.grass=new ef(e),this.tiles.onTile=e=>this.plantForest(e),this.tiles.onDrop=e=>this.dropForest(e),cf().then(()=>this.refresh())}setQuality(e){this.quality=e}refresh(){if(this.route){for(let e of[...this.chunks.keys()])this.rebuild(e);this.clearTunnel(),this.route.biome===`SIERRA`&&this.buildTunnel(),this.clearGuinos(),this.buildGuinos(this.route.biome,qu(this.seed+4111))}}chunkCount(){return this.chunks.size}reset(e,t){this.clear(),this.keepOut=null,this.route=e,this.seed=t,this.elapsed=0;let n=qu(t+31337);this.seaSide=n()<.5?-1:1,this.floraBiome!==e.biome&&(this.flora?.dispose(),this.flora=Jd(e.biome,this.renderer),this.floraBiome=e.biome),this.field.reset(e.biome,t,this.seaSide),this.reservePads(e.biome),this.tiles.reset(),this.tiles.update(0,this.quality.tilesAhead,99),this.grass.reset(e.biome,this.quality.grass);for(let e=0;e<3;e++)this.buildChunk(e);this.sowGrass(0),e.biome===`SIERRA`&&this.buildTunnel(),this.buildMotes(e),this.buildFauna(e.biome,n),this.buildGuinos(e.biome,qu(t+4111))}reservePads(e){this.pads=[],this.field.clearPads();let t=(e,t,n,r)=>{this.track.ensureReach(e+40),this.track.frameAt(e,this.frame);let i=this.frame.pos.clone().addScaledVector(this.frame.right,t);this.field.addPad({x:i.x,z:i.z,inner:n,outer:r}),this.pads.push({x:i.x,z:i.z,r:n*.9})},n=(e,t)=>(e+t)*140;if(e===`VALLE`){t(n(1,.66),-26,7,26);for(let e=2;e<60;e+=4)t(n(e,.55),60,11,34)}e===`SIERRA`&&t(n(4,.5),38,14,40),e===`DESIERTO`&&t(n(2,.4),20,5,16),e===`PARAMO`&&t(n(3,.45),-42,24,52)}update(e,t=0){if(!this.route)return 0;this.elapsed+=t,this.track.frameAt(e,this.trainFrame),this.tiles.update(this.trainFrame.pos.z,this.quality.tilesAhead),this.sowGrass(e);let n=Math.floor(e/140);for(let e=Math.max(0,n-1);e<n+3;e++)if(!this.chunks.has(e)){this.buildChunk(e);break}for(let[n,r]of this.chunks){if((n+1)*140<e-200){this.dropChunk(r);continue}let i=n*140<e+135;for(let e of r.near)e.visible=i;for(let e of r.far)e.visible=!i;for(let e of r.spinners)e.object.rotation[e.axis]+=e.speed*t}return this.updateFauna(e,t),this.balloon&&(this.balloon.position.y+=Math.sin(this.elapsed*.3)*t*.5,this.balloon.rotation.y+=t*.03),this.motes&&(this.motes.position.copy(this.trainFrame.pos),this.motes.material.uniforms.uCenter.value.copy(this.trainFrame.pos)),this.route.biome===`SIERRA`?this.tunnelFactor(e):0}sowGrass(e){let t=this.field,n=this.route.biome,r=NaN,i=Math.random;this.grass.update(e,(e,a,o,s,c,l)=>{e!==r&&(r=e,i=qu(this.seed+e*7907+5));let u=i(),d=i(),f=i(),p=i();this.track.frameAt(a+u*o,this.frame);let m=(d<.5?-1:1)*(3.5+(d<.5?d*2:(d-.5)*2)**1.75*66),h=this.frame.pos.x+this.frame.right.x*m,g=this.frame.pos.z+this.frame.right.z*m,_=t.noise(h/13,g/13)+t.noise(h/3.1,g/3.1)*.35+(n===`PARAMO`||n===`DESIERTO`?-.25:.35),v=R.smoothstep(_,-.45,.35);if(v<f*.55)return!1;let y=t.height(h,g),b=t.waterLevel(this.frame.pos.y);if(b!==null&&y<b+.25||Math.abs(m)<5&&f<.5||this.keepOut&&this.keepOut(this.posVec.set(h,y,g))||Math.abs(t.height(h+1,g)-y)>.75)return!1;let x=n===`VALLE`?R.smoothstep(-m+t.noise(h/40,g/40)*8,24,30)*+(t.noise(g/210,3.3)>-.15):0,S=n===`VALLE`?.62:n===`COSTA`?.68:n===`SIERRA`?.58:n===`DESIERTO`?.48:.4,C=R.smoothstep(Math.abs(m),3.4,8);return c[l]=h,c[l+1]=y-.03,c[l+2]=g,c[l+3]=S*(.5+f*.6)*(.5+.6*v)*(.5+.5*C)*(1+x*.95),c[l+4]=p,c[l+5]=x*1.1+(p>.86?.5:0)-.05,!0})}plantForest(e){let t=this.flora,n=this.route?.biome;if(!t||!n)return;let r=jf[n],i=qu(this.seed+e*6151+77),a=Math.round(r.forest*this.quality.forest),o=t.trees.map(()=>[]);for(let s=0;s<a;s++){let a=-e*140-i()*140,s=this.field.row(a),c=i()<.5?-1:1,l=i(),u=c*(r.far+l**1.7*820),d=s.pos.x+u,f=i(),p=.75+i()*.6,m=i();if(n===`COSTA`&&c===this.seaSide||this.field.noise(d/120,a/120)<r.grove)continue;let h=this.field.heightFrom(s,d,a);Math.abs(this.field.heightFrom(s,d+4,a)-h)/4>.95||n===`SIERRA`&&h>185+this.field.noise(d/60,a/60)*40||n===`PARAMO`&&h>120||o[Math.floor(f*t.trees.length)].push([d,h,a,p,m])}let s=[];o.forEach((e,n)=>{e.length&&s.push(this.impostors(t,n,e))});for(let e of s)this.scene.add(e);this.forests.set(e,s)}impostors(e,t,n){let r=new Bs(e.impostorGeometry[t],e.impostor,n.length),i=new Float32Array(n.length*3);return n.forEach(([n,a,o,s,c],l)=>{this.matrix.makeScale(s,s,s).setPosition(n,a,o),r.setMatrixAt(l,this.matrix),i.set([e.trees[t].cell/8,.72+c*.5,0],l*3)}),r.instanceColor=new Ms(i,3),r.computeBoundingSphere(),r}dropForest(e){for(let t of this.forests.get(e)??[])this.scene.remove(t),t.dispose();this.forests.delete(e)}buildChunk(e){if(!this.route||!this.flora)return;let t=this.route.biome,n=new vs,r=e*140,i=r+140;this.track.ensureReach(i+20);let a=qu(this.seed+e*104729);this.pendingNear=[],this.pendingFar=[],this.plantChunk(n,t,r,i,a,e),t===`VALLE`&&(e%4==2&&this.addMill(n,r+77),e===1&&this.plant(n,`waterTower`,r+92.4,-26,-.75)),t===`SIERRA`&&(e===yf.chunk&&this.addViaduct(n,r),e===4&&this.plant(n,`cascade`,r+70,34,-.8)),t===`DESIERTO`&&e===2&&this.plant(n,`wagonWreck`,r+56,20,-.75).rotateY(a()*Math.PI),t===`COSTA`&&e===2&&this.addLighthouse(n,r+70),t===`PARAMO`&&e===3&&this.plant(n,`frozenPond`,r+63,-42,-.7),this.addTelegraphLine(n,r,i,e),this.addMilestones(n,r,i),this.keepOut&&this.cullInside(n,this.keepOut),this.scene.add(n);let o=[];n.traverse(e=>{e.userData.ownedGeometry&&o.push(e.geometry)}),this.chunks.set(e,{index:e,group:n,near:this.pendingNear,far:this.pendingFar,ownedGeometries:o,spinners:this.pendingSpinners}),this.pendingSpinners=[]}dropChunk(e){this.scene.remove(e.group),e.group.traverse(e=>{e instanceof Bs&&e.dispose()});for(let t of e.ownedGeometries)t.dispose();this.chunks.delete(e.index)}rebuild(e){let t=this.chunks.get(e);t&&this.dropChunk(t),this.buildChunk(e)}setStation(e,t){this.keepOut=t,this.route&&this.reservePads(this.route.biome),this.field.setStation(e),this.tiles.invalidate(),this.grass.invalidate();for(let e of[...this.chunks.keys()]){let n=!1;for(let r=0;r<=140&&!n;r+=10)this.track.frameAt(e*140+r,this.frame),n=t(this.frame.pos);n&&this.rebuild(e)}}spot(e,t,n,r,i,a=1,o=.7){for(let s=0;s<4;s++){let s=R.lerp(e,t,n());this.track.frameAt(s,this.frame);let c=(n()<.5?-1:1)*R.lerp(r,i,n()**+a),l=this.frame.pos.x+this.frame.right.x*c,u=this.frame.pos.z+this.frame.right.z*c,d=this.field.row(u),f=this.field.heightFrom(d,l,u),p=this.field.waterLevel(d.pos.y);if(!(p!==null&&f<p+.5)){if(this.route.biome===`SIERRA`){let e=yf.chunk*140;if(d.dist>e+yf.from-3&&d.dist<e+yf.to+3&&Math.abs(c)<60||d.dist>kf-8&&d.dist<kf+Af+8&&Math.abs(c)<46)continue}if(!this.pads.some(e=>Math.hypot(l-e.x,u-e.z)<e.r)&&!(Math.abs(this.field.heightFrom(d,l+1.5,u)-f)/1.5>o))return new V(l,f,u)}}return null}scatter(e,t,n,r,i=!1){if(!n.length)return;let a=new Hn;for(let{geometry:o,material:s}of t){let t=new Bs(o,s,n.length),c=new Float32Array(n.length*3);n.forEach((e,n)=>{this.quat.setFromEuler(a.set(e.tilt??0,e.yaw,(e.tilt??0)*.7)),t.setMatrixAt(n,this.matrix.compose(e.p,this.quat,e.size)),c.set([e.tone,e.tone,e.tone],n*3)}),t.instanceColor=new Ms(c,3),t.castShadow=r,t.receiveShadow=!0,t.computeBoundingSphere(),e.add(t),i&&this.pendingNear.push(t)}}plantChunk(e,t,n,r,i,a){let o=this.flora,s=jf[t],c=e=>new V(e,e,e),l=o.trees.map(()=>[]),u=Math.round(s.trees*this.quality.trees);for(let e=0;e<u;e++){let e=this.spot(n,r,i,s.near,s.far,1.15),t=i(),a=.78+i()*.5,c=i()*6.283,u=.8+i()*.4;e&&(e.y-=.12,l[Math.floor(t*o.trees.length)].push({p:e,size:new V(a,a*(.92+u*.1),a),yaw:c,tone:u}))}if(t===`VALLE`&&a%2==0)for(let e=0;e<9;e++){this.track.frameAt(n+12+e*13,this.frame);let t=this.frame.pos.x-this.frame.right.x*22.5,r=this.frame.pos.z-this.frame.right.z*22.5,a=new V(t,this.field.height(t,r)-.15,r),o=.86+i()*.26;this.pads.some(e=>Math.hypot(t-e.x,r-e.z)<e.r+4)||l[2].push({p:a,size:c(o),yaw:i()*6.283,tone:.9+i()*.25})}o.trees.forEach((t,n)=>{let r=l[n];if(!r.length)return;let i=[];t.model.wood&&i.push({geometry:t.model.wood,material:t.wood}),t.model.leaf&&t.leaf&&i.push({geometry:t.model.leaf,material:t.leaf}),this.scatter(e,i,r,!0,!0);let a=this.impostors(o,n,r.map(e=>[e.p.x,e.p.y,e.p.z,e.size.y,(e.tone-.72)*1.4]));a.visible=!1,e.add(a),this.pendingFar.push(a)});let d=(e,t,a,o,s)=>{let c=[];for(let l=0;l<e;l++){let e=this.spot(n,r,i,t,a,o,1.1),l=s(e??new V);e&&c.push(l)}return c};if(this.scatter(e,[o.bush],d(s.bushes,16.5,80,1.5,e=>{let t=.7+i()*1.1;return{p:e,size:new V(t,t*(.75+i()*.4),t),yaw:i()*6.283,tone:.75+i()*.4}}),!0,!0),o.bloom){let t=d(Math.round(s.blooms*this.quality.grass),4.6,46,1.4,e=>({p:e,size:c(.7+i()*.6),yaw:i()*6.283,tone:.85+i()*.3})).filter(({p:e})=>{let t=Math.abs(e.x-this.field.row(e.z).pos.x);return(t<9.8||t>16.5)&&this.field.noise(e.x/19+40,e.z/19)>-.02});this.scatter(e,[o.bloom],t,!1,!0)}o.agave&&this.scatter(e,[o.agave],d(s.agaves,5.5,70,1.4,e=>({p:e,size:c(.7+i()*.75),yaw:i()*6.283,tone:.85+i()*.3})),!0,!0),o.rocks.forEach(t=>{this.scatter(e,[{geometry:t,material:o.rockMaterial}],d(Math.ceil(s.rocks/3),16.5,85,1.5,e=>{let t=i()>.86?2.6:1,n=(.35+i()*i()*1.5)*t;return e.y-=n*.12,{p:e,size:new V(n,n*(.7+i()*.5),n),yaw:i()*6.283,tone:.82+i()*.3,tilt:(i()-.5)*.4}}),!0)}),s.fence&&a%3!=1&&this.addFence(e,n,r)}addFence(e,t,n){let r=[];for(let e=t;e<n-3;e+=3.96){if(Math.sin(e*12.7)>.93)continue;this.track.frameAt(e+1.98,this.frame);let t=this.frame.pos.clone().addScaledVector(this.frame.right,-17.6);t.y=this.field.height(t.x,t.z)-.05,this.pads.some(e=>Math.hypot(t.x-e.x,t.z-e.z)<e.r+1)||r.push({p:t,size:new V(1,1,1),yaw:Math.atan2(this.frame.tan.x,this.frame.tan.z),tone:.9+.2*Math.abs(Math.sin(e))})}this.scatter(e,hf(`fence`),r,!0,!0)}addLighthouse(e,t){this.track.frameAt(t,this.frame);let n=this.seaSide*62,r=this.plant(e,`lighthouse`,t,n,-this.frame.pos.y-1.9);if(this.seaSide<0&&r.rotateY(Math.PI),this.route.time===`MEDIODIA`)return;let i=pf();i.position.copy(mf(`lighthouseBeam`)),r.add(i),this.pendingSpinners.push({object:i,axis:`y`,speed:.9})}addMill(e,t){let n=this.plant(e,`mill`,t,58,-.75),r=uf(`millWheel`);r.position.copy(mf(`millWheel`)),n.add(r),this.pendingSpinners.push({object:r,axis:`x`,speed:-.6})}addViaduct(e,t){for(let n=t+yf.from+yf.span/2;n<t+yf.to;n+=yf.span)this.plant(e,`viaductSpan`,n,0,-.45);this.plant(e,`gorgeRiver`,t+(yf.from+yf.to)/2,0,-.74-yf.depth+.5)}addTelegraphLine(e,t,n,r){let i=r%2==0?1:-1,a=Math.floor((n-t)/18),o=[],s=[],c=[];for(let e=0;e<a;e++){this.track.frameAt(t+e*18,this.frame);let n=this.frame.pos.clone().addScaledVector(this.frame.right,i*F);n.y-=.8,o.push({p:n,size:new V(1,1,1),yaw:Math.atan2(this.frame.tan.x,this.frame.tan.z),tone:1,tilt:Math.sin(t+e*7.1)*.012}),s.push(n.clone().setY(n.y+6.12)),c.push(this.frame.right.clone())}this.scatter(e,hf(`telegraphPole`),o,!0);let l=[];for(let e of[-.72,-.4,.4,.72])for(let t=0;t<a-1;t++){let n=s[t].clone().addScaledVector(c[t],e),r=s[t+1].clone().addScaledVector(c[t+1],e);for(let e=0;e<6;e++)for(let t of[e,e+1]){let e=t/6,i=n.clone().lerp(r,e);i.y-=Math.sin(e*Math.PI)*.85,l.push(i)}}let u=new Xs(new K().setFromPoints(l),Mf);u.userData.ownedGeometry=!0,e.add(u)}addMilestones(e,t,n){let r=[];for(let e=t;e<n;e+=70){this.track.frameAt(e,this.frame);let t=this.frame.pos.clone().addScaledVector(this.frame.right,4.6);t.y-=.76,r.push({p:t,size:new V(1,1,1),yaw:Math.atan2(this.frame.tan.x,this.frame.tan.z)+Math.PI,tone:1})}this.scatter(e,hf(`milestone`),r,!0)}cullInside(e,t){let n=new H().makeScale(0,0,0),r=new V;e.traverse(e=>{if(!e.userData.terrain){if(e instanceof Bs){let i=!1;for(let a=0;a<e.count;a++)e.getMatrixAt(a,this.matrix),r.setFromMatrixPosition(this.matrix),t(r)&&(e.setMatrixAt(a,n),i=!0);i&&(e.instanceMatrix.needsUpdate=!0,e.boundingSphere=null)}else if(e instanceof q||e instanceof nc||e instanceof qs){let n=e.geometry;n.boundingSphere||n.computeBoundingSphere(),e.updateWorldMatrix(!0,!1),r.copy(n.boundingSphere.center).applyMatrix4(e.matrixWorld);let i=t(r);if(!i&&e instanceof qs){let a=n.getAttribute(`position`);for(let n=0;n<a.count&&!i;n++)i=t(r.fromBufferAttribute(a,n).applyMatrix4(e.matrixWorld))}i&&!e.userData.keep&&(e.visible=!1)}}})}buildFauna(e,t){let n=Bf[e];this.faunaSpec=n,this.faunaRng=t;let r=new Bs(n.kind===`BIRD`?Rf:zf,n.material,14);r.frustumCulled=!1,this.faunaUnits=Array.from({length:14},()=>({pos:new V,heading:0,turn:0,altitude:0,speed:0,phase:t()*Math.PI*2})),this.faunaSpawned=!1,this.scene.add(r),this.fauna=r}spawnFaunaUnit(e,t,n){let r=this.faunaRng,i=n?(r()*1.5-.35)*130:130*(.55+r()*.8),a=(r()*2-1)*78;e.pos.copy(this.trainFrame.pos).addScaledVector(this.trainFrame.tan,i).addScaledVector(this.trainFrame.right,a),e.heading=r()*Math.PI*2,e.turn=(r()-.5)*.42,e.altitude=t.altitude*(.55+r()*.85),e.speed=t.kind===`BIRD`?15+r()*14:1.5+r()*2.5}updateFauna(e,t){if(!this.fauna||!this.faunaSpec)return;let n=this.faunaSpec,r=n.size;if(this.track.frameAt(e,this.trainFrame),!this.faunaSpawned){for(let e of this.faunaUnits)this.spawnFaunaUnit(e,n,!0);this.faunaSpawned=!0}let i=this.trainFrame.pos.y;for(let e=0;e<this.faunaUnits.length;e++){let a=this.faunaUnits[e];if(a.phase+=t*I*Math.PI*2,a.heading+=(a.turn+Math.sin(a.phase*.11)*.16)*t,a.pos.x+=Math.sin(a.heading)*a.speed*t,a.pos.z+=Math.cos(a.heading)*a.speed*t,this.tmpVec.copy(a.pos).sub(this.trainFrame.pos),this.tmpVec.y=0,this.tmpVec.lengthSq()>62500&&this.spawnFaunaUnit(a,n,!1),this.posVec.copy(a.pos),this.quat.setFromAxisAngle(Of,a.heading),n.kind===`BIRD`){this.posVec.y=i+a.altitude+Math.sin(a.phase*.22)*1.6;let e=.45+Math.abs(Math.sin(a.phase))*.75;this.scaleVec.set(r,r*e,r)}else{let e=Math.abs(Math.sin(a.phase*.5));this.posVec.y=i-.45+e*.85,this.scaleVec.set(r,r*(1+e*.12),r)}this.matrix.compose(this.posVec,this.quat,this.scaleVec),this.fauna.setMatrixAt(e,this.matrix)}this.fauna.instanceMatrix.needsUpdate=!0}buildMotes(e){let t=e.biome===`PARAMO`,n=t?2400:e.biome===`DESIERTO`?500:420,r=qu(this.seed+8),i=new Float32Array(n*3);for(let e=0;e<i.length;e++)i[e]=r();let a=new K;a.setAttribute(`position`,new W(i,3));let o=new ci({transparent:!0,depthWrite:!1,uniforms:{...Cu,uCenter:{value:new V},uBox:{value:t?new V(70,34,70):new V(46,13,46)},uFall:{value:t?3.1:.12},uSnow:{value:+!!t}},vertexShader:`
        uniform vec3 uCenter; uniform vec3 uBox; uniform float uFall; uniform float uSnow; uniform vec4 uAtmoMisc;
        varying float vA; varying vec3 vRel;
        void main() {
          float t = uAtmoMisc.z; vec3 seed = position * uBox;
          vec3 p = seed + vec3(t * (1.2 + position.y) + sin(t * 0.7 + position.x * 40.0) * 0.8, -t * uFall * (0.7 + position.x * 0.6), sin(t * 0.5 + position.z * 30.0));
          vec3 rel = mod(p - uCenter + uBox * 0.5, uBox) - uBox * 0.5;
          vec3 w = uCenter + rel; w.y += uBox.y * 0.32;
          vRel = w - cameraPosition; float d = length(vRel);
          vec3 e = abs(rel) / uBox * 2.0;
          vA = (1.0 - smoothstep(0.75, 1.0, max(e.x, e.z))) * smoothstep(2.6, 5.0, d) * (0.4 + 0.6 * position.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
          gl_PointSize = clamp((uSnow > 0.5 ? 62.0 : 26.0) * (0.6 + position.x) / d, 1.0, 16.0);
        }`,fragmentShader:`${Tu}
        uniform float uSnow; varying float vA; varying vec3 vRel;
        void main() {
          float a = smoothstep(0.5, 0.08, length(gl_PointCoord - 0.5)) * vA;
          float s = pow(max(dot(normalize(vRel), uAtmoSun), 0.0), 7.0);
          vec3 c = uSnow > 0.5 ? uAmbSky * 1.5 + uAtmoSunColor * (0.4 + s) : uAtmoSunColor * (0.35 + s * 2.6);
          gl_FragColor = vec4(c, a * (uSnow > 0.5 ? 0.85 : 0.1 + s * 0.75));
        }`});this.motes=new nc(a,o),this.motes.frustumCulled=!1,this.motes.renderOrder=3,this.scene.add(this.motes)}buildGuinos(e,t){if(!lf())return;let n=new vs;if(e===`VALLE`||e===`SIERRA`||e===`DESIERTO`){this.track.ensureReach(1260),this.track.frameAt(140*(2.4+t()*3),this.frame);let e=uf(`balloon`);e.position.copy(this.frame.pos).addScaledVector(this.frame.right,(t()<.5?-1:1)*(70+t()*70)),e.position.y+=78,e.traverse(e=>{e.castShadow=!1}),n.add(e),this.balloon=e}if(e===`COSTA`){this.track.ensureReach(1400),this.track.frameAt(140*(4+t()*4),this.frame);let e=uf(`ship`);e.position.copy(this.frame.pos).addScaledVector(this.frame.right,this.seaSide*190),e.position.y=-1.5,e.rotation.y=Math.atan2(this.frame.tan.x,this.frame.tan.z)+.5,n.add(e)}n.children.length&&(this.scene.add(n),this.landmarks=n)}clearGuinos(){this.landmarks&&this.scene.remove(this.landmarks),this.landmarks=null,this.balloon=null}plant(e,t,n,r,i){this.track.frameAt(n,this.frame);let a=uf(t);return a.position.copy(this.frame.pos).addScaledVector(this.frame.right,r),a.position.y+=i,this.basis.makeBasis(this.frame.right,this.frame.up,this.frame.tan.clone().negate()),a.quaternion.setFromRotationMatrix(this.basis),e.add(a),a}buildTunnel(){let e=kf+Af/2;this.track.ensureReach(e+40),this.track.frameAt(e,this.frame);let t=new vs;t.position.copy(this.frame.pos),this.basis.makeBasis(this.frame.right,this.frame.up,this.frame.tan.clone().negate()),t.quaternion.setFromRotationMatrix(this.basis);let n=new q(new Fc(4.6,4.6,Af,28,12,!0),Nf);n.rotation.x=Math.PI/2,n.userData.ownedGeometry=!0,t.add(n);let r=new Bs(new El(.13,10,8),Ff,10);r.userData.ownedGeometry=!0;for(let e=0;e<10;e++)r.setMatrixAt(e,this.matrix.makeTranslation(e%2?3.4:-3.4,2.5,(e-4.5)*3.7));if(t.add(r),lf()){let e=uf(`tunnelHill`);e.position.y=-.75,e.traverse(e=>{e instanceof q&&e.material.metalness===0&&(e.material=Pf)}),t.add(e)}this.scene.add(t),this.tunnel=t}clearTunnel(){this.tunnel&&=(this.scene.remove(this.tunnel),this.tunnel.traverse(e=>{e.userData.ownedGeometry&&e.geometry.dispose()}),null)}tunnelFactor(e){let t=R.smoothstep(e,kf-5,kf+7),n=1-R.smoothstep(e,kf+Af-7,kf+Af+5);return Math.min(t,n)}clear(){for(let e of[...this.chunks.values()])this.dropChunk(e);this.tiles.clear(),this.grass.clear(),this.motes&&(this.scene.remove(this.motes),this.motes.geometry.dispose(),this.motes.material.dispose()),this.motes=null,this.fauna&&(this.scene.remove(this.fauna),this.fauna.dispose()),this.fauna=null,this.faunaUnits=[],this.faunaSpec=null,this.clearGuinos(),this.clearTunnel()}},Hf=new URL(`tren-carga-3xSXQznt.json`,import.meta.url).href,Uf=13,Wf=.36,Gf=new X({color:`#4b4034`,roughness:1}),Kf=Lu(new X({color:`#8a857b`,roughness:.95}),`stone`,{scale:.3}),qf=new X({color:`#7a5b45`,roughness:.85}),Jf=new X({color:`#ffd9a0`,emissive:`#c98a30`,emissiveIntensity:1.8,roughness:.5});function Yf(){let e=[new Fc(.16,.24,3.4,6).translate(0,1.7,0)];for(let t=0;t<4;t++){let n=new Fc(.06,.09,1.7,5);n.translate(0,.85,0),n.rotateZ(.9-t%2*1.8),n.rotateY(t/4*Math.PI*2),n.translate(0,2.3,0),e.push(n)}return yu(e,!1)??e[0]}var Xf=Yf();function Zf(e){return Math.round(e/140)%2==0?1:-1}function Qf(e){let t=R.clamp(e,0,1),n=R.smoothstep(t,0,Wf),r=1-R.smoothstep(t,.64,1);return Uf*Math.min(n,r)}var $f=class{scene;track;frame=nd();basis=new H;group=null;owned=[];lantern=null;startDistance=0;side=1;active=!1;elapsed=0;grey=0;constructor(e,t){this.scene=e,this.track=t}isActive(){return this.active}greyAmount(){return this.grey}offsetFor(e){if(!this.active)return 0;let t=(e-this.startDistance)/140;return this.side*Qf(t)}slopeFor(e){return this.offsetFor(e+.5)-this.offsetFor(e-.5)}begin(e,t){this.clear(),this.startDistance=e,this.side=t>=0?1:-1,this.active=!0,this.grey=1,this.elapsed=0,this.build()}end(){this.active=!1}update(e){if(this.elapsed+=e,this.active||(this.grey=Math.max(0,this.grey-e/2),this.grey===0&&this.group&&this.clear()),this.lantern){let e=.55+.45*Math.sin(this.elapsed*7.3)*Math.sin(this.elapsed*2.1);this.lantern.material.emissiveIntensity=Math.max(.15,e*2)}}build(){let e=new vs,t=[],n=td(this.track,this.startDistance,this.startDistance+140,e=>this.side*Qf((e-this.startDistance)/140),-.02,1.95);e.add(...n.meshes,n.sleepers),t.push(...n.meshes.map(e=>e.geometry));let r=new H,i=new nn,a=new V,o=new Bs(Xf,Gf,14);for(let e=0;e<14;e++){let t=.1+e/14*.85,n=this.startDistance+t*140;this.track.frameAt(n,this.frame);let s=this.side*(Qf(t)+7+e%4*3.5),c=this.frame.pos.clone().addScaledVector(this.frame.right,s);i.setFromAxisAngle(new V(0,1,0),e*1.7),r.compose(c.setY(c.y-.7),i,a.setScalar(.8+e%3*.3)),o.setMatrixAt(e,r)}o.instanceMatrix.needsUpdate=!0,e.add(o);let s=new vs,c=this.startDistance+70;this.track.frameAt(c,this.frame),s.position.copy(this.frame.pos).addScaledVector(this.frame.right,this.side*(Qf(.5)+4.2)),s.position.y-=.7,this.basis.makeBasis(this.frame.right,this.frame.up,this.frame.tan.clone().negate()),s.quaternion.setFromRotationMatrix(this.basis);let l=new q(new ei(3.4,.7,17),Kf);l.position.y=.35;let u=new q(new Fc(.08,.1,3.1,6),qf);u.position.set(-1.1,2.25,0);let d=new q(new ei(.4,.5,.4),Jf);d.position.set(-1.1,3.9,0);let f=new q(new Ic(.36,.3,4),qf);f.position.set(-1.1,4.25,0),s.add(l,u,d,f),t.push(l.geometry,u.geometry,d.geometry,f.geometry),this.lantern=d,e.add(s),e.traverse(e=>{e instanceof q&&(e.receiveShadow=!0)}),this.scene.add(e),this.group=e,this.owned=t}clear(){if(this.group){this.scene.remove(this.group);for(let e of this.owned)e.dispose();this.group.traverse(e=>{e instanceof Bs&&e.dispose()})}this.group=null,this.owned=[],this.lantern=null}dispose(){this.active=!1,this.grey=0,this.clear()}},ep=60,tp=160,np=90,rp=210,ip=400,ap=[`boxcar`,`gondola`,`tank`],op=4.8,sp=4.3,cp=12.899999999999999,lp=20.9,up=9.2,dp={paint:Lu(new X({vertexColors:!0,roughness:.62,metalness:0}),`paint`,{scale:.45}),metal:Lu(new X({vertexColors:!0,roughness:.38,metalness:.75}),`metal`,{scale:.6}),lamp:new X({vertexColors:!0,emissive:`#ffd98a`,emissiveIntensity:2.2})},fp=null,pp=null,mp=null;function hp(){return mp??=fetch(Hf).then(async e=>{if(!e.ok)throw Error(`Tren de carga: HTTP ${e.status}`);let t=await e.json(),n={};for(let[e,r]of Object.entries(t.pieces))n[e]=r.map(e=>{let t=new K;return t.setAttribute(`position`,new G(e.position,3)),t.setAttribute(`normal`,new G(e.normal,3)),t.setAttribute(`color`,new G(e.color,3)),t.setIndex(e.index),t.computeBoundingSphere(),{kind:e.kind,geometry:t}});fp=n,pp=t}).catch(e=>{throw mp=null,e})}var gp=class{scene;track;onHorn;frame=nd();basis=new H;matrix=new H;quat=new nn;scale=new V(1,1,1);position=new V;spin=new H;flip=new H().makeRotationY(Math.PI);offset=new H;stack=new V;events=[];group=null;owned=[];loco=null;tender=null;drivers=[];ponies=[];rods=[];wagons=new Map;headDistance=0;travelled=0;side=1;suppressed=!1;wagonCount=10;rng=qu(1);constructor(e,t,n){this.scene=e,this.track=t,this.onHorn=n,hp()}setSuppressed(e){this.suppressed=e}chimney(){return this.loco?this.loco.localToWorld(this.stack.set(0,4.5,-3.1)):null}isVisible(){return this.group!==null}reset(e,t,n=2){this.despawn();let r=qu(e+55021);this.rng=qu(e+77003);let i=[];for(let e=n;e<Math.max(n+1,t-2);e++)i.push(e);for(let e=i.length-1;e>0;e--){let t=Math.floor(r()*(e+1));[i[e],i[t]]=[i[t],i[e]]}this.events=i.slice(0,2).map(e=>({distance:e*140+8+r()*24,fromLeft:r()<.5,fired:!1})).sort((e,t)=>e.distance-t.distance)}update(e,t){if(this.group)this.headDistance-=26*t,this.travelled+=26*t,this.headDistance+lp+(this.wagonCount-1)*up+sp<e-np?this.despawn():this.layout();else if(!this.suppressed&&pp){for(let t of this.events)if(!(t.fired||e<t.distance-ep)){if(e>t.distance)t.fired=!0;else{t.fired=!0,this.spawn(t);break}}}}spawn(e){if(!fp||!pp)return;this.side=-Zf(e.distance),this.headDistance=e.distance+tp,this.travelled=0,this.wagonCount=10;let t=new vs;t.name=`Tren de carga · Blender 4.5`;let n=e=>{let n=new vs;for(let{kind:t,geometry:r}of fp[e])n.add(new q(r,dp[t]));return t.add(n),n};this.loco=n(`loco`),this.tender=n(`tender`);let r=(e,t,n)=>fp[e].map(({kind:e,geometry:r})=>{let i=new Bs(r,dp[e],t);return i.frustumCulled=!1,n.add(i),i});this.drivers=r(`driver`,pp.drivers.length,this.loco),this.ponies=r(`pony`,pp.ponies.length,this.loco),this.rods=[`rodL`,`rodR`].map(e=>{let t=new vs;for(let{kind:n,geometry:r}of fp[e])t.add(new q(r,dp[n]));return this.loco.add(t),{mesh:t,phase:e===`rodL`?Math.PI/2:0}});let i=new Map;for(let e=0;e<this.wagonCount;e++){let t=ap[Math.floor(this.rng()*ap.length)];i.has(t)||i.set(t,[]),i.get(t).push(e)}this.wagons.clear();let a=new U;for(let[e,n]of i){let i=r(e,n.length,t);for(let e=0;e<n.length;e++){let t=.78+this.rng()*.32;a.setRGB(t,t*(.95+this.rng()*.08),t*(.92+this.rng()*.1));for(let t of i)t.setColorAt(e,t.material===dp.paint?a:new U(1,1,1))}for(let e of i)e.instanceColor&&(e.instanceColor.needsUpdate=!0);this.wagons.set(e,{meshes:i,slots:n})}let o=this.buildParallelTrack(e.distance);t.add(...o.meshes,o.sleepers),this.owned=o.meshes.map(e=>e.geometry),t.traverse(e=>{e instanceof q&&(e.castShadow=e.receiveShadow=!0)});for(let e of o.meshes)e.castShadow=!1;this.scene.add(t),this.group=t,this.layout(),this.onHorn(e.fromLeft,ge)}buildParallelTrack(e){let t=Math.max(0,e-rp),n=e+ip;return td(this.track,t,n,()=>this.side*13,-.42)}poseAt(e,t){return this.track.frameAt(e,this.frame),this.position.copy(this.frame.pos).addScaledVector(this.frame.right,this.side*13),this.position.y-=.42,this.basis.makeBasis(this.frame.right,this.frame.up,this.frame.tan.clone().negate()),this.quat.setFromRotationMatrix(this.basis),t.compose(this.position,this.quat,this.scale)}layout(){if(!this.loco||!this.tender||!pp)return;this.poseAt(this.headDistance+op,this.matrix).decompose(this.loco.position,this.loco.quaternion,this.loco.scale),this.poseAt(this.headDistance+cp,this.matrix).decompose(this.tender.position,this.tender.quaternion,this.tender.scale);let e=this.travelled/pp.driverRadius,t=this.travelled/pp.ponyRadius,n=(e,t,n,r)=>{t.forEach(([t,i,a],o)=>{let s=t<0,c=s?-(n+(r?Math.PI/2:0)):n;this.matrix.makeTranslation(t,i,a),s&&this.matrix.multiply(this.flip),this.matrix.multiply(this.spin.makeRotationX(c));for(let t of e)t.setMatrixAt(o,this.matrix)});for(let t of e)t.instanceMatrix.needsUpdate=!0};n(this.drivers,pp.drivers,e,!0),n(this.ponies,pp.ponies,t,!1);for(let{mesh:t,phase:n}of this.rods){let r=e+n;t.position.set(0,pp.crank*Math.cos(r),pp.crank*Math.sin(r))}for(let{meshes:e,slots:t}of this.wagons.values()){t.forEach((t,n)=>{this.poseAt(this.headDistance+lp+t*up,this.offset);for(let t of e)t.setMatrixAt(n,this.offset)});for(let t of e)t.instanceMatrix.needsUpdate=!0}}despawn(){if(this.group){this.scene.remove(this.group);for(let e of this.owned)e.dispose();this.group.traverse(e=>{e instanceof Bs&&e.dispose()})}this.owned=[],this.group=null,this.loco=this.tender=null,this.drivers=[],this.ponies=[],this.rods=[],this.wagons.clear()}dispose(){this.despawn(),this.events=[]}},_p=new X({color:`#3d4247`,roughness:.7,metalness:.35}),vp=new X({color:`#b8bcc4`,roughness:.45,metalness:.6}),yp=new X({color:`#c62f28`,roughness:.65}),bp=new X({color:`#2a2d30`,roughness:.5}),xp=new X({color:`#38d17c`,emissive:`#1fa85c`,emissiveIntensity:7,roughness:.3}),Sp=new X({color:`#e04545`,emissive:`#a81f1f`,emissiveIntensity:7,roughness:.3}),Cp=new X({color:`#e8b53a`,emissive:`#7a5c10`,emissiveIntensity:.5,roughness:.6,side:2});function wp(e){let t=new Fc(.07,.09,e,8).translate(0,e/2,0);return yu([t,new Fc(.26,.32,.28,10).translate(0,.14,0)],!1)??t}var Tp=wp(3.1),Ep=wp(4.2),Dp=new Pc(.52,20),Op=new ei(1.5,.2,.06).translate(.68,0,0),kp=new El(.15,10,8),Ap=new ei(.11,.13,5.6),jp=class{scene;track;frame=nd();basis=new H;segments=new Map;constructor(e,t){this.scene=e,this.track=t}reset(){for(let e of this.segments.values())this.disposeSegment(e);this.segments.clear()}setResult(e,t){let n=this.segments.get(e);n&&(n.result=t)}update(e,t){let n=Math.floor(e/140);for(let e=n;e<n+3;e++)e>=0&&!this.segments.has(e)&&this.build(e);for(let[n,r]of this.segments)(n+1)*140<e-200?(this.disposeSegment(r),this.segments.delete(n)):this.animate(r,t)}animate(e,t){let n=+(e.result===`correct`),r=e.result===`correct`?-Math.PI/4:0,i=1-Math.exp(-7*t);e.bladeAlign+=(n-e.bladeAlign)*i,e.armAngle+=(r-e.armAngle)*i;let a=.42*(1-e.bladeAlign);e.blades[0].position.x=-j/2+.16+a,e.blades[1].position.x=j/2-.16-a,e.arm.rotation.z=e.armAngle,e.lamp.material=e.result===`correct`?xp:e.result===`wrong`?Sp:bp,e.disc.visible=e.result===`pending`}placeOnTrack(e,t,n){this.track.frameAt(t,this.frame),e.position.copy(this.frame.pos).addScaledVector(this.frame.right,n),e.position.y-=.3,this.basis.makeBasis(this.frame.right,this.frame.up,this.frame.tan.clone().negate()),e.quaternion.setFromRotationMatrix(this.basis)}build(e){let t=new vs,n=(e+1)*140,r=new vs;r.add(lf()?uf(`advanceMast`):new q(Tp,_p));let i=lf()?uf(`advanceDisc`):new q(Dp,Cp);i.position.set(0,2.45,.15),r.add(i),this.placeOnTrack(r,e*140+40,3.4),t.add(r);let a=new vs;a.add(lf()?uf(`semaphoreMast`):new q(Ep,_p));let o=new rr;o.position.set(0,3.6,.09),o.add(lf()?uf(`semaphoreArm`):new q(Op,yp)),a.add(o);let s=new q(kp,bp);s.position.set(-.19,3.28,.16),a.add(s),this.placeOnTrack(a,n-6,3.4),t.add(a);let c=new vs,l=[new rr,new rr];for(let e of l){let t=new q(Ap,vp);t.position.y=.07,e.add(t),c.add(e)}this.placeOnTrack(c,n,0),c.position.y+=.24,t.add(c),this.scene.add(t),this.segments.set(e,{index:e,group:t,blades:l,arm:o,lamp:s,disc:i,result:`pending`,bladeAlign:0,armAngle:0})}disposeSegment(e){this.scene.remove(e.group)}},Mp=1400,Np=46,Pp=34,Fp=58,Ip=14;function Lp(){let e=document.createElement(`canvas`);e.width=e.height=32;let t=e.getContext(`2d`),n=t.createLinearGradient(0,0,0,32);return n.addColorStop(0,`rgba(200,220,240,0)`),n.addColorStop(.35,`rgba(215,232,248,.9)`),n.addColorStop(.75,`rgba(215,232,248,.9)`),n.addColorStop(1,`rgba(200,220,240,0)`),t.fillStyle=n,t.fillRect(15,1,2,30),new ic(e)}function Rp(e,t){let n=[],r=t+(e()-.5)*2.6,i=150+e()*110,a=Math.cos(r)*i,o=Math.sin(r)*i,s=74+e()*34,c=s,l=9+Math.floor(e()*5);for(let t=0;t<=l;t++)n.push(new V(a,c,o)),c-=s/l*(.75+e()*.5),a+=(e()-.5)*16,o+=(e()-.5)*16;return n}var zp=class{scene;rain;rainMaterial;flashLight=new Zl(`#cfe0ff`,0);bolt;boltMaterial;intensity=0;flash=0;flashPeak=0;elapsed=0;rng=Math.random;constructor(e){this.scene=e;let t=new Float32Array(Mp*3);for(let e=0;e<Mp;e++)t[e*3]=(Math.random()-.5)*Np*2,t[e*3+1]=Math.random()*Pp,t[e*3+2]=(Math.random()-.5)*Np*2;let n=new K;n.setAttribute(`position`,new W(t,3)),this.rainMaterial=new Zs({map:Lp(),color:`#c6d8ec`,size:.5,transparent:!0,opacity:0,depthWrite:!1,sizeAttenuation:!0}),this.rain=new nc(n,this.rainMaterial),this.rain.frustumCulled=!1,this.rain.visible=!1,this.boltMaterial=new Cr({color:`#eaf2ff`,transparent:!0,opacity:0,depthWrite:!1,blending:2,fog:!1}),this.bolt=new q(new K,this.boltMaterial),this.bolt.frustumCulled=!1,this.bolt.visible=!1,this.scene.add(this.rain,this.flashLight,this.bolt)}setIntensity(e){this.intensity=R.clamp(e,0,1)}strike(e,t,n){if(this.intensity<=.05)return;this.flashPeak=.35+e*.65,this.flash=1;let r=Math.atan2(n.x,n.z),i=Rp(this.rng,r).map(e=>e.add(t)),a=new pc(i,!1,`catmullrom`,0);this.bolt.geometry.dispose(),this.bolt.geometry=new Dl(a,i.length*2,1.7,5,!1),this.bolt.visible=!0}level(){return this.intensity}flashLevel(){return this.flashLight.intensity*.55}update(e,t){this.elapsed+=e;let n=this.intensity>.02;if(this.rain.visible=n,!n){this.flashLight.intensity=0,this.bolt.visible=!1;return}this.rain.position.copy(t);let r=this.rain.geometry.getAttribute(`position`);for(let t=0;t<r.count;t++){let n=r.getY(t)-Fp*e,i=r.getX(t)+Ip*e;n<-6&&(n+=40,i=(this.rng()-.5)*Np*2,r.setZ(t,(this.rng()-.5)*Np*2)),i>Np&&(i-=92),r.setY(t,n),r.setX(t,i)}if(r.needsUpdate=!0,this.rainMaterial.opacity=.8*this.intensity,this.flash>0){this.flash=Math.max(0,this.flash-e*2.6);let t=this.flash>.62?1:.45+.55*Math.abs(Math.sin(this.flash*26)),n=this.flash*this.flash*this.flashPeak*t*this.intensity;this.flashLight.intensity=n*2.4,this.boltMaterial.opacity=Math.min(1,n*2.4),this.bolt.visible=this.boltMaterial.opacity>.02}else this.flashLight.intensity=0,this.bolt.visible=!1}dispose(){this.scene.remove(this.rain,this.flashLight,this.bolt),this.rain.geometry.dispose(),this.rainMaterial.map?.dispose(),this.rainMaterial.dispose(),this.bolt.geometry.dispose(),this.boltMaterial.dispose(),this.intensity=0,this.flash=0}},Bp=mu(`41 Rain.mp3`),Vp=[{url:mu(`03 Thunder Clap.mp3`),onset:1.16,strength:1},{url:mu(`04 Thunder Clap.mp3`),onset:.96,strength:1},{url:mu(`05 Thunder Clap.mp3`),onset:.86,strength:.84}],Hp=.35,Up=2,Wp=.4,Gp=3.2,Kp=class{rain=new Audio(Bp);pool=Vp.map(e=>({spec:e,audio:new Audio(e.url)}));live=[];masterVolume=.8;level=0;active=!1;untilNextClap=0;constructor(){this.rain.loop=!0,this.rain.preload=`auto`,this.rain.volume=0;for(let e of this.pool)e.audio.preload=`auto`}preload(){this.rain.load();for(let e of this.pool)e.audio.load()}setVolume(e){this.masterVolume=Math.max(0,Math.min(1,e))}start(){this.active=!0,this.untilNextClap=Wp,this.rain.readyState>=1&&this.rain.duration>0&&(this.rain.currentTime=Math.random()*Math.max(0,this.rain.duration-5)),this.rain.play().catch(()=>{})}stop(){this.active=!1}launchClap(){let e=this.pool[Math.floor(Math.random()*this.pool.length)],t=e.audio.cloneNode();t.volume=this.masterVolume*this.level,t.play().catch(()=>{}),this.live.push({audio:t,onset:e.spec.onset,strength:e.spec.strength,flashed:!1})}update(e){let t=+!!this.active,n=this.active?e/Hp:e/Up;this.level=t>this.level?Math.min(t,this.level+n):Math.max(t,this.level-n),this.rain.volume=this.masterVolume*this.level*.7,this.level===0&&!this.rain.paused&&this.rain.pause(),this.active&&(this.untilNextClap-=e,this.untilNextClap<=0&&(this.launchClap(),this.untilNextClap=Gp+Math.random()*3.3));let r=0;for(let e of this.live)e.audio.volume=this.masterVolume*Math.max(this.level,0),!e.flashed&&e.audio.currentTime>=e.onset&&(e.flashed=!0,r=Math.max(r,e.strength));return this.live=this.live.filter(e=>{let t=e.audio.ended||this.level===0&&e.flashed;return t&&e.audio.pause(),!t}),r}dispose(){this.active=!1,this.level=0,this.rain.pause();for(let e of this.live)e.audio.pause();this.live=[]}},qp=mu(`fireworks.mp3`),Jp=1,Yp=[[.46,.27],[1.66,.31],[2.14,.17],[3.38,.31],[5,.53],[6.44,.27],[7.26,.21],[8.7,.31],[10.12,.47],[11.4,.53],[12.8,.44],[13.12,.36],[14.72,.42],[16.06,.5],[17.66,.31],[18.06,.57],[18.96,.38],[19.4,.47],[20.28,.2],[20.94,.34],[21.96,.53],[22.76,.56],[23.5,.21],[24.34,1],[25.22,.41],[25.58,.49],[36.9,.17],[40.5,.72],[41.84,.28],[44.94,.35],[45.32,.57],[45.84,.41],[46.18,.26],[60.4,.13],[63.88,.37],[64.16,.31],[64.82,.17],[67.08,.24],[67.4,.26],[67.86,.27],[68.64,.28],[70.66,.35],[71.06,.43],[71.32,.16],[72.1,.26],[74.22,.12],[75.56,.3],[76.06,.3],[76.5,.4],[77.68,.4],[79.3,.23],[79.96,.23],[80.18,.17],[81.28,.33],[81.8,.24],[82.74,.23],[84.04,.18],[85.02,.22],[85.88,.26],[86.46,.13],[86.84,.82],[87.44,.82],[88.12,.71],[89.2,.9],[89.68,.67],[90.4,.57],[90.8,.84],[92.04,.14],[92.54,1],[93.32,.74],[93.64,.98],[95.2,.71],[95.96,.84],[96.26,.98],[96.54,.82],[97.92,.96],[98.76,.78],[99.28,.87],[100.72,1],[102.62,1],[105.08,1],[105.42,1],[108.14,1],[108.62,1]];function Xp(e){return 1.15+e*1.85}var Zp=class{audio=new Audio(qp);masterVolume=.8;next=0;active=!1;constructor(){this.audio.preload=`auto`,this.audio.volume=0}preload(){this.audio.load()}setVolume(e){this.masterVolume=Math.max(0,Math.min(1,e)),this.active&&(this.audio.volume=this.masterVolume*Jp)}start(){this.active=!0,this.next=0,this.audio.currentTime=0,this.audio.volume=this.masterVolume*Jp,this.audio.play().catch(()=>{})}pause(){this.active&&this.audio.pause()}resume(){this.active&&this.audio.play().catch(()=>{})}stop(){this.active=!1,this.audio.pause(),this.audio.currentTime=0,this.next=0}update(){if(!this.active||this.audio.paused)return[];let e=this.audio.currentTime,t=[];for(;this.next<Yp.length;){let[n,r]=Yp[this.next];if(e+Xp(r)<n)break;this.next+=1,n-e>-.4&&t.push({delay:Math.max(0,n-e),strength:r})}return t}},Qp=2200,$p=9.2,em=[[1,.32,.22],[1,.74,.24],[.36,1,.46],[.35,.62,1],[.78,.42,1],[1,.45,.78],[.55,.95,1]],tm=`
  attribute float aSize;
  attribute float aOpacity;
  attribute vec3 aColor;
  uniform float uScale;
  varying vec3 vColor;
  varying float vOpacity;
  void main() {
    vColor = aColor;
    vOpacity = aOpacity;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // Misma atenuación que PointsMaterial (tamaño · media altura del buffer /
    // profundidad), con tope para que una brasa cercana no llene la pantalla.
    gl_PointSize = clamp(aSize * uScale / max(1.0, -mv.z), 1.0, 96.0);
    gl_Position = projectionMatrix * mv;
  }
`,nm=`
  varying vec3 vColor;
  varying float vOpacity;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (d > 1.0) discard;
    // Halo suave más núcleo blanco: la brasa quema de más en el centro.
    float glow = pow(1.0 - d, 2.6);
    float core = pow(1.0 - d, 14.0);
    // El ACES de la escena DESATURA todo lo que pasa de 1, y como las chispas se
    // suman unas sobre otras, pasarse de brillo volvía las siete bombas la misma
    // mancha blanca. El pico se queda rozando 1 y el núcleo se refuerza con el PROPIO
    // color: así el verde es verde y el rojo, rojo.
    gl_FragColor = vec4((vColor * glow * 1.15 + vColor * core * 0.8 + vec3(core * 0.22)) * vOpacity, 1.0);
    // Sin estos dos chunks el material crudo se salta el tone mapping y la conversión
    // a sRGB del renderer, y los fuegos quedan planos y apagados junto al resto.
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,rm=class{parent;geometry=new K;material;points;pos=new Float32Array(Qp*3);col=new Float32Array(Qp*3);size=new Float32Array(Qp);alpha=new Float32Array(Qp);vel=new Float32Array(Qp*3);base=new Float32Array(Qp*3);age=new Float32Array(Qp);life=new Float32Array(Qp);seed=new Float32Array(Qp);drag=new Float32Array(Qp);grav=new Float32Array(Qp);hot=new Float32Array(Qp);twk=new Float32Array(Qp);phase=new Float32Array(Qp);free=[];rockets=[];sinceLastBurst=99;elapsed=0;constructor(e){this.parent=e;for(let e=2199;e>=0;e--)this.free.push(e);this.geometry.setAttribute(`position`,new W(this.pos,3)),this.geometry.setAttribute(`aColor`,new W(this.col,3)),this.geometry.setAttribute(`aSize`,new W(this.size,1)),this.geometry.setAttribute(`aOpacity`,new W(this.alpha,1)),this.material=new ci({uniforms:{uScale:{value:500}},vertexShader:tm,fragmentShader:nm,transparent:!0,depthWrite:!1,blending:2,fog:!1}),this.points=new nc(this.geometry,this.material),this.points.frustumCulled=!1,this.points.renderOrder=-1,e.add(this.points),this.launch(1.9,.7),this.launch(2.4,.9)}cue(e,t){this.rockets.length>=7||this.launch(R.clamp(e,.9,3.4),R.clamp(t,0,1))}launch(e,t){let n=Math.random()<.2?`sauce`:Math.random()<.34?`crisantemo`:`peonia`,r=Math.random()<.5?-1:1,i=r*(20+Math.random()*70),a=-45-Math.random()*145,o=(76+t*66)/e+$p*e/2;this.rockets.push({x:i,y:2,z:a,vx:-r*(1+Math.random()*3),vy:o,vz:(Math.random()-.5)*4,fuse:e,emit:0,kind:n,strength:t,color:em[Math.random()*em.length|0]})}burst(e){let[t,n,r]=e.color,i=.55+.45*e.strength;this.sinceLastBurst=0;for(let t=0;t<4;t++){let n=(46-t*8)*i;this.spawn(e.x,e.y,e.z,0,0,0,.15+t*.05,n,0,0,1,1,1,.16,0,0)}if(e.kind===`sauce`){let a=Math.round(100*i);for(let o=0;o<a;o++){let[a,o,s]=im(),c=(9+Math.random()*5)*i;this.spawn(e.x,e.y,e.z,a*c,o*c*.8+3,s*c,2.9+Math.random()*1.4,4+Math.random()*1.4,.75,5.5,t,n,r,.22,0,Math.random()*6.283)}return}let a=e.kind===`crisantemo`,o=(a?30:24)*(.78+.32*e.strength),s=Math.round((a?190:150)*i);for(let i=0;i<s;i++){let[i,s,c]=im(),l=o*(.88+Math.random()*.24),u=a||Math.random()<.55?22+Math.random()*16:0;this.spawn(e.x,e.y,e.z,i*l,s*l,c*l,2.1+Math.random()*1.3,3+Math.random()*1.6,1.25,7,t,n,r,.2,u,Math.random()*6.283)}}update(e){this.elapsed+=e,this.sinceLastBurst+=e,this.material.uniforms.uScale.value=window.innerHeight*Math.min(window.devicePixelRatio||1,2)*.5,this.sinceLastBurst>3&&this.rockets.length===0&&this.launch(1.6+Math.random()*1.2,.45+Math.random()*.3);for(let t=this.rockets.length-1;t>=0;t--){let n=this.rockets[t];n.fuse-=e,n.vy-=$p*e;let r=Math.max(0,1-.25*e);for(n.vx*=r,n.vy*=r,n.vz*=r,n.x+=n.vx*e,n.y+=n.vy*e,n.z+=n.vz*e,n.emit-=e;n.emit<=0;)n.emit+=.022,this.spawn(n.x+(Math.random()-.5)*.8,n.y,n.z+(Math.random()-.5)*.8,(Math.random()-.5)*2.2,-1-Math.random()*2,(Math.random()-.5)*2.2,.42+Math.random()*.3,2.2,2.2,2,1,.72,.3,.1,0,0);this.spawn(n.x,n.y,n.z,0,0,0,.07,6,0,0,1,.9,.62,.07,0,0),n.fuse<=0&&(this.burst(n),this.rockets.splice(t,1))}this.step(e)}step(e){for(let t=0;t<Qp;t++){if(this.life[t]<=0)continue;let n=this.age[t]+=e;if(n>=this.life[t]){this.life[t]=0,this.alpha[t]=0,this.size[t]=0,this.free.push(t);continue}let r=n/this.life[t],i=t*3,a=Math.max(0,1-this.drag[t]*e);this.vel[i+1]-=this.grav[t]*e,this.vel[i]*=a,this.vel[i+1]*=a,this.vel[i+2]*=a,this.pos[i]+=this.vel[i]*e,this.pos[i+1]+=this.vel[i+1]*e,this.pos[i+2]+=this.vel[i+2]*e;let o=this.hot[t]>0?Math.min(1,n/this.hot[t]):1;this.col[i]=1+(this.base[i]-1)*o,this.col[i+1]=1+(this.base[i+1]-1)*o,this.col[i+2]=1+(this.base[i+2]-1)*o;let s=(1-r)*(1-r*.55);if(this.twk[t]>0&&r>.3){let e=Math.sin(this.elapsed*this.twk[t]+this.phase[t]);s*=.45+.55*e*e}this.alpha[t]=s,this.size[t]=this.seed[t]*(.6+.4*(1-r))}this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.aColor.needsUpdate=!0,this.geometry.attributes.aSize.needsUpdate=!0,this.geometry.attributes.aOpacity.needsUpdate=!0}spawn(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.free.pop();if(g===void 0)return;let _=g*3;this.pos[_]=e,this.pos[_+1]=t,this.pos[_+2]=n,this.vel[_]=r,this.vel[_+1]=i,this.vel[_+2]=a,this.base[_]=u,this.base[_+1]=d,this.base[_+2]=f,this.col[_]=1,this.col[_+1]=1,this.col[_+2]=1,this.age[g]=0,this.life[g]=o,this.seed[g]=s,this.drag[g]=c,this.grav[g]=l,this.hot[g]=p,this.twk[g]=m,this.phase[g]=h,this.alpha[g]=1,this.size[g]=s}dispose(){this.parent.remove(this.points),this.geometry.dispose(),this.material.dispose()}};function im(){let e=Math.random()*2-1,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e*e);return[Math.cos(t)*n,e,Math.sin(t)*n]}var am=new URL(`terminal-DFVyzL-x.json`,import.meta.url).href,om=new V(0,1,0),sm=new X({color:`#ffe9b8`,emissive:`#ffc247`,emissiveIntensity:2.2,roughness:.4,fog:!1}),cm=new X({color:`#4a4238`,roughness:.9}),lm=new X({color:`#6d6152`,roughness:.7,metalness:.4}),um=new X({color:`#ffd97a`,emissive:`#ffb52e`,emissiveIntensity:2.6,roughness:.35});function dm(e){let t=new K;return t.setAttribute(`position`,new G(e.position,3)),t.setAttribute(`normal`,new G(e.normal,3)),t.setAttribute(`color`,new G(e.color,3)),t.setIndex(e.index),t.computeBoundingSphere(),t}var fm={stone:`stone`,stoneDark:`stone`,iron:`metal`,gold:`metal`,copper:`metal`,slate:`stone`,wood:`wood`,red:`paint`};function pm(e,t){let n=fm[e];return n?Lu(t,n,{scale:n===`stone`?.16:.4}):t}var mm=null,hm=null;function gm(){return hm??=fetch(am).then(async e=>{if(!e.ok)throw Error(`Terminal: HTTP ${e.status}`);let t=await e.json(),n=new Map;for(let e of t.materials)n.set(e.key,pm(e.key,new X({color:e.color,metalness:e.metalness,roughness:e.roughness,emissive:e.emissive,emissiveIntensity:e.emissiveIntensity,vertexColors:!0,fog:e.fog,transparent:e.opacity<1,opacity:e.opacity,side:e.doubleSide?2:0})));let r=e=>({geometry:dm(e),material:n.get(e.material)});return mm={building:t.static.map(r),spokes:t.spokes.map(e=>({spoke:e.spoke,geometry:dm(e)})),gate:t.gate.map(r),medallion:dm(t.medallion[0])},mm}).catch(e=>{throw hm=null,e})}function _m(){let e=document.createElement(`canvas`);e.width=e.height=512;let t=e.getContext(`2d`);t.fillStyle=`#1d1710`,t.fillRect(0,0,512,512);for(let e=0;e<24;e++){let n=e/24*Math.PI*2,r=(e+.55)/24*Math.PI*2;t.fillStyle=e%2==0?`#ffb03a`:`#c2452a`,t.beginPath(),t.moveTo(256,300),t.arc(256,300,250,n,r),t.closePath(),t.fill()}let n=t.createRadialGradient(256,300,10,256,300,120);n.addColorStop(0,`#fff6d0`),n.addColorStop(.55,`#ffd267`),n.addColorStop(1,`#e0842a`),t.fillStyle=n,t.beginPath(),t.arc(256,300,120,0,Math.PI*2),t.fill(),t.strokeStyle=`#231a11`,t.lineWidth=6;for(let e=0;e<12;e++){let n=e/12*Math.PI*2;t.beginPath(),t.moveTo(256,300),t.lineTo(256+Math.cos(n)*250,300+Math.sin(n)*250),t.stroke()}let r=new ic(e);return r.colorSpace=Ke,r}function vm(e){let t={C:0,D:2,E:4,F:5,G:7,A:9,B:11},n=e.slice(1),r=n===`#`?1:n===`##`?2:n===`♭`?-1:n===`♭♭`?-2:0;return((t[e[0]]+r)%12+12)%12}var ym=class{scene;track;frame=nd();basis=new H;tmpLocal=new V;building=null;arches=null;owned=[];ownedMaterials=[];ownedTextures=[];buildToken=0;onBuilt=null;medallions=null;archLit=0;fireworks=null;config=null;distance=0;constructor(e,t){this.scene=e,this.track=t,gm()}contains(e){if(!this.building)return!1;let t=this.tmpLocal.copy(e);return this.building.worldToLocal(t),Math.abs(t.x)<52&&t.z<16&&t.z>-162}footprint(){let e=this.building,t=new V(0,0,-1).applyQuaternion(e.quaternion),n=Math.hypot(t.x,t.z);return{x:e.position.x,z:e.position.z,dx:t.x/n,dz:t.z/n,half:58,length:180}}stationDistance(){return this.distance}relocate(e){this.building&&(this.distance=e,this.placeGroup(this.building,e),this.building.updateMatrixWorld(!0),this.onBuilt?.())}placeGroup(e,t){this.track.straighten(t-60),this.track.ensureReach(t+150+80),this.track.frameAt(t,this.frame);let n=this.frame.pos.clone();this.track.frameAt(t+150,this.frame);let r=this.frame.pos.clone().sub(n).normalize(),i=new V().crossVectors(r,om).normalize(),a=new V().crossVectors(i,r).normalize();e.position.copy(n),e.position.y-=.7,this.basis.makeBasis(i,a,r.clone().negate()),e.quaternion.setFromRotationMatrix(this.basis)}build(e){if(this.dispose(),this.config=e,this.distance=e.distance,!mm){let e=++this.buildToken;gm().then(()=>{e===this.buildToken&&this.config&&this.build({...this.config,distance:this.distance})});return}let t=new vs;t.name=`Estación Terminal · Blender 4.5`,this.placeGroup(t,e.distance);for(let{geometry:e,material:n}of mm.building){let r=new q(e,n);r.receiveShadow=!0,r.castShadow=!n.transparent,t.add(r)}this.buildRosettes(t,mm,e.tonicPitchClass),this.buildVitral(t),t.updateMatrixWorld(!0),this.scene.add(t),this.building=t,this.onBuilt?.()}buildRosettes(e,t,n){let r=vm(n),i=[0,2,4,5,7,9,11],a=[],o=[];for(let{spoke:e,geometry:n}of t.spokes)(i.includes(((e-r)%12+12)%12)?a:o).push(n);for(let[t,n]of[[a,sm],[o,cm]]){let r=yu(t,!1);r&&(e.add(new q(r,n)),this.owned.push(r))}}buildVitral(e){let t=new Pc(17,40),n=_m(),r=new X({map:n,emissiveMap:n,emissive:`#ffffff`,emissiveIntensity:1.5,roughness:.6,fog:!1}),i=new q(t,r);i.position.set(0,34,-149.8),e.add(i),this.owned.push(t),this.ownedMaterials.push(r),this.ownedTextures.push(n)}buildArches(e){if(!mm)return;let t=new vs,n=new H,r=new nn,i=new V(1,1,1),a=new Map;this.medallions=new Bs(mm.medallion,lm,e.length),this.medallions.frustumCulled=!1;for(let t=0;t<e.length;t++){this.track.frameAt(e[t],this.frame);let o=this.frame.pos.clone();o.y-=.7,this.basis.makeBasis(this.frame.right,this.frame.up,this.frame.tan.clone().negate()),r.setFromRotationMatrix(this.basis),n.compose(o,r,i);for(let{geometry:e,material:t}of mm.gate)a.has(t)||a.set(t,[]),a.get(t).push(e.clone().applyMatrix4(n));let s=o.clone().addScaledVector(this.frame.up,14.2);n.compose(s,r,i),this.medallions.setMatrixAt(t,n)}this.medallions.instanceMatrix.needsUpdate=!0,this.medallions.instanceColor=new Ms(new Float32Array(e.length*3).fill(.42),3);for(let[e,n]of a){let r=yu(n,!1);for(let e of n)e.dispose();r&&(t.add(new q(r,e)),this.owned.push(r))}t.add(this.medallions),this.scene.add(t),this.arches=t,this.archLit=0}lightArch(e){if(!this.medallions?.instanceColor||e>=this.medallions.count)return;let t=this.medallions.instanceColor;t.setXYZ(e,1,.72,.18),t.needsUpdate=!0,this.medallions.material=um,this.archLit=Math.max(this.archLit,e+1)}litArchCount(){return this.archLit}startGala(){this.building&&!this.fireworks&&(this.fireworks=new rm(this.building))}cueFirework(e,t){this.fireworks?.cue(e,t)}update(e){this.fireworks?.update(e)}isBuilt(){return this.building!==null&&this.config!==null}dispose(){for(let e of[this.building,this.arches])e&&(this.scene.remove(e),e.traverse(e=>{e instanceof Bs&&e.dispose()}));for(let e of this.owned)e.dispose();for(let e of this.ownedMaterials)e.dispose();for(let e of this.ownedTextures)e.dispose();this.ownedMaterials=[],this.ownedTextures=[],this.building=null,this.arches=null,this.fireworks?.dispose(),this.fireworks=null,this.medallions=null,this.owned=[],this.config=null,this.archLit=0}},bm=`
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`,xm=`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst; uniform float uThreshold;
varying vec2 vUv;
vec3 tap(vec2 o) {
  vec3 c = min(texture2D(tSrc, vUv + o * uTexel).rgb, vec3(40.0));
  if (uFirst > 0.5) {
    float l = max(c.r, max(c.g, c.b));
    c *= max(l - uThreshold, 0.0) / max(l, 1e-4);
    c /= 1.0 + l * 0.12;
  }
  return c;
}
void main() {
  vec3 c = tap(vec2(0.0)) * 4.0;
  c += tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
  gl_FragColor = vec4(c / 8.0, 1.0);
}`,Sm=`
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv + vec2(-2.0, 0.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(2.0, 0.0) * uTexel).rgb
         + texture2D(tSrc, vUv + vec2(0.0, 2.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(0.0, -2.0) * uTexel).rgb;
  c += 2.0 * (texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb
         + texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb);
  gl_FragColor = vec4(c / 12.0, 1.0);
}`,Cm=`
uniform sampler2D tSrc; uniform sampler2D tDepth; uniform vec2 uSun; varying vec2 vUv;
float hash(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec2 stepv = (uSun - vUv) / 22.0 * 0.92;
  vec2 uv = vUv + stepv * hash(gl_FragCoord.xy);
  vec3 sum = vec3(0.0); float w = 1.0;
  for (int i = 0; i < 22; i++) {
    float sky = step(0.99999, texture2D(tDepth, uv).r);
    vec3 c = min(texture2D(tSrc, uv).rgb, vec3(6.0));
    sum += max(c - 0.75, 0.0) * sky * w; w *= 0.93; uv += stepv;
  }
  gl_FragColor = vec4(sum / 22.0, 1.0);
}`,wm=`
uniform sampler2D tSrc; uniform sampler2D tBloom; uniform sampler2D tRays;
uniform float uBloom; uniform float uRays; uniform float uExposure; uniform float uTime; uniform float uFlash;
uniform vec3 uShadowTint; uniform vec3 uLightTint; uniform vec2 uLook; uniform vec2 uTexel; uniform float uFxaa;
varying vec2 vUv;
// AgX (ajuste polinómico de Benjamin Wrensch sobre el original de Troy Sobotka).
vec3 agx(vec3 v) {
  const mat3 inset = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
    0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  v = inset * v;
  v = clamp((log2(max(v, 1e-10)) + 12.47393) / (4.026069 + 12.47393), 0.0, 1.0);
  vec3 x2 = v * v, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + 0.4298 * x2 + 0.1191 * v - 0.00232;
}
vec3 agxOut(vec3 v) {
  const mat3 outset = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438,
    -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  return outset * v;
}
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 hdr(vec2 uv) { return min(texture2D(tSrc, uv).rgb, vec3(60.0)); }
vec3 source() {
  vec3 m = hdr(vUv);
  if (uFxaa < 0.5) return m;
  // Suavizado de bordes en luminancia comprimida: barato y suficiente a esta escala.
  vec3 a = hdr(vUv + vec2(-0.75, -0.75) * uTexel), b = hdr(vUv + vec2(0.75, -0.75) * uTexel);
  vec3 c = hdr(vUv + vec2(-0.75, 0.75) * uTexel), d = hdr(vUv + vec2(0.75, 0.75) * uTexel);
  float la = luma(a / (1.0 + a)), lb = luma(b / (1.0 + b)), lc = luma(c / (1.0 + c)), ld = luma(d / (1.0 + d)), lm = luma(m / (1.0 + m));
  float lo = min(lm, min(min(la, lb), min(lc, ld))), hi = max(lm, max(max(la, lb), max(lc, ld)));
  if (hi - lo < max(0.03, hi * 0.1)) return m + (m - (a + b + c + d) * 0.25) * 0.22;
  vec2 dir = vec2(-((la + lb) - (lc + ld)), (la + lc) - (lb + ld));
  float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + max((la + lb + lc + ld) * 0.03, 0.008));
  dir = clamp(dir * rcp, -6.0, 6.0) * uTexel;
  vec3 r1 = 0.5 * (hdr(vUv + dir * -0.1667) + hdr(vUv + dir * 0.1667));
  vec3 r2 = r1 * 0.5 + 0.25 * (hdr(vUv - dir * 0.5) + hdr(vUv + dir * 0.5));
  float l2 = luma(r2 / (1.0 + r2));
  return (l2 < lo || l2 > hi) ? r1 : r2;
}
void main() {
  vec3 c = max(source(), 0.0);
  c += texture2D(tBloom, vUv).rgb * uBloom;
  c += texture2D(tRays, vUv).rgb * uRays;
  c *= uExposure * 1.62 * (1.0 + uFlash);
  vec2 q = vUv - vec2(0.5, 0.52);
  c *= 1.0 - dot(q, q) * 0.55;
  c = agx(c);
  // Revelado: contraste, sombras frías / luces cálidas y saturación por ruta.
  float l = luma(c);
  c = clamp(c, 0.0, 1.0);
  // Contraste con pivote en el gris medio: ni hunde las sombras ni quema el cielo.
  c = pow(c, vec3(uLook.x)) / (pow(c, vec3(uLook.x)) + pow(max(1.0 - c, 0.0), vec3(uLook.x)) * 1.18);
  c = max(c - 0.018, 0.0) * 1.018;
  c *= mix(uShadowTint, uLightTint, smoothstep(0.1, 0.75, l));
  c = mix(vec3(luma(c)), c, uLook.y);
  c = clamp(agxOut(c), 0.0, 1.0);
  c += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.022 * (1.0 - l * 0.6);
  gl_FragColor = vec4(c, 1.0);
}`,Tm=class{renderer;quality;target;levels=[];rays;scene=new Ds;camera=new Pi(-1,1,1,-1,0,1);quad;down;up;rayMat;final;black=new js(new Uint8Array([0,0,0,255]),1,1);sun=new V;forward=new V;bloomStrength=.5;constructor(e,t){this.renderer=e,this.quality=t,this.black.needsUpdate=!0;let n=(e,t,n={})=>new ci({vertexShader:bm,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,toneMapped:!1,...n});this.down=n(xm,{tSrc:{value:null},uTexel:{value:new z},uFirst:{value:0},uThreshold:{value:1.1}}),this.up=n(Sm,{tSrc:{value:null},uTexel:{value:new z}},{blending:2,transparent:!0}),this.rayMat=n(Cm,{tSrc:{value:null},tDepth:{value:null},uSun:{value:new z}}),this.final=n(wm,{tSrc:{value:null},tBloom:{value:this.black},tRays:{value:this.black},uBloom:{value:.5},uRays:{value:0},uExposure:{value:1},uTime:{value:0},uFlash:{value:0},uShadowTint:{value:new U(1,1,1)},uLightTint:{value:new U(1,1,1)},uLook:{value:new z(1.2,1.2)},uTexel:{value:new z},uFxaa:{value:0}}),this.quad=new q(new Ti(2,2),this.final),this.quad.frustumCulled=!1,this.scene.add(this.quad)}setQuality(e){this.quality=e}setLook(e){let t=this.final.uniforms;t.uExposure.value=e.exposure,t.uLook.value.set(e.contrast*1.2,e.saturation),t.uShadowTint.value.setStyle(e.shadow,qe),t.uLightTint.value.setStyle(e.light,qe),this.bloomStrength=e.bloom}resize(e,t){this.target?.depthTexture?.dispose(),this.target?.dispose(),this.rays?.dispose();for(let e of this.levels)e.dispose();let n=new la(e,t,ke);this.target=new $t(e,t,{type:je,samples:this.quality.samples,depthTexture:n,stencilBuffer:!1}),this.levels=[];let r=e,i=t;for(let e=0;e<6;e++)r=Math.max(2,r>>1),i=Math.max(2,i>>1),this.levels.push(new $t(r,i,{type:je,depthBuffer:!1}));this.rays=new $t(Math.max(2,e>>2),Math.max(2,t>>2),{type:je,depthBuffer:!1}),this.final.uniforms.uTexel.value.set(1/e,1/t),this.final.uniforms.uFxaa.value=this.quality.samples>0?0:1}pass(e,t,n=!0){this.quad.material=e,this.renderer.setRenderTarget(t);let r=this.renderer.autoClear;this.renderer.autoClear=n,this.renderer.render(this.scene,this.camera),this.renderer.autoClear=r}render(e,t,n,r,i,a){this.renderer.setRenderTarget(this.target),this.renderer.render(e,t);let o=this.renderer.shadowMap.autoUpdate;this.renderer.shadowMap.autoUpdate=!1;let s=this.target.texture,c=this.target.width,l=this.target.height;this.levels.forEach((e,t)=>{this.down.uniforms.tSrc.value=s,this.down.uniforms.uTexel.value.set(1/c,1/l),this.down.uniforms.uFirst.value=+(t===0),this.pass(this.down,e),s=e.texture,c=e.width,l=e.height});for(let e=this.levels.length-1;e>0;e--){let t=this.levels[e];this.up.uniforms.tSrc.value=t.texture,this.up.uniforms.uTexel.value.set(.5/t.width,.5/t.height),this.pass(this.up,this.levels[e-1],!1)}t.getWorldDirection(this.forward);let u=this.forward.dot(n),d=0;this.quality.godRays&&r>.01&&u>.05&&(this.sun.setFromMatrixPosition(t.matrixWorld).addScaledVector(n,1e3).project(t),this.rayMat.uniforms.tSrc.value=this.levels[0].texture,this.rayMat.uniforms.tSrc.value=this.target.texture,this.rayMat.uniforms.tDepth.value=this.target.depthTexture,this.rayMat.uniforms.uSun.value.set(this.sun.x*.5+.5,this.sun.y*.5+.5),this.pass(this.rayMat,this.rays),d=r*R.smoothstep(u,.05,.6));let f=this.final.uniforms;f.tSrc.value=this.target.texture,f.tBloom.value=this.levels[0].texture,f.tRays.value=d>0?this.rays.texture:this.black,f.uBloom.value=this.bloomStrength/5,f.uRays.value=d,f.uTime.value=i,f.uFlash.value=a,this.pass(this.final,null),this.renderer.shadowMap.autoUpdate=o}},Em={LOW:{id:`LOW`,samples:0,shadowSize:1024,maxPixels:75e4,grass:.35,trees:.6,forest:.5,tilesAhead:8,godRays:!1},MEDIUM:{id:`MEDIUM`,samples:0,shadowSize:2048,maxPixels:11e5,grass:.65,trees:.85,forest:.8,tilesAhead:10,godRays:!0},HIGH:{id:`HIGH`,samples:4,shadowSize:2048,maxPixels:21e5,grass:1,trees:1,forest:1,tilesAhead:12,godRays:!0},ULTRA:{id:`ULTRA`,samples:4,shadowSize:4096,maxPixels:42e5,grass:1.6,trees:1,forest:1.5,tilesAhead:14,godRays:!0}};function Dm(e){let t=e.getExtension(`WEBGL_debug_renderer_info`);return t?String(e.getParameter(t.UNMASKED_RENDERER_WEBGL)):``}function Om(e,t){return e===`AUTO`?/swiftshader|llvmpipe|basic render/i.test(t)?Em.LOW:/RTX|RX [679]\d{3}|Apple M\d (Pro|Max|Ultra)/i.test(t)?Em.ULTRA:/GTX|Radeon RX|Arc|Apple M\d/i.test(t)?Em.HIGH:Em.MEDIUM:Em[e]}var km=class{scale=1;average=1/60;cooldown=3;raises=0;update(e){return e<=0||e>.25||(this.average+=(e-this.average)*.05,this.cooldown-=e,this.cooldown>0)?!1:this.average>1/48&&this.scale>.6?(this.scale=Math.max(.6,this.scale-(this.average>1/34?.15:.08)),this.cooldown=2,!0):this.average<1/57&&this.scale<1&&this.raises<2&&(this.scale=Math.min(1,this.scale+.06),this.raises+=1,this.cooldown=10,!0)}},Am=150,jm=class{points;position=new Float32Array(450);look=new Float32Array(450);velocity=new Float32Array(450);life=new Float32Array(Am);span=new Float32Array(Am);growth=new Float32Array(300);next=0;own=0;other=0;side=1;tmp=new V;forward=new V;constructor(e){let t=new K;t.setAttribute(`position`,new W(this.position,3).setUsage(tt)),t.setAttribute(`aLook`,new W(this.look,3).setUsage(tt)),this.points=new nc(t,new ci({transparent:!0,depthWrite:!1,uniforms:{...Cu,uNoise:{value:Pu().noise}},vertexShader:`
        attribute vec3 aLook; varying float vA; varying float vS; varying vec3 vRel;
        void main() {
          vA = aLook.y; vS = aLook.z; vRel = position - cameraPosition;
          vec4 mv = viewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = min(aLook.x * projectionMatrix[1][1] * 420.0 / max(-mv.z, 0.4), 620.0);
        }`,fragmentShader:`${Tu}
        uniform sampler2D uNoise; varying float vA; varying float vS; varying vec3 vRel;
        void main() {
          if (vA < 0.004) discard;
          vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0;
          float n = texture2D(uNoise, gl_PointCoord * 0.34 + vS).r * 0.7 + texture2D(uNoise, gl_PointCoord * 0.9 + vS * 3.0).r * 0.3;
          float a = smoothstep(1.0, 0.1, r + (n - 0.5) * 0.9) * vA;
          float back = pow(max(dot(normalize(vRel), uAtmoSun), 0.0), 4.0);
          vec3 c = uAmbSky * (0.95 + 0.35 * -q.y) + uAtmoSunColor * (0.42 + 0.5 * n - q.y * 0.4 + back * 1.4);
          gl_FragColor = vec4(atmoApply(c, vRel), a);
        }`})),this.points.frustumCulled=!1,this.points.renderOrder=4,e.add(this.points)}reset(){this.life.fill(0),this.span.fill(1),this.look.fill(0)}emit(e,t,n,r,i,a,o){let s=this.next=(this.next+1)%Am;this.position.set([e.x,e.y,e.z],s*3),this.velocity.set([t,n,r],s*3),this.life[s]=this.span[s]=i,this.growth[s*2]=a,this.growth[s*2+1]=o,this.look[s*3+2]=Math.random()}update(e,t,n,r){if(this.forward.set(0,0,-1).applyQuaternion(t.quaternion),this.own+=e*(.7+n*.16),this.own>1){this.own=0,this.side=-this.side;for(let e=0;e<2;e++){this.tmp.set(this.side*(2.5+Math.random()*.3),.55,-5.5-Math.random()).applyMatrix4(t.matrixWorld);let e=this.side*(1.5+Math.random());this.emit(this.tmp,-this.forward.z*e+this.forward.x*n*.55,.45+Math.random()*.4,this.forward.x*e+this.forward.z*n*.55,1.5,.5,2.6)}}if(r)for(this.other+=e*9;this.other>1;)--this.other,this.emit(r,(Math.random()-.5)*1.2-this.forward.x*6,4.2+Math.random()*1.5,(Math.random()-.5)*1.2-this.forward.z*6,3.6,1.4,9);for(let t=0;t<Am;t++){if(this.life[t]<=0){this.look[t*3+1]=0;continue}this.life[t]-=e;let n=1-Math.max(0,this.life[t])/this.span[t],r=t*3,i=Math.exp(-.9*e);for(let t=0;t<3;t++)this.position[r+t]+=this.velocity[r+t]*e,this.velocity[r+t]*=i;this.look[r]=this.growth[t*2]+(this.growth[t*2+1]-this.growth[t*2])*Math.sqrt(n),this.look[r+1]=Math.sin(Math.min(1,n*6)*Math.PI/2)*(1-n)*(1-n)*.42}this.points.geometry.getAttribute(`position`).needsUpdate=!0,this.points.geometry.getAttribute(`aLook`).needsUpdate=!0}},Mm=8,Nm=.45,Pm=46,Fm=.55,Im=2,Lm=class{renderer;scene=new Ds;camera;quality;post;governor=new km;steam;progress=0;track;train;sound=new vu;fireworksSound=new Zp;environment;scenery;crossing;cab;signals;detour;station;storm;stormSound=new Kp;arrival=null;whistlePull=0;questionLive=!1;gameProgress=0;tonicPitchClass=`C`;animationFrame=0;onTick=null;lastTime=0;lastFrame=0;active=!1;showcasing=!1;showTime=0;seat=new V;paused=!1;cruiseSpeed=11;smoothedFps=60;constructor(e,t=`AUTO`){Ou(),this.renderer=new ws({canvas:e,antialias:!1,powerPreference:`high-performance`}),this.renderer.outputColorSpace=Ke,this.renderer.toneMapping=0,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.renderer.info.autoReset=!1,this.quality=Om(t,Dm(this.renderer.getContext())),this.post=new Tm(this.renderer,this.quality),this.camera=new ui(60,1,.12,3600),this.track=new ed(this.scene),this.train=new ad(this.track,this.camera,e),this.scene.add(this.train.root),this.seat.copy(this.camera.position),this.cab=new bd(this.train.cabAnchor),this.environment=new Td(this.scene,this.renderer),this.environment.configureShadows(this.quality),this.scenery=new Vf(this.scene,this.track,this.renderer,this.quality),this.steam=new jm(this.scene),this.signals=new jp(this.scene,this.track),this.detour=new $f(this.scene,this.track),this.station=new ym(this.scene,this.track),this.station.onBuilt=()=>this.scenery.setStation(this.station.footprint(),e=>this.station.contains(e)),this.storm=new zp(this.scene),this.crossing=new gp(this.scene,this.track,(e,t)=>this.sound.playHorn(e,t)),window.addEventListener(`resize`,this.resize),this.resize()}showcase(e){this.stop(),this.load({scale:e,volume:0,speed:{unitsPerSecond:5},tonicPitchClass:`C`}),this.crossing.setSuppressed(!0),this.train.distance=24,this.track.ensureBuilt(24),this.train.setRunning(!0),this.showTime=0,this.setShowcase(!0),this.run()}isShowcasing(){return this.showcasing}setShowcase(e){this.showcasing=e,this.cab.group.visible=!e,this.camera.position.copy(this.seat),this.camera.rotation.set(0,0,0)}setQuality(e){this.quality=Om(e,Dm(this.renderer.getContext())),this.post.setQuality(this.quality),this.environment.configureShadows(this.quality),this.scenery.setQuality(this.quality),this.governor.scale=1,this.resize()}start(e){this.setShowcase(!1),this.load(e),this.crossing.setSuppressed(!1),this.train.setRunning(!1),this.sound.start(e.volume/100),this.stormSound.setVolume(e.volume/100),this.stormSound.preload(),this.run()}run(){this.active=!0,this.paused=!1,this.lastTime=performance.now(),cancelAnimationFrame(this.animationFrame),this.animationFrame=requestAnimationFrame(this.frame)}load(e){let t=ee+Math.max(0,i.indexOf(e.scale))*7919,n=ve(e.scale);this.track.reset(t),this.environment.setRoute(n,t),this.scenery.reset(n,t),this.signals.reset(),this.crossing.reset(t,20,n.biome===`SIERRA`?6:2),this.tonicPitchClass=e.tonicPitchClass,this.gameProgress=0,this.progress=0,this.steam.reset(),this.cruiseSpeed=e.speed.unitsPerSecond,this.train.startJourney(this.cruiseSpeed)}pause(){this.active&&!this.paused&&(this.paused=!0,this.train.setRunning(!1),this.sound.pause(),this.fireworksSound.pause())}resume(){this.active&&this.paused&&(this.paused=!1,this.lastTime=performance.now(),this.train.setRunning(!0),this.sound.resume(),this.fireworksSound.resume())}stop(){this.active=!1,this.paused=!1,this.train.setRunning(!1),this.sound.stop(),this.fireworksSound.stop(),this.crossing.dispose(),this.detour.dispose(),this.station.dispose(),this.storm.dispose(),this.stormSound.dispose(),this.arrival=null,this.train.setExternalDrive(!1),cancelAnimationFrame(this.animationFrame)}setVolume(e){this.sound.setVolume(e/100),this.stormSound.setVolume(e/100),this.fireworksSound.setVolume(e/100)}pullWhistle(){this.whistlePull=1}releaseBrakes(){this.active&&!this.paused&&this.train.setRunning(!0)}setSwitchResult(e,t){this.signals.setResult(e,t)}playSwitchClunk(){this.sound.playClunk()}duckBed(e){this.sound.setDuck(e)}setGameProgress(e){this.gameProgress=R.clamp(e,0,1)}revealStation(){let e=Math.max(1,(1-this.gameProgress)*20),t=this.train.distance+(e+Im)*140;this.track.ensureReach(t+150+80),this.station.build({distance:t,tonicPitchClass:this.tonicPitchClass}),this.fireworksSound.preload()}beginDetour(e){this.detour.begin(e,Zf(e)),this.stormSound.start(),this.station.isBuilt()&&!this.isArriving()&&this.station.relocate(this.station.stationDistance()+560)}endDetour(){this.detour.end(),this.stormSound.stop()}beginArrival(e,t,n){let r=Math.max(6,this.train.speed),i=r*Nm,a=Mm*se;this.station.isBuilt()||this.revealStation();let o=this.station.stationDistance(),s=(r+i)/2*a,c=Math.max(this.train.distance,o-Pm-s),l=e=>c+r*e+(i-r)*e*e/(2*a),u=[];for(let e=0;e<Mm;e++)u.push(l((e+1)*se));this.track.ensureReach(o+150+80),this.station.buildArches(u),t&&(this.station.startGala(),this.fireworksSound.start()),this.arrival={hooks:n,start:c,v0:r,v1:i,span:a,archDistances:u,nextArch:0,stopDistance:o+150-14,elapsed:0,cruising:this.train.distance<c-.5,archStart:c,braking:!1,finished:!1},this.train.setExternalDrive(!0)}skipArrival(){if(this.arrival&&!this.arrival.finished){for(let e=this.arrival.nextArch;e<Mm;e++)this.station.lightArch(e);this.arrival.finished=!0,this.train.distance=this.arrival.stopDistance,this.train.speed=0,this.arrival.hooks.onStopped()}}isArriving(){return this.arrival!==null&&!this.arrival.finished}updateArrival(e){let t=this.arrival;if(!t||t.finished)return;if(t.cruising){this.train.speed=t.v0,this.train.distance+=t.v0*e,this.train.distance>=t.archStart&&(this.train.distance=t.archStart,t.cruising=!1,t.elapsed=0);return}if(t.elapsed+=e,!t.braking){let e=Math.min(t.elapsed,t.span);for(this.train.distance=t.start+t.v0*e+(t.v1-t.v0)*e*e/(2*t.span),this.train.speed=t.v0+(t.v1-t.v0)*e/t.span;t.nextArch<Mm&&this.train.distance>=t.archDistances[t.nextArch];)this.station.lightArch(t.nextArch),t.hooks.onArch(t.nextArch),t.nextArch+=1,t.nextArch===Mm&&(t.hooks.onFinalChord(),this.sound.playBell(3),this.sound.playBrakes(4.5),t.braking=!0,t.elapsed=0);return}let n=t.stopDistance-t.archDistances[7],r=t.stopDistance-this.train.distance;r<=.12?(this.train.distance=t.stopDistance,this.train.speed=0,t.finished=!0,t.hooks.onStopped()):(this.train.speed=Math.max(.9,t.v1*Math.sqrt(Math.max(0,r)/n)),this.train.distance+=this.train.speed*e)}setAmbientSuppressed(e){this.questionLive=e,this.crossing.setSuppressed(e)}isActive(){return this.active&&!this.showcasing}getSnapshot(){return{distance:this.train.distance,speed:this.train.speed,trackChunks:this.track.chunkCount(),sceneryChunks:this.scenery.chunkCount(),drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,quality:this.quality.id,scale:this.governor.scale,fps:this.smoothedFps,paused:this.paused}}resize=()=>{let e=Math.max(1,window.innerWidth),t=Math.max(1,window.innerHeight),n=Math.min(window.devicePixelRatio||1,2),r=n*Math.min(1,Math.sqrt(this.quality.maxPixels/(e*t*n*n)))*this.governor.scale;this.renderer.setPixelRatio(n),this.renderer.setSize(e,t,!1),this.post.resize(Math.round(e*r),Math.round(t*r)),this.camera.aspect=e/t,this.camera.updateProjectionMatrix()};frame=e=>{if(!this.active)return;let t=Math.min(.05,Math.max(0,(e-this.lastTime)/1e3));if(this.lastTime=e,t>0&&(this.smoothedFps=R.lerp(this.smoothedFps,1/t,.04)),!this.paused){if(this.detour.update(t),this.train.lateralOffset=this.detour.offsetFor(this.train.distance),this.train.lateralSlope=this.detour.slopeFor(this.train.distance),this.updateArrival(t),!this.active)return;for(let e of this.fireworksSound.update())this.station.cueFirework(e.delay,e.strength);this.station.update(t),this.train.update(t),this.onTick?.(t,this.train.distance,this.train.speed);let e=this.scenery.update(this.train.distance,t);this.signals.update(this.train.distance,t),this.crossing.update(this.train.distance,t);let n=this.progress=Math.min(1,this.train.distance/2800);!this.station.isBuilt()&&this.gameProgress>=Fm&&this.revealStation();let r=this.detour.greyAmount();this.environment.setDetourGrey(r),this.storm.setIntensity(r);let i=this.stormSound.update(t);i>0&&this.storm.strike(i,this.train.root.position,new V(0,0,-1).applyQuaternion(this.train.root.quaternion)),this.storm.update(t,this.train.root.position),this.environment.update(this.train.root.position,n,e,t),this.sound.update(this.train.speed,this.cruiseSpeed),this.sound.setTunnel(e),this.steam.update(t,this.train.root,this.train.speed,this.crossing.chimney()),this.questionLive||this.sound.setDuck(1-.45*r),this.whistlePull=Math.max(0,this.whistlePull-t*1.6);let a=this.cruiseSpeed*(A-1);this.cab.update(t,{speed:R.clamp(this.train.speed/(this.cruiseSpeed*A),0,1),pressure:this.questionLive?.12:R.clamp((this.train.speed-this.cruiseSpeed)/a,0,1),whistlePull:this.whistlePull,dusk:this.environment.dusk,rain:this.storm.level()})}if(this.showcasing){let e=this.showTime+=t;this.camera.position.set(Math.sin(e*.07)*2.4-1.2,2.3+Math.sin(e*.11)*.7,0),this.camera.rotation.set(-.03+Math.sin(e*.09)*.02,.24+Math.sin(e*.05)*.1,0,`YXZ`)}this.renderer.info.reset(),this.environment.bake(this.progress),this.post.setLook(this.environment.look),this.post.render(this.scene,this.camera,this.environment.sunDirection,this.environment.rayStrength,e/1e3,this.storm.flashLevel()),!this.paused&&this.governor.update((e-this.lastFrame)/1e3)&&this.resize(),this.lastFrame=e,this.animationFrame=requestAnimationFrame(this.frame)}},Rm=`#c79a58`,zm=`#f0cf94`,Bm=`rgba(243,234,215,.34)`,Vm=`#f3ead7`,Hm=`#c9c3b6`,Um=class{canvas;ctx;width=0;height=0;constructor(e){this.canvas=e;let t=e.getContext(`2d`);if(!t)throw Error(`RouteMap: sin contexto 2D`);this.ctx=t,this.resize()}resize(){let e=Math.min(window.devicePixelRatio||1,2),t=this.canvas.getBoundingClientRect();this.width=Math.max(120,Math.round(t.width)),this.height=Math.max(28,Math.round(t.height)),this.canvas.width=Math.round(this.width*e),this.canvas.height=Math.round(this.height*e),this.ctx.setTransform(e,0,0,e,0,0)}render(e){let{ctx:t}=this,n=this.width,r=this.height;t.clearRect(0,0,n,r);let i=r*.62,a=n-10-30,o=a/Math.max(1,e.total),s=e=>10+e*o,c=s(Math.min(e.progress,e.total));t.lineWidth=2,t.strokeStyle=Bm,t.beginPath(),t.moveTo(10,i),t.lineTo(10+a,i),t.stroke(),t.strokeStyle=Rm,t.beginPath(),t.moveTo(10,i),t.lineTo(c,i),t.stroke(),t.lineWidth=1.6,t.strokeStyle=Hm;let l=new Map;for(let n of e.detours){let r=Math.min(Math.max(n,0),e.total),a=l.get(r)??0;l.set(r,a+1),t.beginPath(),t.ellipse(s(r),i-7-a*4.5,o*.36+2.5,5.5,0,0,Math.PI*2),t.stroke()}for(let n=0;n<=e.total;n++){let r=s(n),a=n<=e.progress;t.beginPath(),t.arc(r,i,a?3:2.2,0,Math.PI*2),t.fillStyle=a?zm:Bm,t.fill()}t.beginPath(),t.arc(c,i,6,0,Math.PI*2),t.fillStyle=`rgba(243,234,215,.20)`,t.fill(),t.beginPath(),t.arc(c,i,3.4,0,Math.PI*2),t.fillStyle=Vm,t.fill();let u=10+a+8;t.fillStyle=e.progress>=e.total?zm:Bm,t.fillRect(u,i-12,14,12),t.beginPath(),t.moveTo(u-2,i-12),t.lineTo(u+7,i-19),t.lineTo(u+16,i-12),t.closePath(),t.fill()}},Wm={I:`1`,II:`2`,III:`3`,IV:`4`,V:`5`,VI:`6`,VII:`7`,IIfr:`Q`,IIImen:`W`,IVly:`E`,VImen:`R`,VIIST:`T`},Gm=class{callbacks;root;levers=new Map;routeMap;degrees=[];mounted=!1;paused=!1;leverRow;windowFill;windowBar;telegram;pointsEl;streakEl;speedEl;whistleRow;whistleBtn;repeatBtn;mapCanvas;constructor(e,t){this.callbacks=t,this.root=e,this.build(),this.routeMap=new Um(this.mapCanvas),window.addEventListener(`keydown`,this.onKeyDown),window.addEventListener(`resize`,this.onResize)}build(){this.root.innerHTML=``,this.root.classList.add(`hud-layer`);let e=document.createElement(`div`);e.className=`cab-vignette`,this.root.appendChild(e);let t=document.createElement(`div`);t.className=`console`;let n=document.createElement(`div`);n.className=`console-row`,n.appendChild(this.buildScoreboard());let r=document.createElement(`div`);r.className=`console-center`,this.telegram=document.createElement(`p`),this.telegram.className=`telegram`,this.windowBar=document.createElement(`div`),this.windowBar.className=`answer-window`,this.windowFill=document.createElement(`div`),this.windowFill.className=`answer-window-fill`,this.windowBar.appendChild(this.windowFill),this.leverRow=document.createElement(`div`),this.leverRow.className=`lever-row`,r.append(this.telegram,this.windowBar,this.leverRow),n.appendChild(r),n.appendChild(this.buildRightPanel()),t.appendChild(n),this.root.appendChild(t)}buildScoreboard(){let e=document.createElement(`div`);e.className=`scoreboard`;let t=t=>{let n=document.createElement(`div`);n.className=`score-cell`;let i=document.createElement(`span`);i.className=`score-label`,i.textContent=r(t);let a=document.createElement(`strong`);return a.className=`score-value`,n.append(i,a),e.appendChild(n),a};return this.pointsEl=t(`hud.points`),this.streakEl=t(`hud.streak`),this.speedEl=t(`hud.speed`),e}buildRightPanel(){let e=document.createElement(`div`);e.className=`console-right`,this.mapCanvas=document.createElement(`canvas`),this.mapCanvas.className=`route-map`,e.appendChild(this.mapCanvas);let t=document.createElement(`div`);return t.className=`console-tools`,this.whistleRow=document.createElement(`div`),this.whistleRow.className=`whistle-icons`,t.appendChild(this.whistleRow),this.whistleBtn=document.createElement(`button`),this.whistleBtn.className=`btn tiny brass`,this.whistleBtn.innerHTML=`<span>${r(`hud.whistle`)}</span> <kbd>B</kbd>`,this.whistleBtn.onclick=()=>this.callbacks.onWhistle(),t.appendChild(this.whistleBtn),this.repeatBtn=document.createElement(`button`),this.repeatBtn.className=`btn tiny`,this.repeatBtn.innerHTML=`<span>${r(`hud.repeat`)}</span> <kbd>␣</kbd>`,this.repeatBtn.onclick=()=>this.callbacks.onRepeat(),t.appendChild(this.repeatBtn),e.appendChild(t),e}setDegrees(e){this.degrees=_(e),this.leverRow.closest(`.console-row`)?.classList.toggle(`many`,this.degrees.length>8),this.leverRow.innerHTML=``,this.levers.clear();for(let e of this.degrees){let n=document.createElement(`button`);n.className=`lever`,n.title=m[e][t];let r=document.createElement(`span`);r.className=`lever-roman`,r.textContent=Km(e);let i=h[e];if(i){let e=document.createElement(`span`);e.className=`lever-suffix`,e.textContent=i,n.appendChild(e)}let a=document.createElement(`kbd`);a.className=`lever-key`,a.textContent=Wm[e],n.append(r,a),n.onclick=()=>this.press(e),this.leverRow.appendChild(n),this.levers.set(e,n)}this.routeMap.resize()}press(e){let t=this.levers.get(e);t&&!t.disabled&&this.callbacks.onDegree(e)}update(e){this.pointsEl.textContent=String(e.points),this.streakEl.textContent=`×${e.streak}`,this.speedEl.textContent=e.speedLabel,this.telegram.textContent=e.message;let t=e.answerWindow!==null;this.windowBar.classList.toggle(`idle`,!t),this.windowBar.classList.toggle(`urgent`,t&&e.urgentWindow),this.windowFill.style.width=`${Math.max(0,Math.min(1,e.answerWindow??0))*100}%`;for(let[n,r]of this.levers){let i=e.marks.get(n);r.classList.toggle(`correct`,i===`correct`),r.classList.toggle(`wrong`,i===`wrong`),r.classList.toggle(`locked`,e.locked.has(n)),r.disabled=e.locked.has(n)||!t}this.renderWhistles(e.whistlesLeft,e.whistlesTotal),this.whistleBtn.disabled=e.whistlesLeft<=0,this.routeMap.render(e)}renderWhistles(e,t){if(this.whistleRow.childElementCount!==t){this.whistleRow.innerHTML=``;for(let e=0;e<t;e++){let e=document.createElement(`span`);e.className=`whistle-icon`,e.textContent=`𝄞`,this.whistleRow.appendChild(e)}}let n=this.whistleRow.children;for(let t=0;t<n.length;t++)n[t].classList.toggle(`spent`,t>=e)}show(){this.mounted=!0,this.root.classList.remove(`hidden`),this.root.classList.add(`active`),this.routeMap.resize()}hide(){this.mounted=!1,this.root.classList.add(`hidden`),this.root.classList.remove(`active`)}dispose(){window.removeEventListener(`keydown`,this.onKeyDown),window.removeEventListener(`resize`,this.onResize)}onKeyDown=e=>{if(!this.mounted||this.paused||e.metaKey||e.ctrlKey||e.altKey)return;if(e.code===`Space`){e.preventDefault(),this.callbacks.onRepeat();return}let t=e.key.toUpperCase();if(t===`B`)e.preventDefault(),this.whistleBtn.disabled||this.callbacks.onWhistle();else for(let n of this.degrees)if(Wm[n]===t){e.preventDefault(),this.press(n);return}};onResize=()=>{this.mounted&&this.routeMap.resize()}};function Km(e){let t=/^[IVX]+/.exec(e);return t?t[0]:e}function qm(){try{return window.top?.document??document}catch{return document}}function Jm(){return!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen)}function Ym(){return!!(document.fullscreenElement??qm().fullscreenElement)}async function Xm(){try{Ym()?await qm().exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){console.warn(`Pantalla completa no disponible:`,e)}window.focus()}function Zm(e){for(let t of new Set([document,qm()]))t.addEventListener(`fullscreenchange`,e)}function Qm(e){return e===`Aleatorio`?[...c]:[e]}function $m(e,t){if(e!==`Aleatorio`)return e;let n=t?.filePath.split(`/`)[0];return n&&n.length?n:`Piano`}function eh(e,t,n){if(t.size===0)return[];let r=p[e];if(!r)return[];let i=[];for(let e of Qm(n))for(let n of f){let a=v(n),o=r[a];o&&t.has(o)&&i.push({pitchClass:a,filePath:`${e}/${n}.mp3`})}return i}function th(e){for(let t=e.length-1;t>0;t--){let n=Math.floor(Math.random()*(t+1));[e[t],e[n]]=[e[n],e[t]]}return e}function nh(){let e=null,t=[],n=null,r=null,i=e=>e[Math.floor(Math.random()*e.length)];function a(t){e=new Map;for(let n of t)e.has(n.pitchClass)||e.set(n.pitchClass,[]),e.get(n.pitchClass).push(n)}function o(){if(t=th([...e.keys()]),t.length>1&&t[0]===n){let e=1+Math.floor(Math.random()*(t.length-1));[t[0],t[e]]=[t[e],t[0]]}}return{next(s){if(!s||!s.length)return null;e||a(s),t.length||o();let c=t.shift();n=c;let l=e.get(c),u=i(l);if(l.length>1&&u.filePath===r){let e=0;for(;u.filePath===r&&e<l.length*2;)u=i(l),e+=1}return r=u.filePath,u},reset(){e=null,t=[],n=null,r=null}}}var rh=class{ports;phase=`IDLE`;config=null;questionSet=[];selector=nh();progress=0;points=0;streak=0;bestStreak=0;whistlesLeft=3;detours=[];correctCount=0;answeredCount=0;stats=new Map;question=null;questionDegree=null;locked=new Set;marks=new Map;segment=0;answerWindow=null;lastResolution=null;arrival=null;resolvedSegment=-1;detourUntilSegment=-1;detourStart=0;detourRevealed=!1;constructor(e){this.ports=e}start(e){this.config=e,this.questionSet=eh(e.scale,e.degrees,e.timbre),this.selector.reset(),this.phase=`DEPARTING`,this.progress=0,this.points=0,this.streak=0,this.bestStreak=0,this.whistlesLeft=3,this.detours=[],this.correctCount=0,this.answeredCount=0,this.stats.clear(),this.segment=0,this.answerWindow=null,this.lastResolution=null,this.arrival=null,this.resolvedSegment=-1,this.detourUntilSegment=-1,this.detourRevealed=!1,this.clearQuestion(),this.ports.duckBed(1),this.ports.setAmbientSuppressed(!1),this.ports.endDetour(),this.emit()}beginRolling(){this.phase===`DEPARTING`&&(this.phase=`ROLLING`,this.emit())}stop(){this.phase=`IDLE`,this.clearQuestion(),this.ports.duckBed(1),this.ports.setAmbientSuppressed(!1),this.emit()}getPhase(){return this.phase}isQuestionLive(){return this.phase===`QUESTION`}tick(e,t){if(this.phase===`IDLE`||this.phase===`DEPARTING`||this.phase===`ARRIVED`)return;let n=Math.floor(t/140),r=t-n*140;if(this.phase===`DETOUR`)!this.detourRevealed&&t-this.detourStart>=63&&(this.detourRevealed=!0,this.lastResolution&&this.ports.playReveal(this.lastResolution.pitchClass),this.emit()),n>=this.detourUntilSegment&&(this.segment=n,this.phase=`ROLLING`,this.ports.endDetour(),this.emit());else if(n!==this.segment&&(this.phase===`QUESTION`&&this.resolve(null,!0),this.segment=n,this.phase===`RESOLVED`&&(this.phase=`ROLLING`,this.emit())),this.phase===`ROLLING`&&r>=40&&this.resolvedSegment!==n&&this.askQuestion(),this.phase===`QUESTION`){let e=140-r;this.answerWindow=Math.max(0,Math.min(1,e/100)),this.emit()}}askQuestion(){if(!this.config||this.questionSet.length===0)return;let e=this.selector.next(this.questionSet);if(!e)return;let t=y(this.config.scale,e.pitchClass);t&&(this.question=e,this.questionDegree=t,this.locked.clear(),this.marks.clear(),this.phase=`QUESTION`,this.answerWindow=1,this.ports.duckBed(ce),this.ports.setAmbientSuppressed(!0),this.ports.setSwitch(this.segment,`pending`),this.ports.playQuestionNote(e),this.emit())}repeatNote(){this.phase===`QUESTION`&&this.question&&this.ports.playQuestionNote(this.question)}useWhistle(){return this.phase!==`QUESTION`||this.whistlesLeft<=0?!1:(--this.whistlesLeft,this.ports.playTonicChord(),this.emit(),!0)}answer(e){this.phase!==`QUESTION`||this.locked.has(e)||this.resolve(e,!1)}resolve(e,t){let n=this.questionDegree,r=this.question;if(!n||!r)return;let i=e===n;this.locked.add(n),e&&(this.locked.add(e),this.marks.set(e,i?`correct`:`wrong`)),i||this.marks.set(n,`correct`),this.answeredCount+=1;let a=this.stats.get(n)??{correct:0,total:0};if(a.total+=1,i&&(a.correct+=1),this.stats.set(n,a),i){this.correctCount+=1,this.streak+=1,this.bestStreak=Math.max(this.bestStreak,this.streak);let e=Math.round(5*(this.answerWindow??0)),t=this.config?.speed.scoreMultiplier??1;this.points+=Math.round((10+2*this.streak+e)*t),this.progress=Math.min(20,this.progress+1),this.ports.setSwitch(this.segment,`correct`),this.ports.playCorrectSfx()}else this.streak=0,this.detours.push(this.progress),this.progress=Math.max(0,this.progress-2),this.ports.setSwitch(this.segment,`wrong`),this.ports.playWrongSfx();this.lastResolution={correct:i,timedOut:t,degree:n,pitchClass:r.pitchClass,answered:e},this.resolvedSegment=this.segment,this.answerWindow=null,this.question=null,this.questionDegree=null,this.ports.duckBed(1),this.ports.setAmbientSuppressed(!1),this.ports.onResolved(this.lastResolution),i?this.phase=`RESOLVED`:(this.phase=`DETOUR`,this.detourUntilSegment=this.segment+2,this.detourStart=(this.segment+1)*140,this.detourRevealed=!1,this.ports.beginDetour(this.lastResolution,this.detourStart)),this.progress>=20?this.arrive():this.emit()}arrive(){let e=this.config?.speed.scoreMultiplier??1,t=this.detours.length,n=t===0&&this.whistlesLeft===3;this.points+=Math.round(100*e),this.points+=this.whistlesLeft*15,n&&(this.points+=150),this.arrival={points:this.points,detours:t,medal:t===0?`gold`:t<=2?`silver`:`bronze`,gala:n,bestStreak:this.bestStreak,accuracy:this.answeredCount?this.correctCount/this.answeredCount:0,whistlesLeft:this.whistlesLeft},this.phase=`ARRIVED`,this.ports.duckBed(1),this.ports.setAmbientSuppressed(!1),this.emit(),this.ports.onArrived(this.arrival)}clearQuestion(){this.question=null,this.questionDegree=null,this.locked.clear(),this.marks.clear(),this.answerWindow=null}degreeStats(){let e={};for(let[t,n]of this.stats)e[t]={...n};return e}snapshot(){return{phase:this.phase,progress:this.progress,total:20,points:this.points,streak:this.streak,bestStreak:this.bestStreak,whistlesLeft:this.whistlesLeft,whistlesTotal:3,detours:[...this.detours],answerWindow:this.answerWindow,locked:this.locked,marks:this.marks,lastResolution:this.lastResolution,arrival:this.arrival}}emit(){this.ports.onChange(this.snapshot())}},ih=`expreso-stats`,ah=`expreso-rutas`,oh=`expreso-settings`,sh={bronze:1,silver:2,gold:3};function ch(e,t){try{let n=localStorage.getItem(e);if(!n)return t;let r=JSON.parse(n);return r&&typeof r==`object`?r:t}catch{return t}}function lh(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}function uh(){return ch(ih,{})}function dh(e,t){let n=uh(),r=n[e]??{correct:0,total:0};return r.total+=1,t&&(r.correct+=1),n[e]=r,lh(ih,n),n}function fh(){return ch(ah,{})}function ph(e){let t=fh(),n=t[e.scale];if(!n)t[e.scale]={llegadas:1,gala:e.gala,mejorMedalla:e.medal,mejorScore:e.score,mejorRacha:e.streak,velocidadRecord:e.speedLabel,primeraLlegadaISO:new Date().toISOString()};else{let r=e.score>n.mejorScore;t[e.scale]={llegadas:n.llegadas+1,gala:n.gala||e.gala,mejorMedalla:sh[e.medal]>sh[n.mejorMedalla]?e.medal:n.mejorMedalla,mejorScore:Math.max(n.mejorScore,e.score),mejorRacha:Math.max(n.mejorRacha,e.streak),velocidadRecord:r?e.speedLabel:n.velocidadRecord,primeraLlegadaISO:n.primeraLlegadaISO}}return lh(ah,t),t}function mh(){let e=ch(oh,null);return!e||typeof e.escala!=`string`||!Array.isArray(e.gradosSeleccionados)?null:e}function hh(e){lh(oh,e)}function gh(){for(let e of[ih,ah,oh])try{localStorage.removeItem(e)}catch{}}var _h={gold:`🥇`,silver:`🥈`,bronze:`🥉`},vh=class{board;degreesBox;confirmingDelete=!1;constructor(e,t){this.board=e,this.degreesBox=t}render(){this.confirmingDelete=!1,this.renderBoard(fh()),this.renderDegrees(uh())}renderBoard(e){this.board.innerHTML=``;let n=document.createElement(`div`);n.className=`board-row board-head`;for(let e of[`salon.route`,`salon.state`,`salon.best`,`salon.streak`,`salon.speed`,`salon.since`]){let t=document.createElement(`span`);t.textContent=r(e),n.appendChild(t)}this.board.appendChild(n);for(let n of i){let i=e[n],a=ve(n),o=document.createElement(`div`);o.className=`board-row`,i||o.classList.add(`untravelled`),i?.gala&&o.classList.add(`gala`);let s=document.createElement(`span`);s.className=`board-route`;let c=document.createElement(`span`);c.className=`swatch`,c.style.background=_e[a.biome],s.append(c,document.createTextNode(n)),s.title=`${r(`biome.${a.biome}`)} · ${r(`time.${a.time}`)}`;let l=document.createElement(`span`);l.textContent=i?i.gala?`${_h[i.mejorMedalla]} ${r(`salon.gala`)}`:`${_h[i.mejorMedalla]} ${r(`salon.arrived`)}`:`—`,i&&(l.title=`${i.llegadas} × ${r(`salon.arrived`)}`);let u=document.createElement(`span`);u.textContent=i?String(i.mejorScore):`—`;let d=document.createElement(`span`);d.textContent=i?`×${i.mejorRacha}`:`—`;let f=document.createElement(`span`);f.textContent=i?i.velocidadRecord:`—`;let p=document.createElement(`span`);p.textContent=i?new Date(i.primeraLlegadaISO).toLocaleDateString(t===`en`?`en-GB`:`es-ES`):`—`,o.append(s,l,u,d,f,p),this.board.appendChild(o)}}renderDegrees(e){this.degreesBox.innerHTML=``;let n=document.createElement(`h3`);n.className=`salon-subtitle`,n.textContent=r(`salon.degreeStats`),this.degreesBox.appendChild(n);let i=document.createElement(`div`);i.className=`degree-stats`;let a=0;for(let n of s){let r=e[n]??{correct:0,total:0};a+=r.total;let o=r.total?r.correct/r.total:0,s=document.createElement(`div`);s.className=`degree-stat`,s.title=m[n][t];let c=document.createElement(`span`);c.className=`degree-name`;let l=h[n];c.textContent=l?`${n} (${l})`:n;let u=document.createElement(`div`);u.className=`degree-bar`;let d=document.createElement(`div`);d.className=`degree-bar-fill`,d.style.width=`${Math.round(o*100)}%`,r.total||d.classList.add(`empty`),u.appendChild(d);let f=document.createElement(`span`);f.className=`degree-value`,f.textContent=r.total?`${r.correct}/${r.total}`:`—`,s.append(c,u,f),i.appendChild(s)}if(this.degreesBox.appendChild(i),a===0){let e=document.createElement(`p`);e.className=`option-desc`,e.textContent=r(`salon.empty`),this.degreesBox.appendChild(e)}let o=document.createElement(`button`);o.className=`btn tiny danger`,o.textContent=r(`salon.wipe`),o.onclick=()=>{this.confirmingDelete?(gh(),this.render()):(this.confirmingDelete=!0,o.textContent=r(`salon.wipeConfirm`),o.classList.add(`confirming`))},this.degreesBox.appendChild(o)}},yh=`modulepreload`,bh=function(e,t){return new URL(e,t).href},xh={},Sh=function(e){return e.pathname.endsWith(`.css`)},Ch=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},wh=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=bh(t,n);let r=s(t),i=Sh(r);return Ch(xh,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:yh,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{let i=a=>{t.removeEventListener(`load`,i),t.removeEventListener(`error`,i),a.type===`error`?n(Error(`Unable to preload CSS for ${r}`)):e(a)};t.addEventListener(`load`,i),t.addEventListener(`error`,i)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Th=null;function Eh(){hh({escala:Q.scale,timbre:Q.timbre,velocidad:Q.speed,gradosSeleccionados:_(Q.degrees),volumen:Q.volume,calidad:Q.quality})}function Dh(){let e=mh();if(!e)return;i.includes(e.escala)&&(Q.scale=e.escala),u.includes(e.timbre)&&(Q.timbre=e.timbre),te.some(t=>t.id===e.velocidad)&&(Q.speed=e.velocidad),typeof e.volumen==`number`&&(Q.volume=Math.max(0,Math.min(100,e.volumen))),kh.includes(e.calidad)&&(Q.quality=e.calidad);let t=e.gradosSeleccionados.filter(e=>s.includes(e));t.length>=Ah&&(Q.degrees=new Set(t))}function Oh(){Th||=new vh($(`salon-board`),$(`salon-degrees`)),Th.render(),$(`salon-screen`).classList.remove(`hidden`),$(`salon-screen`).classList.add(`active`)}var kh=[`AUTO`,`LOW`,`MEDIUM`,`HIGH`,`ULTRA`],Q={scale:`C`,timbre:`Piano`,speed:`NORMAL`,degrees:new Set(a),volume:80,quality:`AUTO`},Ah=2;function $(e){let t=document.getElementById(e);if(!t)throw Error(`Elemento no encontrado: #${e}`);return t}function jh(e,t){let n=document.createElement(`button`);if(n.className=`chip`,t?.swatch){let e=document.createElement(`span`);e.className=`swatch`,e.style.background=t.swatch,n.appendChild(e)}return n.appendChild(document.createTextNode(e)),t?.title&&(n.title=t.title),n}var Mh=null,Nh=null,Ph=null,Fh=new gu,Ih=null;function Lh(e){let n=e.correct?r(`hud.correct`):e.timedOut?r(`hud.timeout`):r(`hud.wrong`),i=m[e.degree][t],a=`${n} ${e.pitchClass} (${e.degree} — ${i}).`;return e.timedOut?`${r(`hud.noOrder`)} ${a}`:a}function Rh(e,t){if(!Nh)return;let n=te.find(e=>e.id===Q.speed);Nh.update({progress:e.progress,total:e.total,detours:e.detours,points:e.points,streak:e.streak,speedLabel:r(`speed.${n.id}`),whistlesLeft:e.whistlesLeft,whistlesTotal:e.whistlesTotal,answerWindow:e.answerWindow,urgentWindow:Q.speed===`MASTER`&&(e.answerWindow??1)<.25,message:t??zh(e),locked:e.locked,marks:e.marks})}function zh(e){return e.phase===`DEPARTING`?r(`hud.cadence`):e.phase===`QUESTION`?r(`hud.listen`):e.phase===`DETOUR`&&e.lastResolution?`${r(`hud.detour`)} ${Lh(e.lastResolution)}`:e.lastResolution?Lh(e.lastResolution):r(`hud.rolling`)}function Bh(e=1){let t=$m(Q.timbre,Ih);Fh.playTriad(E(Q.scale,`I`,t),e)}function Vh(e){let t=Object.entries(p[e]).find(([,e])=>e===`I`);return t?t[0]:`C`}var Hh=0;async function Uh(e,t){let n=Hh;for(let r of[`I`,`IV`,`V`,`I`]){if(n!==Hh)return;await Fh.playTriad(E(e,r,t),.9),await new Promise(e=>window.setTimeout(e,2e3))}}function Wh(e){e?Mh?.pause():Mh?.resume(),Nh&&(Nh.paused=e),$(`pause-screen`).classList.toggle(`hidden`,!e),$(`pause-screen`).classList.toggle(`active`,e),e?$(`pause-resume`).focus():document.activeElement?.blur()}function Gh(){Hh++,Wh(!1),$(`menu-btn`).classList.add(`hidden`),Mh?.stop(),Mh&&(Mh.onTick=null),Ph?.stop(),Nh?.hide(),Fh.stopAll(),ag()}var Kh=5e3,qh=1/0;function Jh(e){ph({scale:Q.scale,medal:e.medal,gala:e.gala,score:e.points,streak:e.bestStreak,speedLabel:r(`speed.${Q.speed}`)});let t=Q.scale,n=k(t,$m(Q.timbre,Ih));for(let e of n)Fh.preload(e);Nh?.hide(),$(`hud`).classList.add(`hidden`),qh=performance.now()+Kh;let i=n[0].split(`/`)[1].replace(/\d+\.mp3$/,``);Mh?.beginArrival(i,e.gala,{onArch:e=>void Fh.playNote(n[e],.95),onFinalChord:()=>Bh(1),onStopped:()=>{qh=1/0,Xh(e)}})}var Yh={gold:`🥇`,silver:`🥈`,bronze:`🥉`};function Xh(e){Mh?.stop(),Mh&&(Mh.onTick=null),Nh?.hide(),$(`menu-btn`).classList.add(`hidden`),$(`summary-medal`).textContent=`${Yh[e.medal]} ${r(`medal.${e.medal}`)}${e.gala?` · ${r(`summary.gala`)}`:``}`;let t=$(`summary-stats`);t.innerHTML=``;let n=[[r(`summary.points`),String(e.points)],[r(`summary.detours`),String(e.detours)],[r(`summary.accuracy`),`${Math.round(e.accuracy*100)} %`],[r(`summary.bestStreak`),`×${e.bestStreak}`],[r(`summary.whistlesLeft`),String(e.whistlesLeft)]];for(let[e,r]of n){let n=document.createElement(`div`);n.className=`summary-row`;let i=document.createElement(`span`);i.textContent=e;let a=document.createElement(`strong`);a.textContent=r,n.append(i,a),t.appendChild(n)}$(`summary-screen`).classList.remove(`hidden`),$(`summary-screen`).classList.add(`active`)}function Zh(){return Nh&&Ph||(Nh=new Gm($(`hud`),{onDegree:e=>Ph?.answer(e),onWhistle:()=>{Ph?.useWhistle()&&Mh?.pullWhistle()},onRepeat:()=>Ph?.repeatNote()}),Ph=new rh({playQuestionNote:e=>{Ih=e,Fh.playNote(e.filePath)},playTonicChord:()=>Bh(),playCorrectSfx:()=>{Mh?.playSwitchClunk(),Fh.playCorrect(.55)},playWrongSfx:()=>Fh.playIncorrect(.7),duckBed:e=>Mh?.duckBed(e),setSwitch:(e,t)=>Mh?.setSwitchResult(e,t),setAmbientSuppressed:e=>Mh?.setAmbientSuppressed(e),beginDetour:(e,t)=>Mh?.beginDetour(t),endDetour:()=>Mh?.endDetour(),playReveal:()=>Bh(.85),onChange:e=>{Mh?.setGameProgress(e.progress/e.total),Rh(e)},onResolved:e=>{dh(e.degree,e.correct),Rh(Ph.snapshot(),Lh(e))},onArrived:e=>Jh(e)})),{hud:Nh,game:Ph}}var Qh=[`VALLE`,`SIERRA`,`DESIERTO`,`COSTA`,`PARAMO`],$h=[`AMANECER`,`MEDIODIA`,`ATARDECER`,`CREPUSCULO`,`NOCHE`,`AURORA`],eg={AMANECER:`linear-gradient(180deg,#6d86b5,#f0a874)`,MEDIODIA:`linear-gradient(180deg,#2f74c4,#a9cde6)`,ATARDECER:`linear-gradient(180deg,#41558f,#ee7d45)`,CREPUSCULO:`linear-gradient(180deg,#2a2c66,#b0607f)`,NOCHE:`linear-gradient(180deg,#0a1230,#2b4377)`,AURORA:`linear-gradient(180deg,#0c1c33,#2f9a86)`};function tg(){let e=$(`route-options`);e.innerHTML=``;for(let t of Qh){let n=document.createElement(`div`);n.className=`route-row`;let a=document.createElement(`span`);a.className=`route-land`,a.textContent=r(`biome.${t}`),n.appendChild(a);let o=i.filter(e=>ve(e).biome===t).sort((e,t)=>$h.indexOf(ve(e).time)-$h.indexOf(ve(t).time));for(let e of o){let i=ve(e).time,a=jh(e,{title:`${r(`biome.${t}`)} · ${r(`time.${i}`)}`});a.classList.add(`route-stop`),a.style.setProperty(`--sky`,eg[i]);let o=document.createElement(`small`);o.textContent=r(`time.${i}`),a.appendChild(o);let s=e===Q.scale;a.classList.toggle(`selected`,s),a.setAttribute(`aria-pressed`,String(s)),a.onclick=()=>{e!==Q.scale&&(Q.scale=e,Eh(),tg(),rg())},n.appendChild(a)}e.appendChild(n)}let t=ve(Q.scale);$(`route-key`).textContent=r(`menu.key`).replace(`{k}`,Q.scale),$(`route-desc`).textContent=`${r(`biome.${t.biome}`)}, ${r(`time.${t.time}`)}`}var ng=0;function rg(){let e=$(`curtain`);e.classList.add(`closed`),window.clearTimeout(ng),ng=window.setTimeout(()=>{$(`menu-screen`).classList.contains(`hidden`)||(ig().showcase(Q.scale),requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.remove(`closed`))))},260)}function ig(){return Mh??=new Lm($(`game-canvas`),Q.quality)}function ag(){$(`menu-screen`).classList.remove(`hidden`),$(`menu-screen`).classList.add(`active`),rg()}function og(){let e=$(`timbre-options`);e.innerHTML=``;for(let t of u){let n=jh(r(`timbre.${t}`));n.classList.toggle(`selected`,t===Q.timbre),n.onclick=()=>{Q.timbre=t,Eh(),og()},e.appendChild(n)}}function sg(){let e=$(`speed-options`);e.innerHTML=``;for(let t of te){let n=jh(r(`speed.${t.id}`));n.classList.toggle(`selected`,t.id===Q.speed),n.onclick=()=>{Q.speed=t.id,Eh(),sg()},e.appendChild(n)}let t=te.find(e=>e.id===Q.speed);$(`speed-desc`).textContent=`${ne(t).toFixed(1)} ${r(`menu.seconds`)}, ×${t.scoreMultiplier}`}function cg(e){let t=h[e];return t?`${e.replace(/[a-zñ]+$|ST$/,``)} ${t}`:e}function lg(){let e=$(`diatonic-options`),n=$(`chromatic-options`);e.innerHTML=``,n.innerHTML=``;let i=(e,n)=>{let r=jh(cg(e),{title:m[e][t]});r.classList.toggle(`selected`,Q.degrees.has(e)),r.onclick=()=>{Q.degrees.has(e)?Q.degrees.delete(e):Q.degrees.add(e),Eh(),lg()},n.appendChild(r)};for(let t of a)i(t,e);for(let e of o)i(e,n);let s=Q.degrees.size;$(`degrees-count`).textContent=`${s} ${r(`menu.active`)}`,$(`degrees-warning`).classList.toggle(`hidden`,s>=Ah),$(`start-btn`).disabled=s<Ah}function ug(){$(`only-diatonic-btn`).onclick=()=>{Q.degrees=new Set(a),Eh(),lg()},$(`all-degrees-btn`).onclick=()=>{Q.degrees=new Set([...a,...o]),Eh(),lg()};let e=$(`volume-slider`);e.value=String(Q.volume),e.oninput=()=>{Q.volume=Number(e.value),Mh?.setVolume(Q.volume),Fh.setVolume(Q.volume/100),Eh()};let t=$(`quality-select`);for(let e of kh)t.add(new Option(r(`quality.${e}`),e,!1,e===Q.quality));if(t.onchange=()=>{Q.quality=t.value,Eh(),ig().setQuality(Q.quality),rg()},$(`start-btn`).onclick=()=>{if(Q.degrees.size<Ah)return;console.info(`[ExpresoTonal] settings:`,{...Q,degrees:_(Q.degrees)}),Fh.unlock(),Fh.setVolume(Q.volume/100),Fh.preloadEffects();let e=te.find(e=>e.id===Q.speed);window.clearTimeout(ng),$(`curtain`).classList.remove(`closed`);let t=ig();t.start({scale:Q.scale,speed:e,volume:Q.volume,tonicPitchClass:Vh(Q.scale)});let n=Zh();t.onTick=(e,t)=>n.game.tick(e,t),n.hud.show(),n.hud.setDegrees(_(Q.degrees)),Ih=null,n.game.start({scale:Q.scale,degrees:Q.degrees,timbre:Q.timbre,speed:e}),$(`menu-screen`).classList.add(`hidden`),$(`menu-screen`).classList.remove(`active`),$(`menu-btn`).classList.remove(`hidden`);let r=d(Q.timbre),i=++Hh;Uh(Q.scale,r).then(()=>{i===Hh&&n.game.getPhase()===`DEPARTING`&&(n.game.beginRolling(),t?.releaseBrakes())})},$(`salon-btn`).onclick=()=>Oh(),$(`salon-back`).onclick=()=>{$(`salon-screen`).classList.add(`hidden`),$(`salon-screen`).classList.remove(`active`)},$(`pause-resume`).onclick=()=>Wh(!1),$(`menu-btn`).onclick=()=>Wh(!0),$(`pause-quit`).onclick=()=>Gh(),$(`summary-menu`).onclick=()=>{$(`summary-screen`).classList.add(`hidden`),$(`summary-screen`).classList.remove(`active`),ag()},$(`summary-retry`).onclick=()=>{$(`summary-screen`).classList.add(`hidden`),$(`summary-screen`).classList.remove(`active`),$(`start-btn`).click()},$(`summary-salon`).onclick=()=>Oh(),Jm()){let e=$(`fullscreen-btn`),t=()=>{$(`fullscreen-label`).textContent=r(Ym()?`game.exitFullscreen`:`game.fullscreen`)};t(),Zm(t),e.classList.remove(`hidden`),e.onclick=()=>{e.blur(),Xm()},window.addEventListener(`keydown`,e=>{e.key.toLowerCase()!==`f`||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target instanceof HTMLSelectElement||(e.preventDefault(),Xm())})}window.addEventListener(`keydown`,e=>{e.key===`Escape`&&Mh?.isActive()&&($(`pause-screen`).classList.contains(`hidden`)?Mh.isArriving()?performance.now()>=qh&&Mh.skipArrival():Wh(!0):Wh(!1))})}n(),document.title=t===`en`?`Tonal Express — Storm Studios`:`Expreso Tonal — Storm Studios`,Dh(),tg(),og(),sg(),lg(),ug(),rg(),new URLSearchParams(window.location.search).has(`dev`)&&(wh(()=>import(`./harness-D_yqJFFZ.js`).then(e=>e.mountDevHarness()),[],import.meta.url),Object.defineProperty(window,"ExpresoF2",{configurable:!0,get:()=>({journey:Mh,hud:Nh,game:Ph,snapshot:()=>Mh?.getSnapshot()??null,gameSnapshot:()=>Ph?.snapshot()??null})}));export{hu as a,v as c,S as d,pu as i,p as l,nh as n,f as o,gu as r,i as s,eh as t,E as u};
# Grabación del tutorial v5 en inglés

Plan: content/tutoriales/secuenciador-v5-en.json. Usa las 39 líneas exactas de guion-clips.txt y los 39 alineamientos N_Chapter_1.words.json de .local-work/video-secuenciador-v5-audio-en. Las 125 acciones habladas están ancladas a palabras inglesas; occurrence distingue repeticiones. Se conservan las comprobaciones de ±150 ms para gestos, ±40 ms para vistas previas/cursor y silencio PCM de la ronda 4.

Los tres proyectos -en.json mantienen la misma música que sus equivalentes españoles y traducen títulos, voces y escenas. El proyecto vacío de la app tiene nombres internos españoles aun en /en/; primeProject prepara el borrador inglés en el almacenamiento del contexto aislado, desde la página del curso y antes de grabar. No se modifica el producto ni el perfil de navegador de Luis.

Se comprobaron 78 selectores reales en /en/curso-armonia y /en/sequencer/v5, incluyendo menús Archivo/contextual, SATB, figuras matemáticas y Key · meter. Inventario y capturas: .local-work/tutorial-v5-ensayo-en/selectores-en.json, studio-en-aria.txt, file-en-aria.txt, context-en-aria.txt. Los selectores dinámicos de Teclas, MIDI y micrófono se comprueban recorriendo el plan.

Los ensayos usan --reuse-build y --samples .local-work/piano-samples. El ensayo rápido queda en .local-work/tutorial-v5-ensayo-en/rapido y el de video en .local-work/tutorial-v5-ensayo-en. El servidor español se respetó y la espera del puerto cada minuto quedó en espera-puerto.log.

Para montar la vista de revisión con narración:

node scripts/sequencer/montar-ensayo-v5.mjs .local-work/tutorial-v5-ensayo-en --plan content/tutoriales/secuenciador-v5-en.json

El argumento --plan es opcional: sin él se conserva el comportamiento español anterior.

Grabación final (compila producción, inicia 3100 y cierra su servidor al terminar):

node scripts/sequencer/grabar-tutorial-v5.mjs content/tutoriales/secuenciador-v5-en.json --clips .local-work/video-secuenciador-v5-audio-en --out .local-work/tutorial-v5-final-en --samples .local-work/piano-samples

node scripts/sequencer/revisar-tutorial-v5.mjs .local-work/tutorial-v5-final-en

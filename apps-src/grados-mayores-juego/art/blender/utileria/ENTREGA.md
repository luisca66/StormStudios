# Entrega · Astra · 2026-12-22

`modelar-utileria.py` genera las once piezas solicitadas usando el kit compartido, sin modificarlo. Estética: hierro pavonado con corrosión, latón antiguo, roble curtido, seda ocre y mimbre. Incluye celosía, escalerilla, óptica separada, aisladores, red del globo y barco de vapor con grúa y batisfera.

## Ejecutar (Claude)

Con Blender 4.5.3, desde esta carpeta:

```powershell
$env:UTIL_RENDER='1'
blender --background --python modelar-utileria.py
```

También admite el ejecutor bpy habitual. Astra no ha cargado Blender.

- Escribe `../../../src/3d/assets/utileria.json` relativo a esta carpeta únicamente al ejecutar el script.
- `UTIL_RENDER=1` produce `render-conjunto.png`, 1800×900, Cycles, 48 muestras. Por defecto no renderiza.
- La consola muestra `UTIL_TRIANGLES` con conteos evaluados y `UTIL_OK` al terminar.
- Comprueba los presupuestos después de evaluar biseles y antes de reemplazar el JSON. Valida atributos finitos y longitudes coincidentes.
- Exportación agrupada por pieza y clase `paint`, `metal`, `lamp`, con position, normal, color RGB lineal e index. Conserva normales de esquina y color por esquina para desgaste y vetas; resolución de exportación de seis decimales.

## Coordenadas e integración

Metros, Y arriba, vía hacia −Z; conversión del kit `(x,-z,y)` y retorno `(x,z,-y)`. Todas las geometrías están en coordenadas locales. `pivots` contiene puntos de colocación; no se restan de los vértices.

Brazo: eje local cero, extremo +X a 1.5 m; colocar en `(0,3.6,0.09)`. Cristal: local cero; colocar en `(-0.19,3.28,0.09)` respecto al mástil. Para animarlo junto al brazo, usar el desplazamiento local `(-0.19,-0.32,0)` bajo el grupo giratorio del brazo. Disco: centro local cero, frente +Z, colocación `(0,2.45,0.15)`. Los demás pivotes son cero.

Globo: centro de envolvente en cero, cima +10, fondo de cesta −16 (26 m total). Barco: flotación Y=0, eslora Z de −17 a +17, proa −Z. El render mueve las piezas solo después de exportar; no altera coordenadas del JSON.

## Estado comprobado

Sintaxis Python comprobada con AST, sin importar bpy ni generar cachés. Once nombres presentes. Solo se escribieron este documento y el generador dentro de utileria; sin cambios en src, kit.py ni git. No se ejecutó Blender: conteos finales, normales visibles y calidad artística siguen pendientes de revisión por Claude. La aspiración AAA requiere esa revisión en el motor y no se da por acreditada con la sintaxis.

Siguiente paso: ejecutar con UTIL_RENDER=1, revisar el contacto visual y UTIL_TRIANGLES antes de integrar. No se genera .blend ni GLB; el entregable de juego es JSON.

HQ_RESULTADO {"tema":"expreso-utileria","fecha":"2026-12-22","agente":"Astra","estado":"comprobado","resultado":"Generador de once piezas y entrega preparados dentro del alcance autorizado.","prueba":"Sintaxis Python comprobada por AST; Blender y revision visual pendientes."}

Registro conservado aquí por la restricción explícita de escritura solo en utileria; no se modificó la ficha compartida.

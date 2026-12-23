# 5R55E · Ensayo de régimen en Node

**Etapa 2 detenida.** En D / 1010 el tren supera el trabajo neto de entrada en 31,514 J con el juego nominal. Se conserva el banco para reproducir y estudiar el error. Ninguna de las nueve corridas archivadas logró régimen en el intervalo de motor disponible.

## Uso

Desde la raíz con Node 24, sin compilar el visor. El banco sólo lee los datos de geometría incluidos en `trenes.html`. Cada señal se aplica desde reposo en un banco nuevo.

```sh
npm run test:regimen
node regimen/serie.mjs resultados --resumir
node regimen/auditar-energia.mjs > energia-nueva.jsonl
```

El segundo comando procesa los JSON ya guardados en el paquete. El tercero repite únicamente el caso nominal D / 1010 hasta salir de la curva, con el trabajo por par de dientes. Para un ensayo individual se usa `node regimen/casos.mjs D 1010 1 nuevos`. Para repetir el conjunto se usa `npm run medir:regimen -- nuevos`. Usar una carpeta nueva para mantener los registros originales separados. La serie automática termina con código 2 al encontrar un grupo con exceso de energía o una interrupción sin diagnóstico. D3 ya se había lanzado durante la comprobación de D2. La serie protegida se detiene antes de D3 al reproducir estos datos.

## Qué se mide

- Los mandos son palanca, SSA a SSD, EPC, TCC, temperatura y bomba. En las pruebas la presión se resuelve al inicio con el circuito en equilibrio y se sostiene. El pistón transforma presión en fuerza tras vencer el resorte y la holgura. Las bandas y discos reciben límites de par. Con TCC abierto, el motor y el convertidor entregan par al porta 267. La flecha 228 recibe inercia y resistencia viscosa. No se prescriben velocidades ni relaciones. No se estudia el llenado durante un cambio.
- Se usa el máximo menos el mínimo de la velocidad de salida, dividido por la menor magnitud, en 100 ms completos con signo constante y distinto de cero. El límite estricto es 0,001. Cada paso de 50 µs actualiza los extremos, incluidos los subpasos. Se anota el primer cumplimiento de la salida. Para publicar una relación se verifica también la estabilidad de la turbina y el balance. La relación es ω267 / ω228, con signo negativo en reversa. El desvío es 100 × (relación / referencia − 1). Una celda vacía indica que falta una medición válida.
- D1…D5 y R identifican ensayos por sus señales. Las etiquetas y referencias se usan en el informe. No hay ninguna marcha detectada en los datos obtenidos. Los JSON guardan una muestra de telemetría por 10 ms y el último estado. El detector usa todos los pasos internos. En D / 1010 con juego 1,2 y D / 1100 con juego 1 se dividió un paso en dos por alternancia de contactos. El máximo es de 12 subdivisiones en profundidad. Si falta el campo divisiones en los primeros archivos, su valor fue cero.
- El calor de una cara se calcula integrando el trabajo disipado. El registro de patinaje usa potencia disipada mayor que 10⁻⁸ W, umbral numérico heredado. Un giro en sentido libre con par nulo queda excluido. Los nombres ofree, bfree, fwd, od e int corresponden a rueda libre OD 273, rueda trasera 385, avance, banda OD e intermedia.
- Las magnitudes de energía se dan en J, par en N·m, presión en psi, tiempo en ms, ángulo en rad y velocidad en rad/s salvo las rpm explícitas. El contador de pasos sólo cuenta pasos aceptados. El último paso cruza 5250 rpm. Nunca se evalúa el par del motor fuera de su intervalo. El horizonte de seguridad es de 120 s.

## Procedencia y dependencias

| Clasificación | Parámetro | Resultados que dependen de él |
|---|---|---|
| De manual | [Ford Ranger 2001, folleto, página 7](https://www.therangerstation.com/resources/pdf_documents/2001_ford_ranger_brochure.pdf#page=7), motor 4.0 SOHC, 238 lb·pie a 3000 rpm y 207 hp a 5250 rpm | Puntos de anclaje del par y último punto documentado. No se conoce aquí el corte de encendido. |
| De manual | Referencias Ford indicadas en el encargo, 2,47 / 1,86 / 1,47 / 1,00 / 0,75 / −2,10 | Sólo comparación posterior. Las señales de ensayo se conservan del banco. |
| Estimado | Plena carga fija, parábola con vértice en el par máximo, inicio a 700 rpm, inercias adicionales del motor e impulsor de 0,30 y turbina de 0,10 kg·m² | Par, aceleraciones, duración, deslizamiento, calor y balance de cada corrida. |
| Estimado | [Mapa genérico de MathWorks](https://www.mathworks.com/help/autoblks/ref/torqueconverter.html), interpolación de K y TR para s = ωt / ωi entre 0 y 0,97. De 0,97 a 1 se lleva 1/K² linealmente a cero y se mantiene TR. TCC = 0 | Tp = (ωi/K)², Tt = TR × Tp. J × dωi/dt = Tmotor − Tp. El estator reacciona por la diferencia de pares. No se dispone del mapa del convertidor de esta unidad. |
| Estimado | Escenario heredado a 90 °C, bomba de 350 psi, EPC de 0,32 en D y 0,52 en R, μ de 0,10, pretensado de las levas representado por 50 N/mm y geometría de contacto del banco. Los valores de resortes, áreas, fricción y masas sin medición física se consideran estimados. | Presión, fuerzas, capacidades, trabajo, patinaje y velocidades. El límite heredado de la rueda libre es μ × 50 × cantidad × longitud en mm × radio en m. |
| Estimado | Ranger 4×2 de referencia. Masa equivalente 3750 lb, radio geométrico 0,348 m y diferencial 3,55 de trenes/vehiculo.js. Inercia a la salida 16,34552 kg·m² y arrastre 0,02 N·m·s/rad. Arranque centrado desde reposo sin freno ni precarga externa. | Aceleración, carga y tiempo hasta el límite del motor. No incluye una curva completa de resistencias de carretera. |
| Medido en el modelo | Geometría del banco de la etapa 1. Multiplicadores de ensayo 0,8 / 1 / 1,2 sobre la anchura angular de 40 uniones de estrías y almenas, conservando sus centros. | Contactos, tiempos y energía. Los perfiles de los dientes, las carreras de los pistones y los ajustes de banda permanecen iguales. La geometría OD sigue pendiente de validación física. |
| Medido en el modelo | Presiones resueltas, capacidades calculadas, velocidades, trabajo de contacto, tiempos, calor y variación mínima. | Cada observación depende del conjunto de datos y supuestos anterior. No es una medición de la camioneta. |

## Diagnóstico

D1 agota el par de las ruedas libres 273 y 385. En D2 domina la 385 y en D3 domina la 273. Cada una de las identificadas disipa durante el 100 % de la ventana final en los tres juegos. El límite común procede del modelo de rueda libre en trenes/friccion.js. Sus capacidades de 49,735 y 93,135 N·m carecen de validación en una pieza real. El ensayo a plena carga con EPC fijo es un supuesto de prueba. No demuestra que haya una avería física.

En D2 nominal, ΔEcin + Q − Wneto = 31,514 J desde reposo. El trabajo externo se evalúa con la velocidad al final del paso, como en el banco. La repetición distribuye el exceso en +159,975 J de los dientes, −14,812 J de estrías y −113,648 J del término discreto ½ Σ I Δω². En energia-D2.jsonl, i es el paso, trabajo suma el trabajo por tipo, porPar desglosa dientes y total es el residuo acumulado de la identidad de impulsos. El campo maxErrorEnergia de los JSON convencionales sólo comprueba la contabilidad entre motor y tren, no la pasividad de los dientes.

El foco para revisión es la pendiente por intervalo de muestras en od/contacto.js frente al límite geométrico de la pose final usado en trenes/mecanica.js. El trabajo positivo se ha localizado en los contactos dentados. La causa geométrica exacta aún no se ha aislado. No se aplicó corrección alguna ni se dedujo una relación a partir del transitorio.

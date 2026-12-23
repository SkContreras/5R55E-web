# Etapa 5 · Banco de la 5R55E

Son arranques simulados independientes en Node, con la hidráulica en equilibrio al inicio. No son mediciones de la camioneta ni una secuencia de cambios con el vehículo en marcha. El visor no se ejecuta.

## Reproducir

Se probó con Node 24, Bash y xargs. Desde la raíz del banco, sin instalar paquetes, elige un directorio de salida nuevo sin espacios. El paso de verificación relee todas las trazas.

```sh
set -euo pipefail
node --test tests/estacion.test.js tests/acuna.test.js tests/hertz.test.js
bash hertz/serie.sh repeticion/lote | xargs -P 4 -n 8 node hertz/caso.mjs
bash hertz/barrido.sh repeticion/barrido | xargs -P 4 -n 8 node hertz/caso.mjs
node hertz/verificar.mjs repeticion
node hertz/tablas.mjs repeticion
```

Para repetir una sola corrida usa, por ejemplo, `mkdir -p prueba && node hertz/caso.mjs prueba D1100 hertz 100 base 1.5 0.10 1`. Tras el destino van palanca con los cuatro bits SSA/SSB/SSC/SSD, modelo, carga porcentual de motor, orientación de INT, ángulo interior en grados, μ estático de las ruedas y divisor del paso. En modo ideal se ignoran ángulo y μ. Usa `inv` sólo para la hipótesis del anclaje. El resto de corridas se identifica en los scripts de serie.

## Qué se calcula

- **Acuñamiento ideal** (`ideal`). Reacción unilateral sin límite de presión, con impulsos separados de la reacción continua. Las bandas y los paquetes siguen limitados. Los campos de capacidad positiva de las ruedas quedan vacíos en las tablas.
- **Capacidad estimada** (`hertz`). Se resuelven ambos contactos cilíndricos por leva. En cada apoyo, 1/E* = (1−ν₁²)/E₁ + (1−ν₂²)/E₂. Para el apoyo interior se suman 1/ρ y 1/R, para el exterior se resta 1/R por concavidad. La presión máxima de Hertz es √(N E*/(π L R*)). Por tanto N admisible = π L R* p²/E*. Las longitudes son mm, los esfuerzos MPa y las fuerzas N.
- El brazo común d = Ri sen αi = Re sen αe da una resultante admisible por leva igual al menor de Ni/cos αi y Ne/cos αe. El par es n d veces esa resultante dividido entre 1000, en N·m. La demanda tangencial relativa a la normal es tan α en cada interfaz. La ley exige tan α < μ en las dos. Si falla el bloqueo se anula el par. La igualdad es el borde, no una reserva de adherencia.
- En capacidad estimada se usa el límite elástico como tope de par disipativo. La superación de una presión de contacto también puede causar daño, que aquí no se simula. No se modelan cambios de geometría con la deformación ni temperatura local, fatiga o fricción dinámica de la leva tras perder la cuña. El reparto uniforme y el ancho completo hacen optimista la capacidad. Las rutas históricas de otras etapas siguen disponibles para reproducirlas. Ningún ensayo de etapa 5 emplea una carga lineal prefijada.
- El mando hidráulico determina capacidades antes de integrar el movimiento. Se simulan carretes y actuadores en equilibrio, sin transitorio de llenado ni control de presión dependiente de la carga. La curva de motor se multiplica por 0,25, 0,50 o 1,00. El convertidor aplica par según su mapa. Los contactos, las inercias y la carretera determinan las velocidades. La carga indicada no equivale a una posición de pedal calibrada.
- Se detiene cada corrida en el primer intervalo de 100 ms sin patinaje bajo carga y con (máximo − mínimo) / mínimo absoluto de la relación turbina/salida < 0,001, sin atravesar cero. Se excluyen las ventanas completas sin transmisión de par. Límite de la curva a 5250 rpm y guarda de tiempo de 120 s. Paso nominal de 0,05 ms dividido en los eventos. Se controla en cada segmento el residuo absoluto acumulado de la caja y del sistema con motor, en J. El giro libre, la pérdida de cuña y la saturación con deslizamiento se registran por separado.
- Las etiquetas D1 a D5 y R en las tablas identifican el ensayo de cada señal. Sólo el cociente observado al validar se informa como relación. El catálogo se lee en el posproceso. Las comparaciones de reversa usan la magnitud. La referencia analítica de cada elemento divide su capacidad en el sentido solicitado entre su reacción por N·m de turbina. Sólo es estática. En D3 el cociente de fuerzas sobre un satélite exige M_INT = (27/57) Tt. En R la reacción del porta es (1+57/27) Tt en magnitud. La tabla INT distingue esa demanda del par efectivo que se pudo transmitir.

## Datos y procedencia

| Clasificación | Datos | Alcance |
|---|---|---|
| De manual | 24 levas de sobremarcha, 26 de baja. Ancho de patín 0,460 pulgadas en 273 y diámetro interior de trabajo de referencia de 2,70 pulgadas en 385 para 4,0 L | Catálogos y documentación del componente. Ver fuentes en la página 6 del informe. Confirmar versión y desgaste |
| Estimado | 273 con radios de pista 27,485 y 35,500 mm. 385 con radio exterior 42 mm y ancho axial 20,893 mm | Geometría heredada de la malla. La altura de jaula no certifica la pista. Se asume que cargan todas las levas |
| Estimado | 100Cr6, 60 a 64 HRC, E = 206 GPa, ν = 0,30 y presión nominal de 4200 MPa como límite de trabajo de ambos apoyos | [Material de referencia GMN](https://www.gmn.de/en/freewheel-clutches/components/sprags/) y [presión GMN](https://www.gmnbt.com/resources/guides/sprag-clutch/torque-and-hertzian-pressure-guide/). Falta el dato metalúrgico Ford |
| Estimado | Radios locales de 4,50 y 4,52 mm, αi = 1,5° y μ = 0,10 en ambas ruedas | [Radios de otro diseño, tabla 1](https://doi.org/10.16578/j.issn.1004.2539.2023.11.020) y [rango genérico de ángulo inicial](https://patents.google.com/patent/EP2174032A1/en). Se conserva la curvatura al barrer el ángulo |
| De manual | 238 lb·pie a 3000 rpm y 207 hp a 5250 rpm. Relaciones Ford facilitadas para comparación | [Folleto Ranger 2001](https://www.therangerstation.com/resources/pdf_documents/2001_ford_ranger_brochure.pdf#page=7) y referencias del encargo |
| Estimado | Interpolación parabólica del par, [mapa genérico del convertidor](https://www.mathworks.com/help/autoblks/ref/torqueconverter.html), inercias, carretera, juego y flancos de los tres trenes, hidráulica, fricción y palancas heredadas | La corrección geométrica OD de −0,5 módulos del satélite en el banco previo se conserva. No hay nueva calibración |
| Estimado | Bomba a 350 psi, 90 °C, EPC 0,32 en D y 0,52 en R, TCC abierto, fricción de discos y bandas 0,10 | Condiciones fijas de simulación. Barrer μ de leva no modifica las bandas |
| Medido | Tiempos, velocidades, par, calor, estados y residuos de cada traza | Medido en el modelo indicado en cada fila, con las hipótesis anteriores. Los resultados ideales son independientes del material, del ángulo y de las dimensiones de las levas |

## Archivos

Cada resumen JSON guarda mando, modelo y estado de los elementos. Los CSV se guardan en UTF-8 con separador coma y punto decimal. Las trazas comprimidas incluyen tiempos en s, velocidades en rad/s, par en N·m y energía en J. Q273, Q385 y Qint son calor por segmento. Los balances son acumulados.

- **resultados** reúne 36 arranques base y seis diagnósticos con INT invertida. Una celda de relación vacía significa que no validó.
- **mapa** contiene cada contacto, su sentido activo, demanda equivalente, pico dinámico y márgenes. TCC queda abierto en todos los casos. **convertidor** resuelve el equilibrio impulsor/motor a valores de s dados como referencia independiente, sin imponerlos a la simulación.
- **INT** compara la demanda con ambas orientaciones en el pico y al terminar. **ruedas** desglosa los cálculos de Hertz. **angulos** calcula ángulos mínimos para demandas de referencia y no incluye impulsos.
- **barrido** contiene 29 ángulos por 41 coeficientes al 100 %. **frontera** contiene las 60 simulaciones adicionales, incluido el refinamiento de D1. Con igual α interior y μ en ambas ruedas, μ sólo permite o impide el acuñamiento. Se reutiliza la trayectoria si ambas capacidades coinciden exactamente, con una comprobación en cada punto. Los casos sin cuña comparten la trayectoria de capacidad cero. El punto central se toma del lote base.
- **energia** da los dos residuos máximos absolutos por corrida. Las 102 simulaciones se comprueban por separado. Las tablas, los gráficos y las fronteras heredan las hipótesis del modelo de cada fila.

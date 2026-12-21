# Ford 5R55E · Fase 1.1 · Ranger 2001 4.0 L 4×2

[Descargar el PDF de 14 páginas](fase-1.pdf) · [Volver al proyecto](../README.md)

| Página | Apartado | Página | Apartado |
| --- | --- | --- | --- |
| 1 | [Verificación de la 5R55E](#balance) | 8 | [Avance automático de D1 a D5](#avance) |
| 2 | [Órdenes por rango y marcha](#mando) | 9 | [Manuales 2 y 1](#manuales) |
| 3 | [Bandas, embragues y ruedas libres](#elementos) | 10 | [Sobremarcha cancelada](#cancelada) |
| 4 | [Presión en las cámaras](#camaras) | 11 | [Convertidor y bloqueo TCC](#convertidor) |
| 5 | [EPC y presión de línea](#presion) | 12 | [Dictamen de las discrepancias](#dudas) |
| 6 | [Bomba, regulación y pilotos](#alimentacion) | 13 | [Páginas y láminas hidráulicas](#fuentes) |
| 7 | [Estacionamiento, neutral y reversa](#reversa) | 14 | [Tablas y apartados sin paginación](#registro) |

<a id="balance"></a>

## 1. Verificación de la 5R55E

**Ford Ranger 2001 · 4.0 L SOHC · 4×2 · VIN E.** La tabla de servicio identifica el ensamble 1L5P-DA. Las tablas corresponden a esa aplicación. La identificación de la caja instalada sigue abierta. [ID][ref-ID] [Placa][ref-Placa] [Tag][ref-Tag] [A3][ref-A3]

> **Resultado.** Se adoptan las órdenes y aplicaciones de Ford 2001 para 14 estados. Las nueve láminas generales cubren diez estados porque P y N comparten una. Para C1–C4 se reconstruye el recorrido con las ramas documentadas y se señala cada inferencia. [S][ref-S] [SM][ref-SM] [B][ref-B] [FD][ref-FD]

### Decisiones que cambian la lectura de las tablas

| Caso | Conclusión de la revisión | Evidencia |
| --- | --- | --- |
| Primera y TCC | Las flechas del convertidor se invierten entre las dos figuras. Se documentan las dos posiciones de la moduladora. La estrategia de bloqueo depende del PCM. | [F109][ref-F109] [Det06][ref-Det06] [A6][ref-A6] |
| Segunda y quinta | Se aplica la banda delantera. En quinta, la presión en la cámara de liberación intermedia explica por qué INT queda libre aunque haya presión de aplicación. | [F113][ref-F113] [F131][ref-F131] [B][ref-B] [Elementos][ref-Elementos] |
| Cuarta y manual 2 | El embrague directo recibe presión en cuarta. La palanca en 2 mantiene la tercera relación, con retención. | [F125][ref-F125] [Det11][ref-Det11] [SM][ref-SM] [F137][ref-F137] [A5][ref-A5] |
| O/D OFF | En C1 se adopta SSA activado. En C3 la tabla indica SSD activado con nota de tiempo. Se separan la orden, la presión de retención y el freno motor. | [S][ref-S] [FA][ref-FA] [ExN][ref-ExN] [B][ref-B] |
| Presiones | Se usan las especificaciones Ford a 1000 rpm para el motor 4.0 SOHC. La fila de P carece de valores propios. | [L][ref-L] [L2][ref-L2] [Prueba][ref-Prueba] [A24][ref-A24] |

**Qué sigue abierto.** Para comprobar la retención con O/D OFF en la unidad concreta hacen falta la identificación del PCM y un registro sincronizado de marcha, SSD y presión de CCL. Las tablas de diagnóstico identifican los elementos que intervienen. [Diag260][ref-Diag260] [S][ref-S] [A26][ref-A26]

### Cómo seguir un circuito

Consulte las órdenes, los elementos y las cámaras en las pp. 2–4. Siga la alimentación común en las pp. 5–6 y añada el recorrido del rango en las pp. 7–10. El convertidor se trata por separado en la p. 11. Las decisiones y el índice de fuentes ocupan las pp. 12–14.

**Citas.** F, A y G indican la página impresa de las láminas Ford, ATSG y la guía Ford, respectivamente. Las demás claves enlazan directamente con figuras o apartados sin folio impreso. Det01–Det14 indican el orden en Fluid Diagrams. El índice de las pp. 13–14 identifica cada clave. [FD][ref-FD] [ATSG][ref-ATSG] [G134][ref-G134]

<a id="mando"></a>

## 2. Órdenes por rango y marcha

**1** significa activado y **0** desactivado. Se leen SSA, SSB, SSC y SSD de izquierda a derecha. EPC es de fuerza variable (VFS). Su columna indica el grupo de prueba de la p. 5. El TCC se modula por ancho de pulso (PWM). Se indica el estado dibujado. [A6][ref-A6] [A22][ref-A22] [PCM][ref-PCM] [L][ref-L]

| Rango | SSA | SSB | SSC | SSD | EPC | TCC | Condición | Fuentes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P | 1 | 0 | 0 | 0 | P | Libre | Trinquete puesto. | [S][ref-S] [F97][ref-F97] [G134][ref-G134] |
| R | 1 | 0 | 0 | 0 | R | Libre | SSD sin masa en la lámina. | [S][ref-S] [SP1][ref-SP1] [F103][ref-F103] |
| N | 1 | 0 | 0 | 0 | N | Libre | Salida libre. | [S][ref-S] [F97][ref-F97] [G134][ref-G134] |
| D1 | 1 | 0 | 0 | 0 | D | Ambos | Dos dibujos, ver p. 11. | [S][ref-S] [F109][ref-F109] [Det06][ref-Det06] |
| D2 | 1 | 0 | 1 | 0 | D | Libre | Segunda con nota 1. | [S][ref-S] [F113][ref-F113] |
| D3 | 1 | 1 | 0 | 0 | D | Libre | SSB pilota 2–3. | [S][ref-S] [F119][ref-F119] [Det03][ref-Det03] |
| D4 | 0 | 0 | 0 | 0 | D | Libre | Directo aplicado. | [S][ref-S] [F125][ref-F125] [Det11][ref-Det11] |
| D5 | 0 | 0 | 1 | 0 | D | Libre | SSC descarga OSR. | [S][ref-S] [F131][ref-F131] [Det12][ref-Det12] |
| C1 | 1 | 0 | 0 | 0 | D | SD | Prevalece la especificación. | [S][ref-S] [SP][ref-SP] [FA][ref-FA] [A7][ref-A7] |
| C2 | 1 | 0 | 1 | 0 | D | SD | Segunda con nota 1. | [S][ref-S] [B][ref-B] [SP][ref-SP] |
| C3 | 1 | 1 | 0 | 1² | D | SD | Tiempo de SSD condicionado. | [S][ref-S] [SP][ref-SP] [ExN][ref-ExN] [S02][ref-S02] |
| C4 | 0 | 0 | 0 | 1 | D | SD | Retención confirmada. | [S][ref-S] [B][ref-B] [CCL][ref-CCL] |
| M2 | 1 | 1 | 0 | 1 | 2 | Libre | Tercera. Admite bloqueo. | [SM][ref-SM] [F137][ref-F137] [Rangos][ref-Rangos] |
| M1 | 1 | 0 | 0 | 1 | 1 | Libre | Primera ya establecida. | [SM][ref-SM] [F143][ref-F143] [A5][ref-A5] |

**D** permite cinco marchas. **C** identifica D con sobremarcha cancelada por el pulsador TCS y la luz TCIL encendida. **SD** indica que no hay dibujo propio del TCC en esa marcha. **M2 y M1** son posiciones de la palanca. [G134][ref-G134] [G135][ref-G135] [A4][ref-A4] [A5][ref-A5] [FD][ref-FD]

> **Notas 1 y 2.** La copia Ranger 2001 conserva los superíndices sin el texto. Explorer 2001 5R55E y Ranger 2002 explican 1 como control por el PCM y 2 como duración de activación dependiente de la calibración. Es una interpretación comparativa. No fija el tiempo de SSD en esta Ranger. [S0][ref-S0] [SP0][ref-SP0] [Ex][ref-Ex] [ExN][ref-ExN] [S02][ref-S02]

<a id="elementos"></a>

## 3. Bandas, embragues y ruedas libres

El freno motor sigue la tabla de aplicación Ford. Las ruedas se leen en orden **tracción / retención**. H = sostiene, OR = gira libre, NE = sin efecto, s/d = casilla vacía. La columna de embragues comprende los paquetes internos. El TCC figura por separado en la p. 2. [B][ref-B] [B99][ref-B99] [A7][ref-A7]

| Rango | Banda | Embragues | Delantera | Trasera | Freno | Fuentes |
| --- | --- | --- | --- | --- | --- | --- |
| P | — | — | s/d | s/d | NE | [B][ref-B] [F97][ref-F97] |
| R | L/R | DIR | H / OR | s/d | NE | [B][ref-B] [F103][ref-F103] |
| N | — | — | s/d | s/d | NE | [B][ref-B] [F97][ref-F97] |
| D1 | — | FWD | H / OR | H / OR | No | [B][ref-B] [F109][ref-F109] |
| D2 | OD | FWD | OR / OR | H / OR | No | [B][ref-B] [F113][ref-F113] |
| D3 | INT | FWD | H / OR | OR / OR | No | [B][ref-B] [F119][ref-F119] |
| D4 | — | FWD + DIR | H / OR | OR / OR | No | [B][ref-B] [F125][ref-F125] |
| D5 | OD | FWD + DIR | OR / OR | OR / OR | No | [B][ref-B] [F131][ref-F131] |
| C1 | — | FWD | H / OR | H / OR | No | [B][ref-B] [S][ref-S] |
| C2 | OD | FWD | OR / OR | H / OR | No | [B][ref-B] [S][ref-S] |
| C3 | INT | FWD | H / OR | OR / OR | No | [B][ref-B] [S][ref-S] [Diag][ref-Diag] |
| C4 | — | FWD + DIR + CCL | H / OR | OR / OR | Sí | [B][ref-B] [CCL][ref-CCL] |
| M2 | INT | FWD + CCL | H / OR | OR / OR | Sí | [B][ref-B] [F137][ref-F137] |
| M1 | L/R | FWD + CCL | H / OR | H / OR | Sí | [B][ref-B] [F143][ref-F143] |

**OD** es la banda delantera, **INT** la intermedia y **L/R** la de baja y reversa. **FWD** impulsa la corona de avance. **DIR** acciona el solar de avance en cuarta, quinta y reversa. **CCL** acopla el conjunto delantero para transmitir retención. [Elementos][ref-Elementos] [FWD][ref-FWD] [DIR][ref-DIR] [CCL][ref-CCL]

— indica que Ford no marca aplicación. C1–C4 corresponden a las filas con TCIL encendida. En C3 la tabla no marca CCL aunque hay una orden SSD condicionada y un diagnóstico de retención. La p. 10 delimita ese caso. [B][ref-B] [S][ref-S] [Diag260][ref-Diag260] [ExN][ref-ExN]

> Las ruedas libres reaccionan al sentido del par. Con CCL o L/R aplicados hay otra vía mecánica de sujeción. H/OR es la clasificación Ford y no cuantifica cómo se reparte el par. Véanse las diferencias de segunda y M1 en la p. 12. [CCL][ref-CCL] [B][ref-B] [A7][ref-A7] [B99][ref-B99]

<a id="camaras"></a>

## 4. Presión en las cámaras

**P** indica presión dibujada en rojo. **—** indica el trazado gris, sin acreditar presión residual cero. **?** indica una condición que no se puede fijar. OSA/OSR son aplicación y liberación del servo delantero. ISA/ISR corresponden al intermedio. CR/R/1 y D/2/1 llegan al trasero. [F97][ref-F97] [Det09][ref-Det09] [Det10][ref-Det10] [Det11][ref-Det11] [Det14][ref-Det14]

| Rango | FWD | DIR | CCL | OSA | OSR | ISA | ISR | CR/R/1 | D/2/1 | Banda | Fuente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P | — | — | — | — | P | — | — | — | — | — | [F97][ref-F97] |
| R | — | P | — | — | P | — | P | P | — | L/R | [F103][ref-F103] [Det07][ref-Det07] |
| N | — | — | — | — | P | — | — | — | — | — | [F97][ref-F97] |
| D1 | P | — | — | P | P | — | — | — | P | — | [F109][ref-F109] [Det08][ref-Det08] |
| D2 | P | — | — | P | — | — | — | — | P | OD | [F113][ref-F113] [Det09][ref-Det09] |
| D3 | P | — | — | P | P | P | — | — | P | INT | [F119][ref-F119] [Det10][ref-Det10] |
| D4 | P | P | — | P | P | P | P | — | P | — | [F125][ref-F125] [Det11][ref-Det11] |
| D5 | P | P | — | P | — | P | P | — | P | OD | [F131][ref-F131] [Det12][ref-Det12] |
| C1* | P | — | — | P | P | — | — | — | P | — | [F109][ref-F109] [B][ref-B] |
| C2* | P | — | — | P | — | — | — | — | P | OD | [F113][ref-F113] [B][ref-B] |
| C3* | P | — | ? | P | P | P | — | — | P | INT | [F119][ref-F119] [S][ref-S] [B][ref-B] |
| C4* | P | P | P | P | P | P | P | — | P | — | [F125][ref-F125] [CCL][ref-CCL] [B][ref-B] |
| M2 | P | — | P | P | P | P | — | — | P | INT | [F137][ref-F137] [Det13][ref-Det13] |
| M1 | P | — | P | P | P | — | — | P | P | L/R | [F143][ref-F143] [Det14][ref-Det14] |

**Filas con asterisco.** Son inferencias para régimen estable, a partir de D1–D4, las órdenes y la aplicación Ford. Ford no publica en ese índice una lámina independiente de O/D OFF. En C1 se representa la tabla de aplicación, con la salvedad de Range Selection. [FD][ref-FD] [B][ref-B] [Rangos][ref-Rangos] [S][ref-S]

### Cómo se verifica la aplicación

**Delantero.** En D1 se alimentan OSA y OSR. Al descargar OSR en D2 se aplica OD. **Intermedio.** En D3 se alimenta ISA. En D4 se suma ISR y la banda queda libre. **Trasero.** En M1 hay presión en las dos vías y L/R queda aplicada. Se usa la tabla mecánica para interpretar el resultado. [F109][ref-F109] [F113][ref-F113] [F119][ref-F119] [F125][ref-F125] [F143][ref-F143] [B][ref-B]

> **Puertos de la placa de prueba.** 1 CCL, 2 DIR, 3 FWD, 4 ISR, 5 ISA, 6 OSR y 7 OSA. El 8 identifica la placa. Estos números pertenecen a la prueba de aire. La numeración de válvulas figura en la p. 6. [A26][ref-A26] [Aire][ref-Aire]

<a id="presion"></a>

## 5. EPC y presión de línea

Cada par indica **EPC / línea** en psi. Se adopta la fila 5R55E 4.0 L SOHC de las dos tablas de Ford. El procedimiento especifica 1000 rpm en los pasos 2 y 5. WOT stall es la condición de plena apertura con la turbina calada. SD significa que la tabla no da un valor. [L][ref-L] [L2][ref-L2] [Prueba][ref-Prueba]

| Palanca | Ford · 1000 rpm | Ford · WOT stall | ATSG · ralentí | Fuentes |
| --- | --- | --- | --- | --- |
| P | SD / SD | SD / SD | SD / SD | [L][ref-L] [L2][ref-L2] [A24][ref-A24] |
| R | 65–75 / 215–235 | 112–134 / 282–350 | 52–62 / 138–168 | [L][ref-L] [L2][ref-L2] [A24][ref-A24] |
| N | 20–40 / 75–120 | SD / SD | 32–42 / 95–125 | [L][ref-L] [L2][ref-L2] [A24][ref-A24] |
| D, 2, 1 | 35–50 / 110–145 | 112–134 / 228–263 | 25–35 / 80–110 | [L][ref-L] [L2][ref-L2] [A24][ref-A24] |

La tabla 401 de ATSG agrupa Ranger 4×2 y 4×4 bajo «Idle» sin especificar aquí 1000 rpm. Sus cifras de WOT stall para R y avance coinciden con Ford. La especificación del vehículo y el régimen explícito tienen prioridad. No se interpolan presiones para P ni para cada cambio. [A24][ref-A24] [L][ref-L] [L2][ref-L2] [Prueba][ref-Prueba]

### Del mando eléctrico a la presión

| Función | Recorrido y criterio | Fuentes |
| --- | --- | --- |
| Selección | La palanca mueve la válvula manual. El sensor digital de rango (DTR) comunica la posición al módulo de control (PCM). El pulsador TCS cambia la estrategia sin desplazar la manual. | [A5][ref-A5] [A23][ref-A23] [PCM][ref-PCM] |
| Regulación | La bomba entrega línea al EPC. El PCM varía la corriente del actuador VFS que incorpora una válvula reguladora. La presión de control modifica la regulación de línea y de modulación. | [A6][ref-A6] [A22][ref-A22] [PCM][ref-PCM] [F109][ref-F109] |
| Derivaciones | El circuito amarillo EPC/EPCB conecta con 2–3, 3–4, moduladora de reversa, refuerzo EPC, moduladora de avance, reguladora principal y limitadora de EPC. Son ramas en paralelo. | [F109][ref-F109] [F103][ref-F103] [MC2][ref-MC2] [A53][ref-A53] |
| Protección | El cuerpo lleva una malla para el circuito limitador de EPC, un alivio metálico para EPC y uno plástico para el convertidor. Las válvulas y sus resortes son distintos. | [A54][ref-A54] [A58][ref-A58] [MC2][ref-MC2] [MC3][ref-MC3] |

**Entradas del PCM.** Acelerador, temperatura de fluido, velocidad de turbina y velocidad de salida intervienen en la estrategia. Ford denomina ISS al sensor del eje intermedio. ATSG describe ODS en el tambor de sobremarcha. Se mantienen los nombres de cada manual. [PCM][ref-PCM] [A6][ref-A6] [A20][ref-A20] [A22][ref-A22]

> **Alcance de las cifras.** La lámina común de P/N no indica presiones iguales en P y N. La tabla de pruebas tampoco asigna una corriente al pin 12, una presión especial al TCS ni una curva por marcha. [F97][ref-F97] [F109][ref-F109] [L][ref-L] [Prueba][ref-Prueba]

<a id="alimentacion"></a>

## 6. Bomba, regulación y pilotos

Todas las rutas de las pp. 7–11 parten de esta alimentación. La flecha sigue el aceite dentro de una rama. El piloto posiciona un carrete y una vía de trabajo distinta lleva presión al actuador. Las cifras entre paréntesis remiten al despiece. [Control][ref-Control] [MC2][ref-MC2] [A52][ref-A52] [A53][ref-A53]

| Rama | Recorrido funcional | Fuentes |
| --- | --- | --- |
| Aspiración | Cárter → filtro y sellos → bomba de engranes y media luna, movida por el cubo del convertidor. La descarga de la reguladora principal vuelve a la aspiración por la derivación del filtro. | [Bomba][ref-Bomba] [A6][ref-A6] [F97][ref-F97] |
| Línea | Bomba → línea → válvula manual (1), regulación principal (16), regulación de solenoides y alimentación de los circuitos de control. De la principal sale la carga del convertidor. | [F97][ref-F97] [Det01][ref-Det01] [Det06][ref-Det06] [MC2][ref-MC2] |
| SOL2 | Línea → reguladora de solenoides → SOL2. Una rama alimenta SSC y sigue junto a 4–3 T.D., temporizadora de manual 1 y 4–3 K.D. hasta SSA. La otra alimenta SSB y SSD/CCS. | [Det01][ref-Det01] [F97][ref-F97] [A22][ref-A22] |
| SSA · D1 | SOL2 → SSA activado → canica C → extremo de 3–4 (58). Se cierra el paso de avance al directo. Otra rama llega a la moduladora de reversa y a 4–3 K.D. por SSA/2/1/R. | [Det02][ref-Det02] [F109][ref-F109] [MC2][ref-MC2] |
| SSB · D3 | SOL2 → SSB activado → piloto 2–3 (53/54) y temporizadora de manual 1 (24). El carrete 2–3 comunica el conducto de trabajo CF/2/1 con ISA. | [Det03][ref-Det03] [Det10][ref-Det10] [MC2][ref-MC2] |
| SSC · D2 y D5 | SOL2 → SSC activado → válvula 1–2 / 4–5 (27) y señal a 4–3 T.D. (26). Se corta línea hacia OSR y la cámara de liberación descarga a escape. | [Det04][ref-Det04] [Det09][ref-Det09] [Det12][ref-Det12] [MC2][ref-MC2] |
| SSD · M2 | SOL2 → SSD/CCS activado → piloto de la reguladora de retención (45). Sale otra rama por la selectora hacia 1–2 / 4–5. Con SSC desactivado se alimenta el paquete CCL. | [Det05][ref-Det05] [Det13][ref-Det13] [F137][ref-F137] [MC2][ref-MC2] |

**T.D.** indica reducción por demanda de par. **K.D.** es reducción forzada. Los cuatro solenoides de cambio son de dos vías, normalmente abiertos. Las posiciones SSA–SSD corresponden a SS1–SS4 de ATSG. [Cambios][ref-Cambios] [A22][ref-A22] [A54][ref-A54] [S][ref-S] [A7][ref-A7]

> **Canicas y selectora.** A, B, C y E identifican las cuatro canicas del cuerpo. Ford distingue la selectora sin letra mediante otro símbolo. Un cruce de líneas sin punto de unión no constituye una conexión. [F97][ref-F97] [A54][ref-A54] [A58][ref-A58] [MC3][ref-MC3]

<a id="reversa"></a>

## 7. Estacionamiento, neutral y reversa

En P, N y R la orden base es **1000**. La posición de la válvula manual decide si llega presión a los elementos de marcha atrás. Para estas tres posiciones se conserva la alimentación de la p. 6 y el convertidor aparece liberado. [S][ref-S] [F97][ref-F97] [F103][ref-F103] [A5][ref-A5]

| Estado | Secuencia del aceite | Resultado | Fuentes |
| --- | --- | --- | --- |
| P | Bomba → línea → manual en P. La alimentación de avance y la de reversa quedan sin presión. Reguladora de solenoides → SOL2 → SSA → C → 3–4. Con SSC desactivado, línea → 1–2 / 4–5 → OSR. | Sin banda ni paquete aplicado. El mecanismo de estacionamiento bloquea la salida. | [F97][ref-F97] [Det01][ref-Det01] [A5][ref-A5] [B][ref-B] |
| N | Bomba → línea → manual en N. El esquema común conserva la regulación, la carga del convertidor, SSA → C → 3–4 y la presión de liberación OSR. Las ramas de trabajo de avance y reversa aparecen grises. | Sin transmisión de par. El trinquete deja libre la salida. | [F97][ref-F97] [A5][ref-A5] [Rangos][ref-Rangos] [B][ref-B] |
| R · selección | Línea → manual en R → R hacia la reguladora principal y la moduladora de reversa. Otra derivación R → A → 2/1/R → C → SSA/2/1/R actúa sobre 3–4. SSA también llega al conjunto de modulación de reversa. | La posición de la manual habilita los dos ramales de marcha atrás. | [F103][ref-F103] [Det07][ref-Det07] [A54][ref-A54] |
| R · directo | R → moduladora de reversa → CR/R → conjunto de orificio y canica B en paralelo → 3–4 → 2–3 → HC APPL/REL → HC APPLY → pistón DIR. El esquema muestra además presión de liberación ISR. | DIR impulsa la campana y el solar de avance. La banda INT queda libre. | [Det07][ref-Det07] [F103][ref-F103] [DIR][ref-DIR] |
| R · L/R | R → canica E → R/1 → 2–3 → CR/R/1 → servo trasero → banda L/R. En esta posición la otra vía D/2/1 del servo aparece sin presión. | Con el porta de baja y reversa inmóvil, los satélites invierten el giro de la corona de salida. | [Det07][ref-Det07] [F103][ref-F103] [DIR][ref-DIR] |
| R · liberaciones | Con SSC desactivado, línea → 1–2 / 4–5 → OSR. HC APPL/REL → 4–3 T.D. → ISR/TD/HC → ISR. El detalle aislado de reversa omite la rama secundaria. | Se mantienen libres las dos bandas delanteras. La figura no cuantifica la presión en ISR. | [F103][ref-F103] [Det07][ref-Det07] [Det11][ref-Det11] [B][ref-B] |

### Por qué se adopta SSD desactivado en R

Ambas tablas Ford marcan OFF. La lámina F103 resalta SSA y EPC en el conector, sin resaltar SSD/CCS. En ATSG la tabla superior también indica OFF y la inferior imprime O/W¹ con nota de TCS. Se conserva OFF como referencia de reversa. [S][ref-S] [SP1][ref-SP1] [F103][ref-F103] [A7][ref-A7]

> La marca NE de freno motor en la tabla de aplicación y el «No» de la tabla de solenoides son convenciones distintas. Ninguna acredita que deba aplicarse CCL en reversa. [B][ref-B] [S][ref-S] [F103][ref-F103]

<a id="avance"></a>

## 8. Avance automático de D1 a D5

Aplique primero la rama de avance común y después la fila de la marcha. En D4 y D5 se conservan las vías de directo y liberación intermedia. Las abreviaturas de conductos reproducen las láminas Ford. [FWD][ref-FWD] [F125][ref-F125] [F131][ref-F131]

| Rama | Alimentación, piloto y retorno | Resultado | Fuentes |
| --- | --- | --- | --- |
| Avance común | Línea → manual → D/2/1 → moduladora de avance → CF/2/1 → orificio → válvula de control de acoplamiento de avance → CF/D/2/1 → FWD APPLY. D/2/1 también llega al control de acoplamiento y sale hacia 3–4 y el servo trasero. Otra rama alimenta el orificio de extensión. | El pistón FWD une entrada y corona de avance. La banda trasera sigue libre en D. | [Det08][ref-Det08] [F109][ref-F109] [FWD][ref-FWD] |
| D1 | SSA → C → 3–4 bloquea la vía a DIR. SSB desactivado deja ISA sin presión. CF/2/1 atraviesa 3–4 y 2–3 hacia el conjunto termostático/limitador y OSA. Con SSC desactivado, línea → 1–2 / 4–5 → OSR. | FWD. OSA y OSR con presión. Ambas ruedas libres sostienen en tracción. | [Det02][ref-Det02] [Det08][ref-Det08] [F109][ref-F109] [B][ref-B] |
| D2 | SSA mantiene el bloqueo de DIR. Moduladora de avance → CF/2/1 → 3–4 → 2–3 → conjunto termostático/limitador → OSA → orificio → servo delantero. SSC activado corta línea a OSR. OSR → 1–2 / 4–5 → escape. | FWD + OD. El servo delantero aprieta la banda y fija el solar delantero. | [Det04][ref-Det04] [Det09][ref-Det09] [F113][ref-F113] [B][ref-B] |
| D3 | SSB → 2–3 y temporizadora de manual 1. La rama CF/2/1 de 3–4 → 2–3 → ISA alimenta el servo intermedio. SSA sigue bloqueando DIR. Con SSC desactivado, línea → 1–2 / 4–5 → OSR. OSA conserva presión. | FWD + INT. Se libera OD y se fija el tambor del directo. | [Det03][ref-Det03] [Det10][ref-Det10] [F119][ref-F119] [B][ref-B] |
| D4 · DIR | Los pilotos de 3–4 y 2–3 descargan hacia SSA y SSB desactivados. D/2/1 → 3–4 → D3, 4-3-2 D2 → 2–3 → HC APPL/REL → HC APPLY → pistón DIR. | FWD + DIR. El solar de avance recibe par. | [Det11][ref-Det11] [F125][ref-F125] [DIR][ref-DIR] |
| D4 · ISR | HC APPL/REL → 4–3 T.D. → ISR/TD/HC → ISR. El ramal de 3–4 llega además a 4–3 K.D. y, por la temporizadora de manual 1 y T.D., a HC REL en 2–3. OSR tiene presión por 1–2 / 4–5. | Se libera INT aun con ISA alimentada. OD también queda libre. | [Det11][ref-Det11] [F125][ref-F125] [B][ref-B] |
| D5 | Se conservan FWD, DIR e ISR. CF/2/1 → 3–4 → 2–3 → conjunto termostático/limitador → OSA. SSC activado conmuta 1–2 / 4–5. OSR → escape. Como en D4, 3–4 → CF 3, 4/EX → 2–3 → ISA. | FWD + DIR + OD. ISA e ISR tienen presión. INT queda libre. | [Det12][ref-Det12] [F131][ref-F131] [F125][ref-F125] [B][ref-B] |

> **Prueba de coherencia.** Con SSC permanentemente desactivado, la tabla Ford de fallas da primera al pedir segunda y cuarta al pedir quinta. Esto coincide con la falta de descarga de OSR y la pérdida de OD en ambos casos. [FC][ref-FC] [Det09][ref-Det09] [Det12][ref-Det12]

<a id="manuales"></a>

## 9. Manuales 2 y 1

Las posiciones manuales añaden vías de selección a la alimentación de avance. En ambas, la línea alimenta OSR con SSC desactivado y el aceite de CF/2/1 llega a OSA por 3–4, 2–3 y el conjunto termostático. La banda delantera queda libre. [F137][ref-F137] [F143][ref-F143] [Det09][ref-Det09] [B][ref-B]

| Selección | Recorrido adicional a la alimentación común | Fuentes |
| --- | --- | --- |
| M2 · avance | Manual → D/2/1 → moduladora de avance → CF/2/1 → orificio → control de acoplamiento → FWD. La otra vía D/2/1 llega al servo trasero y a 3–4. La manual aporta 2/1 al circuito de selección. | [F137][ref-F137] [Det08][ref-Det08] [Det13][ref-Det13] |
| M2 · tercera | SSA y el circuito de selección actúan sobre 3–4 por C. SSB → piloto 2–3 y temporizadora de manual 1. CF/2/1 → 3–4 → 2–3 → ISA. ISR sin alimentación. Se aplica INT y DIR queda libre. | [F137][ref-F137] [Det03][ref-Det03] [Det10][ref-Det10] [B][ref-B] |
| M2 · retención | Línea de bomba → 1–2 / 4–5 → M/CCLEX. Manual → 2/1 → 1–2 / 4–5 → 2/1/CCLEX. Ambos llegan a la reguladora de retención. SOL2 → SSD/CCS → piloto. Reguladora → CCL → orificio → pistón de retención. | [Det05][ref-Det05] [Det13][ref-Det13] [F137][ref-F137] [CCL][ref-CCL] |
| M1 · avance | Manual → D/2/1 → moduladora y control de acoplamiento → FWD. D/2/1 también llega al servo trasero. SSA mantiene bloqueado el paso de avance a DIR. La vía 2/1 llega a 2–3. Con SSB desactivado, ISA está sin alimentar. | [F143][ref-F143] [Det02][ref-Det02] [Det08][ref-Det08] [Det14][ref-Det14] |
| M1 · retención | Manual → 2/1 y línea de bomba → 1–2 / 4–5 → vías de la reguladora de retención. SSD/CCS activado pilota la reguladora. Salida CCL → orificio → pistón. El conjunto delantero queda acoplado. | [F143][ref-F143] [Det13][ref-Det13] [CCL][ref-CCL] |
| M1 · baja | Manual → MAN1 → 4–3 K.D. → temporizadora de manual 1 → canica E → R/1 → 2–3 → CR/R/1 → servo trasero. R/1 deriva también a la moduladora del TCC. L/R sujeta el porta trasero. | [Det14][ref-Det14] [F143][ref-F143] [Elementos][ref-Elementos] |

**Palanca 2.** La relación obtenida es tercera. Coinciden Ford, el patrón 1101, la aplicación de INT y ATSG p. 5. Se descarta el 2 de la columna de marcha ordenada en la tabla inferior de ATSG p. 7. [Rangos][ref-Rangos] [SM][ref-SM] [B][ref-B] [A5][ref-A5] [A7][ref-A7]

**Prueba mecánica de retención.** En M2, INT fija la campana del directo. En M1, L/R inmoviliza el conjunto trasero. En ambos casos CCL permite transmitir el par en retención aun con la rueda libre delantera en su sentido libre. [Elementos][ref-Elementos] [CCL][ref-CCL] [B][ref-B] [G135][ref-G135]

> **Selección de 1 en movimiento.** La prueba Ford, paso 6, especifica tercera al seleccionar por encima de 48 km/h y primera por debajo de 32 km/h. La descripción general menciona unos 48 km/h. Se conservan las condiciones de prueba sin fijar un umbral universal. [Ruta][ref-Ruta] [Rangos][ref-Rangos] [A5][ref-A5] [G135][ref-G135]

<a id="cancelada"></a>

## 10. Sobremarcha cancelada

El pulsador TCS inhibe quinta y enciende TCIL. La manual permanece en D. Se conservan la alimentación de la p. 6 y la vía de avance a FWD de la p. 8. Ford publica órdenes y aplicaciones para C1–C4, pero no incluye láminas hidráulicas propias de estos estados. [G135][ref-G135] [PCM][ref-PCM] [A23][ref-A23] [S][ref-S] [B][ref-B] [FD][ref-FD]

> **Reconstrucción funcional.** Las rutas siguientes combinan las posiciones de válvulas con los estados Ford. La vía manual 2/1 aparece sin presión en D. La referencia a M2 sirve para identificar los puertos del carrete de retención. [F125][ref-F125] [F137][ref-F137] [Det05][ref-Det05] [Det13][ref-Det13]

| Estado | Recorrido inferido desde la línea de avance | Aplicación Ford | Base |
| --- | --- | --- | --- |
| C1 · 1000 | SSA → C → 3–4 bloquea DIR. CF/2/1 → 3–4 → 2–3 → conjunto termostático → OSA. SSC desactivado deja línea → 1–2 / 4–5 → OSR. SSB y SSD desactivados. Sin alimentación prevista de ISA ni CCL. | FWD. Ambas libres sostienen en tracción. | [F109][ref-F109] [Det02][ref-Det02] [S][ref-S] [B][ref-B] [FA][ref-FA] |
| C2 · 1010 | Se mantienen el bloqueo de DIR y la vía CF/2/1 → 3–4 → 2–3 → limitadora del enfriador → OSA → orificio. SOL2 → SSC → 1–2 / 4–5. Se corta línea y OSR descarga a escape por el carrete. SSD desactivado. | FWD y OD. CCL sin marca de aplicación. | [F113][ref-F113] [Det04][ref-Det04] [Det09][ref-Det09] [B][ref-B] [S][ref-S] |
| C3 · 1101² | SSA mantiene cerrado DIR. SSB pilota 2–3. CF/2/1 → 3–4 → 2–3 → ISA y rama hacia OSA. Línea → 1–2 / 4–5 → OSR. Durante la orden SSD, SOL2 → SSD/CCS → reguladora de retención y selectora. No se conoce la presión final en CCL. | FWD e INT. CCL sostenido sin confirmar. | [F119][ref-F119] [Det10][ref-Det10] [Det05][ref-Det05] [S][ref-S] [B][ref-B] [Diag][ref-Diag] |
| C4 · 0001 | D/2/1 → 3–4 → 2–3 → HC APPL/REL → DIR. Derivación por 4–3 T.D. → ISR. OSA y OSR alimentados. SSC desactivado deja línea → 1–2 / 4–5 → M/CCLEX. SOL2 → SSD/CCS pilota la reguladora → CCL → orificio → pistón. | FWD, DIR y CCL. Freno motor. | [F125][ref-F125] [Det11][ref-Det11] [Det13][ref-Det13] [CCL][ref-CCL] [S][ref-S] [B][ref-B] |

### Límite de la reconstrucción

En C4, Ford confirma el paquete aplicado. La lámina F125 permite seguir la alimentación hasta la reguladora y Det13 identifica M/CCLEX. La comunicación interna con SSD activado y 2/1 sin presión se infiere. En C3, la rutina 260/360 contempla pérdida de retención en tercera y cuarta. Una orden SSD temporizada no prueba aplicación continua. [F125][ref-F125] [Det13][ref-Det13] [B][ref-B] [Diag260][ref-Diag260] [ExN][ref-ExN]

**Comprobación de C2.** En la tabla de falla SSD siempre activado, pedir segunda en OD produce primera. ATSG describe también la pérdida de segunda y quinta. Esto respalda separar la orden de segunda del mando de retención sostenido. [FDON][ref-FDON] [A23][ref-A23] [S][ref-S]

<a id="convertidor"></a>

## 11. Convertidor y bloqueo TCC

El convertidor admite dos sentidos de circulación. Al comparar la zona del pistón en la p. 109 y en el detalle 06 se invierten tanto las flechas en los dos puertos como las internas. Los dibujos corresponden a estados diferentes. El detalle «1st Gear» ilustra el circuito aplicado sin fijar el programa de bloqueo. [F109][ref-F109] [Det06][ref-Det06] [A6][ref-A6] [A22][ref-A22]

| Estado o rama | Sentido del aceite y función | Fuentes |
| --- | --- | --- |
| Carga y control | Reguladora principal → CC → moduladora del embrague del convertidor. En derivación está el alivio del convertidor. SOL1 llega desde la reguladora de retención al solenoide TCC. El PCM modula la orden por PWM. | [Det06][ref-Det06] [F109][ref-F109] [A6][ref-A6] [A53][ref-A53] |
| Liberado | Moduladora → puerto inferior del corte → lado de la tapa del pistón → convertidor → puerto superior → moduladora → enfriador. Por correspondencia con Det06, la entrada es CC/BP y el retorno CDC/MOD. La identificación por nombre se infiere al orientar el título en horizontal. | [F109][ref-F109] [F97][ref-F97] [F125][ref-F125] |
| Aplicado | La moduladora alimenta CDC/MOD → puerto superior → interior del convertidor. El retorno va por el puerto inferior → CC/BP → moduladora. La diferencia de presión acopla la turbina a la tapa y reduce el deslizamiento. | [Det06][ref-Det06] [A6][ref-A6] [Convertidor][ref-Convertidor] |
| Refrigeración | La moduladora se comunica con COOLER. CC/ACC llega al conjunto termostático y limitador. Hay una derivación con orificio entre ambos circuitos. El enfriador retorna aceite al circuito de lubricación. | [Det06][ref-Det06] [F109][ref-F109] [MC2][ref-MC2] |
| Lubricación | El retorno alimenta las zonas delantera, central, trasera y el buje del convertidor. En avance existe además una vía D/2/1 → orificio de lubricación de la extensión. | [F109][ref-F109] [Det08][ref-Det08] [A54][ref-A54] |

### Condiciones de funcionamiento comprobables

Ford admite aplicación y liberación en D y en manual 2. Con temperatura normal, apertura mínima y TCS activo, el paso 4 espera bloqueo por encima de 46 km/h sin identificar la marcha. El paso 5 espera liberación al reducir a plena apertura. [Rangos][ref-Rangos] [Ruta][ref-Ruta] [Cambios][ref-Cambios]

En la prueba del convertidor, pasos 3–5, a unos 80 km/h el toque de freno debe elevar las rpm y estas deben bajar unos cinco segundos después de soltarlo. El diagnóstico 240/340 incluye las válvulas de control y del enfriador. [Ensayo][ref-Ensayo] [Diag240][ref-Diag240]

> La p. 2 indica el estado de cada dibujo. Las pruebas no permiten fijar un porcentaje PWM ni una velocidad de bloqueo independiente para cada relación. [A22][ref-A22] [PCM][ref-PCM] [Ruta][ref-Ruta] [Ensayo][ref-Ensayo]

<a id="dudas"></a>

## 12. Dictamen de las discrepancias

Se priorizan las especificaciones de la Ranger 2001 4.0 SOHC y la lámina de la marcha. Una síntesis de otra aplicación se utiliza como contraste. El dictamen distingue la referencia adoptada de lo que requeriría medir la unidad.

| Punto | Decisión y motivo | Evidencia |
| --- | --- | --- |
| R y C1 | En R se adopta SSD OFF por las dos tablas Ford y el circuito de la p. 103. En C1 se adopta SSA ON. El 0000 del prediagnóstico coincide con D4 y la prueba de SSA siempre OFF da cuarta al pedir primera en OD. Es una comprobación indirecta de C1. | [S][ref-S] [SP1][ref-SP1] [SP][ref-SP] [FA][ref-FA] [F103][ref-F103] [A7][ref-A7] |
| C3 y SSD | Se adopta 1101² de las dos tablas Ford frente a 1100 de ATSG. Las notas de Explorer 2001 y Ranger 2002 condicionan el tiempo de encendido. La duración de la orden en el PCM de esta unidad sigue abierta. | [S][ref-S] [SP][ref-SP] [A7][ref-A7] [ExN][ref-ExN] [S02][ref-S02] |
| CCL con TCS | Ford marca CCL solo en C4 entre las filas canceladas. Rangos menciona 1, 3 y 4. ATSG p. 7 marca esas tres y p. 20 incluye segunda. Se adopta la tabla para el régimen estable. En C1 y C3 queda abierta la retención fuera de esa condición. | [B][ref-B] [CCL][ref-CCL] [Rangos][ref-Rangos] [Diag260][ref-Diag260] [A7][ref-A7] [A20][ref-A20] |
| Segunda | Se adopta OR/OR delante y H/OR detrás. El elemento delantero sobregira con OD aplicada. La tabla de 2001 y la de 1999 coinciden para la trasera pese a que la descripción general solo menciona primera. ATSG da H/OR delante. | [B][ref-B] [B99][ref-B99] [CCL][ref-CCL] [A7][ref-A7] [F113][ref-F113] |
| Con retención | Ford marca H/OR delante frente a H/H de ATSG en C1, C3, C4 y manuales. En M1 se conserva H/OR detrás frente a OR/OR de 1999 y ATSG. La banda L/R sí está aplicada. No se estima la carga compartida. | [B][ref-B] [B99][ref-B99] [F143][ref-F143] [A7][ref-A7] [CCL][ref-CCL] |
| D2, D4 y D5 | Prevalece OD en segunda y quinta sobre la mención de INT en Geartrain. DIR se aplica en cuarta por HC APPLY aunque ATSG deje la celda vacía. En quinta se adopta el «No» de freno motor Ford frente al «Sí» de ATSG. | [B][ref-B] [S][ref-S] [Trenes][ref-Trenes] [Elementos][ref-Elementos] [Det11][ref-Det11] [F113][ref-F113] [F131][ref-F131] [A7][ref-A7] |
| Cambios | ATSG describe modulación de SSD en 2–3, 3–2 y 5–4. Para 5–4 habla de aplicación de la banda delantera, pero el estado final es libre. Se conserva la liberación neta de OD. El pulso, la duración y el traslape requieren registro. | [A27][ref-A27] [F125][ref-F125] [F131][ref-F131] [B][ref-B] [FDON][ref-FDON] |

> **Alcance del cierre.** Quedan documentadas las rutas de referencia y las inferencias. Faltan la placa real, la calibración y datos de presión de CCL con TCS para certificar la unidad. Sin una especificación de P, su presión se deja sin valor. [Tag][ref-Tag] [Placa][ref-Placa] [L][ref-L] [FD][ref-FD] [Diag][ref-Diag]

<a id="fuentes"></a>

## 13. Páginas y láminas hidráulicas

**Ford, manual de servicio de la Ranger 2WD V6 4.0 L VIN E, 2001.** Se consultó la reproducción de Operation CHARM. De las 31 imágenes de Fluid Diagrams, 14 detalles y 9 generales llevan 5R55E. Se excluyeron las 8 de 4R44E/4R55E. El número F es el folio visible en la lámina. [FD][ref-FD]

| Página Ford | Estado y punto de lectura | Detalles asociados, sin folio impreso |
| --- | --- | --- |
| [F97][ref-F97] | P y N. Válvula manual, OSR y conector. | [Det01][ref-Det01] Alimentación SOL2 en P. |
| [F103][ref-F103] | R. DIR, ISR y servo trasero. | [Det07][ref-Det07] Selección R y canicas A, B, C y E. |
| [F109][ref-F109] | D1. TCC liberado y avance. | [Det02][ref-Det02] SSA. [Det06][ref-Det06] TCC aplicado. [Det08][ref-Det08] FWD. |
| [F113][ref-F113] | D2. Aplicación delantera. | [Det04][ref-Det04] SSC. [Det09][ref-Det09] OSA y escape de OSR. |
| [F119][ref-F119] | D3. Aplicación intermedia. | [Det03][ref-Det03] SSB. [Det10][ref-Det10] ISA y derivación. |
| [F125][ref-F125] | D4. Directo y liberación intermedia. | [Det11][ref-Det11] HC APPLY, HC REL e ISR. |
| [F131][ref-F131] | D5. Banda delantera y directo. | [Det12][ref-Det12] OSA, OSR y alimentación de ISA. |
| [F137][ref-F137] | M2. Tercera con retención. | [Det05][ref-Det05] SSD. [Det13][ref-Det13] Vías hacia CCL. |
| [F143][ref-F143] | M1. Baja y retención. | [Det14][ref-Det14] MAN1, R/1 y CR/R/1. |

### ATSG y guía de Ford

**ATSG · Ford 5R55E**, edición actualizada en julio de 2003. La introducción impresa como p. 1 se encuentra en la segunda hoja del PDF y cubre la Ranger 4.0 de 1997–2001. Desde la p. 3, las claves usadas coinciden con la hoja del PDF. [ATSG][ref-ATSG] [A1][ref-A1]

| Páginas | Contenido utilizado |
| --- | --- |
| [A3][ref-A3] [A4][ref-A4] [A5][ref-A5] [A6][ref-A6] [A7][ref-A7] | Identificación, TCS, rangos, bomba y convertidor, matrices de aplicación y órdenes. |
| [A20][ref-A20] [A22][ref-A22] [A23][ref-A23] | TCS, actuadores, síntomas de SS4 y sensor digital de rango. |
| [A24][ref-A24] [A26][ref-A26] [A27][ref-A27] | Tabla 401, placa de prueba de aire y modulación de SS4. |
| [A52][ref-A52] [A53][ref-A53] [A54][ref-A54] [A58][ref-A58] | Despiece, lista de válvulas, canicas, alivios y montaje. |
| [G134][ref-G134] [G135][ref-G135] | Ford, Ranger 2001 Owner’s Guide, Driving. P, R, N, sobremarcha, cancelación y selecciones 2 y 1. |

> Cada clave abre la fuente en línea. Cuando la imagen carece de folio, se cita directamente el original digital por su posición o título. La copia no permite atribuir una página impresa adicional a esos datos.

<a id="registro"></a>

## 14. Tablas y apartados sin paginación

En la reproducción del manual Ford, las páginas web siguientes no muestran número impreso. Cada clave enlaza la tabla, imagen o apartado exacto. Las tres filas antes de Base son fuentes de contraste. Base recoge los datos del propietario.

| Claves activas | Localizador en el manual |
| --- | --- |
| [S0][ref-S0] [S][ref-S] [SM][ref-SM] | Solenoid Operation Chart, partes 1 y 2. Filas P/N, R, Overdrive, Drive y posiciones 2 y 1. |
| [SP0][ref-SP0] [SP1][ref-SP1] [SP][ref-SP] | Shift Solenoid Pre-Diagnosis, partes 1 y 2. Comparar Drive 1 y Drive 3. |
| [B0][ref-B0] [B][ref-B] | Band/Clutch Application Chart. Leer Drive y Coast de cada rueda libre y la columna TCIL. |
| [FA][ref-FA] [FC][ref-FC] [FDON][ref-FDON] | Shift Solenoid Failure Mode Chart. Always Off, partes 1 y 3, y Always On, parte 5. Casos de falla. |
| [L][ref-L] [L2][ref-L2] [Prueba][ref-Prueba] [Aire][ref-Aire] | Line Pressure Chart, fila 5R55E 4.0L SOHC. Non-Trouble Code Procedures, prueba de presión y placa de aire. |
| [Rangos][ref-Rangos] [PCM][ref-PCM] [Cambios][ref-Cambios] | Range Selection, Transmission Electronic Control System y Shift Patterns. Consultar Overdrive, TCS, sensores, EPC y Torque Demand. |
| [Ruta][ref-Ruta] [Vel][ref-Vel] [Ensayo][ref-Ensayo] | Shift Point Road Test, pasos 1–6 y tabla de velocidades. Component Tests, Torque Converter Operation Test, pasos 3–5. |
| [Diag][ref-Diag] [Diag260][ref-Diag260] [Diag240][ref-Diag240] | Freno motor con cancelación en tercera y cuarta, 260/360. TCC sin aplicación, 240/340. |
| [Elementos][ref-Elementos] [FWD][ref-FWD] [DIR][ref-DIR] [CCL][ref-CCL] | Apply Components. Bandas, avance, directo, retención y las dos One-Way Clutches. |
| [Trenes][ref-Trenes] [Bomba][ref-Bomba] [Convertidor][ref-Convertidor] | Geartrain, Planetary Gearset-Front. Fluid Pump y Filter. Torque Converter. |
| [Control][ref-Control] [MC2][ref-MC2] [MC3][ref-MC3] [Cuerpo][ref-Cuerpo] | Main Control. Lista de piezas, ítems 1–77. Main Control Valve Body, desmontaje y montaje. |
| [ID][ref-ID] [Placa][ref-Placa] [Tag][ref-Tag] | Vehicle Application, fila Ranger 4×2 4.0 SOHC. Identification Tags, figura AD2252-B, campos 1–3. |
| [Ex][ref-Ex] [ExN][ref-ExN] | Explorer 2WD 4.0 VIN E 2001. Solenoid Application Chart 5R55E y notas 1 y 2 del prediagnóstico. |
| [S02][ref-S02] [S04][ref-S04] | Ranger 2WD 4.0 VIN E 2002 y 2004. Prediagnóstico, notas sobre segunda y SSD en tercera cancelada. |
| [B99][ref-B99] | Ranger 1999. La letra «a» identifica sobremarcha cancelada. Se comparan segunda y manual 1. |
| [Base][ref-Base] | Expediente del proyecto 6c55df6, apartado de datos comunicados por el propietario. |

> **Identificación pendiente.** Se informaron R3T9A, RFXL2P-7006-AB, 750nM, 95GT-7A040-B, 95GT-7C494-AA y E355B. Ninguna equivalencia con 1L5P-DA queda acreditada por esas marcas. Se necesita la etiqueta de servicio con prefijo, sufijo, turno y fecha. [Base][ref-Base] [ID][ref-ID] [Tag][ref-Tag] [A3][ref-A3]

[ref-ID]: https://charm.li/images/DM05Q313/ford20/572765497/
[ref-Placa]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Identification%20Tags/
[ref-Tag]: https://charm.li/images/DM05Q313/ford20/458715884/
[ref-A3]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=3
[ref-S]: https://charm.li/images/DM05Q313/ford20/572778349/
[ref-SM]: https://charm.li/images/DM05Q313/ford20/572784371/
[ref-B]: https://charm.li/images/DM05Q313/ford20/572720585/
[ref-FD]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Diagrams/Fluid%20Diagrams/
[ref-F109]: https://charm.li/images/DM05Q313/ford20/545261798/
[ref-Det06]: https://charm.li/images/DM05Q313/ford20/539787688/
[ref-A6]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=6
[ref-F113]: https://charm.li/images/DM05Q313/ford20/545960108/
[ref-F131]: https://charm.li/images/DM05Q313/ford20/550179807/
[ref-Elementos]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Overview/
[ref-F125]: https://charm.li/images/DM05Q313/ford20/548761409/
[ref-Det11]: https://charm.li/images/DM05Q313/ford20/540909481/
[ref-F137]: https://charm.li/images/DM05Q313/ford20/551694924/
[ref-A5]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=5
[ref-FA]: https://charm.li/images/DM05Q313/ford20/500065805/
[ref-ExN]: https://charm.li/Ford/2001/Explorer%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Pinpoint%20Tests/5R55E/Shift%20Solenoid%20Pre-Diagnosis/
[ref-L]: https://charm.li/images/DM05Q313/ford20/574378361/
[ref-L2]: https://charm.li/images/DM05Q313/ford20/504006330/
[ref-Prueba]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/5R44E%20and%205R55E%20Automatic%20Transmission/Non-Trouble%20Code%20Procedures/
[ref-A24]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=24
[ref-Diag260]: https://charm.li/images/DM05Q313/ford20/480202159/
[ref-A26]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=26
[ref-ATSG]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf
[ref-G134]: https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/01ranog4e.pdf#page=134
[ref-A22]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=22
[ref-PCM]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Transmission%20Electronic%20Control%20System/
[ref-F97]: https://charm.li/images/DM05Q313/ford20/542428360/
[ref-SP1]: https://charm.li/images/DM05Q313/ford20/500093708/
[ref-F103]: https://charm.li/images/DM05Q313/ford20/543824342/
[ref-F119]: https://charm.li/images/DM05Q313/ford20/547356872/
[ref-Det03]: https://charm.li/images/DM05Q313/ford20/539326914/
[ref-Det12]: https://charm.li/images/DM05Q313/ford20/541161492/
[ref-SP]: https://charm.li/images/DM05Q313/ford20/500097676/
[ref-A7]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=7
[ref-S02]: https://charm.li/images/DM05Q313/ford21/620506407/
[ref-CCL]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Clutch-Coast/
[ref-Rangos]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Range%20Selection/
[ref-F143]: https://charm.li/images/DM05Q313/ford20/553261441/
[ref-G135]: https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/01ranog4e.pdf#page=135
[ref-A4]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=4
[ref-S0]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Specifications/Mechanical%20Specifications/Automatic%20Transaxle%2FTransmission/Solenoid%20Operation%20Chart/
[ref-SP0]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Pinpoint%20Tests/5R44E%20and%205R55E%20Automatic%20Transmission/Shift%20Solenoid%20Pre-Diagnosis/
[ref-Ex]: https://charm.li/images/DM05Q313/ford20/500515529/
[ref-B99]: https://charm.li/images/DM05Q313/ford10/744144566/
[ref-Diag]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Symptom%20Related%20Diagnostic%20Procedures/5R44E%20and%205R55E%20Automatic%20Transmission/Other%20Concerns%2C%20251-265%2F351-365/260%2F360%3A%20No%20Engine%20Braking%20w%2F%28D%29%20Cancelled%20%28In%203rd%20and%204th%29/
[ref-FWD]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Clutch-Forward/
[ref-DIR]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Clutch-Direct/
[ref-Det09]: https://charm.li/images/DM05Q313/ford20/540555107/
[ref-Det10]: https://charm.li/images/DM05Q313/ford20/540748873/
[ref-Det14]: https://charm.li/images/DM05Q313/ford20/541535414/
[ref-Det07]: https://charm.li/images/DM05Q313/ford20/540012725/
[ref-Det08]: https://charm.li/images/DM05Q313/ford20/540323658/
[ref-Det13]: https://charm.li/images/DM05Q313/ford20/541337808/
[ref-Aire]: https://charm.li/images/DM05Q313/ford20/504042386/
[ref-A23]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=23
[ref-MC2]: https://charm.li/images/DM05Q313/ford20/458682605/
[ref-A53]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=53
[ref-A54]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=54
[ref-A58]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=58
[ref-MC3]: https://charm.li/images/DM05Q313/ford20/458713563/
[ref-A20]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=20
[ref-Control]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Hydraulic%20System%2C%20Brakes/Main%20Control/
[ref-A52]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=52
[ref-Bomba]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Hydraulic%20System%2C%20Brakes/Fluid%20Pump/
[ref-Det01]: https://charm.li/images/DM05Q313/ford20/538940611/
[ref-Det02]: https://charm.li/images/DM05Q313/ford20/539150121/
[ref-Det04]: https://charm.li/images/DM05Q313/ford20/539495752/
[ref-Det05]: https://charm.li/images/DM05Q313/ford20/539623189/
[ref-Cambios]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Shift%20Patterns/
[ref-FC]: https://charm.li/images/DM05Q313/ford20/500073062/
[ref-Ruta]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Initial%20Inspection%20and%20Diagnostic%20Overview/5R44E%20and%205R55E%20Automatic%20Transmission/Diagnostic%20Strategies/Shift%20Point%20Road%20Test/
[ref-FDON]: https://charm.li/images/DM05Q313/ford20/500090287/
[ref-Convertidor]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Torque%20Converter/
[ref-Ensayo]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/5R44E%20and%205R55E%20Automatic%20Transmission/Component%20Tests/
[ref-Diag240]: https://charm.li/images/DM05Q313/ford20/480860729/
[ref-Trenes]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Geartrain/
[ref-A27]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=27
[ref-A1]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=2
[ref-B0]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Specifications/Mechanical%20Specifications/Automatic%20Transaxle%2FTransmission/Band%2FClutch%20Application%20Chart/
[ref-Vel]: https://charm.li/images/DM05Q313/ford20/460524504/
[ref-Cuerpo]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Service%20and%20Repair/Automatic%20Transmission%20-%205R44E%20and%205R55E/Disassembly%20and%20Assembly%20of%20Subassemblies/Main%20Control%20Valve%20Body/
[ref-S04]: https://charm.li/images/DM05Q313/ford30/773513394/
[ref-Base]: https://github.com/SkContreras/5R55E-web/blob/6c55df6dde787b15c3df977da61f43d231cb4bba/docs/fase-1.md#L230

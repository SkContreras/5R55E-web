# Ford 5R55E · Tablas hidráulicas de la Ranger 2001 4.0 L 4×2

**Fase 1 · Para revisión.** [Descargar la edición en PDF](fase-1.pdf) · [Volver al visor y sus instrucciones](../README.md)

Cada clave de fuente lleva a la página, imagen o sección consultada. **A** seguido de un número indica la página impresa de ATSG. **F** seguido de un número indica la página visible de la lámina de Ford. Las referencias sin número de página se identifican por título, tabla o posición en el [índice de fuentes](#fuentes).

| Sección | Contenido | Sección | Contenido |
| --- | --- | --- | --- |
| 1 | [Órdenes del PCM por rango y marcha](#mando) | 6 | [P, N y R con el mismo mando básico](#reversa) |
| 2 | [Bandas, embragues y ruedas libres](#elementos) | 7 | [D1 a D5, válvula por válvula](#avance) |
| 3 | [Presión en las cámaras de los actuadores](#camaras) | 8 | [Manuales y sobremarcha cancelada](#manuales) |
| 4 | [EPC, presión de línea y TCC](#presion) | 9 | [Qué falta por verificar](#dudas) |
| 5 | [De la bomba a las válvulas de cambio](#alimentacion) | 10 | [Cómo comprobar cada referencia](#fuentes) |

<a id="mando"></a>

## 1. Órdenes del PCM por rango y marcha

Ford 5R55E · Ranger 2001 4.0 L 4×2. Se consultó la edición 2WD V6 4.0 VIN E. La correspondencia de R3T9A con el ensamble de catálogo queda sin verificar. [ID][ref-ID] [Placa][ref-Placa]

**D1–D5** indican sobremarcha disponible. **C1–C4** indican D con sobremarcha cancelada mediante TCS. **M2 y M1** indican las posiciones 2 y 1 de la palanca. La luz TCIL indica cancelación de sobremarcha. El TCC es el embrague de bloqueo del convertidor. [A4][ref-A4] [A5][ref-A5] [A6][ref-A6] [Rangos][ref-Rangos]

| Rango | SSA | SSB | SSC | SSD | EPC | TCC ilustrado | Observación | Fuentes |
| --- | :---: | :---: | :---: | :---: | :---: | --- | --- | --- |
| P | 1 | 0 | 0 | 0 | VFS · P | Liberado | Sin valor de presión propio publicado. | [A7][ref-A7] [S][ref-S] [F97][ref-F97] |
| R | 1 | 0 | 0 | 0† | VFS · R | Liberado | Condición especial de SSD sin verificar. | [A7][ref-A7] [S][ref-S] [F103][ref-F103] |
| N | 1 | 0 | 0 | 0 | VFS · N | Liberado | Ford agrupa P y N en el diagrama. | [A7][ref-A7] [S][ref-S] [F97][ref-F97] |
| D1 | 1 | 0 | 0 | 0 | VFS · D | Sin verificar | F109 dice liberado. Det06 dice aplicado. | [A7][ref-A7] [S][ref-S] [F109][ref-F109] [Det06][ref-Det06] |
| D2 | 1 | 0 | 1 | 0 | VFS · D | Liberado | Segunda marcada ¹ en Ford. Ver salvedad. | [A7][ref-A7] [S][ref-S] [F113][ref-F113] |
| D3 | 1 | 1 | 0 | 0 | VFS · D | Liberado | SSB pilota la válvula 2–3. | [A7][ref-A7] [S][ref-S] [F119][ref-F119] [Det03][ref-Det03] |
| D4 | 0 | 0 | 0 | 0 | VFS · D | Liberado | Directo aplicado en el esquema. | [A7][ref-A7] [S][ref-S] [F125][ref-F125] |
| D5 | 0 | 0 | 1 | 0 | VFS · D | Liberado | SSC pilota el cambio 4–5. | [A7][ref-A7] [S][ref-S] [F131][ref-F131] [Det12][ref-Det12] |
| C1 | 1 / 0† | 0 | 0 | 0 | VFS · D† | Sin verificar | SSA difiere entre tablas Ford. | [A7][ref-A7] [S][ref-S] [SP][ref-SP] |
| C2 | 1 | 0 | 1 | 0 | VFS · D† | Sin verificar | Sin lámina exclusiva de cancelación. | [A7][ref-A7] [S][ref-S] [A20][ref-A20] [B][ref-B] |
| C3 | 1 | 1 | 0 | 0 / 1† | VFS · D† | Sin verificar | ATSG da 0 y Ford da 1. Sin verificar. | [A7][ref-A7] [S][ref-S] [SP][ref-SP] |
| C4 | 0 | 0 | 0 | 1 | VFS · D† | Sin verificar | El ensayo TCS no precisa la marcha. | [A7][ref-A7] [S][ref-S] [CCL][ref-CCL] [Ruta][ref-Ruta] |
| M2 | 1 | 1 | 0 | 1 | VFS · 2 | Liberado | Ford permite aplicar y liberar el TCC. | [A7][ref-A7] [SM][ref-SM] [F137][ref-F137] [Rangos][ref-Rangos] |
| M1 | 1 | 0 | 0 | 1 | VFS · 1 | Liberado | Solo cuando ya entró la primera. | [A7][ref-A7] [SM][ref-SM] [F143][ref-F143] [A5][ref-A5] |

**1** = ON y **0** = OFF para SSA–SSD (SS1–SS4 en ATSG). Son órdenes estables. EPC es de fuerza variable (VFS) y TCC se modula por ancho de pulso (PWM). La columna EPC remite al selector de la tabla de presiones. La curva de corriente y el ciclo de trabajo por marcha quedan sin verificar. [A6][ref-A6] [A22][ref-A22] [PCM][ref-PCM]

> **†** R, C1 y C3 requieren leer las salvedades de esta revisión. Para C1–C4, D identifica la palanca y la presión específica con TCS activo queda sin verificar. **A7** abre ATSG p. 7 y **F109** la lámina Ford p. 109. Las demás claves enlazan las fuentes web sin paginación.

<a id="elementos"></a>

## 2. Bandas, embragues y ruedas libres

La tabla de aplicación Ford 2001 sirve de referencia. Un signo † señala una diferencia documental sin verificar. Los casos se comparan en las secciones de recorridos y discrepancias.

**FWD** = avance, **DIR** = directo, **CCL** = retención (coast clutch). **OD** = banda delantera, **INT** = intermedia, **L/R** = baja y reversa. Las ruedas libres se leen en orden **tracción / retención**. H = sostiene, OR = gira libre, s/d = casilla vacía, estado sin verificar. [B][ref-B] [A7][ref-A7] [Elementos][ref-Elementos]

| Rango | Bandas | Embragues | Libre delantera | Libre trasera | Freno motor | Efecto según Ford | Fuentes |
| --- | --- | --- | :---: | :---: | :---: | --- | --- |
| P | Ninguna | Ninguno | s/d | s/d | NE | Trinquete bloquea la salida. | [B][ref-B] [A5][ref-A5] [A7][ref-A7] |
| R | L/R | DIR | H / OR | s/d | NE† | Se fija el porta de baja y reversa. | [B][ref-B] [A7][ref-A7] [F103][ref-F103] [DIR][ref-DIR] |
| N | Ninguna | Ninguno | s/d | s/d | NE | Salida libre. | [B][ref-B] [A5][ref-A5] [A7][ref-A7] |
| D1 | Ninguna | FWD | H / OR | H / OR | No | La libre trasera da reacción. | [B][ref-B] [A7][ref-A7] [F109][ref-F109] |
| D2 | OD | FWD | OR / OR† | H / OR† | No | Solar delantero fijo. | [B][ref-B] [A7][ref-A7] [F113][ref-F113] |
| D3 | INT | FWD | H / OR | OR / OR | No | Solar de avance fijo. | [B][ref-B] [A7][ref-A7] [F119][ref-F119] |
| D4 | Ninguna | FWD + DIR† | H / OR | OR / OR | No | Se impulsa el solar de avance. | [B][ref-B] [A7][ref-A7] [F125][ref-F125] |
| D5 | OD | FWD + DIR | OR / OR | OR / OR | No† | Solar delantero fijo y DIR activo. | [B][ref-B] [A7][ref-A7] [F131][ref-F131] |
| C1 | Ninguna | FWD, CCL† | H / OR† | H / OR | No† | CCL sin verificar. | [B][ref-B] [A7][ref-A7] [A20][ref-A20] |
| C2 | OD | FWD, CCL† | OR / OR† | H / OR† | No† | CCL sin verificar. | [B][ref-B] [A7][ref-A7] [A20][ref-A20] |
| C3 | INT | FWD, CCL† | H / OR† | OR / OR | No† | CCL y SSD sin verificar. | [B][ref-B] [A7][ref-A7] [S][ref-S] [A20][ref-A20] |
| C4 | Ninguna | FWD + DIR + CCL | H / OR† | OR / OR | Sí | CCL permite retención. | [B][ref-B] [A7][ref-A7] [CCL][ref-CCL] |
| M2 | INT | FWD + CCL | H / OR† | OR / OR | Sí | Mantiene tercera según Ford. | [B][ref-B] [A5][ref-A5] [A7][ref-A7] [F137][ref-F137] |
| M1 | L/R | FWD + CCL | H / OR† | H / OR† | Sí | Banda trasera sujeta el porta. | [B][ref-B] [A7][ref-A7] [F143][ref-F143] [B99][ref-B99] |

**NE** significa «sin efecto» en la tabla Ford 2001. En C1, C2 y C3 Ford 2001 solo marca FWD entre los embragues. La anotación **CCL†** identifica la duda, no una aplicación confirmada. Para D2 y D5, la banda INT que menciona [Trenes][ref-Trenes] queda sin verificar frente a [Elementos][ref-Elementos] y [B][ref-B].

> Las dos ruedas libres responden al sentido del par. No tienen un pistón de aplicación. El embrague CCL enlaza el árbol de entrada y el porta delantero durante la retención. Clasificar la rueda libre exige distinguir ese acoplamiento de la carga real del mecanismo. [A3][ref-A3] [CCL][ref-CCL] [Trenes][ref-Trenes]

<a id="camaras"></a>

## 3. Presión en las cámaras de los actuadores

Cada fila reproduce una instantánea del circuito. Las columnas separan la aplicación y la liberación de cada servo. El resultado mecánico se comprueba con la tabla Ford 2001.

**P** = conducto rojo con presión dibujada. **—** = gris, escape o sin presión, sin distinguir entre ambos. **SV** = sin verificar por falta de lámina específica. OSA y OSR corresponden al servo delantero. ISA e ISR corresponden al intermedio. Los rótulos de la última pareja son los del servo trasero. [F97][ref-F97] [Det09][ref-Det09] [Det10][ref-Det10] [Det11][ref-Det11] [Det14][ref-Det14]

| Estado | FWD | DIR | CCL | OSA | OSR | ISA | ISR | CR/R/1 | D/2/1 tras. | Bandas sujetas | Lámina |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- | --- |
| P | — | — | — | — | P | — | — | — | — | Ninguna | [F97][ref-F97] |
| R | — | P | — | — | P | — | P | P | — | L/R | [F103][ref-F103] [Det07][ref-Det07] |
| N | — | — | — | — | P | — | — | — | — | Ninguna | [F97][ref-F97] |
| D1 | P | — | — | P | P | — | — | — | P | Ninguna | [F109][ref-F109] [Det08][ref-Det08] |
| D2 | P | — | — | P | — | — | — | — | P | OD | [F113][ref-F113] [Det09][ref-Det09] |
| D3 | P | — | — | P | P | P | — | — | P | INT | [F119][ref-F119] [Det10][ref-Det10] |
| D4 | P | P | — | P | P | P | P | — | P | Ninguna | [F125][ref-F125] [Det11][ref-Det11] |
| D5 | P | P | — | P | — | P | P | — | P | OD | [F131][ref-F131] [Det12][ref-Det12] |
| C1–C4 | SV | SV | SV | SV | SV | SV | SV | SV | SV | Ver tabla Ford | [FD][ref-FD] [B][ref-B] |
| M2 | P | — | P | P | P | P | — | — | P | INT | [F137][ref-F137] [Det13][ref-Det13] |
| M1 | P | — | P | P | P | — | — | P | P | L/R | [F143][ref-F143] [Det14][ref-Det14] |

### Cómo interpretar la presión

**Delantero.** En D1 las dos cámaras tienen presión y la banda está libre. En D2 se descarga OSR y la banda sujeta el tambor. **Intermedio.** En D3 se presuriza ISA. En D4 la alimentación de ISR libera la banda aunque ISA siga presurizada. [F109][ref-F109] [F113][ref-F113] [F119][ref-F119] [F125][ref-F125] [B][ref-B]

**Trasero.** D/2/1 llega al servo en avance. CR/R/1 alimenta la cámara que aplica L/R en R y M1. En M1 las dos vías se ven rojas. La sección efectiva de cada cámara y el balance de fuerzas quedan sin verificar. [Det07][ref-Det07] [Det08][ref-Det08] [Det14][ref-Det14] [F143][ref-F143]

> La placa de prueba T95L-77000-AH identifica los pasos 1 CCL, 2 DIR, 3 FWD, 4 ISR, 5 ISA, 6 OSR y 7 OSA. Estos números identifican puertos de prueba. No establecen el número ni el diámetro de una galería de fundición. [A26][ref-A26] [Aire][ref-Aire]

<a id="presion"></a>

## 4. EPC, presión de línea y TCC

Cada par indica presión EPC / presión de línea en psi. Se usa exclusivamente la fila 5R55E 4.0 L SOHC del manual de 2001. Las filas de 5R44E quedan excluidas. [A24][ref-A24] [L][ref-L] [L2][ref-L2]

| Palanca | ATSG · ralentí | Ford · 1000 rpm | ATSG · WOT stall | Ford · WOT stall | Aplicación al visor |
| --- | --- | --- | --- | --- | --- |
| P | Sin verificar | Sin verificar | Sin verificar | Sin verificar | Sin fila propia. No trasladar valores de N. |
| R | 52–62 / 138–168 | 65–75 / 215–235 | 112–134 / 282–350 | 112–134 / 282–350 | Ralentí sin verificar para esta unidad. |
| N | 32–42 / 95–125 | 20–40 / 75–120 | Sin verificar | Sin verificar | Ralentí sin verificar para esta unidad. |
| D, 2, 1 | 25–35 / 80–110 | 35–50 / 110–145 | 112–134 / 228–263 | 112–134 / 228–263 | Ralentí sin verificar para esta unidad. |

[A24][ref-A24] (tabla 401, fila Ranger) indica «Idle» sin fijar aquí las rpm. [L][ref-L] y [Prueba][ref-Prueba] especifican 1000 rpm. WOT stall designa la prueba a plena apertura con turbina calada. Las celdas vacías no equivalen a cero. Los valores difieren en R, N y avance. Las curvas por marcha y con TCS activo quedan sin verificar.

### Del PCM al aceite del convertidor

| Función | Recorrido o condición documentada | Fuentes |
| --- | --- | --- |
| Entradas del PCM | La palanca mueve la válvula manual. El DTR informa el rango al PCM. Acelerador, TSS, OSS y TFT intervienen en la estrategia. Ford menciona ISS y ATSG usa ODS. Su equivalencia queda sin verificar. Los bits del DTR indican posición. | [A5][ref-A5] [A6][ref-A6] [A22][ref-A22] [A23][ref-A23] [PCM][ref-PCM] |
| EPC | El solenoide de fuerza variable combina actuador y reguladora. Modifica la presión de línea y la de modulación. El pin 12 aparece con masa en R, D1–D5 y M1/M2, sin resaltar en P/N. Ese dibujo no cuantifica corriente ni presión. | [A22][ref-A22] [PCM][ref-PCM] [F97][ref-F97] [F103][ref-F103] [F109][ref-F109] [F131][ref-F131] [F137][ref-F137] [F143][ref-F143] |
| TCC y carga | Reguladora principal → CC, con alivio del convertidor en derivación → moduladora del TCC. El detalle muestra SOL1 desde la reguladora de retención, CDC/MOD hacia el convertidor y CC/BP de vuelta a la moduladora. La rama CC/ACC llega al conjunto del enfriador. | [Det06][ref-Det06] [F109][ref-F109] [A53][ref-A53] [A58][ref-A58] |
| Enfriamiento | Salida COOLER → enfriador y derivación hacia el conjunto termostático y limitador. Retorno de lubricación hacia las zonas delantera, central, trasera y buje del convertidor. La extensión recibe otra rama con orificio desde D/2/1 al avanzar. | [F109][ref-F109] [Det06][ref-Det06] [Det08][ref-Det08] [A54][ref-A54] |
| Bloqueo | El PCM modula el TCC para unir turbina y motor. Ford permite aplicar y liberar en D y M2 y describe liberación al reducir por demanda de par. El recorrido alternativo completo del aceite en bloqueo y los umbrales por marcha quedan sin verificar. | [A6][ref-A6] [A22][ref-A22] [Rangos][ref-Rangos] [Cambios][ref-Cambios] [Convertidor][ref-Convertidor] |

> La lámina de primera [F109][ref-F109] indica «released» y el detalle [Det06][ref-Det06] indica «applied». Sus flechas de ida y vuelta no bastan para definir dos estados hidráulicos distintos. Todas las láminas generales muestran el TCC liberado en el instante ilustrado.

<a id="alimentacion"></a>

## 5. De la bomba a las válvulas de cambio

Las flechas siguientes siguen tramos del diagrama funcional. Cada rama tiene su propia alimentación. El piloto mueve o condiciona un carrete y el aceite de trabajo llega al actuador por otra vía.

| Tramo | Recorrido y efecto | Fuentes |
| --- | --- | --- |
| Aspiración | Cárter → filtro y sellos → bomba de engranes y media luna, impulsada por el cubo del convertidor. La descarga de la reguladora principal vuelve a la aspiración por el bypass del filtro. | [A6][ref-A6] [Bomba][ref-Bomba] [F97][ref-F97] |
| Línea | La descarga de la bomba se reparte hacia la reguladora principal, la válvula manual, la regulación de solenoides y otros ramales. La manual distribuye según la palanca. La reguladora principal alimenta también el convertidor. | [F97][ref-F97] [Det01][ref-Det01] [Det06][ref-Det06] [A52][ref-A52] |
| Regulación | Línea → solenoide EPC. El amarillo EPC/EPCB muestra las conexiones de control con 2–3, 3–4, moduladora de reversa, refuerzo EPC, moduladora de avance, reguladora principal y limitadora EPCB. Son ramificaciones. Los umbrales de apertura quedan sin verificar. | [F109][ref-F109] [A22][ref-A22] [A53][ref-A53] [MC2][ref-MC2] |
| Pilotos | Línea → reguladora de solenoides → SOL2. Un ramal llega a SSC y a la alimentación de SSA junto a T.D., temporizadora de manual 1 y K.D. Otro ramal alimenta SSB y SSD/CCS. Los cuatro son de dos vías, normalmente abiertos. | [Det01][ref-Det01] [A22][ref-A22] [PCM][ref-PCM] |
| SSA en D1 | SOL2 → SSA activado → canica C → extremo de 3–4. La vía hacia DIR queda cerrada. Otra rama de SSA llega a la moduladora de reversa y por SSA/2/1/R al control 4–3 K.D. | [Det02][ref-Det02] [F109][ref-F109] |
| SSB en D3 | Reguladora de solenoides → SSB activado → piloto 2–3 y rama a la temporizadora de manual 1. La válvula 2–3 comunica la alimentación de avance con ISA. | [Det03][ref-Det03] [Det10][ref-Det10] [F119][ref-F119] |
| SSC en D2 y D5 | SOL2 → SSC activado → carrete 1–2 / 4–5 y señal a 4–3 T.D. Se interrumpe la línea a OSR y el lado de liberación del servo delantero descarga por la válvula de cambio. | [Det04][ref-Det04] [Det09][ref-Det09] [Det12][ref-Det12] |
| SSD en M2 | SOL2 → SSD/CCS activado → piloto de la reguladora de retención. El detalle también muestra una rama por la válvula selectora hacia 1–2 / 4–5. Con SSC desactivado, la alimentación de retención llega a CCL. | [Det05][ref-Det05] [Det13][ref-Det13] [F137][ref-F137] |

**T.D.** designa la reducción por demanda de par y **K.D.** la reducción forzada. Los números 1–2 / 4–5 identifican una misma válvula de cambio. Las marcas de orificio indican una restricción sin especificar aquí el diámetro. [Cambios][ref-Cambios] [A53][ref-A53] [F109][ref-F109]

> ATSG identifica cuatro canicas (A, B, C y E) y muestra el filtro del limitador EPC, el orificio de lubricación de extensión y los alivios de EPC y convertidor. La letra de cada canica se conserva en las rutas. El símbolo de válvula selectora sin letra no justifica añadir otra canica. [A53][ref-A53] [A54][ref-A54] [A58][ref-A58] [MC3][ref-MC3]

<a id="reversa"></a>

## 6. P, N y R con el mismo mando básico

La combinación base SSA–SSD es 1000 en los tres casos. La palanca determina qué salidas de la válvula manual se alimentan. La reversa muestra por qué cuatro señales eléctricas no identifican por sí solas un recorrido. [S][ref-S] [A7][ref-A7] [A5][ref-A5]

| Estado o rama | Secuencia del aceite | Consecuencia | Fuentes |
| --- | --- | --- | --- |
| P | Bomba → línea → manual en P. La alimentación de avance y la de reversa quedan sin presión. Reguladora de solenoides → SOL2 → SSA → C → 3–4. Con SSC desactivado, línea → 1–2 / 4–5 → OSR. | Sin banda ni paquete aplicado. El mecanismo de estacionamiento bloquea la salida. | [F97][ref-F97] [Det01][ref-Det01] [A5][ref-A5] [B][ref-B] |
| N | Bomba → línea → manual en N. El esquema común conserva la regulación, la carga del convertidor, SSA → C → 3–4 y la presión de liberación OSR. Las ramas de trabajo de avance y reversa aparecen grises. | Sin transmisión de par. El trinquete deja libre la salida. | [F97][ref-F97] [A5][ref-A5] [Rangos][ref-Rangos] [B][ref-B] |
| R · selección | Línea → manual en R → R hacia la reguladora principal y la moduladora de reversa. Otra derivación R → A → 2/1/R → C → SSA/2/1/R actúa sobre 3–4. SSA también llega al conjunto de modulación de reversa. | La posición de la manual habilita los dos ramales de marcha atrás. | [F103][ref-F103] [Det07][ref-Det07] [A54][ref-A54] |
| R · directo | R → moduladora de reversa → CR/R → conjunto de orificio y canica B en paralelo → 3–4 → 2–3 → HC APPL/REL → HC APPLY → pistón DIR. El esquema muestra además presión de liberación ISR. | DIR impulsa la campana y el solar de avance. La banda INT queda libre. | [Det07][ref-Det07] [F103][ref-F103] [DIR][ref-DIR] |
| R · baja y reversa | R → canica E → R/1 → 2–3 → CR/R/1 → servo trasero → banda L/R. En esta posición la otra vía D/2/1 del servo aparece sin presión. | Con el porta de baja y reversa inmóvil, los satélites invierten el giro de la corona de salida. | [Det07][ref-Det07] [F103][ref-F103] [DIR][ref-DIR] |
| R · liberaciones | Con SSC desactivado, línea → 1–2 / 4–5 → OSR. La lámina general también muestra la rama desde el circuito de directo hacia el control 4–3 y el lado ISR. El detalle de reversa omite esa rama secundaria. | Se mantienen libres las dos bandas delanteras. La dosificación de ISR en R queda sin verificar. | [F103][ref-F103] [Det07][ref-Det07] [B][ref-B] |

> **R y SSD.** La tabla Ford y la superior de ATSG dan OFF. La inferior de ATSG imprime «O/W¹» y vincula la nota a TCS ON. También cambia la indicación de freno motor. El estado condicionado de SSD y su efecto en R quedan sin verificar. [S][ref-S] [A7][ref-A7] [F103][ref-F103]

<a id="avance"></a>

## 7. D1 a D5, válvula por válvula

El primer recorrido alimenta FWD en todas las marchas de avance. Las filas siguientes indican qué ramas se suman o descargan. Se mantienen las siglas de las láminas para localizar cada conducto.

| Rama | Alimentación, piloto y retorno | Resultado | Fuentes |
| --- | --- | --- | --- |
| Avance común | Línea → manual → D/2/1 → moduladora de avance → CF/2/1 → orificio → válvula de control de acoplamiento de avance → CF/D/2/1 → FWD APPLY. D/2/1 también llega al control de acoplamiento y sale hacia 3–4 y el servo trasero. Otra rama alimenta el orificio de extensión. | El pistón FWD une entrada y corona de avance. La banda trasera sigue libre en D. | [Det08][ref-Det08] [F109][ref-F109] [FWD][ref-FWD] |
| D1 | SSA → C → 3–4 bloquea la vía a DIR. SSB desactivado deja ISA sin presión. CF/2/1 atraviesa 3–4 y 2–3 hacia el conjunto termostático/limitador y OSA. Con SSC desactivado, línea → 1–2 / 4–5 → OSR. | FWD. OSA y OSR con presión. Ambas ruedas libres sostienen en tracción. | [Det02][ref-Det02] [Det08][ref-Det08] [F109][ref-F109] [B][ref-B] |
| D2 | SSA mantiene el bloqueo de DIR. Manual → CF/2/1 → 3–4 → 2–3 → conjunto termostático/limitador → OSA → orificio → servo delantero. SSC activado corta línea a OSR. OSR → 1–2 / 4–5 → escape. | FWD + OD. El servo delantero aprieta la banda y fija el solar delantero. | [Det04][ref-Det04] [Det09][ref-Det09] [F113][ref-F113] [B][ref-B] |
| D3 | SSB → 2–3 y temporizadora de manual 1. La rama CF/2/1 de 3–4 → 2–3 → ISA alimenta el servo intermedio. SSA sigue bloqueando DIR. Con SSC desactivado, línea → 1–2 / 4–5 → OSR. OSA conserva presión. | FWD + INT. Se libera OD y se fija el tambor del directo. | [Det03][ref-Det03] [Det10][ref-Det10] [F119][ref-F119] [B][ref-B] |
| D4 · directo | Los pilotos de 3–4 y 2–3 descargan hacia SSA y SSB desactivados. D/2/1 → 3–4 → tramo rotulado «D3, 4-3-2 D2» → 2–3 → HC APPL/REL → HC APPLY → pistón DIR. | FWD + DIR. El solar de avance recibe par. | [Det11][ref-Det11] [F125][ref-F125] [DIR][ref-DIR] |
| D4 · liberación | HC APPL/REL → 4–3 T.D. → ISR/TD/HC → ISR. El ramal de 3–4 llega además a 4–3 K.D. y, por la temporizadora de manual 1 y T.D., a HC REL en 2–3. OSR tiene presión por 1–2 / 4–5. | Se libera INT aun con ISA alimentada. OD también queda libre. | [Det11][ref-Det11] [F125][ref-F125] [B][ref-B] |
| D5 | Se conservan FWD, DIR e ISR. CF/2/1 → 3–4 → 2–3 → conjunto termostático/limitador → OSA. SSC activado conmuta 1–2 / 4–5. OSR → escape. La segunda vía desde 3–4, «CF 3, 4/EX», pasa por 2–3 hacia ISA. | FWD + DIR + OD. ISA e ISR tienen presión. INT queda libre. | [Det12][ref-Det12] [F131][ref-F131] [B][ref-B] |

**Transición 2–3.** ATSG describe modulación de SSD durante el cambio. El estado estacionario OFF de la tabla no determina el pulso transitorio. La duración y el traslape quedan sin verificar. [A27][ref-A27] [S][ref-S]

<a id="manuales"></a>

## 8. Manuales y sobremarcha cancelada

La válvula manual abre vías adicionales en 2 y 1. Al cancelar sobremarcha con TCS, la palanca sigue en D. Los diagramas manuales no acreditan el mismo recorrido de retención en D. [A4][ref-A4] [A5][ref-A5] [Rangos][ref-Rangos] [PCM][ref-PCM]

| Rango | Qué se puede seguir en la fuente | Resultado y límite | Fuentes |
| --- | --- | --- | --- |
| M2 · tracción | Manual → D/2/1 → circuito de avance y FWD. SSB → 2–3. CF/2/1 → 3–4 → 2–3 → ISA. SSA y la presión de selección actúan sobre el circuito de 3–4 por C. Con SSC desactivado, línea → 1–2 / 4–5 → OSR. | INT aplicada y OD libre. Ford y ATSG p. 5 describen arranque y permanencia en tercera. La columna PCM de ATSG p. 7 dice 2. Discrepancia sin verificar. | [F137][ref-F137] [Det03][ref-Det03] [Det13][ref-Det13] [SM][ref-SM] [A5][ref-A5] [A7][ref-A7] |
| M2 · retención | Dos vías, 2/1 desde la manual y línea desde la bomba, llegan a la válvula 1–2 / 4–5. Los pasos M/CCLEX y 2/1/CCLEX llegan a la reguladora de retención. SOL2 → SSD/CCS activado → piloto de la reguladora. La salida CCL alimenta el pistón. | FWD + CCL + INT. El embrague de retención permite freno motor. En la lámina el TCC está liberado. | [Det05][ref-Det05] [Det13][ref-Det13] [F137][ref-F137] [CCL][ref-CCL] [B][ref-B] |
| M1 · retención | D/2/1 → control de acoplamiento → FWD y vía lateral del servo trasero. Manual → 2/1 → 1–2 / 4–5 → reguladora de retención pilotada por SSD → CCL. Línea → 1–2 / 4–5 → OSR. | FWD y CCL aplicados. El ramal 2/1 también llega a 2–3. ISA aparece sin presión. | [F143][ref-F143] [Det14][ref-Det14] [CCL][ref-CCL] [B][ref-B] |
| M1 · baja | Manual → MAN1 → 4–3 K.D. → temporizadora de manual 1 → canica E → R/1 → 2–3 → CR/R/1 → servo trasero → L/R. De R/1 sale una derivación a la moduladora del TCC. | La banda sujeta el portasatélites trasero. El diagrama corresponde a primera ya establecida. | [Det14][ref-Det14] [F143][ref-F143] [Elementos][ref-Elementos] |
| C1 | La tabla de aplicación indica FWD. El circuito de avance es la referencia de D1. Especificaciones da SSA ON y prediagnóstico da OFF. | Recorrido específico, SSA y CCL sin verificar. | [B][ref-B] [S][ref-S] [SP][ref-SP] [Det08][ref-Det08] |
| C2 | Se documentan FWD y OD, con SSC activado. La ruta a OSA y el escape de OSR se ven en D2. ATSG p. 20 incluye retención en segunda. | Ruta específica y CCL sin verificar. | [B][ref-B] [S][ref-S] [Det09][ref-Det09] [A20][ref-A20] |
| C3 | Se documentan FWD e INT. SSB pilota 2–3. Las fuentes discrepan en SSD y en la alimentación de CCL. | Ruta de CCL y estado de SSD sin verificar. | [B][ref-B] [S][ref-S] [A7][ref-A7] [Det10][ref-Det10] [Diag][ref-Diag] |
| C4 | Se documentan FWD, DIR y CCL. SSD activado actúa sobre la reguladora de retención. La rama de DIR se ve en D4. | Alimentación exacta de CCL en D con TCS activo sin verificar. No se atribuye el paso manual 2/1. | [S][ref-S] [B][ref-B] [CCL][ref-CCL] [Det11][ref-Det11] [FD][ref-FD] |

> **Selección de M1 en movimiento.** Ford describe una tercera intermedia. El apartado de rangos y ATSG mencionan unos 48 km/h. La prueba Ford, paso 6, pide tercera al seleccionar por encima de 48 y primera al bajar de 32 km/h. Umbral exacto, órdenes, traslape y conductos de la transición sin verificar. [A5][ref-A5] [Rangos][ref-Rangos] [Ruta][ref-Ruta]

<a id="dudas"></a>

## 9. Qué falta por verificar

Cada diferencia se conserva por separado para evitar que una regla provisional pase a las pruebas como si fuera un dato confirmado. Las tablas de mando describen estados estables.

| Punto | Comparación documental | Estado | Fuentes |
| --- | --- | --- | --- |
| C1 y C3 | En C1, la tabla principal Ford y ATSG dan 1000. El prediagnóstico Ford muestra 0000. En C3 Ford marca 1101 con superíndice 2 en SSD y ATSG 1100. Las notas 1 de segunda y 2 de SSD no se desarrollan en las tablas web consultadas. | SSA en C1, SSD en C3 y condiciones de las notas sin verificar. | [S][ref-S] [SP][ref-SP] [A7][ref-A7] |
| Retención con TCS | Ford Band/Clutch y Clutch-Coast indican CCL en C4. Ford Range Selection indica C1, C3 y C4. El diagnóstico 260/360 trata C3 y C4. ATSG p. 7 marca CCL en C1, C3 y C4 y p. 20 menciona C1 a C4. | CCL y freno motor en C1–C3 sin verificar. C4 coincide. | [B][ref-B] [CCL][ref-CCL] [Rangos][ref-Rangos] [Diag][ref-Diag] [A7][ref-A7] [A20][ref-A20] |
| Libres en segunda | En D2 y C2 Ford da OR/OR delante y H/OR detrás. ATSG da H/OR en las dos. El texto de Ford para la trasera solo menciona sujeción en primera. | Sujeción de cada rueda en segunda sin verificar. | [B][ref-B] [CCL][ref-CCL] [A7][ref-A7] |
| Libres con CCL | En C1, C3, C4, M1 y M2 ATSG marca H/H delante. Ford indica H/OR. En M1 la trasera es H/OR en Ford 2001 y OR/OR en ATSG y Ford 1999. | Estado bajo inversión de par y carga trasera de M1 sin verificar. | [B][ref-B] [B99][ref-B99] [CCL][ref-CCL] [A7][ref-A7] |
| D2 y D5 | El texto Geartrain nombra la banda intermedia en ambas. La tabla y los dibujos muestran la delantera. ATSG indica freno motor en D5 y Ford dice que no. | Mención de INT y freno motor en D5 sin verificar. | [Trenes][ref-Trenes] [B][ref-B] [F113][ref-F113] [F131][ref-F131] [A7][ref-A7] |
| D4 | En ATSG p. 7 la celda de DIR en cuarta normal está vacía. Ford marca DIR, describe su función y dibuja la alimentación HC APPLY. | La omisión en ATSG queda sin verificar. Se identifica por separado la evidencia de Ford. | [A7][ref-A7] [B][ref-B] [DIR][ref-DIR] [Det11][ref-Det11] [F125][ref-F125] |
| SSD transitorio | ATSG indica que SSD modula la liberación de OD en 2–3 y ayuda a aplicarla en 3–2 y 5–4. En estados estables Ford muestra OD en quinta y libre en cuarta. | Sentido transitorio en 5–4, PWM, duración y traslape sin verificar. | [A27][ref-A27] [B][ref-B] [F125][ref-F125] [F131][ref-F131] |
| TCC en servicio | Con temperatura normal, TCS activo y aceleración mínima, el paso 4 de Ford espera aplicación por encima de 46 km/h. El paso 5 espera liberación al reducir a plena apertura. El ensayo a 80 km/h describe respuesta al freno. | No se asigna bloqueo fijo por marcha. Mapa PWM y distribución por marcha sin verificar. | [Ruta][ref-Ruta] [Ensayo][ref-Ensayo] [Rangos][ref-Rangos] [A6][ref-A6] |

> Faltan las dimensiones de las galerías, secciones de orificios, tarados de resortes, volúmenes de cámaras y curvas de caudal. Quedan sin verificar. El dibujo funcional y las posiciones de las cuatro canicas no bastan para reconstruir la geometría de la placa. [A52][ref-A52] [A54][ref-A54] [A58][ref-A58] [Control][ref-Control] [Cuerpo][ref-Cuerpo]

<a id="fuentes"></a>

## 10. Cómo comprobar cada referencia

Los enlaces abren las imágenes o secciones consultadas. La paginación de las láminas corresponde al número impreso al pie. La edición web de las otras tablas y detalles no muestra página impresa.

**Datos comunicados por el propietario.** Ranger 2001 4.0 L 4×2. Serie comunicada R3T9A, fundición RFXL2P-7006-AB y marcas 750nM, 95GT-7A040-B, 95GT-7C494-AA y E355B. Se transcriben sin interpretar «750nM» como par admisible ni de apriete.

**Aplicación de catálogo.** Ford indica 1L5P-DA para 4.0 L SOHC 4×2. El ejemplo de etiqueta distingue número de ensamble, código de turno y fecha. La equivalencia con las marcas comunicadas y la calibración del PCM siguen sin verificar. [ID][ref-ID] [Placa][ref-Placa] [Tag][ref-Tag] [A3][ref-A3]

### Manual de servicio Ford · Ranger 2WD V6 4.0 L VIN E, 2001

Se consultó una copia en Operation CHARM, en la sección [FD][ref-FD] (Fluid Diagrams). Las 31 imágenes coinciden con las de [FD99][ref-FD99]. Se usaron 9 láminas completas y 14 detalles rotulados 5R55E. Se excluyeron las 8 láminas de 4R44E/4R55E. La edición impresa de origen de la digitalización queda sin verificar.

| Láminas generales | Detalles sin página impresa. Det indica su orden en Fluid Diagrams | Otras fuentes Ford sin página impresa |
| --- | --- | --- |
| [F97][ref-F97] P y N · [F103][ref-F103] R | [Det01][ref-Det01] SOL2 · [Det02][ref-Det02] SSA · [Det03][ref-Det03] SSB · [Det04][ref-Det04] SSC | [S][ref-S] y [SM][ref-SM] Solenoid Operation Chart · [SP][ref-SP] prediagnóstico |
| [F109][ref-F109] D1 · [F113][ref-F113] D2 | [Det05][ref-Det05] SSD · [Det06][ref-Det06] TCC · [Det07][ref-Det07] reversa | [B][ref-B] Band/Clutch Application · [L][ref-L] y [L2][ref-L2] presiones |
| [F119][ref-F119] D3 · [F125][ref-F125] D4 | [Det08][ref-Det08] avance · [Det09][ref-Det09] OD · [Det10][ref-Det10] intermedia | [MC2][ref-MC2] y [MC3][ref-MC3] Main Control · [Cuerpo][ref-Cuerpo] armado |
| [F131][ref-F131] D5 · [F137][ref-F137] M2 | [Det11][ref-Det11] directo e ISR · [Det12][ref-Det12] OD en quinta | [Rangos][ref-Rangos] [Cambios][ref-Cambios] [PCM][ref-PCM] [Ruta][ref-Ruta] [Ensayo][ref-Ensayo] |
| [F143][ref-F143] M1 | [Det13][ref-Det13] retención · [Det14][ref-Det14] baja en manual 1 | [Elementos][ref-Elementos] [CCL][ref-CCL] [DIR][ref-DIR] [FWD][ref-FWD] [Trenes][ref-Trenes] [Bomba][ref-Bomba] |

### ATSG · Ford 5R55E, edición actualizada en julio de 2003

El manual [ATSG][ref-ATSG] (PDF de 120 páginas) cubre la Ranger 4.0 de 1997–2001 en su introducción (p. 1, hoja 2 del PDF [A2][ref-A2]). Los enlaces A remiten a página impresa. [A3][ref-A3] identificación, [A4][ref-A4] TCS, [A5][ref-A5] rangos, [A6][ref-A6] hidráulica y PCM, [A7][ref-A7] tablas, [A20][ref-A20] TCS, [A22][ref-A22] solenoides, [A23][ref-A23] DTR, [A24][ref-A24] presiones, [A26][ref-A26] puertos, [A27][ref-A27] SSD, [A52][ref-A52] [A53][ref-A53] despiece, [A54][ref-A54] canicas y [A58][ref-A58] montaje.

**Referencia anterior del visor.** [L99][ref-L99] y [B99][ref-B99] pertenecen a 1999. A 1000 rpm, Ford 1999 indica 55–65 / 175–215 en R y 25–35 / 80–110 en D, 2 y 1. No se trasladan esos pares a 2001. La simulación de la revisión 5 se conserva intacta durante esta fase.

> **Para cerrar la revisión.** ¿Se dispone de una foto legible de la etiqueta completa de servicio, el código de calibración del PCM o las notas originales de la tabla de solenoides? Serían útiles para resolver las variantes y las condiciones de SSD. El grafo hidráulico queda para la fase 2.

[ref-ID]: https://charm.li/images/DM05Q313/ford20/572765497/
[ref-Placa]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Identification%20Tags/
[ref-A4]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=4
[ref-A5]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=5
[ref-A6]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=6
[ref-Rangos]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Range%20Selection/
[ref-A7]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=7
[ref-S]: https://charm.li/images/DM05Q313/ford20/572778349/
[ref-F97]: https://charm.li/images/DM05Q313/ford20/542428360/
[ref-F103]: https://charm.li/images/DM05Q313/ford20/543824342/
[ref-F109]: https://charm.li/images/DM05Q313/ford20/545261798/
[ref-Det06]: https://charm.li/images/DM05Q313/ford20/539787688/
[ref-F113]: https://charm.li/images/DM05Q313/ford20/545960108/
[ref-F119]: https://charm.li/images/DM05Q313/ford20/547356872/
[ref-Det03]: https://charm.li/images/DM05Q313/ford20/539326914/
[ref-F125]: https://charm.li/images/DM05Q313/ford20/548761409/
[ref-F131]: https://charm.li/images/DM05Q313/ford20/550179807/
[ref-Det12]: https://charm.li/images/DM05Q313/ford20/541161492/
[ref-SP]: https://charm.li/images/DM05Q313/ford20/500097676/
[ref-A20]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=20
[ref-B]: https://charm.li/images/DM05Q313/ford20/572720585/
[ref-CCL]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Clutch-Coast/
[ref-Ruta]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Initial%20Inspection%20and%20Diagnostic%20Overview/5R44E%20and%205R55E%20Automatic%20Transmission/Diagnostic%20Strategies/Shift%20Point%20Road%20Test/
[ref-SM]: https://charm.li/images/DM05Q313/ford20/572784371/
[ref-F137]: https://charm.li/images/DM05Q313/ford20/551694924/
[ref-F143]: https://charm.li/images/DM05Q313/ford20/553261441/
[ref-A22]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=22
[ref-PCM]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Transmission%20Electronic%20Control%20System/
[ref-Elementos]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Overview/
[ref-DIR]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Clutch-Direct/
[ref-B99]: https://charm.li/images/DM05Q313/ford10/744144566/
[ref-Trenes]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Geartrain/
[ref-A3]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=3
[ref-Det09]: https://charm.li/images/DM05Q313/ford20/540555107/
[ref-Det10]: https://charm.li/images/DM05Q313/ford20/540748873/
[ref-Det11]: https://charm.li/images/DM05Q313/ford20/540909481/
[ref-Det14]: https://charm.li/images/DM05Q313/ford20/541535414/
[ref-Det07]: https://charm.li/images/DM05Q313/ford20/540012725/
[ref-Det08]: https://charm.li/images/DM05Q313/ford20/540323658/
[ref-FD]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Diagrams/Fluid%20Diagrams/
[ref-Det13]: https://charm.li/images/DM05Q313/ford20/541337808/
[ref-A26]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=26
[ref-Aire]: https://charm.li/images/DM05Q313/ford20/504042386/
[ref-A24]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=24
[ref-L]: https://charm.li/images/DM05Q313/ford20/574378361/
[ref-L2]: https://charm.li/images/DM05Q313/ford20/504006330/
[ref-Prueba]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/5R44E%20and%205R55E%20Automatic%20Transmission/Non-Trouble%20Code%20Procedures/
[ref-A23]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=23
[ref-A53]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=53
[ref-A58]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=58
[ref-A54]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=54
[ref-Cambios]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Shift%20Patterns/
[ref-Convertidor]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Torque%20Converter/
[ref-Bomba]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Hydraulic%20System%2C%20Brakes/Fluid%20Pump/
[ref-Det01]: https://charm.li/images/DM05Q313/ford20/538940611/
[ref-A52]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=52
[ref-MC2]: https://charm.li/images/DM05Q313/ford20/458682605/
[ref-Det02]: https://charm.li/images/DM05Q313/ford20/539150121/
[ref-Det04]: https://charm.li/images/DM05Q313/ford20/539495752/
[ref-Det05]: https://charm.li/images/DM05Q313/ford20/539623189/
[ref-MC3]: https://charm.li/images/DM05Q313/ford20/458713563/
[ref-FWD]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Clutch-Forward/
[ref-A27]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=27
[ref-Diag]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Symptom%20Related%20Diagnostic%20Procedures/5R44E%20and%205R55E%20Automatic%20Transmission/Other%20Concerns%2C%20251-265%2F351-365/260%2F360%3A%20No%20Engine%20Braking%20w%2F%28D%29%20Cancelled%20%28In%203rd%20and%204th%29/
[ref-Ensayo]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/5R44E%20and%205R55E%20Automatic%20Transmission/Component%20Tests/
[ref-Control]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Hydraulic%20System%2C%20Brakes/Main%20Control/
[ref-Cuerpo]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Service%20and%20Repair/Automatic%20Transmission%20-%205R44E%20and%205R55E/Disassembly%20and%20Assembly%20of%20Subassemblies/Main%20Control%20Valve%20Body/
[ref-Tag]: https://charm.li/images/DM05Q313/ford20/458715884/
[ref-FD99]: https://charm.li/Ford/1999/Ranger%202WD%20V6-245%204.0L%20VIN%20X%20SFI/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Diagrams/Fluid%20Diagrams/
[ref-ATSG]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf
[ref-A2]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=2
[ref-L99]: https://charm.li/images/DM05Q313/ford10/987347962/

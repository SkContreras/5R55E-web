# 5R55E · Portas de avance y baja/reversa y conexión de los tres trenes

> **Referencia histórica de la revisión a58cc04.** Los ensayos con fijaciones y las cifras de giro de esta página corresponden al [banco anterior](https://github.com/SkContreras/5R55E-web/tree/a58cc04/docs). Consulta el [informe de fricción](friccion.md) para las pruebas vigentes, las interferencias de los mandos y las nuevas tablas.

**En el banco de 31 referencias hay una secuencia de montaje sin cruces detectados.** Las siete uniones desmontables toman carga al cerrarse su juego. Otras dos fronteras del inventario dividen un único solar doble. Se eliminaron los cinco puentes de la [revisión anterior](https://github.com/SkContreras/5R55E-web/blob/ddd87b4ef28f4781602739eb36fb25e484dc472f/docs/trenes.md).

[Visor de giro](../trenes.html) · [Armado](../trenes.html#armado) · [73 pasos](trenes-secuencia.csv) · [Pruebas locales](trenes-montaje.csv) · [Ensayos de giro](https://github.com/SkContreras/5R55E-web/blob/a58cc04/docs/trenes-ensayos.csv) · [Verificación 3D](https://github.com/SkContreras/5R55E-web/blob/a58cc04/docs/trenes-giro.csv)

**Alcance.** Los manuales muestran los portas como conjuntos de servicio. No se ha identificado el proceso industrial de fijación de sus ejes. Las cifras geométricas y los resultados se refieren a la réplica. Los números 360 y 374 son identificadores del visor. Faltan cotas de las piezas reales, tolerancias, seguros, rodamientos de empuje y acceso de herramientas. La secuencia no autoriza fabricar, reestacar o reparar una caja. Los embragues y las bandas siguen representados por fijaciones del banco. El visor general mantiene la cinemática de la fase 5.

## Cómo comprobarlo

1. Abre el HTML descargado. En **Armado → Secuencia de montaje**, elige el paso 19 o el 49 para observar un perno recto. Usa **Reproducir** o mueve el cursor. En 25 y 55 se forman los topes. En 63 el tambor gira solidario con el porta mientras este entra en la corona.
2. En **Pruebas de interferencia** elige *Extracción con topes* y pulsa **Ir al cruce**. El punto rojo sitúa una intersección medida. Estos ensayos incluyen maniobras deliberadamente rechazadas.
3. En **Giro por contacto**, pulsa **Iniciar**. Abre **Revisar las 9 uniones** y el registro de intervalos de 50 ms. Cada punto verde indica carga entre dientes. El ensayo inicial frena el solar OD y el tambor trasero y acopla el cubo de avance con la flecha central.
4. En **Retirar satélites** quita 268, 269 y 270. El par que acelera el porta 267 deja de llegar a la salida. Al quitar solo uno se mantienen rutas por los demás.

| Paso 19 · Entrada del perno del satélite 361 | Paso 63 · Introducción del porta 374 en la corona y el tambor |
|---|---|
| [![Perno recto de avance](porta-360.png)](porta-360.png) | [![Porta de baja y tambor alineados](porta-374.png)](porta-374.png) |

## Evidencia de montaje

**De manual.** Las páginas corresponden a la numeración impresa de *ATSG Service Information 5R55E*. Ford publica la otra referencia como artículo web sin paginación.

| Fuente y ubicación | Qué respalda |
|---|---|
| [ATSG p. 11][a11], elementos 69–76 y 79–84 | Portas de seis satélites 7A398 y 7D006, cubo 7B067 y corona 7D392 de 72 dientes exteriores y 57 interiores. Un solar 7D063 con camisa 7D064 y dos seguros E860121-S. Corona 7A153 con cubo 7D164 y tambor 7C498. |
| [ATSG p. 49][a49], desmontaje | Se extraen por separado el conjunto de avance, la camisa con el solar y el porta de baja. Se distinguen el seguro del conjunto trasero, los extremos de los ejes y los rodamientos de empuje 8 y 9. |
| [ATSG pp. 75][a75], [76][a76] y [77][a77], conjunto de avance | Cubo en corona, rodamiento 7, porta en corona y montaje del solar en la camisa entre dos seguros. Distinguir el seguro de la camisa de la retención de los pernos. |
| [ATSG p. 78][a78], vista de OD | Flecha 7A658 y corona 7653 separables, con seguro W702037-S. |
| [ATSG pp. 84][a84] y [85][a85], cubo de salida | El cubo 7D164 entra en la corona 7A153. El seguro E860122-S proporciona retención axial. |
| [ATSG pp. 93][a93] y [94][a94], armado en caja | Orden relativo del tambor, corona con cubo, porta trasero con rodamientos y seguro, y conjunto de avance. |
| [Ford Ranger 2001 4.0 VIN E][ford], *Front Planetary Gears*, desmontaje 1–2 | Inspección del estacado, ajuste del eje y giro libre, sin volver a estacar. La sección identifica al conjunto delantero de sobremarcha. No especifica el proceso de fábrica de 360 ni 374. |

**Estimado a partir de fotografías públicas.** Las vistas de Maktrans permiten comparar formas y piezas separables. Las referencias abarcan varias variantes. No identifican la unidad del vehículo ni proporcionan una escala de medición fiable.

| Conjunto de catálogo | Fotografías consultadas | Observación |
|---|---|---|
| [Avance][f] | [Cara estriada][f0] · [Cara abierta][f1] · [Corona][f2] | Seis posiciones alrededor del cubo y aberturas entre apoyos. Corona y porta separables. |
| [Baja/reversa][b] | [Conjunto separado][b0] · [Cara con almenas][b1] · [Perfil][b2] | Brida exterior almenada, seis extremos visibles y cubo estriado en la corona. |
| [Camisa y solar][s] | [Interior][s0] · [Exterior][s1] · [Perfil][s2] · [Solar doble suelto][doble] | Dos dentados de 27 en un mismo cuerpo. El dentado oculto del cuello queda sin caracterizar. |
| [Sobremarcha][o] | [Conjunto][o0] · [Separado][o1] · [Perfil][o2] | La flecha y la corona forman un subconjunto de servicio. Las fotos no permiten contar sus lengüetas internas. |

## Geometría y procedencia

| Elemento | Sobremarcha | Avance | Baja / reversa |
|---|---|---|---|
| Corona | 266 · 72 dientes | 359 · 57 | 373 · 57 |
| Porta | 267 | 360 | 374 |
| Satélites | 268–270 · 25 cada uno | 361–366 · 15 cada uno | 375–380 · 15 cada uno |
| Solar | 271 · 24 | 367 · 27 | 381 · 27 |

**Medido en el modelo.** Los números son los del inventario de 410 piezas. El [extractor](../od/extraer.mjs) usa los triángulos del [constructor del visor](../src/modelo3d.js). El [analizador](../od/flancos.cpp) cuenta las puntas en la cara extrema. Los mapas de [OD](../od/mapa.json), [avance](../trenes/f.json) y [baja](../trenes/b.json) conservan la huella de cada grupo. La [inspección](../trenes/inspeccion.json) conserva además su posición axial y el signo de las hélices.

**Estimado a partir del catálogo.** Las [referencias fotográficas](../README.md#referencias-de-montaje-y-aspecto) de Maktrans para avance, solar común y baja/reversa muestran seis satélites, satélites de 15 dientes, dos solares de 27 y corona trasera de 57. El constructor usa 24,40 mm como diámetro de referencia del satélite y deduce el módulo. La corona de avance conserva el dentado de la revisión anterior. Ninguna dimensión de este informe se midió en una caja física.

**Estimado.** En avance y baja/reversa el [constructor](../src/datos.js) define módulo transversal 24,40/17 = 1,435294 mm, paso circular 4,509109 mm y radio orbital 30,141176 mm. La [evolvente aproximada](../src/perfil.js) tiene ángulo de presión de 20°, corrección de perfil nula, raíz simplificada y holgura visual. La pendiente helicoidal del satélite es +0,22 en avance y −0,22 en baja. La corona tiene la misma mano y el solar la opuesta. Las comprobaciones nominales dan 57 = 27 + 2 × 15 y (57 + 27)/6 = 14. La compatibilidad de fase permite repartir seis satélites a 60°. La aproximación de la raíz impide certificar el socavado o la resistencia de fabricación.

**Medido en el modelo.** Juego angular del satélite con el miembro central correspondiente inmóvil, considerando ambas fronteras de cada una de las 513 poses por pareja. Son extremos muestreados del flanco individual, independientes de la holgura simultánea frente al otro miembro.

| Tren | Frente al solar | Frente a la corona |
|---|---:|---:|
| Avance | 1,13795° a 1,17764° | 0,89404° a 0,93403° |
| Baja / reversa | 1,15368° a 1,18063° | 1,05672° a 1,06207° |

## Despiece de 360 y 374

**Estimado.** En cada porta se distinguen una jaula de dos mejillas con seis nervios, seis satélites con casquillo, doce arandelas y seis pernos. Cada perno conserva su propio material en los dos topes. Las subpiezas de fabricación conservan el número del conjunto de servicio. No hay evidencia para separar las mejillas mediante tornillos. La retención mediante dos extremos conformados es una hipótesis de trabajo.

| Geometría estimada | Procedencia en el modelo |
|---|---|
| Perno de radio 0,055 y longitud 0,54. Taladro de radio 0,059. Mejillas de espesor 0,056 en ±0,232. | [Constructor](../src/modelo3d.js) y [tratamiento del bisel](../src/porta-od.js). Se retiró el material que el bisel añadía dentro del diámetro nominal de los taladros. |
| Topes de radio 0,063. Arandelas de radio exterior 0,080, espesor 0,016 y centros en ±0,194. | [Pernos y arandelas](../src/modelo3d.js). Cada extremo libre mide inicialmente 0,01. Su longitud cambia con h = h₀ (r₀/r)². Se conserva el volumen en la hipótesis de conformado. |
| Boca del solar y alivios | [Contornos](../src/portas.js). Se reutilizó el radio 0,301 de la pista trasera para el paso del solar y el contorno de las arandelas para las escotaduras. La representación anterior prolongaba la mejilla hasta 0,578 con un aro que invadía la entrada de la corona. Se eliminó ese aro y se tomó el contorno de la pista de 0,492 para las caras de paso. Se conserva la brida trasera de 0,92 y sus 12 almenas. |

Valores en unidades del constructor, con escala **estimada** de 71,24390244 mm por unidad. Los cambios afectan a superficies de paso y encaje. Se conservaron los perfiles activos, las fases, los parámetros de carga y los umbrales de verificación. Se recalcularon las inercias a partir de la geometría modificada.

**Control contra la revisión original.** Las [21 huellas de referencia](trenes-perfiles.csv) se extrajeron del HTML de `ddd87b4`. La [prueba automática](../tests/perfiles-trenes.mjs) compara por separado el perfil y los mapas de contacto en cada pieza. La primera huella incluye escala, posición del tren, centro local, pendiente de montaje, vértices e índices del dentado de trabajo. La segunda cubre las parejas que lo involucran. Todas coinciden. Un cero en la columna de pendiente indica ausencia de giro impuesto por la trayectoria de montaje del satélite. Su hélice está incorporada a los vértices.

### Recorridos reproducibles

**Medido en el modelo.** La [secuencia](../trenes/secuencia.mjs) consta de 73 etapas. Los [1.118 barridos por pareja](trenes-secuencia.csv) resultaron libres, sin intervalos indeterminados. El cálculo incluye los componentes ya incorporados en cada subconjunto. Se parte de jaulas, engranes con casquillos y un porta OD prearmado según [su propia comprobación](od.md). Cada subconjunto se puede orientar libremente antes de unirlo al siguiente.

| Etapas | Maniobra y precaución |
|---|---|
| 1–6 y 31–36 | Introducir radialmente los satélites antes de colocar los pernos. |
| 7–18 y 37–48 | Pasar el par de arandelas por el centro desde +X y trasladarlo radialmente hasta el asiento. La inserción directa desde fuera tropieza con la brida trasera. |
| 19–24 y 49–54 | Insertar los pernos rectos desde +X por las dos mejillas, arandelas y casquillo. |
| 25–30 y 55–60 | Conformar los extremos en el eje. La prueba usa la envolvente del radio final y el largo inicial. |
| 61–63 | Introducir 386 en 373 y el conjunto en 382. Insertar 374 con sus satélites por la hélice de 373. El tambor gira para conservar la alineación de sus almenas. Se comprobó también su giro frente a 373 y 386. |
| 64–68 | Introducir 357 en 359 y el porta 360 por la otra cara. Pasar 368 sobre el solar doble, introducir ambos en avance e insertar avance en baja siguiendo los flancos. |
| 69–73 | Introducir la flecha 228 desde +X. Acoplar 274 a 266, montar sobre 267 con satélites, insertar 271 y presentar el OD ante los otros dos trenes. El paso 69 usa el acceso libre del banco. En el montaje de servicio la flecha está instalada antes. |

En los CSV, J corresponde a la jaula, A a las dos arandelas, V al perno recto, T a la envolvente de conformado, P al vástago y E a sus dos extremos. El sufijo identifica el satélite salvo en J, donde identifica el porta. Los desplazamientos de inicio y fin se expresan en mm respecto de la posición asentada. El giro equivale al desplazamiento axial multiplicado por la pendiente, más el giro adicional inicial multiplicado por la fracción de recorrido restante.

**Método.** El [inspector](../trenes/inspector.cpp) busca un cruce testigo y exige separación durante todo el intervalo mediante [subdivisión y ejes separadores](../od/intervalos.hpp). Se acepta apoyo coplanario. El punto rojo muestra un cruce demostrado, que puede ser posterior al primer contacto. La prueba trabaja con superficies trianguladas y no excluye contención completa ni comprueba el acceso de útiles.

**Medido en el modelo.** Las [256 pruebas locales](trenes-montaje.csv) incluyen intentos rechazados, distintos de la secuencia. El antiguo ensayo buscaba un ciclo continuo de material aprovechando las intersecciones entre el perno y la jaula. Tras abrir los taladros la búsqueda de ese ciclo resulta inconclusa. Se comprueba directamente la extracción axial con topes y la salida radial con el perno instalado.

| Maniobra local | Libres | Cruces |
|---|---:|---:|
| Satélite radial frente a jaula vacía y demás satélites | 72 | 0 |
| Satélite radial con perno instalado | 0 | 12 |
| Arandelas por fuera, radialmente | 6 | 6 |
| Perno en asiento y paso por el casquillo | 24 | 0 |
| Extracción con topes en +X y −X | 0 | 24 |
| Entradas rectas, ambos lados | 6 | 50 |
| Entradas helicoidales, ambos lados | 54 | 2 |

## Cómo se transmite el giro

**Medido en el modelo.** El [análisis de las uniones](../trenes/medicion.mjs) compara envolventes y busca los dos límites de giro relativo con barrido de 0,5° y bisección sobre triángulos. El juego de cada unión es el intervalo entre los dos límites. Las distancias iniciales son mínimos entre superficies. La columna de construcción describe supuestos **estimados** salvo la identidad del solar, documentada en [ATSG pp. 11][a11] y [77][a77].

| Referencias | Distancia inicial (mm) | Límite − / + (°) | Construcción |
|---|---:|---:|---|
| 266–274 | 0,170907 | −0,514285 / +0,514285 | La corona recibe las 28 lengüetas ya representadas en la flecha. |
| 357–359 | 0,202989 | −0,249998 / +0,249998 | Cubo y corona de avance. |
| 360–228 | 0,058459 | −0,949089 / +0,949089 | Estrías del porta de avance y flecha de salida. |
| 228–386 | 0,023774 | −0,771426 / +0,771426 | Flecha y cubo de salida. |
| 386–373 | 0,344346 | −0,449998 / +0,449998 | La falda de la corona cubre las 32 lengüetas del cubo. |
| 374–382 | 0,207301 | −1,349999 / +1,349999 | Almenas del porta y tambor. |
| 368–371 | 0,135100 | −0,430105 / +0,430109 | Cuello de 27 dientes con fase y hélice del dentado trasero. Hipótesis pendiente de medición. |
| 367–371 y 381–371 | Error de partición < 0,000001 | Cuerpo único | Dos secciones anulares del 7D063 con 44 nodos coincidentes en cada frontera. |

En los dos cubos se integraron los dientes y fondos en un perímetro continuo para evitar lengüetas sueltas por el facetado. Los conteos 28 y 32 son heredados. La anchura de las hembras usa la misma plantilla angular que las lengüetas. El cuello aprovecha la sección entre los dos seguros y permite que la camisa recorra el solar por la hélice. **Falta medir los tres perfiles de acople reales.**

Para reconocer una sección del solar se exigen la identidad explícita del cuerpo, ambos contornos coincidentes y una diferencia axial inferior a 0,00001 mm para las coordenadas Float32. El cálculo suma las inercias de esas zonas. La mera proximidad o un apoyo de caras entre piezas diferentes no crean un enlace.

### Contrapruebas físicas

**Medido en el modelo.** [El ensayo de los portas](../tests/portas.mjs) quita material, vuelve a inspeccionar los triángulos y comprueba que las demás uniones no cambien. Los mapas de las parejas planetarias permanecen intactos.

| Alteración independiente | Resultado observado |
|---|---|
| Retirar las 28 lengüetas interiores de 266 | Se pierde 266–274. A los 60 ms, 266 gira y tanto 274 como 228 permanecen en reposo. |
| Retirar los 32 resaltes interiores de 373 | Se pierde el bloqueo angular 386–373. |
| Retirar los 27 resaltes de la camisa 368 | Se pierde el bloqueo angular 368–371. |
| Desplazar el cuello 371 un milímetro por separado en X, Y o Z | El verificador rechaza la discontinuidad del 7D063 antes de resolver el giro. |

En el modelo íntegro se revisaron 94 apoyos de perfiles y respaldos. Los [rayos de comprobación](../tests/mejillas.mjs) atraviesan material de ambas mejillas en el centro de cada uno de los seis nervios de 360 y de los seis de 374. En un primer intento, ocho lengüetas de 386 quedaron despegadas del cubo facetado. El contorno continuo corrige esa discontinuidad.

## Cálculo del giro

El [integrador](../trenes/mecanica.js) recibe par y carga, la lista de satélites presentes y el montaje del banco. Cada paso de 50 µs parte de las posiciones y momentos angulares previos. Para cada satélite hay dos parejas de dientes. En el marco del porta se calcula el ángulo del central u y el del satélite v. El espacio libre medido es inferior(u) ≤ v ≤ superior(u). Al aproximarse a una frontera, la [búsqueda de triángulos](../od/superficies.js) comprueba la intersección en el diente físico de la vuelta actual. La pendiente local procede de las fronteras medidas. La posición de una cara capaz de aplicar impulso se vuelve a medir por bisección hasta agotar la precisión de coma flotante.

El [algoritmo de contacto](../trenes/proyeccion.js) proyecta el momento libre sobre las restricciones unilaterales en coordenadas ponderadas por inercia. Solo admite impulsos compresivos. El impulso sobre el satélite, el miembro central y el porta suma cero. Repite la resolución con la posición implícita hasta que el cambio angular de la cara activa sea como máximo 10⁻¹² rad. Si falla, detiene el ensayo. En la revisión anterior la primera ejecución con las 28 bisecciones del banco OD osciló en el paso 1990. Se aumentó la precisión de localización sin relajar ese criterio. El banco OD conserva su procedimiento anterior.

**Estimado.** Los [momentos de inercia](../od/inercia.mjs) se integran sobre las mallas, con densidad de acero 7.850 kg/m³ y latón 8.500 kg/m³. Las submallas de un mismo cuerpo pueden solaparse. La órbita de cada satélite añade masa por radio al cuadrado al porta. Se suponen pivotes ideales, ejes paralelos, apoyos axiales rígidos, impactos sin restitución y ausencia de pérdidas en los dientes. La carga de salida es viscosa y se opone al giro. Los apoyos no reproducen todavía fuerzas laterales, precarga, pérdidas, deformación, topes axiales internos ni la capacidad de par de bandas y embragues.

## Resultados desde reposo

**Medido en el modelo.** El banco recibe +1 N·m y una carga viscosa de 0,02 N·m·s/rad, ambos **estimados**. La relación es el cociente de los desplazamientos angulares de entrada y salida entre 50 y 100 ms. Las referencias de fábrica indicadas para la comparación aparecen exclusivamente en el [programa de ensayos](../trenes/validacion.mjs). No intervienen en los cálculos del banco. El [registro de ensayos](https://github.com/SkContreras/5R55E-web/blob/a58cc04/docs/trenes-ensayos.csv) incluye las fijaciones, los desplazamientos, la energía y el residuo de balance angular.

| Montaje | Relación 50–100 ms | Referencia | Diferencia relativa en magnitud |
|---|---:|---:|---:|
| Avance aislado, solar fijo | 1,47368 | — | — |
| Baja/reversa aislado, porta fijo | −2,11111 | — | — |
| Retención OD, avance y freno trasero | 2,30122 | 2,47 | −6,83 % |
| Freno OD, avance y freno trasero | 1,65022 | 1,87 | −11,75 % |
| Retención OD, avance y camisa frenada | 1,47349 | 1,47 | +0,24 % |
| Retención OD y ambos acoples | 1,00000 | 1,00 | 0,00 % |
| Freno OD y ambos acoples | 0,74998 | 0,75 | −0,003 % |
| Retención OD, directa y freno trasero | −3,52002 | −2,10 | +67,62 % |
| Freno OD, avance y freno trasero, sin satélites OD | Salida quieta | — | — |

**El cierre del juego tarda varios milisegundos.** En el ensayo inicial toman carga primero 266–274 a los 11,50 ms y 357–359 a los 14,70 ms. Siguen 368–371 a los 26,15 ms, 360–228 a los 30,75 ms, 228–386 a los 37,40 ms y 386–373 a los 41,35 ms. El primer impulso del freno trasero sobre 374–382 llega a los 58,70 ms. La ventana original de comparación incluye parte de este proceso.

| Registro | Primer impulso 374–382 | 0–50 ms | 50–100 ms | 100–150 ms | 150–200 ms |
|---|---:|---:|---:|---:|---:|
| [Retención y avance](https://github.com/SkContreras/5R55E-web/blob/a58cc04/docs/trenes-retencion.csv) | 55,50 ms | 2,50035 | 2,30122 | 2,47363 | 2,47411 |
| [Freno OD y avance](https://github.com/SkContreras/5R55E-web/blob/a58cc04/docs/trenes-transitorio.csv) | 58,70 ms | 1,99574 | 1,65022 | 1,85523 | 1,85717 |
| [Retención y directa](https://github.com/SkContreras/5R55E-web/blob/a58cc04/docs/trenes-reversa.csv) | 65,90 ms | Sin salida | −3,52002 | −2,11051 | −2,11123 |

**Persisten diferencias.** En el último intervalo, por ejemplo, 1,85717 sigue por debajo de 1,87. Se mantienen los perfiles, el paso de integración y las ventanas de observación. Las tres trazas ampliadas son mediciones del integrador hasta 200 ms. No certifican que se haya alcanzado el régimen estacionario.

### Verificación independiente hasta 100 ms

El [inspector](../trenes/inspector.cpp) transformó las mallas con la rotación propia y la traslación orbital, sin consultar las listas de triángulos candidatos del integrador. El [registro](https://github.com/SkContreras/5R55E-web/blob/a58cc04/docs/trenes-giro.csv) incluye 37 poses de 31 referencias, seis de 28 sin satélites OD y 40 de nueve referencias en los trenes aislados. Las 20.913 comparaciones no mostraron cruces transversales en esas posiciones. Hubo 857 pares con impulso positivo, 684 entre dientes y 173 en acoples. La separación máxima en los pares activos fue inferior a 8,09 × 10⁻¹² mm. El residuo máximo de momento fue inferior a 7,23 × 10⁻¹³ N·m.

Estas últimas cifras describen la precisión del cálculo sobre las mallas. La tolerancia original de detección de cruces transversales es 0,0001 mm. La verificación independiente del giro solo cubre las poses muestreadas, mientras que la de los recorridos de armado subdivide todo el intervalo.

### Control de la transmisión en reposo

**Medido en el modelo.** Se sustituyeron en la captura de la auditoría las mallas del banco, cotejadas con sus huellas. Las diez referencias que cambiaron fueron 266, 274, 360, 367, 368, 371, 373, 374, 381 y 386. Al reaplicar las matrices de reposo a las 410 referencias, el [barrido transversal](../tests/barrido.cpp) no encontró cruces en los 83.845 pares posibles. Esta comprobación corresponde a la pose final. El montaje dentro de la carcasa con todos los seguros, rodamientos y demás elementos sigue sin comprobarse.

## Reproducción

Desde la raíz del repositorio con Node, Chromium y g++ con C++17, ejecutar los comandos según el alcance deseado.

~~~sh
npm ci
npm run build
npm run build:trenes
npm run test:trenes
npm run test:portas
npm run inspeccion:trenes
~~~

La compilación normal verifica las huellas y empaqueta Three.js en un único HTML. Las pruebas del banco comprueban la dinámica y el visor. La de los portas repite los barridos y las contrapruebas sobre las mallas que contiene el HTML. La inspección completa regenera las mediciones y los CSV. Para reconstruir además los mapas de avance y baja se usa `npm run medir:trenes`. El OD conserva su [procedimiento de medición](od.md). Para las regresiones del visor general y del OD se usan `npm test` y `npm run test:od`.

[f]: https://maktrans.net/planetary-gear-forward-ford-a4ld-4r44e-4r55e-5r44e-5r55e-p92gt-7d055-aar-6-satellites-15-teeth-per-satellite-outer-oe-2440-mm-p92gt-7d055-aar
[b]: https://maktrans.net/rear-planetary-gear-ford-a4ld-4r44e-4r55e-5r55e-5r55n-5r55s-5r55w-p97gt-7d0007-ahr-steel-housing-6-satellites-15-teeth-outer-oe-2440-mm-ring-gear-57-teeth-outer-oe-9410-mm-p97gt-7d0007-ahr
[s]: https://maktrans.net/sun-gear-planetary-gears-forward-rear-ford-5r44e-5r55e-97gt-7d064-bc-74dt-7a348-aa-27-x-27-teeth-extoe-4120-mm-shell-with-holes-for-speed-sensor-5r55e-sgfr-27
[o]: https://maktrans.net/planetary-gear-with-ring-for-sensor-8-blades-overdrive-ford-a4ld-4r44e-4r55e-5r55e-since-1997-up-3-satellites-25-teeth-sun-gear-24-teeth-outer-oe-3710-mm-ring-gear-72-teeth-outer-oe-11550-mm-srd-3st25-25sl
[ford]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Service%20and%20Repair/Automatic%20Transmission%20-%205R44E%20and%205R55E/Disassembly%20and%20Assembly%20of%20Subassemblies/Front%20Planetary%20Gears/
[doble]: https://maktrans.net/sun-gear-front-rear-planetary-gear-ford-ford-a4ld-4r44e-4r55e-5r55e-27-27-teeth-outer-oe-of-gears-4110-mm-inner-oe-of-sleeve-2350-mm-5r55-frsg-27
[f0]: https://maktrans.net/image/cache/catalog/easyphoto/35764/planeatrnaya-peredacha-forward-ford-a4ld-4r44e-4r55e-5r44e-5r55e-p92gt-7d055-aar-6-satellitov-15-zubev-na-satellite-nar-24-40-mm-1-1000x1000.jpg
[f1]: https://maktrans.net/image/cache/catalog/easyphoto/35764/planeatrnaya-peredacha-forward-ford-a4ld-4r44e-4r55e-5r44e-5r55e-p92gt-7d055-aar-6-satellitov-15-zubev-na-satellite-nar-24-40-mm-2-1000x1000.jpg
[f2]: https://maktrans.net/image/cache/catalog/easyphoto/35764/planeatrnaya-peredacha-forward-ford-a4ld-4r44e-4r55e-5r44e-5r55e-p92gt-7d055-aar-6-satellitov-15-zubev-na-satellite-nar-24-40-mm-3-1000x1000.jpg
[s0]: https://maktrans.net/image/cache/catalog/easyphoto/35702/solnechnaya-shesternya-planetarnyh-peredach-forward-rear-ford-a4ld-4r44e-4r55e-5r55e-97gt-7d064-bc-74dt-7a348-aa-27-h-27-zubev-nar-41-20-mm-shell-s-otverstiyami-pod-datchik-skorosti-1-1000x1000.jpg
[s1]: https://maktrans.net/image/cache/catalog/easyphoto/35702/solnechnaya-shesternya-planetarnyh-peredach-forward-rear-ford-a4ld-4r44e-4r55e-5r55e-97gt-7d064-bc-74dt-7a348-aa-27-h-27-zubev-nar-41-20-mm-shell-s-otverstiyami-pod-datchik-skorosti-2-1000x1000.jpg
[s2]: https://maktrans.net/image/cache/catalog/easyphoto/35702/solnechnaya-shesternya-planetarnyh-peredach-forward-rear-ford-a4ld-4r44e-4r55e-5r55e-97gt-7d064-bc-74dt-7a348-aa-27-h-27-zubev-nar-41-20-mm-shell-s-otverstiyami-pod-datchik-skorosti-3-1000x1000.jpg
[b0]: https://maktrans.net/image/cache/catalog/easyphoto/35769/zadnyaya-planeatrnaya-peredacha-ford-a4ld-4r44e-4r55e-5r55e-5r55n-5r55s-5r55w-p97gt-7d0007-ahr-stalnoy-korpus-6-satellitov-15-zubev-nar-24-40-mm-koltsevaya-shesternya-57-zubev-nar-94-10-mm-2-1000x1000.jpg
[b1]: https://maktrans.net/image/cache/catalog/easyphoto/35769/zadnyaya-planeatrnaya-peredacha-ford-a4ld-4r44e-4r55e-5r55e-5r55n-5r55s-5r55w-p97gt-7d0007-ahr-stalnoy-korpus-6-satellitov-15-zubev-nar-24-40-mm-koltsevaya-shesternya-57-zubev-nar-94-10-mm-3-1000x1000.jpg
[b2]: https://maktrans.net/image/cache/catalog/easyphoto/35769/zadnyaya-planeatrnaya-peredacha-ford-a4ld-4r44e-4r55e-5r55e-5r55n-5r55s-5r55w-p97gt-7d0007-ahr-stalnoy-korpus-6-satellitov-15-zubev-nar-24-40-mm-koltsevaya-shesternya-57-zubev-nar-94-10-mm-1-1000x1000.jpg
[o0]: https://maktrans.net/image/cache/catalog/easyphoto/35767/planetarnaya-peredacha-s-ventsem-pod-datchik-8-lopastey-overdrive-ford-a4ld-4r44e-4r55e-5r55e-s-1997-up-3-satellita-25-zubev-solnechnaya-shesternya-24-zuba-nar-37-10-mm-koltsevaya-shesternya-72-zuba-nar-115-50-mm-2-1000x1000.jpg
[o1]: https://maktrans.net/image/cache/catalog/easyphoto/35767/planetarnaya-peredacha-s-ventsem-pod-datchik-8-lopastey-overdrive-ford-a4ld-4r44e-4r55e-5r55e-s-1997-up-3-satellita-25-zubev-solnechnaya-shesternya-24-zuba-nar-37-10-mm-koltsevaya-shesternya-72-zuba-nar-115-50-mm-3-1000x1000.jpg
[o2]: https://maktrans.net/image/cache/catalog/easyphoto/35767/planetarnaya-peredacha-s-ventsem-pod-datchik-8-lopastey-overdrive-ford-a4ld-4r44e-4r55e-5r55e-s-1997-up-3-satellita-25-zubev-solnechnaya-shesternya-24-zuba-nar-37-10-mm-koltsevaya-shesternya-72-zuba-nar-115-50-mm-1-1000x1000.jpg
[a11]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=11
[a49]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=49
[a75]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=75
[a76]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=76
[a77]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=77
[a78]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=78
[a84]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=84
[a85]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=85
[a93]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=93
[a94]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=94

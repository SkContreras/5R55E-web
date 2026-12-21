# 5R55E · Sobremarcha, avance y baja/reversa

**El giro se transmite por los flancos en los tres trenes asentados. El armado de avance y baja/reversa sigue bloqueado.** Al dejar únicamente los enlaces demostrados por la geometría entre los trenes, la corona 266 gira y la flecha 274 queda quieta. Para estudiar la transmisión completa se pueden instalar cinco puentes rígidos ideales. La salida del ensayo conectado depende de esas hipótesis.

[Abrir el banco](../trenes.html) · [Inspeccionar el armado](../trenes.html#armado) · [Ensayos](trenes-ensayos.csv) · [Contactos](trenes-giro.csv) · [Barridos](trenes-montaje.csv)

## Cómo repetir la prueba

1. Abre el archivo descargado `trenes.html`. En **Giro por contacto** elige **Avance aislado** o **Baja / reversa aislado**. Inicia el ensayo y observa en verde los flancos que toman carga. Puedes avanzar de 0,05 ms en 0,05 ms o cambiar los pasos por cuadro. Cada punto corresponde a un par de piezas con impulso positivo.
2. En **Tres trenes conectados** la configuración inicial frena el solar OD, acopla el cubo de avance y frena el tambor trasero. Abre **Revisar las 9 uniones**. Los cinco puentes estimados están activados. Pulsa **Solo medidas** y repite. También puedes quitar cada puente por separado.
3. Usa **Retirar satélites** para sacar uno o varios del cálculo y de la vista. Quitar todos los de un tren aislado interrumpe el arrastre. Al quitar uno cambian la inercia y los contactos disponibles. Un tren todavía puede transmitir por los restantes.
4. **Tres vistas** encuadra cada tren por separado. **En posición axial** conserva las distancias originales, incluye los siete elementos de conexión y muestra los portas completos. Ocultar las mejillas solo afecta a la vista. Arrastra para girar y usa la rueda para ampliar.
5. En **Armado** elige el tren, la maniobra y la pareja de piezas. **Ir al cruce** muestra un testigo rojo. El control recorre la trayectoria incluso si está rechazada, para que se pueda examinar dónde falla.

El banco es independiente del selector, de la animación de marchas y del exportador del visor general. El par se aplica en el extremo de entrada del banco. Las fijaciones de prueba se instalan en reposo. El modelo de fricción, las ruedas libres, el convertidor y la hidráulica del vehículo quedan fuera de este ensayo. No se han cambiado centros, fases, dientes, biseles, espesores ni diámetros.

## Geometría y procedencia

| Elemento | Sobremarcha | Avance | Baja / reversa |
|---|---|---|---|
| Corona | 266 · 72 dientes | 359 · 57 | 373 · 57 |
| Porta | 267 | 360 | 374 |
| Satélites | 268–270 · 25 cada uno | 361–366 · 15 cada uno | 375–380 · 15 cada uno |
| Solar | 271 · 24 | 367 · 27 | 381 · 27 |

**Medido en el modelo.** Los números son los del inventario de 410 piezas. El [extractor](../od/extraer.mjs) usa los triángulos del [constructor del visor](../src/modelo3d.js). El [analizador](../od/flancos.cpp) cuenta las puntas en la cara extrema. Los mapas de [OD](../od/mapa.json), [avance](../trenes/f.json) y [baja](../trenes/b.json) conservan la huella de cada grupo. La [inspección](../trenes/inspeccion.json) conserva además su posición axial y el signo de las hélices.

**De manual.** El visor asocia los conjuntos al [despiece ATSG, p. 11](https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=11) y la sobremarcha al [conjunto ATSG, p. 78](https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=78). Véanse la [verificación previa de la tabla de aplicación](fase-1.md) y el [análisis del porta 267](od.md). La identificación de componentes no aporta tolerancias de fabricación ni demuestra las interfaces de arrastre de la réplica.

**Estimado a partir del catálogo.** Las [referencias fotográficas](../README.md#referencias-de-montaje-y-aspecto) de Maktrans para avance, solar común y baja/reversa muestran seis satélites, satélites de 15 dientes, dos solares de 27 y corona trasera de 57. El constructor usa 24,40 mm como diámetro de referencia del satélite y deduce el módulo. La corona de avance conserva el dentado de la revisión anterior. Ninguna dimensión de este informe se midió en una caja física.

**Estimado.** En avance y baja/reversa el [constructor](../src/datos.js) define módulo transversal 24,40/17 = 1,435294 mm, paso circular 4,509109 mm y radio orbital 30,141176 mm. La [evolvente aproximada](../src/perfil.js) tiene ángulo de presión de 20°, corrección de perfil nula, raíz simplificada y holgura visual. La pendiente helicoidal del satélite es +0,22 en avance y −0,22 en baja. La corona tiene la misma mano y el solar la opuesta. Las comprobaciones nominales dan 57 = 27 + 2 × 15 y (57 + 27)/6 = 14. La compatibilidad de fase permite repartir seis satélites a 60°. La aproximación de la raíz impide certificar el socavado o la resistencia de fabricación.

**Medido en el modelo.** Juego angular del satélite con el miembro central correspondiente inmóvil, considerando ambas fronteras de cada una de las 513 poses por pareja. Son extremos muestreados del flanco individual, independientes de la holgura simultánea frente al otro miembro.

| Tren | Frente al solar | Frente a la corona |
|---|---:|---:|
| Avance | 1,13795° a 1,17764° | 0,89404° a 0,93403° |
| Baja / reversa | 1,15368° a 1,18063° | 1,05672° a 1,06207° |

## Por qué no se puede aprobar el armado

En posición final, las 36 parejas de referencias de cada tren nuevo están libres de cruces transversales entre piezas distintas. El [análisis topológico](../od/armado.cpp) encuentra en cada porta un ciclo de material enlazado con un aro interior de cada uno de sus seis satélites. Los doce quedan cautivos si se trata el porta con pernos como un solo sólido. Separar las submallas del porta revela interferencias internas que aquella comparación entre referencias omite.

**Medido en el modelo.** En las 232 comprobaciones locales de [montaje](trenes-montaje.csv) hay 132 recorridos libres y 100 cruces. La tabla agrega los dos trenes. Las filas son comparaciones por pareja, no pasos de una secuencia aprobada.

| Operación o posición | Libres | Cruces |
|---|---:|---:|
| Satélite radial frente a jaula sin pernos y otros cinco satélites | 72 | 0 |
| Satélite radial frente al porta con pernos | 0 | 12 |
| Par de arandelas en trayectoria radial frente a la jaula | 0 | 12 |
| Vástago en posición final frente a la jaula | 0 | 12 |
| Vástago axial frente a su satélite con casquillo | 12 | 0 |
| Solar y corona, entrada recta desde ambos lados frente a seis satélites y porta | 0 | 56 |
| Solar y corona, entrada helicoidal frente a los satélites | 48 | 0 |
| Misma hélice frente al porta | 0 | 8 |

J360 y J374 agrupan las jaulas con las mejillas, puentes y detalles fijos. P y A identifican el vástago y las dos arandelas por número de satélite. Sus posiciones proceden del porta original. La maniobra de vástago en asiento es una prueba estática. La interferencia ya existe en el destino. Un ejemplo del cruce P361–J360 está en (82,781 · 28,441 · −3,530) mm en el marco del visor.

**Método.** El [inspector](../trenes/inspector.cpp) busca un testigo en la trayectoria y solo declara libre un recorrido después de acotar todo el intervalo mediante [ejes separadores y subdivisión](../od/intervalos.hpp). Para una entrada helicoidal, el giro relativo equivale al desplazamiento axial restante por la pendiente angular extraída del constructor. El CSV conserva desplazamiento de origen respecto del asiento, fracción y coordenadas del testigo. El cruce señalado puede encontrarse después del primer contacto. La prueba admite apoyo coplanario. No descarta otras rutas o despieces de fábrica. Falta documentar la separación real de las mejillas, la retención de los pernos y la secuencia de fabricación de 360 y 374.

## Qué une a los tres trenes

**Medido en el modelo.** Se inspeccionaron nueve interfaces candidatas del inventario. El análisis [descarta por envolventes](../trenes/medicion.mjs) los pares sin solape posible y busca bloqueo en ambos sentidos con barrido de 0,5° y bisección de los flancos. Los ángulos son topes relativos desde el reposo. La distancia es el mínimo entre superficies en la posición inicial.

| Interfaz | Distancia en mm | Restricción observada |
|---|---:|---|
| 266–274 · corona OD y flecha central | 0,17091 | Separación sin arrastre |
| 357–359 · cubo y corona de avance | 0,20299 | ±0,25000° |
| 360–228 · porta de avance y salida | 0,05846 | ±0,94909° |
| 228–386 · salida y cubo trasero | 0,12077 | ±0,77143° |
| 386–373 · cubo y corona trasera | 0,35622 | Separación sin arrastre |
| 374–382 · porta y tambor trasero | 0,20730 | ±1,35000° |
| 367–371 · solar de avance y unión común | 0 | Apoyo de cara sin bloqueo angular demostrado |
| 381–371 · solar trasero y unión común | 0 | Apoyo de cara sin bloqueo angular demostrado |
| 368–371 · camisa y unión común | 0,14398 | Separación sin arrastre |

**Estimado.** En el ensayo conectado, cada uno de los cinco enlaces sin arrastre puede sustituirse por una unión rígida independiente. Se suman sus inercias y se resuelve una incógnita común. La unión del solar común permite ensayar el comportamiento de una pieza solidaria. No demuestra cómo se fabrica o retiene. Los cuatro enlaces con flancos conservan siempre su juego. Un apoyo de banco puede sujetar un miembro a tierra o acoplar dos elementos en reposo. **Solo medidas** suprime todos los puentes entre los trenes y mantiene las fijaciones externas seleccionadas.

## Cálculo del giro

El [integrador](../trenes/mecanica.js) recibe par y carga, la lista de satélites presentes y el montaje del banco. Cada paso de 50 µs parte de las posiciones y momentos angulares previos. Para cada satélite hay dos parejas de dientes. En el marco del porta se calcula el ángulo del central u y el del satélite v. El espacio libre medido es inferior(u) ≤ v ≤ superior(u). Al aproximarse a una frontera, la [búsqueda de triángulos](../od/superficies.js) comprueba la intersección en el diente físico de la vuelta actual. La pendiente local procede de las fronteras medidas. La posición de una cara capaz de aplicar impulso se vuelve a medir por bisección hasta agotar la precisión de coma flotante.

El [algoritmo de contacto](../trenes/proyeccion.js) proyecta el momento libre sobre las restricciones unilaterales en coordenadas ponderadas por inercia. Solo admite impulsos compresivos. El impulso sobre el satélite, el miembro central y el porta suma cero. Repite la resolución con la posición implícita hasta que el cambio angular de la cara activa sea como máximo 10⁻¹² rad. Si falla, detiene el ensayo. La primera ejecución con las 28 bisecciones del banco OD osciló en el paso 1990. Se aumentó la precisión de localización sin relajar ese criterio. El banco OD conserva su procedimiento anterior.

**Estimado.** Los [momentos de inercia](../od/inercia.mjs) se integran sobre las mallas, con densidad de acero 7.850 kg/m³ y latón 8.500 kg/m³. Las submallas de un mismo cuerpo pueden solaparse. La órbita de cada satélite añade masa por radio al cuadrado al porta. Se suponen pivotes ideales, ejes paralelos, apoyos axiales rígidos, impactos sin restitución y ausencia de pérdidas en los dientes. La carga de salida es viscosa y se opone al giro. Los apoyos no reproducen todavía fuerzas laterales, precarga, pérdidas, deformación, topes axiales internos ni la capacidad de par de bandas y embragues.

## Resultados desde reposo

**Medido en el modelo.** Par de ensayo estimado de +1 N·m y coeficiente de carga de 0,02 N·m·s/rad. La relación es el desplazamiento angular de entrada dividido por el de salida entre 50 y 100 ms. Un signo negativo indica giro opuesto. Las referencias de fábrica facilitadas para la prueba aparecen únicamente en el [comparador externo](../trenes/validacion.mjs). Los seis ensayos del conjunto con salida móvil usan los cinco puentes. Los resultados completos incluyen energía y residuo de momento en el [CSV](trenes-ensayos.csv).

| Montaje | Medida | Referencia | Diferencia relativa |
|---|---:|---:|---:|
| Avance aislado · 359 → 360, solar fijo | 1,47373 | — | — |
| Baja/reversa aislado · 381 → 373, porta fijo | −2,11110 | — | — |
| Retención OD, avance y freno trasero | 2,44621 | 2,47 | −0,96 % |
| Freno OD, avance y freno trasero | 1,75820 | 1,87 | −5,98 % |
| Retención OD, avance y solar común frenado | 1,47379 | 1,47 | +0,26 % |
| Retención OD y ambos acoples | 1,00000 | 1,00 | 0,00 % |
| Freno OD y ambos acoples | 0,74990 | 0,75 | −0,01 % |
| Retención OD, directa y freno trasero | −2,82918 | −2,10 | +34,72 % en magnitud |
| Freno OD, avance y freno trasero sin puentes | Salida quieta | — | — |

Para separar la toma de holgura del giro posterior se amplió a 200 ms el registro de los tres montajes con freno trasero. Cada enlace conduce solo después de llegar a un flanco. Se conserva la ventana inicial. Los datos posteriores a 100 ms son trazas del integrador.

| Registro | Primer impulso 374–382 | 0–50 ms | 50–100 ms | 100–150 ms | 150–200 ms |
|---|---:|---:|---:|---:|---:|
| [Retención y avance](trenes-retencion.csv) | 50,85 ms | 2,22231 | 2,44621 | 2,47387 | 2,47347 |
| [Freno OD y avance](trenes-transitorio.csv) | 53,95 ms | 1,75345 | 1,75820 | 1,85538 | 1,86084 |
| [Retención y directa](trenes-reversa.csv) | 60,75 ms | Sin salida | −2,82918 | −2,11053 | −2,11100 |

El registro de reversa muestra primero una salida quieta y después el cierre de los juegos. Quedan diferencias incluso en las últimas ventanas. No se han usado estas relaciones para retocar el modelo.

**Inspección independiente hasta 100 ms.** Se volvió a colocar cada triángulo mediante rotación propia y traslación orbital, sin reutilizar la lista de caras candidatas del integrador. En 43 poses del conjunto de 31 piezas y 40 poses de los dos ensayos aislados hubo 21.435 comparaciones de parejas, cero cruces transversales detectados y 782 comprobaciones de contacto cargado, de las que 691 fueron entre dientes y 91 entre estrías. La mayor distancia numérica en las caras activas fue 8,09 × 10⁻¹² mm o menos. El máximo residuo de balance angular fue inferior a 8,34 × 10⁻¹³ N·m. Las cifras describen coherencia numérica del cálculo. El [CSV](trenes-giro.csv) deja en blanco la distancia cuando no hubo impulso. La tolerancia de cruce heredada es 0,0001 mm. Esta inspección muestreada no cubre los instantes intermedios, las submallas de un mismo sólido ni la contención completa de un cuerpo dentro de otro.

## Reproducir y auditar

```sh
npm ci
npm run build:trenes
npm run test:trenes
npm run inspeccion:trenes
npm run medir:trenes
```

La compilación normal comprueba las huellas y empaqueta el HTML con Three.js. Las pruebas requieren Chromium. La inspección usa g++ con C++17 para repetir los barridos y contrastar las poses. La medición completa vuelve a construir los mapas de avance y baja, ejecuta la inspección y regenera los CSV. El OD conserva su propio [procedimiento de medición](od.md). Para las regresiones del visor y del OD se usan `npm test` y `npm run test:od`.

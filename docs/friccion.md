# 5R55E · Embragues, bandas y ruedas libres

[Probar el banco sin conexión](../trenes.html) · [Revisar los 22 recorridos](../trenes.html#revision) · [Fotos y manuales](armado-pistas.html) · [Tablas de Ford y ATSG](fase-1.md) · [Planetarios y portas](trenes.md)

**Alcance del banco.** Se ensayan 31 referencias centrales y 134 de los mandos y apoyos. De la carcasa 402 se incluye el muñón trasero, la brida y el collar. Pasan los tres paquetes en la secuencia local estudiada. Los ensayos de giro parten de la posición final. No se ha validado la secuencia de armado físico de la caja completa ni la estanqueidad de los sellos.

## Cómo repetir un ensayo

1. En *Marchas*, elige **Tres trenes conectados**. El par actúa en el porta 267. La carga viscosa se aplica en la flecha 228. Los tres ensayos arrancan con presión estabilizada y los ejes en reposo. **Ranger · al soltar el freno** toma el juego antes de iniciar. **Ranger · sin precarga** arranca con los juegos centrados. **Banco · sin vehículo** conserva el ensayo inicial.
2. Selecciona palanca D, activa SSA y SSC, deja SSB y SSD apagados y EPC en 0,32. Pulsa **Iniciar** o **+ 50 ms**. Elige una fila de la tabla para ver sus piezas. Al ocultar tambor y cubo se ven el paquete, el pistón y los resortes.
3. Con el banco en movimiento cambia las señales. Se conservan las posiciones, velocidades y el calor. El relevo de las cámaras usa la transición estimada del modelo de actuadores. La tabla muestra la presión neta de pilotaje, la holgura, los dos límites de par, el mayor deslizamiento entre caras y la energía disipada. El par es el que recibe el lado de acero, el tambor o la pista interior.
4. Para observar patinamiento, prueba 40 N·m y μ de 0,01. Para desmontar una pieza abre **Fallas mecánicas**. Compara los resultados con la pasta 331 retirada, sin el resorte 336 o con una rueda libre invertida. Al cambiar componentes o cargas se inicia un ensayo desde reposo.
5. En **22 recorridos** la reproducción de los seis casos bloqueados se detiene en la intersección calculada. Pulsa **Ver entrada libre** para comparar. Un recorrido bloqueado en una dirección puede estar libre por el extremo contrario. La secuencia de 73 pasos pertenece al subconjunto de planetarios.
6. Los botones D1 a D5, R, M1, M2, N y P establecen únicamente las órdenes del circuito. **Animar régimen** muestra una copia a 1/20 de la velocidad calculada. **Volver al arranque** recupera el estado de la integración paso a paso.

## Evidencia y procedencia

**Medido** significa calculado sobre las mallas del repositorio con su escala. No hay mediciones físicas de la unidad del usuario. Los datos de ensayo numérico son resultados de esa geometría con las hipótesis indicadas.

**De manual** son las funciones y los circuitos. El [cuadro de aplicación](fase-1.md#elementos) conserva las fuentes y las diferencias entre versiones. Las láminas y los detalles de Ford que se usaron son los siguientes.

| Elemento | Evidencia de la aplicación hidráulica |
|---|---|
| Retención CCL | [Detalle 13](https://charm.li/images/DM05Q313/ford20/541337808/) |
| Directo DIR | [p. 125](https://charm.li/images/DM05Q313/ford20/548761409/) y [detalle 11](https://charm.li/images/DM05Q313/ford20/540909481/) |
| Avance FWD | [Detalle 08](https://charm.li/images/DM05Q313/ford20/540323658/) |
| Servo OD | [p. 109](https://charm.li/images/DM05Q313/ford20/545261798/) y [p. 113](https://charm.li/images/DM05Q313/ford20/545960108/) |
| Servo intermedio | [p. 119](https://charm.li/images/DM05Q313/ford20/547356872/) y [p. 125](https://charm.li/images/DM05Q313/ford20/548761409/) |
| Servo trasero | [Detalle 07](https://charm.li/images/DM05Q313/ford20/540012725/) |
| Ruedas libres | [Tabla de aplicación y notas de retención](fase-1.md#elementos). La lectura de H/OR depende del sentido del par. |

**Estimado** abarca dimensiones de reconstrucción, masa y densidad, precarga, rigidez, áreas hidráulicas efectivas, sentido de autoenergización de bandas, capacidad de levas, fricción y tiempos. Los enlaces a láminas no respaldan esos parámetros. Los perfiles de dientes de los tres planetarios siguen comparándose con las [21 huellas de referencia](trenes-perfiles.csv).

## Qué se pudo armar

El [inspector](../trenes/inspeccion-friccion.mjs) compara triángulos en coordenadas globales. En reposo no detectó cruces en 13 095 pares. Cada barrido parte al menos 1 mm fuera de la envolvente axial de los obstáculos. Las piezas de cada grupo se trasladan juntas.

| Barrido axial | Libres | Cruces | Indeterminados |
|---|---:|---:|---:|
| Retención | 335 | 0 | 0 |
| Directa | 548 | 0 | 0 |
| Avance | 558 | 0 | 0 |
| Parejas externas en ambos sentidos | 14 | 6 | 0 |
| Dos ruedas montadas con sus soportes | 4 | 0 | 0 |
| **Total** | **1459** | **6** | **0** |

De los [22 recorridos originales](../trenes/recorridos-base.csv), [13 cruces desaparecen, 3 apoyos quedan determinados y 6 entradas chocan](friccion-revision.csv). En esas seis parejas el lado opuesto permite el paso. Los [1465 barridos](friccion-montaje.csv) conservan la dirección y el punto de cada choque.

- **Tambores.** La boca de 317 conserva los doce apoyos de la camisa 368 sin invadir el paso de los aceros, el plato y el seguro. En 263, 317 y 354 se desplazan el labio exterior, el sello y su asiento según el resalto entre cresta y fondo de la estría existente. Esta hipótesis modifica el área resultante del pistón. Falta verificar la compresión y el sellado reales.
- **Caras de apoyo.** Los pares 237–260, 291–314 y 334–351 comparten un plano de diseño por pareja. Sólo se recupera si ambas conversiones a Float32 reproducen exactamente el vértice guardado. La [comparación del plano original con el exportado](friccion-planos.csv) registra una diferencia máxima inferior a 0,000000561 mm. No se aplica una tolerancia común a otras piezas.
- **Pistas.** [Referencias fotográficas y contraste con Ford y ATSG](armado-pistas.html). Se ensayó la inserción solidaria 273 + 274 contra 267 y 385 + 382 contra 402. La herramienta virtual del alojamiento trasero conserva el apoyo unido a la brida.

### Acoples medidos y perfiles propuestos

| Par | Separación mínima original | Reconstrucción estimada | Resultado angular |
|---|---:|---|---|
| 263–271 | 0,003877 mm | 24 posiciones del solar. Profundidad copiada de la estría de 274. Cuello retallado y remallado. | ±0,015708 rad |
| 354–274 | 0,082173 mm | 22 sectores complementarios de la flecha 274 en la zona de solapamiento | ±0,014280 rad |

Los dos pares originales giran una vuelta completa en ambos sentidos sin encontrar flanco. Se pueden probar con **Acoples → Originales**. La versión estimada emplea la fracción de paso de 0,44 de la familia de estrías del modelo. No se conocen los perfiles reales de fábrica. El número de posiciones de 263–271 es una hipótesis. El [barrido de flancos](friccion-enlaces.csv) incluye los originales, las dos propuestas, 264–267, 317–368, los 26 discos y los tres platos. El integrador sólo activa una estría cuando se agota su juego angular.

## Cierre y capacidad

| Paquete | Pistón | Tambor / cubo | Caras | Resortes | Juego hasta el seguro | Área efectiva estimada |
|---|---:|---|---:|---:|---:|---:|
| Retención | 260 | 263 / 264 | 4 | 20 | 1,6030 mm | 15 908 mm² |
| Directo | 314 | 317 / 354 | 10 | 20 | 1,6030 mm | 15 908 mm² |
| Avance | 351 | 354 / 357 | 12 | 15 | 1,6742 mm | 12 880 mm² |

**Medido.** El juego es la distancia hasta el plato más su juego al seguro medido desde las pestañas (0,2850 mm), menos los espesores presentes y el ondulado de avance. El bisel del plato deja un hueco radial ante el seguro. Restar sólo los extremos axiales subestimaba el juego en 0,1425 mm. El recorrido anterior de 1,2824 mm era insuficiente en los tres paquetes. El tope previsto por el retenedor está a 3,8828 mm. El cálculo conserva la carrera previa como referencia de rigidez. El pistón empuja cada disco cuando alcanza su cara. Tras retirar una pasta aumenta la holgura y desaparecen sus dos superficies de fricción. Con la 331 fuera se alcanza el tope antes de cerrar.

[Control de cierre por pares](friccion-cierre.csv). El inspector compara las mallas al final de la carrera relativa y barre los pares rígidos sin contacto axial previsto. La columna de cruce conserva incluso las diferencias en caras coincidentes. Se excluyen los resortes deformables y el barrido angular simultáneo.

**Resultado medido.** En los 439 pares de control del cierre no hubo penetraciones al final. Los 406 barridos entre piezas que debían permanecer separadas fueron libres. En los 33 contactos axiales previstos la mayor separación residual fue 3,83 × 10⁻⁸ mm. La precisión numérica de la malla no representa la tolerancia de fabricación.

**Estimado.** El [circuito](../src/circuito.js) recibe las señales y la palanca. El banco conserva la fuente de ensayo de 350 psi y 90 °C, con TCC desconectado. A la presión piloto neta se restan la precarga de 6 psi y el retorno de 22 psi por carrera de referencia, ponderados por la proporción de resortes presentes. Sólo el excedente al cerrar produce apriete, con 1 psi = 0,006894757 N/mm². El área se estima entre los radios medios de los sellos o por la proyección del pistón del servo. Se usa el [perfil de transición](../src/actuadores.js) con 100 ms de duración estimada. Sigue pendiente el cálculo transitorio de los caudales, la bomba impulsada por motor y la conexión al convertidor.

- **Embragues.** Cada disco y plato tiene su propia inercia y ángulo. Para dos caras vecinas de distinto material se toma la intersección de sus coronas. Con presión uniforme, el radio medio es ⅔ (R³ − r³)/(R² − r²). El par de cada cara está entre −μ F Rmedio y +μ F Rmedio, con radios en metros. Se suman los pares de las caras, sin multiplicar de nuevo por su número.
- **Bandas.** Los radios de los tambores 263, 317 y 382 son 82,999, 82,999 y 83,783 mm. El interior se mide sobre las aristas de la cinta. Los arcos son 5,973, 5,973 y 5,877 rad. Se proyecta el cierre sobre una envolvente circular. Con la carrera anterior quedaban unos 0,022 mm. La tracción T usa la ventaja estimada 117/58 de las palancas laterales y 1 en la varilla trasera. La ecuación de freno de banda da límites −R T (exp(μθ) − 1) y +R T (1 − exp(−μθ)). Las palancas y puntales del visor acompañan el servo mediante sus carreras gráficas previas. Falta validar los contactos de esos apoyos y la flexión de la cinta.
- **Ruedas libres.** La jaula de sobremarcha [B56650H](https://at-cvt.com/product/B56650H/) tiene 24 levas y mide 71 × 55 × 16,6 mm. La trasera [A56654HA](https://at-cvt.com/product/A56654HA/) tiene 26 levas y mide 84 × 69 × 23 mm. Para la pista trasera, [Sonnax 56600B, p. 1](https://d2q1ebiag300ih.cloudfront.net/uploads/instruction/file/1796/56600B-IN.pdf) especifica 2,70 pulgadas en el 4.0 L, equivalentes a 68,58 mm nominales. Se representa como un inserto fijo unido a 402. El asiento del porta 267 se aproxima mediante el polígono inscrito en los 55 mm de abertura de la jaula OD. El contorno de trabajo de cada leva alcanza el radio de su pista. El ancho de cada leva se estimó con la proporción previa entre rodillo y jaula. Se comprobaron 15,079 y 20,893 mm de apoyo axial en el modelo. Los alojamientos de los empujes 272 y 387–389 se estimaron en el espacio anular disponible.
- **Contacto.** Antes se sumaban dos distancias mínimas de montaje y se convertían en juego angular con la pendiente de un perfil ilustrativo. El muñón OD apenas solapaba la jaula. Ahora se adopta el límite de levas mantenidas en contacto por resorte, siguiendo el [principio de funcionamiento de una rueda de levas](https://www.gmnbt.com/products/clutches/sprag-clutch-elements-400-series/). Se desconoce la curva elástica real. Se permite giro libre en un sentido y reacción limitada en el otro. Se mantiene el límite estimado μ × 50 N/mm × número de levas × apoyo axial × radio de pista en metros. La fuerza unitaria y μ son supuestos del modelo. La inversión cambia el sentido de reacción. La extracción elimina la capacidad.

## Integración y pruebas

El [integrador](../trenes/mecanica.js) usa 64 coordenadas de rotor antes de agrupar las tres secciones continuas del mismo solar. Las inercias proceden de las mallas, con aproximación por material y posible doble conteo de submallas. Los sellos, retenedores y resortes acompañan a su cuerpo. Un mismo [solucionador de impulsos](../trenes/proyeccion.js) resuelve dientes, estrías y límites de Coulomb cada 0,05 ms. Dentro del intervalo hay adherencia. Al saturar, el par se opone al deslizamiento. El calor se integra por cara con −τ Δω Δt. La disipación numérica y la de los choques inelásticos no se cuentan como calor de fricción. Los ensayos aislados llevan un freno auxiliar de capacidad finita de 1 N·m.

Los nombres de marcha identifican [vectores de prueba](../src/ordenes.js). Se aplican 1 N·m al porta 267 y una carga viscosa de 0,02 N·m·s/rad al eje 228. La [tabla de Ford](https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Geartrain/) se usa en la [comparación](../trenes/referencia.js), después del cálculo. El [cuadro de aplicación](https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Specifications/Mechanical%20Specifications/Automatic%20Transaxle%2FTransmission/Band%2FClutch%20Application%20Chart/) permite comprobar los elementos activos.

## Cómo cambia el arranque

En el [informe interactivo](armado-pistas.html#relaciones), cada cociente proviene de los incrementos angulares de 267 y 228 durante 1 000 pasos contiguos. Una raya corresponde a salida inmóvil. Se incluyen los intervalos anteriores al cierre de las estrías sin recorte de cocientes grandes ni correcciones de velocidad.

**De 0 a 50 ms desde reposo**

| Ensayo | Banco | Ranger sin precarga | Al soltar el freno |
|---|---:|---:|---:|
| D1 | — | — | 2,4744 |
| D2 | — | — | 1,8546 |
| D3 | — | — | 1,4802 |
| D4 | — | — | 1,0000 |
| D5 | — | — | 0,7495 |
| R | — | — | −2,0830 |

**De 650 a 700 ms desde reposo**

| Ensayo | Banco | Ranger sin precarga | Al soltar el freno |
|---|---:|---:|---:|
| D1 | 1,4754 | 2,4675 | 2,4709 |
| D2 | 1,1972 | 1,8486 | 1,8475 |
| D3 | 1,3678 | 1,4784 | 1,4789 |
| D4 | 1,0000 | 1,0000 | 1,0000 |
| D5 | 0,7500 | 0,7506 | 0,7504 |
| R | −2,1107 | −2,0941 | −2,0874 |

[84 lecturas del banco](trenes-arranque.csv) · [84 con masa y sin precarga](trenes-arranque-ranger.csv) · [84 al soltar el freno](trenes-arranque-freno.csv)

### Carga y toma del juego

**Inercia externa.** La EPA identifica la Ranger Pickup 2WD 4.0 automática L5 en los registros 1031372 y 1031373 del [archivo 01tstcar.csv](https://www.epa.gov/sites/default/files/2016-07/01tstcar.csv). Las columnas VC_DSN_ETW_MSR y VC_AXLE_RAT_MSR indican peso equivalente de ensayo de 3 750 lb y diferencial 3,55. Se pueden revisar las [definiciones oficiales](https://www.epa.gov/compliance-and-fuel-economy-data/data-cars-used-testing-fuel-economy). El [folleto de Ford, p. 6](https://www.therangerstation.com/resources/pdf_documents/2001_ford_ranger_brochure.pdf#page=6) muestra llanta P225/70R15 para la XLT 4×2. Se toma el radio geométrico de 0,348 m como aproximación al de rodadura. Son parámetros de referencia, pendientes de confirmar en esta camioneta.

El [cálculo de la inercia](../trenes/vehiculo.js) parte de v = ω₂₂₈ × r / i. Al igualar las energías de traslación y rotación resulta J = m × (r / i)² = 16,345521834 kg·m² para la masa equivalente de 1 700,9713875 kg. Se añade sólo en 228 antes de construir la matriz de masas. El par viscoso previo depende de la velocidad, por lo que es cero al comienzo. La inercia se opone a la aceleración desde el primer impulso. El par en el porta sigue en 1 N·m y el coeficiente viscoso en 0,02 N·m·s/rad. Este ensayo reducido omite convertidor, motor, pendiente, deformación y resistencia al avance.

**Qué fallaba en la comparación.** En D1 y D2 el banco liviano permite acelerar la salida y el porta trasero en el sentido de giro libre. La 385 no registra par en la última ventana. Al añadir la masa, la 385 toma reacción a los 149,05 y 150,65 ms respectivamente. En la última ventana soporta en promedio 1,448 y 1,084 N·m. En D3 la banda intermedia reacciona a los 143,05 ms en banco y a los 86 ms con masa. La reacción media en esa banda pasa de 0,117 a 0,472 N·m en los 50 ms finales. Los cambios de reacción se miden en el integrador. La [rueda libre](https://www.mathworks.com/help/sdl/ref/unidirectionalclutch.html) y el [juego entre engranes](https://www.mathworks.com/help/sdl/ug/gear-with-backlash.html) explican por qué el movimiento relativo y la posición inicial importan.

**Soltar el freno.** El [cálculo de posiciones](../trenes/mecanica.js) equilibra el par con el eje de salida apoyado sólo durante la preparación. Resuelve desplazamientos mediante las mismas caras de diente, los mismos topes de estría y las mismas cotas de fricción que el cálculo dinámico. Cada incremento se proyecta en la métrica de las inercias. Si la búsqueda cruza varias facetas y no converge, se subdivide el paso de búsqueda estática y se conserva la proporción entre fuerzas. Para aceptar las posiciones se comprueban el desplazamiento residual, la reacción de apoyo y el balance de par en cada cuerpo con tolerancia relativa de 10⁻⁸. Si falta equilibrio se conserva el origen y el visor lo indica. La preparación no simula el tiempo de pisar el freno ni la fuerza hidráulica del sistema de frenos.

Al iniciar, la restricción previa desaparece. Los giros, el trabajo y el calor empiezan en cero. La diferencia de ángulos se mide a partir de la posición ya asentada. Ninguna velocidad de régimen alimenta esta integración. Los resultados pueden variar por el ángulo de las facetas, la toma de otros juegos y las reacciones transitorias. Los valores de la tabla de Ford se consultan por separado.

**Verificaciones.** Las [pruebas de dinámica](../tests/dinamica.test.js) contrastan la potencia integrada, la energía de la carga, el impulso en la flecha y la sensibilidad al par, a la masa y al desmontaje de la rueda libre. El [inspector de geometría](../tests/arranque-3d.mjs) verificó 8 370 pares centrales en seis marchas en el instante inicial, el primer paso y a los 50 ms. No detectó cruces en esas poses. Se conservan por separado las pruebas del banco sin vehículo.

## Régimen y pruebas del banco sin vehículo

**Equilibrio por separado.** El [cálculo estacionario](../trenes/equilibrio.js) empieza sin giro. Parte de los cuerpos presentes en el banco, las estrías con topes en ambos sentidos y los contactos posibles de cada engrane. Usa el paso medio de cada pareja y el signo obtenido del mapa de contacto. Proyecta los movimientos sobre las restricciones geométricas y resuelve las reacciones de embragues, bandas y ruedas libres dentro de sus límites de fricción. El tiempo de relajación de la iteración se obtiene de la inercia total dividida por la carga y no representa el tiempo de cambio. Se exige un residuo de par relativo de 10⁻¹⁰ y un error relativo de potencia de 10⁻⁸ como máximo. Si falta camino de par, carga, movimiento de salida o convergencia, no se presenta una relación. La animación media no corrige el integrador transitorio ni garantiza que éste alcance el equilibrio en un plazo determinado.

**Verificación por dentado.** Para las dos coronas iguales, la ecuación de Willis da k = 27/57 y el factor de sobremarcha es u = 72/(72 + 24). Las razones ideales son 2 + k, (2 + k)u, 1 + k, 1, u y −1/k. Estas fórmulas sólo se emplean en las pruebas. En segunda, 1,855263 redondea a 1,86, como explica [ATRA](https://atracom.blob.core.windows.net/manuals/individual/2000/2000_web_ford.pdf#page=6), frente al 1,87 que aparece en la [tabla de Ford para 1ª y 2ª](https://charm.li/images/DM05Q313/ford20/458602509/). En reversa, −57/27 da −2,111111 frente a 2,10 en magnitud en la [segunda lámina de Ford](https://charm.li/images/DM05Q313/ford20/458603381/). Falta confirmar el dentado de la unidad. Se conservaron los perfiles, las presiones y las inercias derivadas de la geometría.

**Controles.** Con 10 N·m y 0,05 N·m·s/rad varían los giros y se conservan las seis razones. Al retirar 385 pierden el equilibrio de tracción D1 y D2. Sin 273 lo pierden D1, D3, D4 y R. Sin par, sin fricción o en N/P el banco no devuelve una relación de tracción. La comprobación geométrica de 23 703 pares hasta 100 ms no detectó cruces. Se registraron 568 contactos directos con carga y 22 indirectos. Las pruebas de geometría no cubren todo el giro continuo de la animación.

[Equilibrio y residuos](trenes-equilibrio.csv) · [Medidas y catálogos](armado-pistas.html#relaciones)

**Prueba de deslizamiento.** A 40 N·m y μ de 0,01 se detectó disipación en avance y en la banda OD antes de los 20 ms. La prueba comprueba en cada paso los límites en ambos sentidos, el signo de la potencia disipada y el balance de energía. Al retirar el resorte 336 aumenta la fuerza de apriete del paquete de avance a igual presión. Al anular la presión de bomba se descargan los seis elementos hidráulicos. Las ruedas libres conservan su acción mecánica. Los [ensayos de componentes](../tests/trenes.test.js) comprueban los dos sentidos de ambas ruedas, incluida su inversión.

**Banco sin vehículo.** En D3, a los 100 ms, el servo intermedio tiene 127,83 psi netos y la banda cerrada, pero el par de la banda es cero. La relación medida coincide con D1 en esa ventana. La presión en una cámara no basta para afirmar que la transmisión esté entregando la relación esperada.

[Elementos y calor](friccion-ensayos.csv) · [Relaciones y balance de par](trenes-ensayos.csv) · [Giro de los 31 elementos centrales](trenes-giro.csv) · [D2](trenes-transitorio.csv) · [Reversa](trenes-reversa.csv) · [Manual 1](trenes-retencion.csv)

El inspector de giro comprueba poses discretas de los elementos centrales. Los nuevos discos usan el contacto axial de las coronas de fricción y los límites angulares de las estrías medidos en reposo. Las verificaciones locales no cubren toda combinación de desplazamiento axial y giro, la carcasa o las 410 referencias. El [visor general](../index.html) conserva la simulación anterior. El modelo de par de esta entrega se ejecuta en el banco de tres trenes.

### Reproducción

Con Node, las dependencias del proyecto, Chromium y g++ disponibles, ejecutar desde la raíz.

```sh
npm run inspeccion:friccion
npm run inspeccion:cierre
node trenes/medir-equilibrio.mjs
npm run medir:arranque
npm run inspeccion:arranque
node tests/pistas.mjs
npm run test:trenes
npm run test:portas
npm test
```

La primera orden repite la extracción, el barrido de los mandos y las pruebas de giro. Para recompilar sin repetir la inspección se usa `npm run build:trenes`. Una huella enlaza el informe con las mallas inspeccionadas.

Con NumPy y manifold3d se puede ejecutar `python3 tests/apoyo.py` para comprobar que la unión geométrica del muñón y la brida tiene un único componente de volumen positivo. El HTML autónomo incorpora las mallas comprimidas sin pérdida y el lector de fflate incluido con Three.js.

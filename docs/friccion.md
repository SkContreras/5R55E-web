# 5R55E · Embragues, bandas y ruedas libres

[Probar el banco sin conexión](../trenes.html) · [Ver las interferencias](../trenes.html#armado) · [Tablas de Ford y ATSG](fase-1.md) · [Planetarios y portas](trenes.md)

**El armado completo queda pendiente.** En el banco hay 31 referencias de los trenes y sus ejes y otras 133 de los mandos. Los tres paquetes tienen obstáculos en la inserción axial. Los ensayos de giro suponen que las piezas se pudieron colocar en su posición final. No autorizan fabricar, imprimir ni instalar estas geometrías.

## Cómo repetir un ensayo

1. En *Giro por contacto*, elige **Tres trenes conectados**. El par actúa en el porta 267. La carga viscosa se aplica en la flecha 228. El ensayo arranca con el circuito estabilizado y los ejes en reposo.
2. Selecciona palanca D, activa SSA y SSC, deja SSB y SSD apagados y EPC en 0,32. Pulsa **Iniciar**. Elige una fila de la tabla para ver sus piezas. Al ocultar tambor y cubo se ven el paquete, el pistón y los resortes.
3. Con el banco en movimiento cambia las señales. Se conservan las posiciones, velocidades y el calor. El relevo de las cámaras usa la transición estimada del modelo de actuadores. La tabla muestra la presión neta de pilotaje, la holgura, los dos límites de par, el mayor deslizamiento entre caras y la energía disipada. El par es el que recibe el lado de acero, el tambor o la pista interior.
4. Para observar patinamiento, prueba 40 N·m y μ de 0,01. Para desmontar una pieza abre **Fallas mecánicas**. Compara los resultados con la pasta 331 retirada, sin el resorte 336 o con una rueda libre invertida. Al cambiar componentes o cargas se inicia un ensayo desde reposo.
5. En **Armado → Cruces de los actuadores** se puede detener la inserción en la intersección calculada. Un recorrido bloqueado en una dirección puede estar libre por el extremo contrario. La secuencia de 73 pasos pertenece al subconjunto de planetarios.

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

El [inspector](../trenes/inspeccion-friccion.mjs) compara triángulos con coordenadas globales en mm. En reposo no detectó intersecciones en 12.931 pares adicionales. Después se desplazaron las piezas desde fuera del intervalo axial de las anteriores. La posición final libre de interferencia no demuestra que exista un camino de entrada.

| Barrido axial | Libres | Cruces | Indeterminados | Observaciones |
|---|---:|---:|---:|---|
| Retención | 332 | 2 | 1 | Pistón 260 y sello 262 contra 263 |
| Directo | 538 | 9 | 1 | Pistón, sello, aceros, plato y seguro contra 317 |
| Avance | 555 | 2 | 1 | Pistón 351 y sello 353 contra 354 |
| Parejas externas en ambos sentidos | 14 | 6 | 0 | Una ruta libre como mínimo por pareja |

Los [1.461 barridos](friccion-montaje.csv) incluyen 19 cruces y 3 sin certificar. Los pistones 260, 314 y 351 y sus sellos exteriores chocan al introducirse en los tambores. Las mallas rígidas no permiten concluir si los sellos pasarían comprimidos. También chocan los aceros 291, 289, 287, 285, 283, el plato 281 y el seguro 280 con el tambor 317. Los seis cruces externos corresponden a sentidos de entrada que tienen una alternativa libre. El armado global de los mandos, la expansión radial de seguros, las ranuras de reacción y la deformación de sellos quedan por comprobar.

### Acoples medidos y perfiles propuestos

| Par | Separación mínima original | Reconstrucción estimada | Resultado angular |
|---|---:|---|---|
| 263–271 | 0,003877 mm | 24 posiciones del solar. Profundidad copiada de la estría de 274. Cuello retallado y remallado. | ±0,015708 rad |
| 354–274 | 0,082173 mm | 22 sectores complementarios de la flecha 274 en la zona de solapamiento | ±0,014280 rad |

Los dos pares originales giran una vuelta completa en ambos sentidos sin encontrar flanco. Se pueden probar con **Acoples → Originales**. La versión estimada emplea la fracción de paso de 0,44 de la familia de estrías del modelo. No se conocen los perfiles reales de fábrica. El número de posiciones de 263–271 es una hipótesis. El [barrido de flancos](friccion-enlaces.csv) incluye los originales, las dos propuestas, 264–267, 317–368, los 26 discos y los tres platos. El integrador sólo activa una estría cuando se agota su juego angular.

## Cierre y capacidad

| Paquete | Pistón | Tambor / cubo | Caras | Resortes | Juego hasta el seguro | Área efectiva estimada |
|---|---:|---|---:|---:|---:|---:|
| Retención | 260 | 263 / 264 | 4 | 20 | 1,6030 mm | 17.512 mm² |
| Directo | 314 | 317 / 354 | 10 | 20 | 1,6030 mm | 17.512 mm² |
| Avance | 351 | 354 / 357 | 12 | 15 | 1,6742 mm | 14.342 mm² |

**Medido.** El juego es la distancia hasta el plato más su juego al seguro medido desde las pestañas (0,2850 mm), menos los espesores presentes y el ondulado de avance. El bisel del plato deja un hueco radial ante el seguro. Restar sólo los extremos axiales subestimaba el juego en 0,1425 mm. El recorrido anterior de 1,2824 mm era insuficiente en los tres paquetes. El tope previsto por el retenedor está a 3,8828 mm. El cálculo conserva la carrera previa como referencia de rigidez. El pistón empuja cada disco cuando alcanza su cara. Tras retirar una pasta aumenta la holgura y desaparecen sus dos superficies de fricción. Con la 331 fuera se alcanza el tope antes de cerrar.

[Control de cierre por pares](friccion-cierre.csv). El inspector compara las mallas al final de la carrera relativa y barre los pares rígidos sin contacto axial previsto. La columna de cruce conserva incluso las diferencias en caras coincidentes. Se excluyen los resortes deformables y el barrido angular simultáneo.

**Resultado medido.** En los 439 pares de control del cierre no hubo penetraciones al final. Los 406 barridos entre piezas que debían permanecer separadas fueron libres. En los 33 contactos axiales previstos la mayor separación residual fue 1,44 × 10⁻⁷ mm. La precisión numérica de la malla no representa la tolerancia de fabricación.

**Estimado.** El [circuito](../src/circuito.js) recibe las señales y la palanca. El banco conserva la fuente de ensayo de 350 psi y 90 °C, con TCC desconectado. A la presión piloto neta se restan la precarga de 6 psi y el retorno de 22 psi por carrera de referencia, ponderados por la proporción de resortes presentes. Sólo el excedente al cerrar produce apriete, con 1 psi = 0,006894757 N/mm². El área se estima entre los radios medios de los sellos o por la proyección del pistón del servo. Se usa el [perfil de transición](../src/actuadores.js) con 100 ms de duración estimada. Sigue pendiente el cálculo transitorio de los caudales, la bomba impulsada por motor y la conexión al convertidor.

- **Embragues.** Cada disco y plato tiene su propia inercia y ángulo. Para dos caras vecinas de distinto material se toma la intersección de sus coronas. Con presión uniforme, el radio medio es ⅔ (R³ − r³)/(R² − r²). El par de cada cara está entre −μ F Rmedio y +μ F Rmedio, con radios en metros. Se suman los pares de las caras, sin multiplicar de nuevo por su número.
- **Bandas.** Los radios de los tambores 263, 317 y 382 son 82,999, 82,999 y 83,783 mm. El interior se mide sobre las aristas de la cinta. Los arcos son 5,973, 5,973 y 5,877 rad. Se proyecta el cierre sobre una envolvente circular. Con la carrera anterior quedaban unos 0,022 mm. La tracción T usa la ventaja estimada 117/58 de las palancas laterales y 1 en la varilla trasera. La ecuación de freno de banda da límites −R T (exp(μθ) − 1) y +R T (1 − exp(−μθ)). Las palancas y puntales del visor acompañan el servo mediante sus carreras gráficas previas. Falta validar los contactos de esos apoyos y la flexión de la cinta.
- **Ruedas libres.** Las 20 levas de 273 y las 26 de 385 presentan una inclinación de unos 0,24 rad. Las separaciones medidas de 273 a 274 y 267 son 0,0712 y 0,4890 mm. La de 385 a 382 es 0,1381 mm. Se usa una cuña equivalente de pendiente radial R tan(|α|) con juego acotado. En montaje normal el impulso resiste el atraso de 274 frente a 267 y el de 382 frente a la carcasa. Invertir el elemento cambia el signo de la cuña. La reacción unilateral está limitada por μ × 50 N/mm × longitud × número de levas × radio. Los 50 N/mm son una hipótesis de carga lineal. La geometría real de las pistas, la pista fija de la carcasa y la presión de contacto de las levas no están verificadas.

## Integración y pruebas

El [integrador](../trenes/mecanica.js) usa 64 coordenadas de rotor antes de agrupar las tres secciones continuas del mismo solar. Las inercias proceden de las mallas, con aproximación por material y posible doble conteo de submallas. Los sellos, retenedores y resortes acompañan a su cuerpo. Un mismo [solucionador de impulsos](../trenes/proyeccion.js) resuelve dientes, estrías y límites de Coulomb cada 0,05 ms. Dentro del intervalo hay adherencia. Al saturar, el par se opone al deslizamiento. El calor se integra por cara con −τ Δω Δt. La disipación numérica y la de los choques inelásticos no se cuentan como calor de fricción. Los ensayos aislados llevan un freno auxiliar de capacidad finita de 1 N·m.

Los nombres de marcha identifican [vectores de prueba](../src/ordenes.js). Las relaciones nominales sólo aparecen al [comparar resultados](../trenes/validacion.mjs). La prueba aplica 1 N·m y una carga de 0,02 N·m·s/rad. La relación es Δθ de entrada dividida entre Δθ de salida en la ventana original de 50–100 ms. Una razón transitoria no es una certificación de régimen.

| Vector de ensayo | Medida de 50 a 100 ms | Referencia | Diferencia relativa |
|---|---:|---:|---:|
| D1 | 2,5931 | 2,47 | 4,98 % |
| D2 | 2,0463 | 1,87 | 9,43 % |
| D3 | 2,5931 | 1,47 | 76,40 % |
| D4 | 4,5003 | 1,00 | 350,03 % |
| D5 | 3,0540 | 0,75 | 307,21 % |
| R | Sin giro de salida | −2,10 | — |
| M1 | 2,4462 | 2,47 | −0,96 % |

La unión 374–382 no recibió impulso en los primeros 100 ms de D2. En las pruebas de 200 ms ya se puede medir su primera reacción. Se conserva el resultado de las cuatro ventanas para mostrar cómo cambia la relación al agotarse distintos juegos.

| Vector | Primer impulso 374–382 | 0–50 ms | 50–100 ms | 100–150 ms | 150–200 ms |
|---|---:|---:|---:|---:|---:|
| D2 | 127,1 ms | — | 2,0463 | 1,2162 | 1,1973 |
| R | 162,1 ms | — | — | 15,8408 | −3,4584 |
| M1 | 127,5 ms | — | 2,4462 | 1,6964 | 2,6020 |

La raya indica salida inmóvil. **Las relaciones de fábrica quedan sin validar.** En D2 el cociente varía incluso después de que el porta trasero haya tomado carga. En reversa no se registra giro de salida durante los primeros 100 ms. Luego se observa un giro positivo antes del cambio de signo. El banco no tiene un criterio de régimen permanente. No se modificaron el par de prueba, la carga ni el paso para reducir esas diferencias.

La comprobación geométrica independiente revisó 23.703 pares en las poses de control hasta 100 ms. Detectó 0 cruces. En las 590 comprobaciones de flancos con impulso, la mayor separación fue 6,62 × 10⁻¹² mm.

**Prueba de desmontaje.** Al quitar los satélites 268–270 todavía hay un camino entre el porta 267 y la flecha 274 por la rueda libre 273. A los 100 ms transmite 0,890 N·m y la flecha arrastra a la corona 266. En los cuatro registros de fricción de esa prueba, los 4,1678 mm del CSV corresponden a la distancia entre 267 y 274. La rueda libre va entre ellos. Se verificaron la holgura residual de la cuña equivalente y su impulso frente al registro del par, sin exigir contacto directo entre pistas. Al quitar también la 273, tanto la corona 266 como la salida 228 permanecen inmóviles.

**Prueba de deslizamiento.** A 40 N·m y μ de 0,01 se detectó disipación en avance y en la banda OD antes de los 20 ms. La prueba comprueba en cada paso los límites en ambos sentidos, el signo de la potencia disipada y el balance de energía. Al retirar el resorte 336 aumenta la fuerza de apriete del paquete de avance a igual presión. Al anular la presión de bomba se descargan los seis elementos hidráulicos. Las ruedas libres conservan su acción mecánica. Los [ensayos de componentes](../tests/trenes.test.js) comprueban los dos sentidos de ambas ruedas, incluida su inversión.

**Límite observado.** En D3, a los 100 ms, el servo intermedio tiene 127,83 psi netos y la banda cerrada, pero el par de la banda es cero. La relación medida coincide con D1 en esa ventana. La presión en una cámara no basta para afirmar que la transmisión esté entregando la relación esperada.

[Elementos y calor](friccion-ensayos.csv) · [Relaciones y balance de par](trenes-ensayos.csv) · [Giro de los 31 elementos centrales](trenes-giro.csv) · [D2](trenes-transitorio.csv) · [Reversa](trenes-reversa.csv) · [Manual 1](trenes-retencion.csv)

El inspector de giro comprueba poses discretas de los elementos centrales. Los nuevos discos usan el contacto axial de las coronas de fricción y los límites angulares de las estrías medidos en reposo. Las verificaciones locales no cubren toda combinación de desplazamiento axial y giro, la carcasa o las 410 referencias. El [visor general](../index.html) conserva la simulación anterior. El modelo de par de esta entrega se ejecuta en el banco de tres trenes.

### Reproducción

Con Node, las dependencias del proyecto, Chromium y g++ disponibles, ejecutar desde la raíz.

```sh
npm run inspeccion:friccion
npm run inspeccion:cierre
npm run test:trenes
npm test
```

La primera orden repite la extracción, el barrido de los mandos y las pruebas de giro. Para recompilar sin repetir la inspección se usa `npm run build:trenes`. Una huella enlaza el informe con las mallas inspeccionadas.

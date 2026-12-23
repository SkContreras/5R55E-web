# Ford 5R55E · Simulación física y despiece 3D

**[Abrir el simulador de la etapa 9](https://skcontreras.github.io/5R55E-web/#simulacion)** · [Abrir el despiece](https://skcontreras.github.io/5R55E-web/)

Referencia educativa para la Ranger 4.0 L 4×2. El archivo `index.html` incluye el modelo, el banco de contactos, la interfaz y la exportación. Funciona sin conexión en un navegador con WebGL y Web Workers. Las fotos y las fuentes externas requieren conexión.

## Cómo usar la etapa 9

1. En **Simulación** pulsa **1–5** para iniciar una secuencia desde reposo. Cada cambio espera una relación válida antes de solicitar el siguiente. También puedes pulsar P, R, N o una de las cinco combinaciones de avance. Los botones muestran lo solicitado. La etiqueta junto a la palanca muestra lo detectado.
2. En **Solo trenes** observa el giro de cada solar, corona, porta y satélite. Para seguir una pieza en particular, elígela en **Inspección en vivo** y pulsa **Aislar**. Las piezas fijas o sin coordenada propia se identifican en su ficha.
3. Pausa, avanza **+10 ms**, selecciona una relación ya detectada o desplaza el historial. **Revisar ×1** recorre muestras ya calculadas. **En vivo** vuelve al extremo de la simulación. El paso nominal es 0,05 ms y se subdivide en eventos de contacto. El multiplicador indica segundos físicos por segundo de reloj. En equipos lentos puede ser muy inferior a uno.
4. Cambia el par solicitado al motor o la demanda EPC y observa el efecto en las cámaras, la capacidad de fricción y el patinaje. Se conserva por separado la última demanda de avance y la de reversa. Cambiar el modelo de las ruedas libres, entrar o salir de P o invertir el sentido inicia otro ensayo desde reposo. Los cambios sucesivos hacia adelante conservan ángulos, inercias, velocidades y calor acumulado.

### Qué se calcula

Los botones generan la posición de la válvula manual y las señales SSA, SSB, SSC y SSD. El [circuito](src/circuito.js) y el [equilibrio](src/equilibrio.js) determinan las presiones y posiciones. El empuje de los [actuadores](src/actuadores.js) determina la capacidad de los [contactos](trenes/friccion.js). El [integrador](acuna/dinamica.js) resuelve los tres trenes con holguras, inercias, ruedas libres, [motor y convertidor](regimen/motor.js) y [resistencia al avance](estacion/carga.js).

El [banco del visor](fisica/banco.js) mide el cociente turbina/salida. La validación exige transmisión de carga, 100 ms sin patinaje y variación relativa inferior a 0,1 %. El [detector](fisica/senales.js) examina los giros resultantes. La reproducción, el visor y la captura GLB comparten las mismas [transformaciones de piezas](fisica/piezas.js). Los módulos históricos de cinemática algebraica y de hidráulica de la revisión 5 quedan fuera de la ruta de cálculo.

### Comprobación de referencia

Arranques independientes al 50 % de par solicitado, con capacidad estimada de ambas ruedas libres, demanda EPC de 32 % en avance y 52 % en R. La columna Ford se usa únicamente para comparar después del cálculo. En R el signo indica giro inverso.

| Detección | Tiempo físico hasta validar | Turbina / salida | Ford en magnitud |
| --- | ---: | ---: | ---: |
| D1 | 0,25095 s | 2,473684 | 2,47 |
| D2 | 0,26865 s | 1,855263 | 1,86 |
| D3 | 0,30155 s | 1,473684 | 1,47 |
| D4 | 0,36820 s | 1,000000 | 1,00 |
| D5 | 0,23975 s | 0,750000 | 0,75 |
| R | 0,26050 s | −2,111111 | 2,10 |

En la secuencia continua con esa misma carga se detectaron D1 a D5 a los 0,25095 / 0,48460 / 0,76300 / 1,03850 / 1,17070 s. Residuo energético máximo de 4,76 × 10⁻⁹ J redondeado hacia arriba. El banco se detiene si el error supera 10⁻⁶ J o la velocidad del motor rebasa el mapa disponible.

**Alcance.** El [informe de regulación](regulacion/README.md) detalla los límites del convertidor genérico y de la regulación cuasiestática del EPC. El TCC permanece abierto. La bomba usa la alimentación de referencia del banco. Las posiciones de las válvulas se resuelven con cada orden, sin inventar un tiempo de llenado. La capacidad de las levas por Hertz es estimada. Las alternativas de acuñamiento ideal sirven para comparación. El giro de piezas solidarias se deriva del eje y el movimiento gráfico de resortes y palancas es aproximado. No se ha medido la variante física completa.

Ejecuta `npm ci`, `npm run build`, `npm test` y `npm run test:fisica` para reproducir las comprobaciones. La última orden incluye los seis arranques, P y N, la continuidad de la secuencia y los ensayos de las etapas anteriores.

## Bancos históricos · Marchas y medidas de las pistas

Los siguientes apartados documentan las páginas de ensayo separadas y los informes de las revisiones previas. El enlace principal abre el banco integrado.


[Probar el banco de marchas](https://skcontreras.github.io/5R55E-web/trenes.html#giro) · [Medidas y comparación con Ford](https://skcontreras.github.io/5R55E-web/docs/armado-pistas.html#relaciones) · [Equilibrio y residuos](docs/trenes-equilibrio.csv) · [Al soltar el freno](docs/trenes-arranque-freno.csv) · [Sin precarga](docs/trenes-arranque-ranger.csv) · [Banco](docs/trenes-arranque.csv)

Elige una marcha y pulsa **+ 50 ms** o **Iniciar**. El ensayo de referencia parte del reposo con el freno recién liberado y la marcha puesta. En los primeros 50 ms, las relaciones medidas de D1, D2 y D3 son 2,4744 · 1,8546 · 1,4802. El [informe interactivo](https://skcontreras.github.io/5R55E-web/docs/armado-pistas.html#relaciones) compara tres condiciones de arranque en 14 intervalos de 50 ms y muestra el par medio en la salida. Se conserva el banco original sin la masa del vehículo.

**Animar régimen** muestra el equilibrio calculado por separado con las cargas y los contactos del modelo. En régimen se obtiene 2,4737 · 1,8553 · 1,4737 · 1,0000 · 0,7500 y −2,1111. Segunda y reversa difieren de la tabla de Ranger 2001 a dos decimales. El informe identifica las cotas de las dos jaulas y la pista interior de baja de 2,70 pulgadas para el motor 4.0 L. La pista interior de sobremarcha sigue estimada.

## Armado y pistas de las ruedas libres

[Probar los 22 recorridos](https://skcontreras.github.io/5R55E-web/trenes.html#revision) · [Informe y fotos de referencia](https://skcontreras.github.io/5R55E-web/docs/armado-pistas.html) · [Comparar antes y después](docs/friccion-revision.csv)

Se corrigieron 13 interferencias en tres paquetes y se comprobaron tres contactos de apoyo. Los seis intentos desde el lado bloqueado se conservan. En cada uno, pulsa **Ver entrada libre** para probar el otro lado. Las últimas dos opciones reproducen el desplazamiento de las ruedas libres con sus soportes. Las formas y holguras siguen siendo aproximadas.

### Banco de embragues, bandas y ruedas libres

[Descargar el banco 3D](https://raw.githubusercontent.com/SkContreras/5R55E-web/main/trenes.html) · [Informe de fricción](docs/friccion.md) · [Armado](docs/friccion-montaje.csv) · [Cierre](docs/friccion-cierre.csv) · [Par y deslizamiento](docs/friccion-ensayos.csv) · [Relaciones](docs/trenes-ensayos.csv)

En [Marchas](trenes.html#giro) cada disco gira por separado. La presión, las holguras y la fricción determinan cuánto par pueden transmitir los tres paquetes y las tres bandas. Las dos ruedas libres reaccionan al movimiento relativo de sus pistas. Se pueden cambiar las señales durante el giro, retirar piezas, invertir ruedas y comparar dos acoples estimados con las mallas originales.

El [armado de 73 pasos](trenes.html#armado) cubre los tres trenes. El visor general integra este modelo de contacto y los cambios de las etapas posteriores. El banco de contacto calcula el giro a partir del par, la presión, la geometría y las holguras. En la prueba R, la salida permanece inmóvil los primeros 100 ms y gira en negativo entre 150 y 200 ms. Los resultados son de simulación.

## Fase 6 · Banco de sobremarcha OD

[Descargar el ensayo 3D](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-portas/od.html) · [Consultar método, resultados y límites](docs/od.md) · [Ver 720 comprobaciones de malla](docs/od-contactos.csv)

En [Armado](od.html#armado) puedes avanzar por los 20 pasos del despiece del porta 267, colocar los tres pernos y seguir la entrada helicoidal de la corona y el solar. El [barrido de montaje](docs/od-montaje.csv) comprueba las trayectorias y conserva los intentos fallidos. Ford documenta la inspección del estacado y la sustitución del conjunto. La secuencia interna y la forma de los topes son estimadas.

En **Contacto** aplica par al porta y varía la carga de la corona. Puedes soltar el solar, retirar satélites y avanzar 0,05 ms por paso. El giro de este banco aislado se calcula con los contactos de los flancos. El ensamble general conserva las 410 referencias y la simulación de la fase 5.

## Fase 5 · Cinemática y convertidor con TCC

[Descargar visor de fase 5](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-5/fase-5.html) · [Ver video](docs/5R55E-cinematica.mp4) · [Guía y supuestos](docs/fase-5.md) · [Descargar ensamble 3D](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-5/index.html)

Abre `fase-5.html` y selecciona D2. Una vez estabilizada, desactiva SSC para liberar la banda de sobremarcha. La salida adopta la reducción de primera aunque D2 siga seleccionada. En D4 pulsa **Aplicar TCC** y observa la sincronización entre el impulsor y la turbina. La ecuación de Willis se resuelve con los contactos instantáneos de los actuadores.

[![Trenes planetarios de la 5R55E](docs/fase-5.jpg)](docs/fase-5.md)

## Fase 4 · Actuadores progresivos y traslape

[Descargar el visor autónomo](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-5/fase-4.html) · [Ver tres cambios en video](docs/5R55E-actuadores.mp4) · [Consultar el modelo, las fuentes y los límites](docs/fase-4.md)

Abre `fase-4.html` y pulsa **Repetir**. Compara dos actuadores en corte o en 3D. Arrastra la línea de tiempo para ver cuándo cierran los discos, cómo actúa la palanca del servo y qué elementos comparten carga. También puedes entrar por **Actuadores** desde el circuito. El tiempo y la holgura son ilustrativos.

[![Actuadores del cambio D3 a D4](docs/fase-4.jpg)](docs/fase-4.md)

## Fase 3 · Circuito hidráulico 3D

[Descargar el visor independiente](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-5/fase-3.html) · [Ver el video](docs/5R55E-flujo.mp4) · [Guía y pruebas](docs/fase-3.md)

Abre `fase-3.html` o pulsa **Flujo 3D** en `cuerpo-valvulas.html`. Selecciona una marcha, activa la secuencia o cambia los solenoides. Los conductos muestran el sentido de circulación y el inspector amplía la carrera de cada válvula. La animación usa el grafo de fase 2. Las galerías y los tiempos son esquemáticos.

[![Vista 3D del circuito](docs/fase-3.jpg)](docs/fase-3.md)

## Réplica visual del cuerpo de válvulas

[Descargar el visor autónomo](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-5/cuerpo-valvulas.html) · [Fotografías y método](docs/replica.md) · [Vista de montaje](docs/replica/vertical.jpg) · [Cara de canales](docs/replica/canales.jpg)

Abre `cuerpo-valvulas.html` para comparar el montaje, los canales, la placa y el despiece o descargar el GLB. La geometría procede de referencias fotográficas de la familia 5R55E. Las dimensiones y las conexiones internas están pendientes de verificación física. El despiece de la réplica y el visor hidráulico se pueden consultar por separado.

## Fase 2 · Grafo del circuito hidráulico

[Consultar el modelo y sus límites](docs/fase-2.md) · [Abrir el grafo JSON](docs/circuito.json) · [Ver las pruebas](tests/circuito.test.js)

El nuevo módulo calcula el equilibrio de las válvulas y los pistones a partir de la palanca, la presión de bomba, los solenoides y los resortes. Para seguir el aceite hasta el servo delantero en segunda, ejecute `node scripts/circuito.mjs D2 OSA`. El grafo se prueba por separado del visor 3D. Las capacidades equivalentes y los parámetros mecánicos son ilustrativos.

## Fase 1.1 · Verificación hidráulica de la Ranger 2001 4.0 L 4×2

[Consultar las tablas por marcha](docs/fase-1.md) · [Descargar el PDF de 14 páginas](docs/fase-1.pdf) · [Revisar las decisiones y límites](docs/fase-1.md#dudas)

La revisión contrasta el manual de servicio Ford 2001, la guía de la Ranger y ATSG. Distingue los dos sentidos de circulación del TCC y documenta las órdenes, las cámaras y los recorridos de 14 estados. Los circuitos con sobremarcha cancelada se identifican como reconstrucciones. La placa de la unidad, la calibración y la presión real de retención siguen pendientes de comprobación. El visor conserva la simulación de la revisión 5 y sus referencias de 1999.

## Fase 0 · Organización del código

La fase 0 conserva la simulación de la revisión 5. La correspondencia entre sus trazos, la asignación de los carretes y las galerías físicas de la 5R55E sigue **sin verificar**. La fase 5 sustituye la selección directa de relaciones por el cálculo a partir de las cargas. Las comprobaciones de esta fase permiten detectar cambios respecto al comportamiento anterior.

El código editable está en [src/](src/). El archivo `index.html` de la raíz se genera para que el visor siga funcionando por sí solo, sin servidor ni conexión a una CDN.

| Área | Archivos y función |
| --- | --- |
| Datos | [datos.js](src/datos.js) reúne referencias, dentados, parámetros, señales y trazos heredados. [fotos.js](src/fotos.js) vincula las fotos con el inventario. |
| Modelo 3D | [modelo3d.js](src/modelo3d.js) ensambla y posiciona las piezas. Usa [geometria.js](src/geometria.js), [cuerpo-valvulas.js](src/cuerpo-valvulas.js) y las mallas generadas de [alojamientos.js](src/alojamientos.js). |
| Movimiento | [banco.js](fisica/banco.js) y [worker.js](fisica/worker.js) calculan las muestras. [cinematica.js](src/cinematica.js) conserva los pivotes de visualización. |
| Hidráulica | [circuito.js](src/circuito.js), [equilibrio.js](src/equilibrio.js) y [actuadores.js](src/actuadores.js) resuelven las entradas de cada muestra. |
| Interfaz | [ui.js](src/ui.js) conecta los controles y el ciclo de animación. Usa [visor.html](src/visor.html), [estilos.css](src/estilos.css), [escena.js](src/escena.js) y [tornillos.js](src/tornillos.js). |
| Exportación | [glb.js](src/glb.js) utiliza las mismas funciones de movimiento que el visor para generar las animaciones. |

Los módulos de datos, cinemática e hidráulica se pueden importar en Node sin DOM ni WebGL. El punto de entrada del visor es `src/ui.js`.

### Compilar y comprobar

Para modificar el visor, instala las dependencias con `npm ci`. Se probó con Node.js 24. Si hace falta el navegador de pruebas, instala Chromium con `npx playwright install chromium`. También se admite el ejecutable del sistema mediante la variable `CHROMIUM`.

Después de editar los módulos, ejecuta los siguientes comandos desde la raíz y guarda el HTML generado junto con los cambios en las fuentes.

```sh
npm run build
npm test
```

[El empaquetador](scripts/build.mjs) incluye Three.js r160, su licencia, el código y los estilos en el HTML. `npm test` comprueba que el HTML corresponde a las fuentes y ejecuta las pruebas del grafo, de ensamble y de hidráulica. Para comprobar solo la sincronización se puede usar `npm run check`.

## Cómo revisar el montaje

- En **Corte** selecciona **Lateral** para seguir la línea de ejes desde la turbina hasta la salida. El corte se suspende al separar el conjunto. **Interior** descubre los subconjuntos completos.
- En **Despiece** busca una pieza y pulsa **Comparar**. En las fichas con varios ángulos, los botones de foto también reorientan el modelo. Si la foto incluye piezas asociadas, alterna entre **Solo pieza** y **Mostrar conjunto**. La comparación conserva el progreso del despiece.
- En **Simulación** activa **Solo trenes**. La corona de OD impulsa la flecha central. Los dos solares principales giran juntos. El porta de avance y la corona de baja comparten la velocidad de salida. Prueba segunda y quinta para ver el solar de OD detenido, o reversa para ver la salida girar en sentido contrario.
- En segunda pulsa **Banda OD** en el panel de presiones para localizarla y consulta su carrera.
- El deslizamiento del convertidor se calcula por balance de par entre motor y turbina.
- **↓ GLB** exporta las 410 piezas, el despiece, el armado y la vista explotada. En simulación también puede incluir las últimas 1000 muestras del ensayo.

## Inspección del montaje

[Informe de las 410 piezas](inspeccion.csv) · En cada fila se indica la pieza, su referencia, el resultado frente a las otras 409 piezas y la menor separación observada por muestreo.

Se ajustaron los alojamientos de la campana, carcasa, bomba y cuerpo de válvulas, las posiciones de los ejes y tambores, los paquetes de discos, los apoyos de resortes, los servos y puntales de banda, el varillaje de estacionamiento, el filtro y las fijaciones. El visor incluye los cortes de mecanizado de 20 piezas para que funcione sin dependencias externas.

| Prueba en la revisión 5 | Resultado |
| --- | --- |
| 83 845 parejas por posición, en 25 posiciones | 2 096 125 comparaciones de parejas |
| Cruces transversales entre triángulos | 0 parejas señaladas |
| Solapamientos volumétricos por rayos en X, Y y Z | 0 detectados y 0 rayos con paridad impar |
| Selector, solenoides y circuitos de aplicación | 14 combinaciones comprobadas |
| Cambios entre combinaciones, incluida la permanencia en la misma | 196 casos estabilizados |

Las 25 posiciones incluyen P, R, N, las cinco marchas automáticas, las dos selecciones manuales, cuarta con sobremarcha cancelada y cuarta con el convertidor bloqueado. Se añaden seis muestras de giro y siete de llenado parcial. En el CSV, `3_0.34` indica tercera tras un avance de la animación de 0,34 s y `2_23_od` indica segunda al alcanzar unos 23 psi en el servo de sobremarcha.

La comprobación utiliza las mallas completas antes del corte visual. Descarta pares alejados mediante cajas envolventes y busca cruces de caras con un margen numérico de 0,0001 mm. Además, integra intervalos de material mediante rayos separados 0,30 mm en tres direcciones para localizar volúmenes superpuestos, incluida la contención de una pieza dentro de otra. Los contactos tangentes o coplanares se admiten. La distancia medida a lo largo de un rayo es una cota superior de la distancia mínima. **La columna de separación no representa una holgura de servicio.**

La prueba cubre las posiciones enumeradas. Puede omitir penetraciones entre muestras, defectos internos de una misma pieza y problemas de apoyo o precarga sin cruce de superficies. No verifica de forma continua el movimiento ni las trayectorias de extracción.

## Funcionamiento hidráulico de la revisión 5

La tabla describe el comportamiento heredado del visor. La [revisión de los recorridos para 2001](docs/fase-1.md#avance) se mantiene separada del comportamiento del visor.

Se tomó como referencia la **Ford Ranger 1999 4.0 L VIN X, 4×2**. Se usaron la [tabla Ford 601][ford601], la [descripción de los elementos de aplicación][fordapply], el [sistema de bomba y filtro][fordpump] y el [manual ATSG, páginas 5–7](https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=7). En marcha bajo tracción, la tabla 601 indica retención por la rueda libre trasera en primera y segunda.

| Selector | Circuitos de fricción alimentados | SS1 a SS4 |
| --- | --- | --- |
| P y N | Ninguno. P añade el bloqueo mecánico | 1000 |
| R | Directa y banda de baja/reversa | 1000 |
| D, 1.ª | Avance | 1000 |
| D, 2.ª | Avance y banda de sobremarcha | 1010 |
| D, 3.ª | Avance y banda intermedia | 1100 |
| D, 4.ª | Avance y directa | 0000 |
| D, 5.ª | Avance, directa y banda de sobremarcha | 0010 |
| D con sobremarcha cancelada, 1.ª a 3.ª | Igual que en D para cada marcha | Igual que en D |
| D con sobremarcha cancelada, 4.ª | Avance, directa y retención | 0001 |
| 1 manual | Avance, retención y banda de baja/reversa | 1001 |
| 2 manual | Avance, retención y banda intermedia. Usa la relación de tercera | 1101 |

Cada dígito indica la orden a un solenoide de cambio, con 1 para activado. La válvula manual distingue P, R, N y D aunque coincidan las órdenes eléctricas. El bloqueo del convertidor (TCC) se puede solicitar por separado en tercera, cuarta y quinta automáticas. El bloqueo progresa con la carga del pistón.

### Presiones de referencia

Los intervalos provienen de la [tabla de presión Ford para la 5R55E de 4,0 L][fordline]. Todas las cifras están en psi. EPC es la presión de control electrónico.

| Rango | EPC a 1000 rpm | Línea a 1000 rpm | EPC en calado a plena carga | Línea en calado a plena carga |
| --- | --- | --- | --- | --- |
| R | 55–65 | 175–215 | 112–134 | 282–350 |
| N | 20–40 | 75–120 | Sin dato | Sin dato |
| D, 2 y 1 | 25–35 | 80–110 | 112–134 | 228–263 |

El visor usa los puntos medios de los intervalos e interpola según la demanda EPC. Para P se asume la referencia de N. La presión disponible también depende del caudal. Se estima una cilindrada de bomba de 9,5 cm³/vuelta y un rendimiento volumétrico del 85 %. A 1000 rpm resultan unos 8,1 L/min.

El modelo reparte el caudal entre convertidor, refrigeración y engrase, llenado de siete cámaras y retorno. Calcula el caudal de cada orificio en función de la raíz de la diferencia de presiones. Cada cámara tiene una capacidad efectiva y un coeficiente de llenado estimados. Durante un cambio se descarga el circuito saliente antes de alimentar el entrante. Las carreras se interpolan de 8 a 38 psi. El movimiento se ralentiza para observar el llenado.

[fordline]: https://charm.li/Ford/1999/Ranger%202WD%20V6-245%204.0L%20VIN%20X%20SFI/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Specifications/Automatic%20Transmission%2FTransaxle/Line%20Pressure%20Chart/
[ford601]: https://charm.li/Ford/1999/Ranger%202WD%20V6-245%204.0L%20VIN%20X%20SFI/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Specifications/Automatic%20Transmission%2FTransaxle/Band%2FClutch%20Application%20Chart%20No.%20601/
[fordpump]: https://charm.li/Ford/1999/Ranger%202WD%20V6-245%204.0L%20VIN%20X%20SFI/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/Hydraulic%20System%2C%20Brakes/
[fordapply]: https://charm.li/Ford/1999/Ranger%202WD%20V6-245%204.0L%20VIN%20X%20SFI/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/Apply%20Components/

## Referencias de montaje y aspecto

[Manual de servicio ATSG 5R55E](https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf) · El despiece y el corte longitudinal están en las páginas 8–15. Las páginas 61–80 muestran bomba, embragues y sobremarcha. Las páginas 90–107 detallan el montaje, el anillo de lectura del porta delantero y el TSS sobre el soporte central.

| Pieza | Referencia visual usada |
| --- | --- |
| [Campana](https://www.ebay.com/itm/175296616455) | Abertura asimétrica, alojamientos y nervios radiales |
| [Carcasa](https://www.ebay.com/itm/176791785247) | Brida delantera, refuerzos longitudinales, apoyos laterales y abertura inferior |
| [Bomba](https://maktrans.net/oil-pump-ford-5r55e-5r55n-5r55w-5r55s-xl2z-7a103-ab-4l5z-7b472-aa-xl2z-7a103-ab) | Soporte estriado y pareja excéntrica |
| [Sobremarcha](https://maktrans.net/planetary-gear-with-ring-for-sensor-8-blades-overdrive-ford-a4ld-4r44e-4r55e-5r55e-since-1997-up-3-satellites-25-teeth-sun-gear-24-teeth-outer-oe-3710-mm-ring-gear-72-teeth-outer-oe-11550-mm-srd-3st25-25sl) | Ocho ventanas en el porta, tres satélites de 25 dientes, solar de 24 y corona de 72 |
| [Tambor de directa](https://maktrans.net/direct-clutch-drum-empty-without-discs-a4ld-4r44e-4r55e-5r55e-5r55n-5r55s-5r55w-xl2p-7d047-ab-for-4-friction-discs-xl2p-7d047-ab) | Pistas internas y superficie de banda. La foto es de cuatro fricciones |
| [Paquete de directa](https://maktrans.net/drum-direct-clutch-a4ld-4r44e-4r55e-5r44e-5r55e-5-friction-discs-88gt-7d047-ca-88gt-7d047-ca) | Variante de cinco fricciones ilustrada |
| [Cilindro de avance](https://cobratransmission.com/4R44E-5R55E-Forward-Drum-U56554DA) | Cubo saliente y estrías exteriores |
| [Avance](https://maktrans.net/planetary-gear-forward-ford-a4ld-4r44e-4r55e-5r44e-5r55e-p92gt-7d055-aar-6-satellites-15-teeth-per-satellite-outer-oe-2440-mm-p92gt-7d055-aar) | Seis satélites de 15 dientes, diámetro exterior de referencia de 24,40 mm |
| [Camisa y solar común](https://maktrans.net/sun-gear-planetary-gears-forward-rear-ford-5r44e-5r55e-97gt-7d064-bc-74dt-7a348-aa-27-x-27-teeth-extoe-4120-mm-shell-with-holes-for-speed-sensor-5r55e-sgfr-27) | Ventanas, lengüetas y dos solares de 27 dientes |
| [Baja y reversa](https://maktrans.net/rear-planetary-gear-ford-a4ld-4r44e-4r55e-5r55e-5r55n-5r55s-5r55w-p97gt-7d0007-ahr-steel-housing-6-satellites-15-teeth-outer-oe-2440-mm-ring-gear-57-teeth-outer-oe-9410-mm-p97gt-7d0007-ahr) | Porta de seis satélites y corona de 57 dientes |
| [Rueda libre trasera](https://maktrans.net/reverse-brake-drum-ford-4r44e-4r55e-5r44e-5r55e-total-drum-height-79-mm-inner-oe-of-overrunning-clutch-6830-mm-26-locking-elements-a4ld-79h-6830) | 26 elementos dentro del tambor |
| [Bandas delanteras](https://www.raybestospowertrain.com/transmission-bands/rb59861) | Forro, ranuras y placas remachadas |
| [Banda trasera](https://www.ebay.ca/itm/204641709860) | Extremos y tres franjas |
| [Estacionamiento](https://maktrans.net/parking-gear-ford-a4ld-5r55e-f77z-7m167-aa-13-teeth-outer-oe-11350-mm-34-splines-f77z-7m167-aa) | 13 dientes y 34 estrías |
| [Salida](https://maktrans.net/output-shaft-ford-a4ld-5r55e-f77z-7m167-aa-fotz-7060-d-shaft-length-353-mm-25-splines-spline-length-57-mm-fotz-7060-d) | Flecha de 353 mm, con 25 estrías en un tramo de 57 mm |

## Alcance y validación pendiente

Las dimensiones de catálogo y las fotografías ayudan a identificar la variante y reconstruir su geometría. Hay piezas compartidas con otras transmisiones. Las relaciones de giro se calculan a partir del dentado ilustrado. El indicador de salida usa la relación calculada. En segunda, con la turbina a 1500 rpm, la relación nominal de 1,87 da 802 rpm y el dentado ilustrado da 809 rpm.

La red hidráulica agrupa conductos y cámaras. Quedan fuera la geometría completa de las galerías, los mapas del módulo de control, la modulación real del TCC, la temperatura y fugas del fluido, el desgaste, la deformación y la transmisión de par bajo carga. El deslizamiento se introduce manualmente. Los tiempos de llenado son ilustrativos.

Para validar la equivalencia con una unidad física hacen falta su identificación, planos y tolerancias, mediciones de holgura y carreras, y curvas de presión y caudal en banco durante los cambios. El visor es una herramienta de estudio y no sirve para fabricar, ajustar ni certificar una transmisión.

## Repetir las pruebas

Para ejecutar cada prueba por separado, utiliza los comandos siguientes. La inspección 3D también requiere Python 3.10 o posterior y g++ compatible con C++17.

```sh
node tests/ensamble.cjs
node tests/hidraulica.cjs
python3 tests/inspeccion.py --csv inspeccion.csv --hilos 3
```

La primera prueba comprueba el inventario, los perfiles de engrane, los paquetes, las bandas y el bloqueo en P. La segunda comprueba los mandos, la respuesta hidráulica, los ángulos de los discos y satélites, el historial y la selección de piezas. La inspección geométrica usa ahora poses calculadas por el banco. La tabla publicada de la revisión 5 corresponde a sus propias capturas históricas.

Si se modifican las piezas mecanizadas, los siguientes comandos compilan la geometría base, regeneran `src/alojamientos.js` y actualizan `index.html`. Para este paso se utilizaron NumPy 2.3.5 y manifold3d 4.0.0. Después hay que repetir las pruebas.

```sh
npm run build
RAW=1 node tests/captura.cjs /tmp/5r55e-raw N
python3 tests/mecanizado.py /tmp/5r55e-raw
npm run build
```

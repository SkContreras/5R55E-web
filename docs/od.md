# Ensayo de sobremarcha · piezas 266–271

**El armado está bloqueado.** Los tres satélites quedan cautivos en el porta 267 actual.

**Los flancos transmiten el giro en el banco prearmado.** El banco arranca en la posición final. El ensayo considera muñones ideales y un soporte desmontable para el solar.

[Descargar el banco 3D](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-od/od.html) · [Inspección final](od-contactos.csv) · [Inspección preliminar](od-interpolacion.csv)

## Repetir la comprobación

Abre `od.html` sin conexión. También se accede desde **Banco OD** o la guía del ensamble. En **Armado**, elige 268, 269 o 270 y gira la cámara. Examina el recorrido por el porta, la inserción frente al solar y los cruces con el porta y la corona. El punto rojo es un testigo geométrico en una posición con interferencia.

En **Contacto**, pulsa **Reiniciar** para volver al reposo. **+ 0,05 ms** integra un paso. **Continuar** deja avanzar hasta los 250 ms de ensayo. Los puntos verdes indican contactos con reacción y los blancos permiten seguir la rotación. La escala del reloj afecta la reproducción. En equipos lentos el visor puede avanzar más despacio.

- Deja el solar sujeto, con 1 N·m en el porta y 0,4 N·m de carga en la corona. Al inicio el porta mueve los centros de los satélites y se consume la holgura. Una vez que los flancos toman carga se acelera la salida.
- Repite al invertir el signo del par y al soltar el solar. Con el solar libre hay un grado de libertad adicional. El freno puede retener la corona mientras el solar se acelera.
- Quita el 270 y después los tres satélites. Cada cambio de configuración reinicia el ensayo desde reposo. La retirada reconstruye el conjunto de cuerpos, inercias y restricciones. No se modela la extracción de un satélite mientras gira.

El banco está separado de los otros dos planetarios y de la hidráulica del vehículo. `index.html` conserva la simulación anterior y enlaza a este ensayo. El par entra directamente al porta porque se estudia el módulo OD aislado. El soporte del solar representa una fijación de laboratorio. No se usa un número de marcha, un régimen objetivo ni una relación nominal para calcular el movimiento.

## Evidencia de armado

**Medido en el modelo digital.** La extracción lee las seis piezas de [modelo3d.js](../src/modelo3d.js#L718-L888) después de aplicar los alojamientos. Se conservaron las coordenadas de los 54 162 triángulos del inventario auditado en `a1c9181`. La numeración, las posiciones de los ejes y el dentado coinciden con esa revisión. El archivo [mapa.json](../od/mapa.json) registra la huella de las mallas, los recorridos y puntos XYZ en el marco del porta.

| Prueba | Resultado medido |
|---|---|
| Conjunto final | 15 parejas. Cero cruces transversales en reposo. |
| Corona 266 frente al porta 267 | El recorrido recto del visor presenta un cruce a 4,777 mm del asiento. |
| Porta 267 frente a los satélites | Hay cruces en ambos sentidos axiales. Un testigo está a 5,949 mm del asiento. |
| Satélites 268, 269 y 270 frente a 271 | Cruces a 2,898, 3,192 y 3,111 mm del asiento, respectivamente, en la secuencia original. |
| Enlace con el porta | Se identificó un ciclo de enlace impar para cada satélite. |

Las distancias anteriores son posiciones de la maniobra. No miden profundidad de penetración. La [inspección de montaje](../od/armado.cpp) examina 32 desplazamientos en cada sentido por pareja y registra un testigo cuando hay cruce. Una maniobra que pasa ese muestreo requiere comprobación continua adicional.

**Por qué girar durante la inserción no basta.** El porta 267 agrupa pernos, extremos, puentes y ambas mejillas. Dentro de la sección de cada satélite se identificó una circunferencia completa en el material, entre el taladro y los dientes, de radio aproximado 10,795 mm. Las aristas de los triángulos del porta y los segmentos que unen sus intersecciones forman una red. En ella se encontró un camino cerrado que atraviesa un número impar de veces el disco limitado por esa circunferencia. El visor dibuja el camino en rojo y la circunferencia en verde. La paridad de enlace se conserva en cualquier movimiento rígido sin atravesar material. Dos cuerpos inicialmente separados tienen paridad cero.

El resultado excluye armar esas seis piezas rígidas ya terminadas desde el exterior. No demuestra que la transmisión física tenga ese defecto. Tampoco descarta imprimir elementos cautivos en su posición final. Se requieren el despiece real del porta, la identificación de pernos extraíbles, apoyos y seguros, y su secuencia de retención. No se separó el 267 ni se abrieron huecos.

## Contacto y dinámica

**Medido.** Los flancos corresponden a 24 dientes en el solar, 25 en cada satélite y 72 en la corona. Para cada pareja, el [barrido](../od/flancos.cpp) mantiene el porta como referencia, gira el miembro central un paso y busca por ambos lados la primera intersección con las caras helicoidales del satélite. Se registran 513 posiciones, incluyendo los extremos. El hueco inicial al girar el satélite 268 con los demás miembros fijos se extiende aproximadamente desde −0,4187° a +0,4187° frente al solar y desde −0,2496° a +0,2496° frente a la corona.

Se identifican triángulos candidatos por [proximidad](../od/vecinas.cpp) y [ejes separadores](../od/separacion.hpp). En ejecución, la tabla localiza las caras y aporta la pendiente local de la restricción. [superficies.js](../od/superficies.js) busca los vértices homólogos del diente que está girando y determina los límites activos mediante intersecciones segmento–triángulo y bisección. No se acumula el error angular de un diente al pasar al siguiente.

La [dinámica](../od/contacto.js) conserva un ángulo y una velocidad independientes para cada pieza. Sean u el ángulo del miembro central relativo al porta y v el del satélite también relativo al porta. Los dos límites medidos establecen inferior(u) ≤ v ≤ superior(u). Entre los límites no hay reacción. Al cerrarse el juego, el gradiente de la desigualdad distribuye impulsos de compresión entre satélite, miembro central y porta. La suma de sus momentos internos es cero. El freno de salida se opone al giro y puede sostener el reposo. El integrador por pasos de 50 µs corrige la linealización en la posición final. Willis se utiliza únicamente como comparación externa en las pruebas.

### Respuestas medidas del banco

Condiciones **estimadas** de ensayo de +1 N·m en 267, carga resistente máxima de 0,4 N·m en 266 y solar sujeto, partiendo del reposo. El tiempo y las velocidades de la tabla se **midieron en el modelo**.

| Satélites instalados | Primer contacto con 266 | Porta a 50 ms | Corona a 50 ms |
|---|---:|---:|---:|
| 268, 269 y 270 | 4,20 ms | 31,36 rpm | 41,66 rpm |
| 268 y 269 | 4,10 ms | 32,47 rpm | 43,12 rpm |
| Ninguno | Sin contacto | 147,65 rpm | 0,00 rpm |

En la configuración completa, el primer contacto con el solar ocurre a 4,90 ms. Los dos tiempos de inicio se repitieron con el par invertido y se invirtieron los sentidos de giro. La prueba contrasta el primer impulso con el paso en que el movimiento libre invadiría un flanco. La corona permanece inmóvil hasta recibir reacción.

Quitar un satélite conserva caminos redundantes. Cambian la inercia orbital, el momento propio disponible y el reparto de reacciones. Quitar todos los satélites elimina las seis vías de contacto. También se ensayó conservar las masas y retirar solo los contactos con la corona. En ese caso la salida tampoco arranca.

### Verificación independiente

[od-mallas.cpp](../tests/od-mallas.cpp) recibe los ángulos obtenidos, transforma las mallas completas y revisa las 15 parejas, sin consultar la tabla de contactos. Se usaron 24 poses por sentido, entre 0 y 250 ms. La prueba transversal original [cruces.hpp](../tests/cruces.hpp) conserva su margen de 0,0001 mm. En parejas dentadas se midieron distancias vértice–cara y arista–arista.

| Método de cálculo del movimiento | Poses | Comparaciones | Pares con cruce por pose, acumulados |
|---|---:|---:|---:|
| Primera versión con interpolación periódica | 48 | 720 | 89 |
| Cálculo directo en las caras candidatas del diente actual | 48 | 720 | 0 |

La primera versión introducía errores de interpolación y acumulaba la diferencia entre los extremos de cada paso. Se preserva su CSV como evidencia del fallo. En la versión final hubo 196 observaciones con carga. La separación máxima medida en esas observaciones fue de 9,81 × 10⁻⁷ mm o menos. Es un residuo numérico. La comprobación independiente es discreta y no certifica ausencia de contacto indeseado en cada instante. Las columnas de distancia vacías corresponden a parejas para las que solo se buscó cruce.

## Datos y límites

- **Medido en el modelo** identifica coordenadas, recuentos y resultados reproducibles del visor. No se tomaron medidas de una 5R55E física.
- **De manual** se conserva la identificación de conjunto de la referencia ATSG p. 78 enlazada por el [inventario](../src/modelo3d.js#L718-L730). Los [catálogos de la revisión base](../README.md) son referencias visuales y de dentado. No hay plano de fabricación verificado para esta variante.
- **Estimado** incluye la escala de 71,24390244 mm/unidad, el módulo deducido de 37,1/26, la corrección de −0,5 del satélite, el ángulo de presión de 20° y la pendiente helicoidal de 0,22, heredados sin modificación. La [inercia](../od/inercia.mjs) se integra por tetraedros de las submallas. Se supusieron 8500 kg/m³ en detalles identificados como latón y 7850 kg/m³ en el resto. Las submallas pueden solaparse. No se ha pesado ni medido el conjunto.
- **Pendiente** quedan la holgura efectiva de pernos y cojinetes bajo carga, desplazamiento axial y empuje helicoidal, flexión, rozamiento entre flancos, lubricación, desgaste y capacidades máximas. La unión revoluta ideal centra los satélites sobre sus ejes. Los contactos son rígidos y normales. Con caminos redundantes, el reparto instantáneo es sensible a las facetas, la precisión y el orden del cálculo. Los momentos de cada flanco no sirven para dimensionar pernos.

## Reproducción

Desde la raíz del repositorio, con Node, las dependencias de `npm ci`, Chromium y g++ con C++17, las órdenes son independientes.

~~~bash
npm run build:od
npm run test:od
npm run inspeccion:od
npm run medir:od
~~~

La compilación comprueba la huella y conserva el banco autónomo en `od.html`. Las pruebas verifican el inicio por contacto, cambio de sentido, ausencia de par, eliminación de satélites o de una vía, carga, cambio de paso, balance angular, energía e interfaz. La inspección escribe un CSV nuevo en una carpeta temporal. La última orden vuelve a medir el mapa geométrico completo desde las mallas y puede tardar varios minutos.

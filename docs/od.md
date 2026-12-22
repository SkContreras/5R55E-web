# Sobremarcha 5R55E · Porta 267 y piezas 266–271

**El porta 7B446 se sustituye como conjunto de servicio.** Ford manda comprobar el estacado de los elementos de retención y el ajuste de pernos y ejes. Si hay holgura o desprendimiento, indica sustituir el conjunto y prohíbe volver a estacarlo. El método de fábrica para introducir y conformar los pernos queda sin verificar.

**En el modelo hay una ruta de armado sin cruces detectados.** El banco reproduce 20 maniobras desde piezas separadas. Conserva ambas mejillas unidas y el anillo del sensor en su sitio. En servicio se recibe el porta con los satélites ya cautivos.

[Abrir el banco descargado](../od.html#armado) · [Descargar HTML autónomo](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-portas/od.html) · [Barridos del armado](od-montaje.csv) · [Ensayo de giro](od-contactos.csv)

## Qué se pudo verificar en las fuentes

| Fuente | Ubicación | Evidencia y límite |
|---|---|---|
| [Ford Ranger 2WD 2001, V6 4.0 VIN E, 5R44E/5R55E][ford] | *Front Planetary Gears*, desmontaje 1–2, [figura de retención][pin] y [figura del satélite][libre] | **De manual.** La flecha señala el extremo a inspeccionar. Comprobar estacado, holgura o salida del eje, dientes y giro libre. Sin reparación de los componentes individuales. |
| [Ford, mismo capítulo][ford] | Desmontaje 5–7 y montaje 1–3, [inserción del porta][ring] | **De manual.** Rodamiento axial n.º 2, porta dentro de la flecha central y corona, después solar y adaptador. Proteger el anillo del sensor. Documento web sin paginación. |
| [ATSG, Service Information 5R55E, p. 78][atsg78] | *Overdrive Planetary and One-Way Clutch Assembly*, elementos 3–7 | **De manual.** Corona 7653, axial 7L495, porta 7B446, solar 7D063 y adaptador 7660. La vista explotada representa el porta completo. La referencia 267 pertenece al visor. |
| [ATSG p. 80][atsg80] y [p. 81][atsg81] | Advertencia superior izquierda y montaje de la página siguiente | **De manual.** Confirma la inspección del estacado, la sustitución y el orden relativo del porta, la corona y el solar. El seguro W702037-S de p. 78 retiene la flecha central. No sirve para fijar los pernos de los satélites. |
| [Maktrans, conjunto de tres satélites y ocho ventanas, 1997+][mak] | [Perfil][foto1] · [Lado del solar][foto2] · [Lado de la corona][foto3] | **Observación fotográfica.** El porta persiste armado al separar corona y solar. En la vista trasera se distinguen extremos oscuros de los ejes y refuerzos entre satélites. La ficha informa 25 dientes por satélite, 24 en el solar y 72 en la corona. Las fotos carecen de escala y de sección del estacado. |

El título *Front Planetary* de Ford corresponde al extremo de sobremarcha en este procedimiento. Lo identifican la rueda libre delantera, el adaptador de retención y el excitador del sensor. Las fotografías son de catálogo. No identifican el ejemplar exacto instalado en una Ranger concreta.

## Despiece del modelo

**Medido en el modelo.** El banco extrae la geometría de [modelo3d.js](../src/modelo3d.js) con los mismos alojamientos que el visor. El inventario general mantiene 410 referencias. Para el armado local se distinguen 15 cuerpos. El 267 aporta una jaula rígida, tres pernos P y seis arandelas A/B. Completan el banco tres satélites con casquillo, la corona y el solar. Las submallas de una misma pieza rígida se consideran solidarias. Los casquillos y las arandelas laterales son detalles heredados y estimados.

| Revisión geométrica del 267 | Justificación |
|---|---|
| Jaula con dos mejillas y tres puentes | En [la revisión anterior][anterior] los vaciados de ambas mejillas coincidían con los tres puentes. Las cajas de los puentes quedaban flotando. Se retiraron esos vaciados internos estimados. Cada puente intersecta material de ambas mejillas dentro del mismo cuerpo. Se conservan las ocho ventanas del anillo TSS. El contorno de fundición sigue siendo aproximado. |
| Barrenos nominales rectos | El bisel automático de Three.js extendía metal hacia dentro. En la malla previa el vástago atravesaba ambas paredes incluso antes de considerar los topes. Se restituyó la circunferencia definida en el constructor para cada barreno, sin variar su radio nominal. Cambió la abertura efectiva de la malla. |
| Pernos con dos extremos formables | Los aros decorativos originales atravesaban el vástago y la mejilla. Se sustituyeron por vástago y extremos contiguos. El banco representa el efecto de la retención con dos topes equivalentes por perno. **Estimado.** No se pudo confirmar si se deforma el eje, el material circundante o un retenedor adicional, ni la cantidad o forma de las marcas. |
| Dentado intacto | Se cotejaron los datos binarios de las piezas 266 y 268–271 contra la revisión anterior. Coinciden las mallas, centros y fases. Hay 16 124 triángulos en el 267 y 51 114 en el OD completo. |

**Estimado.** [Cotas de construcción](../src/porta-od.js) en unidades del modelo, todas procedentes de la revisión anterior. Radio del perno 0,075, radio nominal del barreno 0,079, resalte exterior hasta 0,083, longitud previa 0,54, centro de cada mejilla a ±0,232 y espesor 0,056. La cara exterior resulta a ±0,26. Cada extremo de longitud inicial 0,01 se acorta al expandirse según h = h₀ (r₀/r)². Esta idealización conserva volumen. No simula la deformación local, la fuerza, la dureza ni la resistencia del estacado.

**Límite mecánico.** La diferencia radial nominal de 0,004 equivale a unos 0,285 mm con la escala estimada. Los topes frenan la extracción axial. El centrado en carga sigue confiado a un apoyo ideal. Estas holguras no son especificaciones de Ford. Faltan las medidas del eje, alojamiento, cojinetes, empuje lateral y sección real de la retención para fabricar componentes.

## Ver el armado

En `od.html` abre **Armado** y pulsa **Reproducir**. Usa **Ir al paso** y el deslizador para examinar una maniobra. El verde identifica el elemento en movimiento. **Corte** permite ver el interior. El selector **Inspección** también muestra intentos fallidos de inserción recta en rojo. El corte afecta sólo a la vista.

| Pasos | Movimiento relativo al porta |
|---|---|
| 1–8 | **Estimado.** Introducir 268 y 269 por la abertura central delantera y apartarlos radialmente. Introducir 270, centrarlo y devolver los otros dos a sus ejes. Las fases angulares permanecen fijas. |
| 9–14 | **Estimado.** Introducir por el centro cada par de arandelas y deslizarlo hacia su eje. El primer intento, con las arandelas sobre los satélites durante la espera, chocaba contra el refuerzo trasero. Se conserva como contraprueba. |
| 15–17 | **Estimado.** Desplazar cada perno recto desde el frente, atravesando los dos barrenos, las arandelas y el casquillo por sus huecos. El banco supone utillaje ideal para sostener cada pieza. |
| 18 | **Estimado.** Ensanchar los extremos fuera de la jaula. Desde este paso los satélites quedan cautivos. Esta maniobra virtual representa fabricación y no debe aplicarse como reparación. |
| 19–20 | **De manual** para el orden de servicio. **Estimado** para la trayectoria exacta. Con el porta como referencia, acercar la corona desde la salida y el solar desde el motor. El ángulo relativo es el desplazamiento axial multiplicado por la pendiente de hélice dividida por el radio primitivo, con el signo del constructor del diente. |

**Medido en el modelo.** El radio máximo del satélite es 18,479 mm y el radio interior mínimo de la pared es 59,964 mm. Para dejar paso por el centro se necesita separar los centros al menos dos radios y conservar un radio hasta la pared. La ruta usa el punto medio de ese intervalo, 39,221 mm. El radio de trabajo es 34,246 mm. El movimiento temporal deja lugar al siguiente satélite sin mover sus ejes definitivos.

### Qué verifica el barrido

[La ruta](../od/montaje.js) alimenta tanto al visor como al [verificador](../od/verificar.mjs). Se comparan los triángulos de las subpiezas móviles con todas las ya presentes y entre sí cuando entran en grupo. Cada elemento empieza fuera del conjunto. Se conservan las posiciones de espera. En el paso 18 se ensaya una envolvente conservadora con el diámetro final y la longitud inicial de los extremos.

[El cálculo por intervalos](../od/recorrido.cpp) acota el desplazamiento durante cada tramo, incluidas las hélices. Usa cajas jerárquicas, ejes separadores y una cota del error de linealización del arco de r Δθ²/8. Subdivide los intervalos dudosos. Una penetración demostrada o una duda sin resolver impiden aceptar la ruta. Se admite el apoyo coplanario sin solapamiento. La detección de cruces conserva el criterio original de [cruces.hpp](../tests/cruces.hpp). El análisis numérico trabaja con superficies trianguladas del modelo. No evalúa deformaciones, acceso de herramientas ni la resistencia de las uniones.

| Resultado medido | Comprobaciones | Resultado |
|---|---:|---|
| Ruta propuesta | 189 | Sin cruces ni intervalos sin resolver |
| Desplazar el perno recto hacia ambos lados | 6 | Paso libre |
| Intentar extraer el perno con topes hacia ambos lados | 6 | Interferencia en las seis maniobras |
| Adelantar las arandelas traseras | 2 | Interferencia |
| Colocar el perno antes de centrar su satélite | 3 | Interferencia |
| Introducir corona o solar sin giro frente al 268 | 2 | Interferencia |

En el [CSV](od-montaje.csv), A y B son arandelas delantera y trasera. P indica el perno del satélite correspondiente. Los sufijos 0, 1 y 2 indican perno recto, retenido y envolvente de conformado. Las columnas de inicio y fin son desplazamientos relativos en mm. La fracción de cruce da una posición testigo del intervalo, sin medir la profundidad de penetración.

## Repetir el ensayo de giro

En **Contacto**, pulsa **Reiniciar**. **+ 0,05 ms** integra un paso. **Continuar** deja avanzar hasta 250 ms. La velocidad de reproducción sólo afecta al reloj visual. Sujeta o libera el solar, invierte el par y retira satélites para comparar las reacciones. La retirada es una configuración de ensayo desde el reposo. No representa una extracción de servicio.

El banco está aislado de los otros trenes y de la hidráulica. El par entra directamente al porta y la fijación del solar es un soporte de laboratorio. El número de marcha y las relaciones nominales no intervienen en el cálculo del movimiento. El visor de la transmisión conserva su animación general y la referencia 267 con la nueva geometría. Las trayectorias de montaje comprobadas se muestran en el banco OD.

## Contacto y dinámica

**Medido.** Los flancos corresponden a 24 dientes en el solar, 25 en cada satélite y 72 en la corona. Para cada pareja, el [barrido](../od/flancos.cpp) mantiene el porta como referencia, gira el miembro central un paso y busca por ambos lados la primera intersección con las caras helicoidales del satélite. Se registran 513 posiciones, incluyendo los extremos. El hueco inicial al girar el satélite 268 con los demás miembros fijos se extiende aproximadamente desde −0,4187° a +0,4187° frente al solar y desde −0,2496° a +0,2496° frente a la corona.

Se identifican triángulos candidatos por [proximidad](../od/vecinas.cpp) y [ejes separadores](../od/separacion.hpp). En ejecución, la tabla localiza las caras y aporta la pendiente local de la restricción. [superficies.js](../od/superficies.js) busca los vértices homólogos del diente que está girando y determina los límites activos mediante intersecciones segmento–triángulo y bisección. No se acumula el error angular de un diente al pasar al siguiente.

La [dinámica](../od/contacto.js) conserva un ángulo y una velocidad independientes para cada pieza. Sean u el ángulo del miembro central relativo al porta y v el del satélite también relativo al porta. Los dos límites medidos establecen inferior(u) ≤ v ≤ superior(u). Entre los límites no hay reacción. Al cerrarse el juego, el gradiente de la desigualdad distribuye impulsos de compresión entre satélite, miembro central y porta. La suma de sus momentos internos es cero. El freno de salida se opone al giro y puede sostener el reposo. El integrador por pasos de 50 µs corrige la linealización en la posición final. Willis se utiliza únicamente como comparación externa en las pruebas.

**Efecto de la corrección.** La estimación de masa de 267 pasó de 1,332 a 1,401 kg y la de inercia de 0,003234 a 0,003315 kg·m² al integrar las nuevas submallas con las mismas densidades. En el ensayo de solar libre, esa variación hizo visible una inconsistencia anterior. A 14,30 ms, el último impulso entre dientes invirtió la velocidad de la corona después de calcular el freno. El par de frenado aportaba 1,88 µW en ese paso. Ahora se recalcula el impulso de frenado a partir del momento de la corona después de cada barrido de contactos. Se repite la prueba en ambos sentidos, con el mismo paso, la misma capacidad de frenado y los mismos límites de error.

### Respuestas medidas del banco

Se actualizó el muñón del 267 para dar apoyo continuo a las 24 levas de la [rueda libre OD](armado-pistas.html). Su diámetro es estimado. Se recalcularon las inercias y los ensayos.

La [conexión de la corona 266 con la flecha 274](trenes.md) añade alojamientos al lado del cubo. Se recalcularon la masa, la inercia de la corona, los recorridos y la respuesta del banco OD. El dentado de trabajo frente a los satélites conserva los mismos triángulos.

Condiciones **estimadas** de ensayo de +1 N·m en 267, carga resistente máxima de 0,4 N·m en 266 y solar sujeto, partiendo del reposo. El tiempo y las velocidades de la tabla se **midieron en el modelo**.

| Satélites instalados | Primer contacto con 266 | Porta a 50 ms | Corona a 50 ms |
|---|---:|---:|---:|
| 268, 269 y 270 | 4,30 ms | 29,92 rpm | 39,74 rpm |
| 268 y 269 | 4,20 ms | 30,92 rpm | 41,07 rpm |
| Ninguno | Sin contacto | 140,18 rpm | 0,00 rpm |

En la configuración completa, el primer contacto con el solar ocurre a 5,00 ms. Los dos tiempos de inicio se repitieron con el par invertido y se invirtieron los sentidos de giro. La prueba contrasta el primer impulso con el paso en que el movimiento libre invadiría un flanco. La corona permanece inmóvil hasta recibir reacción.

Quitar un satélite conserva caminos redundantes. Cambian la inercia orbital, el momento propio disponible y el reparto de reacciones. Quitar todos los satélites elimina las seis vías de contacto. También se ensayó conservar las masas y retirar solo los contactos con la corona. En ese caso la salida tampoco arranca.

### Verificación independiente

[od-mallas.cpp](../tests/od-mallas.cpp) recibe los ángulos obtenidos, transforma las mallas completas y revisa las 15 parejas, sin consultar la tabla de contactos. Se usaron 24 poses por sentido, entre 0 y 250 ms. La prueba transversal original [cruces.hpp](../tests/cruces.hpp) conserva su margen de 0,0001 mm. En parejas dentadas se midieron distancias vértice–cara y arista–arista.

| Método de cálculo del movimiento | Poses | Comparaciones | Pares con cruce por pose, acumulados |
|---|---:|---:|---:|
| Revisión anterior con interpolación periódica | 48 | 720 | 89 |
| Cálculo directo en las caras candidatas del diente actual | 48 | 720 | 0 |

La primera versión del banco, previa al despiece del 267, introducía errores de interpolación y acumulaba la diferencia entre los extremos de cada paso. Se preserva [el CSV histórico](od-interpolacion.csv) como evidencia del fallo. En la versión final hubo 192 observaciones con carga. La separación máxima medida en esas observaciones fue de 1,95 × 10⁻⁶ mm o menos. Es un residuo numérico. La comprobación independiente es discreta y no certifica ausencia de contacto indeseado en cada instante. Las columnas de distancia vacías corresponden a parejas para las que solo se buscó cruce.

Como comprobación adicional se sustituyeron únicamente los triángulos del 267 en la geometría archivada de la auditoría y se reaplicaron sus 26 transformaciones de ensamble, incluido el reposo. Se comparó el porta con las otras 409 referencias en cada posición mediante el mismo criterio de cruces. Se detectaron cero cruces transversales. Esta comprobación no cubre la inserción del OD dentro de la carcasa.

## Datos y límites

- **Medido en el modelo** identifica coordenadas, recuentos y resultados reproducibles del visor. No se tomaron medidas de una 5R55E física.
- **De manual** se conserva la identificación de conjunto de la referencia ATSG p. 78 enlazada por el [inventario](../src/modelo3d.js). Los [catálogos de la revisión base](../README.md) son referencias visuales y de dentado. No hay plano de fabricación verificado para esta variante.
- **Estimado** incluye la escala de 71,24390244 mm/unidad, el módulo deducido de 37,1/26, la corrección de −0,5 del satélite, el ángulo de presión de 20° y la pendiente helicoidal de 0,22, heredados sin modificación. La [inercia](../od/inercia.mjs) se integra por tetraedros de las submallas. Se supusieron 8500 kg/m³ en detalles identificados como latón y 7850 kg/m³ en el resto. Las submallas pueden solaparse. No se ha pesado ni medido el conjunto.
- **Pendiente** quedan la holgura efectiva de pernos y cojinetes bajo carga, desplazamiento axial y empuje helicoidal, flexión, rozamiento entre flancos, lubricación, desgaste y capacidades máximas. La unión revoluta ideal centra los satélites sobre sus ejes. Los contactos son rígidos y normales. Con caminos redundantes, el reparto instantáneo es sensible a las facetas, la precisión y el orden del cálculo. Los momentos de cada flanco no sirven para dimensionar pernos.

## Reproducción

Desde la raíz del repositorio, con Node, las dependencias de `npm ci`, Chromium y g++ con C++17, las órdenes son independientes.

~~~bash
npm run build
npm run build:od
npm run montaje:od
npm run test:od
npm run inspeccion:od
npm run medir:od
~~~

La orden de montaje regenera el CSV de intervalos y contrapruebas. La compilación comprueba la huella y conserva el banco autónomo en `od.html`. Las pruebas vuelven a calcular el barrido, contrastan el CSV y verifican el inicio por contacto, cambio de sentido, ausencia de par, eliminación de satélites o de una vía, carga, cambio de paso, balance angular, energía e interfaz. La inspección escribe un CSV nuevo en una carpeta temporal. La última orden vuelve a medir el mapa geométrico completo desde las mallas y puede tardar varios minutos.

[ford]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Service%20and%20Repair/Automatic%20Transmission%20-%205R44E%20and%205R55E/Disassembly%20and%20Assembly%20of%20Subassemblies/Front%20Planetary%20Gears/
[pin]: https://charm.li/images/DM05Q313/ford20/527273623/
[libre]: https://charm.li/images/DM05Q313/ford20/527278145/
[ring]: https://charm.li/images/DM05Q313/ford20/527242839/
[mak]: https://maktrans.net/planetary-gear-with-ring-for-sensor-8-blades-overdrive-ford-a4ld-4r44e-4r55e-5r55e-since-1997-up-3-satellites-25-teeth-sun-gear-24-teeth-outer-oe-3710-mm-ring-gear-72-teeth-outer-oe-11550-mm-srd-3st25-25sl
[anterior]: https://github.com/SkContreras/5R55E-web/tree/77f527b5e40eba3446bfd1470fa125621b138782
[foto1]: https://maktrans.net/image/cache/catalog/easyphoto/35767/planetarnaya-peredacha-s-ventsem-pod-datchik-8-lopastey-overdrive-ford-a4ld-4r44e-4r55e-5r55e-s-1997-up-3-satellita-25-zubev-solnechnaya-shesternya-24-zuba-nar-37-10-mm-koltsevaya-shesternya-72-zuba-nar-115-50-mm-1-1000x1000.jpg
[foto2]: https://maktrans.net/image/cache/catalog/easyphoto/35767/planetarnaya-peredacha-s-ventsem-pod-datchik-8-lopastey-overdrive-ford-a4ld-4r44e-4r55e-5r55e-s-1997-up-3-satellita-25-zubev-solnechnaya-shesternya-24-zuba-nar-37-10-mm-koltsevaya-shesternya-72-zuba-nar-115-50-mm-2-1000x1000.jpg
[foto3]: https://maktrans.net/image/cache/catalog/easyphoto/35767/planetarnaya-peredacha-s-ventsem-pod-datchik-8-lopastey-overdrive-ford-a4ld-4r44e-4r55e-5r55e-s-1997-up-3-satellita-25-zubev-solnechnaya-shesternya-24-zuba-nar-37-10-mm-koltsevaya-shesternya-72-zuba-nar-115-50-mm-3-1000x1000.jpg
[atsg78]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=78
[atsg80]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=80
[atsg81]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=81

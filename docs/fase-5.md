# Fase 5 · Cinemática y convertidor de la 5R55E

[Descargar el visor autónomo](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-5/fase-5.html) · [Ver D2 → D3 → D4 y el bloqueo](5R55E-cinematica.mp4) · [Ver los actuadores](fase-4.md) · [Consultar la hidráulica](fase-1.md#camaras)

## Cómo comprobar qué determina la salida

Abre `fase-5.html` sin conexión. El visor comienza al final del cambio D3 → D4. Pulsa **Repetir** para ver cómo el solar común empieza a girar cuando el embrague directo toma la carga de la banda intermedia. Las cifras indican rpm con signo. El dibujo gira a 1/85 de esas velocidades para poder seguir las marcas. La línea discontinua representa la salida y la continua, la turbina.

![Trenes y convertidor durante el relevo de las bandas OD e intermedia](fase-5.jpg)

| Prueba | Resultado esperado con el ajuste inicial |
| --- | --- |
| Selecciona D2 y espera al final del cambio | La banda OD bloquea su solar. La salida gira a 854 rpm con turbina a 1584 rpm. |
| Desactiva SSC sin cambiar la orden D2 | OSR recupera presión y libera OD. La salida baja a 640 rpm. La relación calculada pasa de 1,855 a 2,474. |
| Pulsa Restablecer | La orden de solenoides vuelve a aplicar OD. |
| Selecciona D4, espera y pulsa Aplicar TCC | Con 1800 rpm de motor y 12 % de deslizamiento abierto, la turbina pasa de 1584 a 1800 rpm. La salida la sigue. La relación del tren sigue siendo 1. |
| Suelta el TCC y sube Desliz. al 100 % | El impulsor sigue girando, la turbina se cala y la salida se detiene. |
| Vuelve al 12 % y selecciona R | El solar común gira hacia delante, el porta de baja se detiene y la salida gira a −750 rpm. |
| Selecciona N y luego P | En ambos casos se representa el vehículo detenido. En P la uña fija mecánicamente la salida. |

Arrastra la línea de tiempo para pausar la transición. Alterna **Tren + TCC**, **Actuadores**, **Circuito 3D** y **Rutas** para estudiar el mismo instante. La franja violeta identifica el traslape. En los cortes puedes seleccionar el pistón del convertidor y leer CDC/MOD y CC/BP.

## Qué resuelve el modelo

La marcha seleccionada inicializa la palanca y los mandos eléctricos. El [grafo](../src/circuito.js) calcula las presiones de destino y [los actuadores](../src/actuadores.js) aportan carrera y carga instantáneas. El [cálculo cinemático](../src/potencia.js) recibe estos estados, la condición de estacionamiento, las rpm del motor, el deslizamiento abierto y la disponibilidad de aceite. Su interfaz no recibe un número de marcha.

Un pistón empieza a transmitir cuando ha cerrado el juego y queda fuerza positiva en el tope. En el tren OD, el porta recibe la turbina y la corona mueve el eje central. La banda OD retiene el solar y el embrague de retención lo vincula a la entrada. En tracción, la rueda libre mantiene el enlace directo cuando corresponde.

En los trenes principales, el solar delantero y el trasero comparten velocidad. La salida une el porta de avance y la corona de baja. Con `S`, `R` y `P` dientes del solar, corona y satélite, y `s`, `r`, `p`, `c` sus velocidades y la del porta, se conservan en cada instante

- `S (s − c) + R (r − c) = 0` para Willis.
- `S (s − c) + P (p − c) = 0` para el giro propio del satélite.

Las dos incógnitas independientes del conjunto principal son la salida y el solar común. Avance conecta la corona delantera al eje central. Directa vincula el solar común a ese eje. La banda intermedia fija ese solar. La banda de baja sujeta el porta trasero. La rueda libre trasera evita el retroceso del porta en tracción. El visor indica las ruedas libres necesarias para sostener la solución. Si hay un apoyo redundante por retención o baja, no calcula el reparto de fuerza entre ambos apoyos.

### Resultados en régimen estable

| Condición | Elementos hidráulicos con carga, sin TCC | Relación turbina / salida | Láminas Ford |
| --- | --- | ---: | --- |
| P y N | Ninguno | — | [97][ref-F97] |
| R | Directa y banda de baja | −2,111 | [103][ref-F103] |
| D1 | Avance | 2,474 | [109][ref-F109] |
| D2 | Avance y OD | 1,855 | [113][ref-F113] |
| D3 | Avance e intermedia | 1,474 | [119][ref-F119] |
| D4 | Avance y directa | 1,000 | [125][ref-F125] |
| D5 | Avance, directa y OD | 0,750 | [131][ref-F131] |
| M2 | Avance, retención e intermedia | 1,474 | [137][ref-F137] |
| M1 | Avance, retención y baja | 2,474 | [143][ref-F143] |

Las láminas documentan los estados hidráulicos. Los valores numéricos de la columna de relación proceden del [dentado del ensamble](../src/datos.js), con 24/25/72 dientes en OD y 27/15/57 en cada conjunto principal, en orden solar/satélite/corona. Los dibujos y el ensamble comparten el [perfil de evolvente](../src/perfil.js). C1–C4 conservan las [salvedades sobre sobremarcha cancelada](fase-1.md#cancelada). El cálculo considera tracción y vehículo detenido cuando falta una reacción. Queda fuera el arrastre desde las ruedas en retención.

### Deslizamiento y convertidor

![TCC con carga parcial y diferencia de giro entre motor y turbina](fase-5-tcc.jpg)

El impulsor sigue la cubierta y el motor. Con aceite disponible la turbina gira a `rpm_motor × [1 − deslizamiento_abierto × (1 − bloqueo)]`. La orden TCC mueve la hidráulica de [aplicación y liberación](fase-1.md#convertidor). Una orden eléctrica por sí sola no sincroniza los ejes. El bloqueo depende de la carga positiva del pistón. La franja verde del convertidor indica esa fracción.

- El modelo de estudio alcanza bloqueo completo con 24 psi equivalentes de carga residual. Con 12 psi utiliza la mitad del deslizamiento abierto.
- El estator se mantiene fijo hasta una relación turbina/impulsor de 0,85. Después se deja girar progresivamente hasta la velocidad de la cubierta. La multiplicación orientativa cae de 2 a 1 y se reduce al cargar el TCC.
- Para los demás elementos se normaliza la carga respecto al mayor valor entre 48 psi equivalentes y el 85 % de la carga de avance. Los contactos plenos imponen igualdades exactas. Los contactos parciales aportan restricciones ponderadas por `k / (1 − k)`, con `k` la fracción de acople. Durante el relevo de intermedia y directa disminuye el peso de la referencia del porta libre.
- Si las restricciones rígidas impiden el giro, se señala la incompatibilidad y se detiene la turbina. Si hay contactos parciales, el indicador puede mostrar **Variable**. La gráfica conserva las rpm instantáneas.

Los umbrales, la multiplicación y la transición de velocidad son hipótesis de visualización. Faltan curvas de banco, par de motor, capacidad de los embragues, inercia del vehículo y mapas del convertidor y del PCM. Las rpm de motor son una entrada prescrita. Con el motor parado la alimentación cae a cero. Con el motor encendido el grafo conserva el ajuste de presión de bomba de fase 2. Este modelo no predice par, temperatura, desgaste ni tiempos reales de cambio.

## Ensamble 3D y pruebas

En `index.html` abre **Simulación → Solo trenes**. El ensamble R5 conserva su modelo de siete cámaras y su llenado con descarga previa. Convierte la presión por encima de 38 psi en carga residual. Comparte con el visor de fase 5 el cálculo de Willis y el convertidor. La animación, las lecturas y los clips de marcha del GLB usan las velocidades resueltas. Los clips exportados representan estados estables. La fase 5 usa las once presiones de cámara de la Ranger 2001 y permite examinar el traslape de la fase 4.

Para reproducir la compilación usa `npm ci`, `npm run build` y `npm run build:flujo`. Las pruebas de navegador usan Playwright con Chromium.

- `npm run test:potencia` verifica las ecuaciones, los 196 pares de órdenes, el sentido de giro, el TCC, los contactos simultáneos, el cambio de SSC con D2 seleccionada y el visor sin conexión.
- `npm test` verifica el ensamble, el grafo y la hidráulica de R5. Incluye una prueba que conserva la orden de segunda con la alimentación OD anulada.
- `npm run test:actuadores` y `npm run test:flujo` comprueban el movimiento, los recorridos y la navegación desde la réplica.


[ref-F103]: https://charm.li/images/DM05Q313/ford20/543824342/
[ref-F109]: https://charm.li/images/DM05Q313/ford20/545261798/
[ref-F113]: https://charm.li/images/DM05Q313/ford20/545960108/
[ref-F119]: https://charm.li/images/DM05Q313/ford20/547356872/
[ref-F125]: https://charm.li/images/DM05Q313/ford20/548761409/
[ref-F131]: https://charm.li/images/DM05Q313/ford20/550179807/
[ref-F137]: https://charm.li/images/DM05Q313/ford20/551694924/
[ref-F143]: https://charm.li/images/DM05Q313/ford20/553261441/
[ref-F97]: https://charm.li/images/DM05Q313/ford20/542428360/

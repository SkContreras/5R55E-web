# Fase 4 · Actuadores progresivos y traslape

[Descargar el visor autónomo](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-4/fase-4.html) · [Ver tres cambios en video](5R55E-actuadores.mp4) · [Cámaras por marcha](fase-1.md#camaras) · [Grafo hidráulico](fase-2.md)

## Observar el cambio de tercera a cuarta

Abre `fase-4.html` sin conexión. El visor se detiene en D3 → D4, mientras el embrague directo cierra su holgura y la banda intermedia conserva carga. Selecciona **0,5×** y pulsa **Repetir** para ver la transferencia completa.

![Corte del servo intermedio y del embrague directo en el cambio D3 a D4](fase-4.jpg)

1. En el corte izquierdo observa cómo aumenta la presión de liberación ISR aunque ISA siga alimentada. Disminuye la carga en la banda. El resorte se extiende al volver el pistón. La palanca gira sobre su eje, retrocede el puntal y se abre el juego entre el forro y el tambor.
2. En el corte derecho, la presión DIR vence la precarga. El pistón avanza, comprime los resortes y empuja primero el disco más cercano. Cada disco comienza a desplazarse cuando se agota el juego anterior. El plato de reacción permanece fijo.
3. Arrastra el cursor hasta **0,925 s**. En el ajuste inicial, ambos elementos transmiten carga parcial. El embrague de avance permanece aplicado durante el cambio. Alterna **Carga** y **Carrera** para comprobar que alcanzar el tope y acumular carga son eventos diferentes.
4. Cambia el porcentaje de **Traslape de carga** y compara la franja violeta. Con 0 % el elemento saliente pierde su carga justo cuando el entrante cierra la holgura. El intervalo se calcula para el cambio completo aunque selecciones otros elementos para los cortes.
5. Pulsa **3D** y arrastra cada conjunto por separado. Usa la rueda para ampliar y haz doble clic para centrar. Los modelos tienen sectores abiertos y holguras ampliadas. La geometría representa la cadena de movimiento sin escala de fabricación.

![Conjuntos giratorios en tres dimensiones](fase-4-3d.jpg)

**Ver otro cambio** inicia un ejemplo desde la marcha estabilizada. Los botones de marcha toman como punto de partida las presiones actuales. Un asterisco junto a la transición indica que la orden anterior se interrumpió. **Secuencia** sube y baja por D1–D5 o C1–C4. **Circuito 3D** y **Recorridos** conservan el mismo reloj y los mandos. En Recorridos, las rutas indican la conexión solicitada y la lectura de una cámara indica su presión instantánea.

## Aplicación, liberación y traslape

La tabla describe los estados de los elementos hidráulicos sin bloqueo TCC. Las columnas de salida y entrada se intercambian al invertir el sentido del cambio. En los cambios sin relevo entre dos actuadores se indica **sin relevo de carga**. Las ruedas libres son pasivas y quedan fuera del cálculo de presión y traslape.

| Cambio | Sale | Entra | Se mantiene | Fuentes de los estados |
| --- | --- | --- | --- | --- |
| D1 → D2 | — | Banda OD | Avance | Ford [109][ref-F109] y [113][ref-F113] |
| D2 → D3 | Banda OD | Banda intermedia | Avance | Ford [113][ref-F113] y [119][ref-F119] |
| D3 → D4 | Banda intermedia | Directo | Avance | Ford [119][ref-F119] y [125][ref-F125] |
| D4 → D5 | — | Banda OD | Avance y directo | Ford [125][ref-F125] y [131][ref-F131] |
| M1 → M2 | Banda de baja y reversa | Banda intermedia | Avance y retención | Ford [143][ref-F143] y [137][ref-F137] |
| N → R | — | Directo y banda de baja y reversa | — | Ford [97][ref-F97] y [103][ref-F103] |
| N → D1 | — | Avance | — | Ford [97][ref-F97] y [109][ref-F109] |
| C1 → C2 | — | Banda OD | Avance | Reconstrucción con [tabla de aplicación][ref-B] y [fase 1.1](fase-1.md#cancelada) |
| C2 → C3 | Banda OD | Banda intermedia y, si SSD está activo, retención | Avance | Reconstrucción con [tabla de aplicación][ref-B] y [retención][ref-CCL] |
| C3 → C4 | Banda intermedia | Directo | Avance y retención si ya estaba aplicada | Reconstrucción con [tabla de aplicación][ref-B] y [retención][ref-CCL] |

En el servo de baja y reversa la varilla empuja directamente la oreja de la banda. Los servos OD e intermedio emplean palanca y puntal. La demostración sigue la [configuración de piezas de la revisión 5](../src/modelo3d.js), que incluye 6 pares de avance, 5 de directa y 2 de retención. El bloqueo del convertidor muestra una sola cara de fricción. Para estudiarlo, selecciona D4 y aumenta la demanda TCC. El [circuito del convertidor](fase-1.md#convertidor) invierte el diferencial entre CDC/MOD y CC/BP.

## Cómo se calculan las posiciones

El [modelo de fase 4](../src/actuadores.js) recibe las presiones de las once cámaras. El [grafo](../src/circuito.js) determina las conexiones y el [equilibrio de cada pieza](../src/equilibrio.js) convierte presión en carrera. Se aplica el mismo factor de interpolación a las dos caras de un pistón. Así se conserva el efecto de las áreas opuestas incluso cuando las dos caras tienen presión.

| Elemento | Acción hidráulica equivalente del modelo | Referencia de las cámaras |
| --- | --- | --- |
| Avance, directo, retención | FWD, DIR, CCL | Ford [Det08][ref-Det08], [Det11][ref-Det11], [Det13][ref-Det13] |
| Servo OD | OSA − 1,2 × OSR | Ford [Det09][ref-Det09] |
| Servo intermedio | ISA − 1,2 × ISR | Ford [Det10][ref-Det10] y [Det11][ref-Det11] |
| Baja y reversa | CR/R/1 − 0,4 × D_SERVO | Ford [Det07][ref-Det07] y [Det14][ref-Det14] |
| TCC | CDC/MOD − CC/BP | Ford [Det06][ref-Det06] |

- La carrera normalizada es `x = limitar((acción − 6) / 22, 0, 1)`. La reacción del resorte equivale a `6 + 22x` psi sobre el área de referencia. El TCC usa un resorte equivalente en el cálculo.
- La carga es la reacción positiva en el tope de aplicación. Se expresa como porcentaje del máximo de cada elemento durante el cambio. Dos curvas al 50 % pueden representar fuerzas distintas. El visor no calcula el par transmitido ni la energía de deslizamiento.
- El juego total del paquete es `1 − x`. En los servos laterales el recorrido de la oreja se deduce del giro de la palanca, de la longitud fija del puntal y de la guía de la banda. Las vistas de [corte](../fase4/cortes.js) y [3D](../fase4/modelos.js) reciben la misma posición.
- El reloj de estudio dura **1,85 s**. Las presiones se interpolan suavemente entre los hitos de precarga, contacto y carga. En un relevo con el ajuste inicial de **12 %**, la carga entrante comienza al 44 % y la saliente termina al 56 %. La duración común es **0,222 s**. El control admite de 0 a 30 %. Para una orden directa entre reversa y avance se separan descarga y aplicación.
- Al cortar la bomba, las presiones de las cámaras descienden hacia cero. Si la presión queda entre precarga y tope, el pistón se estabiliza en una posición intermedia sin transmitir carga. Para probarlo, selecciona R, abre **Presión de bomba y temperatura** y limita la bomba a 10 psi. En el modelo, la banda de baja y reversa queda con un 18 % de carrera y sin carga.

**Límites de verificación.** Ford documenta las alimentaciones estables. [ATSG, p. 27][ref-A27] describe modulación en 2–3, 3–2 y 5–4. Quedan pendientes las curvas temporales de la unidad, el pulso SSD, las áreas, la rigidez, las holguras y el traslape medido. Los valores de estudio y la geometría ampliada son hipótesis. La interpolación entre equilibrios no resuelve el caudal transitorio ni las fugas. No debe usarse para calibrar una transmisión, ajustar bandas ni validar una reparación.

## Compilación y pruebas

`npm run build:flujo` genera `fase-3.html`, `fase-4.html` y `cuerpo-valvulas.html`. La entrada de fase 3 abre el circuito y la de fase 4 abre los actuadores. El despiece R5 de `index.html` conserva su simulación propia.

- `npm run test:actuadores` comprueba los 196 pares de estados, la carrera parcial, el retorno, la continuidad al interrumpir una orden, la longitud de las articulaciones y el traslape. Playwright comprueba los mandos, el reloj, el modo 3D y los anchos móviles sin red.
- `npm run test:flujo` verifica el circuito, el trazado, la réplica y la navegación desde el cuerpo de válvulas.
- `npm test` ejecuta los controles de la revisión 5 y del grafo.


[ref-A27]: https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=27
[ref-B]: https://charm.li/images/DM05Q313/ford20/572720585/
[ref-CCL]: https://charm.li/Ford/2001/Ranger%202WD%20V6-4.0L%20VIN%20E/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/5R44E%20and%205R55E%20Automatic%20Transmission/Apply%20Components/Clutch-Coast/
[ref-Det06]: https://charm.li/images/DM05Q313/ford20/539787688/
[ref-Det07]: https://charm.li/images/DM05Q313/ford20/540012725/
[ref-Det08]: https://charm.li/images/DM05Q313/ford20/540323658/
[ref-Det09]: https://charm.li/images/DM05Q313/ford20/540555107/
[ref-Det10]: https://charm.li/images/DM05Q313/ford20/540748873/
[ref-Det11]: https://charm.li/images/DM05Q313/ford20/540909481/
[ref-Det13]: https://charm.li/images/DM05Q313/ford20/541337808/
[ref-Det14]: https://charm.li/images/DM05Q313/ford20/541535414/
[ref-F103]: https://charm.li/images/DM05Q313/ford20/543824342/
[ref-F109]: https://charm.li/images/DM05Q313/ford20/545261798/
[ref-F113]: https://charm.li/images/DM05Q313/ford20/545960108/
[ref-F119]: https://charm.li/images/DM05Q313/ford20/547356872/
[ref-F125]: https://charm.li/images/DM05Q313/ford20/548761409/
[ref-F131]: https://charm.li/images/DM05Q313/ford20/550179807/
[ref-F137]: https://charm.li/images/DM05Q313/ford20/551694924/
[ref-F143]: https://charm.li/images/DM05Q313/ford20/553261441/
[ref-F97]: https://charm.li/images/DM05Q313/ford20/542428360/

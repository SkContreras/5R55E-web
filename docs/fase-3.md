# Fase 3 · Flujo hidráulico en tres dimensiones

[Descargar el visor](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-4/fase-3.html) · [Ver el video](5R55E-flujo.mp4) · [Consultar el grafo](fase-2.md) · [Fotografías y geometría](replica.md)

Guarda `fase-3.html` en el equipo y ábrelo en un navegador con WebGL 2. También puedes abrir `cuerpo-valvulas.html` y pulsar **Flujo 3D**. Los dos archivos funcionan sin red. En **Actuadores** puedes [examinar las carreras y el traslape](fase-4.md). El visor de despiece de la transmisión completa conserva su simulación R5.

![Circuito de la 5R55E en segunda con los solenoides SSA y SSC activados](fase-3.jpg)

## Pruebas para recorrer el circuito

| Acción | Qué observar | Referencia |
| --- | --- | --- |
| Selecciona D1 y luego D2 con el carrete 1–2 / 4–5 a la vista | En D1 hay presión en ambas caras del servo delantero. En D2, SSC mueve el carrete y OSR descarga al escape. OSA sigue alimentada y se aplica la banda OD. | [Fase 1.1, cámaras](fase-1.md#camaras) y [pilotos](fase-1.md#alimentacion) |
| Selecciona D4 y sube TCC de 0 a 100 % | La moduladora invierte el sentido de circulación entre CC/BP y CDC/MOD. Observa las partículas violetas en la rueda de la derecha. | [Convertidor](fase-1.md#convertidor) |
| En Circuito 3D, despliega la presión de bomba y la temperatura. Cambia de 90 a 15 °C | En el ensayo caliente la lubricación se alimenta desde FRIO. En el frío, el termostato abre la derivación BYPASS. | [Modelo térmico de fase 2](fase-2.md#hipótesis-y-límites) |
| Apaga la bomba | La línea queda a cero, los pistones quedan libres y desaparecen las partículas. Una bobina eléctrica puede seguir accionada. | [Equilibrio](fase-2.md#balance-de-cada-pieza-móvil) |
| Activa O/D OFF y selecciona C3 | Compara los dos estados de SSD y la alimentación de CCL. La duración real del pulso es desconocida. | [Sobremarcha cancelada](fase-1.md#cancelada) |

**Secuencia** recorre D1–D5 o C1–C4 con sobremarcha cancelada. Se usan las [órdenes de ensayo](../src/ordenes.js) de la fase 2. Al cambiar de marcha se cargan las órdenes de esa marcha. M2 y M1 corresponden a posiciones físicas de palanca. En ensayo manual, la marcha marcada es el punto de partida. Los solenoides, la presión de bomba y la temperatura determinan la respuesta calculada.

**Recorridos** permite elegir un puerto y ver una ruta alimentada desde el cárter, con la presión calculada en el extremo. Si varias ramas alimentan un puerto, se muestra una de las rutas más cortas. Un asterisco identifica conexiones inferidas en el grafo. Los retornos no se emplean como atajos para reconstruir la alimentación.

[Vista en planta y recorrido de OSA](fase-3-recorrido.jpg) · [Vista en móvil](fase-3-movil.jpg)

## Qué representan los colores y el movimiento

| Familia | Color | Uso en el dibujo |
| --- | --- | --- |
| Línea | Rojo coral | Bomba, presión regulada, distribución y alimentación de los actuadores |
| Solenoide | Ámbar | Alimentación regulada, EPC, señales de pilotaje y control del TCC |
| Convertidor | Violeta | Carga, circulación reversible, enfriador y derivación |
| Lubricación | Verde turquesa | Extensión, distribución de lubricación, apoyos y buje |
| Retorno | Azul | Descarga, recirculación a aspiración y tramo de baja presión del cárter al filtro |

Pulsa un color para aislarlo y vuelve a pulsarlo para recuperar la vista completa. El color identifica la función del conducto. La lectura numérica expresa presión en psi. Una boca gris puede quedar sin alimentación. El cruce visual de dos tubos a distinta altura no crea una unión.

- Los puntos blancos siguen los pasos abiertos del [grafo](../src/circuito.js). La circulación sostenida requiere una rama alimentada que conduzca al retorno o al circuito del convertidor. El tramo de aspiración se muestra cuando la bomba funciona.
- Los aumentos de presión se indican con un pulso de llenado. Al abrir el escape de un puerto que tenía presión, se muestra una descarga breve. El aceite en equilibrio conserva el color y la flecha de alimentación, sin partículas continuas. Al cortar la bomba se detiene la animación hidráulica.
- El visor toma la carrera de cada mecanismo de [resolverCircuito](../src/equilibrio.js). Incluye reguladoras, válvulas, solenoides y el distribuidor manual. Pulsa un mecanismo visible o elige uno de los 26 en la lista para localizarlo y ampliar su corte. El porcentaje muestra la carrera interpolada. El valor de resorte corresponde al equilibrio final, expresado como fuerza por área de referencia.
- La palanca y los mandos eléctricos definen las condiciones de entrada. La lista de elementos aplicados y las presiones cambian al nuevo equilibrio al seleccionar una orden. Para facilitar la lectura, el desplazamiento se dibuja durante 0,85 s, el llenado o vaciado durante 1,85 s y la secuencia cambia de orden cada 3,7 s a velocidad 1×. Son tiempos de visualización elegidos para esta versión.
- Puedes pausar, cambiar la velocidad, girar, acercar y ocultar la fundición. Si cambias una condición en pausa, se dibuja directamente el nuevo equilibrio.

## Alcance físico

El [trazado](../fase3/trazado.js) ubica 64 puertos y representa 98 pasos dirigidos sobre la cara abierta de la réplica. Los solenoides se referencian a las posiciones del [modelo](../replica/modelo.js). Los demás puertos, las elevaciones, los ejes de los carretes y los codos forman un esquema funcional. La rueda a la derecha señala el convertidor externo y aparece desplazada para poder ver el recorrido. Los resortes y el corte del inspector son representativos.

No se ha medido la geometría de los taladros internos. El modelo cuasiestático no determina el caudal, la velocidad del aceite, los retardos hidráulicos, la corriente PWM ni las fugas. La velocidad y cantidad de partículas dependen de la animación y la longitud dibujada. No utilizar estos valores para mecanizar o ajustar una transmisión.

## Compilación y pruebas

Con Node 24, instala las dependencias y ejecuta desde la raíz del repositorio los siguientes comandos.

```sh
npm ci
npm run build:flujo
npm run test:flujo
```

El primer visor se compila desde [fase3](../fase3/) y después se incluye en el de la réplica. Las pruebas de navegador usan Playwright y Chromium. Si no hay Chromium del sistema, usa `npx playwright install chromium` o define la ruta en `CHROMIUM`. Para guardar las tres capturas, define `PREVIEW` con la ruta de una carpeta existente.

Las [pruebas de datos](../tests/flujo.test.js) comprueban los extremos y el sentido de los recorridos, la inversión del TCC, el cambio D1–D2, el termostato y la parada de bomba. La [prueba en navegador](../tests/visor-flujo.cjs) verifica el desplazamiento intermedio y final del carrete, la pausa, los controles, los filtros, la secuencia, la vista móvil y el acceso desde la réplica.

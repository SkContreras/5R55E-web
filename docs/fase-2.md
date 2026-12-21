# Fase 2 · Grafo hidráulico de la 5R55E

[Datos del circuito en JSON](circuito.json) · [Topología](../src/circuito.js) · [Cálculo de equilibrio](../src/equilibrio.js) · [Pruebas](../tests/circuito.test.js)

El circuito representa la aplicación Ranger 2001 4.0 SOHC 4×2 estudiada en la [fase 1.1](fase-1.md). La palanca, las seis señales, la presión disponible y la temperatura son las entradas. La posición de cada carrete determina qué pasos se comunican. El resultado incluye la presión de cada puerto, los pasos abiertos, los balances de fuerza y la carrera de los pistones.

El modelo es **cuasiestático y sin calibración de banco**. Los valores calculados son ejemplos para estudiar comunicaciones y oposición de fuerzas. El visor de revisión 5 continúa utilizando su modelo anterior.

## Probar un recorrido

Desde la raíz, con Node.js 20 o posterior, estos comandos funcionan sin navegador ni dependencias externas.

```sh
node scripts/circuito.mjs D2 OSA
node scripts/circuito.mjs D4 ISR
node scripts/circuito.mjs R DIR
node scripts/circuito.mjs M1 CR/R/1
node scripts/circuito.mjs C3 CCL
node --test tests/circuito.test.js
```

Sin puerto, se muestran todas las cámaras. Se admiten P, R, N, D1–D5, C1–C4, M2 y M1. El nombre del estado selecciona las [órdenes de ensayo](fase-1.md#mando) en el script. El cálculo recibe solamente la palanca física y las condiciones de entrada. M2 representa la posición 2 con relación de tercera.

### Ejemplo · de primera a segunda

En ambas marchas hay presión en OSA. La diferencia decisiva está en OSR. En primera recibe línea y mantiene la banda libre. En segunda, SSC pilota el carrete compartido 1–2 / 4–5, corta la alimentación de OSR y abre el escape. Al desaparecer la fuerza contraria, el pistón de OD se desplaza. Véanse [Ford 109 y 113, detalles 04 y 09](fase-1.md#fuentes).

```mermaid
flowchart LR
  L[Línea] --> M[Manual en D] --> F[Moduladora de avance]
  F --> V34[3–4] --> V23[2–3] --> LC[Limitadora] --> O[Orificio] --> OSA
  L --> RS[Reguladora de solenoides] --> SOL2 --> SSC
  SSC -. piloto .-> V12[1–2 / 4–5]
  L --> V12
  V12 -->|D1| OSR
  OSR -->|D2 por 1–2 / 4–5| ESC[Escape]
  OSA -->|aplica| OD[Servo delantero]
  OSR -->|libera| OD
```

## Usar la red desde JavaScript

```js
import { crearCircuito } from "./src/circuito.js";
import { resolverCircuito, recorrido } from "./src/equilibrio.js";

const red = crearCircuito();
const entrada = {
  palanca: "D", bombaPsi: 350, temperaturaC: 90,
  solenoides: { SSA: 1, SSB: 0, SSC: 1, SSD: 0, EPC: 0.32, TCC: 0 },
};
const segunda = resolverCircuito(red, entrada);
console.log(segunda.aplicados);           // ["fwd", "od"]
console.log(segunda.estados.v12_45);      // carrera, piloto, resorte y posición
console.log(recorrido(segunda, "OSA"));   // pasos desde el cárter
console.log(segunda.estados.accFWD.volumenMl);

// Misma orden, con el orificio del servo delantero obstruido.
red.componentes.oOSA.areaMm2 = 0;
console.log(resolverCircuito(red, entrada).aplicados); // ["fwd"]
```

Cada llamada a `crearCircuito()` genera datos independientes. También se puede pasar a `resolverCircuito` el objeto obtenido con `JSON.parse` del archivo exportado. El cálculo no modifica el grafo. Para repetir el ensayo con otro muelle, cambie, por ejemplo, `red.componentes.v12_45.resorte.precarga` en otra copia.

| Entrada | Significado |
| --- | --- |
| palanca | P, R, N, D, M2 o M1. El pulsador TCS cambia la estrategia eléctrica y mantiene la manual en D. |
| bombaPsi | Presión máxima disponible antes de regular, en psi. Cero representa la bomba parada. El ejemplo usa un límite de 350 psi. |
| SSA, SSB, SSC, SSD | Mando normalizado de las bobinas. Use 0 y 1 para las órdenes estables. Los valores intermedios permiten explorar la fuerza de pilotaje. |
| EPC | Demanda normalizada de presión entre 0 y 1. El ejemplo usa 0.52 en R, 0.22 en N y 0.32 como valor genérico en el resto. P sigue sin especificación propia. |
| TCC | Demanda normalizada de bloqueo entre 0 y 1. En el script empieza liberado. Los porcentajes reales de PWM y las curvas de corriente están pendientes de medición. |
| temperaturaC | Entrada del bypass termostático en °C. Si se omite se usan 90 °C. |

## Cómo leer los datos

- **nodos** identifica puertos comunes de presión. Los puertos de aplicación, liberación y alimentación se conservan por separado. D_SERVO identifica el extremo de D/2/1 en el servo trasero.
- **pasos** contiene las aristas dirigidas. Cada paso indica desde, hasta, via, posicion, modo e inferido. La posición puede ser única, una lista de enclavamientos o un asterisco para comunicación permanente. Un componente puede gobernar varios pasos sin conectar entre sí todos sus puertos.
- **componentes** describe mecanismos y restricciones. Cada entrada de pilotos enlaza un puerto con una cara de carrete, pistón o acumulador. El signo indica el sentido de la fuerza. Estos enlaces transmiten fuerza y no mezclan aceite. Las bobinas se enlazan por el nombre de la señal.
- **fuentes** en el JSON contiene los enlaces de la fase 1.1 que utiliza cada pieza. Las claves F y A indican páginas impresas. Los detalles Det remiten a imágenes sin folio. Las fuentes describen la función y las rutas de referencia. Los parámetros de fuerza y las hipótesis del cálculo son ilustrativos.
- **abiertos** informa de comunicaciones habilitadas, incluso si aún no reciben presión. **recorrido** devuelve una ruta de alimentación más corta. Una lista vacía indica que el destino no tiene alimentación en ese estado. Puede haber otras ramas paralelas, como las de ISR.

### Balance de cada pieza móvil

Se dividen las fuerzas por un área de referencia. El término de presión de cada cara es su presión en psi multiplicada por el área relativa con signo. La carrera normalizada va de 0 a 1.

```text
mando = suma(presión × área relativa) + bobina + término térmico
resorte = precarga + rigidez × carrera
carrete o pistón: carrera = limitar((mando − precarga) / rigidez, 0, 1)
reguladora: carrera = limitar((entrada + mando − precarga) / (entrada + rigidez), 0, 1)
reguladora: salida = entrada × (1 − carrera)
```

La reguladora equilibra la reacción de salida con el resorte. En un carrete de cambio, la carrera cruza un umbral para abrir o cerrar pasos. Un solenoide puede cambiar de posición con corriente aun sin presión de pilotaje. Con la bomba detenida ningún pistón hidráulico queda aplicado. En los topes puede quedar fuerza residual.

La manual responde al varillaje. Las canicas A, C y E escogen la rama con mayor presión. En empate positivo se selecciona la izquierda para mantener aisladas las dos entradas. B responde al diferencial del paso paralelo al orificio de reversa. La selectora adicional se mantiene separada de las cuatro canicas. El termostato tiene una contribución térmica. Véanse [alimentación y pilotos](fase-1.md#alimentacion), [reversa](fase-1.md#reversa) y [manuales](fase-1.md#manuales).

En cada iteración se evalúan las piezas con el mismo conjunto de presiones y se recalculan los puertos desde cero. En una unión se conserva la mayor presión disponible y los retornos se toman a presión manométrica cero. El criterio de parada es una variación máxima de 0.0000001 psi. Tras 160 iteraciones sin equilibrio el cálculo informa de un error. Las iteraciones no representan tiempo físico.

## Hipótesis y límites

| Área | Tratamiento en la fase 2 |
| --- | --- |
| Válvulas | Se agrupan galerías que comparten presión. Las áreas, umbrales de apertura, precargas y rigideces son parámetros de estudio. La presión SOL2 pilota las válvulas de cambio mediante SSA–SSD. |
| Canicas y pasos | La orientación de B para descarga, la segunda entrada de la selectora, varios retornos y la alimentación de SOL1 se tratan como inferencias. La marca inferido señala conexiones reconstruidas. No certifica los demás tramos como geometría de fundición. |
| Sobremarcha cancelada | Los cuatro recorridos son [reconstrucciones](fase-1.md#cancelada). C3 se ensaya con SSD en 0 y 1. El segundo extremo permite CCL en equilibrio. La duración del pulso y la presión real alcanzada siguen abiertas. |
| Servo y retención | El área de liberación de OD e INT se supone mayor que la de aplicación. En M1 la fuerza de CR/R/1 domina sobre D_SERVO. Se comprueba el signo del resultado frente a las [tablas de cámaras](fase-1.md#camaras). |
| Acumuladores | accFWD y accISA representan capacidad elástica equivalente en paralelo. Su volumen de equilibrio es capacidad × carrera. La ubicación y los 4 ml de ejemplo no identifican piezas físicas confirmadas. No hay cálculo temporal de llenado. |
| Orificios | El área desconocida figura como null. Con área cero el paso se obstruye. A caudal estático nulo un paso abierto iguala presiones, independientemente del diámetro. |
| TCC, refrigeración y lubricación | Se invierte el sentido de circulación entre CC/BP y CDC/MOD. La fracción de presión de retorno, el umbral térmico y el efecto de R/1 son aproximaciones. Véase [convertidor](fase-1.md#convertidor). |
| Alcance físico | No se resuelven caudales, fugas, tiempos de llenado, presión atrapada, pulsos PWM ni transmisión de par. El cálculo no establece presiones de servicio para ajustar una caja. |

## Reproducibilidad

```sh
node scripts/circuito.mjs --json > docs/circuito.json
npm run test:circuito
npm test
```

El primer comando regenera el JSON a partir de los datos y sus referencias. La prueba compara el archivo completo, revisa las 125 celdas definidas de las 126 posibles, verifica bandas y embragues y prueba las 16 combinaciones eléctricas en las seis posiciones de palanca. La celda C3/CCL se conserva como incierta. La suite completa incluye la sincronización del HTML y las pruebas de ensamble e hidráulica de la revisión 5.

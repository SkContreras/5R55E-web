# Ford 5R55E · Etapa 4 del banco de contactos

El ensayo en Node incluye la palanca D, las entradas eléctricas, la hidráulica en equilibrio para cada mando fijo, actuadores, fricciones, trenes, carga de carretera y convertidor abierto. Las únicas secuencias admitidas por el ejecutor son 1000, 1010 y 1100 en orden SSA, SSB, SSC y SSD. Se identifica cada corrida por sus entradas. La referencia de comparación sólo se lee en tablas.mjs, después de integrar. Los nombres D1, D2 y D3 describen las pruebas solicitadas. No garantizan que haya engranado esa relación.

## Ejecución reproducible

Usar Node 24 desde la raíz. El ensayo numérico no requiere instalar paquetes. El contenedor de las mallas es trenes.html. La modificación de esta etapa no cambia ese archivo ni el visor. En el paquete de resultados, las tablas y las series están en datos. En una copia del repositorio se generan así, en un directorio nuevo cuya ruta no contenga espacios.

```sh
npm run test:acuna
node estacion/geometria.mjs
bash acuna/serie.sh repeticion | xargs -P 3 -n 6 node acuna/caso.mjs
node acuna/verificar.mjs repeticion --completo
node acuna/tablas.mjs repeticion
```

Para un solo caso, el primer argumento es el prefijo de dos archivos nuevos. Le siguen los cuatro bits, el modo, la escala de juego, el divisor del paso nominal y la prueba. El ejemplo sólo ejecuta 1010.

```sh
node acuna/caso.mjs ejemplo 1010 condicional 1 1 carretera
```

El control de energía usa el mismo instante de 1,4 s en las dos versiones. Los tres registros de etapa 3 en referencia.json son copias de la salida secante a 1 400 ms de estacion/pasos.mjs. El control de la etapa 4 cruza 5 250 rpm a los 1 438,50 ms, antes de la lectura histórica de 1 438,65 ms. No se prolongó la curva. El corte es el primer paso que cruza el límite, sin volver a evaluar el motor fuera de su dominio.

## Geometría de las ruedas libres

Las marcas 273 y 385 corresponden al despiece local. No son números de parte de Ford. Las dimensiones de la jaula no fijan el punto de contacto de cada leva. Los ángulos se miden desde la normal local de la pista. El modelo representa un elemento con dos fuerzas opuestas entre apoyos, sin momento de resorte en régimen de carga. Se supone centrado por el resorte en el instante inicial. No se ha medido la cinemática del resorte, el vuelco ni el arrastre en vacío.

| Origen | Magnitud | Uso en el cálculo |
|---|---|---|
| De manual o catálogo | 273, F77Z-7A089AB, 24 elementos, conjunto 71 × 55 × 16,6 mm, patín de 0,460 pulgadas en la versión plástica de 1997 en adelante | Longitud axial máxima de 11,684 mm en pruebas de geometría |
| De manual o catálogo | 385, 97GT-7E193AD, 26 elementos, conjunto 84 × 69 × 23 mm. Pista trasera interior 2,70 pulgadas en 4,0 L | Radio de 34,29 mm. Ancho individual pendiente |
| Medido en el modelo | Radios interiores anteriores de 27,485277 y 34,290001 mm y anchos 15,079390 y 20,893130 mm | La prueba control reproduce las dimensiones originales. La 385 conserva su ancho modelado como estimación en los demás escenarios |
| Estimado | Radios externos 35,5 y 42 mm por envolvente. Se supone reparto uniforme y toda la longitud efectiva | Ángulo del segundo apoyo, fuerzas normales y capacidad calculada |
| Estimado para esta caja | Ángulos interiores de 1,2 y 1,8 grados y frontera de 3 grados tomados de un diseño genérico | Escenarios numéricos. No describen una curva de ángulo contra altura de Ford |
| Estimado | μ de 0,10 y carga normal lineal de 50 N/mm de la etapa anterior | Adherencia y límite de los escenarios finitos. No son valores admisibles certificados |

Para cada leva, la recta entre los contactos tiene brazo d respecto del eje. En mm, d = ri sen(ai) = re sen(ae). La resultante P en N es 1000 |M| / (n d), con M en N·m. La reacción normal de cada pista es P cos(a) y la tangencial P sen(a). Se requiere tan(ai) y tan(ae) menores que μ. Una normal máxima q L por apoyo acota P por el menor de q L / cos(ai) y q L / cos(ae). Las dos fuerzas generan el mismo par alrededor del eje. En el sentido de giro libre no existe fuerza de compresión ni calor modelado. Los impulsos de choque se expresan aparte en N·m·s. Dividirlos por un paso elegido no daría el par físico máximo.

El perfil gráfico heredado se verifica con estacion/geometria.mjs sobre las 50 levas. Sus tangentes interiores de 0,27784 y 0,31558, y exteriores de 0,21187 y 0,25348, incumplen el cono con μ de 0,10. No se ha redibujado la leva ni calibrado el ángulo. Las referencias y el ancho de la jaula no permiten recuperar el radio local de las superficies, las excentricidades, ni la resistencia del acero y las pistas. Tampoco se dispone del ángulo real al aumentar la separación. Las pruebas con carga lineal acotada usan un deslizamiento de Coulomb saturado como hipótesis tras alcanzar el límite. No predicen fractura, indentación ni desgaste.

| Modo | Qué calcula |
|---|---|
| control | Fricción unilateral y capacidad de etapa 3, 49,735 y 93,135 N·m. Permite aislar el cambio numérico |
| ancho | Mismo límite μ n q L ri con el ancho documentado y el diámetro documentado de la pista trasera. Es una cota de fricción favorable para el área elegida |
| acotada-1.2, acotada-1.8, acotada-3 | Dos apoyos, prueba de acuñamiento y límite de carga normal de 50 N/mm en ambos. El valor 3 se evalúa como frontera, pues la patente establece menos de 3 grados en su zona de trabajo |
| condicional | Si todos los ángulos ensayados permiten acuñar, la proyección calcula la reacción unilateral ideal sin tope estructural. Si discrepan, se detiene. No da una capacidad física nueva. Sólo dimensiona la carga requerida |

La tabla de levas distingue los máximos continuos y las lecturas finales. Las fuerzas por ángulo en la prueba condicional se calculan para la misma reacción. La tangencia de ambos apoyos y su compresión son las hipótesis a verificar. La jaula y sus inercias se conservan del banco anterior.

## Contactos, trabajo y detección

- Medido en el modelo. Las inercias y los 40 juegos de estrías y almenas proceden del contenedor. La variación multiplica sólo el ancho angular de esas uniones alrededor de su centro. Los trenes delantero y trasero tienen 27, 15 y 57 dientes. El OD conserva 24, 25 y 72 y el desplazamiento de perfil del satélite de −0,5 módulos. Los 30 pares tienen recubrimiento transversal superior a 1 en el generador.
- Estimado. La evolvente transversal ideal reproduce la ley continua de src/perfil.js anterior al muestreo gráfico. Se conservan presión nominal de 20 grados, holgura de tallado 0,075 y factores de pie y punta 1,30 y 0,95. Se suponen centrados los huecos al armar. No se calculan flexión, rozamiento de diente, ruido ni errores de paso.
- Cada satélite conserva su inercia. Los dos flancos tienen huecos opuestos e independientes, con normal tangente a los círculos base. La distancia inicia en el semipaso base menos los semiespesores de trabajo. La velocidad normal se obtiene por los brazos base de cada rotor relativos al porta. Se resuelve la primera raíz de g + u t + a t²/2 para cada cierre. La ley no fija velocidades de árbol ni utiliza una media de relaciones.
- Los impactos se resuelven por impulso unilateral plástico, con restitución nula estimada. El cálculo independiente del trabajo impulsivo usa la velocidad relativa media antes y después. Las fuerzas entre eventos se proyectan con fricción limitada. Se integra el desplazamiento con velocidad media y aceleración constante en cada segmento. La factorización se reutiliza sólo si se verifican las desigualdades y los límites del conjunto activo. Se recalculan los multiplicadores en cada paso.
- Al acumularse impactos sin separación resoluble, se vuelve a resolver el tramo con resolución temporal derivada de la tolerancia angular y la aceleración máxima. El trabajo residual de las normales queda visible en trabajoNormal y normalAbsoluto. No se resta como calor. Tolerancias numéricas heredadas de 1e−9 rad/s, 1e−12 rad y 1e−6 J, con parada adicional ante penetración mayor de 1e−9 rad.
- El saldo de la caja es energía cinética de rotores y carga más calor de fricción menos trabajo de turbina y entorno. El residuo añade las pérdidas de impacto. La segunda comprobación incluye cambio de energía del motor, pérdida en el convertidor y trabajo del motor. Los dos balances se verifican durante toda la marcha. La convergencia de los choques no demuestra exactitud de la geometría.
- Se observan los dos lados de cada impacto y todos los extremos de tramo. Con aceleración constante, el cociente de dos velocidades lineales es monótono entre extremos mientras el denominador no cruza cero. La ventana se reinicia con cambio de signo, ejes detenidos o deslizamiento bajo carga en cualquier cara. Debe haber transmisión de par y la amplitud relativa de 100 ms debe ser inferior a 0,001. Una rueda en giro libre sin par no invalida la lectura.
- La presión se calcula al inicio en equilibrio mediante circuito, equilibrio y actuadores. No se modela llenado transitorio. La capacidad positiva de INT y la negativa de OD siguen el sentido de sus contactos y el esfuerzo del servo. El giro libre no incluye arrastre viscoso local. La temperatura se mantiene fija incluso si hay calentamiento acumulado.

## Entradas comunes y procedencia

| Origen | Magnitud | Resultados que dependen de ella |
|---|---|---|
| De manual | Ranger 2001, 4,0 L, 238 lb·pie a 3 000 rpm y 207 hp a 5 250 rpm | Curva de motor y punto final del cálculo |
| De manual, uso estimado | Mapa genérico del convertidor de MathWorks de regimen/motor.js | La razón de velocidad, el par de turbina y las pérdidas de fluido |
| Estimado | Plena carga con parábola entre los datos nominales, 700 rpm iniciales, inercias de motor y turbina 0,30 y 0,10 kg·m², extensión del mapa por encima de 0,97 | Pares, energía y tiempos |
| Estimado | Bomba 350 psi, 90 °C, EPC 0,32, TCC abierto, áreas, resortes y fricción de paquetes y bandas del banco anterior | Presiones y fuerzas iniciales, capacidad de cada elemento, patinamiento |
| Estimado | Masa de 3750 lb, radio de 0,348 m, diferencial 3,55, arrastre 0,02 N·m·s/rad, 16,34552 kg·m² reflejados a la salida | Inercia, carga, trabajo y tiempos de todas las corridas |
| Estimado | Crr 0,012, CdA 0,95 m², aire 1,225 kg/m³, pendiente cero. La prueba histórica de energía conserva sólo inercia y arrastre | Diferencia entre carretera y control histórico de energía |
| Medido en el modelo | Todos los resultados de las tablas con las hipótesis de la fila y las entradas comunes. Las referencias de comparación son las proporcionadas por el usuario | Ninguno es una medición física de la camioneta |

Los JSON incluyen las hipótesis, el estado y los acumulados de cada ensayo. CSV comprimido por segmento en segundos, rad/s, N·m y J. wt0 y ws0 se toman al inicio después del posible choque. wt y ws son finales. Q273 y Q385 son calor del segmento. E, Q, W y choques son energía actual y acumulados. error es el residuo de la caja y total incluye motor y convertidor. Los campos vacíos de capacidad ideal indican que no existe dato de resistencia. Una relación vacía indica falta de validación.

## Fuentes técnicas y de identificación

- [GFX, OD de 24 elementos](https://transmission.gfxcorp.com/products/sprag-5r55e-4r44e-5r55w-5r55s-5r55n-overdrive-24-elements-oem-ford-97-on-ind-56961b-oem-f77z-7a089ab) y [GFX, baja de 26 elementos](https://transmission.gfxcorp.com/products/sprag-5r55e-low-26-elements-oem-ford-97-on-ind-n-a-oem-97gt-7e193ad).
- [Transparts B56650H](https://at-cvt.com/product/B56650H/) y [Transparts A56654HA](https://at-cvt.com/product/A56654HA/).
- [VRM, patín de 0,460 pulgadas](https://vrmpartsusa.com/products/5r55e-5r55w-5r55s-transmission-overdrive-sprag-1997-up) y [Sonnax 56600B, diámetro de pista 4,0 L](https://d2q1ebiag300ih.cloudfront.net/uploads/instruction/file/1796/56600B-IN.pdf).
- [Koyo, Sprag Type One-Way Clutches, §1.6](https://www.ahrinternational.com/PDF_catalogues/koyo-open/cat286ex_Sprag_type_one-way_clutches-open.pdf) y [EP2174032A1, ejemplo de diseño genérico](https://patents.google.com/patent/EP2174032A1/en).
- [Folleto Ford Ranger 2001, página 7](https://www.therangerstation.com/resources/pdf_documents/2001_ford_ranger_brochure.pdf#page=7) y [MathWorks, Torque Converter](https://www.mathworks.com/help/autoblks/ref/torqueconverter.html).

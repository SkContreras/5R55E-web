# 5R55E · Validación de la relación, etapa 3

Se conserva el par de cada rueda libre. La medición no necesita que el vehículo deje de acelerar. Sólo se admiten las señales de avance 1000, 1010 y 1100, en orden SSA a SSD. El TCC permanece abierto. Las etiquetas D1, D2 y D3 son nombres del ensayo. No se declara una marcha engranada a partir de las señales.

## Ejecución desde la raíz con Node 24

```sh
npm run test:estacion
node estacion/dimensionar.mjs
node estacion/geometria.mjs
node estacion/flanco.mjs
```

La tabla de esfuerzos es un cálculo de dimensionamiento independiente y no se importa en la integración. El archivo de geometría sólo inspecciona las levas. El diagnóstico de flanco identifica el primer trabajo individual mayor que 1 µJ al reproducir el algoritmo anterior.

Para repetir el barrido de energía con el montaje de la etapa 2, usar una carpeta vacía. El script se detiene si una corrida falla o si el contacto nuevo genera energía por encima de la tolerancia.

```sh
set -e
mkdir -p nuevo/base nuevo/rep
for n in 1 2 4
do
  node estacion/pasos.mjs "$n" original > "nuevo/base/$n.jsonl"
  node estacion/pasos.mjs "$n" secante > "nuevo/rep/$n.jsonl"
done
node estacion/verificar.mjs nuevo
```

El argumento n divide el intervalo nominal de 0,05 ms. Ambos lados de la comparación conservan la misma carga anterior para aislar el cambio de pendiente. El programa genera energia.csv con un corte común y el primer cruce de 5250 rpm por corrida. Una división adaptativa sólo reintenta un paso si alternan caras sin converger. Conserva el tiempo total y vuelve a calcular par y reacción en cada fracción. Se registran las subdivisiones y se mantiene el límite de 12 niveles.

Para evaluar el vehículo o un dinamómetro independiente, dar señales, multiplicador de juego y carpeta nueva. El giro impuesto sólo se admite en el dinamómetro. La consigna en rad/s se satisface por una fila de reacción externa y queda reflejada en el trabajo. La opción de pendiente es la tangente de la inclinación, por ejemplo 0.04 para 4 %. Los modos son excluyentes.

```sh
node estacion/caso.mjs 1010 1 nuevo/dinamometro --fija=5 --limite=0.12
node estacion/caso.mjs 1010 1 nuevo/rampa --pendiente=0.04
```

Para reproducir los nueve controles de carretera tras comprobar el balance, usar los siguientes comandos. Los componentes que saturan se dejan con su capacidad original para medir el fallo. Un código 2 detiene el lote ante pérdida del balance o interrupción numérica.

```sh
set -e
node estacion/verificar.mjs nuevo
for senal in 1000 1010 1100
do
  for juego in 0.8 1 1.2
  do
    node estacion/caso.mjs "$senal" "$juego" nuevo/carretera
  done
done
node estacion/informe.mjs nuevo/carretera
```

Cada CSV comprimido guarda una fila por paso aceptado. Puede abrirse con gzip o Python. Las velocidades wt y ws son las de turbina y salida en rad/s. Los estados representan giro libre, sostén, patinamiento bajo carga o reposo sin par. El par Tt se calcula al inicio del paso y las velocidades al final. La potencia disipada es positiva. El resumen de las ruedas usa los últimos 100 ms y las columnas de relación válida y desviación permanecen vacías si falta una medición. El instante de fin de curva es un límite de datos, no un tiempo de estabilización. En el JSON, los tiempos acumulados de datosCara están en intervalos nominales, incluidas sus fracciones. Los campos con sufijo J son energías.

## Qué se considera una relación válida

En cada paso se calcula r = ω267 / ω228. Se descarta una salida de magnitud inferior o igual a 10⁻⁹ rad/s. Se observan por separado todas las caras de fricción. Si una transmite par y disipa al deslizar por encima del umbral numérico de velocidad, la ventana vuelve a empezar. El giro libre con par nulo se registra por separado de la retención y del reposo. Se excluyen el deslizamiento normal del fluido del convertidor y las fuerzas externas de carretera.

Se exige una ventana de 100 ms de signo constante, con transmisión de par en algún momento y sin patinamiento. El rango del cociente dividido por la menor magnitud debe ser estrictamente menor que 0,001. Los extremos incluyen los subpasos entre muestras completas. La variación de las velocidades individuales no se limita. El primer cociente aceptado se contrasta después con la referencia aportada por el usuario mediante 100 × (r / referencia − 1). Las referencias no se consultan para calcular los pares ni para decidir la validez. Las órdenes no prueban qué marcha está engranada.

## Balance y trabajo de los flancos

Para cada par de dientes se definen u = ángulo del central menos ángulo del porta y v = ángulo del satélite menos ángulo del porta. Sea a(u) el límite en la malla, σ la orientación del flanco y λ el impulso. La brecha inicial es g₀ = σ [v₀ − a(u₀)]. En un contacto activo el trabajo discreto es

```
W = −λ g₀/h + λ σ [a(u₁) − a(u₀) − m (u₁ − u₀)]/h
```

La proyección anterior tomaba m de dos muestras de una tabla de búsqueda. Ese segundo término puede ser positivo a pesar de que las caras se toquen. El ensayo nuevo calcula la secante sobre los dos límites reales de la malla para el desplazamiento resuelto. En ausencia de avance representable se conserva la pendiente de la muestra. La condición geométrica se vuelve a evaluar en cada iteración. No se escala la velocidad ni se resta el error de energía del resultado. La variante anterior permanece disponible para el contraste de la etapa 2. La nueva se elige explícitamente en estacion/medir.js.

Se comprueba S = Ecin + Qfricción − Wexterno desde reposo. El trabajo externo integra turbina, resistencia y, si corresponde, reacción del dinamómetro en la velocidad final del paso. La identidad de impulsos da S = Wdientes + Westrías − Σ I(Δω)²/2, salvo redondeo. Un saldo negativo incluye impactos y disipación numérica. No se atribuye al calor de las ruedas. El verificador revisa el máximo acumulado observado en cada paso y el residuo de la identidad. Un resultado pasivo todavía puede depender del paso temporal.

## Demanda y límite de las ruedas

El cálculo de plena carga determina las rpm del motor al equilibrar su par con (ωi / K)² para cada s = ωt / ωi del mapa. Entonces Tt es ese par multiplicado por TR. La tabla de cargas interroga este mapa sin fijar la velocidad de ninguna corrida. En el punto de turbina detenida, el resultado es un caso de dimensionamiento ideal. No incluye la inercia interna, otros embragues limitantes ni el hecho de que una rueda ya esté resbalando.

Con el solar OD libre, 273 transmite Tt en D1 y D3. En D2 gira libre y la corona aporta u Tt, con u = 72/(72 + 24). El sol común transmite la reacción de la corona delantera. El porta trasero requiere kf (1 + 1/kb) veces el par que recibe la corona delantera. Los dos cocientes de dientes kf y kb se miden como 27/57. La 385 queda libre en D3 con la intermedia aplicada.

El modelo conserva C = μ q N L r, con q en N/mm, N levas, L en mm y r en m. La carga normal mínima equivalente por leva se calcula como T / (μ N r) suponiendo reparto uniforme. No representa un valor admisible. El control geométrico contrasta la línea de los dos apoyos con sus normales, ignorando resortes y deformación. No hay plano de leva ni ley de deformación, tolerancias, reparto de carga o presión de contacto admisible verificados. Los contornos ilustrativos de src/pistas.js no autorizan cambiar la capacidad.

## Parámetros y dependencias

| Clase | Dato | Afecta a |
|---|---|---|
| De manual | Ford Ranger 2001, 4.0 SOHC, 238 lb·pie a 3000 rpm y 207 hp a 5250 rpm. Aplicación de las ruedas en tracción según la lámina Ford de la etapa 1. Referencias solicitadas de 2,47, 1,86 y 1,47 | Anclajes del motor, identificación de las reacciones esperadas y contraste posterior |
| Estimado | Plena carga, curva parabólica, inicio a 700 rpm, inercias añadidas de 0,30 y 0,10 kg·m². Mapa genérico de MathWorks y extensión de capacidad de 0,97 a 1 | Par del impulsor y de turbina, demanda, aceleración, patinamiento y calor |
| Estimado | Valores heredados de la etapa 2. Bomba 350 psi, 90 °C, EPC 0,32, TCC abierto, μ 0,10, carga lineal 50 N/mm, resortes y áreas sin medición física. Mando fijo en equilibrio hidráulico inicial | Presiones, capacidades, potencias y calor de las caras |
| Estimado | Masa equivalente 3750 lb, radio 0,348 m, diferencial 3,55, arrastre viscoso 0,02 N·m·s/rad, salida con inercia reflejada de 16,34552 kg·m² en carretera | Inercia y carga. Las dos variantes de la prueba de energía conservan sólo masa reflejada y arrastre original |
| Estimado | Crr 0,012, CdA 0,95 m², densidad del aire 1,225 kg/m³, pendiente cero por defecto. Dinamómetro de control a 5 rad/s durante 120 ms | Carretera o dinamómetro únicamente. No se dispone de ensayo de desaceleración de la unidad |
| Medido en el modelo | 24 y 26 levas, radios, apoyos, cuentas de dientes, inercias de malla y juego de las 40 uniones de estrías y almenas. Tres anchuras relativas de 0,8, 1 y 1,2 | Reacciones, límites de fricción, tiempos, velocidades y energía. El OD de 24/25/72 se conserva con la geometría de la etapa 1 |
| Medido en el modelo | Cada señal de la línea de tiempo, ángulos, fuerzas, calor, cocientes y saldo | Hereda todos los supuestos del montaje correspondiente. No es una medición de la camioneta |
| Estimado, criterio numérico | 10⁻⁹ rad/s en la proyección, 10⁻¹² rad en el cierre del contacto, 10⁻⁶ J para la auditoría, límite preventivo 120 s | Control de errores. El criterio del usuario es 0,1 % en 100 ms y los pasos solicitados son 50, 25 y 12,5 µs |

## Documentación

- [Folleto Ford Ranger 2001, página 7](https://www.therangerstation.com/resources/pdf_documents/2001_ford_ranger_brochure.pdf#page=7)
- [Tabla Ford de aplicación en tracción y retención](https://charm.li/images/DM05Q313/ford20/572720585/)
- [MathWorks, mapa de convertidor](https://www.mathworks.com/help/autoblks/ref/torqueconverter.html)
- [MathWorks, fuerzas longitudinales](https://www.mathworks.com/help/sdl/ref/longitudinalvehicle.html)
- [GMN, ángulo de acuñamiento y fricción estática](https://www.gmn.de/en/freewheel-clutches/components/sprags/)

## Comprobación de la entrega

Para rehacer los resúmenes sin integrar de nuevo, ejecutar desde la carpeta del banco incluido.

```sh
node estacion/verificar.mjs datos
node estacion/informe.mjs datos/carretera
node estacion/comprobar-trazas.mjs datos/carretera
node estacion/comprobar-trazas.mjs datos/dinamometro
```

El verificador independiente recalcula el cociente de cada fila, separa las dos ruedas, integra la potencia de deslizamiento y coteja el trabajo externo. La carpeta datos/base guarda el algoritmo original y datos/rep la secante. Los nombres 1, 2 y 4 en esas carpetas indican divisores del paso temporal. El archivo referencia-etapa2.json conserva la ventana de la corrida previa necesaria para explicar los 4001,97 J.

# Cuerpo de válvulas 5R55E

[Descargar el visor 3D](https://raw.githubusercontent.com/SkContreras/5R55E-web/codex/5r55e-fase-3/cuerpo-valvulas.html) · [Montaje vertical](replica/vertical.jpg) · [Placa](replica/placa.jpg) · [Despiece](replica/despiece.jpg)

Guarda `cuerpo-valvulas.html` y ábrelo en un navegador con WebGL 2. Funciona sin conexión, salvo los enlaces a fotografías y manuales. **Rótulos** identifica los seis solenoides y el servo en montaje, o las cuatro canicas en canales. La vista vertical reproduce la orientación de la fotografía aportada. En escritorio se obtiene con el botón **90°** desde el montaje inicial. **GLB** descarga el conjunto ensamblado, incluso desde el despiece.

| Cara del cárter | Cara de la placa |
| --- | --- |
| [![Montaje](replica/montaje.jpg)](replica/montaje.jpg) | [![Canales](replica/canales.jpg)](replica/canales.jpg) |

**Alcance de la réplica.** La geometría sirve para inspección visual de la familia 5R55E. Falta identificar la referencia de fundición y la revisión de la placa de la unidad concreta. Una coincidencia fotográfica no comprueba el sellado, las holguras, el caudal ni la aplicación de un embrague. No se debe mecanizar, perforar o seleccionar recambios con este modelo.

## De dónde sale cada detalle

Las hojas PDF cuentan desde la primera página del archivo. La guía rápida y el cuadernillo de Sonnax tienen numeraciones impresas independientes. Los catálogos se identifican por la referencia del anuncio, ya que carecen de paginación.

| Detalle contrastado | Referencia utilizada | Alcance |
| --- | --- | --- |
| Montaje en la transmisión, tapa oscura del servo, abrazaderas, posición relativa de los tornillos y orientación vertical | Fotografía del conjunto instalado aportada en la conversación | Vista exterior. La foto privada queda fuera del repositorio. |
| Identificación de la familia y cotejo de revisiones | [Documento aportado en Scribd](https://es.scribd.com/document/409738415/Cuerpo-de-Vlvulas), *4R44E-5R55E-ZIP*, guía C de 2017, p. 1 y cuadernillo C, pp. 6 y 8 | Se contrastó con la revisión D de 2021 del fabricante. Ambas incluyen 4R44E, 4R55E, 5R44E y 5R55E. |
| Contorno, forma y dirección de los canales a la vista | [Sonnax, guía rápida D, p. 1, hoja 1](https://d2q1ebiag300ih.cloudfront.net/uploads/part/2172/4R44E-5R55E-ZIP-IN_D.pdf?v=1634321166935#page=1) y [cuadernillo D, p. 8, hoja 10](https://d2q1ebiag300ih.cloudfront.net/uploads/part/2172/4R44E-5R55E-ZIP-IN_D.pdf?v=1634321166935#page=10) | Trazado manual de los huecos principales. Los fondos, espesores, radios, uniones y pasos ocultos no están medidos. |
| Cuatro canicas en la cara de canales | [Sonnax 37947-13K, p. 1, fig. 2](https://d2q1ebiag300ih.cloudfront.net/uploads/part/2129/37947-13K-IN.pdf#page=1) y [ATSG 5R55E, p. 58, Check Ball Installation](https://www.fordexplorerclub.ru/Alex/Transmission/5R55E.pdf#page=58) | Los rótulos 1–4 y el ámbar son ayudas visuales. La figura 1 de Sonnax identifica pasadores. |
| Seis solenoides y 28 posiciones numeradas de fijación | [Sonnax, cuadernillo D, p. 6, hoja 8, Solenoid & Bolt Locations](https://d2q1ebiag300ih.cloudfront.net/uploads/part/2172/4R44E-5R55E-ZIP-IN_D.pdf?v=1634321166935#page=8) | En montaje horizontal, TCC, CCS/SSD, SSB y EPC arriba de izquierda a derecha. SSC y SSA abajo de izquierda a derecha. Los números 24–27 rodean la ventana del servo. |
| Nervios diagonales, refuerzos, bocas, resorte visible y perfil de los alojamientos | [Alltranz 43980VBX](https://www.alltranz.com.au/shop/drivetrain/automatic-transmission/Ford/A4LD/product/7566/) · [Foto](https://www.alltranz.com.au/media/productimages/43980VBX.jpg) · [Global Transmission Parts FD-3322](https://globaltransmissionparts.com/rebuilt-5r55e-transmission-valve-body/) · [Foto](https://cdn11.bigcommerce.com/s-z514hb/images/stencil/1280x1280/products/3348/19624/rebuilt-5r55e-5r44e-transmission-valve-body-1997-up-fd-3322__84255.1790334482.jpg) | Conjuntos reconstruidos de catálogo. El montaje de referencia puede diferir en tapones, retenedores y solenoides. |
| Abrazaderas, fijaciones vistas desde abajo y abertura del servo | [Anuncio 114309940926](https://www.ebay.com/itm/114309940926) · [Foto](https://i.ebayimg.com/images/g/0nEAAOSwdIRj1PTe/s-l1200.jpg) | Sirve de contraste con las fotos anteriores. La tapa del servo se representa instalada siguiendo la foto aportada. |
| Perforaciones y recortes de la placa | [Anuncio 197950514136](https://www.ebay.com/itm/197950514136) · [Foto](https://i.ebayimg.com/images/g/H58AAeSwMBNovkQu/s-l1600.jpg) · [Sonnax D, cuadernillo p. 3, hoja 5](https://d2q1ebiag300ih.cloudfront.net/uploads/part/2172/4R44E-5R55E-ZIP-IN_D.pdf?v=1634321166935#page=5) | La placa es un ejemplo. Sonnax distingue configuraciones. Se omiten juntas, pasos dudosos y rasgos sin identificación inequívoca como componentes independientes. |

## Método y límites de la comparación

1. Se estableció un plano de dibujo de 850 × 564 unidades visto desde la cara de canales. El eje horizontal se conserva al dar la vuelta al cuerpo. Los nervios exteriores se trazaron desde la cara opuesta.
2. Para trasladar la fotografía cuadrada de la placa al plano se usaron 24 centros correspondientes a las fijaciones 1–23 y 28. El ajuste proyectivo dio una raíz del error cuadrático medio (RMSE) de **2,08 unidades** y un máximo de **3,75** en esos mismos puntos. Son residuos del ajuste en pantalla. No son tolerancias físicas ni una comprobación independiente.
3. Se obtuvieron 124 contornos candidatos por contraste, además de los centros principales. Se simplificaron y recortaron contra el perímetro. Un reflejo o una sombra puede alterar la forma o la detección. Esta cifra no equivale a un inventario de orificios hidráulicos. Los grupos del GLB usan una escala gráfica estimada de 0,45 mm por unidad para la importación.
4. Se extruyeron los perfiles y se añadieron volúmenes de revolución, apoyos, abrazaderas, canicas y fijaciones. El modelo agrupa siete capas. Las longitudes de los vástagos y las distancias del despiece son ilustrativas. No se reconstruyeron todos los carretes, sus taladros internos, los pasos cruzados, los resortes ni las juntas del conjunto real.
5. En el visor anterior de R5, SSC y SSA estaban agrupados en la mitad derecha de la fila inferior. El nuevo modelo los distribuye a ambos lados según la hoja 8. La réplica se abre por separado. Se conservan el inventario de R5, sus animaciones y el grafo de fase 2. No se asignan conexiones hidráulicas según la proximidad visual de las ranuras.

Para confirmar intercambiabilidad se necesitan los códigos de la fundición, de la placa y de las juntas, medidas del plano de apoyo y de ambas caras, profundidades, diámetros calibrados y continuidad de cada paso. Quedan pendientes una comprobación física de las fugas y las pruebas de presión correspondientes a la aplicación. El botón **Flujo 3D** abre la [fase 3](fase-3.md) con el grafo superpuesto.

## Reproducción y comprobaciones

El visor utiliza los perfiles ya guardados en [planos.json](../replica/planos.json). Se puede compilar con las dependencias del proyecto y Node 24.

```sh
npm ci
npm run build:flujo
npm run check:flujo
node --test tests/replica.test.js
node tests/visor-replica.cjs
```

La prueba de navegador utiliza Playwright y Chromium. La variable opcional `PREVIEW` indica una carpeta existente donde dejar las capturas y el GLB. Se comprueban las cuatro vistas, los rótulos, el tamaño móvil y la exportación desde el despiece. La prueba geométrica comprueba los ejes de paso en la placa, la altura de las canicas, los índices y los atributos de las mallas. No comprueba la estanqueidad ni la ausencia de interferencias de todo el conjunto.

El trazado editable está en [perfiles.py](../replica/perfiles.py). Para regenerar los perfiles se utilizó Shapely 2.2.0. La reproducción opcional del ajuste fotográfico usa NumPy 2.3.5 y OpenCV 5.1.0.95 con la fotografía cuadrada original del anuncio 197950514136. La imagen se consulta en el sitio de su autor.

```sh
python replica/registrar.py placa-original.jpg > candidatos.json
cmp candidatos.json replica/placa.json
python replica/perfiles.py
node replica/compilar.mjs --check
```

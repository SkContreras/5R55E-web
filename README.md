# Ford 5R55E · Revisión 4

Visor interactivo en español para estudiar la transmisión de la Ranger 4.0 L con extensión 4×2. Abre `index.html` en un navegador con WebGL. El modelo, la simulación, la lista CSV y el exportador GLB funcionan sin conexión. Las fotografías y los manuales se consultan en los sitios de sus autores.

## Cómo revisar el montaje

- En **Corte** selecciona **Lateral** para seguir la línea de ejes desde la turbina hasta la salida. El corte se suspende al separar el conjunto. **Interior** descubre los subconjuntos completos.
- En **Despiece** busca una pieza y pulsa **Comparar**. En las fichas con varios ángulos, los botones de foto también reorientan el modelo. Si la foto incluye piezas asociadas, alterna entre **Solo pieza** y **Mostrar conjunto**. La comparación conserva el progreso del despiece.
- En **Simulación** activa **Solo trenes**. La corona de OD impulsa la flecha central. Los dos solares principales giran juntos. El porta de avance y la corona de baja comparten la velocidad de salida. Prueba segunda y quinta para ver el solar de OD detenido, o reversa para ver la salida girar en sentido contrario.
- **↓ GLB** exporta las 410 piezas y 11 animaciones. El corte, los puntos de seguimiento, las fotos y el panel de control son funciones del visor.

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

## Límites del modelo

Las medidas de catálogo sirven como referencias para la variante ilustrada. Hay piezas de la familia compartidas con otras cajas. La identificación de la unidad física, los perfiles exactos, las holguras, las carreras de los servos y las tolerancias requieren planos y mediciones. La división de piezas y las trayectorias de extracción son didácticas.

Las velocidades se calculan en régimen estable a partir del dentado. La relación nominal publicada aparece aparte. Por ejemplo, en segunda a 1500 rpm, la relación nominal de 1,87 da 802 rpm y el dentado ilustrado da 809 rpm. Se supone giro solidario de la cubierta y la turbina para la animación de la bomba. El modelo no calcula deslizamiento, presión hidráulica, par, lubricación ni transitorios. No sirve para fabricar, calibrar ni certificar una caja real.

## Pruebas

Con Node.js y Playwright instalados, ejecuta `node tests/ensamble.cjs`. La prueba utiliza Chromium de Playwright o el del sistema. Puedes indicar otra ruta con la variable `CHROMIUM`.

Se verifican el inventario, la alineación de algunos acoplamientos, el cierre axial de los paquetes, la aplicación de bandas, el bloqueo en P y la ecuación de Willis en los ocho estados. Se muestrean los perfiles transversales de cada engrane en 100 posiciones de un paso de diente. Esta prueba cubre los perfiles idealizados y deja fuera las interferencias tridimensionales del resto de la caja.

// El banco sigue siendo un HTML autónomo. Mantener la lectura de versiones
// anteriores para comparar las huellas de los dentados de referencia.
import {gunzipSync} from "node:zlib";
export function leerBanco(html){
  const fuente=html.split('id="modelo">')[1].split("</script>")[0];
  if(fuente.startsWith("{"))return JSON.parse(fuente);
  return JSON.parse(gunzipSync(Buffer.from(fuente,"base64")).toString("utf8"));
}

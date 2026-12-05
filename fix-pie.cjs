const fs = require('fs');
const p = 'src/documentos-pie/DocumentosPie.jsx';
let s = fs.readFileSync(p, 'utf8');
const malo = "copyDoc(docs[0]?.id || 'PS' });";
const bueno = "copyDoc(docs[0]?.id || 'PS');";
if (s.includes(malo)) {
  fs.writeFileSync(p, s.replace(malo, bueno));
  console.log('Corregido: llave extra eliminada en Ctrl+Alt+C.');
} else if (s.includes(bueno)) {
  console.log('Ya estaba corregido.');
} else {
  console.log('No se encontró el patrón esperado en la línea del atajo.');
}

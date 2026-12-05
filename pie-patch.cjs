const fs = require('fs');
const p = 'index.html';
if (!fs.existsSync(p)) {
  fs.writeFileSync(p, `<!doctype html>
<html lang="es-CL">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>EVATEST</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
    <script type="module" src="/src/pie-boot.jsx"></script>
  </body>
</html>
`);
  console.log('   index.html creado');
} else {
  let s = fs.readFileSync(p, 'utf8');
  if (s.includes('/src/pie-boot.jsx')) { console.log('   index.html ya estaba conectado'); }
  else {
    fs.writeFileSync('index.html.bak', s);
    const tag = '  <script type="module" src="/src/pie-boot.jsx"></script>\n  ';
    s = s.includes('</body>') ? s.replace('</body>', tag + '</body>') : s + '\n' + tag;
    fs.writeFileSync(p, s);
    console.log('   index.html conectado (respaldo: index.html.bak)');
  }
}
const pk = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const sc = pk.scripts || {};
fs.writeFileSync('.pie-dev', sc.dev ? 'dev' : sc.start ? 'start' : 'dev');
console.log('   script de arranque: ' + (sc.dev ? 'dev' : sc.start ? 'start' : 'dev'));

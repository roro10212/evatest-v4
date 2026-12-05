#!/usr/bin/env bash
set -e
PROY=/d/miweb/evatest-final/evatest-v4.0-INFORME-EXTENSO
ORIGEN=/d/miweb/evatest/src/documentos-pie
cd "$PROY"

echo "== 1. Proyecto =="
if [ ! -f package.json ]; then echo "No hay package.json en $PROY"; exit 1; fi
echo "   $(pwd)"
mkdir -p src/documentos-pie/docx public/plantillas

ARCHIVOS="index.js estado.js catalogo.js redactores.js mapeo.js ui.jsx pasos.jsx modales.jsx DocumentosPie.jsx documentos-pie.css docx/motor.js docx/fuConfig.js docx/estructuras.js docx/exportar.js"

echo "== 2. Migracion desde la carpeta anterior =="
MIG=0
if [ -d "$ORIGEN" ]; then
  for a in $ARCHIVOS; do
    if [ -s "$ORIGEN/$a" ] && [ ! -s "src/documentos-pie/$a" ]; then
      mkdir -p "$(dirname "src/documentos-pie/$a")"
      cp "$ORIGEN/$a" "src/documentos-pie/$a"
      echo "   migrado: $a"; MIG=$((MIG+1))
    fi
  done
fi
echo "   $MIG archivo(s) recuperados"

echo "== 3. Dependencias =="
npm i jszip file-saver
if ! grep -q '"vite"' package.json; then
  npm i react react-dom
  npm i -D vite @vitejs/plugin-react
  npm pkg set type="module"
  npm pkg set scripts.dev="vite" scripts.build="vite build" scripts.preview="vite preview"
  [ -f vite.config.js ] || cat > vite.config.js <<'VITECONF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], server: { port: 5173, open: true, host: true } });
VITECONF
fi

echo "== 4. Arranque independiente (no modifica App.jsx) =="
cat > src/pie-boot.jsx <<'PIEBOOT'
import React from 'react';
import { createRoot } from 'react-dom/client';
import PieHost from './PieHost.jsx';
import './pie-host.css';

const montar = () => {
  if (document.getElementById('pie-host-root')) return;
  const el = document.createElement('div');
  el.id = 'pie-host-root';
  document.body.appendChild(el);
  createRoot(el).render(<PieHost />);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
else montar();
PIEBOOT

cat > src/PieHost.jsx <<'PIEHOST'
import React, { useState, useEffect, useRef, useCallback } from 'react';
import DocumentosPie from './documentos-pie/DocumentosPie.jsx';

const LEER = () => {
  try {
    const s = JSON.parse(localStorage.getItem('evatest_pie_v1') || 'null');
    return { casos: s?.casos?.length || 0, activo: s?.casos?.find((c) => c.id === s.activoId)?.estudiante?.nombre || '' };
  } catch { return { casos: 0, activo: '' }; }
};

class Limite extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err, info) { console.error('[Documentos PIE]', err, info); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="ph-falla">
        <div className="ph-falla-card">
          <span className="ph-falla-tag">Error del módulo</span>
          <h2>Documentos PIE no pudo iniciarse</h2>
          <p>Su aplicación EVATEST y sus datos siguen intactos. Cierre esta ventana y revise el archivo indicado.</p>
          <pre>{String(this.state.err?.message || this.state.err)}</pre>
          <div className="ph-falla-acc">
            <button className="ph-btn ph-btn-primary" onClick={() => this.setState({ err: null })}>Reintentar</button>
            <button className="ph-btn" onClick={this.props.onCerrar}>Cerrar</button>
          </div>
        </div>
      </div>
    );
  }
}

export default function PieHost() {
  const [abierto, setAbierto] = useState(false);
  const [info, setInfo] = useState(LEER);
  const [visto, setVisto] = useState(() => localStorage.getItem('evatest_pie_visto') === '1');
  const lanzaRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setInfo(LEER()), abierto ? 4000 : 12000);
    const onStorage = () => setInfo(LEER());
    window.addEventListener('storage', onStorage);
    return () => { clearInterval(t); window.removeEventListener('storage', onStorage); };
  }, [abierto]);

  const abrir = useCallback(() => {
    setAbierto(true); setVisto(true);
    localStorage.setItem('evatest_pie_visto', '1');
  }, []);
  const cerrar = useCallback(() => { setAbierto(false); setTimeout(() => lanzaRef.current?.focus(), 40); }, []);

  useEffect(() => {
    if (!abierto) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const h = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    window.addEventListener('keydown', h, true);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', h, true); };
  }, [abierto, cerrar]);

  useEffect(() => {
    const h = (e) => {
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'd') { e.preventDefault(); abierto ? cerrar() : abrir(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [abierto, abrir, cerrar]);

  return (
    <>
      {!abierto && (
        <button ref={lanzaRef} className={`ph-lanza ${visto ? '' : 'ph-nuevo'}`} onClick={abrir}
          title="Abrir Documentos PIE (Ctrl+Alt+D)" aria-label="Abrir Documentos PIE">
          <span className="ph-lanza-ico" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6" /><path d="M9 13h7M9 17h5" />
            </svg>
          </span>
          <span className="ph-lanza-txt">
            <b>Documentos PIE</b>
            <em>{info.casos ? `${info.casos} caso${info.casos > 1 ? 's' : ''}${info.activo ? ' · ' + info.activo.split(' ')[0] : ''}` : 'Decreto 170/2010'}</em>
          </span>
          <span className="ph-lanza-kbd">Ctrl+Alt+D</span>
        </button>
      )}
      {abierto && (
        <div className="ph-overlay" role="dialog" aria-modal="true" aria-label="Documentos PIE">
          <div className="ph-barra">
            <span className="ph-marca">EVATEST</span>
            <span className="ph-sep" />
            <span className="ph-titulo">Documentos PIE</span>
            <span className="ph-nota">Datos locales · nada se envía a servidores</span>
            <span className="ph-flex1" />
            <button className="ph-btn ph-btn-cerrar" onClick={cerrar} autoFocus>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              Volver a EVATEST <kbd>Esc</kbd>
            </button>
          </div>
          <div className="ph-lienzo">
            <Limite onCerrar={cerrar}>
              <DocumentosPie />
            </Limite>
          </div>
        </div>
      )}
    </>
  );
}
PIEHOST

cat > src/pie-host.css <<'PIECSS'
#pie-host-root {
  --ph-papel: #f5f3ed; --ph-tinta: #1c2a2a; --ph-petroleo: #0d5c63; --ph-osc: #0a4149;
  --ph-ambar: #e8a13a; --ph-borde: #e2ddd0; --ph-rojo: #d64550; --ph-verde: #2f8f5b;
  font-family: -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
#pie-host-root *, #pie-host-root *::before, #pie-host-root *::after { box-sizing: border-box; }

.ph-lanza { position: fixed; right: 20px; bottom: 20px; z-index: 9998; display: flex; align-items: center; gap: 11px;
  border: 1px solid var(--ph-osc); border-radius: 15px; padding: 10px 15px 10px 11px; cursor: pointer;
  background: linear-gradient(118deg, var(--ph-osc), var(--ph-petroleo) 60%, #14607a);
  color: #f1f7f5; box-shadow: 0 10px 30px rgba(10, 65, 73, .38), inset 0 1px 0 rgba(255, 255, 255, .12);
  font-family: inherit; transition: transform .18s ease, box-shadow .18s ease; text-align: left; }
.ph-lanza:hover { transform: translateY(-3px); box-shadow: 0 16px 38px rgba(10, 65, 73, .46); }
.ph-lanza:active { transform: translateY(-1px) scale(.985); }
.ph-lanza:focus-visible { outline: 3px solid var(--ph-ambar); outline-offset: 3px; }
.ph-lanza-ico { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 11px; flex: none;
  background: linear-gradient(135deg, var(--ph-ambar), #f2c268); color: #3c2a05; }
.ph-lanza-txt b { display: block; font-size: 13.5px; font-weight: 750; letter-spacing: .01em; }
.ph-lanza-txt em { display: block; font-style: normal; font-size: 11px; opacity: .82; max-width: 190px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ph-lanza-kbd { font-size: 9.5px; letter-spacing: .04em; opacity: .6; border: 1px solid rgba(255, 255, 255, .28); border-radius: 5px; padding: 2px 5px; }
.ph-nuevo::after { content: ''; position: absolute; inset: -4px; border-radius: 19px; border: 2px solid var(--ph-ambar); opacity: .55; animation: phPulso 2.4s ease-out infinite; pointer-events: none; }
@keyframes phPulso { 0% { transform: scale(.97); opacity: .6; } 70% { transform: scale(1.06); opacity: 0; } 100% { opacity: 0; } }

.ph-overlay { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; background: var(--ph-papel); animation: phEntra .22s ease both; }
@keyframes phEntra { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.ph-barra { flex: none; height: 44px; display: flex; align-items: center; gap: 10px; padding: 0 14px;
  background: linear-gradient(100deg, #072f36, var(--ph-osc)); color: #dff0ee; border-bottom: 1px solid #0b3b42; }
.ph-marca { font-size: 11px; font-weight: 800; letter-spacing: .14em; color: var(--ph-ambar); }
.ph-sep { width: 1px; height: 16px; background: rgba(255, 255, 255, .22); }
.ph-titulo { font-size: 13px; font-weight: 700; }
.ph-nota { font-size: 11px; opacity: .62; }
.ph-flex1 { flex: 1; }
.ph-btn { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--ph-borde); background: #fff; color: var(--ph-tinta);
  border-radius: 9px; padding: 6px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; font-family: inherit; transition: all .15s; }
.ph-btn:hover { border-color: var(--ph-petroleo); background: #e3f0f0; }
.ph-btn:active { transform: scale(.97); }
.ph-btn-primary { background: linear-gradient(115deg, var(--ph-osc), var(--ph-petroleo)); color: #fff; border-color: var(--ph-osc); }
.ph-btn-cerrar { background: rgba(255, 255, 255, .1); border-color: rgba(255, 255, 255, .26); color: #eaf5f3; }
.ph-btn-cerrar:hover { background: var(--ph-ambar); border-color: var(--ph-ambar); color: #3c2a05; }
.ph-btn-cerrar kbd { font-size: 9.5px; border: 1px solid currentColor; border-radius: 4px; padding: 0 4px; opacity: .7; }
.ph-lienzo { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; }
.ph-lienzo::-webkit-scrollbar { width: 12px; }
.ph-lienzo::-webkit-scrollbar-track { background: #ece9e0; }
.ph-lienzo::-webkit-scrollbar-thumb { background: #a9c6c6; border-radius: 8px; border: 3px solid #ece9e0; }
.ph-lienzo::-webkit-scrollbar-thumb:hover { background: var(--ph-petroleo); }
.ph-lienzo { scrollbar-width: thin; scrollbar-color: #a9c6c6 #ece9e0; }
.ph-lienzo .dp-root { min-height: 100%; }
.ph-lienzo .dp-header { top: 0; }
.ph-lienzo .dp-panel { top: 58px; max-height: calc(100vh - 102px); }

.ph-falla { display: grid; place-items: center; min-height: 100%; padding: 30px; }
.ph-falla-card { max-width: 660px; width: 100%; background: #fff; border: 1px solid var(--ph-borde); border-top: 4px solid var(--ph-rojo);
  border-radius: 15px; padding: 24px 28px; box-shadow: 0 16px 44px rgba(28, 42, 42, .14); }
.ph-falla-tag { display: inline-block; background: #fbe9ea; color: #a12832; border: 1px solid #ecc7ca; border-radius: 999px;
  padding: 3px 11px; font-size: 10.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; }
.ph-falla-card h2 { margin: 12px 0 6px; font-size: 19px; color: #7d1f26; }
.ph-falla-card p { margin: 0 0 12px; font-size: 13px; color: #4a5a58; }
.ph-falla-card pre { background: #fbe9ea; border: 1px solid #ecc7ca; border-radius: 10px; padding: 12px 14px;
  font-size: 12px; color: #7d1f26; white-space: pre-wrap; word-break: break-word; margin: 0; }
.ph-falla-acc { display: flex; gap: 8px; margin-top: 18px; }

@media (max-width: 720px) {
  .ph-lanza-kbd, .ph-nota { display: none; }
  .ph-lanza { right: 12px; bottom: 12px; padding: 8px 12px 8px 9px; }
  .ph-lanza-txt em { max-width: 120px; }
  .ph-lienzo .dp-panel { top: 58px; max-height: none; }
}
PIECSS

cat > pie-patch.cjs <<'PIEPATCH'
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
PIEPATCH
node pie-patch.cjs

echo "== 5. Archivos del modulo =="
pedir() {
  f="src/documentos-pie/$1"; token="$2"
  if [ -s "$f" ] && [ "$FORZAR" != "1" ]; then printf '   OK  %s\n' "$1"; return; fi
  printf '\n----------------------------------------------------------\n'
  printf '>>> %s\n' "$f"
  printf '    Pega el contenido COMPLETO, Enter, y luego Ctrl+D\n'
  printf '----------------------------------------------------------\n'
  cat > "$f"
  if grep -q "$token" "$f"; then printf '    guardado: %s lineas\n' "$(wc -l < "$f")"
  else printf '    AVISO: falta "%s". Repite: FORZAR=1 bash instalar-pie.sh\n' "$token"; fi
}
pedir index.js               'export { default }'
pedir estado.js              'export function cargarStore'
pedir catalogo.js            'export const CHIPS'
pedir redactores.js          'export const RECETAS'
pedir mapeo.js               'export const MAPEO'
pedir docx/fuConfig.js       'export const FU_CONFIG'
pedir docx/motor.js          'export async function llenarPlantilla'
pedir docx/estructuras.js    'export function estructuraDe'
pedir docx/exportar.js       'export async function exportarZip'
pedir ui.jsx                 'export const PieCtx'
pedir pasos.jsx              'export function PasoExportar'
pedir modales.jsx            'export function Modales'
pedir DocumentosPie.jsx      'export default function DocumentosPie'
pedir documentos-pie.css     '.dp-root'

echo "== 6. Correcciones automaticas =="
[ -f src/documentos-pie/estado.js ] && sed -i 's/profesionale s/profesionales/g' src/documentos-pie/estado.js
[ -f src/documentos-pie/redactores.js ] && sed -i "s|.*x\.RECETAS.*|  fu_fil_curricular: (x) => x.unir(RECETAS.fu_lectura(x), RECETAS.fu_escritura(x), RECETAS.fu_matematica(x)),|" src/documentos-pie/redactores.js
[ -f src/documentos-pie/catalogo.js ] && sed -i "s/: 'r'}/: 'f'}/" src/documentos-pie/catalogo.js
echo "   aplicadas"

echo "== 7. Verificacion =="
FALTAN=0
for a in $ARCHIVOS; do
  f="src/documentos-pie/$a"
  if [ -s "$f" ]; then printf '   OK    %-34s %s lineas\n' "$a" "$(wc -l < "$f")"
  else printf '   FALTA %s\n' "$a"; FALTAN=1; fi
done
if [ "$FALTAN" = "1" ]; then echo ""; echo "Faltan archivos: FORZAR=1 bash instalar-pie.sh"; exit 1; fi

echo ""
echo "== 8. Iniciando =="
npm run "$(cat .pie-dev)"

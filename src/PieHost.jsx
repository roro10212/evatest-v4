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

// ============================================================================
// Lee los resultados reales de EVATEST (pestaña "Resultados") para el módulo PIE.
// Misma regla que GeneradorInformes.calcularAreasEvaluadas: solo cuentan las pruebas marcadas
// en `pruebasSeleccionadas` ("área::subnivel") y se suman obtenido/total de cada tarea.
// No modifica nada de EVATEST: solo lee.
// ============================================================================
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// "II. Área Lectura y Escritura" -> "Área Lectura y Escritura";  "A. Lectura" -> "Lectura"
const limpiar = (s) => String(s || '').replace(/^\s*(?:[IVXLC]+|[A-Z]|\d+)\s*[.)\-]\s*/, '').trim();
const num = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
export const nivelLogro = (pct) => (pct >= 80 ? 'logrado' : pct >= 50 ? 'medianamente logrado' : 'por lograr');

// Clasifica una subprueba en lectura / escritura / matemática (o null si es de otra área).
export function categoria(area, sub) {
  const a = norm(area); const s = norm(sub);
  const hasL = /lectur|comprens/.test(s); const hasE = /escritur|ortograf|produccion de texto/.test(s);
  if (/matem|numer|calculo|geometr|operatoria/.test(s)) return 'matematica';
  if (hasE && !hasL) return 'escritura';
  if (hasL) return 'lectura';
  if (/matem/.test(a)) return 'matematica';
  if (/escritura/.test(a) && !/lectura/.test(a)) return 'escritura';
  if (/lectura|lenguaje/.test(a)) return 'lectura';
  return null;
}

export function areasDeResultados(r) {
  const areas = [];
  const res = r && r.resultadosEvaluacion;
  if (!res || typeof res !== 'object') return areas;
  const seleccion = r.pruebasSeleccionadas;
  Object.keys(res).forEach((areaKey) => {
    const areaData = res[areaKey];
    if (!areaData || typeof areaData !== 'object') return;
    Object.keys(areaData).forEach((sub) => {
      if (seleccion && !seleccion[`${areaKey}::${sub}`]) return;
      const subData = areaData[sub];
      if (!subData || typeof subData !== 'object') return;
      let obtenido = 0; let total = 0; let hay = false;
      Object.keys(subData).forEach((t) => {
        const tarea = subData[t];
        if (tarea && typeof tarea === 'object' && tarea.obtenido !== undefined && tarea.total !== undefined) {
          obtenido += parseFloat(tarea.obtenido) || 0; total += parseFloat(tarea.total) || 0; hay = true;
        }
      });
      if (hay && total > 0) {
        const pct = (obtenido / total) * 100;
        areas.push({ clave: `${areaKey}::${sub}`, area: limpiar(areaKey), sub: limpiar(sub), obtenido, ideal: total, pct, nivel: nivelLogro(pct), cat: categoria(areaKey, sub) });
      }
    });
  });
  return areas;
}

// Devuelve lo que espera DocumentosPie: { lectura:{texto}, escritura:{texto}, matematica:{texto}, ok, areas }
export function adaptarResultados(r) {
  const areas = areasDeResultados(r);
  const out = { lectura: null, escritura: null, matematica: null, ok: areas.length > 0, areas };
  ['lectura', 'escritura', 'matematica'].forEach((cat) => {
    const l = areas.filter((a) => a.cat === cat);
    if (!l.length) return;
    // El texto no termina en punto: la frase del informe lo agrega.
    out[cat] = { texto: l.map((a) => `${a.sub || a.area} ${num(a.pct)}% (${a.nivel})`).join('; ') };
  });
  return out;
}

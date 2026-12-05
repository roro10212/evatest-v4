// ============================================================================
// Copia al caso del módulo PIE los datos que ya escribiste en las pestañas de EVATEST.
// Valores reales de tus pestañas: genero Masculino/Femenino/Otro, curso "NT1…4° Medio",
// repitencia Sí/No, fechas en formato ISO (input type=date), diagnóstico = texto de DiagnosticoTab.
// ============================================================================
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const vacio = (v) => v === undefined || v === null || String(v).trim() === '';
const soloRut = (v) => String(v || '').replace(/[^0-9kK]/g, '').toUpperCase();
const iso = (v) => { const s = String(v || '').trim(); if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10); const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };

const CURSOS_EV = { NT1: 'Prekínder', NT2: 'Kínder' }; // el resto coincide con la lista del módulo
const SEXO = (g) => { const t = norm(g); return t.startsWith('f') ? 'F' : t.startsWith('m') ? 'M' : t ? 'X' : ''; };

// "Trastorno ... (TDA/TDA-H)" -> 'TDAH', etc. Devuelve { ids, di, tel }
export function dxDesdeEvatest(principal, sub) {
  const t = norm(`${principal} ${sub}`);
  const ids = [];
  const add = (id) => { if (!ids.includes(id)) ids.push(id); };
  if (/espectro autista|\btea\b|\bcea\b/.test(t)) add('TEA');
  if (/intelectual \(di\)|discapacidad intelectual/.test(t)) add('DI');
  if (/multideficit|multiple/.test(t)) add('DMU');
  if (/discapacidad visual/.test(t)) add('DV');
  if (/discapacidad auditiva/.test(t)) add('DA');
  if (/atencional|tda/.test(t)) add('TDAH');
  if (/limitrofe|\bfil\b/.test(t)) add('FIL');
  if (/especifica del aprendizaje|\bdea\b/.test(t)) add('DEA');
  if (/del lenguaje|\btel\b/.test(t)) add('TEL');
  const s = norm(sub);
  const di = ids.includes('DI') ? (/leve/.test(s) ? 'DI_LEVE' : /moderad/.test(s) ? 'DI_MOD' : /sever/.test(s) ? 'DI_SEV' : /profund/.test(s) ? 'DI_PROF' : '') : '';
  const tel = ids.includes('TEL') ? (/expresiv/.test(s) ? 'TEL_EXP' : /mixto/.test(s) ? 'TEL_MIX' : /receptiv/.test(s) ? 'TEL_REC' : '') : '';
  return { ids, di, tel };
}

export const hayDatosEvatest = (d) => !!(d && d.identificacion && !vacio(d.identificacion.nombreCompleto));

// Estudiante que EVATEST tiene cargado ahora (para avisar si no coincide con el caso activo).
export const estudianteEvatest = (d) => ({ nombre: (d?.identificacion?.nombreCompleto || '').trim(), rut: soloRut(d?.identificacion?.rut) });

// sobrescribir=false: solo completa lo que está vacío. true: pisa con lo que tengan las pestañas (si no está vacío).
export function aplicarEvatest(caso, d, sobrescribir = false) {
  const c = JSON.parse(JSON.stringify(caso));
  const id = d?.identificacion || {}; const dg = d?.diagnostico || {}; const pf = d?.profesional || {};
  const poner = (obj, k, v) => { if (vacio(v)) return; if (sobrescribir || vacio(obj[k])) obj[k] = v; };

  poner(c.est, 'nombre', (id.nombreCompleto || '').trim());
  poner(c.est, 'rut', soloRut(id.rut));
  poner(c.est, 'fnac', iso(id.fechaNacimiento));
  poner(c.est, 'sexo', SEXO(id.genero));
  poner(c.est, 'curso', CURSOS_EV[id.curso] || id.curso);
  poner(c.est, 'dir', id.direccion);
  poner(c.est, 'tel', id.telefono);
  poner(c.estab, 'nombre', id.establecimiento || pf.institucion);
  poner(c.apo, 'nombre', id.nombreApoderado);
  poner(c.apo, 'parentesco', id.relacionApoderado);
  poner(c.apo, 'tel', id.telefonoApoderado);

  if (id.repitencia === 'Sí' || id.repitencia === 'No') {
    if (sobrescribir || c.hist.repi === null || c.hist.repi === undefined) c.hist.repi = id.repitencia === 'Sí';
    poner(c.hist, 'repiCurso', id.cursosRepetidos);
  }

  const dx = dxDesdeEvatest(dg.diagnosticoPrincipal, dg.subCategoriaDiagnostico);
  if (dx.ids.length && (sobrescribir || !c.dx.ids.length)) {
    c.dx.ids = dx.ids;
    if (dx.di) c.dx.sub.di = dx.di;
    if (dx.tel) c.dx.sub.tel = dx.tel;
  }
  poner(c.dx, 'fecha', iso(dg.fechaEvaluacionDiagnostico));
  poner(c.meta, 'fecha', iso(dg.fechaInforme));
  const pie = iso(dg.fechaIngresoPIE);
  if (pie) poner(c.hist, 'previos', `Ingresó al Programa de Integración Escolar el ${pie.split('-').reverse().join('/')}.`);

  poner(c.prof.educador, 'nombre', (pf.nombreProfesional || '').trim());
  poner(c.prof.educador, 'rut', soloRut(pf.rutProfesional));
  poner(c.prof.educador, 'titulo', pf.profesion);
  return c;
}

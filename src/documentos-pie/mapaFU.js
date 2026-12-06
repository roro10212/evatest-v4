// Mapa de los campos del FU Reevaluación 2012 (formularios heredados de Word).
// Cada campo se identifica por su posición (1, 2, 3…) dentro del documento, porque el Word repite
// los nombres internos ("Casilla2", "Texto5"…). Verificado numerando y renderizando el .docx real.
const ROLES_FU = ['coord', 'psicologo', 'to', 'fono', 'psiquiatra', 'neurologo', 'otro'];
const AMB_ORD = ['curricular', 'asignaturas', 'lenguaje', 'afectivo', 'adaptativo', 'autonomia', 'cognitivas', 'ejecutivas', 'comunicacion', 'adaptacionSocial', 'otros'];
const ROL_TXT = { coord: 'Coordinador/a PIE', psicologo: 'Psicólogo/a', to: 'Terapeuta Ocupacional', fono: 'Fonoaudiólogo/a', psiquiatra: 'Psiquiatra', neurologo: 'Neurólogo/a', otro: 'Otro profesional' };
const AREAS_FU = [['lectura', 'Lectura'], ['escritura', 'Escritura'], ['matematica', 'Matemática']];

// h = { fFecha, fRut, edad, efeN, dif } (formateadores del módulo; dif(area) = textos de dificultades marcadas); devuelve [{ i, valor }] con i = posición 1-based
// Posiciones por formulario (DEA y FIL comparten estructura; el FIL tiene un bloque extra "Social" y sin la casilla de egreso intermedia)
const LAY = {
  DEA: { nd: 53, docs: { pauta: 56, psico: 60, fono: 61, medico: 66, otros: 68 }, rut2: 70, av: 71, dif: 72, esc: 73, fam: 75, est: 76, lec: 77, enf: 78, rut3: 83, amb: 84,
    blocks: [['personal', 96], ['curricular', 101], ['medios', 106], ['organizativo', 111], ['familiar', 116], ['otros', 121]], est2: 126, nom4: 130, instr: 152, anio: 153, egresa: 156, cont: 157, fdec: 158, fund: 159, com: null },
  FIL: { nd: 52, docs: { pauta: 55, psico: 59, fono: 60, medico: 65, otros: 67 }, rut2: 69, av: 70, dif: 71, esc: 72, fam: 74, est: 75, lec: 76, enf: 77, rut3: 79, amb: 80,
    blocks: [['personal', 92], ['curricular', 97], ['medios', 102], ['organizativo', 107], ['familiar', 112], ['social', 117], ['otros', 122]], est2: 127, nom4: 131, instr: 153, anio: 154, egresa: 155, cont: 156, fdec: 157, fund: 158, com: 159 },
};
const GRUPOS_FIL = [['fil_razonamiento', 'Razonamiento'], ['fil_ritmo', 'Ritmo de aprendizaje'], ['fil_generalizacion', 'Generalización'], ['fil_autonomia', 'Autonomía']];
const GRUPOS_DI = [['di_conceptual', 'Conceptual'], ['di_social', 'Social'], ['di_practica', 'Práctica']];
const NIVEL_DI = { DI_LEVE: 44, DI_MOD: 45, DI_SEV: 46, DI_PROF: 47 };

function base(c, tx, h) {
  const out = [];
  const T = (i, v) => out.push({ i, valor: v == null ? '' : String(v) });
  const K = (i, v) => out.push({ i, valor: !!v });
  const txt = (k) => (tx?.[k]?.v || '').trim();
  const f = (iso) => (iso ? h.fFecha(iso) : '');
  const edu = c.prof.educador;
  const year = (c.meta.fecha || '').slice(0, 4);
  const rut = (v) => (v ? h.fRut(v) : '');
  // Responsable del FU (SLEP: normalmente la coordinadora). Los demás aparecen como participantes.
  const resp = (c.ax?.resp || 'coord') === 'edu' ? 'edu' : 'coord';
  const coord = c.prof.coord || {};
  const R = resp === 'coord' ? { nombre: coord.nombre, rut: coord.rut, prof: coord.titulo || '', cargo: 'Coordinador/a PIE' } : { nombre: edu.nombre, rut: edu.rut, prof: edu.titulo || 'Educador/a Diferencial', cargo: '' };
  const equipo = [];
  if (resp === 'coord') equipo.push({ nombre: edu.nombre, prof: edu.titulo || 'Educador/a Diferencial', reg: edu.registro || '' });
  else if (coord.nombre) equipo.push({ nombre: coord.nombre, prof: 'Coordinador/a PIE', reg: '' });
  ROLES_FU.filter((r) => r !== 'coord').forEach((r) => { const p = c.prof[r]; if (p?.on) equipo.push({ nombre: p.nombre || '', prof: ROL_TXT[r], reg: p.registro || '' }); });
  const tabla = (desde) => equipo.slice(0, 5).forEach((p, k) => { const b = desde + k * 4; T(b, p.nombre); T(b + 1, p.prof); T(b + 2, ''); T(b + 3, p.reg); });
  return { out, T, K, txt, f, edu, year, rut, R, equipo, tabla };
}

export function mapaFU(tipo, c, tx, h) {
  if (tipo === 'DI') return mapaDI(c, tx, h);
  if (tipo !== 'DEA' && tipo !== 'FIL') return [];
  const L = LAY[tipo];
  const { out, T, K, txt, f, year, rut, R, tabla } = base(c, tx, h);
  const dif = (a) => (h.dif ? h.dif(a) : []);
  const GR = tipo === 'FIL' ? GRUPOS_FIL : AREAS_FU;
  const dificultades = GR.filter(([a]) => dif(a).length).map(([, n]) => n);
  const adj = c.adj || {};
  const fam = c.apoyos?.familiar || {};

  // I.1 A) estudiante
  T(1, c.est.nombre); T(2, f(c.est.fnac)); T(3, c.est.fnac ? h.edad(c.est.fnac, c.meta.fecha) : ''); T(4, rut(c.est.rut));
  T(6, year); T(7, c.est.curso);
  K(8, c.motivo === 'reevaluacion'); K(9, !!c.dec.valor);
  T(10, c.estab.nombre); T(11, c.estab.director); T(12, c.estab.rbd);
  // I.1 B) profesionales
  T(13, R.nombre); T(14, rut(R.rut)); T(15, R.prof); T(16, R.cargo); T(19, f(c.meta.fecha));
  tabla(20);
  // I.2 síntesis NEE
  K(40, true); T(41, f(c.dx.fecha));
  K(42, c.dx.cambios === true); K(43, c.dx.cambios === false);
  T(44, c.ax?.nuevasEv); T(46, txt('fu_av')); T(47, dificultades.join(', '));
  K(48, c.dx.mantiene === true); K(49, c.dx.mantiene === false);
  K(50, c.dx.requiere === true); K(51, c.dx.requiere === false);
  T(L.nd, Object.values(adj).filter((a) => a?.on).length || '');
  K(L.docs.pauta, (c.pauta?.ped || []).some((v) => v != null));
  K(L.docs.psico, adj.informePsicologico?.on); K(L.docs.fono, adj.informeFonoaudiologico?.on); K(L.docs.medico, adj.informeMedico?.on);
  K(L.docs.otros, adj.otros?.on);
  // II. reevaluación psicoeducativa
  T(L.rut2, rut(c.est.rut)); T(L.av, txt('fu_av')); T(L.dif, dificultades.length ? 'Mantiene dificultades en: ' + dificultades.join(', ') + '.' : '');
  T(L.esc, txt('fu_esc')); T(L.fam, txt('fu_fam')); T(L.est, txt('fu_est'));
  if (tipo === 'DEA') {
    T(L.lec, [txt('fu_lec'), txt('fu_escri'), txt('fu_mat')].filter(Boolean).join(' '));
    AREAS_FU.forEach(([a], k) => { const d = dif(a); T(L.enf + k, d.length ? 'Dar énfasis a: ' + d.join('; ') + '.' : ''); });
  } else { // FIL: 76 cambios relevantes con los apoyos; 77 énfasis del próximo período
    T(L.lec, [txt('fu_fil_int'), txt('fu_fil_ada'), txt('fu_fil_cur')].filter(Boolean).join(' '));
    T(L.enf, GR.map(([a, n]) => { const d = dif(a); return d.length ? `${n}: ${d.join('; ')}.` : ''; }).filter(Boolean).join(' '));
  }
  // III. apoyos
  T(L.rut3, rut(c.est.rut));
  AMB_ORD.forEach((id, k) => K(L.amb + k, (c.ax?.amb || []).includes(id) || (id === 'curricular' && c.apoyos?.curricular?.desc)));
  L.blocks.forEach(([t, b]) => {
    const a = c.apoyos?.[t] || {};
    T(b, a.desc); T(b + 1, h.efeN ? h.efeN(a.efe) : a.efe); K(b + 2, a.cont === true); K(b + 3, a.cont === false); T(b + 4, a.obs);
  });
  T(L.est2, txt('fu_est'));
  T(L.est2 + 1, [fam.desc, fam.efe ? 'Efectividad: ' + (h.efeN ? h.efeN(fam.efe) : fam.efe).toLowerCase() + '.' : '', fam.obs].filter(Boolean).join(' '));
  T(L.est2 + 2, c.ax?.nuevosApoyos || (c.dx.requiere === true ? 'Requiere continuar con apoyos especializados.' : ''));
  T(L.est2 + 3, txt('fu_com'));
  // IV. decisión de continuidad o egreso
  T(L.nom4, c.est.nombre); T(L.nom4 + 1, rut(c.est.rut)); tabla(L.nom4 + 2);
  T(L.instr, txt('ps_II')); T(L.anio, year.slice(2));
  K(L.egresa, c.dec.valor === 'egresa'); K(L.cont, c.dec.valor === 'continua');
  T(L.fdec, f(c.dec.fecha)); T(L.fund, c.dec.fund);
  return out;

}

// FU Reevaluación Discapacidad Intelectual (NEEP): formulario de 3 páginas, sin sección de decisión de egreso
function mapaDI(c, tx, h) {
  const { out, T, K, txt, f, year, rut, R, tabla } = base(c, tx, h);
  const dif = (a) => (h.dif ? h.dif(a) : []);
  const dificultades = GRUPOS_DI.filter(([a]) => dif(a).length).map(([, n]) => n.toLowerCase());
  const adj = c.adj || {};
  const fam = c.apoyos?.familiar || {};
  // I.1 A) estudiante
  T(1, c.est.nombre); T(2, f(c.est.fnac)); T(3, c.est.fnac ? h.edad(c.est.fnac, c.meta.fecha) : ''); T(4, rut(c.est.rut));
  K(5, false); K(6, true); T(7, c.est.curso);
  T(13, c.estab.nombre); T(14, c.estab.rbd); T(15, c.estab.director);
  // I.1 B) profesionales
  T(16, R.nombre); T(17, rut(R.rut)); T(18, R.prof); T(19, R.cargo); T(22, f(c.meta.fecha));
  tabla(23);
  // I.2 síntesis NEE
  K(43, true); Object.entries(NIVEL_DI).forEach(([id, i]) => K(i, c.dx.sub?.di === id));
  T(49, f(c.meta.fecha));
  T(50, c.ax?.nuevasEv);
  K(51, c.dx.cambios === true); K(52, c.dx.cambios === false);
  T(56, txt('fu_av')); T(57, dificultades.length ? 'Se requiere mantener apoyos en el área ' + dificultades.join(', ') + '.' : '');
  T(58, Object.values(adj).filter((a) => a?.on).length || '');
  K(61, (c.pauta?.ped || []).some((v) => v != null) || (c.pauta?.soc || []).some((v) => v != null));
  K(66, adj.informePsicologico?.on); K(67, adj.informeFonoaudiologico?.on); K(71, adj.informeMedico?.on); K(73, adj.otros?.on);
  // II. reevaluación psicoeducativa
  T(75, rut(c.est.rut)); T(76, txt('fu_av'));
  T(77, dificultades.length ? 'Mantiene dificultades en el área ' + dificultades.join(', ') + '.' : '');
  T(78, txt('fu_esc')); T(80, txt('fu_fam')); T(81, fam.desc);
  T(82, [txt('fu_di_con'), txt('fu_di_soc'), txt('fu_di_pra')].filter(Boolean).join(' '));
  T(83, GRUPOS_DI.map(([a, n]) => { const d = dif(a); return d.length ? `${n}: ${d.join('; ')}.` : ''; }).filter(Boolean).join(' '));
  // III. apoyos
  T(85, rut(c.est.rut));
  const amb = c.ax?.amb || [];
  K(86, amb.includes('comunicacion')); K(87, amb.includes('autonomia')); K(89, amb.includes('adaptacionSocial'));
  K(96, amb.includes('curricular') || !!c.apoyos?.curricular?.desc); K(97, amb.includes('asignaturas')); K(98, amb.includes('afectivo')); K(99, amb.includes('otros'));
  [['personal', 101], ['curricular', 106], ['medios', 111], ['organizativo', 116], ['familiar', 121], ['social', 126], ['otros', 131]].forEach(([t, b]) => {
    const a = c.apoyos?.[t] || {};
    T(b, a.desc); T(b + 1, h.efeN ? h.efeN(a.efe) : a.efe); K(b + 2, a.cont === true); K(b + 3, a.cont === false); T(b + 4, a.obs);
  });
  T(136, txt('fu_est'));
  T(137, [fam.desc, fam.efe ? 'Efectividad: ' + (h.efeN ? h.efeN(fam.efe) : fam.efe).toLowerCase() + '.' : '', fam.obs].filter(Boolean).join(' '));
  T(138, c.ax?.nuevosApoyos || (c.dx.requiere === true ? 'Requiere continuar con apoyos especializados.' : ''));
  T(139, txt('fu_com'));
  return out;
}

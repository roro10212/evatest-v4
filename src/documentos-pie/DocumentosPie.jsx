import React, { useState, useEffect, useMemo, useRef, useCallback, createContext, useContext } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { mapaFU } from './mapaFU';
import { adaptarResultados } from './resultadosEvatest';
import { aplicarEvatest, hayDatosEvatest, estudianteEvatest } from './desdeEvatest';
import './documentos-pie.css';

/* ============ HELPERS Y ESTADO ============ */
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36);
const hoy = () => new Date().toISOString().slice(0, 10);
const P = (q) => `⟨pendiente: ${q}⟩`;
const fFecha = (iso) => { if (!iso) return P('fecha'); const [a, m, d] = String(iso).split('-'); return a && m && d ? `${d}/${m}/${a}` : P('fecha'); };
const fRut = (v) => { const s = String(v || '').replace(/[^0-9kK]/g, '').toUpperCase(); if (s.length < 2) return s; return s.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + s.slice(-1); };
const rutOk = (v) => { const s = String(v || '').replace(/[^0-9kK]/g, '').toUpperCase(); if (s.length < 7) return false; let sum = 0, m = 2; for (let i = s.length - 2; i >= 0; i--) { sum += +s[i] * m; m = m === 7 ? 2 : m + 1; } const r = 11 - (sum % 11); return (r === 11 ? '0' : r === 10 ? 'K' : '' + r) === s.slice(-1); };
const first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const edad = (fnac, ref = hoy()) => { if (!fnac) return P('fecha de nacimiento'); const [a, m, d] = fnac.split('-').map(Number), [A, M, D] = ref.split('-').map(Number); let t = (A - a) * 12 + (M - m) - (D < d ? 1 : 0); if (t < 0) return P('fecha de nacimiento'); const y = Math.floor(t / 12), mm = t % 12; return `${y} ${y === 1 ? 'año' : 'años'}${mm ? ` ${mm} ${mm === 1 ? 'mes' : 'meses'}` : ''}`; };
const rel = (ts) => { const d = Math.floor((Date.now() - ts) / 864e5); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`; };
const getIn = (o, p) => p.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
const setIn = (o, p, v) => { const ks = p.split('.'); const c = { ...o }; let cur = c; for (let i = 0; i < ks.length - 1; i++) { cur[ks[i]] = Array.isArray(cur[ks[i]]) ? [...cur[ks[i]]] : { ...(cur[ks[i]] || {}) }; cur = cur[ks[i]]; } cur[ks[ks.length - 1]] = v; return c; };

/* ============ CATÁLOGOS ============ */
const DX = [
  { id: 'DEA', label: 'Dificultades Específicas del Aprendizaje', nee: 'NEET', fu: 'DEA' },
  { id: 'FIL', label: 'Funcionamiento Intelectual Limítrofe', nee: 'NEET', fu: 'FIL' },
  { id: 'TEL', label: 'Trastorno Específico del Lenguaje', nee: 'NEET', fu: 'TEL' },
  { id: 'TDAH', label: 'Déficit Atencional e Hiperactividad', nee: 'NEET', fu: 'TDAH' },
  { id: 'TEA', label: 'Trastorno del Espectro Autista / CEA', nee: 'NEEP', fu: 'TEA' },
  { id: 'DI', label: 'Discapacidad Intelectual', nee: 'NEEP', fu: 'DI' },
  { id: 'DV', label: 'Discapacidad Visual', nee: 'NEEP', fu: null },
  { id: 'DA', label: 'Discapacidad Auditiva', nee: 'NEEP', fu: null },
  { id: 'DM', label: 'Discapacidad Motora', nee: 'NEEP', fu: null },
  { id: 'DMU', label: 'Discapacidad Múltiple', nee: 'NEEP', fu: null },
];
const dxLabel = (id) => DX.find((d) => d.id === id)?.label || id;
const CAS16 = [
  { id: 'DI_LEVE', label: 'Discapacidad Intelectual Leve', dx: 'DI' }, { id: 'DI_MOD', label: 'Discapacidad Intelectual Moderada', dx: 'DI' },
  { id: 'DI_SEV', label: 'Discapacidad Intelectual Severa', dx: 'DI' }, { id: 'DI_PROF', label: 'Discapacidad Intelectual Profunda', dx: 'DI' },
  { id: 'DEA', label: 'Dificultades Específicas del Aprendizaje', dx: 'DEA' }, { id: 'FIL', label: 'Funcionamiento Intelectual Limítrofe', dx: 'FIL' },
  { id: 'TEL_EXP', label: 'TEL Expresivo', dx: 'TEL' }, { id: 'TEL_MIX', label: 'TEL Mixto', dx: 'TEL' }, { id: 'TEL_REC', label: 'TEL Receptivo', dx: 'TEL' },
  { id: 'TDAH', label: 'Trastorno por Déficit Atencional', dx: 'TDAH' }, { id: 'TEA', label: 'Trastorno del Espectro Autista / CEA', dx: 'TEA' },
  { id: 'DV', label: 'Discapacidad Visual', dx: 'DV' }, { id: 'DA', label: 'Discapacidad Auditiva', dx: 'DA' },
  { id: 'DM', label: 'Discapacidad Motora', dx: 'DM' }, { id: 'DMU', label: 'Discapacidad Múltiple', dx: 'DMU' }, { id: 'OTRA', label: 'Otra NEE', dx: 'OTRA' },
];
const cas16 = (c) => CAS16.map((x) => { let on = c.dx.ids.includes(x.dx); if (x.dx === 'DI') on = on && c.dx.sub.di === x.id; if (x.dx === 'TEL') on = on && c.dx.sub.tel === x.id; return { ...x, on }; });
const CURSOS = ['Prekínder', 'Kínder', '1° Básico', '2° Básico', '3° Básico', '4° Básico', '5° Básico', '6° Básico', '7° Básico', '8° Básico', '1° Medio', '2° Medio', '3° Medio', '4° Medio'];
const PESC = [{ v: 1, label: 'En inicio' }, { v: 2, label: 'En desarrollo' }, { v: 3, label: 'Logrado' }, { v: 'NO', label: 'N/O' }];
const PPED = ['Seguir instrucciones de dos o tres pasos', 'Comprender las consignas de las tareas', 'Mantener la atención durante la actividad', 'Iniciar las tareas con autonomía', 'Organizar sus materiales de trabajo', 'Finalizar las tareas en el tiempo previsto', 'Aplicar estrategias de lectura', 'Producir textos con apoyos', 'Resolver problemas matemáticos con material concreto', 'Pedir ayuda cuando la necesita'].map((label, i) => ({ id: 'p' + i, label }));
const PSOC = ['Comunicarse con sus pares', 'Iniciar interacciones sociales', 'Respetar turnos de habla', 'Expresar emociones con palabras', 'Regular la frustración con apoyo', 'Aceptar las normas de convivencia', 'Participar en trabajos grupales', 'Resolver conflictos con mediación', 'Ajustar su lenguaje al interlocutor', 'Mantener vínculos estables con pares y adultos'].map((label, i) => ({ id: 's' + i, label }));
const mk = (amb, tipo, ts) => ts.map((txt, i) => ({ id: `${amb}_${tipo === 'D' ? 'd' : 'f'}${i}`, amb, tipo, txt }));
const CHIPS = [
  ...mk('cognitivo', 'F', ['comprende instrucciones concretas y familiares', 'establece relaciones de causa y efecto con apoyo visual', 'recuerda rutinas y secuencias trabajadas', 'transfiere aprendizajes a situaciones similares con mediación']),
  ...mk('cognitivo', 'D', ['sostener el razonamiento abstracto sin apoyo concreto', 'generalizar aprendizajes a contextos nuevos', 'anticipar consecuencias de sus acciones', 'organizar la información de tareas complejas']),
  ...mk('lenguaje', 'F', ['comprende vocabulario de uso cotidiano', 'narra experiencias personales con secuencia temporal', 'amplía su vocabulario con apoyo contextual', 'formula preguntas para aclarar dudas']),
  ...mk('lenguaje', 'D', ['comprender consignas largas o con doble instrucción', 'estructurar oraciones complejas', 'inferir información implícita en textos orales', 'adaptar su lenguaje al interlocutor']),
  ...mk('socioemocional', 'F', ['establece vínculos afectivos con adultos de referencia', 'expresa agrado y desagrado de forma comprensible', 'acepta la compañía de sus pares en actividades estructuradas', 'reconoce emociones básicas propias y ajenas']),
  ...mk('socioemocional', 'D', ['regular la frustración ante el error', 'anticipar cambios de actividad', 'resolver conflictos con pares sin mediación', 'expresar emociones con palabras en momentos de desregulación']),
  ...mk('motor', 'F', ['coordina movimientos gruesos en juegos y desplazamientos', 'realiza trazos con prensión funcional', 'participa en actividades de motricidad fina con modelos a la vista', 'tolera el trabajo de mesa en periodos acordados']),
  ...mk('motor', 'D', ['mantener la precisión del trazo en tareas extensas', 'coordinar movimientos finos con velocidad', 'organizar su postura y espacio de trabajo', 'modular la fuerza al manipular materiales']),
  ...mk('autonomia', 'F', ['organiza sus materiales con recordatorios visuales', 'sigue la rutina de la jornada con anticipadores', 'solicita ayuda cuando la necesita', 'cuida sus pertenencias con supervisión ocasional']),
  ...mk('autonomia', 'D', ['iniciar tareas sin mediación del adulto', 'administrar el tiempo disponible para una actividad', 'resolver imprevistos de la rutina de forma autónoma', 'trasladarse entre espacios con autorregulación']),
  ...mk('sensorial', 'F', ['responde de forma regulada a los estímulos habituales del aula', 'utiliza apoyos sensoriales acordados para autorregularse', 'tolera actividades grupales en espacios conocidos']),
  ...mk('sensorial', 'D', ['regular la respuesta ante ruidos intensos o impredecibles', 'sostener la calma en espacios con alta estimulación', 'transitar entre actividades con alta demanda sensorial']),
  ...mk('lectura', 'F', ['reconoce palabras de uso frecuente', 'lee textos breves con apoyo de imágenes', 'responde preguntas literales sobre lo leído', 'muestra interés por la lectura compartida']),
  ...mk('lectura', 'D', ['decodificar palabras nuevas o de estructura compleja', 'sostener la fluidez lectora en textos extensos', 'inferir el sentido global de un texto', 'monitorear su propia comprensión al leer']),
  ...mk('escritura', 'F', ['escribe su nombre y datos personales', 'produce oraciones simples con apoyo visual', 'copia textos breves respetando el modelo', 'comunica ideas por escrito con organizadores']),
  ...mk('escritura', 'D', ['segmentar palabras al escribir', 'aplicar reglas ortográficas de uso frecuente', 'planificar y revisar sus propios textos', 'sostener la legibilidad en escrituras extensas']),
  ...mk('matematica', 'F', ['cuenta y compara cantidades con material concreto', 'resuelve adiciones y sustracciones con apoyo', 'reconoce patrones y secuencias', 'aplica estrategias de cálculo aprendidas con modelos']),
  ...mk('matematica', 'D', ['resolver problemas de varios pasos sin mediación', 'comprender el valor posicional', 'automatizar combinaciones numéricas', 'interpretar enunciados matemáticos']),
  ...mk('familia', 'F', ['cuenta con una familia que valora la escolaridad', 'recibe acompañamiento en casa para las tareas', 'la familia mantiene comunicación con el equipo PIE']),
  ...mk('familia', 'D', ['coordinar horarios de apoyo en el hogar', 'sostener rutinas de estudio en casa', 'acceder a controles de salud programados']),
  ...mk('tea_comunicacion', 'F', ['inicia interacciones con adultos de confianza', 'comunica necesidades mediante los apoyos acordados']),
  ...mk('tea_comunicacion', 'D', ['iniciar y mantener intercambios comunicativos con pares', 'interpretar claves sociales implícitas']),
  ...mk('tea_flexibilidad', 'F', ['participa con agrado en rutinas conocidas', 'acepta cambios cuando se le anticipan']),
  ...mk('tea_flexibilidad', 'D', ['transitar entre actividades sin anticipación', 'tolerar modificaciones imprevistas de la rutina']),
  ...mk('tea_regulacion', 'F', ['utiliza estrategias de calma acordadas con el equipo', 'recupera la calma con acompañamiento del adulto']),
  ...mk('tea_regulacion', 'D', ['regular la activación emocional en situaciones sociales demandantes', 'identificar señales corporales de sobrecarga']),
  ...mk('tea_intereses', 'F', ['profundiza en temas de su interés con gran dedicación', 'comparte sus intereses cuando se le abre el espacio']),
  ...mk('tea_intereses', 'D', ['alternar entre temas de interés propio y contenidos curriculares', 'flexibilizar el foco de atención en actividades grupales']),
  ...mk('tea_autonomia', 'F', ['sigue secuencias visuales de trabajo de forma independiente', 'anticipa su jornada mediante apoyos visuales']),
  ...mk('tea_autonomia', 'D', ['organizar tareas de varios pasos sin apoyos visuales', 'generalizar rutinas aprendidas a espacios nuevos']),
  ...mk('tdah_atencion', 'F', ['sostiene la atención en tareas breves y novedosas', 'retoma la tarea con recordatorios del adulto']),
  ...mk('tdah_atencion', 'D', ['sostener la atención en tareas extensas o repetitivas', 'filtrar distractores del entorno']),
  ...mk('tdah_inhibicion', 'F', ['espera turnos con apoyos visuales', 'detiene su conducta cuando se le recuerda la norma']),
  ...mk('tdah_inhibicion', 'D', ['inhibir respuestas impulsivas en actividades grupales', 'esperar turnos sin mediación']),
  ...mk('tdah_planificacion', 'F', ['organiza su trabajo con listas de pasos', 'administra el tiempo con temporizadores acordados']),
  ...mk('tdah_planificacion', 'D', ['planificar los pasos de una tarea compleja', 'estimar el tiempo que demanda una actividad']),
  ...mk('tdah_regulacion', 'F', ['acepta pausas activas como estrategia de autorregulación', 'expresa su malestar con palabras cuando se le acompaña']),
  ...mk('tdah_regulacion', 'D', ['regular la intensidad de sus reacciones ante la frustración', 'sostener la calma en tareas de alta demanda']),
  ...mk('tel_fonologico', 'F', ['discrimina sonidos del habla con apoyo del modelo', 'produce palabras familiares de forma inteligible']),
  ...mk('tel_fonologico', 'D', ['discriminar fonemas similares', 'producir secuencias fonológicas complejas']),
  ...mk('tel_morfosintaxis', 'F', ['construye oraciones simples comprensibles', 'usa conectores básicos al narrar']),
  ...mk('tel_morfosintaxis', 'D', ['estructurar oraciones con concordancia completa', 'usar tiempos verbales complejos']),
  ...mk('tel_semantica', 'F', ['comprende vocabulario concreto y familiar', 'asocia palabras nuevas con apoyo visual']),
  ...mk('tel_semantica', 'D', ['comprender vocabulario abstracto', 'establecer relaciones de significado entre palabras']),
  ...mk('tel_pragmatica', 'F', ['saluda y responde en intercambios conocidos', 'mantiene el tema con apoyo del interlocutor']),
  ...mk('tel_pragmatica', 'D', ['iniciar conversaciones con interlocutores nuevos', 'ajustar el mensaje al contexto comunicativo']),
  ...mk('fil_ritmo', 'F', ['avanza de forma sostenida con apoyos frecuentes', 'consolida aprendizajes con práctica distribuida']),
  ...mk('fil_ritmo', 'D', ['sostener el ritmo del grupo curso sin ajustes', 'consolidar aprendizajes con pocas repeticiones']),
  ...mk('fil_razonamiento', 'F', ['resuelve tareas concretas con mediación verbal', 'comprende relaciones simples entre conceptos']),
  ...mk('fil_razonamiento', 'D', ['razonar sobre contenidos abstractos', 'transferir estrategias a problemas nuevos']),
  ...mk('fil_generalizacion', 'F', ['aplica lo aprendido en situaciones practicadas', 'reconoce cuándo usar una estrategia conocida']),
  ...mk('fil_generalizacion', 'D', ['generalizar aprendizajes a asignaturas distintas', 'adaptar estrategias aprendidas a tareas nuevas']),
  ...mk('fil_autonomia', 'F', ['trabaja de forma autónoma en tareas conocidas', 'usa apoyos visuales para organizarse']),
  ...mk('fil_autonomia', 'D', ['iniciar y sostener tareas nuevas sin mediación', 'administrar el tiempo de trabajo autónomo']),
  ...mk('di_conceptual', 'F', ['lee palabras funcionales de su entorno', 'maneja nociones de cantidad con material concreto']),
  ...mk('di_conceptual', 'D', ['comprender contenidos abstractos del currículum', 'aplicar aprendizajes escolares a la vida diaria sin mediación']),
  ...mk('di_social', 'F', ['participa en juegos grupales con reglas simples', 'establece vínculos con pares y adultos']),
  ...mk('di_social', 'D', ['interpretar normas sociales implícitas', 'resolver situaciones sociales complejas sin apoyo']),
  ...mk('di_practica', 'F', ['realiza actividades de autocuidado de forma autónoma', 'se desplaza por espacios conocidos con seguridad']),
  ...mk('di_practica', 'D', ['organizar actividades de la vida diaria de varios pasos', 'manejar dinero y tiempo de forma autónoma']),
  ...mk('reco_establecimiento', 'R', ['garantizar la continuidad de los apoyos en todas las asignaturas', 'coordinar espacios de trabajo colaborativo entre docentes y equipo PIE', 'mantener anticipadores visuales en espacios comunes']),
  ...mk('reco_aula', 'R', ['fragmentar las tareas en pasos breves con verificación de comprensión', 'anticipar cambios de actividad y evaluaciones', 'ubicar al estudiante cerca del docente y lejos de distractores', 'entregar instrucciones de un paso a la vez con apoyo visual', 'otorgar tiempo adicional y pausas activas', 'evaluar con formatos diversificados y rúbricas conocidas']),
  ...mk('reco_estudiante', 'R', ['usar una agenda visual de la jornada', 'solicitar ayuda con una señal acordada', 'emplear organizadores gráficos para planificar sus textos', 'utilizar material concreto en matemática']),
  ...mk('reco_familia', 'R', ['mantener una rutina breve y estable de estudio en casa', 'reforzar los logros cotidianos con reconocimiento verbal', 'asistir a las entrevistas y controles programados', 'comunicar al equipo PIE cambios relevantes en casa']),
  ...mk('reco_salud', 'R', ['mantener los controles con especialistas al día', 'compartir con el equipo PIE los informes de salud actualizados', 'asegurar horarios de sueño y alimentación estables']),
  ...mk('reco_comunitario', 'R', ['vincular a la familia con redes de apoyo del sector', 'explorar talleres municipales acordes a sus intereses']),
  ...mk('reco_sociofamiliar', 'R', ['sostener espacios de conversación diaria sobre la jornada escolar', 'organizar un horario familiar que incluya descanso y juego']),
  ...mk('reco_personal', 'R', ['reconocer y nombrar sus emociones con apoyo del adulto', 'usar estrategias de calma acordadas en casa y en el liceo']),
  ...mk('reco_otros', 'R', ['coordinar apoyos con especialistas externos que atienden al estudiante']),
];
const chipsDe = (amb, tipo) => CHIPS.filter((c) => c.amb === amb && (!tipo || c.tipo === tipo));
const chipById = (id) => CHIPS.find((c) => c.id === id);
const AMB = [
  { id: 'cognitivo', label: 'Cognitivo' }, { id: 'lenguaje', label: 'Lenguaje y comunicación' }, { id: 'socioemocional', label: 'Socioemocional' },
  { id: 'motor', label: 'Motor' }, { id: 'autonomia', label: 'Autonomía' }, { id: 'sensorial', label: 'Sensorial' },
  { id: 'lectura', label: 'Lectura' }, { id: 'escritura', label: 'Escritura' }, { id: 'matematica', label: 'Matemática' }, { id: 'familia', label: 'Familia y contexto' },
];
const AMBDX = {
  TEA: [{ id: 'tea_comunicacion', label: 'Comunicación e interacción social' }, { id: 'tea_flexibilidad', label: 'Flexibilidad y rutinas' }, { id: 'tea_regulacion', label: 'Regulación sensorial y emocional' }, { id: 'tea_intereses', label: 'Intereses' }, { id: 'tea_autonomia', label: 'Autonomía' }],
  TDAH: [{ id: 'tdah_atencion', label: 'Atención sostenida' }, { id: 'tdah_inhibicion', label: 'Control inhibitorio' }, { id: 'tdah_planificacion', label: 'Planificación y organización' }, { id: 'tdah_regulacion', label: 'Regulación emocional' }],
  DEA: [{ id: 'lectura', label: 'Lectura' }, { id: 'escritura', label: 'Escritura' }, { id: 'matematica', label: 'Matemática' }],
  TEL: [{ id: 'tel_fonologico', label: 'Fonético-fonológico' }, { id: 'tel_morfosintaxis', label: 'Morfosintáctico' }, { id: 'tel_semantica', label: 'Semántico' }, { id: 'tel_pragmatica', label: 'Pragmático' }],
  FIL: [{ id: 'fil_ritmo', label: 'Ritmo de aprendizaje' }, { id: 'fil_razonamiento', label: 'Razonamiento' }, { id: 'fil_generalizacion', label: 'Generalización' }, { id: 'fil_autonomia', label: 'Autonomía' }],
  DI: [{ id: 'di_conceptual', label: 'Adaptativa: conceptual' }, { id: 'di_social', label: 'Adaptativa: social' }, { id: 'di_practica', label: 'Adaptativa: práctica' }],
};
const RECO = [
  { id: 'establecimiento', label: 'Establecimiento', doc: 'PS' }, { id: 'aula', label: 'Equipo de aula', doc: 'PS' },
  { id: 'estudiante', label: 'Estudiante', doc: 'PS' }, { id: 'familia', label: 'Familia', doc: 'PS' },
  { id: 'sociofamiliar', label: 'Sociofamiliar', doc: 'MU' }, { id: 'personal', label: 'Personal', doc: 'MU' },
  { id: 'salud', label: 'Salud', doc: 'MU' }, { id: 'comunitario', label: 'Comunitario', doc: 'MU' }, { id: 'otros', label: 'Otros', doc: 'AMBOS' },
];
const ESC = [
  { id: 'apoyoGeneral', amb: 'cognitivo', label: 'Nivel de apoyo general', ops: ['requiere apoyo permanente del adulto', 'requiere apoyo frecuente del adulto', 'requiere apoyo ocasional del adulto', 'trabaja de forma autónoma con apoyos visuales'] },
  { id: 'ritmo', amb: 'cognitivo', label: 'Ritmo de aprendizaje', ops: ['requiere mayor tiempo y repetición que el grupo curso', 'avanza a ritmo similar al grupo curso con apoyos', 'avanza a ritmo similar al grupo curso'] },
  { id: 'regulacion', amb: 'socioemocional', label: 'Regulación emocional', ops: ['requiere co-regulación del adulto ante desbordes', 'se regula con acompañamiento del adulto', 'se regula con recordatorios breves', 'autorregula con estrategias aprendidas'] },
  { id: 'comprensionOral', amb: 'lenguaje', label: 'Comprensión oral', ops: ['comprende mensajes simples con apoyo contextual', 'comprende mensajes cotidianos de complejidad media', 'comprende mensajes complejos del aula'] },
  { id: 'expresionOral', amb: 'lenguaje', label: 'Expresión oral', ops: ['se expresa con palabras y frases simples', 'se expresa con oraciones completas en contextos conocidos', 'se expresa con fluidez y vocabulario variado'] },
  { id: 'motricidadFina', amb: 'motor', label: 'Motricidad fina', ops: ['requiere apoyo para tareas de precisión', 'realiza tareas finas con modelos y tiempo adicional', 'realiza tareas finas con precisión y ritmo adecuados'] },
  { id: 'motricidadGruesa', amb: 'motor', label: 'Motricidad gruesa', ops: ['requiere apoyo en coordinación y equilibrio', 'coordina movimientos gruesos en actividades estructuradas', 'coordina movimientos gruesos con seguridad y fluidez'] },
  { id: 'autonomia', amb: 'autonomia', label: 'Autonomía en la jornada', ops: ['requiere mediación permanente del adulto', 'se organiza con apoyos visuales y recordatorios', 'se organiza de forma autónoma en rutinas conocidas'] },
  { id: 'sensorial', amb: 'sensorial', label: 'Respuesta sensorial', ops: ['requiere ajustes ambientales permanentes', 'se beneficia de pausas y apoyos sensoriales', 'responde de forma regulada al ambiente habitual'] },
];
const INS = [
  { id: 'entrevista_apoderado', label: 'Entrevista al apoderado/a' }, { id: 'entrevista_docente', label: 'Entrevista al docente de aula' },
  { id: 'entrevista_estudiante', label: 'Entrevista al estudiante' }, { id: 'observacion_aula', label: 'Observación de aula' },
  { id: 'pauta_obs', label: 'Pauta de observación pedagógica (anexo)' }, { id: 'evatest', label: 'Pruebas pedagógicas EVATEST (lectura, escritura, matemática)' },
  { id: 'prolec', label: 'PROLEC-R / PROLEC-SE' }, { id: 'wisc', label: 'WISC-V' }, { id: 'raven', label: 'Test de Raven' },
  { id: 'bender', label: 'Test de Bender' }, { id: 'fono', label: 'Evaluación fonoaudiológica' }, { id: 'to', label: 'Evaluación de Terapia Ocupacional' },
  { id: 'paci', label: 'Seguimiento de objetivos PACI' }, { id: 'informes_previos', label: 'Revisión de informes anteriores' },
];
const ADJ = [
  { id: 'informeMedico', label: 'Informe médico / neurológico' }, { id: 'informePsicologico', label: 'Informe psicológico' },
  { id: 'informeFonoaudiologico', label: 'Informe fonoaudiológico' }, { id: 'informeTO', label: 'Informe de Terapia Ocupacional' },
  { id: 'informesPIE', label: 'Informes PIE anteriores' }, { id: 'certificadoNacimiento', label: 'Certificado de nacimiento' },
  { id: 'informeEscuelaAnterior', label: 'Informe de escuela anterior' }, { id: 'otros', label: 'Otros documentos' },
];
const ROLES = [
  { id: 'educador', label: 'Educador/a Diferencial' }, { id: 'psicologo', label: 'Psicólogo/a' }, { id: 'to', label: 'Terapeuta Ocupacional' },
  { id: 'fono', label: 'Fonoaudiólogo/a' }, { id: 'psiquiatra', label: 'Psiquiatra' }, { id: 'neurologo', label: 'Neurólogo/a' }, { id: 'otro', label: 'Otro profesional' },
];
const APOYOS = [
  { id: 'personal', label: 'Personal' }, { id: 'curricular', label: 'Curricular' }, { id: 'medios', label: 'Medios y recursos' },
  { id: 'organizativo', label: 'Organizativo' }, { id: 'familiar', label: 'Familiar' }, { id: 'social', label: 'Social (DI)' }, { id: 'otros', label: 'Otros' },
];
const EFEC = ['Efectivo', 'Medianamente efectivo', 'Poco efectivo'];
const EFE_ANT = { Eficaz: 'Efectivo', 'Parcialmente eficaz': 'Medianamente efectivo', 'No eficaz': 'Poco efectivo' };
const efeN = (v) => EFE_ANT[v] || v || '';
const AMBITOS_GEN = [['curricular', 'curricular general'], ['asignaturas', 'asignaturas específicas'], ['lenguaje', 'lenguaje oral'], ['afectivo', 'afectivo social'], ['adaptativo', 'funcionamiento adaptativo'],
  ['autonomia', 'autonomía'], ['cognitivas', 'funciones cognitivas'], ['ejecutivas', 'funciones ejecutivas'], ['comunicacion', 'comunicación'], ['adaptacionSocial', 'adaptación social'], ['otros', 'otro(s)']];
const APOYO_FRASES = {
  personal: ['Trabajo colaborativo con docente de aula en el aula común', 'Trabajo en aula de recursos en grupo reducido', 'Apoyo individual con educador/a diferencial', 'Mediación del adulto en lectura y escritura', 'Seguimiento y retroalimentación semanal'],
  curricular: ['Adecuaciones de acceso (tiempo adicional, lectura mediada de enunciados)', 'Adecuaciones curriculares no significativas', 'Evaluación diferenciada', 'Plan de Adecuación Curricular Individual (PACI)', 'Priorización de objetivos de aprendizaje'],
  medios: ['Material concreto y organizadores gráficos', 'Textos de lectura graduada', 'Apoyos visuales y pictogramas', 'Recursos tecnológicos y software de apoyo', 'Material de escritura adaptado'],
  organizativo: ['Ubicación preferente en la sala', 'Anticipación de evaluaciones y actividades', 'Pausas activas y tiempos flexibles', 'Planificación conjunta docente–PIE', 'Horario de apoyo coordinado con el curso'],
  familiar: ['Entrevistas periódicas con el apoderado', 'Pauta de apoyo en el hogar', 'Orientaciones para el estudio en casa', 'Coordinación con redes externas de salud', 'Seguimiento de asistencia y compromisos'],
  social: ['Entrenamiento en habilidades sociales', 'Apoyo en autonomía y rutinas diarias', 'Trabajo en conducta adaptativa'],
  otros: ['Coordinación con redes externas', 'Apoyo del equipo psicosocial', 'Acompañamiento en recreos y espacios no estructurados'],
};
const frasesDe = (d) => String(d || '').split(';').map((x) => x.trim()).filter(Boolean);
const OBJETO = 'Entregar a la familia información clara y cercana sobre el proceso educativo de su hijo/a, los avances observados durante el periodo, los apoyos entregados por el equipo PIE y las sugerencias para el próximo ciclo, fortaleciendo el trabajo colaborativo entre la familia y la escuela.';

const FIJOS = {
  estab: { nombre: 'Centro Educacional Baldomero Lillo', rbd: '10542', comuna: 'San Bernardo', director: '' },
  prof: { educador: { on: true, nombre: 'Rodrigo Peñaloza Flores', rut: '', titulo: 'Educador Diferencial' }, coord: { nombre: '', rut: '' },
    psicologo: { on: false, nombre: '', rut: '' }, to: { on: false, nombre: '', rut: '' }, fono: { on: false, nombre: '', rut: '' },
    psiquiatra: { on: false, nombre: '', rut: '' }, neurologo: { on: false, nombre: '', rut: '' }, otro: { on: false, nombre: '', rut: '' } },
};
const ck0 = () => ({ F: [], D: [], esc: {} });
const ap0 = () => ({ desc: '', efe: '', cont: null, obs: '' });
function casoNuevo(fijos = FIJOS) {
  return { id: uid(), createdAt: Date.now(), updatedAt: Date.now(), meta: { fecha: hoy() },
    est: { nombre: '', social: '', rut: '', fnac: '', sexo: '', curso: '', dir: '', tel: '' },
    estab: { ...FIJOS.estab, ...fijos.estab }, apo: { nombre: '', parentesco: '', tel: '' },
    prof: JSON.parse(JSON.stringify({ ...FIJOS.prof, ...fijos.prof })), docente: { nombre: '', asig: '' },
    dx: { ids: [], sub: { di: '', tel: '', tdah: '' }, fecha: '', entidad: '', cambios: null, mantiene: null, requiere: null },
    motivo: 'reevaluacion', motivoOtro: '', hist: { tray: '', repi: null, repiCurso: '', previos: '' },
    ev: { min: '', paciL: '', paciT: '', notas: [], citadas: '', asistidas: '', horas: '', asis: '' },
    ins: [], adj: {}, pauta: { fecha: '', ped: Array(10).fill(null), soc: Array(10).fill(null) },
    chk: {}, apoyos: { personal: ap0(), curricular: ap0(), medios: ap0(), organizativo: ap0(), familiar: ap0(), social: ap0(), otros: ap0() },
    dec: { valor: '', fecha: '', fund: '' }, ax: { resp: 'coord', amb: [], nuevasEv: '', nuevosApoyos: '' }, txt: {} };
}
function casoDemo(fijos) {
  const c = casoNuevo(fijos);
  Object.assign(c.est, { nombre: 'Valentina Ignacia Rojas Pérez', social: 'Valentina', rut: '245678908', fnac: '2016-05-14', sexo: 'F', curso: '5° Básico', dir: 'Pasaje Los Aromos 234, San Bernardo', tel: '+56 9 8765 4321' });
  Object.assign(c.apo, { nombre: 'Claudia Pérez Muñoz', parentesco: 'Madre', tel: '+56 9 8765 4321' });
  Object.assign(c.docente, { nombre: 'María Fernanda Lagos Riquelme', asig: 'Lenguaje y Comunicación' });
  Object.assign(c.dx, { ids: ['DEA', 'TDAH'], fecha: '2025-03-12', entidad: 'Neurología infantil (informe adjunto)', cambios: false, mantiene: true, requiere: true });
  Object.assign(c.hist, { tray: 'Escolaridad regular desde prekínder en el mismo establecimiento, con asistencia estable.', repi: false, previos: 'Apoyo PIE desde 3° básico: 2 horas semanales de trabajo colaborativo en aula común.' });
  Object.assign(c.ev, { min: 12, paciL: 7, paciT: 10, notas: [{ asig: 'Lenguaje y Comunicación', nota: '5.2' }, { asig: 'Matemática', nota: '4.8' }, { asig: 'Historia', nota: '5.6' }], citadas: 3, asistidas: 2, horas: 6, asis: 92 });
  c.ins = [{ id: 'observacion_aula', fecha: '2026-11-10' }, { id: 'pauta_obs', fecha: '2026-11-12' }, { id: 'evatest', fecha: '2026-11-20' }, { id: 'entrevista_apoderado', fecha: '2026-10-05' }, { id: 'entrevista_docente', fecha: '2026-11-05' }];
  c.adj = { informeMedico: { on: true, n: 1 }, informesPIE: { on: true, n: 2 }, certificadoNacimiento: { on: true, n: 1 } };
  c.pauta = { fecha: '2026-11-12', ped: [3, 3, 2, 2, 3, 2, 1, 2, 3, 2], soc: [3, 2, 2, 3, 2, 3, 2, 2, 'NO', 3] };
  const s = (a, F, D, esc = {}) => { c.chk[a] = { F, D, esc }; };
  s('cognitivo', ['cognitivo_f0', 'cognitivo_f2'], ['cognitivo_d1'], { apoyoGeneral: 2, ritmo: 0 });
  s('lenguaje', ['lenguaje_f0', 'lenguaje_f3'], ['lenguaje_d0']);
  s('socioemocional', ['socioemocional_f0', 'socioemocional_f3'], ['socioemocional_d0', 'socioemocional_d2'], { regulacion: 1 });
  s('motor', ['motor_f0', 'motor_f1'], []); s('autonomia', ['autonomia_f0', 'autonomia_f2'], ['autonomia_d0'], { autonomia: 2 });
  s('sensorial', ['sensorial_f0'], [], { sensorial: 1 });
  s('lectura', ['lectura_f0', 'lectura_f2', 'lectura_f3'], ['lectura_d0', 'lectura_d1', 'lectura_d2']);
  s('escritura', ['escritura_f1', 'escritura_f3'], ['escritura_d0', 'escritura_d2']);
  s('matematica', ['matematica_f0', 'matematica_f1'], ['matematica_d0']);
  s('familia', ['familia_f0', 'familia_f2'], ['familia_d1']);
  s('tdah_atencion', ['tdah_atencion_f0', 'tdah_atencion_f1'], ['tdah_atencion_d0', 'tdah_atencion_d1']);
  s('tdah_inhibicion', ['tdah_inhibicion_f0'], ['tdah_inhibicion_d1']);
  s('tdah_planificacion', ['tdah_planificacion_f0'], ['tdah_planificacion_d0']);
  s('tdah_regulacion', ['tdah_regulacion_f0'], ['tdah_regulacion_d0']);
  s('reco_aula', ['reco_aula_f0', 'reco_aula_f1', 'reco_aula_f4'], []);
  s('reco_familia', ['reco_familia_f0', 'reco_familia_f2'], []);
  s('reco_estudiante', ['reco_estudiante_f0', 'reco_estudiante_f1'], []);
  s('reco_establecimiento', ['reco_establecimiento_f0'], []);
  s('reco_salud', ['reco_salud_f0'], []); s('reco_sociofamiliar', ['reco_sociofamiliar_f0'], []);
  c.apoyos.personal = { desc: 'Educadora diferencial en aula común (2 h semanales) y trabajo en grupo diferencial', efe: 'Efectivo', cont: true, obs: 'Coordinación semanal con docente de asignatura' };
  c.apoyos.curricular = { desc: 'Adecuaciones de acceso: apoyos visuales, tiempo adicional y lectura mediada de enunciados', efe: 'Efectivo', cont: true, obs: '' };
  c.apoyos.medios = { desc: 'Material concreto, organizadores gráficos y textos de lectura graduada', efe: 'Medianamente efectivo', cont: true, obs: 'Requiere renovación de material de lectura' };
  c.apoyos.organizativo = { desc: 'Ubicación preferente y anticipación de evaluaciones', efe: 'Efectivo', cont: true, obs: '' };
  c.apoyos.familiar = { desc: 'Entrevistas mensuales y pauta de apoyo en el hogar', efe: 'Medianamente efectivo', cont: true, obs: 'Asistencia irregular a entrevistas' };
  c.dec = { valor: 'continua', fecha: '2026-12-18', fund: 'Se mantiene el apoyo especializado por persistencia de barreras en lectura y escritura, con progresos sostenidos.' };
  return c;
}
const KEY = 'evatest_pie_v3';
const storeInit = () => { const d = casoNuevo(FIJOS); return { casos: [d], activoId: d.id, anonim: false, fijos: FIJOS }; };
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (!s?.casos?.length) return storeInit(); s.fijos = s.fijos || FIJOS; return s; } catch { return storeInit(); } }
function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
function mask(txt, c) {
  let t = String(txt || ''); const reps = [];
  if (c.est.nombre) reps.push([c.est.nombre, 'N. N.']);
  if (c.est.social) reps.push([c.est.social, 'N.']);
  if (c.est.nombre) c.est.nombre.split(/\s+/).forEach((k) => k.length > 2 && reps.push([k, 'N.']));
  if (c.apo.nombre) { reps.push([c.apo.nombre, 'Apoderado/a']); c.apo.nombre.split(/\s+/).forEach((k) => k.length > 2 && reps.push([k, 'A.'])); }
  if (c.est.rut) { reps.push([fRut(c.est.rut), 'XX.XXX.XXX-X']); reps.push([c.est.rut, 'XXXXXXXX-X']); }
  [c.est.dir, c.est.tel, c.apo.tel].forEach((v) => v && reps.push([v, '—']));
  reps.sort((a, b) => b[0].length - a[0].length);
  for (const [de, a] of reps) if (de) t = t.split(de).join(a);
  return t;
}
function salida(c, anonim) {
  if (!anonim) return c;
  const s = JSON.parse(JSON.stringify(c));
  s.est.nombre = 'Estudiante N. N.'; s.est.social = 'N.'; s.est.rut = 'XXXXXXXXX'; s.est.dir = '—'; s.est.tel = '—';
  s.apo.nombre = 'Apoderado/a'; s.apo.tel = '—'; s.docente.nombre = s.docente.nombre ? mask(s.docente.nombre, c) : 'Docente de aula';
  return s;
}
const txtSalida = (c, anonim) => Object.fromEntries(Object.entries(c.txt || {}).map(([k, v]) => [k, { ...v, v: anonim ? mask(v.v, c) : v.v }]));

/* ============ REDACTORES ============ */
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const low = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const lis = (a) => { const x = a.filter(Boolean); return !x.length ? '' : x.length === 1 ? x[0] : x.slice(0, -1).join(', ') + ' y ' + x[x.length - 1]; };
function ctx(c, res) {
  const nom = c.est.social?.trim() || first(c.est.nombre) || P('nombre del estudiante');
  const chips = (a) => { const s = c.chk?.[a] || { F: [], D: [] }; return { F: s.F.map((i) => chipById(i)?.txt).filter(Boolean), D: s.D.map((i) => chipById(i)?.txt).filter(Boolean) }; };
  const esc = (id) => { const d = ESC.find((x) => x.id === id); if (!d) return null; const i = c.chk?.[d.amb]?.esc?.[id]; return i == null ? null : d.ops[i]; };
  const pauta = (g) => { const defs = g === 'ped' ? PPED : PSOC, vals = c.pauta?.[g] || []; const r = { log: [], des: [], ini: [], no: 0, tot: 0, fecha: c.pauta?.fecha };
    defs.forEach((d, i) => { const v = vals[i]; if (v == null) return; r.tot++; if (v === 3) r.log.push(low(d.label)); else if (v === 2) r.des.push(low(d.label)); else if (v === 1) r.ini.push(low(d.label)); else r.no++; }); return r; };
  const ev = c.ev, pruebas = res || {};
  const paci = () => { const l = +ev.paciL, t = +ev.paciT; return ev.paciL !== '' && t ? `ha logrado ${l} de ${t} objetivos de su PACI (${Math.round((l / t) * 100)}%)` : null; };
  const notas = () => { const ns = (ev.notas || []).filter((n) => n.asig && n.nota); if (!ns.length) return null; const p = ns.reduce((s, n) => s + +n.nota, 0) / ns.length; return `promedio de calificaciones ${p.toFixed(1)} (${ns.map((n) => `${n.asig}: ${n.nota}`).join('; ')})`; };
  const fF = (fs) => !fs.length ? null : `${cap(nom)} ${fs[0]}` + (fs.length > 1 ? `. Asimismo, ${lis(fs.slice(1))}` : '') + '.';
  const fD = (ds) => (ds.length ? `Requiere apoyos para ${lis(ds)}.` : null);
  const fE = (id) => { const p = esc(id); return p ? `En este ámbito, ${p}.` : null; };
  const u = (...s) => s.filter(Boolean).join(' ');
  const reco = (t) => chips('reco_' + t).F;
  const top = (tipo, n) => { const out = []; const ambs = ['cognitivo', 'lenguaje', 'socioemocional', 'lectura', 'escritura', 'matematica', 'autonomia', ...Object.keys(c.chk || {}).filter((k) => /^(tea|tdah|fil|di|tel)_/.test(k))];
    for (const a of ambs) for (const t of chips(a)[tipo] || []) if (!out.includes(t)) out.push(t); return out.slice(0, n); };
  return { c, nom, chips, esc, pauta, ev, pruebas, paci, notas, fF, fD, fE, u, reco, top };
}
function pautaTxt(x, titulo) {
  if (!x.tot) return P(titulo);
  const obs = x.tot - x.no;
  let s = `En la ${titulo}${x.fecha ? ` (${fFecha(x.fecha)})` : ''}, de ${obs} indicadores observados, ${x.log.length} se encuentran logrados, ${x.des.length} en desarrollo y ${x.ini.length} en inicio`;
  if (x.no) s += ` (${x.no} no observados)`; s += '.';
  if (x.log.length) s += ` Se destacan: ${lis(x.log)}.`;
  const med = [...x.ini, ...x.des]; if (med.length) s += ` Requieren mediación del adulto: ${lis(med)}.`;
  return s;
}
const pArea = (x, a) => (x.pruebas[a]?.texto ? `En la evaluación pedagógica de ${a === 'matematica' ? 'matemática' : a} se observa: ${x.pruebas[a].texto}.` : null);
function ivA(x) { const co = x.chips('cognitivo'), le = x.chips('lenguaje');
  return x.u(x.fF([...co.F, ...le.F]), pArea(x, 'lectura'), pArea(x, 'escritura'), pArea(x, 'matematica'), pautaTxt(x.pauta('ped'), 'pauta de observación pedagógica'),
    x.ev.min !== '' ? `Sostiene la atención aproximadamente ${x.ev.min} minutos en tareas mediadas.` : null, x.paci() ? `Durante el periodo ${x.paci()}.` : null,
    x.fD([...co.D, ...le.D]), x.fE('apoyoGeneral'), x.fE('ritmo')) || P('checklist cognitivo/comunicativo o pauta'); }
function ivB(x) { const so = x.chips('socioemocional'); const extra = [];
  for (const a of ['tdah_regulacion', 'tea_regulacion', 'tea_comunicacion', 'tea_flexibilidad']) { const ch = x.chips(a); if (ch.F.length || ch.D.length) extra.push(x.u(x.fF(ch.F), x.fD(ch.D))); }
  return x.u(x.fF(so.F), pautaTxt(x.pauta('soc'), 'pauta de observación socio-comunicativa'), x.fD(so.D), x.fE('regulacion'), ...extra) || P('checklist socioemocional o pauta'); }
function ivC(x) { const mo = x.chips('motor'), au = x.chips('autonomia'), se = x.chips('sensorial');
  return x.u(x.fF([...mo.F, ...au.F, ...se.F]), x.fD([...mo.D, ...au.D, ...se.D]), x.fE('motricidadFina'), x.fE('motricidadGruesa'), x.fE('autonomia'), x.fE('sensorial')) || P('checklists motor, autonomía o sensorial'); }
const corto = (s) => { const p = s.split('. '); return p.slice(0, 2).join('. ') + (p.length > 2 ? '.' : ''); };
const sug = (x, t, q) => (x.reco(t).length ? `Se sugiere ${lis(x.reco(t))}.` : P(q));
const R = {
  ps_II: (x) => { const m = x.c.motivo; const mo = m === 'ingreso' ? 'su ingreso al Programa de Integración Escolar' : m === 'reevaluacion' ? 'la reevaluación anual de sus necesidades educativas especiales' : x.c.motivoOtro || P('motivo');
    const ins = (x.c.ins || []).map((i) => { const d = INS.find((z) => z.id === i.id); return d ? d.label + (i.fecha ? ` (${fFecha(i.fecha)})` : '') : null; }).filter(Boolean);
    return x.u(`El presente informe se emite con motivo de ${mo}.`, ins.length ? `Instrumentos aplicados: ${lis(ins)}.` : P('instrumentos aplicados')); },
  ps_III: (x) => { const h = x.c.hist; return x.u(h.tray || P('trayectoria escolar'), h.repi === true ? `Registra repitencia en ${h.repiCurso || P('curso')}.` : h.repi === false ? 'No registra repitencia escolar.' : null, h.previos || null, x.ev.asis !== '' ? `Asistencia aproximada: ${x.ev.asis}%.` : null); },
  ps_IVa: ivA, ps_IVb: ivB, ps_IVc: ivC,
  ps_Va: (x) => corto(ivA(x)), ps_Vb: (x) => corto(ivB(x)), ps_Vc: (x) => corto(ivC(x)),
  ps_Vcon: (x) => { const fs = x.top('F', 4), ds = x.top('D', 4), ped = x.pauta('ped'), fam = x.chips('familia'), rec = [...x.reco('aula').slice(0, 2), ...x.reco('familia').slice(0, 1)];
    return x.u(fs.length ? `${cap(x.nom)} presenta fortalezas en ${lis(fs)}.` : P('fortalezas (chips)'),
      ds.length ? `Los principales desafíos se relacionan con ${lis(ds)}, entendidos en interacción con las barreras del contexto escolar.` : P('desafíos (chips)'),
      x.paci() ? `Se registran progresos: ${x.paci()}.` : ped.log.length ? `Se registran progresos en ${lis(ped.log.slice(0, 3))}.` : null,
      fam.F.length ? `El contexto familiar favorece el proceso: ${lis(fam.F)}.` : fam.D.length ? `Se identifican barreras de contexto: ${lis(fam.D)}.` : null,
      x.c.dx.mantiene === true ? 'Se mantienen las necesidades educativas especiales y la pertinencia de los apoyos especializados.' : null,
      rec.length ? `Se recomienda ${lis(rec)}.` : null); },
  ps_VIest: (x) => sug(x, 'establecimiento', 'sugerencias para el establecimiento'),
  ps_VIaula: (x) => sug(x, 'aula', 'sugerencias para el equipo de aula'),
  ps_VIestu: (x) => sug(x, 'estudiante', 'sugerencias para el estudiante'),
  ps_VIfam: (x) => sug(x, 'familia', 'sugerencias para la familia'),
  ps_VIotros: (x) => (x.reco('otros').length ? `Se sugiere ${lis(x.reco('otros'))}.` : 'Sin sugerencias adicionales registradas.'),
  mu_pav: (x) => { const fs = [...x.chips('lectura').F, ...x.chips('escritura').F, ...x.chips('matematica').F, ...x.chips('cognitivo').F].slice(0, 4); const p = x.pauta('ped');
    return x.u(fs.length ? `Durante este periodo, ${cap(x.nom)} ha avanzado en aspectos importantes de su aprendizaje: ${lis(fs)}.` : P('fortalezas de aprendizaje'), p.log.length ? `Ya es capaz de ${lis(p.log.slice(0, 4))}.` : null); },
  mu_pde: (x) => { const ds = [...x.chips('lectura').D, ...x.chips('escritura').D, ...x.chips('matematica').D].slice(0, 3); const p = x.pauta('ped'); const med = [...p.ini, ...p.des].slice(0, 3);
    const ap = Object.values(x.c.apoyos || {}).map((a) => a.desc).filter(Boolean).slice(0, 2);
    return x.u(ds.length ? `Todavía necesita apoyo para ${lis(ds)}.` : null, med.length ? `Está aprendiendo a ${lis(med)}.` : null, ap.length ? `En el liceo le apoyamos con ${lis(ap.map(low))}.` : null) || P('desafíos pedagógicos'); },
  mu_qav: (x) => { const so = x.chips('socioemocional'), s = x.pauta('soc');
    return x.u(so.F.length ? `En lo personal y social, ${cap(x.nom)} ${lis(so.F)}.` : null, s.log.length ? `Se observa que ya logra ${lis(s.log.slice(0, 3))}.` : null, x.fE('regulacion')) || P('checklist socioemocional'); },
  mu_qde: (x) => { const so = x.chips('socioemocional'), s = x.pauta('soc');
    return x.u(so.D.length ? `Sigue necesitando acompañamiento para ${lis(so.D)}.` : null, s.ini.length ? `Estamos trabajando en ${lis(s.ini)}.` : null) || P('desafíos socioemocionales'); },
  mu_tav: (x) => { const ch = [...x.chips('motor').F, ...x.chips('autonomia').F, ...x.chips('sensorial').F];
    return x.u(ch.length ? `En motricidad, autonomía y respuesta sensorial, ${cap(x.nom)} ${lis(ch)}.` : null, x.fE('autonomia'), x.fE('sensorial')) || P('checklists motor, autonomía o sensorial'); },
  mu_tde: (x) => { const ds = [...x.chips('motor').D, ...x.chips('autonomia').D, ...x.chips('sensorial').D]; return ds.length ? `Se continúa apoyando para ${lis(ds)}.` : P('desafíos motores/autonomía/sensoriales'); },
  mu_apo: (x) => { const rows = APOYOS.map((t) => ({ t, a: x.c.apoyos?.[t.id] })).filter(({ a }) => a?.desc);
    return rows.length ? `Durante el periodo se entregaron los siguientes apoyos: ${rows.map(({ t, a }) => `${t.label.toLowerCase()}: ${low(a.desc)}`).join('; ')}.` : P('tabla de apoyos'); },
  mu_sf: (x) => (x.reco('sociofamiliar').length ? `Sugerimos ${lis(x.reco('sociofamiliar'))}.` : P('sugerencias sociofamiliares')),
  mu_sp: (x) => (x.reco('personal').length ? `Sugerimos ${lis(x.reco('personal'))}.` : P('sugerencias personales')),
  mu_ss: (x) => (x.reco('salud').length ? `Sugerimos ${lis(x.reco('salud'))}.` : P('sugerencias de salud')),
  mu_sc: (x) => (x.reco('comunitario').length ? `Sugerimos ${lis(x.reco('comunitario'))}.` : P('sugerencias comunitarias')),
  mu_so: (x) => (x.reco('otros').length ? `Sugerimos ${lis(x.reco('otros'))}.` : 'Sin otras sugerencias registradas.'),
  mu_pro: (x) => { const d = x.c.dec; const dec = d.valor === 'egresa' ? 'egresará del programa PIE, con seguimiento del equipo de aula' : d.valor === 'continua' ? 'continuará en el programa PIE recibiendo apoyos especializados' : P('decisión de continuidad');
    const ds = x.top('D', 3);
    return x.u(`Para el próximo ciclo, ${cap(x.nom)} ${dec}.`, ds.length ? `El trabajo se centrará en ${lis(ds)}.` : null, x.ev.horas !== '' ? `Se proyectan ${x.ev.horas} horas semanales de apoyo.` : null, d.fecha ? `Fecha de la decisión: ${fFecha(d.fecha)}.` : null, 'Agradecemos el compromiso de la familia y les invitamos a mantener la comunicación con el equipo.'); },
  fu_av: (x) => x.u(x.paci() ? `Durante el periodo ${x.paci()}.` : P('objetivos PACI'), x.notas() ? `Registra ${x.notas()}.` : null, x.ev.asis !== '' ? `Asistencia: ${x.ev.asis}%.` : null, x.pauta('ped').tot ? pautaTxt(x.pauta('ped'), 'pauta de observación pedagógica') : null),
  fu_esc: (x) => x.u(`${cap(x.nom)} cursa ${x.c.est.curso || P('curso')} en el ${x.c.estab.nombre}, comuna de ${x.c.estab.comuna}.`,
    x.c.docente.nombre ? `Docente de aula: ${x.c.docente.nombre}${x.c.docente.asig ? ` (${x.c.docente.asig})` : ''}.` : null, x.c.hist.tray || null,
    x.ev.horas !== '' ? `Recibe ${x.ev.horas} horas semanales de apoyo especializado.` : null, x.c.apoyos?.organizativo?.desc ? `Apoyos organizativos: ${low(x.c.apoyos.organizativo.desc)}.` : null),
  fu_fam: (x) => { const f = x.chips('familia');
    return x.u(x.c.apo.nombre ? `Apoderado/a: ${x.c.apo.nombre}${x.c.apo.parentesco ? ` (${x.c.apo.parentesco.toLowerCase()})` : ''}.` : P('apoderado'),
      x.ev.citadas !== '' ? `Se citaron ${x.ev.citadas} entrevistas, con ${x.ev.asistidas === '' ? P('asistidas') : x.ev.asistidas} asistidas.` : null,
      f.F.length ? `Fortalezas del contexto: ${lis(f.F)}.` : null, f.D.length ? `Barreras del contexto: ${lis(f.D)}.` : null); },
  fu_lec: (x) => { const c = x.chips('lectura'); return x.u(pArea(x, 'lectura'), x.fF(c.F), x.fD(c.D)) || P('lectura'); },
  fu_escri: (x) => { const c = x.chips('escritura'); return x.u(pArea(x, 'escritura'), x.fF(c.F), x.fD(c.D)) || P('escritura'); },
  fu_mat: (x) => { const c = x.chips('matematica'); return x.u(pArea(x, 'matematica'), x.fF(c.F), x.fD(c.D)) || P('matemática'); },
  fu_fil_int: (x) => { const a = x.chips('fil_razonamiento'), b = x.chips('fil_ritmo'); return x.u(x.fF([...a.F, ...b.F]), x.fD([...a.D, ...b.D]), x.fE('ritmo')) || P('chips FIL'); },
  fu_fil_ada: (x) => { const c = x.chips('autonomia'); return x.u(x.fF(c.F), x.fD(c.D), x.fE('autonomia')) || P('chips de autonomía'); },
  fu_fil_cur: (x) => x.u(R.fu_lec(x), R.fu_escri(x), R.fu_mat(x)),
  fu_tea_soc: (x) => { const c = x.chips('tea_comunicacion'); return x.u(x.fF(c.F), x.fD(c.D)) || P('interacción social'); },
  fu_tea_len: (x) => { const c = x.chips('tea_comunicacion'), s = x.pauta('soc'); return x.u(x.fF(c.F), x.fD(c.D), s.tot ? pautaTxt(s, 'pauta socio-comunicativa') : null) || P('lenguaje y comunicación'); },
  fu_tea_cog: (x) => { const a = x.chips('tea_flexibilidad'), b = x.chips('tea_intereses'); return x.u(x.fF([...a.F, ...b.F]), x.fD([...a.D, ...b.D])) || P('área cognitiva'); },
  fu_tea_sen: (x) => { const c = x.chips('tea_regulacion'); return x.u(x.fF(c.F), x.fD(c.D)) || P('procesamiento sensorial'); },
  fu_tea_per: (x) => { const c = x.chips('tea_autonomia'); return x.u(x.fF(c.F), x.fD(c.D)) || P('desempeño personal y social'); },
  fu_tdah: (x) => { const g = ['tdah_atencion', 'tdah_inhibicion', 'tdah_planificacion', 'tdah_regulacion'].map((i) => x.chips(i)); return x.u(x.fF(g.flatMap((c) => c.F)), x.fD(g.flatMap((c) => c.D))) || P('atención, impulsividad e hiperactividad'); },
  fu_tel: (x) => { const g = ['tel_fonologico', 'tel_morfosintaxis', 'tel_semantica', 'tel_pragmatica'].map((i) => x.chips(i)); return x.u(x.fF(g.flatMap((c) => c.F)), x.fD(g.flatMap((c) => c.D))) || P('desarrollo del lenguaje'); },
  fu_di_con: (x) => { const c = x.chips('di_conceptual'); return x.u(x.fF(c.F), x.fD(c.D)) || P('adaptativa conceptual'); },
  fu_di_soc: (x) => { const c = x.chips('di_social'), s = x.pauta('soc'); return x.u(x.fF(c.F), x.fD(c.D), s.tot ? pautaTxt(s, 'pauta socio-comunicativa') : null); },
  fu_di_pra: (x) => { const c = x.chips('di_practica'); return x.u(x.fF(c.F), x.fD(c.D), x.fE('autonomia')) || P('adaptativa práctica'); },
  fu_est: (x) => { const ap = ['curricular', 'medios', 'organizativo'].map((t) => x.c.apoyos?.[t]?.desc).filter(Boolean), rec = x.reco('aula');
    return x.u(ap.length ? `Estrategias implementadas: ${lis(ap.map(low))}.` : null, rec.length ? `Se sugiere mantener y ajustar: ${lis(rec)}.` : null) || P('apoyos o sugerencias de aula'); },
  fu_com: (x) => { const d = x.c.dx, dec = x.c.dec;
    return x.u(d.mantiene === true ? 'Se mantienen las necesidades educativas especiales del estudiante.' : d.mantiene === false ? 'No se mantienen las necesidades educativas especiales declaradas.' : P('¿se mantienen NEE?'),
      d.requiere === true ? 'Requiere continuidad de apoyos especializados y adecuaciones de acceso.' : d.requiere === false ? 'No requiere apoyos especializados adicionales al aula común.' : null,
      dec.valor ? `Decisión: ${dec.valor === 'continua' ? 'continuidad en el PIE' : 'egreso del PIE'}${dec.fecha ? `, con fecha ${fFecha(dec.fecha)}` : ''}.` : null, dec.fund || null); },
};
const ETQ = {
  ps_II: 'II. Motivo e instrumentos', ps_III: 'III. Historia escolar', ps_IVa: 'IV a) Cognitivas y comunicativas',
  ps_IVb: 'IV b) Personales y socioemocionales', ps_IVc: 'IV c) Motoras, autonomía y sensoriales',
  ps_Va: 'V a) Síntesis cognitiva-comunicativa', ps_Vb: 'V b) Síntesis socioemocional', ps_Vc: 'V c) Síntesis motora y autonomía', ps_Vcon: 'V. Conclusión',
  ps_VIest: 'VI. Establecimiento', ps_VIaula: 'VI. Equipo de aula', ps_VIestu: 'VI. Estudiante', ps_VIfam: 'VI. Familia', ps_VIotros: 'VI. Otros',
  mu_pav: 'Psicopedagógico — Proceso y avances', mu_pde: 'Psicopedagógico — Desafíos', mu_qav: 'Psicólogo/a — Proceso y avances',
  mu_qde: 'Psicólogo/a — Desafíos', mu_tav: 'T. Ocupacional — Proceso y avances', mu_tde: 'T. Ocupacional — Desafíos',
  mu_apo: 'Apoyos entregados de manera integral', mu_sf: 'Sugerencias: sociofamiliar', mu_sp: 'Sugerencias: personal',
  mu_ss: 'Sugerencias: salud', mu_sc: 'Sugerencias: comunitario', mu_so: 'Sugerencias: otro', mu_pro: 'Indicaciones y proyección',
  fu_av: 'I.2 Avances educativos', fu_esc: 'II.1 Contexto escolar', fu_fam: 'II.2 Contexto familiar y social',
  fu_lec: 'II.3 Lectura', fu_escri: 'II.3 Escritura', fu_mat: 'II.3 Matemática', fu_fil_int: 'II.3 Funcionamiento intelectual',
  fu_fil_ada: 'II.3 Conducta adaptativa', fu_fil_cur: 'II.3 Habilidades curriculares', fu_di_con: 'II.3 Adaptativa conceptual',
  fu_di_soc: 'II.3 Adaptativa social', fu_di_pra: 'II.3 Adaptativa práctica', fu_tea_soc: 'Área interacción social', fu_tea_len: 'Área lenguaje y comunicación', fu_tea_cog: 'Área cognitiva', fu_tea_sen: 'Procesamiento sensorial', fu_tea_per: 'Desempeño personal y social', fu_tdah: 'II.3 Atención, impulsividad e hiperactividad', fu_tel: 'III.3 Desarrollo del lenguaje', fu_est: 'III. Estrategias', fu_com: 'III. Comentarios',
};
function redactar(campo, caso, res) { const fn = R[campo]; if (!fn) return ''; try { return fn(ctx(caso, res)) || ''; } catch { return P('datos para ' + (ETQ[campo] || campo)); } }

/* ============ MOTOR DOCX ============ */
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const FU = {
  DEA: { dx: 'DEA', titulo: 'Dificultades Específicas del Aprendizaje', nee: 'NEET', archivo: 'FU_Reevaluacion_DEA_2012.docx', egreso: true,
    areas: [{ label: 'Lectura', campo: 'fu_lec' }, { label: 'Escritura', campo: 'fu_escri' }, { label: 'Matemática', campo: 'fu_mat' }],
    ambitos: ['personal', 'curricular', 'medios', 'organizativo', 'familiar', 'otros'], validado: { casillas: [], campos: [] } },
  FIL: { dx: 'FIL', titulo: 'Funcionamiento Intelectual Limítrofe', nee: 'NEET', archivo: 'FU_Reevaluacion_FIL_2012.docx', egreso: true,
    areas: [{ label: 'Funcionamiento intelectual', campo: 'fu_fil_int' }, { label: 'Conducta adaptativa', campo: 'fu_fil_ada' }, { label: 'Habilidades curriculares', campo: 'fu_fil_cur' }],
    ambitos: ['personal', 'curricular', 'medios', 'organizativo', 'familiar', 'otros'], validado: { casillas: [], campos: [] } },
  DI: { dx: 'DI', titulo: 'Discapacidad Intelectual', nee: 'NEEP', archivo: 'FU_Reevaluacion_DI_2012.docx', egreso: false,
    areas: [{ label: 'Conducta adaptativa: conceptual', campo: 'fu_di_con' }, { label: 'Conducta adaptativa: social', campo: 'fu_di_soc' }, { label: 'Conducta adaptativa: práctica', campo: 'fu_di_pra' }],
    ambitos: ['personal', 'curricular', 'medios', 'organizativo', 'familiar', 'social', 'otros'], validado: { casillas: [], campos: [] } },
  TEA: { dx: 'TEA', titulo: 'Trastorno del Espectro Autista', nee: 'NEEP', archivo: 'FU_Reevaluacion_TEA_2012.docx', egreso: false,
    areas: [{ label: 'Interacción social', campo: 'fu_tea_soc' }, { label: 'Lenguaje y comunicación', campo: 'fu_tea_len' }, { label: 'Cognitiva', campo: 'fu_tea_cog' }, { label: 'Procesamiento sensorial', campo: 'fu_tea_sen' }, { label: 'Desempeño personal y social', campo: 'fu_tea_per' }],
    ambitos: ['personal', 'curricular', 'medios', 'organizativo', 'familiar', 'otros'], validado: { casillas: [], campos: [] } },
  TDAH: { dx: 'TDAH', titulo: 'Déficit Atencional e Hiperactividad', nee: 'NEET', archivo: 'FU_Reevaluacion_TDAH_2012.docx', egreso: true,
    areas: [{ label: 'Atención, impulsividad e hiperactividad', campo: 'fu_tdah' }],
    ambitos: ['personal', 'curricular', 'medios', 'organizativo', 'familiar', 'otros'], validado: { casillas: [], campos: [] } },
  TEL: { dx: 'TEL', titulo: 'Trastorno Específico del Lenguaje', nee: 'NEET', archivo: 'FU_Reevaluacion_TEL_2012.docx', egreso: true,
    areas: [{ label: 'Desarrollo del lenguaje', campo: 'fu_tel' }],
    ambitos: ['personal', 'curricular', 'medios', 'organizativo', 'familiar', 'otros'], validado: { casillas: [], campos: [] } },
};
const DOCS = {
  PS: { id: 'PS', nombre: 'Informe de Evaluación Psicopedagógica 2026', corto: 'Psicopedagógico', color: 'pet', archivo: 'Informe_Psicopedagogico_2026.docx' },
  MU: { id: 'MU', nombre: 'Informe Multidisciplinario de Avance para la Familia 2026', corto: 'Multidisciplinario', color: 'azu', archivo: 'Informe_Multidisciplinario_Familia_2026.docx' },
  FU_DEA: { id: 'FU_DEA', nombre: 'FU Reevaluación DEA (2012)', corto: 'FU DEA', color: 'amb', archivo: FU.DEA.archivo },
  FU_FIL: { id: 'FU_FIL', nombre: 'FU Reevaluación FIL (2012)', corto: 'FU FIL', color: 'vio', archivo: FU.FIL.archivo },
  FU_DI: { id: 'FU_DI', nombre: 'FU Reevaluación DI (2012)', corto: 'FU DI', color: 'mag', archivo: FU.DI.archivo },
  FU_TEA: { id: 'FU_TEA', nombre: 'FU Reevaluación TEA (2012)', corto: 'FU TEA', color: 'ver', archivo: FU.TEA.archivo },
  FU_TDAH: { id: 'FU_TDAH', nombre: 'FU Reevaluación TDAH (2012)', corto: 'FU TDAH', color: 'roj', archivo: FU.TDAH.archivo },
  FU_TEL: { id: 'FU_TEL', nombre: 'FU Reevaluación TEL (2012)', corto: 'FU TEL', color: 'pet', archivo: FU.TEL.archivo },
};
const docsDe = (c) => { const ids = ['PS', 'MU']; for (const d of c.dx.ids) { const f = FU[d] ? 'FU_' + d : null; if (f && DOCS[f] && !ids.includes(f)) ids.push(f); } return ids.map((i) => DOCS[i]); };
const sinForm = (c) => c.dx.ids.filter((d) => !FU[d]);
const MF = (clave, label, docs, req = false, tipo = 'txt') => ({ clave, label, docs, req, tipo });
const MAPEO = [
  MF('est.nombre', 'Nombre de identidad', ['PS', 'MU', 'FU'], true), MF('est.social', 'Nombre social', ['PS', 'MU', 'FU']),
  MF('est.rut', 'RUN del estudiante', ['PS', 'MU', 'FU'], true, 'rut'), MF('est.fnac', 'Fecha de nacimiento', ['PS', 'MU', 'FU'], true, 'fecha'),
  MF('est.edad', 'Edad (años y meses)', ['PS', 'MU', 'FU'], true, 'edad'), MF('est.curso', 'Curso', ['PS', 'MU', 'FU'], true),
  MF('estab.nombre', 'Establecimiento', ['PS', 'MU', 'FU'], true), MF('estab.rbd', 'RBD', ['PS', 'MU', 'FU'], true),
  MF('estab.comuna', 'Comuna', ['PS', 'MU', 'FU'], true), MF('estab.director', 'Director/a', ['FU'], true),
  MF('apo.nombre', 'Apoderado/a', ['MU', 'FU'], true), MF('apo.parentesco', 'Parentesco', ['FU']), MF('apo.tel', 'Teléfono', ['MU']),
  MF('prof.educador.nombre', 'Educador/a que emite', ['PS', 'MU', 'FU'], true), MF('prof.coord.nombre', 'Coordinadora PIE', ['PS', 'FU'], true),
  MF('docente.nombre', 'Docente de aula (pauta)', ['PS'], true), MF('docente.asig', 'Asignatura del docente', ['PS']),
  MF('dx.ids', 'Diagnóstico(s)', ['PS', 'MU', 'FU'], true, 'dxs'), MF('dx.fecha', 'Emisión del diagnóstico', ['PS', 'MU', 'FU'], true, 'fecha'),
  MF('dx.entidad', 'Profesional que diagnostica', ['PS', 'FU']), MF('dx.cambios', '¿Cambios al diagnóstico?', ['FU'], true, 'sino'),
  MF('dx.mantiene', '¿Se mantienen NEE?', ['FU'], true, 'sino'), MF('dx.requiere', '¿Requiere apoyos?', ['FU'], true, 'sino'),
  MF('motivo', 'Motivo del informe', ['PS'], true), MF('hist.tray', 'Historia escolar', ['PS'], true),
  MF('ev.min', 'Minutos de atención', ['PS', 'FU']), MF('ev.paciL', 'PACI logrados', ['PS', 'FU'], true), MF('ev.paciT', 'PACI totales', ['PS', 'FU'], true),
  MF('ev.notas', 'Calificaciones', ['FU'], false, 'notas'), MF('ev.citadas', 'Entrevistas citadas', ['FU']), MF('ev.asistidas', 'Entrevistas asistidas', ['FU']),
  MF('ev.horas', 'Horas semanales de apoyo', ['MU', 'FU']), MF('ev.asis', 'Asistencia (%)', ['PS', 'FU']),
  MF('ins', 'Instrumentos aplicados', ['PS'], true, 'ins'), MF('adj', 'Documentos adjuntos', ['FU'], false, 'adj'),
  MF('pauta', 'Pauta de observación (20)', ['PS', 'MU'], true, 'pauta'), MF('apoyos', 'Tabla de apoyos', ['MU', 'FU'], true, 'apoyos'),
  MF('dec.valor', 'Decisión continuidad/egreso', ['FU', 'MU'], false, 'dec'), MF('dec.fecha', 'Fecha de la decisión', ['FU'], false, 'fecha'),
  MF('meta.fecha', 'Fecha del informe', ['PS', 'MU', 'FU'], true, 'fecha'),
];
function valor(clave, c) {
  const row = MAPEO.find((m) => m.clave === clave), tipo = row?.tipo || 'txt';
  if (tipo === 'edad') return edad(c.est.fnac, c.meta.fecha);
  const v = getIn(c, clave);
  switch (tipo) {
    case 'fecha': return fFecha(v);
    case 'rut': return v ? fRut(v) : P('RUN');
    case 'sino': return v === true ? 'SÍ' : v === false ? 'NO' : P('SÍ/NO');
    case 'dxs': return v?.length ? v.map(dxLabel).join('; ') : P('diagnóstico');
    case 'notas': { const n = (v || []).filter((x) => x.asig && x.nota); return n.length ? n.map((x) => `${x.asig}: ${x.nota}`).join('; ') : P('calificaciones'); }
    case 'ins': return v?.length ? v.map((i) => i.id + (i.fecha ? ` (${fFecha(i.fecha)})` : '')).join('; ') : P('instrumentos');
    case 'adj': { const on = ADJ.filter((a) => v?.[a.id]?.on); return on.length ? on.map((a) => `${a.label} (N° ${v[a.id].n || 1})`).join('; ') : 'Sin documentos marcados'; }
    case 'pauta': { const n = [...(v?.ped || []), ...(v?.soc || [])].filter((x) => x != null).length; return n ? `${n}/20 indicadores marcados` : P('pauta'); }
    case 'apoyos': { const on = Object.entries(v || {}).filter(([, a]) => a?.desc); return on.length ? on.map(([k, a]) => `${k}: ${a.desc}`).join('; ') : P('apoyos'); }
    case 'dec': return v === 'continua' ? 'Continúa en PIE' : v === 'egresa' ? 'Egreso de PIE' : P('decisión');
    default: return v == null || v === '' ? P(row?.label || clave) : String(v);
  }
}
const lleno = (k, c) => !valor(k, c).includes('⟨pendiente');
function camposDoc(id) {
  if (id === 'PS') return [
    { sec: 'II. Motivo de la evaluación', campos: ['ps_II'] }, { sec: 'III. Historia escolar', campos: ['ps_III'] },
    { sec: 'IV. Análisis cualitativo', campos: ['ps_IVa', 'ps_IVb', 'ps_IVc'] },
    { sec: 'V. Síntesis', campos: ['ps_Va', 'ps_Vb', 'ps_Vc', 'ps_Vcon'] },
    { sec: 'VI. Sugerencias', campos: ['ps_VIest', 'ps_VIaula', 'ps_VIestu', 'ps_VIfam', 'ps_VIotros'] }];
  if (id === 'MU') return [
    { sec: 'Evaluación por especialista', campos: ['mu_pav', 'mu_pde', 'mu_qav', 'mu_qde', 'mu_tav', 'mu_tde'] },
    { sec: 'Apoyos integrales', campos: ['mu_apo'] },
    { sec: 'Sugerencias para la familia', campos: ['mu_sf', 'mu_sp', 'mu_ss', 'mu_sc', 'mu_so'] },
    { sec: 'Proyección', campos: ['mu_pro'] }];
  const cfg = FU[id.replace('FU_', '')] || { areas: [] };
  return [{ sec: 'I.2 Síntesis de NEE', campos: ['fu_av'] }, { sec: 'II. Contexto', campos: ['fu_esc', 'fu_fam'] },
    ...(cfg.areas.length ? [{ sec: 'II.3 Avances específicos', campos: cfg.areas.map((a) => a.campo) }] : []),
    { sec: 'III. Evaluación de apoyos', campos: ['fu_est', 'fu_com'] }];
}
function completitud(c, id) {
  const t = id === 'PS' ? 'PS' : id === 'MU' ? 'MU' : 'FU';
  const rows = MAPEO.filter((m) => m.req && m.docs.includes(t));
  const falt = rows.filter((m) => !lleno(m.clave, c)).map((m) => ({ clave: m.clave, label: m.label }));
  let tot = rows.length;
  for (const g of camposDoc(id)) for (const k of g.campos) { tot++; const v = c.txt?.[k]?.v || ''; const n = (v.match(/⟨pendiente[^⟩]*⟩/g) || []).length; if (!v || n) falt.push({ clave: k, label: k + (n ? ` (${n} pendiente${n > 1 ? 's' : ''})` : ' (sin texto)') }); }
  const ok = tot - falt.length;
  return { pct: tot ? Math.round((ok / tot) * 100) : 100, falt, ok, tot };
}
const T = (tx, k) => tx?.[k]?.v || P('texto por generar');
const sino = (v) => (v === true ? 'SÍ' : v === false ? 'NO' : P('SÍ/NO'));
const dxTxt = (c) => (c.dx.ids.length ? c.dx.ids.map(dxLabel).join('; ') : P('diagnóstico'));
const ident = (c, extra = []) => [['Nombre de identidad', c.est.nombre || P('nombre')], ['Nombre social', c.est.social || '—'],
  ['RUN', c.est.rut ? fRut(c.est.rut) : P('RUN')], ['Fecha de nacimiento', fFecha(c.est.fnac)], ['Edad', edad(c.est.fnac, c.meta.fecha)],
  ['Curso', c.est.curso || P('curso')], ['Establecimiento', `${c.estab.nombre} (RBD ${c.estab.rbd})`], ['Comuna', c.estab.comuna], ...extra];
const fEdu = (c) => ({ nombre: c.prof.educador.nombre, rol: c.prof.educador.titulo || 'Educador/a Diferencial', rut: c.prof.educador.rut ? fRut(c.prof.educador.rut) : '' });
const fCoo = (c) => ({ nombre: c.prof.coord.nombre || P('coordinadora PIE'), rol: 'Coordinadora PIE', rut: c.prof.coord.rut ? fRut(c.prof.coord.rut) : '' });
function tablaPauta(defs, vals) {
  const filas = [[{ txt: 'Indicador', b: true }, ...PESC.map((e) => ({ txt: e.v === 'NO' ? 'N/O' : String(e.v), align: 'center', b: true }))]];
  defs.forEach((d, i) => { const v = vals?.[i]; filas.push([{ txt: d.label }, ...PESC.map((e) => ({ txt: v === e.v ? 'X' : '', align: 'center' }))]); });
  return { t: 'tabla', filas, anchos: [0.6, 0.1, 0.1, 0.1, 0.1], header: true };
}
function bloques(id, c, tx) {
  const b = [];
  if (id === 'PS') {
    b.push({ t: 'titulo', txt: 'INFORME DE EVALUACIÓN PSICOPEDAGÓGICA' },
      { t: 'sub', txt: `Programa de Integración Escolar — Decreto 170/2010 · ${c.estab.nombre} · ${fFecha(c.meta.fecha)}` },
      { t: 'h', txt: 'I. Identificación del estudiante' },
      { t: 'tabla', filas: ident(c, [['Diagnóstico', dxTxt(c)], ['Fecha de emisión del diagnóstico', fFecha(c.dx.fecha)], ['Profesional/entidad', c.dx.entidad || '—'], ['Fecha del informe', fFecha(c.meta.fecha)]]), anchos: [0.38, 0.62] },
      { t: 'h', txt: 'II. Motivo de la evaluación e instrumentos aplicados' }, { t: 'p', txt: T(tx, 'ps_II') },
      { t: 'h', txt: 'III. Historia escolar' }, { t: 'p', txt: T(tx, 'ps_III') },
      { t: 'h', txt: 'IV. Análisis cualitativo del desempeño' },
      { t: 'h2', txt: 'a) Funciones cognitivas y comunicativas' }, { t: 'p', txt: T(tx, 'ps_IVa') },
      { t: 'h2', txt: 'b) Funciones personales y socioemocionales' }, { t: 'p', txt: T(tx, 'ps_IVb') },
      { t: 'h2', txt: 'c) Funciones motoras, autonomía y sensoriales' }, { t: 'p', txt: T(tx, 'ps_IVc') },
      { t: 'h', txt: 'V. Síntesis' },
      { t: 'h2', txt: 'a) Síntesis cognitiva y comunicativa' }, { t: 'p', txt: T(tx, 'ps_Va') },
      { t: 'h2', txt: 'b) Síntesis personal y socioemocional' }, { t: 'p', txt: T(tx, 'ps_Vb') },
      { t: 'h2', txt: 'c) Síntesis motora, autonomía y sensorial' }, { t: 'p', txt: T(tx, 'ps_Vc') },
      { t: 'h2', txt: 'Conclusión: fortalezas, desafíos, progresos, contexto y recomendaciones' }, { t: 'p', txt: T(tx, 'ps_Vcon') },
      { t: 'h', txt: 'VI. Sugerencias' });
    [['Establecimiento', 'ps_VIest'], ['Equipo de aula', 'ps_VIaula'], ['Estudiante', 'ps_VIestu'], ['Familia', 'ps_VIfam'], ['Otros', 'ps_VIotros']].forEach(([l, k]) => b.push({ t: 'h2', txt: l }, { t: 'p', txt: T(tx, k) }));
    b.push({ t: 'firmas', personas: [fEdu(c), fCoo(c)] }, { t: 'salto' },
      { t: 'h', txt: 'Anexo: Pauta de evaluación y observación pedagógica' },
      { t: 'p', txt: `Docente de aula: ${c.docente.nombre || P('docente')}${c.docente.asig ? ` — ${c.docente.asig}` : ''} · Fecha: ${fFecha(c.pauta.fecha)}` },
      { t: 'p', txt: 'Escala: 1 En inicio · 2 En desarrollo · 3 Logrado · N/O No observado', b: true },
      { t: 'h2', txt: 'Indicadores pedagógicos' }, tablaPauta(PPED, c.pauta.ped),
      { t: 'h2', txt: 'Indicadores sociales y comunicativos' }, tablaPauta(PSOC, c.pauta.soc));
    return b;
  }
  if (id === 'MU') {
    const on = ROLES.filter((r) => c.prof[r.id]?.on);
    b.push({ t: 'titulo', txt: 'INFORME MULTIDISCIPLINARIO DE AVANCE PARA LA FAMILIA' },
      { t: 'sub', txt: `Programa de Integración Escolar · ${c.estab.nombre} · ${fFecha(c.meta.fecha)}` },
      { t: 'h', txt: 'Identificación' },
      { t: 'tabla', filas: ident(c, [['Apoderado/a', c.apo.nombre || P('apoderado')], ['Diagnóstico', dxTxt(c)], ['Emisión del diagnóstico', fFecha(c.dx.fecha)]]), anchos: [0.38, 0.62] },
      { t: 'h', txt: 'Diagnóstico (casillas)' }, { t: 'casillas', items: cas16(c), cols: 2 },
      { t: 'h', txt: 'Profesionales que informan' },
      { t: 'tabla', filas: on.length ? on.map((r) => [{ txt: '☒', align: 'center' }, r.label, c.prof[r.id].nombre || P('nombre')]) : [[{ txt: '☐', align: 'center' }, 'Sin profesionales marcados', '']], anchos: [0.08, 0.4, 0.52] },
      { t: 'h', txt: 'Objetivo del informe' }, { t: 'p', txt: OBJETO },
      { t: 'h', txt: 'Evaluación por especialista' });
    [['Psicopedagógico / Curricular', 'mu_pav', 'mu_pde'], ['Psicólogo/a', 'mu_qav', 'mu_qde'], ['Terapeuta Ocupacional', 'mu_tav', 'mu_tde']]
      .forEach(([l, a, d]) => b.push({ t: 'h2', txt: l }, { t: 'p', txt: 'Proceso y avances: ' + T(tx, a) }, { t: 'p', txt: 'Desafíos: ' + T(tx, d) }));
    b.push({ t: 'h', txt: 'Apoyos entregados de manera integral' }, { t: 'p', txt: T(tx, 'mu_apo') }, { t: 'h', txt: 'Sugerencias para el apoderado/a' });
    [['Sociofamiliar', 'mu_sf'], ['Personal', 'mu_sp'], ['Salud', 'mu_ss'], ['Comunitario', 'mu_sc'], ['Otro', 'mu_so']].forEach(([l, k]) => b.push({ t: 'h2', txt: l }, { t: 'p', txt: T(tx, k) }));
    b.push({ t: 'h', txt: 'Indicaciones y proyección del próximo ciclo' }, { t: 'p', txt: T(tx, 'mu_pro') },
      { t: 'firmas', personas: on.length ? on.map((r) => ({ nombre: c.prof[r.id].nombre || P('nombre'), rol: r.label, rut: c.prof[r.id].rut ? fRut(c.prof[r.id].rut) : '' })) : [fEdu(c)] });
    return b;
  }
  const cfg = FU[id.replace('FU_', '')];
  if (!cfg) return b;
  if (cfg.pendiente) {
    return [{ t: 'titulo', txt: `EXTRACTO DE DATOS COMUNES — FU ${cfg.dx} (FORMULARIO PENDIENTE)` },
      { t: 'sub', txt: 'La estructura oficial de este FU no se asume. Copie estos datos al formulario cuando lo adjunte.' },
      { t: 'h', txt: 'Identificación' }, { t: 'tabla', filas: ident(c), anchos: [0.38, 0.62] },
      { t: 'h', txt: 'Diagnóstico' }, { t: 'p', txt: dxTxt(c) + ' · Emisión: ' + fFecha(c.dx.fecha) },
      { t: 'h', txt: 'Avances educativos' }, { t: 'p', txt: T(tx, 'fu_av') },
      { t: 'h', txt: 'Contexto escolar' }, { t: 'p', txt: T(tx, 'fu_esc') },
      { t: 'h', txt: 'Contexto familiar y social' }, { t: 'p', txt: T(tx, 'fu_fam') },
      { t: 'h', txt: 'Estrategias' }, { t: 'p', txt: T(tx, 'fu_est') }, { t: 'h', txt: 'Comentarios' }, { t: 'p', txt: T(tx, 'fu_com') }];
  }
  const tipos = cfg.ambitos.map((i) => APOYOS.find((t) => t.id === i)).filter(Boolean);
  b.push({ t: 'titulo', txt: `FORMULARIO ÚNICO DE REEVALUACIÓN — ${cfg.titulo.toUpperCase()}` },
    { t: 'sub', txt: `Necesidades Educativas Especiales ${cfg.nee === 'NEET' ? 'Transitorias (NEET)' : 'Permanentes (NEEP)'} · Decreto 170/2010 · ${fFecha(c.meta.fecha)}` },
    { t: 'h', txt: 'I. Antecedentes generales' }, { t: 'h2', txt: 'I.1 A) Identificación del estudiante' },
    { t: 'tabla', filas: ident(c), anchos: [0.38, 0.62] }, { t: 'h2', txt: 'I.1 B) Profesionales del establecimiento' },
    { t: 'tabla', filas: [['Director/a', c.estab.director || P('director/a')], ['Coordinadora PIE', c.prof.coord.nombre || P('coordinadora')], ['Educador/a Diferencial', c.prof.educador.nombre || P('educador/a')],
      ...ROLES.filter((r) => r.id !== 'educador' && c.prof[r.id]?.on).map((r) => [r.label, c.prof[r.id].nombre || P('nombre')])], anchos: [0.38, 0.62] },
    { t: 'h2', txt: 'I.2 Síntesis de necesidades educativas especiales' },
    { t: 'tabla', filas: [['Diagnóstico vigente', dxTxt(c)], ['Fecha de emisión', fFecha(c.dx.fecha)], ['Entidad/profesional', c.dx.entidad || '—']], anchos: [0.38, 0.62] },
    { t: 'casillas', items: [{ label: '¿Cambios al diagnóstico? SÍ', on: c.dx.cambios === true }, { label: 'NO', on: c.dx.cambios === false }], cols: 2 },
    { t: 'p', txt: 'Avances educativos del periodo: ' + T(tx, 'fu_av') },
    { t: 'casillas', items: [{ label: '¿Se mantienen las NEE? SÍ', on: c.dx.mantiene === true }, { label: 'NO', on: c.dx.mantiene === false }], cols: 2 },
    { t: 'casillas', items: [{ label: '¿Requiere apoyos? SÍ', on: c.dx.requiere === true }, { label: 'NO', on: c.dx.requiere === false }], cols: 2 },
    { t: 'h2', txt: 'I.3 Documentos adjuntos' },
    { t: 'casillas', items: ADJ.map((a) => ({ label: `${a.label}${c.adj?.[a.id]?.on ? ` — N° de documentos: ${c.adj[a.id].n || 1}` : ''}`, on: !!c.adj?.[a.id]?.on })), cols: 2 },
    { t: 'h', txt: 'II. Reevaluación psicoeducativa' }, { t: 'h2', txt: '1. Contexto escolar' }, { t: 'p', txt: T(tx, 'fu_esc') },
    { t: 'h2', txt: '2. Contexto familiar y social' }, { t: 'p', txt: T(tx, 'fu_fam') }, { t: 'h2', txt: '3. Avances específicos' });
  cfg.areas.forEach((a) => b.push({ t: 'p', txt: a.label + ':', b: true }, { t: 'p', txt: T(tx, a.campo) }));
  b.push({ t: 'h', txt: 'III. Evaluación de los apoyos otorgados' },
    { t: 'casillas', items: tipos.map((t) => ({ label: t.label, on: !!c.apoyos?.[t.id]?.desc })), cols: 3 },
    { t: 'tabla', header: true, anchos: [0.16, 0.36, 0.14, 0.12, 0.22], filas: [[{ txt: 'Tipo de apoyo' }, { txt: 'Descripción' }, { txt: 'Efectividad' }, { txt: 'Continuidad' }, { txt: 'Observaciones' }],
      ...tipos.map((t) => { const a = c.apoyos?.[t.id] || {}; return [t.label, a.desc || '—', efeN(a.efe) || '—', sino(a.cont), a.obs || '—']; })] },
    { t: 'p', txt: 'Estrategias: ' + T(tx, 'fu_est') }, { t: 'p', txt: 'Comentarios: ' + T(tx, 'fu_com') });
  if (cfg.egreso) b.push({ t: 'h', txt: 'IV. Decisión de continuidad o egreso' },
    { t: 'casillas', items: [{ label: 'Continúa en el PIE', on: c.dec.valor === 'continua' }, { label: 'Egreso del PIE', on: c.dec.valor === 'egresa' }], cols: 2 },
    { t: 'p', txt: `Fecha de la decisión: ${fFecha(c.dec.fecha)}` }, ...(c.dec.fund ? [{ t: 'p', txt: 'Fundamento: ' + c.dec.fund }] : []));
  b.push({ t: 'firmas', personas: [fEdu(c), fCoo(c), { nombre: c.estab.director || P('director/a'), rol: 'Director/a' }] });
  return b;
}
function plano(bs) {
  const o = [];
  for (const b of bs) {
    if (b.t === 'titulo') o.push(b.txt.toUpperCase(), '='.repeat(Math.min(b.txt.length, 68)), '');
    else if (b.t === 'sub') o.push(b.txt, '');
    else if (b.t === 'h') o.push('', b.txt, '-'.repeat(Math.min(b.txt.length, 48)));
    else if (b.t === 'h2') o.push('', b.txt);
    else if (b.t === 'p') o.push(b.txt, '');
    else if (b.t === 'tabla') { b.filas.forEach((f) => o.push(f.map((c) => (typeof c === 'object' ? c.txt : c)).join(' | '))); o.push(''); }
    else if (b.t === 'casillas') { b.items.forEach((i) => o.push(`[${i.on ? 'X' : ' '}] ${i.label}`)); o.push(''); }
    else if (b.t === 'firmas') b.personas.forEach((p) => o.push('', '_______________________________', p.nombre || '', p.rol || '', p.rut ? 'RUN ' + p.rut : ''));
    else if (b.t === 'salto') o.push('', '— — —', '');
  }
  return o.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
const xesc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CW = 9972;
const runX = (t, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/>' : ''}${o.color ? `<w:color w:val="${o.color}"/>` : ''}<w:rFonts w:ascii="${o.font || 'Arial'}" w:hAnsi="${o.font || 'Arial'}"/><w:sz w:val="${o.sz || 22}"/><w:szCs w:val="${o.sz || 22}"/></w:rPr><w:t xml:space="preserve">${xesc(t)}</w:t></w:r>`;
const pX = (t, o = {}) => String(t ?? '').split('\n').map((l) => `<w:p><w:pPr>${o.align ? `<w:jc w:val="${o.align}"/>` : ''}<w:spacing w:after="${o.after ?? 80}" w:line="264" w:lineRule="auto"/></w:pPr>${runX(l, o)}</w:p>`).join('');
function tblX(filas, o = {}) {
  const n = Math.max(...filas.map((f) => f.length));
  const ws = (o.anchos || Array(n).fill(1 / n)).map((a) => Math.round(a * CW));
  const bd = o.borde === false ? '<w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders>'
    : '<w:tblBorders><w:top w:val="single" w:sz="4" w:color="8AA0A0"/><w:left w:val="single" w:sz="4" w:color="8AA0A0"/><w:bottom w:val="single" w:sz="4" w:color="8AA0A0"/><w:right w:val="single" w:sz="4" w:color="8AA0A0"/><w:insideH w:val="single" w:sz="4" w:color="8AA0A0"/><w:insideV w:val="single" w:sz="4" w:color="8AA0A0"/></w:tblBorders>';
  const rows = filas.map((f, ri) => `<w:tr>${f.map((c, ci) => { const x = typeof c === 'object' && c ? c : { txt: String(c ?? '') }; const sh = x.shade || (o.header && ri === 0 ? 'E7EFEF' : '');
    return `<w:tc><w:tcPr><w:tcW w:w="${ws[ci] || ws[ws.length - 1]}" w:type="dxa"/>${sh ? `<w:shd w:val="clear" w:fill="${sh}"/>` : ''}<w:vAlign w:val="center"/></w:tcPr>${pX(x.txt, { b: x.b || (o.header && ri === 0), align: x.align, sz: 20, after: 20 })}</w:tc>`; }).join('')}</w:tr>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${CW}" w:type="dxa"/>${bd}<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${ws.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows}</w:tbl><w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>`;
}
async function construir(bs) {
  const cuerpo = bs.map((b) => {
    switch (b.t) {
      case 'titulo': return pX(b.txt, { b: true, sz: 28, align: 'center', after: 60 });
      case 'sub': return pX(b.txt, { sz: 20, align: 'center', color: '444444', after: 160 });
      case 'h': return pX(b.txt, { b: true, sz: 24, after: 100 });
      case 'h2': return pX(b.txt, { b: true, sz: 22, after: 80 });
      case 'p': return pX(b.txt, { align: b.align, b: b.b, after: 120 });
      case 'tabla': return tblX(b.filas, { anchos: b.anchos, header: b.header, borde: b.borde });
      case 'casillas': { const f = []; for (let i = 0; i < b.items.length; i += b.cols || 2) f.push(b.items.slice(i, i + (b.cols || 2)).map((x) => ({ txt: `${x.on ? '☒' : '☐'} ${x.label}` }))); return tblX(f, { borde: false }); }
      case 'firmas': return tblX([b.personas.map((p) => ({ txt: '\n\n_______________________________\n' + (p.nombre || '') + '\n' + (p.rol || '') + (p.rut ? '\nRUN ' + p.rut : ''), align: 'center' }))], { borde: false });
      case 'salto': return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      default: return '';
    }
  }).join('');
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document xmlns:w="${W}"><w:body>${cuerpo}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const st = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="22"/><w:lang w:val="es-CL"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`;
  const ct = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`;
  const rl = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
  const dr = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
  const z = new JSZip();
  z.file('[Content_Types].xml', ct); z.folder('_rels').file('.rels', rl);
  z.folder('word').file('document.xml', doc); z.folder('word').file('styles.xml', st);
  z.folder('word').folder('_rels').file('document.xml.rels', dr);
  return z.generateAsync({ type: 'blob', mimeType: MIME, compression: 'DEFLATE' });
}
const cache = new Map();
async function fetchTpl(nombre) {
  if (!nombre) return null;
  if (cache.has(nombre)) return cache.get(nombre);
  try {
    const base = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');
    const r = await fetch(base + 'plantillas/' + nombre);
    if (!r.ok) { cache.set(nombre, null); return null; }
    const buf = await r.arrayBuffer(); const b = new Uint8Array(buf.slice(0, 4));
    const ok = b[0] === 0x50 && b[1] === 0x4b;
    cache.set(nombre, ok ? buf : null); return ok ? buf : null;
  } catch { cache.set(nombre, null); return null; }
}
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const anc = (n, name) => { while (n && n.nodeName !== name) n = n.parentNode; return n; };
const txtDe = (n) => Array.from(n.getElementsByTagName('w:t')).map((t) => t.textContent).join('');
const valDe = (n, tag) => n?.getElementsByTagName(tag)[0]?.getAttribute('w:val') || '';
function etiqueta(ff) {
  const p = anc(ff, 'w:p'); if (!p) return '';
  const run = anc(ff, 'w:r'); let acc = [], prev = run?.previousSibling;
  while (prev) { if (prev.nodeName === 'w:r') acc.unshift(txtDe(prev)); prev = prev.previousSibling; }
  let t = acc.join('').trim();
  if (!t) { const tc = anc(p, 'w:tc'); if (tc) { let pc = tc.previousSibling; while (pc && !t) { if (pc.nodeName === 'w:tc') t = txtDe(pc).trim(); pc = pc.previousSibling; } } }
  if (!t) { let pp = p.previousSibling, h = 0; while (pp && !t && h < 4) { if (pp.nodeName === 'w:p' || pp.nodeName === 'w:tbl') t = txtDe(pp).trim(); pp = pp.previousSibling; h++; } }
  return t.replace(/\s+/g, ' ').slice(-90);
}
const tipoFF = (ff) => ff.getElementsByTagName('w:checkBox')[0] ? 'casilla' : ff.getElementsByTagName('w:textInput')[0] ? 'texto' : ff.getElementsByTagName('w:ddList')[0] ? 'lista' : 'otro';
const metas = (body) => Array.from(body.getElementsByTagName('w:ffData')).map((ff, i) => ({ ff, i, tipo: tipoFF(ff), nombre: valDe(ff, 'w:name'), etiqueta: etiqueta(ff) }));
function spans(body) {
  const res = [], pila = [];
  for (const r of Array.from(body.getElementsByTagName('w:r'))) {
    for (const f of Array.from(r.getElementsByTagName('w:fldChar'))) {
      const t = f.getAttribute('w:fldCharType');
      if (t === 'begin') pila.push({ ff: r.getElementsByTagName('w:ffData')[0] || null, runs: [], fase: 'i' });
      else if (t === 'separate') { const top = pila[pila.length - 1]; if (top) top.fase = 'r'; }
      else if (t === 'end') { const top = pila.pop(); if (top) res.push(top); }
    }
    const top = pila[pila.length - 1]; if (top && top.fase === 'r') top.runs.push(r);
  }
  return res;
}
const buscar = (list, m) => !m ? null : m.nombre != null ? list.find((x) => x.nombre === m.nombre) || null : m.indice != null ? list[m.indice] || null :
  m.etiqueta ? list.filter((x) => m.etiqueta.test(norm(x.etiqueta)))[m.orden || 0] || null : null;
function marcar(ff, on) {
  const cb = ff.getElementsByTagName('w:checkBox')[0]; if (!cb) return false;
  let ch = cb.getElementsByTagName('w:checked')[0];
  if (!ch) { ch = cb.ownerDocument.createElementNS(W, 'w:checked'); cb.appendChild(ch); }
  ch.setAttribute('w:val', on ? '1' : '0');
  const d = cb.getElementsByTagName('w:default')[0]; if (d) d.setAttribute('w:val', on ? '1' : '0');
  return true;
}
function glyph(dom, run, txt) {
  for (const n of Array.from(run.childNodes)) if (n.nodeName === 'w:t' || n.nodeName === 'w:sym') run.removeChild(n);
  let rp = run.getElementsByTagName('w:rPr')[0];
  if (!rp) { rp = dom.createElementNS(W, 'w:rPr'); run.insertBefore(rp, run.firstChild); }
  let fo = rp.getElementsByTagName('w:rFonts')[0];
  if (!fo) { fo = dom.createElementNS(W, 'w:rFonts'); rp.appendChild(fo); }
  fo.setAttribute('w:ascii', 'Segoe UI Symbol'); fo.setAttribute('w:hAnsi', 'Segoe UI Symbol');
  const t = dom.createElementNS(W, 'w:t'); t.setAttribute('xml:space', 'preserve'); t.textContent = txt; run.appendChild(t);
}
const ORDEN_RPR = ['rStyle', 'rFonts', 'b', 'bCs', 'i', 'iCs', 'caps', 'smallCaps', 'strike', 'dstrike', 'outline', 'shadow', 'emboss', 'imprint', 'noProof', 'snapToGrid', 'vanish', 'webHidden', 'color', 'spacing', 'w', 'kern', 'position', 'sz', 'szCs', 'highlight', 'u', 'effect', 'bdr', 'shd', 'fitText', 'vertAlign', 'rtl', 'cs', 'em', 'lang', 'eastAsianLayout', 'specVanish', 'oMath'];
function fmtCampo(dom, rp) { // tipografía uniforme (Arial 9 pt) con los hijos de rPr en el orden que exige el esquema de Word
  let rf = rp.getElementsByTagName('w:rFonts')[0]; if (!rf) { rf = dom.createElementNS(W, 'w:rFonts'); rp.appendChild(rf); }
  for (const at of ['w:ascii', 'w:hAnsi', 'w:cs']) rf.setAttribute(at, 'Arial');
  for (const tg of ['w:sz', 'w:szCs']) { let e = rp.getElementsByTagName(tg)[0]; if (!e) { e = dom.createElementNS(W, tg); rp.appendChild(e); } e.setAttribute('w:val', '18'); }
  for (const hl of Array.from(rp.getElementsByTagName('w:highlight'))) rp.removeChild(hl);
  const kids = Array.from(rp.childNodes).filter((n) => n.nodeType === 1);
  kids.sort((a, b) => ORDEN_RPR.indexOf(a.nodeName.replace('w:', '')) - ORDEN_RPR.indexOf(b.nodeName.replace('w:', '')));
  kids.forEach((n) => rp.appendChild(n));
}
function textoFF(dom, ff, sp, v) {
  const ti = ff.getElementsByTagName('w:textInput')[0]; if (!ti) return false;
  let d = ti.getElementsByTagName('w:default')[0]; const old = d?.getAttribute('w:val') || '';
  if (!d) { d = dom.createElementNS(W, 'w:default'); ti.appendChild(d); }
  d.setAttribute('w:val', v);
  if (sp?.runs.length) { sp.runs.forEach((r, i) => { for (const n of Array.from(r.childNodes)) if (n.nodeName === 'w:t' || n.nodeName === 'w:sym') r.removeChild(n);
    if (i === 0) { const t = dom.createElementNS(W, 'w:t'); t.setAttribute('xml:space', 'preserve'); t.textContent = v; r.appendChild(t); } }); return true; }
  if (old) { let n = anc(ff, 'w:r')?.nextSibling, h = 0;
    while (n && h < 12) { if (n.nodeName === 'w:r') for (const t of Array.from(n.getElementsByTagName('w:t'))) if (t.textContent === old) { t.textContent = v; return true; } n = n.nextSibling; h++; } }
  return true;
}
function celda(dom, tc, v, ref) {
  let p = Array.from(tc.childNodes).find((n) => n.nodeName === 'w:p');
  if (!p) { p = dom.createElementNS(W, 'w:p'); tc.appendChild(p); }
  const r = dom.createElementNS(W, 'w:r');
  if (ref) { const rp = ref.getElementsByTagName('w:rPr')[0]; if (rp) r.appendChild(rp.cloneNode(true)); }
  const t = dom.createElementNS(W, 'w:t'); t.setAttribute('xml:space', 'preserve'); t.textContent = v; r.appendChild(t); p.appendChild(r);
}
const hijos = (n, name) => Array.from(n.childNodes).filter((x) => x.nodeName === name);
async function analizar(buf) {
  const z = await JSZip.loadAsync(buf); const f = z.file('word/document.xml');
  if (!f) throw new Error('El archivo no contiene word/document.xml');
  const dom = new DOMParser().parseFromString(await f.async('string'), 'application/xml');
  if (dom.getElementsByTagName('parsererror').length) throw new Error('XML inválido');
  const body = dom.getElementsByTagName('w:body')[0];
  const campos = metas(body).map((m) => ({ i: m.i, tipo: m.tipo, nombre: m.nombre, etiqueta: m.etiqueta }));
  const ph = new Set();
  for (const p of Array.from(body.getElementsByTagName('w:p'))) for (const m of txtDe(p).matchAll(/\{\{([^}]+)\}\}/g)) ph.add(m[1].trim());
  return { campos, placeholders: [...ph], tablas: body.getElementsByTagName('w:tbl').length,
    nCas: campos.filter((c) => c.tipo === 'casilla').length, nTex: campos.filter((c) => c.tipo === 'texto').length };
}
async function llenar(buf, plan) {
  const z = await JSZip.loadAsync(buf);
  const dom = new DOMParser().parseFromString(await z.file('word/document.xml').async('string'), 'application/xml');
  const body = dom.getElementsByTagName('w:body')[0];
  const inf = { ph: 0, cas: 0, tex: 0, cel: 0, sin: [] };
  for (const p of Array.from(body.getElementsByTagName('w:p'))) {
    const ts = Array.from(p.getElementsByTagName('w:t')); if (!ts.length) continue;
    const comb = ts.map((t) => t.textContent).join(''); if (!/\{\{[^}]+\}\}/.test(comb)) continue;
    ts[0].textContent = comb.replace(/\{\{([^}]+)\}\}/g, (m, k) => { const v = plan.ph?.[k.trim()]; if (v != null) { inf.ph++; return String(v); } inf.sin.push('{{' + k.trim() + '}}'); return ''; });
    for (let i = 1; i < ts.length; i++) ts[i].textContent = '';
  }
  const ms = metas(body), sps = spans(body), map = new Map(sps.filter((s) => s.ff).map((s) => [s.ff, s]));
  for (const e of plan.casillas || []) {
    const m = buscar(ms.filter((x) => x.tipo === 'casilla'), e.match);
    if (!m) { inf.sin.push('casilla ' + e.clave); continue; }
    if (marcar(m.ff, !!e.valor)) { inf.cas++; const sp = map.get(m.ff);
      if (sp?.runs.length) sp.runs.forEach((r) => { for (const t of Array.from(r.getElementsByTagName('w:t'))) t.textContent = ''; }); /* la casilla nativa ya dibuja la marca: sin glifo extra */ }
  }
  for (const e of plan.campos || []) {
    const m = buscar(ms.filter((x) => x.tipo === 'texto'), e.match);
    if (!m) { inf.sin.push('campo ' + e.clave); continue; }
    if (textoFF(dom, m.ff, map.get(m.ff), String(e.valor ?? ''))) inf.tex++;
  }
  for (const e of plan.ff || []) {
    const m = ms[e.i - 1]; if (!m) { inf.sin.push('campo #' + e.i); continue; }
    if (m.tipo === 'casilla') {
      if (marcar(m.ff, !!e.valor)) { inf.cas++; const sp = map.get(m.ff);
        if (sp?.runs.length) sp.runs.forEach((r) => { for (const t of Array.from(r.getElementsByTagName('w:t'))) t.textContent = ''; }); /* la casilla nativa ya dibuja la marca: sin glifo extra */ }
    } else if (m.tipo === 'texto' && e.valor !== '' && textoFF(dom, m.ff, map.get(m.ff), String(e.valor))) inf.tex++;
  }
  if (plan.ff?.length) { // filas de alto fijo con texto largo lo recortarían: pasan a "alto mínimo" y también se asegura un tamaño legible
    for (const tr of Array.from(body.getElementsByTagName('w:tr'))) {
      const th = tr.getElementsByTagName('w:trHeight')[0];
      const largo = txtDe(tr).length;
      if (th?.getAttribute('w:hRule') === 'exact' && largo > 120) {
        const necesario = Math.ceil(largo / 100) * 235 + 250; // alto estimado del texto
        th.setAttribute('w:hRule', 'atLeast'); th.setAttribute('w:val', String(Math.max(Number(th.getAttribute('w:val')) || 0, necesario)));
      }
    }
    for (const ffd of Array.from(body.getElementsByTagName('w:ffData'))) { // el run que abre el campo (y la marca de párrafo) también con tamaño legible
      const df = ffd.getElementsByTagName('w:default')[0];
      if (!ffd.getElementsByTagName('w:textInput')[0] || !(df?.getAttribute('w:val') || '').trim()) continue;
      const val = (df?.getAttribute('w:val') || '');
      if (val.length > 50) { // celda angosta con texto largo dentro de una fila de alto fijo: se agranda la fila
        let tr = ffd; while (tr && tr.nodeName !== 'w:tr') tr = tr.parentNode;
        const th = tr?.getElementsByTagName('w:trHeight')[0];
        if (th?.getAttribute('w:hRule') === 'exact') { th.setAttribute('w:hRule', 'atLeast'); th.setAttribute('w:val', String(Math.max(Number(th.getAttribute('w:val')) || 0, Math.ceil(val.length / 38) * 230 + 150))); }
      }
      const rb = ffd.parentNode?.parentNode; if (!rb || rb.nodeName !== 'w:r') continue;
      let rp = rb.getElementsByTagName('w:rPr')[0]; if (!rp) { rp = dom.createElementNS(W, 'w:rPr'); rb.insertBefore(rp, rb.firstChild); }
      fmtCampo(dom, rp);
      const ppr = rb.parentNode?.getElementsByTagName('w:pPr')[0];
      if (ppr) { let pp = ppr.getElementsByTagName('w:rPr')[0]; if (!pp) { pp = dom.createElementNS(W, 'w:rPr'); ppr.appendChild(pp); } fmtCampo(dom, pp); }
    }
    for (const sp of map.values()) for (const r of sp.runs) {
      if (!r.getElementsByTagName('w:t')[0]?.textContent) continue;
      let rp = r.getElementsByTagName('w:rPr')[0]; if (!rp) { rp = dom.createElementNS(W, 'w:rPr'); r.insertBefore(rp, r.firstChild); }
      fmtCampo(dom, rp);
    }
  }
  for (const e of plan.celdas || []) {
    let hecho = false;
    for (const tbl of Array.from(body.getElementsByTagName('w:tbl'))) {
      for (const tr of hijos(tbl, 'w:tr')) {
        const cs = hijos(tr, 'w:tc');
        for (let i = 0; i < cs.length; i++) {
          const lab = norm(txtDe(cs[i])); if (!lab || !e.re.test(lab)) continue;
          const ref = cs[i].getElementsByTagName('w:r')[0];
          const target = e.col != null ? cs[e.col] : e.misma ? cs[i] : cs.slice(i + 1).find((x) => !txtDe(x).trim());
          if (target && (e.col != null || e.misma || !txtDe(target).trim())) { celda(dom, target, String(e.valor ?? ''), ref); inf.cel++; hecho = true; break; }
        }
        if (hecho) break;
      }
      if (hecho) break;
    }
    if (!hecho) inf.sin.push('celda ' + e.clave);
  }
  z.file('word/document.xml', new XMLSerializer().serializeToString(dom));
  return { blob: await z.generateAsync({ type: 'blob', mimeType: MIME, compression: 'DEFLATE' }), inf };
}
const CEL = [
  [/nombre.*(estudiante|alumno|alumna|nino|nina)|^nombre( |$)/, 'est.nombre'], [/nombre social/, 'est.social'],
  [/run|rut/, 'est.rut'], [/fecha.*nacimiento|nacimiento/, 'est.fnac'], [/edad/, 'est.edad'], [/curso|grado/, 'est.curso'],
  [/establecimiento|escuela|liceo|colegio/, 'estab.nombre'], [/rbd/, 'estab.rbd'], [/comuna/, 'estab.comuna'], [/director/, 'estab.director'],
  [/apoderado/, 'apo.nombre'], [/diagnostico/, 'dx.ids'], [/fecha.*(emision|diagnostico)/, 'dx.fecha'],
  [/fecha.*(informe|evaluacion)/, 'meta.fecha'], [/coordinador/, 'prof.coord.nombre'], [/educador/, 'prof.educador.nombre'],
];
function plan(id, c, tx) {
  const ph = {};
  const flat = (o, pre) => { for (const k of Object.keys(o || {})) { const v = o[k], key = pre ? pre + '.' + k : k; if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, key); else ph[key] = Array.isArray(v) ? v.join('; ') : v; } };
  flat(c, ''); ph['est.edad'] = edad(c.est.fnac, c.meta.fecha); ph['est.rut'] = c.est.rut ? fRut(c.est.rut) : '';
  for (const k of Object.keys(tx || {})) ph[k] = tx[k]?.v || '';
  ph['diagnostico'] = c.dx.ids.map(dxLabel).join('; ');
  const p = { ph, casillas: [], campos: [], celdas: CEL.map(([re, clave]) => { const v = valor(clave, c); return { re, clave, valor: String(v).includes('⟨pendiente') ? '' : v }; }) };
  if (id === 'PS') {
    const edu = c.prof.educador;
    Object.assign(ph, { psx_prof_nombre: edu.nombre || '', psx_prof_rut: edu.rut ? fRut(edu.rut) : '', psx_prof_titulo: edu.titulo || '', psx_prof_reg: edu.registro || '',
      psx_pauta_nombre: c.est.nombre || '', psx_pauta_curso: c.est.curso || '', psx_pauta_fecha: c.pauta.fecha ? fFecha(c.pauta.fecha) : '',
      psx_doc_nombre: c.docente.nombre || '', psx_doc_rut: '', psx_doc_prof: c.docente.asig || '' });
    [['pp', c.pauta.ped], ['ps', c.pauta.soc]].forEach(([pre, vals]) => (vals || []).forEach((v, i) => {
      ['1', '2', '3', 'NO'].forEach((nv) => { ph[`psx_${pre}${i + 1}_${nv}`] = ''; });
      if (v == null) return;
      ph[`psx_${pre}${i + 1}_${v === 1 ? '1' : v === 2 ? '2' : v === 3 ? '3' : 'NO'}`] = 'X';
    }));
    return p;
  }
  if (id === 'MU') {
    const dxOn = (k) => (c.dx.ids.includes(k) ? 'X' : '');
    ['TEL', 'DM', 'DEA', 'DI', 'TDAH', 'TEA', 'FIL', 'DV', 'DA', 'DMU', 'OTRA'].forEach((k) => { ph['mux_dx_' + k] = dxOn(k); });
    Object.assign(ph, { mux_nombre: c.est.nombre || '', mux_rut: c.est.rut ? fRut(c.est.rut) : '', mux_estab: c.estab.nombre || '',
      mux_fnac: c.est.fnac ? fFecha(c.est.fnac) : '', mux_edad: c.est.fnac ? edad(c.est.fnac, c.meta.fecha) : '', mux_curso: c.est.curso || '',
      mux_finforme: c.meta.fecha ? fFecha(c.meta.fecha) : '', mux_fentrega: c.meta.fecha ? fFecha(c.meta.fecha) : '', mux_apoderado: c.apo.nombre || '' });
    ['educador', 'fono', 'psicologo', 'to'].forEach((r) => { const pr = c.prof[r]; ph[`mux_prof_${r}_x`] = pr?.on ? 'X' : ''; ph[`mux_prof_${r}_n`] = pr?.on ? pr.nombre || '' : ''; });
    p.celdas = []; // MU oficial: todo se llena por marcadores {{mux_*}} / {{mu_*}}
    return p;
  }
  const cfg = FU[id.replace('FU_', '')]; if (!cfg) return p;
  p.casillas.push({ clave: 'dx.' + cfg.dx, valor: true, match: { etiqueta: new RegExp(norm(cfg.titulo).split(' ').slice(0, 3).join('.*') + '|' + cfg.dx.toLowerCase()) } });
  const sn = (k, re, v) => { p.casillas.push({ clave: k + '.si', valor: v === true, match: { etiqueta: re, orden: 0 } }, { clave: k + '.no', valor: v === false, match: { etiqueta: re, orden: 1 } }); };
  sn('cambios', /cambio.*diagnostico|modificacion.*diagnostico/, c.dx.cambios);
  sn('mantiene', /mantien/, c.dx.mantiene); sn('requiere', /requiere.*apoyo/, c.dx.requiere);
  ADJ.forEach((a) => p.casillas.push({ clave: 'adj.' + a.id, valor: !!c.adj?.[a.id]?.on, match: { etiqueta: new RegExp(norm(a.label).split(' ').slice(0, 2).join('.*')) } }));
  cfg.ambitos.forEach((t) => p.casillas.push({ clave: 'ambito.' + t, valor: !!c.apoyos?.[t]?.desc, match: { etiqueta: new RegExp(t) } }));
  if (cfg.egreso) p.casillas.push({ clave: 'dec.continua', valor: c.dec.valor === 'continua', match: { etiqueta: /continua|continuidad/ } }, { clave: 'dec.egreso', valor: c.dec.valor === 'egresa', match: { etiqueta: /egreso|egresa/ } });
  p.ff = mapaFU(id.replace('FU_', ''), c, tx, { fFecha, fRut, edad, efeN, dif: (a) => (c.chk?.[a]?.D || []).map((i) => chipById(i)?.txt).filter(Boolean) });
  if (p.ff.length) { p.casillas = []; p.campos = []; p.celdas = []; return p; }
  (cfg.validado?.casillas || []).forEach((m) => p.casillas.push({ clave: m.clave, valor: !!getIn(c, m.clave), match: { nombre: m.nombre } }));
  (cfg.validado?.campos || []).forEach((m) => p.campos.push({ clave: m.clave, valor: tx?.[m.clave]?.v ?? getIn(c, m.clave) ?? '', match: { nombre: m.nombre } }));
  return p;
}
const san = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
const nombreDoc = (id, c) => `${san(DOCS[id].corto)}_${san(c.est.nombre ? c.est.nombre.split(/\s+/).slice(-2).join('_') : 'Estudiante')}_${hoy()}.docx`;
async function blobDoc(id, c, sesion) {
  const cfg = id.startsWith('FU_') ? FU[id.slice(3)] : null;
  if (cfg?.pendiente) { const e = new Error('plantilla pendiente'); e.code = 'pendiente'; throw e; }
  const buf = sesion[id] || (await fetchTpl(DOCS[id].archivo));
  if (buf) { const { blob, inf } = await llenar(buf, plan(id, c, c.txt)); return { blob, nombre: nombreDoc(id, c), origen: 'plantilla', inf }; }
  return { blob: await construir(bloques(id, c, c.txt)), nombre: nombreDoc(id, c), origen: 'generado', inf: null };
}
function bajar(blob, nombre) { saveAs(blob, nombre); }
async function zipDocs(ids, c, sesion) {
  const archivos = [], infos = [], omit = [];
  for (const id of ids) { try { const r = await blobDoc(id, c, sesion); archivos.push({ nombre: r.nombre, blob: r.blob }); infos.push({ id, ...r }); } catch (e) { if (e.code === 'pendiente') omit.push(id); else throw e; } }
  if (!archivos.length) { const e = new Error('nada exportable'); e.code = 'pendiente'; throw e; }
  const z = new JSZip(); archivos.forEach((a) => z.file(a.nombre, a.blob));
  const blob = await z.generateAsync({ type: 'blob', mimeType: 'application/zip', compression: 'DEFLATE' });
  const nombre = `Documentos_PIE_${san(c.est.nombre || 'Estudiante')}_${hoy()}.zip`;
  saveAs(blob, nombre); return { nombre, infos, omit };
}

/* ============ UI ============ */
const Ctx = createContext(null);
const use = () => useContext(Ctx);
const PATH = {
  copiar: 'M9 9h10v12H9zM5 15H4V3h12v1', bajar: 'M12 3v12m0 0l-4-4m4 4l4-4M4 21h16',
  zip: 'M4 7h16v13H4zM4 7l2-4h12l2 4M10 11h4', ojo: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zm10 3a3 3 0 100-6 3 3 0 000 6z',
  mas: 'M12 5v14M5 12h14', trash: 'M4 7h16M9 7V4h6v3m-8 0l1 13h8l1-13', dup: 'M8 8h12v12H8zM4 16V4h12',
  buscar: 'M10.5 4a6.5 6.5 0 110 13 6.5 6.5 0 010-13zm5 11l5 5', lock: 'M7 11V7a5 5 0 0110 0v4M5 11h14v10H5z',
  unlock: 'M7 11V7a5 5 0 019.9-1M5 11h14v10H5z', redo: 'M20 12a8 8 0 11-2.34-5.66M20 4v5h-5',
  check: 'M4 12l5 5L20 6', x: 'M6 6l12 12M18 6L6 18', warn: 'M12 3l10 18H2zM12 10v5m0 3v.5',
  doc: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8', shield: 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z',
  map: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', up: 'M12 21V9m0 0l-4 4m4-4l4 4M4 3h16',
  help: 'M9 9a3 3 0 115 2.2c-.8.7-2 1.3-2 2.8m0 3v.5M12 22a10 10 0 110-20 10 10 0 010 20z', menu: 'M4 6h16M4 12h16M4 18h16',
};
const I = ({ n, s = 16 }) => <svg className="i" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATH[n] || PATH.doc} /></svg>;
const Btn = ({ children, v = 'g', ic, className = '', ...r }) => <button type="button" className={`btn ${v === 'p' ? 'btn-p' : v === 'w' ? 'btn-w' : ''} ${className}`} {...r}>{ic && <I n={ic} />}{children}</button>;
const Pill = ({ children, c = 'gri', title }) => <span className={`pill c-${c}`} title={title}>{children}</span>;
const DC = { PS: 'pet', MU: 'azu', FU: 'amb', DEA: 'amb', FIL: 'vio', DI: 'mag', TEA: 'ver', TDAH: 'roj' };
const Badges = ({ docs = [] }) => !docs.length ? null : <span className="badges">{docs.map((d) => <Pill key={d} c={DC[d] || 'gri'} title={d === 'FU' ? 'Todos los FU activos' : d}>{d}</Pill>)}</span>;
const Ring = ({ pct = 0, s = 44 }) => { const r = 15.5, ci = 2 * Math.PI * r; const col = pct >= 90 ? 'var(--ver)' : pct >= 50 ? 'var(--amb)' : 'var(--roj)';
  return <svg width={s} height={s} viewBox="0 0 40 40" role="img" aria-label={`${pct}% completo`}><circle cx="20" cy="20" r={r} fill="none" stroke="var(--borde)" strokeWidth="4" /><circle cx="20" cy="20" r={r} fill="none" stroke={col} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(pct / 100) * ci} ${ci}`} transform="rotate(-90 20 20)" style={{ transition: 'stroke-dasharray .5s' }} /><text x="20" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--tinta)">{pct}</text></svg>; };
function Modal({ titulo, cerrar, children, ancho = 760, pie }) {
  const ref = useRef(null);
  useEffect(() => { const h = (e) => e.key === 'Escape' && cerrar(); window.addEventListener('keydown', h); ref.current?.focus(); return () => window.removeEventListener('keydown', h); }, [cerrar]);
  return <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && cerrar()}><div className="modal" style={{ maxWidth: ancho }} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref}>
    <div className="mh"><h3>{titulo}</h3><Btn ic="x" onClick={cerrar} aria-label="Cerrar" /></div><div className="mb">{children}</div>{pie && <div className="mf">{pie}</div>}</div></div>;
}
const Toasts = ({ list, quitar }) => <div className="toasts" aria-live="polite">{list.map((t) => <div key={t.id} className={`toast ${t.tipo || ''}`}><I n={t.tipo === 'error' || t.tipo === 'warn' ? 'warn' : 'check'} /><span>{t.msg}</span>{t.accion && <button className="act" onClick={() => { t.accion.fn(); quitar(t.id); }}>{t.accion.label}</button>}<button className="x" onClick={() => quitar(t.id)} aria-label="Cerrar"><I n="x" s={13} /></button></div>)}</div>;
const Seg = ({ ops, value, onChange, sm }) => <div className={`seg ${sm ? 'sm' : ''}`} role="group">{ops.map((o) => <button key={String(o.v)} type="button" className={value === o.v ? 'on' : ''} aria-pressed={value === o.v} onClick={() => onChange(value === o.v ? null : o.v)}>{o.label}</button>)}</div>;
const Chip = ({ chip, on, toggle }) => <button type="button" className={`chip chip-${chip.tipo.toLowerCase()} ${on ? 'on' : ''}`} onClick={toggle} aria-pressed={on}><I n={on ? 'check' : 'mas'} s={12} /><span>{chip.txt}</span></button>;
function Fila({ label, clave, docs, children, hint }) {
  const c = use();
  return <div className="fila"><div className="flab"><span>{label}</span><Badges docs={docs || MAPEO.find((m) => m.clave === clave)?.docs} />{clave && <button className="mini" title="Copiar campo" onClick={() => c.copyCampo(clave)}><I n="copiar" s={13} /></button>}</div>{children}{hint && <div className="hint">{hint}</div>}</div>;
}
const Sec = ({ titulo, children, copiar, extra }) => <section className="sec"><div className="sech"><h3>{titulo}</h3><div className="seca">{extra}{copiar && <Btn ic="copiar" onClick={copiar}>Copiar sección</Btn>}</div></div>{children}</section>;
const Txt = ({ path, ph, type = 'text', ...r }) => { const { caso, mut } = use(); return <input className="inp" type={type} value={getIn(caso, path) ?? ''} placeholder={ph} onChange={(e) => mut(path, e.target.value)} {...r} />; };
const Fec = ({ path }) => { const { caso, mut } = use(); const v = getIn(caso, path) || '';
  return <div className="fec"><input className="inp" type="date" value={v} onChange={(e) => mut(path, e.target.value)} />{v && <span>{v.split('-').reverse().join('/')}</span>}</div>; };
const Rut = ({ path }) => { const { caso, mut } = use(); const v = getIn(caso, path) || ''; const ok = !v || rutOk(v);
  return <div className="rut"><input className={`inp ${ok ? '' : 'err'}`} value={fRut(v)} placeholder="12.345.678-9" onChange={(e) => mut(path, e.target.value.replace(/[^0-9kK]/g, '').toUpperCase().slice(0, 9))} />{v && <b className={ok ? 'ok' : 'no'}>{ok ? 'DV ✓' : 'DV inválido'}</b>}</div>; };
const Num = ({ path, min = 0, max = 999, suf }) => { const { caso, mut } = use(); const raw = getIn(caso, path); const n = raw === '' || raw == null ? '' : +raw;
  const set = (x) => mut(path, x === '' ? '' : Math.max(min, Math.min(max, x)));
  return <div className="num"><button type="button" onClick={() => set((n === '' ? min : n) - 1)} aria-label="Menos">−</button><input className="inp" type="number" value={n} min={min} max={max} onChange={(e) => set(e.target.value === '' ? '' : +e.target.value)} /><button type="button" onClick={() => set((n === '' ? min - 1 : n) + 1)} aria-label="Más">+</button>{suf && <i>{suf}</i>}</div>; };
const Sel = ({ path, ops, ph = 'Seleccionar…' }) => { const { caso, mut } = use();
  return <select className="inp" value={getIn(caso, path) ?? ''} onChange={(e) => mut(path, e.target.value)}><option value="">{ph}</option>{ops.map((o) => <option key={typeof o === 'string' ? o : o.v} value={typeof o === 'string' ? o : o.v}>{typeof o === 'string' ? o : o.label}</option>)}</select>; };
function Narr({ campo }) {
  const c = use(); const t = c.caso.txt?.[campo] || { v: '', manual: false, lock: false };
  const pend = (t.v.match(/⟨pendiente[^⟩]*⟩/g) || []).length;
  return <div className="narr"><div className="narrh"><span className="narrl">{ETQ[campo] || campo}</span>
    {pend > 0 && <Pill c="amb">{pend} ⟨pendiente⟩</Pill>}<Pill c={t.lock ? 'vio' : t.manual ? 'azu' : 'ver'}>{t.lock ? 'Bloqueado' : t.manual ? 'Manual' : 'Auto'}</Pill>
    <span className="narra"><button className="mini" title="Regenerar" disabled={t.lock} onClick={() => c.regen(campo)}><I n="redo" s={14} /></button>
      <button className={`mini ${t.lock ? 'on' : ''}`} title={t.lock ? 'Desbloquear' : 'Bloquear edición'} onClick={() => c.mut(`txt.${campo}.lock`, !t.lock)}><I n={t.lock ? 'lock' : 'unlock'} s={14} /></button>
      <button className="mini" title="Copiar" onClick={() => c.copy(t.v, ETQ[campo] || campo)}><I n="copiar" s={14} /></button></span></div>
    <textarea className="inp" rows={4} value={t.v} readOnly={t.lock} placeholder="Se genera al marcar chips, escalas y datos…" onChange={(e) => c.setTexto(campo, e.target.value)} /></div>;
}
const EscSel = ({ def }) => { const { caso, mut } = use(); const i = caso.chk?.[def.amb]?.esc?.[def.id];
  return <div className="esc"><span>{def.label}</span><select className="inp" value={i == null ? '' : i} onChange={(e) => mut(`chk.${def.amb}.esc.${def.id}`, e.target.value === '' ? null : +e.target.value)}><option value="">Sin marcar</option>{def.ops.map((o, k) => <option key={k} value={k}>{o}</option>)}</select></div>; };

/* ============ PASOS ============ */
function PasoDatos() {
  const c = use(), k = c.caso;
  const cp = (ks, t) => c.copyCampos(ks, t);
  const tog = (id) => c.mut('dx.ids', k.dx.ids.includes(id) ? k.dx.ids.filter((x) => x !== id) : [...k.dx.ids, id]);
  return <div className="paso">
    <Sec titulo="Estudiante" copiar={() => cp(['est.nombre', 'est.social', 'est.rut', 'est.fnac', 'est.edad', 'est.curso'], 'Identificación')}>
      <div className="g2">
        <Fila label="Nombre de identidad" clave="est.nombre"><Txt path="est.nombre" ph="Nombres y apellidos" /></Fila>
        <Fila label="Nombre social" clave="est.social" hint="Se usa en todos los textos redactados."><Txt path="est.social" /></Fila>
        <Fila label="RUN" clave="est.rut"><Rut path="est.rut" /></Fila>
        <Fila label="Fecha de nacimiento" clave="est.fnac"><Fec path="est.fnac" /></Fila>
        <Fila label="Edad al informe" clave="est.edad"><div className="ro">{edad(k.est.fnac, k.meta.fecha)}</div></Fila>
        <Fila label="Sexo (concordancia)" docs={['PS']}><Sel path="est.sexo" ops={[{ v: 'F', label: 'Femenino (la)' }, { v: 'M', label: 'Masculino (el)' }, { v: 'X', label: 'Otro / no declara' }]} /></Fila>
        <Fila label="Curso" clave="est.curso"><Sel path="est.curso" ops={CURSOS} /></Fila>
        <Fila label="Fecha del informe" clave="meta.fecha"><Fec path="meta.fecha" /></Fila>
        <Fila label="Dirección" docs={['MU']}><Txt path="est.dir" /></Fila>
        <Fila label="Teléfono" docs={['MU']}><Txt path="est.tel" /></Fila>
      </div>
    </Sec>
    <Sec titulo="Establecimiento (datos fijos)" copiar={() => cp(['estab.nombre', 'estab.rbd', 'estab.comuna', 'estab.director'], 'Establecimiento')}
      extra={<Btn ic="check" onClick={c.fijar}>Fijar para casos nuevos</Btn>}>
      <div className="g2">
        <Fila label="Establecimiento" clave="estab.nombre"><Txt path="estab.nombre" /></Fila>
        <Fila label="RBD" clave="estab.rbd"><Txt path="estab.rbd" /></Fila>
        <Fila label="Comuna" clave="estab.comuna"><Txt path="estab.comuna" /></Fila>
        <Fila label="Director/a" clave="estab.director"><Txt path="estab.director" ph="Nombre del director/a" /></Fila>
      </div>
    </Sec>
    <Sec titulo="Apoderado/a" copiar={() => cp(['apo.nombre', 'apo.parentesco', 'apo.tel'], 'Apoderado')}>
      <div className="g2">
        <Fila label="Nombre" clave="apo.nombre"><Txt path="apo.nombre" /></Fila>
        <Fila label="Parentesco" clave="apo.parentesco"><Sel path="apo.parentesco" ops={['Madre', 'Padre', 'Abuela', 'Abuelo', 'Tía', 'Tío', 'Tutor/a', 'Otro']} /></Fila>
        <Fila label="Teléfono" clave="apo.tel"><Txt path="apo.tel" /></Fila>
      </div>
    </Sec>
    <Sec titulo="Profesionales" copiar={() => cp(['prof.educador.nombre', 'prof.coord.nombre'], 'Profesionales')}>
      <div className="g2">
        <Fila label="Educador/a que emite" clave="prof.educador.nombre"><Txt path="prof.educador.nombre" /></Fila>
        <Fila label="RUN del educador/a" docs={['PS', 'FU']}><Rut path="prof.educador.rut" /></Fila>
        <Fila label="Coordinadora PIE" clave="prof.coord.nombre"><Txt path="prof.coord.nombre" /></Fila>
        <Fila label="RUN coordinadora" docs={['FU']}><Rut path="prof.coord.rut" /></Fila>
      </div>
      <p className="hint">En el Multidisciplinario salen con X <b>solo</b> los profesionales marcados: el motor apaga los pre-marcados de la plantilla.</p>
      <div className="cards">{ROLES.map((r) => <div key={r.id} className={`card ${k.prof[r.id]?.on ? 'on' : ''}`}>
        <label className="chk"><input type="checkbox" checked={!!k.prof[r.id]?.on} disabled={r.id === 'educador'} onChange={(e) => c.mut(`prof.${r.id}.on`, e.target.checked)} /><span>{r.label}</span></label>
        {k.prof[r.id]?.on && r.id !== 'educador' && <div className="card2"><Txt path={`prof.${r.id}.nombre`} ph="Nombre" /><Rut path={`prof.${r.id}.rut`} /></div>}
      </div>)}</div>
      <div className="g2" style={{ marginTop: 10 }}>
        <Fila label="Docente de aula (anexo pauta)" clave="docente.nombre"><Txt path="docente.nombre" /></Fila>
        <Fila label="Asignatura" clave="docente.asig"><Txt path="docente.asig" /></Fila>
      </div>
    </Sec>
    <Sec titulo="Diagnóstico (admite más de uno)" copiar={() => cp(['dx.ids', 'dx.fecha', 'dx.entidad'], 'Diagnóstico')}>
      <div className="dxs">{DX.map((d) => <button key={d.id} type="button" className={`dx ${k.dx.ids.includes(d.id) ? 'on' : ''}`} onClick={() => tog(d.id)} aria-pressed={k.dx.ids.includes(d.id)}>
        <b>{d.id}</b><span>{d.label}</span>{d.nee && <Pill c={d.nee === 'NEET' ? 'azu' : 'mag'}>{d.nee}</Pill>}</button>)}</div>
      <div className="g2">
        {k.dx.ids.includes('DI') && <Fila label="Nivel de DI (casilla)" docs={['MU']}><Sel path="dx.sub.di" ops={[{ v: 'DI_LEVE', label: 'Leve' }, { v: 'DI_MOD', label: 'Moderada' }, { v: 'DI_SEV', label: 'Severa' }, { v: 'DI_PROF', label: 'Profunda' }]} /></Fila>}
        {k.dx.ids.includes('TDAH') && <Fila label="Tipo de déficit atencional (casilla)" docs={['FU']}><Sel path="dx.sub.tdah" ops={[{ v: 'TDA', label: 'TDA (sin hiperkinesia)' }, { v: 'TDAH', label: 'TDA-H (con hiperkinesia)' }]} /></Fila>}
        {k.dx.ids.includes('TEL') && <Fila label="Subtipo TEL (casilla)" docs={['MU']}><Sel path="dx.sub.tel" ops={[{ v: 'TEL_EXP', label: 'Expresivo' }, { v: 'TEL_MIX', label: 'Mixto' }, { v: 'TEL_REC', label: 'Receptivo' }]} /></Fila>}
        <Fila label="Emisión del diagnóstico" clave="dx.fecha"><Fec path="dx.fecha" /></Fila>
        <Fila label="Profesional/entidad" clave="dx.entidad"><Txt path="dx.entidad" /></Fila>
      </div>
      <div className="avisos">{c.docs.filter((d) => d.id.startsWith('FU_')).map((d) => <Pill key={d.id} c={d.color}>{d.corto}{d.pendiente ? ' · plantilla pendiente' : ''}</Pill>)}
        {sinForm(k).map((d) => <Pill key={d} c="gri" title="Se generan igual Psicopedagógico y Multidisciplinario">{d}: formulario no cargado</Pill>)}</div>
      <div className="g3">
        <Fila label="¿Cambios al diagnóstico?" clave="dx.cambios"><Seg ops={[{ v: true, label: 'SÍ' }, { v: false, label: 'NO' }]} value={k.dx.cambios} onChange={(v) => c.mut('dx.cambios', v)} /></Fila>
        <Fila label="¿Se mantienen NEE?" clave="dx.mantiene"><Seg ops={[{ v: true, label: 'SÍ' }, { v: false, label: 'NO' }]} value={k.dx.mantiene} onChange={(v) => c.mut('dx.mantiene', v)} /></Fila>
        <Fila label="¿Requiere apoyos?" clave="dx.requiere"><Seg ops={[{ v: true, label: 'SÍ' }, { v: false, label: 'NO' }]} value={k.dx.requiere} onChange={(v) => c.mut('dx.requiere', v)} /></Fila>
      </div>
    </Sec>
    <Sec titulo="Motivo e historia escolar" copiar={() => cp(['motivo', 'hist.tray'], 'Motivo e historia')}>
      <div className="g2">
        <Fila label="Motivo" clave="motivo"><Seg ops={[{ v: 'ingreso', label: 'Ingreso' }, { v: 'reevaluacion', label: 'Reevaluación' }, { v: 'otro', label: 'Otro' }]} value={k.motivo} onChange={(v) => c.mut('motivo', v || 'reevaluacion')} /></Fila>
        {k.motivo === 'otro' && <Fila label="Especificar" docs={['PS']}><Txt path="motivoOtro" /></Fila>}
        <Fila label="Trayectoria escolar" clave="hist.tray"><Txt path="hist.tray" /></Fila>
        <Fila label="¿Repitencia?" docs={['PS']}><Seg ops={[{ v: true, label: 'SÍ' }, { v: false, label: 'NO' }]} value={k.hist.repi} onChange={(v) => c.mut('hist.repi', v)} /></Fila>
        {k.hist.repi && <Fila label="Curso que repitió" docs={['PS']}><Txt path="hist.repiCurso" /></Fila>}
        <Fila label="Apoyos previos" docs={['PS']}><Txt path="hist.previos" /></Fila>
      </div>
    </Sec>
    {k.dx.ids.some((d) => ['DEA', 'FIL'].includes(d)) && <Sec titulo="Decisión de continuidad o egreso (FU DEA / FIL)" copiar={() => cp(['dec.valor', 'dec.fecha'], 'Decisión')}>
      <div className="g3">
        <Fila label="Decisión" clave="dec.valor"><Seg ops={[{ v: 'continua', label: 'Continúa' }, { v: 'egresa', label: 'Egreso' }]} value={k.dec.valor || null} onChange={(v) => c.mut('dec.valor', v || '')} /></Fila>
        <Fila label="Fecha" clave="dec.fecha"><Fec path="dec.fecha" /></Fila>
        <Fila label="Fundamento" docs={['FU']}><Txt path="dec.fund" /></Fila>
      </div><p className="hint">El FU DI no incluye bloque de egreso: el motor lo omite automáticamente.</p>
    </Sec>}
  </div>;
}
function PasoPruebas() {
  const c = use(), k = c.caso, r = c.res;
  const pct = k.ev.paciT ? Math.round((+k.ev.paciL || 0) / +k.ev.paciT * 100) : 0;
  const togIns = (id) => c.mut('ins', k.ins.some((i) => i.id === id) ? k.ins.filter((i) => i.id !== id) : [...k.ins, { id, fecha: '' }]);
  return <div className="paso">
    <Sec titulo="Resultados de las pruebas (pestaña Resultados de EVATEST)">
      {r.ok ? <>
        <div className="g3">{['lectura', 'escritura', 'matematica'].map((a) => <div key={a} className={`prueba ${r[a] ? 'on' : ''}`}>
          <div className="apoh"><b>{a === 'matematica' ? 'Matemática' : a[0].toUpperCase() + a.slice(1)}</b><Pill c={r[a] ? 'ver' : 'gri'}>{r[a] ? 'detectado' : 'sin datos'}</Pill></div>
          <p>{r[a]?.texto || 'Se complementará con chips y evidencias.'}</p></div>)}</div>
        <div className="hint" style={{ marginTop: 10 }}>{r.areas.map((a) => <div key={a.clave}>{a.area} · {a.sub}: {a.obtenido}/{a.ideal} ({a.pct.toFixed(1).replace('.', ',')}% · {a.nivel})</div>)}</div>
      </> : <div className="aviso av-i"><I n="warn" /><span>Aún no hay resultados de pruebas en EVATEST (o no marcaste pruebas aplicadas). Ingresa los puntajes en la pestaña Resultados y vuelve: alimentarán IV a) del Psicopedagógico y II.3 del FU.</span></div>}
    </Sec>
    <Sec titulo="Evidencias numéricas (solo se redacta lo ingresado)" copiar={() => c.copyCampos(['ev.min', 'ev.paciL', 'ev.paciT', 'ev.notas', 'ev.citadas', 'ev.asistidas', 'ev.horas', 'ev.asis'], 'Evidencias')}>
      <div className="g3">
        <Fila label="Minutos de atención" clave="ev.min"><Num path="ev.min" max={120} suf="min" /></Fila>
        <Fila label="PACI logrados" clave="ev.paciL"><Num path="ev.paciL" max={60} /></Fila>
        <Fila label="PACI totales" clave="ev.paciT"><Num path="ev.paciT" max={60} /></Fila>
        <Fila label="Entrevistas citadas" clave="ev.citadas"><Num path="ev.citadas" max={30} /></Fila>
        <Fila label="Entrevistas asistidas" clave="ev.asistidas"><Num path="ev.asistidas" max={30} /></Fila>
        <Fila label="Horas semanales de apoyo" clave="ev.horas"><Num path="ev.horas" max={20} suf="h" /></Fila>
        <Fila label="Asistencia" clave="ev.asis"><Num path="ev.asis" max={100} suf="%" /></Fila>
      </div>
      {k.ev.paciT ? <div className="bar"><div style={{ width: `${Math.min(100, pct)}%` }} /><span>{pct}% del PACI logrado</span></div> : null}
      <div className="apoh" style={{ marginTop: 12 }}><b>Calificaciones por asignatura</b><Badges docs={['FU']} /><Btn ic="mas" onClick={() => c.mut('ev.notas', [...(k.ev.notas || []), { asig: '', nota: '' }])}>Agregar</Btn></div>
      {(k.ev.notas || []).map((n, i) => <div key={i} className="nfila">
        <input className="inp" placeholder="Asignatura" value={n.asig} onChange={(e) => c.mut(`ev.notas.${i}.asig`, e.target.value)} />
        <input className="inp" type="number" step="0.1" min="1" max="7" placeholder="1.0–7.0" value={n.nota} onChange={(e) => c.mut(`ev.notas.${i}.nota`, e.target.value)} />
        <button className="mini mini-d" onClick={() => c.mut('ev.notas', k.ev.notas.filter((_, j) => j !== i))} aria-label="Eliminar"><I n="trash" s={14} /></button></div>)}
    </Sec>
    <Sec titulo="Instrumentos aplicados" copiar={() => c.copyCampos(['ins'], 'Instrumentos')}>
      <div className="cards">{INS.map((x) => { const s = k.ins.find((i) => i.id === x.id);
        return <div key={x.id} className={`card ${s ? 'on' : ''}`}><label className="chk"><input type="checkbox" checked={!!s} onChange={() => togIns(x.id)} /><span>{x.label}</span></label>
          {s && <input className="inp" type="date" value={s.fecha || ''} onChange={(e) => c.mut(`ins.${k.ins.indexOf(s)}.fecha`, e.target.value)} />}</div>; })}</div>
    </Sec>
    <Sec titulo="Documentos adjuntos (FU I.3: casilla + N°)" copiar={() => c.copyCampos(['adj'], 'Adjuntos')}>
      <div className="cards">{ADJ.map((a) => { const v = k.adj?.[a.id] || { on: false, n: 1 };
        return <div key={a.id} className={`card ${v.on ? 'on' : ''}`}><label className="chk"><input type="checkbox" checked={!!v.on} onChange={(e) => c.mut(`adj.${a.id}`, { ...v, on: e.target.checked })} /><span>{a.label}</span></label>
          {v.on && <Num path={`adj.${a.id}.n`} min={1} max={20} suf="docs" />}</div>; })}</div>
    </Sec>
  </div>;
}
function PasoCheck() {
  const c = use(), k = c.caso;
  const [sub, setSub] = useState('amb');
  const ambs = useMemo(() => { const l = [...AMB]; for (const d of k.dx.ids) for (const a of AMBDX[d] || []) if (!l.some((x) => x.id === a.id)) l.push({ ...a, dx: d }); return l; }, [k.dx.ids]);
  const [amb, setAmb] = useState('cognitivo');
  const act = ambs.find((a) => a.id === amb) || ambs[0];
  const sel = k.chk?.[act.id] || ck0();
  const tog = (ch) => { const cur = k.chk?.[act.id] || ck0(); const slot = ch.tipo === 'D' ? 'D' : 'F'; const arr = cur[slot] || [];
    c.mut(`chk.${act.id}`, { ...cur, [slot]: arr.includes(ch.id) ? arr.filter((x) => x !== ch.id) : [...arr, ch.id] }); };
  const setP = (g, i, v) => { const a = [...(k.pauta[g] || Array(10).fill(null))]; a[i] = a[i] === v ? null : v; c.mut(`pauta.${g}`, a); };
  const nP = (g) => (k.pauta[g] || []).filter((x) => x != null).length;
  const copiarPauta = () => { const l = ['PAUTA DE OBSERVACIÓN — Docente: ' + (k.docente.nombre || '⟨pendiente⟩') + ' — Fecha: ' + fFecha(k.pauta.fecha), 'Escala: 1 En inicio · 2 En desarrollo · 3 Logrado · N/O'];
    [['Pedagógicos', PPED, 'ped'], ['Sociales y comunicativos', PSOC, 'soc']].forEach(([t, defs, g]) => { l.push('', t); defs.forEach((d, i) => { const v = k.pauta[g]?.[i]; l.push(`${d.label}: ${v == null ? '—' : v === 'NO' ? 'N/O' : PESC.find((e) => e.v === v)?.label}`); }); });
    c.copy(l.join('\n'), 'Pauta de observación'); };
  return <div className="paso">
    <div className="subs">{[['amb', 'Ámbitos y diagnóstico'], ['pauta', 'Pauta de observación'], ['apo', 'Apoyos (FU III)'], ['sug', 'Sugerencias']].map(([id, l]) => <button key={id} className={sub === id ? 'on' : ''} onClick={() => setSub(id)}>{l}</button>)}</div>
    {sub === 'amb' && <div className="ckl">
      <nav className="anav" aria-label="Ámbitos">{ambs.map((a) => { const s = k.chk?.[a.id]; const n = (s?.F?.length || 0) + (s?.D?.length || 0);
        return <button key={a.id} className={act.id === a.id ? 'on' : ''} onClick={() => setAmb(a.id)}><span>{a.label}</span>{a.dx && <Pill c="vio">{a.dx}</Pill>}{n > 0 && <em>{n}</em>}</button>; })}</nav>
      <Sec titulo={act.label} copiar={() => c.copy([...sel.F.map((i) => chipsDe(act.id, 'F').find((x) => x.id === i)?.txt).filter(Boolean).map((t) => 'Fortaleza: ' + t),
        ...sel.D.map((i) => chipsDe(act.id, 'D').find((x) => x.id === i)?.txt).filter(Boolean).map((t) => 'Requiere apoyo para ' + t)].join('\n'), act.label)}>
        <div className="cols">
          <div><h4 className="cf"><I n="check" s={14} /> Fortalezas</h4><div className="chips">{chipsDe(act.id, 'F').map((ch) => <Chip key={ch.id} chip={ch} on={sel.F.includes(ch.id)} toggle={() => tog(ch)} />)}</div></div>
          <div><h4 className="cd"><I n="warn" s={14} /> Desafíos (apoyos requeridos)</h4><div className="chips">{chipsDe(act.id, 'D').map((ch) => <Chip key={ch.id} chip={ch} on={sel.D.includes(ch.id)} toggle={() => tog(ch)} />)}</div></div>
        </div>
        {ESC.filter((e) => e.amb === act.id).map((e) => <EscSel key={e.id} def={e} />)}
        <p className="hint">Los textos se regeneran en vivo con lo que marque aquí, salvo campos manuales o bloqueados.</p>
      </Sec>
    </div>}
    {sub === 'pauta' && <Sec titulo="Pauta de evaluación y observación pedagógica (anexo del Psicopedagógico)" copiar={copiarPauta}>
      <div className="g3">
        <Fila label="Docente de aula" clave="docente.nombre"><Txt path="docente.nombre" /></Fila>
        <Fila label="Asignatura" clave="docente.asig"><Txt path="docente.asig" /></Fila>
        <Fila label="Fecha de observación" docs={['PS']}><Fec path="pauta.fecha" /></Fila>
      </div>
      {[['Indicadores pedagógicos', PPED, 'ped'], ['Indicadores sociales y comunicativos', PSOC, 'soc']].map(([t, defs, g]) => <div key={g}>
        <div className="phead2"><h4>{t}</h4><Pill c={nP(g) === 10 ? 'ver' : 'amb'}>{nP(g)}/10 marcados</Pill></div>
        <table className="tabla"><thead><tr><th>Indicador</th>{PESC.map((e) => <th key={String(e.v)}>{e.label}</th>)}</tr></thead>
          <tbody>{defs.map((d, i) => <tr key={d.id}><td>{d.label}</td>{PESC.map((e) => <td key={String(e.v)} className="pcel">
            <button type="button" className={`pbtn v${e.v} ${k.pauta[g]?.[i] === e.v ? 'on' : ''}`} aria-pressed={k.pauta[g]?.[i] === e.v} onClick={() => setP(g, i, e.v)}>{e.v === 'NO' ? 'N/O' : e.v}</button></td>)}</tr>)}</tbody></table>
      </div>)}
      <p className="hint">Alimenta IV a), b) y c) del Psicopedagógico y “Proceso/avances” y “Desafíos” del Multidisciplinario.</p>
    </Sec>}
    {sub === 'apo' && <Sec titulo="Apoyos específicos (FU III y Multidisciplinario)" copiar={() => c.copyCampos(['apoyos'], 'Apoyos')}>
      <div className="apo on"><div className="apoh"><b>Equipo y ámbitos (FU)</b><Badges docs={['FU']} /></div>
        <div className="apof"><span>Profesional responsable del FU:</span>
          <Seg sm ops={[{ v: 'coord', label: 'Coordinador/a PIE' }, { v: 'edu', label: 'Educador/a' }]} value={k.ax?.resp || 'coord'} onChange={(v) => c.mut('ax.resp', v)} /></div>
        <p className="hint">Ámbitos generales en que el/la estudiante requirió apoyos especializados:</p>
        <div className="chips">{AMBITOS_GEN.map(([id, lab]) => { const on = (k.ax?.amb || []).includes(id);
          return <button key={id} type="button" className={`chip chip-f ${on ? 'on' : ''}`} aria-pressed={on}
            onClick={() => c.mut('ax.amb', on ? (k.ax.amb || []).filter((x) => x !== id) : [...(k.ax?.amb || []), id])}>{lab}</button>; })}</div>
        <textarea className="inp" rows={2} placeholder="Nuevas evaluaciones o reevaluaciones realizadas (médica, psicológica, fonoaudiológica…)" value={k.ax?.nuevasEv || ''} onChange={(e) => c.mut('ax.nuevasEv', e.target.value)} />
        <textarea className="inp" rows={2} placeholder="Nuevos apoyos que requiere para favorecer su aprendizaje y participación" value={k.ax?.nuevosApoyos || ''} onChange={(e) => c.mut('ax.nuevosApoyos', e.target.value)} />
      </div>
      {APOYOS.map((t) => { const a = k.apoyos?.[t.id] || {}; const sel = frasesDe(a.desc);
        return <div key={t.id} className={`apo ${a.desc ? 'on' : ''}`}><div className="apoh"><b>{t.label}</b><Badges docs={['MU', 'FU']} /></div>
          <div className="chips">{(APOYO_FRASES[t.id] || []).map((fr) => { const on = sel.includes(fr);
            return <button key={fr} type="button" className={`chip chip-f ${on ? 'on' : ''}`} aria-pressed={on}
              onClick={() => c.mut(`apoyos.${t.id}.desc`, (on ? sel.filter((x) => x !== fr) : [...sel, fr]).join('; '))}>{fr}</button>; })}</div>
          <textarea className="inp" rows={2} placeholder="Descripción del apoyo entregado (puede escribir o elegir arriba)…" value={a.desc || ''} onChange={(e) => c.mut(`apoyos.${t.id}.desc`, e.target.value)} />
          <div className="apof"><select className="inp" value={efeN(a.efe)} onChange={(e) => c.mut(`apoyos.${t.id}.efe`, e.target.value)}><option value="">Efectividad…</option>{EFEC.map((x) => <option key={x}>{x}</option>)}</select>
            <Seg sm ops={[{ v: true, label: 'Continúa SÍ' }, { v: false, label: 'NO' }]} value={a.cont ?? null} onChange={(v) => c.mut(`apoyos.${t.id}.cont`, v)} />
            <input className="inp" placeholder="Observaciones" value={a.obs || ''} onChange={(e) => c.mut(`apoyos.${t.id}.obs`, e.target.value)} /></div></div>; })}
      <p className="hint">El ámbito Social se incluye solo en el FU DI, según su formulario.</p>
    </Sec>}
    {sub === 'sug' && <Sec titulo="Sugerencias por destinatario (VI del Psicopedagógico y familia en Multidisciplinario)">
      {RECO.map((m) => { const s = k.chk?.['reco_' + m.id] || ck0();
        return <div key={m.id} className="reco"><div className="recoh"><b>{m.label}</b><Pill c={m.doc === 'PS' ? 'pet' : m.doc === 'MU' ? 'azu' : 'gri'}>{m.doc}</Pill></div>
          <div className="chips">{chipsDe('reco_' + m.id, 'R').map((ch) => <Chip key={ch.id} chip={ch} on={s.F.includes(ch.id)} toggle={() => c.mut(`chk.reco_${m.id}`, { ...s, F: s.F.includes(ch.id) ? s.F.filter((x) => x !== ch.id) : [...s.F, ch.id] })} />)}</div></div>; })}
    </Sec>}
  </div>;
}
function PasoRevision() {
  const c = use();
  const [id, setId] = useState(c.docs[0]?.id);
  const doc = c.docs.find((d) => d.id === id) || c.docs[0];
  const k = c.comp(doc.id);
  return <div className="paso">
    <div className="dcards">{c.docs.map((d) => { const x = c.comp(d.id);
      return <button key={d.id} className={`dcard c-${d.color} ${doc.id === d.id ? 'on' : ''}`} onClick={() => setId(d.id)}><Ring pct={x.pct} /><div><b>{d.corto}</b><span>{d.pendiente ? 'plantilla pendiente' : `${x.ok}/${x.tot} campos`}</span></div></button>; })}</div>
    <Sec titulo={doc.nombre} extra={<><Btn ic="ojo" onClick={() => c.modal({ tipo: 'pv', id: doc.id })}>Vista previa</Btn><Btn ic="copiar" onClick={() => c.copyDoc(doc.id)}>Copiar todo</Btn>
      <Btn v="p" ic="bajar" disabled={doc.pendiente} onClick={() => c.pedir(doc.id)}>Descargar .docx</Btn></>}>
      {k.falt.length > 0 && <div className="aviso av-w"><I n="warn" /><div><b>{k.falt.length} pendientes antes de exportar:</b>
        <ul>{k.falt.slice(0, 8).map((f) => <li key={f.clave}>{ETQ[f.clave] || MAPEO.find((m) => m.clave === f.clave)?.label || f.clave}</li>)}</ul>
        <Btn onClick={() => c.setPaso(0)}>Ir a Datos comunes</Btn></div></div>}
      {doc.pendiente && <div className="aviso av-i"><I n="warn" /><span>Formulario no cargado: puede copiar los datos comunes, pero no se inventa su estructura. Adjunte la plantilla y valide el mapeo en Exportar → Analizar. Los demás documentos no se bloquean.</span></div>}
      {camposDoc(doc.id).map((g) => <div key={g.sec} className="grupo"><div className="grupoh"><h4>{g.sec}</h4>
        <Btn ic="copiar" onClick={() => c.copy(g.campos.map((x) => `${ETQ[x] || x}: ${c.caso.txt?.[x]?.v || ''}`).join('\n\n'), g.sec)}>Copiar sección</Btn></div>
        {g.campos.map((x) => <Narr key={x} campo={x} />)}</div>)}
    </Sec>
  </div>;
}
function PasoExport() {
  const c = use();
  return <div className="paso">
    <Sec titulo="Exportación del caso" extra={<Btn v="p" ic="zip" disabled={c.exp} onClick={() => c.pedir(null)}>{c.exp ? 'Generando…' : 'Descargar todo (.zip)'}</Btn>}>
      <p className="hint">Con plantilla oficial en <code>public/plantillas/</code> (o cargada en sesión) el .docx conserva formato, tablas, firmas e imágenes. Sin plantilla se genera un documento equivalente con la misma estructura. {c.anonim && <b>Modo anonimizado activo: también enmascara los archivos.</b>}</p>
      <div className="exp">{c.docs.map((d) => { const k = c.comp(d.id), p = c.tpl[d.id];
        return <div key={d.id} className={`expc c-${d.color}`}>
          <div className="exph"><b>{d.nombre}</b><Ring pct={k.pct} s={38} /></div>
          <div className="expe">{d.pendiente ? <Pill c="amb">plantilla pendiente</Pill> : p === 'public' ? <Pill c="ver">plantilla oficial ✓</Pill> : p === 'sesion' ? <Pill c="ver">plantilla en sesión ✓</Pill> : <Pill c="gri">sin plantilla · equivalente</Pill>}
            <code className="expf">public/plantillas/{d.archivo}</code></div>
          <div className="expa"><Btn ic="copiar" onClick={() => c.copyDoc(d.id)}>Copiar todo</Btn><Btn ic="ojo" onClick={() => c.modal({ tipo: 'pv', id: d.id })}>Vista previa</Btn>
            <Btn v="p" ic="bajar" disabled={d.pendiente || c.exp} onClick={() => c.pedir(d.id)}>.docx</Btn></div>
          <div className="expa"><label className="btn file"><I n="up" />Cargar .docx…<input type="file" accept=".docx" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) c.subir(d.id, f); e.target.value = ''; }} /></label>
            <Btn ic="map" onClick={() => c.modal({ tipo: 'an', id: d.id })}>Analizar XML / mapeo</Btn></div>
        </div>; })}</div>
      {sinForm(c.caso).length > 0 && <div className="aviso av-i"><I n="warn" /><span>{sinForm(c.caso).map(dxLabel).join('; ')}: formulario no cargado. Se generan igual el Psicopedagógico y el Multidisciplinario.</span></div>}
    </Sec>
  </div>;
}

/* ============ MODALES ============ */
const Mark = ({ txt }) => <>{String(txt || '').split(/(⟨pendiente[^⟩]*⟩)/g).map((p, i) => p.startsWith('⟨pendiente') ? <mark className="pend" key={i}>{p}</mark> : <React.Fragment key={i}>{p}</React.Fragment>)}</>;
function Bloque({ b }) {
  if (b.t === 'titulo') return <h1 className="t">{b.txt}</h1>;
  if (b.t === 'sub') return <p className="s">{b.txt}</p>;
  if (b.t === 'h') return <h2 className="hh">{b.txt}</h2>;
  if (b.t === 'h2') return <h3 className="h2">{b.txt}</h3>;
  if (b.t === 'p') return <p className="pp" style={{ textAlign: b.align, fontWeight: b.b ? 700 : 400 }}><Mark txt={b.txt} /></p>;
  if (b.t === 'tabla') return <table className={b.borde === false ? 'nb' : ''}><tbody>{b.filas.map((f, i) => <tr key={i}>{f.map((x, j) => { const c = typeof x === 'object' ? x : { txt: x };
    return <td key={j} style={{ fontWeight: c.b || (b.header && i === 0) ? 700 : 400, textAlign: c.align, background: b.header && i === 0 ? '#e7efef' : undefined }}><Mark txt={c.txt} /></td>; })}</tr>)}</tbody></table>;
  if (b.t === 'casillas') return <div className="cas" style={{ gridTemplateColumns: `repeat(${b.cols || 2},1fr)` }}>{b.items.map((x, i) => <span key={i} className={x.on ? 'on' : ''}>{x.on ? '☒' : '☐'} <Mark txt={x.label} /></span>)}</div>;
  if (b.t === 'firmas') return <div className="fir">{b.personas.map((p, i) => <div key={i}><hr /><b><Mark txt={p.nombre} /></b><span>{p.rol}</span>{p.rut && <span>RUN {p.rut}</span>}</div>)}</div>;
  if (b.t === 'salto') return <hr className="salto" />;
  return null;
}
function Preview({ id, cerrar }) {
  const c = use(); const [act, setAct] = useState(id);
  const bs = useMemo(() => bloques(act, salida(c.caso, c.anonim), txtSalida(c.caso, c.anonim)), [act, c.caso, c.anonim]);
  const d = DOCS[act];
  return <Modal titulo={`Vista previa — ${d.nombre}`} cerrar={cerrar} ancho={920} pie={<>
    {c.anonim && <Pill c="vio">anonimizado</Pill>}<Pill c={c.tpl[act] === 'public' || c.tpl[act] === 'sesion' ? 'ver' : 'gri'}>{c.tpl[act] === 'public' || c.tpl[act] === 'sesion' ? 'salida: plantilla oficial' : 'salida: documento equivalente'}</Pill>
    <span className="flex1" /><Btn ic="copiar" onClick={() => c.copyDoc(act)}>Copiar todo</Btn><Btn v="p" ic="bajar" disabled={d.pendiente} onClick={() => c.pedir(act)}>Descargar .docx</Btn></>}>
    <div className="pvtabs">{c.docs.map((x) => <button key={x.id} className={`c-${x.color} ${act === x.id ? 'on' : ''}`} onClick={() => setAct(x.id)}>{x.corto}</button>)}</div>
    <div className="hoja">{bs.map((b, i) => <Bloque key={i} b={b} />)}</div>
  </Modal>;
}
const SUG = [[/nombre.*(estudiante|alumno|nino|nina)|^nombre$/, 'est.nombre'], [/nombre social/, 'est.social'], [/run|rut/, 'est.rut'],
  [/nacimiento/, 'est.fnac'], [/edad/, 'est.edad'], [/curso|grado/, 'est.curso'], [/establecimiento|liceo|escuela/, 'estab.nombre'],
  [/rbd/, 'estab.rbd'], [/comuna/, 'estab.comuna'], [/director/, 'estab.director'], [/coordinador/, 'prof.coord.nombre'],
  [/educador/, 'prof.educador.nombre'], [/apoderado/, 'apo.nombre'], [/cambio.*diagnostico/, 'dx.cambios'], [/mantien/, 'dx.mantiene'],
  [/requiere.*apoyo/, 'dx.requiere'], [/egreso|continua/, 'dec.valor'], [/lectura/, 'fu_lec'], [/escritura/, 'fu_escri'], [/matematica/, 'fu_mat']];
const nrm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const sugerir = (e) => SUG.find(([re]) => re.test(nrm(e)))?.[1] || '';
function Analizador({ id, cerrar }) {
  const c = use(); const d = DOCS[id];
  const [st, setSt] = useState({ load: true, data: null, err: null, ori: '' });
  const run = async (buf, ori) => { setSt({ load: true, data: null, err: null, ori });
    try { setSt({ load: false, data: await analizar(buf), err: null, ori }); } catch (e) { setSt({ load: false, data: null, err: e.message, ori }); } };
  useEffect(() => { (async () => { const b = await c.buffer(id); if (b) run(b, 'plantilla detectada'); else setSt({ load: false, data: null, err: null, ori: '' }); })(); }, [id]);
  const exp = () => { const filas = st.data.campos.map((x) => ({ indice: x.i, tipo: x.tipo, nombre: x.nombre, etiqueta: x.etiqueta, claveSugerida: sugerir(x.etiqueta) }));
    bajar(new Blob([JSON.stringify({ documento: d.nombre, archivo: d.archivo, campos: filas, placeholders: st.data.placeholders }, null, 2)], { type: 'application/json' }), `mapeo_${id}.json`);
    c.toast('Mapeo exportado para validación'); };
  return <Modal titulo={`Analizador XML — ${d.nombre}`} cerrar={cerrar} ancho={900} pie={<>
    <label className="btn file"><I n="up" />Analizar otro .docx…<input type="file" accept=".docx" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const b = await f.arrayBuffer(); c.guardar(id, b); run(b, f.name); } e.target.value = ''; }} /></label>
    <span className="flex1" />{st.data && <Btn v="p" ic="bajar" onClick={exp}>Exportar mapeo JSON</Btn>}</>}>
    {d.pendiente && <div className="aviso av-w"><I n="warn" /><span>FU pendiente: valide esta tabla <b>campo/casilla → clave del estado</b> antes de habilitar la exportación. No se asume estructura ni tipo de NEE.</span></div>}
    {st.load && <p className="hint">Analizando word/document.xml…</p>}
    {st.err && <div className="aviso av-e"><I n="warn" /><span>{st.err}</span></div>}
    {!st.load && !st.data && !st.err && <p className="hint">No hay plantilla cargada. Use “Analizar otro .docx…” o colóquela en <code>public/plantillas/{d.archivo}</code>.</p>}
    {st.data && <><div className="stats"><Pill c="pet">{st.data.nTex} campos de texto</Pill><Pill c="amb">{st.data.nCas} casillas</Pill>
      <Pill c="azu">{st.data.tablas} tablas</Pill><Pill c="ver">{st.data.placeholders.length} placeholders</Pill><Pill c="gri">{st.ori}</Pill></div>
      <div className="tw"><table className="tabla"><thead><tr><th>#</th><th>Tipo</th><th>Nombre interno</th><th>Etiqueta detectada</th><th>Clave sugerida</th><th>Valor del caso</th></tr></thead>
        <tbody>{st.data.campos.map((x) => { const k = sugerir(x.etiqueta);
          return <tr key={x.i}><td>{x.i}</td><td><Pill c={x.tipo === 'casilla' ? 'amb' : 'pet'}>{x.tipo}</Pill></td><td><code>{x.nombre || '—'}</code></td>
            <td className="et">{x.etiqueta || '—'}</td><td>{k ? <code>{k}</code> : <span className="hint">por asignar</span>}</td>
            <td className="et">{k ? String(k.startsWith('fu_') ? c.caso.txt?.[k]?.v || '—' : valor(k, c.caso)).slice(0, 60) : '—'}</td></tr>; })}</tbody></table></div></>}
  </Modal>;
}
function Mapa({ cerrar }) {
  const [q, setQ] = useState('');
  const cols = ['PS', 'MU', 'DEA', 'FIL', 'DI', 'TEA', 'TDAH'];
  const cc = { PS: 'pet', MU: 'azu', DEA: 'amb', FIL: 'vio', DI: 'mag', TEA: 'ver', TDAH: 'roj' };
  const filas = MAPEO.filter((m) => !q || m.label.toLowerCase().includes(q.toLowerCase()) || m.clave.includes(q.toLowerCase()));
  return <Modal titulo="Mapa de campos → documentos" cerrar={cerrar} ancho={860}>
    <input className="inp" placeholder="Buscar campo…" value={q} onChange={(e) => setQ(e.target.value)} />
    <p className="hint">FU = todos los formularios activos del caso. ✓ = el campo aparece en ese documento. * = requerido.</p>
    <div className="tw"><table className="tabla"><thead><tr><th>Campo</th><th>Clave</th>{cols.map((x) => <th key={x}>{x}</th>)}</tr></thead>
      <tbody>{filas.map((m) => <tr key={m.clave}><td>{m.label}{m.req && <b style={{ color: 'var(--roj)' }}> *</b>}</td><td><code>{m.clave}</code></td>
        {cols.map((x) => { const on = m.docs.includes(x) || (m.docs.includes('FU') && ['DEA', 'FIL', 'DI', 'TEA', 'TDAH'].includes(x));
          return <td key={x} className="mc">{on ? <Pill c={cc[x]}>✓</Pill> : ''}</td>; })}</tr>)}</tbody></table></div>
  </Modal>;
}
function Ayuda({ cerrar }) {
  const at = [['Alt + 1…5', 'Ir al paso 1–5'], ['Ctrl + Alt + N', 'Caso nuevo'], ['Ctrl + Alt + A', 'Modo anonimizado'], ['Ctrl + Alt + P', 'Vista previa'], ['Ctrl + Alt + C', 'Copiar todo'], ['Esc', 'Cerrar ventana']];
  return <Modal titulo="Ayuda, atajos y guía de pruebas" cerrar={cerrar} ancho={780}>
    <h4 className="ayh">Atajos</h4><table className="tabla"><tbody>{at.map(([k, d]) => <tr key={k}><td><kbd>{k}</kbd></td><td>{d}</td></tr>)}</tbody></table>
    <h4 className="ayh">Flujo en menos de 10 minutos</h4>
    <p className="hint">Los datos fijos se heredan en cada caso nuevo: use “Fijar para casos nuevos” una vez. Luego: datos del estudiante y diagnóstico → evidencias e instrumentos → chips por ámbito + pauta (20 clics) → revise los textos autogenerados → exporte. Todo queda solo en este equipo (localStorage); nada se envía a servidores.</p>
    <h4 className="ayh">Guía de pruebas (estudiante ficticia Valentina Rojas Pérez, 5° básico, DEA + TDAH)</h4>
    <ol className="ayl">
      <li><b>Datos + Psicopedagógico:</b> verifique edad, RUN 24.567.890-8 con DV ✓ y comuna San Bernardo. En Pauta cambie un indicador a 1 y confirme que IV a) se regenera. Edite IV b) a mano (Manual), pulse Regenerar (Auto), active el candado y compruebe que no se sobrescribe. Copie campo, sección y todo; descargue el .docx y ábralo en Word.</li>
      <li><b>Multidisciplinario:</b> desmarque Psicólogo/a y vea su casilla ☐. Agregue DI + nivel Leve y revise la casilla correspondiente. Los textos para la familia no llevan puntajes ni jerga.</li>
      <li><b>FU:</b> con DEA + TDAH vea FU DEA operativo y FU TDAH “plantilla pendiente” sin bloquear el resto. Agregue FIL y DI: DI sin bloque IV y con ámbito Social; etiquetas NEET/NEEP correctas. Descargue todo (.zip).</li>
      <li><b>Transversal:</b> active anonimizado y copie (N. N., RUN enmascarado). Cree, duplique y elimine un caso con Deshacer. Exporte JSON, recargue, importe JSON. Busque y ordene. Pruebe Alt+1…5 y la vista previa con ⟨pendiente⟩ resaltados.</li>
      <li><b>Plantillas FU TEA/TDAH:</b> cárguelas en Exportar → Analizar XML, exporte el mapeo JSON y valide la tabla antes de habilitar la exportación.</li>
    </ol>
  </Modal>;
}
function Pendientes({ datos, cerrar }) {
  const c = use();
  return <Modal titulo="Hay datos pendientes" cerrar={cerrar} ancho={640} pie={<><span className="flex1" />
    <Btn onClick={() => { cerrar(); c.setPaso(0); }}>Completar datos</Btn><Btn v="w" ic="bajar" onClick={() => { cerrar(); c.ejecutar(datos.targets); }}>Exportar de todos modos</Btn></>}>
    <p className="hint">Los documentos incluyen marcas ⟨pendiente⟩ donde faltan datos. No se inventa información.</p>
    {datos.falt.map((f) => <div key={f.id} className="pdoc"><b>{DOCS[f.id].corto}</b>
      <ul>{f.falt.slice(0, 6).map((x) => <li key={x.clave}>{ETQ[x.clave] || MAPEO.find((m) => m.clave === x.clave)?.label || x.clave}</li>)}{f.falt.length > 6 && <li>…y {f.falt.length - 6} más</li>}</ul></div>)}
  </Modal>;
}
function Informe({ datos, cerrar }) {
  const c = use();
  return <Modal titulo="Informe de exportación" cerrar={cerrar} ancho={680}>
    {datos.infos.map((r) => <div key={r.id} className="pdoc"><div className="apoh"><b>{DOCS[r.id].nombre}</b><Pill c={r.origen === 'plantilla' ? 'ver' : 'gri'}>{r.origen === 'plantilla' ? 'plantilla oficial rellenada' : 'documento equivalente'}</Pill></div>
      {r.inf ? <><div className="stats"><Pill c="pet">{r.inf.tex} campos</Pill><Pill c="amb">{r.inf.cas} casillas</Pill><Pill c="azu">{r.inf.cel} celdas</Pill><Pill c="ver">{r.inf.ph} placeholders</Pill></div>
        {r.inf.sin.length > 0 && <div className="aviso av-w"><I n="warn" /><div><b>{r.inf.sin.length} claves sin coincidencia:</b> <span className="hint">{r.inf.sin.slice(0, 10).join(', ')}{r.inf.sin.length > 10 ? '…' : ''}</span>
          <div><Btn ic="map" onClick={() => c.modal({ tipo: 'an', id: r.id })}>Validar con el Analizador</Btn></div></div></div>}</>
        : <p className="hint">Sin plantilla oficial: se generó un .docx con la misma estructura. Coloque <code>{DOCS[r.id].archivo}</code> en public/plantillas/ para salida idéntica.</p>}</div>)}
    {datos.omit?.length > 0 && <p className="hint">Omitidos por plantilla pendiente: {datos.omit.map((d) => DOCS[d].corto).join(', ')}.</p>}
  </Modal>;
}

/* ============ RAÍZ ============ */
const PASOS = [['Datos comunes', 'doc'], ['Pruebas y evidencias', 'check'], ['Checklists y pauta', 'menu'], ['Revisión', 'ojo'], ['Exportar', 'bajar']];
export default function DocumentosPie(props) {
  const [store, setStore] = useState(load);
  const [paso, setPaso] = useState(0);
  const [mod, setMod] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [tpl, setTpl] = useState({});
  const [exp, setExp] = useState(false);
  const [ok, setOk] = useState(true);
  const [panel, setPanel] = useState(false);
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState('recientes');
  const sesion = useRef({});
  const borrado = useRef(null);
  const caso = store.casos.find((c) => c.id === store.activoId) || store.casos[0];
  const res = useMemo(() => adaptarResultados(props.resultados), [props.resultados]);
  const datosEv = useMemo(() => ({ identificacion: props.identificacion, diagnostico: props.diagnostico, profesional: props.profesional }), [props.identificacion, props.diagnostico, props.profesional]);
  const docs = useMemo(() => (caso ? docsDe(caso) : []), [caso?.dx?.ids]);

  const toast = useCallback((msg, tipo = '', accion = null) => { const id = uid();
    setToasts((t) => [...t.slice(-3), { id, msg, tipo, accion }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), accion ? 7000 : 3800); }, []);
  const mut = useCallback((path, v) => { setOk(false);
    setStore((s) => ({ ...s, casos: s.casos.map((c) => (c.id === s.activoId ? { ...setIn(c, path, v), updatedAt: Date.now() } : c)) })); }, []);

  useEffect(() => { const t = setTimeout(() => { if (save(store)) setOk(true); }, 400); return () => clearTimeout(t); }, [store]);
  useEffect(() => { const t = setTimeout(() => setStore((s) => { const c = s.casos.find((x) => x.id === s.activoId); if (!c) return s;
    let ch = false; const txt = { ...c.txt };
    for (const k of Object.keys(R)) { const p = txt[k] || { v: '', manual: false, lock: false }; if (p.manual || p.lock) continue;
      const n = redactar(k, c, res); if (n !== p.v) { txt[k] = { ...p, v: n }; ch = true; } }
    return ch ? { ...s, casos: s.casos.map((x) => (x.id === c.id ? { ...x, txt } : x)) } : s; }), 250); return () => clearTimeout(t); }, [store.casos, res]);
  useEffect(() => { let vivo = true; (async () => { const e = {};
    for (const id of Object.keys(DOCS)) { if (sesion.current[id]) { e[id] = 'sesion'; continue; } e[id] = (await fetchTpl(DOCS[id].archivo)) ? 'public' : 'ninguna'; }
    if (vivo) setTpl(e); })(); return () => { vivo = false; }; }, []);

  const copy = useCallback(async (txt, etq = 'Texto') => { const final = store.anonim ? mask(txt, caso) : txt;
    try { await navigator.clipboard.writeText(final); } catch { const ta = document.createElement('textarea'); ta.value = final; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); }
    toast(`Copiado: ${etq}${store.anonim ? ' (anonimizado)' : ''}`); }, [store.anonim, caso, toast]);
  const copyCampo = (k) => copy(valor(k, caso), MAPEO.find((m) => m.clave === k)?.label || k);
  const copyCampos = (ks, t) => copy(ks.map((k) => `${MAPEO.find((m) => m.clave === k)?.label || k}: ${valor(k, caso)}`).join('\n'), t);
  const copyDoc = (id) => copy(plano(bloques(id, salida(caso, store.anonim), txtSalida(caso, store.anonim))), DOCS[id].corto);
  const setTexto = (k, v) => mut(`txt.${k}`, { ...(caso.txt?.[k] || {}), v, manual: true });
  const regen = (k) => { mut(`txt.${k}`, { ...(caso.txt?.[k] || {}), v: redactar(k, caso, res), manual: false }); toast('Texto regenerado'); };
  const comp = (id) => completitud(caso, id);

  // ---- datos de EVATEST ----
  const setCaso = useCallback((fn) => { setOk(false); setStore((s) => ({ ...s, casos: s.casos.map((c) => (c.id === s.activoId ? { ...fn(c), updatedAt: Date.now() } : c)) })); }, []);
  const traer = (sobrescribir) => {
    if (!hayDatosEvatest(datosEv)) { toast('EVATEST no tiene datos aún: completa la pestaña Identificación.', 'warn'); return; }
    const ev = estudianteEvatest(datosEv), act = (caso.est.nombre || '').trim().toLowerCase();
    const distinto = (caso.est.rut && ev.rut && caso.est.rut.replace(/\D/g, '') !== ev.rut.replace(/\D/g, '')) || (!caso.est.rut && act && ev.nombre.toLowerCase() !== act);
    if (sobrescribir && distinto && !window.confirm(`El caso activo es «${caso.est.nombre}» y EVATEST tiene a «${ev.nombre}». ¿Reemplazar los datos del caso por los de EVATEST?`)) return;
    setCaso((c) => aplicarEvatest(c, datosEv, sobrescribir));
    toast(sobrescribir ? 'Datos de EVATEST copiados al caso.' : 'Caso completado con los datos de EVATEST.');
  };
  const cargarDemo = () => { const d = casoDemo(store.fijos); setStore((s) => ({ ...s, casos: [d, ...s.casos], activoId: d.id })); setPaso(0); toast('Caso de ejemplo cargado (datos ficticios).'); };
  // Al abrir el módulo: si el caso activo está vacío y EVATEST ya tiene un estudiante, lo completa solo.
  useEffect(() => { if (!caso.est.nombre && hayDatosEvatest(datosEv)) { setCaso((c) => aplicarEvatest(c, datosEv, false)); toast('Datos traídos desde EVATEST.'); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ejecutar = async (targets) => { setExp(true);
    try { const sal = salida(caso, store.anonim); sal.txt = txtSalida(caso, store.anonim);
      if (targets.length === 1) { const r = await blobDoc(targets[0], sal, sesion.current); bajar(r.blob, r.nombre);
        toast(`Descargado: ${r.nombre}`); setMod({ tipo: 'inf', datos: { infos: [{ id: targets[0], ...r }], omit: [] } }); }
      else { const r = await zipDocs(targets, sal, sesion.current); toast(`ZIP descargado: ${r.nombre}`); setMod({ tipo: 'inf', datos: r }); }
    } catch (e) { toast(e.code === 'pendiente' ? 'Plantilla pendiente: no exportable aún' : 'Error al generar: ' + e.message, 'error'); }
    finally { setExp(false); } };
  const pedir = (id) => { const targets = (id ? [id] : docs.map((d) => d.id)).filter((x) => !DOCS[x].pendiente);
    if (!targets.length) { toast('Solo hay formularios con plantilla pendiente', 'warn'); return; }
    const falt = targets.map((x) => ({ id: x, ...completitud(caso, x) })).filter((f) => f.falt.length);
    if (falt.length) setMod({ tipo: 'pend', datos: { targets, falt } }); else ejecutar(targets); };
  const guardar = (id, buf) => { sesion.current[id] = buf; setTpl((p) => ({ ...p, [id]: 'sesion' })); };
  const subir = async (id, f) => { try { guardar(id, await f.arrayBuffer()); toast(`Plantilla en sesión: ${f.name}`); if (DOCS[id].pendiente) setMod({ tipo: 'an', id }); } catch { toast('No se pudo leer el archivo', 'error'); } };
  const buffer = async (id) => sesion.current[id] || (await fetchTpl(DOCS[id].archivo));

  const nuevo = () => { const c = casoNuevo(store.fijos); setStore((s) => ({ ...s, casos: [c, ...s.casos], activoId: c.id })); setPaso(0); toast('Caso nuevo creado (datos fijos heredados)'); };
  const duplicar = (id) => { const src = store.casos.find((c) => c.id === id); const cp = { ...JSON.parse(JSON.stringify(src)), id: uid(), createdAt: Date.now(), updatedAt: Date.now() };
    cp.est.nombre = src.est.nombre ? src.est.nombre + ' (copia)' : 'Caso sin nombre (copia)';
    setStore((s) => ({ ...s, casos: [cp, ...s.casos], activoId: cp.id })); toast('Caso duplicado'); };
  const eliminar = (id) => { const idx = store.casos.findIndex((c) => c.id === id); borrado.current = { caso: store.casos[idx], idx };
    setStore((s) => { const cs = s.casos.filter((c) => c.id !== id); if (!cs.length) cs.push(casoNuevo(s.fijos)); return { ...s, casos: cs, activoId: s.activoId === id ? cs[0].id : s.activoId }; });
    toast('Caso eliminado', 'warn', { label: 'Deshacer', fn: () => { const b = borrado.current; if (b) setStore((s) => { const cs = [...s.casos]; cs.splice(Math.min(b.idx, cs.length), 0, b.caso); return { ...s, casos: cs, activoId: b.caso.id }; }); } }); };
  const expJSON = (todo) => { const data = todo ? { version: 3, casos: store.casos, fijos: store.fijos } : { version: 3, casos: [caso] };
    bajar(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), todo ? 'evatest_pie_casos.json' : `caso_${first(caso.est.nombre) || 'estudiante'}.json`);
    toast('JSON exportado'); };
  const impJSON = async (f) => { try { const d = JSON.parse(await f.text()); const cs = (Array.isArray(d.casos) ? d.casos : [d]).filter((c) => c?.id && c?.est);
      if (!cs.length) throw new Error(); setStore((s) => { const m = new Map(s.casos.map((c) => [c.id, c])); for (const c of cs) m.set(c.id, { ...casoNuevo(s.fijos), ...c });
        return { ...s, casos: [...m.values()], fijos: d.fijos || s.fijos, activoId: cs[0].id }; }); toast(`${cs.length} caso(s) importado(s)`); }
    catch { toast('JSON inválido: no se importó nada', 'error'); } };
  const fijar = () => { setStore((s) => ({ ...s, fijos: { estab: { ...caso.estab }, prof: JSON.parse(JSON.stringify(caso.prof)) } })); toast('Datos fijos guardados para casos nuevos'); };
  const setAnonim = (v) => { setStore((s) => ({ ...s, anonim: v })); toast(v ? 'Anonimizado activado: copiar y exportar enmascaran nombres y RUN' : 'Anonimizado desactivado', v ? 'warn' : ''); };

  useEffect(() => { const h = (e) => {
      if (e.altKey && !e.ctrlKey && /^[1-5]$/.test(e.key)) { e.preventDefault(); setPaso(+e.key - 1); return; }
      if (e.ctrlKey && e.altKey) { const k = e.key.toLowerCase();
        if (k === 'n') { e.preventDefault(); nuevo(); } else if (k === 'a') { e.preventDefault(); setAnonim(!store.anonim); }
        else if (k === 'p') { e.preventDefault(); setMod({ tipo: 'pv', id: docs[0]?.id || 'PS' }); }
        else if (k === 'c') { e.preventDefault(); copyDoc(docs[0]?.id || 'PS'); } } };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [store.anonim, docs, caso]);

  const lista = useMemo(() => { let l = store.casos.filter((c) => !q || [c.est.nombre, c.est.curso, c.est.rut].join(' ').toLowerCase().includes(q.toLowerCase()));
    if (orden === 'nombre') l = [...l].sort((a, b) => (a.est.nombre || 'zzz').localeCompare(b.est.nombre || 'zzz'));
    else if (orden === 'curso') l = [...l].sort((a, b) => (a.est.curso || '').localeCompare(b.est.curso || ''));
    else l = [...l].sort((a, b) => b.updatedAt - a.updatedAt); return l; }, [store.casos, q, orden]);

  if (!caso) return null;
  const ctxv = { caso, mut, anonim: store.anonim, setAnonim, copy, copyCampo, copyCampos, copyDoc, setTexto, regen, docs, comp,
    pedir, ejecutar, exp, tpl, subir, guardar, buffer, modal: setMod, toast, res, paso, setPaso, fijar };
  const Paso = [PasoDatos, PasoPruebas, PasoCheck, PasoRevision, PasoExport][paso];
  return <Ctx.Provider value={ctxv}>
    <div className="dp-root">
      <header className="dp-header">
        <button className="toggle" onClick={() => setPanel((v) => !v)} aria-label="Lista de casos"><I n="menu" /></button>
        <span className="logo">PIE</span>
        <div><h1>Documentos PIE</h1><small>EVATEST · Decreto 170/2010 · los datos permanecen en este equipo</small></div>
        <span className="flex1" />
        <span className="saved"><I n="check" s={13} />{ok ? 'Guardado local' : 'Guardando…'}</span>
        <button className={`anon ${store.anonim ? 'on' : ''}`} onClick={() => setAnonim(!store.anonim)} aria-pressed={store.anonim} title="Ctrl+Alt+A"><I n="shield" />{store.anonim ? 'Anonimizado ON' : 'Anonimizar'}</button>
        <Btn ic="redo" onClick={() => traer(true)} title="Copia al caso los datos de las pestañas Identificación, Diagnóstico y Profesional">Traer de EVATEST</Btn>
        <Btn ic="map" onClick={() => setMod({ tipo: 'mapa' })}>Mapa de campos</Btn>
        <Btn ic="help" onClick={() => setMod({ tipo: 'ayuda' })} aria-label="Ayuda" />
      </header>
      {store.anonim && <div className="banner"><I n="shield" s={14} /> Modo anonimizado: todo lo que copie o descargue saldrá con nombres y RUN enmascarados.</div>}
      <div className="body">
        <aside className={`dp-panel ${panel ? 'open' : ''}`}>
          <div className="phead">
            <Btn v="p" ic="mas" className="w100" onClick={nuevo}>Caso nuevo</Btn>
            <Btn ic="doc" className="w100" onClick={cargarDemo} title="Agrega un caso ficticio para probar el módulo">Caso de ejemplo</Btn>
            <div className="search"><I n="buscar" s={14} /><input placeholder="Buscar nombre, curso, RUN…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <select className="inp" value={orden} onChange={(e) => setOrden(e.target.value)}><option value="recientes">Recientes primero</option><option value="nombre">Por nombre</option><option value="curso">Por curso</option></select>
          </div>
          <div className="casos" role="list">{lista.map((c) => <div key={c.id} role="listitem" className={`caso ${c.id === caso.id ? 'on' : ''}`} tabIndex={0}
            onClick={() => { setStore((s) => ({ ...s, activoId: c.id })); setPanel(false); }} onKeyDown={(e) => e.key === 'Enter' && setStore((s) => ({ ...s, activoId: c.id }))}>
            <span className="av">{(first(c.est.nombre) || '?')[0]}{(c.est.nombre || '').split(/\s+/).slice(-1)[0]?.[0] || ''}</span>
            <div className="cinfo"><b>{c.est.nombre || 'Caso sin nombre'}</b><span>{c.est.curso || 'sin curso'} · {c.dx.ids.join(' + ') || 'sin dx'} · {rel(c.updatedAt)}</span></div>
            <span className="cacc" onClick={(e) => e.stopPropagation()}>
              <button className="mini" title="Duplicar" onClick={() => duplicar(c.id)}><I n="dup" s={13} /></button>
              <button className="mini mini-d" title="Eliminar (con deshacer)" onClick={() => eliminar(c.id)}><I n="trash" s={13} /></button></span>
          </div>)}{!lista.length && <p className="hint" style={{ padding: 10 }}>Sin resultados para “{q}”.</p>}</div>
          <div className="pfoot"><Btn ic="bajar" onClick={() => expJSON(false)}>JSON del caso</Btn><Btn ic="zip" onClick={() => expJSON(true)}>Todos</Btn>
            <label className="btn file"><I n="up" />Importar<input type="file" accept=".json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) impJSON(f); e.target.value = ''; }} /></label></div>
        </aside>
        <main className="main">
          <div className="ctit"><h2>{caso.est.nombre || 'Caso sin nombre'}</h2><span>{caso.est.curso || '—'} · {caso.dx.ids.map(dxLabel).join('; ') || 'sin diagnóstico'}</span></div>
          <nav className="rail" aria-label="Pasos">{PASOS.map(([l, ic], i) => <button key={i} className={paso === i ? 'on' : ''} onClick={() => setPaso(i)} title={`Alt+${i + 1}`}><em>{i + 1}</em><I n={ic} s={15} /><span>{l}</span></button>)}</nav>
          <div className="content" key={paso + caso.id}><Paso /></div>
          <footer className="foot"><span><kbd>Alt+1…5</kbd> pasos · <kbd>Ctrl+Alt+N</kbd> nuevo · <kbd>Ctrl+Alt+A</kbd> anonimizar · <kbd>Ctrl+Alt+P</kbd> previa · <kbd>Ctrl+Alt+C</kbd> copiar</span><span>{docs.length} documentos activos</span></footer>
        </main>
      </div>
      {mod?.tipo === 'pv' && <Preview id={mod.id} cerrar={() => setMod(null)} />}
      {mod?.tipo === 'an' && <Analizador id={mod.id} cerrar={() => setMod(null)} />}
      {mod?.tipo === 'mapa' && <Mapa cerrar={() => setMod(null)} />}
      {mod?.tipo === 'ayuda' && <Ayuda cerrar={() => setMod(null)} />}
      {mod?.tipo === 'pend' && <Pendientes datos={mod.datos} cerrar={() => setMod(null)} />}
      {mod?.tipo === 'inf' && <Informe datos={mod.datos} cerrar={() => setMod(null)} />}
      <Toasts list={toasts} quitar={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </div>
  </Ctx.Provider>;
}

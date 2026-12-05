import React, { useState, useEffect } from 'react';
import { 
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, 
  Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun 
} from 'docx';
import { saveAs } from 'file-saver';
import ANALISIS_EXTENSO from '../utils/analisisExtenso';
import ANALISIS_POR_TAREA from '../utils/analisisPorTarea';
import { verificarOllama, generarAnalisisConOllama } from '../utils/ollamaAnalisis';

const GeneradorInformes = ({ data, datosIdentificacion, datosDiagnostico, datosProfesional, resultados, pendientes = [], tareasPorPrueba = {} }) => {
  const [generando, setGenerando] = useState(false);
  const [ollamaDisponible, setOllamaDisponible] = useState(false);
  const [usarOllama, setUsarOllama] = useState(false);
  
  // Verificar disponibilidad de Ollama al cargar
  useEffect(() => {
    verificarOllama().then(resultado => {
      setOllamaDisponible(resultado.disponible);
      if (resultado.disponible) {
        console.log('✅ Ollama detectado. Modelos disponibles:', resultado.modelos);
      }
    });
  }, []);
  const [mensaje, setMensaje] = useState('');
  const [usarGraficosQuickChart, setUsarGraficosQuickChart] = useState(true);

  // ============================================================================
  // FUNCIÓN: GENERAR GRÁFICO CON QUICKCHART
  // ============================================================================
  const generarURLGraficoQuickChart = (areasEvaluadas) => {
    const labels = areasEvaluadas.map(area => 
      area.nombre
        .replace('Lenguaje y Escritura', 'Lenguaje')
        .replace('y Comunicación', '')
    );
    const data = areasEvaluadas.map(area => parseFloat(area.porcentaje));
    
    // Colores profesionales
    const colores = [
      'rgba(54, 162, 235, 0.8)',   // Azul
      'rgba(255, 99, 132, 0.8)',   // Rojo
      'rgba(75, 192, 192, 0.8)',   // Verde
      'rgba(255, 206, 86, 0.8)',   // Amarillo
      'rgba(153, 102, 255, 0.8)',  // Morado
    ];
    
    const config = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Porcentaje de Logro',
          data: data,
          backgroundColor: colores.slice(0, data.length),
          borderColor: colores.slice(0, data.length).map(c => c.replace('0.8', '1')),
          borderWidth: 2
        }]
      },
      options: {
        scales: {
          yAxes: [{
            ticks: {
              beginAtZero: true,
              max: 100,
              stepSize: 20,
              callback: function(value) {
                return value + '%';
              }
            },
            scaleLabel: {
              display: true,
              labelString: 'Porcentaje de Logro',
              fontSize: 14
            }
          }],
          xAxes: [{
            scaleLabel: {
              display: true,
              labelString: 'Áreas de Aprendizaje',
              fontSize: 14
            }
          }]
        },
        plugins: {
          datalabels: {
            anchor: 'end',
            align: 'top',
            formatter: (value) => value.toFixed(1) + '%',
            font: {
              weight: 'bold',
              size: 14
            },
            color: '#000'
          }
        },
        title: {
          display: true,
          text: 'Resultados por Área de Aprendizaje',
          fontSize: 18,
          fontStyle: 'bold'
        },
        legend: {
          display: false
        }
      }
    };
    
    const chartUrl = `https://quickchart.io/chart?width=600&height=400&c=${encodeURIComponent(JSON.stringify(config))}`;
    return chartUrl;
  };

  // ============================================================================
  // FUNCIÓN: DESCARGAR IMAGEN DEL GRÁFICO
  // ============================================================================
  const descargarGraficoQuickChart = async (url) => {
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Error al descargar gráfico');
      }
      
      const blob = await response.blob();
      const arrayBuffer = await blob.arrayBuffer();
      
      return arrayBuffer;
    } catch (error) {
      console.error('Error descargando gráfico:', error);
      return null;
    }
  };

  // ============================================================================
  // FUNCIÓN: GENERAR GRÁFICO ASCII (FALLBACK)
  // ============================================================================
  const generarGraficoASCII = (areasEvaluadas) => {
    return areasEvaluadas.map(area => {
      const barras = Math.round(parseFloat(area.porcentaje) / 5);
      const rep = '▓'.repeat(barras) + '░'.repeat(20 - barras);
      return new Paragraph({
        children: [
          new TextRun({ 
            text: area.nombre
              .replace('Lenguaje y Escritura', 'Lenguaje y Comunicación')
              .padEnd(28), 
            font: "Courier New" 
          }),
          new TextRun({ text: rep, font: "Courier New" }),
          new TextRun({ text: `  ${area.porcentaje}%`, font: "Courier New", bold: true })
        ],
        spacing: { after: 100 }
      });
    });
  };

  // ============================================================================
  // ============================================================================
  // FUNCIÓN: GENERAR PÁRRAFOS DESDE ANÁLISIS DE IA (OLLAMA)
  // ============================================================================
  // ----- Utilidades de redacción -----
  const COLOR_AZUL = '2E75B6';
  const aLista = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  const limpiarFrase = (t) => String(t).trim().replace(/[\s.;:]+$/, '');
  // Convierte una lista de frases en un solo párrafo (misma información, sin viñetas)
  const comoParrafo = (items) =>
    aLista(items).map(limpiarFrase).filter(Boolean).map((t) => `${t}.`).join(' ');
  const unirTextos = (...partes) => partes.map((t) => (t ? String(t).trim() : '')).filter(Boolean).join(' ');

  const NIVELES = [
    { clave: 'logrado', etiqueta: '✓ Habilidades logradas', color: '008000', test: (p) => p >= 80 },
    { clave: 'desarrollo', etiqueta: '◐ Habilidades en desarrollo', color: 'FF8C00', test: (p) => p >= 50 && p < 80 },
    { clave: 'porLograr', etiqueta: '✗ Habilidades por lograr', color: 'DC143C', test: (p) => p < 50 }
  ];

  const parrafoJustificado = (children, despues = 200) => new Paragraph({
    children,
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: despues, line: 360 }
  });
  const run = (text, extra = {}) => new TextRun({ text, font: 'Arial', size: 24, ...extra });
  const separadorAzul = () => new Paragraph({
    children: [],
    border: { bottom: { style: BorderStyle.DOUBLE, size: 6, color: COLOR_AZUL, space: 1 } },
    spacing: { before: 200, after: 200 }
  });
  const subtituloBloque = (texto) => new Paragraph({
    children: [run(texto, { bold: true, underline: {} })],
    spacing: { before: 100, after: 100 },
    keepNext: true
  });

  // Análisis de UNA prueba/área (formato narrativo):
  //  - Descripción y características observadas (un párrafo)
  //  - Perfil del estudiante e implicaciones para el aprendizaje (un párrafo)
  //  - Síntesis de habilidades (si la prueba tiene tareas con puntaje propio)
  //  - Orientaciones pedagógicas (un párrafo)
  const generarParrafosDesdeAnalisisIA = (nombreArea, porcentaje, datos, puntajeObtenido = null, puntajeTotal = null, detalleTareas = []) => {
    const parrafos = [];

    const nivelTexto = porcentaje >= 80 ? 'LOGRADO' : porcentaje >= 50 ? 'MEDIANAMENTE LOGRADO' : 'POR LOGRAR';
    const colorNivel = porcentaje >= 80 ? '008000' : porcentaje >= 50 ? 'FF8C00' : 'DC143C';

    parrafos.push(new Paragraph({
      children: [new TextRun({ text: `ANÁLISIS: ${nombreArea.toUpperCase()}`, bold: true, size: 26, font: 'Arial' })],
      alignment: AlignmentType.CENTER,
      border: {
        top: { style: BorderStyle.SINGLE, size: 12, color: COLOR_AZUL, space: 6 },
        bottom: { style: BorderStyle.SINGLE, size: 12, color: COLOR_AZUL, space: 6 }
      },
      spacing: { before: 300, after: 250 }
    }));

    if (puntajeObtenido !== null && puntajeTotal !== null) {
      parrafos.push(new Paragraph({
        children: [
          run('Puntaje obtenido: '),
          run(`${puntajeObtenido}/${puntajeTotal} (${porcentaje.toFixed(1)}%)`, { bold: true })
        ],
        spacing: { after: 100 }
      }));
    }

    parrafos.push(new Paragraph({
      children: [run('Nivel de Logro: ', { bold: true }), run(nivelTexto, { bold: true, color: colorNivel })],
      spacing: { after: 200 }
    }));

    // Descripción + características en un párrafo cohesivo
    const textoDescripcion = unirTextos(datos.descripcion, comoParrafo(datos.caracteristicas));
    if (textoDescripcion) {
      parrafos.push(subtituloBloque('DESCRIPCIÓN Y CARACTERÍSTICAS OBSERVADAS'));
      parrafos.push(parrafoJustificado([run(textoDescripcion)]));
    }

    // Perfil + implicaciones en un párrafo cohesivo
    const textoPerfil = unirTextos(datos.perfil, datos.implicaciones);
    if (textoPerfil) {
      parrafos.push(subtituloBloque('PERFIL DEL ESTUDIANTE E IMPLICACIONES PARA EL APRENDIZAJE'));
      parrafos.push(parrafoJustificado([run(textoPerfil)]));
    }

    // Síntesis de habilidades: logradas -> en desarrollo -> por lograr (solo si hay 2 o más tareas con puntaje)
    if (detalleTareas.length >= 2) {
      parrafos.push(subtituloBloque('SÍNTESIS DE HABILIDADES'));
      NIVELES.forEach((nv) => {
        const habilidades = detalleTareas.filter((t) => nv.test(t.porcentaje)).map((t) => limpiarFrase(t.nombre));
        if (habilidades.length === 0) return;
        parrafos.push(parrafoJustificado([
          run(`${nv.etiqueta}: `, { bold: true, color: nv.color }),
          run(`${habilidades.join('; ')}.`)
        ], 100));
      });
    }

    // Orientaciones pedagógicas: acciones en un párrafo narrativo (no lista)
    const textoAcciones = comoParrafo(datos.acciones);
    if (textoAcciones) {
      parrafos.push(subtituloBloque('ORIENTACIONES PEDAGÓGICAS'));
      parrafos.push(parrafoJustificado([run(textoAcciones)]));
    }

    parrafos.push(separadorAzul());

    return parrafos;
  };

  // V. SÍNTESIS DIAGNÓSTICA: desempeño general, fortalezas, refuerzo, habilidades (logradas -> en desarrollo -> por lograr)
  const crearSeccionSintesis = (areas, diagnostico) => {
    const limpiarNombre = (n) => n.replace(/^[A-Z]\.\s*/, '').replace(' (PPM)', '').trim();
    const pct = (a) => parseFloat(a.porcentaje);
    const fmt = (a) => `${limpiarNombre(a.nombre)} (${pct(a).toFixed(1)}%)`;
    const nombres = (arr) => arr.map((a) => limpiarNombre(a.nombre)).join(', ');

    const totalObt = areas.reduce((s, a) => s + a.obtenido, 0);
    const totalIdeal = areas.reduce((s, a) => s + a.ideal, 0);
    const global = totalIdeal > 0 ? (totalObt / totalIdeal) * 100 : 0;
    const nivelGlobal = global >= 80 ? 'LOGRADO' : global >= 50 ? 'MEDIANAMENTE LOGRADO' : 'POR LOGRAR';
    const colorGlobal = global >= 80 ? '008000' : global >= 50 ? 'FF8C00' : 'DC143C';

    const porNivel = (nv) => areas.filter((a) => nv.test(pct(a)));
    const logradas = porNivel(NIVELES[0]);
    const enProceso = porNivel(NIVELES[1]);
    const noLogradas = porNivel(NIVELES[2]);
    const descendente = [...areas].sort((a, b) => pct(b) - pct(a));
    const refuerzo = areas.filter((a) => pct(a) < 80).sort((a, b) => pct(a) - pct(b));

    const h1 = (texto) => new Paragraph({ text: texto, heading: HeadingLevel.HEADING_1, spacing: { before: 600, after: 200 } });

    const textoFortalezas = logradas.length
      ? `Las mayores fortalezas se observan en: ${descendente.filter((a) => pct(a) >= 80).slice(0, 3).map(fmt).join('; ')}.`
      : `No se identifican áreas en nivel logrado; los desempeños relativamente más altos se observan en: ${descendente.slice(0, Math.min(2, descendente.length)).map(fmt).join('; ')}.`;

    const textoRefuerzo = refuerzo.length
      ? `Requieren refuerzo, en orden de prioridad: ${refuerzo.map(fmt).join('; ')}.`
      : 'No se identifican áreas que requieran refuerzo prioritario en las pruebas evaluadas.';

    const partesHipotesis = [];
    if (logradas.length) partesHipotesis.push(`fortalezas relativas en ${nombres(logradas)}`);
    if (enProceso.length) partesHipotesis.push(`habilidades en proceso de consolidación en ${nombres(enProceso)}`);
    if (noLogradas.length) partesHipotesis.push(`mayores dificultades en ${nombres(noLogradas)}`);

    const bloques = [
      h1('V. SÍNTESIS DIAGNÓSTICA'),
      subtituloBloque('Desempeño general'),
      parrafoJustificado([
        run(`En el conjunto de las pruebas evaluadas el estudiante obtuvo ${totalObt} de ${totalIdeal} puntos (${global.toFixed(1)}%), lo que corresponde a un nivel `),
        run(nivelGlobal, { bold: true, color: colorGlobal }),
        run(`. ${logradas.length} de ${areas.length} áreas evaluadas se ubican en nivel logrado.`)
      ]),
      subtituloBloque('Áreas de mayor fortaleza'),
      parrafoJustificado([run(textoFortalezas)]),
      subtituloBloque('Áreas que requieren refuerzo'),
      parrafoJustificado([run(textoRefuerzo)]),
      subtituloBloque('Síntesis de habilidades')
    ];

    NIVELES.forEach((nv) => {
      const grupo = porNivel(nv);
      if (grupo.length === 0) return;
      bloques.push(parrafoJustificado([
        run(`${nv.etiqueta}: `, { bold: true, color: nv.color }),
        run(`${grupo.map(fmt).join('; ')}.`)
      ], 100));
    });

    bloques.push(subtituloBloque('Hipótesis de trabajo (borrador para validar por el profesional)'));
    bloques.push(parrafoJustificado([run(
      `A partir de las pruebas evaluadas, el estudiante presenta ${partesHipotesis.join('; ')}. ` +
      `Esta hipótesis debe contrastarse con la historia escolar, la observación en aula y los antecedentes clínicos ` +
      `antes de confirmar o ajustar el diagnóstico de ${diagnostico?.diagnosticoPrincipal || '[Diagnóstico]'}.`
    )]));

    return bloques;
  };

  // ============================================================================
  // FUNCIÓN: CREAR TABLA CON BORDES PROFESIONALES
  // ============================================================================
  // ============================================================================
  // FUNCIÓN: GENERAR ANÁLISIS EXTENSO POR ÁREA
  // ============================================================================
  const generarAnalisisExtensoPorArea = async (nombreArea, porcentaje, puntajeObtenido = null, puntajeTotal = null, detalleTareas = []) => {
    console.log(`\n📝 Generando análisis para: "${nombreArea}"`);
    console.log(`   Porcentaje: ${porcentaje}%`);
    console.log(`   Puntajes: ${puntajeObtenido}/${puntajeTotal}`);
    
    const parrafos = [];
    
    // Normalizar nombre del área para buscar en la base de datos
    // Quitar prefijos como "A. ", "B. ", etc.
    let areaKey = nombreArea.replace(/^[A-Z]\.\s*/, '').trim();
    console.log(`   Nombre normalizado: "${areaKey}"`);
    
    // SI OLLAMA ESTÁ DISPONIBLE Y HABILITADO: Generar con IA
    if (usarOllama && ollamaDisponible && puntajeObtenido !== null && puntajeTotal !== null) {
      console.log(`   🤖 Intentando generar con Ollama...`);
      try {
        const analisisIA = await generarAnalisisConOllama(
          areaKey,
          puntajeObtenido,
          puntajeTotal,
          datosIdentificacion.curso || 'No especificado'
        );
        
        if (analisisIA) {
          console.log(`   ✅ Análisis generado con IA`);
          // Usar análisis generado por IA
          return generarParrafosDesdeAnalisisIA(areaKey, porcentaje, analisisIA, puntajeObtenido, puntajeTotal, detalleTareas);
        }
      } catch (error) {
        console.error('   ❌ Error con Ollama:', error.message);
        // Si falla, continuar con análisis pre-escritos
      }
    }
    
    // FALLBACK: Usar análisis pre-escritos
    console.log(`   📚 Buscando análisis pre-escrito...`);
    
    // PRIMERO: Intentar buscar en análisis específico por tarea
    let analisis = ANALISIS_POR_TAREA[areaKey];
    let usandoAnalisisEspecifico = true;
    
    if (analisis) {
      console.log(`   ✅ Encontrado en ANALISIS_POR_TAREA`);
    } else {
      console.log(`   ⚠️ No encontrado en ANALISIS_POR_TAREA, buscando en genérico...`);
      // Quitar también "(PPM)" para búsqueda en análisis genérico
      areaKey = areaKey.replace(' (PPM)', '').trim();
      analisis = ANALISIS_EXTENSO[areaKey];
      usandoAnalisisEspecifico = false;
      
      if (analisis) {
        console.log(`   ✅ Encontrado en ANALISIS_EXTENSO`);
      } else {
        console.log(`   ❌ NO ENCONTRADO en ninguna base de datos`);
        console.log(`   Claves disponibles en ANALISIS_POR_TAREA:`, Object.keys(ANALISIS_POR_TAREA).slice(0, 5));
        console.log(`   Claves disponibles en ANALISIS_EXTENSO:`, Object.keys(ANALISIS_EXTENSO).slice(0, 5));
      }
    }
    
    if (!analisis) {
      console.log(`   ⚠️ Retornando vacío - No hay análisis disponible`);
      return parrafos; // Si tampoco existe genérico, retornar vacío
    }
    
    // Determinar nivel de logro basado en porcentaje
    let nivel;
    
    // Caso especial: Velocidad Lectora tiene 6 niveles
    if (areaKey.includes('Velocidad Lectora') && usandoAnalisisEspecifico) {
      // Por ahora usar lógica simple, después agregar baremos por nivel educativo
      if (porcentaje >= 95) nivel = 'muy_rapida';
      else if (porcentaje >= 85) nivel = 'rapida';
      else if (porcentaje >= 70) nivel = 'medio_alta';
      else if (porcentaje >= 50) nivel = 'medio_baja';
      else if (porcentaje >= 30) nivel = 'lenta';
      else nivel = 'muy_lenta';
    } else {
      // Niveles estándar (logrado, medianamente_logrado, por_lograr)
      if (porcentaje >= 80) {
        nivel = 'logrado';
      } else if (porcentaje >= 50) {
        nivel = usandoAnalisisEspecifico ? 'medianamente_logrado' : 'medianamente';
      } else {
        nivel = 'por_lograr';
      }
    }
    
    const datos = analisis[nivel];
    if (!datos) return parrafos;
    
    return generarParrafosDesdeAnalisisIA(areaKey, porcentaje, datos, puntajeObtenido, puntajeTotal, detalleTareas);
  };

  const crearTablaProfesional = (datos) => {
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.DOUBLE, size: 3, color: "000000" },
        bottom: { style: BorderStyle.DOUBLE, size: 3, color: "000000" },
        left: { style: BorderStyle.DOUBLE, size: 3, color: "000000" },
        right: { style: BorderStyle.DOUBLE, size: 3, color: "000000" },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
        insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "000000" }
      },
      rows: datos.map(fila => 
        new TableRow({
          children: [
            new TableCell({ 
              children: [new Paragraph({ 
                children: [new TextRun({ text: fila[0], bold: true, font: 'Arial', size: 24 })]
              })],
              width: { size: 35, type: WidthType.PERCENTAGE },
              shading: { fill: "E8E8E8" }
            }),
            new TableCell({ 
              children: [new Paragraph({
                children: [new TextRun({ text: fila[1], font: 'Arial', size: 24 })]
              })],
              width: { size: 65, type: WidthType.PERCENTAGE }
            })
          ]
        })
      )
    });
  };

  // ============================================================================
  // FUNCIÓN: GENERAR INFORME COMPLETO
  // ============================================================================
  const generarInformeCompleto = async () => {
    setGenerando(true);
    setMensaje('Preparando datos del informe...');

    try {
      // Extraer datos del estudiante
      const estudiante = {
        nombreCompleto: datosIdentificacion?.nombreCompleto || '[Nombre del Estudiante]',
        rut: datosIdentificacion?.rut || '[XX.XXX.XXX-X]',
        fechaNacimiento: datosIdentificacion?.fechaNacimiento || '[DD/MM/AAAA]',
        edad: datosIdentificacion?.edad || '[X años]',
        curso: datosIdentificacion?.curso || data.nivelEvaluacion || '[Curso]',
        establecimiento: datosIdentificacion?.establecimiento || '[Nombre del Establecimiento]',
        repitencia: datosIdentificacion?.repitencia || 'No especificado',
        cursosRepetidos: datosIdentificacion?.cursosRepetidos || ''
      };

      // Extraer datos del diagnóstico
      const diagnostico = {
        categoriaNEE: datosDiagnostico?.categoriaNEE ||
          (datosDiagnostico?.tipoNEE === 'permanentes' ? 'NEE Permanentes (NEEP)' :
           datosDiagnostico?.tipoNEE === 'transitorias' ? 'NEE Transitorias (NEET)' : '[Tipo NEE]'),
        diagnosticoPrincipal: (datosDiagnostico?.diagnosticoPrincipal || '[Diagnóstico]') +
          (datosDiagnostico?.subCategoriaDiagnostico ? ` - ${datosDiagnostico.subCategoriaDiagnostico}` : ''),
        nivel: datosDiagnostico?.nivel || '[Nivel]',
        fechaIngresoPIE: datosDiagnostico?.fechaIngresoPIE || '[Fecha]'
      };

      // Extraer datos del profesional
      const profesional = {
        nombreCompleto: datosProfesional?.nombreCompleto || datosProfesional?.nombreProfesional || '[Nombre del Evaluador]',
        rut: datosProfesional?.rut || datosProfesional?.rutProfesional || '[XX.XXX.XXX-X]',
        profesion: datosProfesional?.profesion || '[Especialidad]',
        registroProfesional: datosProfesional?.registroProfesional || '[N° Registro]',
        institucion: datosProfesional?.institucion || '[Nombre Institución]'
      };

      // Calcular resultados
      const areasEvaluadas = calcularAreasEvaluadas(resultados, data.nivelEvaluacion);

      if (pendientes.length > 0) {
        setMensaje(`⚠️ Faltan puntajes en las pruebas marcadas: ${pendientes.join(', ')}. Si el estudiante obtuvo 0, escribe 0.`);
        setGenerando(false);
        return;
      }
      if (areasEvaluadas.length === 0) {
        setMensaje('⚠️ Marca al menos una prueba aplicada e ingresa sus puntajes (el 0 es válido).');
        setGenerando(false);
        return;
      }

      // Formato fecha formal chileno
      const formatearFechaFormal = (fecha) => {
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const f = new Date(fecha);
        return `${f.getDate()} de ${meses[f.getMonth()]} de ${f.getFullYear()}`;
      };

      const fechaHoy = formatearFechaFormal(new Date());
      // Porcentaje global = puntaje obtenido / puntaje total de las pruebas aplicadas (100% = esas pruebas)
      const sumaObtenido = areasEvaluadas.reduce((sum, a) => sum + a.obtenido, 0);
      const sumaIdeal = areasEvaluadas.reduce((sum, a) => sum + a.ideal, 0);
      const promedio = sumaIdeal > 0 ? ((sumaObtenido / sumaIdeal) * 100).toFixed(1) : '0.0';

      // GENERAR GRÁFICO (QuickChart o ASCII)
      let graficoImageBuffer = null;
      if (usarGraficosQuickChart && navigator.onLine) {
        setMensaje('Generando gráfico profesional...');
        const chartUrl = generarURLGraficoQuickChart(areasEvaluadas);
        graficoImageBuffer = await descargarGraficoQuickChart(chartUrl);
      }

      setMensaje('Creando documento...');

      // ============================================================================
      // CREAR DOCUMENTO WORD CON ESTILOS GLOBALES
      // ============================================================================
      const doc = new Document({
        styles: {
          default: {
            document: {
              run: {
                font: 'Arial',
                size: 24  // 24 half-points = 12 points
              },
              paragraph: {
                spacing: {
                  line: 276,  // Interlineado 1.15
                  before: 0,
                  after: 160
                }
              }
            }
          },
          paragraphStyles: [
            {
              id: 'Normal',
              name: 'Normal',
              basedOn: 'Normal',
              next: 'Normal',
              run: {
                font: 'Arial',
                size: 24
              }
            },
            {
              id: 'Heading1',
              name: 'Heading 1',
              basedOn: 'Normal',
              next: 'Normal',
              run: {
                font: 'Arial',
                size: 28,  // 14 puntos para títulos
                bold: true,
                color: '2E75B6'
              },
              paragraph: {
                spacing: {
                  before: 240,
                  after: 120
                }
              }
            },
            {
              id: 'Heading2',
              name: 'Heading 2',
              basedOn: 'Normal',
              next: 'Normal',
              run: {
                font: 'Arial',
                size: 26,  // 13 puntos
                bold: true,
                color: '2E75B6'
              },
              paragraph: {
                spacing: {
                  before: 120,
                  after: 80
                }
              }
            }
          ]
        },
        sections: [{
          properties: {
            page: {
              margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
            }
          },
          children: [
            // ═══════════════════════════════════════════════════════════
            // PORTADA
            // ═══════════════════════════════════════════════════════════
            new Paragraph({ text: "", spacing: { after: 400 } }),
            new Paragraph({
              text: "INFORME PSICOPEDAGÓGICO",
              heading: HeadingLevel.TITLE,
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 }
            }),
            new Paragraph({
              text: "Evaluación Integral de Aprendizajes",
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 }
            }),
            new Paragraph({ text: "", spacing: { after: 200 } }),
            new Paragraph({
              text: estudiante.curso.replace('°', '° Año'),
              alignment: AlignmentType.CENTER,
              bold: true,
              spacing: { after: 100 }
            }),
            new Paragraph({
              text: `Fecha: ${fechaHoy}`,
              alignment: AlignmentType.CENTER,
              spacing: { after: 600 }
            }),
            
            // ═══════════════════════════════════════════════════════════
            // I. IDENTIFICACIÓN DEL ESTUDIANTE (TABLA)
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "I. IDENTIFICACIÓN DEL ESTUDIANTE",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            
            crearTablaProfesional([
              ["Nombre", estudiante.nombreCompleto],
              ["RUT", estudiante.rut],
              ["Fecha de Nacimiento", estudiante.fechaNacimiento ? formatearFechaFormal(estudiante.fechaNacimiento) : '[Fecha]'],
              ["Edad Cronológica", estudiante.edad],
              ["Curso", estudiante.curso.replace('°', '° Año')],
              ["Establecimiento", estudiante.establecimiento],
              ["Repitencia", estudiante.repitencia || 'No especificado'],
              ...(estudiante.repitencia === 'Sí' && estudiante.cursosRepetidos ? 
                [["Curso(s) Repetido(s)", estudiante.cursosRepetidos]] : []),
              ["Fecha de Evaluación", fechaHoy]
            ]),
            
            new Paragraph({ text: "", spacing: { after: 400 } }),
            
            // ═══════════════════════════════════════════════════════════
            // II. ANTECEDENTES DIAGNÓSTICOS (TABLA)
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "II. ANTECEDENTES DIAGNÓSTICOS",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            
            crearTablaProfesional([
              ["Categoría NEE", diagnostico.categoriaNEE],
              ["Diagnóstico Principal", diagnostico.diagnosticoPrincipal],
              ["Nivel", diagnostico.nivel],
              ["Fecha Ingreso PIE", diagnostico.fechaIngresoPIE ? formatearFechaFormal(diagnostico.fechaIngresoPIE) : '[Fecha]']
            ]),
            
            new Paragraph({ text: "", spacing: { after: 400 } }),
            
            // ═══════════════════════════════════════════════════════════
            // III. RESULTADOS CUANTITATIVOS
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "III. RESULTADOS CUANTITATIVOS DE LA EVALUACIÓN",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),

            parrafoJustificado([run('A continuación se presentan los resultados obtenidos en la evaluación psicopedagógica aplicada al estudiante, organizados por área de aprendizaje evaluada.')]),
            
            new Paragraph({
              text: "Tabla N°1: Resumen de Resultados por Área de Aprendizaje",
              bold: true,
              spacing: { after: 150 }
            }),
            
            // TABLA DE RESULTADOS
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.DOUBLE, size: 3 },
                bottom: { style: BorderStyle.DOUBLE, size: 3 },
                left: { style: BorderStyle.DOUBLE, size: 3 },
                right: { style: BorderStyle.DOUBLE, size: 3 },
                insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
                insideVertical: { style: BorderStyle.SINGLE, size: 1 }
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ 
                      children: [new Paragraph({ text: "Área de Aprendizaje", bold: true, alignment: AlignmentType.CENTER })], 
                      width: { size: 40, type: WidthType.PERCENTAGE },
                      shading: { fill: "D0D0D0" }
                    }),
                    new TableCell({ 
                      children: [new Paragraph({ text: "Puntaje", bold: true, alignment: AlignmentType.CENTER })], 
                      width: { size: 20, type: WidthType.PERCENTAGE },
                      shading: { fill: "D0D0D0" }
                    }),
                    new TableCell({ 
                      children: [new Paragraph({ text: "Porcentaje", bold: true, alignment: AlignmentType.CENTER })], 
                      width: { size: 20, type: WidthType.PERCENTAGE },
                      shading: { fill: "D0D0D0" }
                    }),
                    new TableCell({ 
                      children: [new Paragraph({ text: "Nivel de Logro", bold: true, alignment: AlignmentType.CENTER })], 
                      width: { size: 20, type: WidthType.PERCENTAGE },
                      shading: { fill: "D0D0D0" }
                    })
                  ]
                }),
                ...areasEvaluadas.map(area => {
                  const nivelLogro = area.porcentaje >= 80 ? 'Logrado' : 
                                    area.porcentaje >= 50 ? 'Medianamente Logrado' : 'Por Lograr';
                  return new TableRow({
                    children: [
                      new TableCell({ 
                        children: [new Paragraph(area.nombre.replace('Lenguaje y Escritura', 'Lenguaje y Comunicación'))] 
                      }),
                      new TableCell({ 
                        children: [new Paragraph({ text: `${area.obtenido}/${area.ideal}`, alignment: AlignmentType.CENTER })] 
                      }),
                      new TableCell({ 
                        children: [new Paragraph({ text: `${area.porcentaje}%`, alignment: AlignmentType.CENTER })] 
                      }),
                      new TableCell({ 
                        children: [new Paragraph({ text: nivelLogro, alignment: AlignmentType.CENTER })] 
                      })
                    ]
                  });
                }),
                // Fila de PROMEDIO
                new TableRow({
                  children: [
                    new TableCell({ 
                      children: [new Paragraph({ text: "PROMEDIO GENERAL", bold: true })],
                      shading: { fill: "E8E8E8" }
                    }),
                    new TableCell({ 
                      children: [new Paragraph({ text: "-", alignment: AlignmentType.CENTER })],
                      shading: { fill: "E8E8E8" }
                    }),
                    new TableCell({ 
                      children: [new Paragraph({ text: `${promedio}%`, alignment: AlignmentType.CENTER, bold: true })],
                      shading: { fill: "E8E8E8" }
                    }),
                    new TableCell({ 
                      children: [new Paragraph({ 
                        text: promedio >= 80 ? 'Logrado' : promedio >= 50 ? 'Medianamente Logrado' : 'Por Lograr', 
                        alignment: AlignmentType.CENTER 
                      })],
                      shading: { fill: "E8E8E8" }
                    })
                  ]
                })
              ]
            }),
            
            new Paragraph({ text: "", spacing: { after: 300 } }),
            
            // ═══════════════════════════════════════════════════════════
            // GRÁFICO (QuickChart o ASCII)
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "Gráfico N°1: Representación Visual del Desempeño",
              bold: true,
              spacing: { before: 200, after: 150 }
            }),
            
            // Si hay imagen de QuickChart, insertarla
            ...(graficoImageBuffer ? [
              new Paragraph({
                children: [
                  new ImageRun({
                    data: graficoImageBuffer,
                    transformation: {
                      width: 600,
                      height: 400
                    }
                  })
                ],
                spacing: { after: 200 }
              })
            ] : [
              // Si no, usar gráfico ASCII
              new Paragraph({
                text: "(Gráficos profesionales requieren conexión a internet)",
                italics: true,
                spacing: { after: 100 }
              }),
              ...generarGraficoASCII(areasEvaluadas)
            ]),
            
            new Paragraph({ text: "", spacing: { after: 200 } }),
            
            new Paragraph({
              text: "Interpretación:",
              bold: true,
              spacing: { after: 100 }
            }),
            new Paragraph({
              text: `Se observa un desempeño con promedio de ${promedio}%, ` +
                    `destacándose ${areasEvaluadas[0]?.nombre || 'un área'} con ${areasEvaluadas[0]?.porcentaje || '0'}%. ` +
                    `Se recomienda reforzar las áreas con menor porcentaje de logro.`,
              spacing: { after: 400 }
            }),
            
            // ═══════════════════════════════════════════════════════════
            // IV. ANÁLISIS EXTENSO POR ÁREA EVALUADA
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "IV. ANÁLISIS CUALITATIVO POR ÁREA",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 600, after: 200 }
            }),

            parrafoJustificado([run('A continuación se presenta un análisis narrativo de cada área evaluada, describiendo las características observadas, el perfil del estudiante y las orientaciones pedagógicas pertinentes para favorecer su proceso de aprendizaje.')]),
            
            new Paragraph({
              text: "A continuación se presenta un análisis detallado y exhaustivo de cada área evaluada, " +
                    "describiendo las características observadas según el nivel de logro alcanzado, el perfil del estudiante " +
                    "en dicho nivel, las implicaciones pedagógicas y las acciones recomendadas específicas.",
              spacing: { after: 300 }
            }),
            
            // Generar análisis para cada área evaluada (ESPERAR PROMESAS)
            ...(await Promise.all(
              areasEvaluadas.map(async (area) => {
                console.log(`\n🔄 Generando análisis para: "${area.nombre}"`);
                const parrafos = await generarAnalisisExtensoPorArea(
                  area.nombre, 
                  parseFloat(area.porcentaje),
                  area.obtenido,
                  area.ideal,
                  area.detalleTareas
                );
                console.log(`   ✅ Análisis generado: ${parrafos.length} párrafos`);
                return parrafos;
              })
            )).flat(),

            ...crearSeccionSintesis(areasEvaluadas, diagnostico),
            
            // ═══════════════════════════════════════════════════════════
            // X. IDENTIFICACIÓN DEL PROFESIONAL EVALUADOR (TABLA)
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "VI. IDENTIFICACIÓN DEL PROFESIONAL EVALUADOR",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 600, after: 200 }
            }),
            
            crearTablaProfesional([
              ["Nombre", profesional.nombreCompleto],
              ["RUT", profesional.rut],
              ["Profesión", profesional.profesion],
              ["Registro Secreduc", profesional.registroProfesional],
              ["Institución", profesional.institucion],
              ["Fecha de Emisión", fechaHoy]
            ]),
            
            new Paragraph({ text: "", spacing: { after: 400 } }),
            
            new Paragraph({
              text: "_________________________________",
              alignment: AlignmentType.CENTER,
              spacing: { before: 400, after: 100 }
            }),
            new Paragraph({
              text: "Firma y Timbre del Profesional",
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 }
            }),
            
            // ═══════════════════════════════════════════════════════════
            // NUEVA SECCIÓN: TABLA DETALLADA DE RESULTADOS
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "",
              spacing: { before: 800, after: 400 },
              pageBreakBefore: true  // Nueva página
            }),
            
            new Paragraph({
              text: "TABLA DETALLADA DE RESULTADOS POR TAREA EVALUADA",
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 }
            }),
            
            // Crear tabla detallada de resultados
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                // ENCABEZADO
                new TableRow({
                  tableHeader: true,
                  children: [
                    new TableCell({
                      children: [new Paragraph({ 
                        text: "Área / Tarea Evaluada", 
                        bold: true,
                        alignment: AlignmentType.CENTER,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "4472C4" },
                      width: { size: 40, type: WidthType.PERCENTAGE }
                    }),
                    new TableCell({
                      children: [new Paragraph({ 
                        text: "Puntaje Obtenido", 
                        bold: true,
                        alignment: AlignmentType.CENTER,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "4472C4" },
                      width: { size: 15, type: WidthType.PERCENTAGE }
                    }),
                    new TableCell({
                      children: [new Paragraph({ 
                        text: "Puntaje Total", 
                        bold: true,
                        alignment: AlignmentType.CENTER,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "4472C4" },
                      width: { size: 15, type: WidthType.PERCENTAGE }
                    }),
                    new TableCell({
                      children: [new Paragraph({ 
                        text: "Porcentaje", 
                        bold: true,
                        alignment: AlignmentType.CENTER,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "4472C4" },
                      width: { size: 15, type: WidthType.PERCENTAGE }
                    }),
                    new TableCell({
                      children: [new Paragraph({ 
                        text: "Nivel de Logro", 
                        bold: true,
                        alignment: AlignmentType.CENTER,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "4472C4" },
                      width: { size: 15, type: WidthType.PERCENTAGE }
                    })
                  ]
                }),
                
                // FILAS DE DATOS - Una fila por cada área evaluada
                ...areasEvaluadas.map((area, index) => {
                  const porcentaje = parseFloat(area.porcentaje);
                  let nivelLogro, colorFondo;
                  
                  if (porcentaje >= 80) {
                    nivelLogro = 'Logrado';
                    colorFondo = 'C6EFCE';  // Verde claro
                  } else if (porcentaje >= 50) {
                    nivelLogro = 'Medianamente Logrado';
                    colorFondo = 'FFEB9C';  // Amarillo claro
                  } else {
                    nivelLogro = 'Por Lograr';
                    colorFondo = 'FFC7CE';  // Rojo claro
                  }
                  
                  return new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ 
                          text: area.nombre,
                          style: { font: { name: 'Arial' }, size: 24 }
                        })],
                        shading: { fill: index % 2 === 0 ? 'F2F2F2' : 'FFFFFF' }
                      }),
                      new TableCell({
                        children: [new Paragraph({ 
                          text: area.obtenido.toString(),
                          alignment: AlignmentType.CENTER,
                          style: { font: { name: 'Arial' }, size: 24 }
                        })],
                        shading: { fill: index % 2 === 0 ? 'F2F2F2' : 'FFFFFF' }
                      }),
                      new TableCell({
                        children: [new Paragraph({ 
                          text: area.ideal.toString(),
                          alignment: AlignmentType.CENTER,
                          style: { font: { name: 'Arial' }, size: 24 }
                        })],
                        shading: { fill: index % 2 === 0 ? 'F2F2F2' : 'FFFFFF' }
                      }),
                      new TableCell({
                        children: [new Paragraph({ 
                          text: `${area.porcentaje}%`,
                          alignment: AlignmentType.CENTER,
                          bold: true,
                          style: { font: { name: 'Arial' }, size: 24 }
                        })],
                        shading: { fill: colorFondo }
                      }),
                      new TableCell({
                        children: [new Paragraph({ 
                          text: nivelLogro,
                          alignment: AlignmentType.CENTER,
                          bold: true,
                          style: { font: { name: 'Arial' }, size: 24 }
                        })],
                        shading: { fill: colorFondo }
                      })
                    ]
                  });
                }),
                
                // FILA DE PROMEDIO GENERAL
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ 
                        text: "PROMEDIO GENERAL",
                        bold: true,
                        alignment: AlignmentType.CENTER,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "D9E1F2" },
                      columnSpan: 2
                    }),
                    new TableCell({
                      children: [new Paragraph({ 
                        text: areasEvaluadas.reduce((sum, a) => sum + parseFloat(a.ideal), 0).toString(),
                        alignment: AlignmentType.CENTER,
                        bold: true,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "D9E1F2" }
                    }),
                    new TableCell({
                      children: [new Paragraph({ 
                        text: `${promedio}%`,
                        alignment: AlignmentType.CENTER,
                        bold: true,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "D9E1F2" }
                    }),
                    new TableCell({
                      children: [new Paragraph({ 
                        text: parseFloat(promedio) >= 80 ? 'Logrado' : parseFloat(promedio) >= 50 ? 'Medianamente Logrado' : 'Por Lograr',
                        alignment: AlignmentType.CENTER,
                        bold: true,
                        style: { font: { name: 'Arial' }, size: 24 }
                      })],
                      shading: { fill: "D9E1F2" }
                    })
                  ]
                })
              ]
            }),
            
            // Nota explicativa
            new Paragraph({
              text: "",
              spacing: { before: 300, after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Nota: ", bold: true, font: 'Arial', size: 24 }),
                new TextRun({ 
                  text: "Logrado (80-100%) • Medianamente Logrado (50-79%) • Por Lograr (0-49%)",
                  font: 'Arial',
                  size: 24,
                  italics: true
                })
              ],
              alignment: AlignmentType.CENTER
            })
          ]
        }]
      });

      // ============================================================================
      // GENERAR Y DESCARGAR
      // ============================================================================
      setMensaje('Guardando documento...');
      
      const blob = await Packer.toBlob(doc);
      const nombreArchivo = `Informe_${estudiante.nombreCompleto.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.docx`;
      saveAs(blob, nombreArchivo);

      setMensaje('¡Informe generado exitosamente!');
      setTimeout(() => {
        setGenerando(false);
        setMensaje('');
      }, 2000);

    } catch (error) {
      console.error('Error generando informe:', error);
      setMensaje('Error al generar el informe. Por favor, intente nuevamente.');
      setTimeout(() => {
        setGenerando(false);
        setMensaje('');
      }, 3000);
    }
  };

  // ============================================================================
  // FUNCIÓN AUXILIAR: CALCULAR ÁREAS EVALUADAS
  // ============================================================================
  const calcularAreasEvaluadas = (resultados, nivelEvaluacion) => {
    console.log('🔍 ===== INICIO calcularAreasEvaluadas =====');
    console.log('📦 Resultados completos:', JSON.stringify(resultados, null, 2));
    console.log('🎓 Nivel evaluación:', nivelEvaluacion);
    
    if (!resultados || Object.keys(resultados).length === 0) {
      console.log('⚠️ No hay resultados para procesar');
      return [];
    }

    console.log('📊 Claves principales:', Object.keys(resultados));

    const areas = [];
    
    // Procesar cada área principal (ej: "I. Área Cognitiva", "II. Área Lectura y Escritura")
    Object.keys(resultados).forEach(areaKey => {
      console.log(`\n📂 === Procesando área: "${areaKey}" ===`);
      const areaData = resultados[areaKey];
      console.log(`   Tipo: ${typeof areaData}`);
      console.log(`   Es objeto: ${typeof areaData === 'object' && areaData !== null}`);
      console.log(`   Contenido:`, areaData);
      
      if (!areaData || typeof areaData !== 'object') {
        console.log(`   ❌ SALTANDO: No es objeto válido`);
        return;
      }
      
      console.log(`   Subniveles encontrados:`, Object.keys(areaData));
      
      // Procesar cada subnivel dentro del área
      Object.keys(areaData).forEach(subnivelKey => {
        // Si el usuario marcó pruebas, solo se consideran las marcadas
        const seleccion = data?.pruebasSeleccionadas;
        if (seleccion && !seleccion[`${areaKey}::${subnivelKey}`]) return;
        console.log(`\n   📁 === Subnivel: "${subnivelKey}" ===`);
        const subnivelData = areaData[subnivelKey];
        console.log(`      Tipo: ${typeof subnivelData}`);
        console.log(`      Contenido:`, subnivelData);
        
        if (!subnivelData || typeof subnivelData !== 'object') {
          console.log(`      ❌ SALTANDO: No es objeto válido`);
          return;
        }
        
        console.log(`      Tareas encontradas:`, Object.keys(subnivelData));
        
        // Sumar todos los puntajes del subnivel
        let puntajeObtenido = 0;
        let puntajeTotal = 0;
        let tieneValores = false;
        const detalle = [];
        
        Object.keys(subnivelData).forEach(tareaKey => {
          console.log(`\n      📄 Tarea: "${tareaKey}"`);
          const tarea = subnivelData[tareaKey];
          console.log(`         Contenido:`, tarea);
          console.log(`         Tiene obtenido: ${tarea?.obtenido !== undefined}`);
          console.log(`         Tiene total: ${tarea?.total !== undefined}`);
          
          if (tarea && typeof tarea === 'object') {
            if (tarea.obtenido !== undefined && tarea.total !== undefined) {
              const obtenido = parseFloat(tarea.obtenido) || 0;
              const total = parseFloat(tarea.total) || 0;
              console.log(`         ✅ Sumando: ${obtenido}/${total}`);
              puntajeObtenido += obtenido;
              puntajeTotal += total;
              tieneValores = true;
              if (!isNaN(parseInt(tareaKey))) detalle.push({ idx: parseInt(tareaKey), obtenido, total });
            } else {
              console.log(`         ⚠️ No tiene estructura correcta`);
            }
          }
        });
        
        console.log(`\n      📊 Resultado del subnivel "${subnivelKey}":`);
        console.log(`         Obtenido total: ${puntajeObtenido}`);
        console.log(`         Total: ${puntajeTotal}`);
        console.log(`         Tiene valores: ${tieneValores}`);
        
        // Si tiene valores, agregar a las áreas
        if (tieneValores && puntajeTotal > 0) {
          const porcentaje = ((puntajeObtenido / puntajeTotal) * 100).toFixed(1);
          const area = {
            nombre: subnivelKey,
            obtenido: puntajeObtenido,
            ideal: puntajeTotal,
            porcentaje: porcentaje,
            clave: `${areaKey}::${subnivelKey}`,
            // Habilidades (tareas) con nombre y porcentaje propio, para la síntesis de habilidades por área
            detalleTareas: detalle
              .map((d) => ({
                nombre: String((tareasPorPrueba[`${areaKey}::${subnivelKey}`] || [])[d.idx] || '').replace(/^\d+\.\s*/, '').trim(),
                porcentaje: d.total > 0 ? (d.obtenido / d.total) * 100 : 0
              }))
              .filter((t) => t.nombre)
          };
          console.log(`         ✅ ÁREA AGREGADA:`, area);
          areas.push(area);
        } else {
          console.log(`         ❌ NO SE AGREGA: Sin valores válidos`);
        }
      });
    });

    console.log('\n✅ ===== FIN calcularAreasEvaluadas =====');
    console.log(`Total áreas procesadas: ${areas.length}`);
    console.log('Áreas finales:', areas);
    return areas;
  };

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#f8f9fa', 
      borderRadius: '8px',
      marginTop: '20px'
    }}>
      <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>
        📄 Generar Informe Psicopedagógico v4.0.3
      </h3>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={usarGraficosQuickChart}
            onChange={(e) => setUsarGraficosQuickChart(e.target.checked)}
            disabled={generando}
          />
          <span>Usar gráficos profesionales (requiere internet)</span>
        </label>
        <small style={{ display: 'block', marginLeft: '30px', color: '#6c757d', marginTop: '5px' }}>
          {usarGraficosQuickChart ? 
            '✅ Gráficos coloridos de alta calidad' : 
            '📊 Gráficos ASCII básicos (offline)'}
        </small>
      </div>
      
      {/* Toggle para Ollama */}
      <div style={{ marginBottom: '15px' }}>
        <label style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px', 
          cursor: ollamaDisponible ? 'pointer' : 'not-allowed',
          opacity: ollamaDisponible ? 1 : 0.5
        }}>
          <input 
            type="checkbox" 
            checked={usarOllama}
            onChange={(e) => setUsarOllama(e.target.checked)}
            disabled={generando || !ollamaDisponible}
          />
          <span>
            🤖 Generar análisis con IA local (Ollama)
            {!ollamaDisponible && ' - No disponible'}
          </span>
        </label>
        <small style={{ display: 'block', marginLeft: '30px', color: '#6c757d', marginTop: '5px' }}>
          {ollamaDisponible ? (
            usarOllama ? 
              '✅ Análisis únicos generados por IA para cada tarea' : 
              '📝 Usar análisis pre-escritos profesionales'
          ) : (
            '⚠️ Instala Ollama (ollama.ai) y ejecuta: ollama pull llama3.2:3b'
          )}
        </small>
      </div>
      
      <button
        onClick={generarInformeCompleto}
        disabled={generando}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          fontWeight: 'bold',
          color: 'white',
          backgroundColor: generando ? '#95a5a6' : '#27ae60',
          border: 'none',
          borderRadius: '6px',
          cursor: generando ? 'not-allowed' : 'pointer',
          transition: 'all 0.3s',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}
        onMouseOver={(e) => !generando && (e.target.style.backgroundColor = '#229954')}
        onMouseOut={(e) => !generando && (e.target.style.backgroundColor = '#27ae60')}
      >
        {generando ? '⏳ Generando...' : '📥 Generar Informe Completo'}
      </button>
      
      {mensaje && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px 15px', 
          backgroundColor: '#d4edda',
          borderLeft: '4px solid #28a745',
          borderRadius: '4px',
          color: '#155724'
        }}>
          {mensaje}
        </div>
      )}
      
      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        backgroundColor: '#e7f3ff',
        borderRadius: '6px',
        fontSize: '14px'
      }}>
        <strong>✨ Novedades v3.3.0:</strong>
        <ul style={{ marginTop: '10px', marginBottom: '0' }}>
          <li>✅ Tablas profesionales con bordes</li>
          <li>✅ Gráficos coloridos con QuickChart</li>
          <li>✅ Identificación del profesional en tabla</li>
          <li>✅ Mejor estructura visual</li>
        </ul>
      </div>
    </div>
  );
};

export default GeneradorInformes;

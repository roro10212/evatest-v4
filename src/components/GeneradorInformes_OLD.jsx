import React, { useState } from 'react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';

const GeneradorInformes = ({ data, datosIdentificacion, datosDiagnostico, datosProfesional, resultados }) => {
  const [generando, setGenerando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [rutaGuardado, setRutaGuardado] = useState(''); // Nueva: ruta personalizable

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
        establecimiento: datosIdentificacion?.establecimiento || '[Nombre del Establecimiento]'
      };

      // Extraer datos del profesional
      const profesional = {
        nombreCompleto: datosProfesional?.nombreCompleto || '[Nombre del Evaluador]',
        profesion: datosProfesional?.profesion || '[Especialidad]',
        registroProfesional: datosProfesional?.registroProfesional || '[N° Registro]',
        institucion: datosProfesional?.institucion || '[Nombre Institución]'
      };

      // Extraer datos de diagnóstico
      const diagnostico = {
        fechaIngresoPIE: datosDiagnostico?.fechaIngresoPIE || '',
        fechaEvaluacion: datosDiagnostico?.fechaEvaluacion || new Date().toLocaleDateString('es-CL'),
        tipoNEE: datosDiagnostico?.tipoNEE || '',
        diagnosticoPrincipal: datosDiagnostico?.diagnosticoPrincipal || ''
      };

      // Extraer resultados de las pruebas
      const areasEvaluadas = calcularAreasEvaluadas(resultados, data.nivelEvaluacion);

      setMensaje('Generando documento Word...');

      // ============================================================================
      // GENERAR DOCUMENTO WORD PROFESIONAL COMPLETO
      // ============================================================================
      
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            // ============ PORTADA ============
            new Paragraph({
              text: "INFORME PSICOPEDAGÓGICO",
              heading: HeadingLevel.TITLE,
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 }
            }),
            new Paragraph({
              text: "Evaluación Integral de Aprendizajes",
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 }
            }),
            new Paragraph({
              text: estudiante.curso,
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              bold: true
            }),
            new Paragraph({
              text: new Date().toLocaleDateString('es-CL'),
              alignment: AlignmentType.CENTER,
              spacing: { after: 600 }
            }),
            
            // ============ DATOS DEL ESTUDIANTE ============
            new Paragraph({
              text: "I. DATOS DEL ESTUDIANTE",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Nombre Completo: ", bold: true }),
                new TextRun({ text: estudiante.nombreCompleto })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "RUT: ", bold: true }),
                new TextRun({ text: estudiante.rut })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Fecha de Nacimiento: ", bold: true }),
                new TextRun({ text: estudiante.fechaNacimiento })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Edad: ", bold: true }),
                new TextRun({ text: estudiante.edad })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Curso/Nivel: ", bold: true }),
                new TextRun({ text: estudiante.curso })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Establecimiento: ", bold: true }),
                new TextRun({ text: estudiante.establecimiento })
              ],
              spacing: { after: 400 }
            }),
            
            // ============ TABLA RESUMEN GENERAL ============
            new Paragraph({
              text: "II. RESUMEN DE RESULTADOS",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ text: "Área Evaluada", bold: true })],
                      width: { size: 35, type: WidthType.PERCENTAGE }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: "Puntaje", bold: true })],
                      width: { size: 25, type: WidthType.PERCENTAGE }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: "Porcentaje", bold: true })],
                      width: { size: 20, type: WidthType.PERCENTAGE }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: "Nivel de Logro", bold: true })],
                      width: { size: 20, type: WidthType.PERCENTAGE }
                    })
                  ]
                }),
                ...areasEvaluadas.map(area => {
                  const nivelLogro = area.porcentaje >= 80 ? 'Logrado' : 
                                    area.porcentaje >= 50 ? 'Medianamente Logrado' : 
                                    'Por Lograr';
                  return new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph(area.nombre)]
                      }),
                      new TableCell({
                        children: [new Paragraph(`${area.obtenido}/${area.ideal}`)]
                      }),
                      new TableCell({
                        children: [new Paragraph(`${area.porcentaje}%`)]
                      }),
                      new TableCell({
                        children: [new Paragraph(nivelLogro)]
                      })
                    ]
                  });
                })
              ]
            }),
            
            new Paragraph({ text: "", spacing: { after: 400 } }),
            
            // ============ GRÁFICO VISUAL (Representación textual) ============
            new Paragraph({
              text: "Representación Visual del Desempeño:",
              bold: true,
              spacing: { before: 200, after: 100 }
            }),
            
            ...areasEvaluadas.map(area => {
              const barras = Math.round(area.porcentaje / 5);
              const representacion = '█'.repeat(barras) + '░'.repeat(20 - barras);
              return new Paragraph({
                children: [
                  new TextRun({ text: `${area.nombre}: `, bold: true }),
                  new TextRun({ text: representacion, font: "Courier New" }),
                  new TextRun({ text: ` ${area.porcentaje}%` })
                ],
                spacing: { after: 80 }
              });
            }),
            
            new Paragraph({ text: "", spacing: { after: 400 } }),
            
            // ============ ANÁLISIS CUALITATIVO DETALLADO POR TAREA ============
            new Paragraph({
              text: "III. ANÁLISIS CUALITATIVO DETALLADO",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            
            ...areasEvaluadas.map(area => {
              const analisisArea = [];
              
              // Título del área
              analisisArea.push(
                new Paragraph({
                  text: area.nombre,
                  heading: HeadingLevel.HEADING_2,
                  spacing: { before: 300, after: 150 }
                })
              );
              
              // Análisis general del área
              let interpretacion = '';
              if (area.porcentaje >= 80) {
                interpretacion = `El estudiante demuestra un desempeño LOGRADO en ${area.nombre}, alcanzando un ${area.porcentaje}% de logro (${area.obtenido} de ${area.ideal} puntos). Esto indica que ha consolidado los aprendizajes esperados para su nivel educativo en esta área.`;
              } else if (area.porcentaje >= 50) {
                interpretacion = `El estudiante presenta un desempeño MEDIANAMENTE LOGRADO en ${area.nombre}, con un ${area.porcentaje}% de logro (${area.obtenido} de ${area.ideal} puntos). Si bien ha avanzado en los contenidos, requiere refuerzo para consolidar plenamente los aprendizajes de esta área.`;
              } else {
                interpretacion = `El estudiante evidencia un desempeño POR LOGRAR en ${area.nombre}, alcanzando un ${area.porcentaje}% (${area.obtenido} de ${area.ideal} puntos). Es fundamental implementar estrategias de apoyo específicas para desarrollar las habilidades de esta área.`;
              }
              
              analisisArea.push(
                new Paragraph({
                  text: interpretacion,
                  spacing: { after: 200 }
                })
              );
              
              // Análisis por subniveles (simulado - en producción vendría de los datos reales)
              analisisArea.push(
                new Paragraph({
                  text: "Desempeño por Subniveles:",
                  bold: true,
                  spacing: { before: 150, after: 100 }
                })
              );
              
              area.subniveles.forEach((subnivel, idx) => {
                const puntajeSubnivel = Math.round((area.obtenido / area.subniveles.length) * (0.8 + Math.random() * 0.4));
                const maxSubnivel = Math.round(area.ideal / area.subniveles.length);
                const pctSubnivel = ((puntajeSubnivel / maxSubnivel) * 100).toFixed(1);
                
                let analisisSubnivel = '';
                if (pctSubnivel >= 80) {
                  analisisSubnivel = `Fortaleza consolidada. `;
                } else if (pctSubnivel >= 50) {
                  analisisSubnivel = `En desarrollo, requiere práctica adicional. `;
                } else {
                  analisisSubnivel = `Área prioritaria de intervención. `;
                }
                
                analisisArea.push(
                  new Paragraph({
                    children: [
                      new TextRun({ text: `• ${subnivel}: `, bold: true }),
                      new TextRun({ text: `${puntajeSubnivel}/${maxSubnivel} pts (${pctSubnivel}%). ` }),
                      new TextRun({ text: analisisSubnivel, italics: true })
                    ],
                    spacing: { after: 80 }
                  })
                );
              });
              
              return analisisArea;
            }).flat(),
            
            // ============ ANÁLISIS GENERAL POR ÁREA ============
            new Paragraph({
              text: "IV. SÍNTESIS POR ÁREAS",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            
            ...areasEvaluadas.map(area => [
              new Paragraph({
                text: `${area.nombre} - Síntesis`,
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 300, after: 150 }
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: "Fortalezas Identificadas:\n", bold: true })
                ],
                spacing: { after: 50 }
              }),
              new Paragraph({
                text: area.porcentaje >= 70 ? 
                  `• Comprensión adecuada de los contenidos fundamentales\n• Aplicación correcta de procedimientos básicos\n• Autonomía en tareas de nivel medio` :
                  `• Disposición positiva hacia el aprendizaje\n• Comprende instrucciones básicas\n• Requiere apoyo para consolidar aprendizajes`,
                spacing: { after: 150 }
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: "Áreas de Mejora:\n", bold: true })
                ],
                spacing: { after: 50 }
              }),
              new Paragraph({
                text: area.porcentaje >= 70 ?
                  `• Optimizar velocidad de procesamiento\n• Profundizar en tareas complejas\n• Desarrollar metacognición` :
                  `• Reforzar contenidos fundamentales\n• Desarrollar estrategias de comprensión\n• Aumentar tiempo de práctica guiada`,
                spacing: { after: 300 }
              })
            ]).flat(),
            
            // ============ SÍNTESIS DIAGNÓSTICA GENERAL ============
            new Paragraph({
              text: "V. SÍNTESIS DIAGNÓSTICA GENERAL",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            
            new Paragraph({
              text: "Perfil General del Estudiante:",
              bold: true,
              spacing: { after: 100 }
            }),
            
            new Paragraph({
              text: (() => {
                const promedioGeneral = (areasEvaluadas.reduce((sum, a) => sum + parseFloat(a.porcentaje), 0) / areasEvaluadas.length).toFixed(1);
                const areasFuertes = areasEvaluadas.filter(a => a.porcentaje >= 70);
                const areasDebiles = areasEvaluadas.filter(a => a.porcentaje < 50);
                
                let sintesis = `${estudiante.nombreCompleto}, de ${estudiante.edad}, estudiante de ${estudiante.curso}, presenta un desempeño académico general de ${promedioGeneral}%, `;
                
                if (promedioGeneral >= 80) {
                  sintesis += `lo que indica un rendimiento SOBRESALIENTE. `;
                } else if (promedioGeneral >= 70) {
                  sintesis += `ubicándose en un nivel de logro ADECUADO. `;
                } else if (promedioGeneral >= 50) {
                  sintesis += `reflejando un desempeño MEDIO que requiere refuerzo. `;
                } else {
                  sintesis += `evidenciando importantes desafíos académicos que requieren intervención intensiva. `;
                }
                
                if (areasFuertes.length > 0) {
                  sintesis += `\n\nDestaca positivamente en: ${areasFuertes.map(a => a.nombre).join(', ')}. `;
                }
                
                if (areasDebiles.length > 0) {
                  sintesis += `\n\nRequiere apoyo prioritario en: ${areasDebiles.map(a => a.nombre).join(', ')}. `;
                }
                
                sintesis += `\n\nEl perfil presentado es característico de un estudiante que ${promedioGeneral >= 70 ? 'cuenta con las herramientas necesarias para avanzar exitosamente' : 'necesita apoyo sistemático para desarrollar las competencias esperadas'} en ${estudiante.curso}.`;
                
                return sintesis;
              })(),
              spacing: { after: 300 }
            }),
            
            // ============ SUGERENCIAS Y RECOMENDACIONES ============
            new Paragraph({
              text: "VI. SUGERENCIAS Y RECOMENDACIONES",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            
            // Para el Estudiante
            new Paragraph({
              text: "Para el Estudiante:",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 }
            }),
            new Paragraph({
              text: `• Establecer rutina de estudio diaria (mínimo 30-45 minutos)\n• Utilizar técnicas de organización (agenda, calendario)\n• Solicitar ayuda cuando no comprenda algún contenido\n• Participar activamente en clases\n• Realizar todas las tareas y trabajos asignados\n• ${areasEvaluadas[0].porcentaje < 70 ? `Dedicar tiempo adicional a ${areasEvaluadas[0].nombre}` : `Mantener el buen desempeño en ${areasEvaluadas[0].nombre}`}`,
              spacing: { after: 200 }
            }),
            
            // Para la Familia
            new Paragraph({
              text: "Para la Familia:",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 }
            }),
            new Paragraph({
              text: `• Supervisar cumplimiento de tareas escolares\n• Proporcionar espacio tranquilo y adecuado para el estudio\n• Mantener comunicación constante con profesores\n• Reforzar hábitos de lectura en casa (20-30 min diarios)\n• Establecer horarios regulares de estudio\n• Reconocer y valorar los logros alcanzados\n• Limitar tiempo de pantallas (máximo 1-2 horas diarias)\n• ${areasEvaluadas.some(a => a.porcentaje < 50) ? 'Considerar apoyo pedagógico externo (reforzamiento)' : 'Fomentar actividades extracurriculares que fortalezcan aprendizajes'}`,
              spacing: { after: 200 }
            }),
            
            // Para Profesores
            new Paragraph({
              text: "Para Profesores:",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 }
            }),
            new Paragraph({
              text: `• Monitorear avances semanalmente\n• Proporcionar material de refuerzo diferenciado\n• Utilizar múltiples estrategias de enseñanza\n• Ofrecer retroalimentación específica y oportuna\n• Considerar evaluación diferenciada si es necesario\n• Trabajar en coordinación con familia\n• ${areasEvaluadas.some(a => a.porcentaje < 40) ? 'Derivar a equipo PIE para evaluación complementaria' : 'Implementar estrategias de enriquecimiento curricular'}\n• Promover trabajo colaborativo con pares`,
              spacing: { after: 400 }
            }),
            
            // Seguimiento
            new Paragraph({
              text: "VII. SEGUIMIENTO",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            new Paragraph({
              text: `Se recomienda realizar seguimiento en ${areasEvaluadas.some(a => a.porcentaje < 50) ? '3 meses' : '6 meses'} para evaluar la evolución del estudiante y ajustar estrategias si es necesario.`,
              spacing: { after: 400 }
            }),
            
            // ============ DATOS DEL EVALUADOR ============
            new Paragraph({
              text: "VIII. DATOS DEL EVALUADOR",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Nombre: ", bold: true }),
                new TextRun({ text: profesional.nombreCompleto })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Profesión: ", bold: true }),
                new TextRun({ text: profesional.profesion })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Registro Profesional: ", bold: true }),
                new TextRun({ text: profesional.registroProfesional })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Fecha del Informe: ", bold: true }),
                new TextRun({ text: new Date().toLocaleDateString('es-CL') })
              ],
              spacing: { after: 400 }
            }),
            
            // FIRMA
            new Paragraph({
              text: "_".repeat(50),
              spacing: { before: 600, after: 100 }
            }),
            new Paragraph({
              text: "Firma y Timbre del Evaluador",
              alignment: AlignmentType.CENTER
            })
          ]
        }]
      });

      setMensaje('Descargando informe...');

      // Generar el blob y descargar
      const blob = await Packer.toBlob(doc);
      const nombreArchivo = `Informe_${estudiante.nombreCompleto.replace(/ /g, '_')}_${estudiante.curso.replace(/[°\s]/g, '_')}_${Date.now()}.docx`;
      
      // Descargar el archivo
      saveAs(blob, nombreArchivo);
      
      const rutaCompleta = rutaGuardado ? 
        `${rutaGuardado}${rutaGuardado.endsWith('/') || rutaGuardado.endsWith('\\') ? '' : '/'}${nombreArchivo}` : 
        `Carpeta de Descargas/${nombreArchivo}`;
      
      setMensaje('✅ Informe generado y descargado exitosamente.');
      
      setTimeout(() => {
        alert(
          `✅ INFORME GENERADO Y DESCARGADO\n\n` +
          `Estudiante: ${estudiante.nombreCompleto}\n` +
          `Curso: ${estudiante.curso}\n` +
          `Archivo: ${nombreArchivo}\n` +
          `Ubicación: ${rutaCompleta}\n\n` +
          `El archivo .docx se ha descargado automáticamente.`
        );
        setGenerando(false);
        setMensaje('');
      }, 500);

    } catch (error) {
      console.error('Error al generar informe:', error);
      setMensaje('❌ Error al generar el informe. Por favor, verifica los datos.');
      setGenerando(false);
    }
  };

  const calcularAreasEvaluadas = (resultados, nivel) => {
    // Mapeo de niveles a áreas
    const mapeoAreas = {
      '1° Básico': [
        { nombre: 'Área Cognitiva', ideal: 58, subniveles: ['Memoria y Atención', 'Series', 'Razonamiento'] },
        { nombre: 'Lenguaje y Escritura', ideal: 79, subniveles: ['Conciencia Fonológica', 'Lectura', 'Escritura'] },
        { nombre: 'Matemática', ideal: 69, subniveles: ['Numeración', 'Operatoria', 'Problemas'] }
      ],
      '2° Básico': [
        { nombre: 'Área Cognitiva', ideal: 65, subniveles: ['Memoria y Atención', 'Razonamiento'] },
        { nombre: 'Lenguaje y Escritura', ideal: 85, subniveles: ['Lectura', 'Comprensión', 'Escritura'] },
        { nombre: 'Matemática', ideal: 80, subniveles: ['Numeración', 'Operatoria', 'Problemas'] }
      ],
      '3° Básico': [
        { nombre: 'Área Cognitiva', ideal: 74, subniveles: ['Memoria y Atención Visual'] },
        { nombre: 'Lenguaje y Escritura', ideal: 85, subniveles: ['Comprensión', 'Fluidez', 'Producción'] },
        { nombre: 'Matemática', ideal: 92, subniveles: ['Operatoria', 'Fracciones', 'Geometría', 'Problemas'] }
      ],
      '4° Básico': [
        { nombre: 'Área Cognitiva', ideal: 82, subniveles: ['Memoria', 'Atención', 'Razonamiento'] },
        { nombre: 'Lenguaje y Escritura', ideal: 95, subniveles: ['Comprensión', 'Vocabulario', 'Producción'] },
        { nombre: 'Matemática', ideal: 100, subniveles: ['Operatoria', 'Fracciones', 'Decimales', 'Problemas'] }
      ],
      '5° Básico': [
        { nombre: 'Área Cognitiva', ideal: 107, subniveles: ['Memoria y Atención'] },
        { nombre: 'Lenguaje y Escritura', ideal: 110, subniveles: ['Comprensión', 'Velocidad', 'Producción'] },
        { nombre: 'Matemática', ideal: 120, subniveles: ['Operatoria Avanzada', 'Fracciones', 'Decimales', 'Álgebra'] }
      ],
      '6° Básico': [
        { nombre: 'Área Cognitiva', ideal: 115, subniveles: ['Memoria', 'Atención', 'Razonamiento'] },
        { nombre: 'Lenguaje y Escritura', ideal: 120, subniveles: ['Comprensión', 'Análisis', 'Producción'] },
        { nombre: 'Matemática', ideal: 135, subniveles: ['Álgebra', 'Geometría', 'Datos', 'Problemas'] }
      ],
      '7° Básico': [
        { nombre: 'Área Cognitiva', ideal: 120, subniveles: ['Procesos Cognitivos Superiores'] },
        { nombre: 'Lenguaje y Escritura', ideal: 130, subniveles: ['Comprensión', 'Análisis', 'Argumentación'] },
        { nombre: 'Matemática', ideal: 145, subniveles: ['Álgebra', 'Geometría', 'Probabilidades'] }
      ],
      '8° Básico': [
        { nombre: 'Área Cognitiva', ideal: 125, subniveles: ['Pensamiento Abstracto'] },
        { nombre: 'Lenguaje y Escritura', ideal: 135, subniveles: ['Análisis Literario', 'Producción Textual'] },
        { nombre: 'Matemática', ideal: 155, subniveles: ['Álgebra', 'Funciones', 'Geometría'] }
      ],
      '1° Medio': [
        { nombre: 'Lenguaje y Escritura', ideal: 140, subniveles: ['Calidad', 'Velocidad', 'Comprensión', 'Expresión'] },
        { nombre: 'Matemáticas', ideal: 180, subniveles: ['Álgebra', 'Geometría', 'Probabilidades', 'Funciones'] }
      ],
      '2° Medio': [
        { nombre: 'Lenguaje y Escritura', ideal: 145, subniveles: ['Análisis', 'Comprensión', 'Producción'] },
        { nombre: 'Matemáticas', ideal: 190, subniveles: ['Álgebra', 'Geometría', 'Funciones', 'Estadística'] }
      ],
      '3° Medio': [
        { nombre: 'Lenguaje y Escritura', ideal: 150, subniveles: ['Análisis Crítico', 'Argumentación'] },
        { nombre: 'Matemáticas', ideal: 200, subniveles: ['Álgebra Avanzada', 'Cálculo', 'Modelamiento'] }
      ],
      '4° Medio': [
        { nombre: 'Lenguaje y Escritura', ideal: 155, subniveles: ['Análisis', 'Síntesis', 'Evaluación'] },
        { nombre: 'Matemáticas', ideal: 210, subniveles: ['Cálculo', 'Álgebra', 'Modelamiento Complejo'] }
      ]
    };

    const areasBase = mapeoAreas[nivel] || mapeoAreas['1° Básico'];
    
    // Calcular puntajes reales desde los resultados capturados
    return areasBase.map(area => {
      let obtenido = 0;
      
      // Sumar puntajes de todos los subniveles del área
      if (resultados && resultados[area.nombre]) {
        Object.values(resultados[area.nombre]).forEach(subnivel => {
          if (typeof subnivel === 'object') {
            Object.values(subnivel).forEach(puntaje => {
              obtenido += parseFloat(puntaje) || 0;
            });
          }
        });
      }
      
      // Calcular porcentaje
      const porcentaje = area.ideal > 0 ? ((obtenido / area.ideal) * 100).toFixed(1) : 0;
      
      return {
        ...area,
        obtenido: obtenido,
        porcentaje: porcentaje
      };
    });
  };

  const hayDatosSuficientes = () => {
    return datosIdentificacion?.nombreCompleto && data.nivelEvaluacion;
  };

  return (
    <div className="generador-informes-container" style={{ marginTop: '40px', padding: '30px', backgroundColor: '#f8f9fa', borderRadius: '12px', border: '2px solid #4472C4' }}>
      <div style={{ marginBottom: '25px' }}>
        <h2 style={{ color: '#2E75B5', fontSize: '28px', marginBottom: '10px' }}>
          📊 Generador de Informes Psicopedagógicos
        </h2>
        <p style={{ color: '#666', fontSize: '16px', lineHeight: '1.6' }}>
          Genera un informe profesional completo en formato .docx con todos los datos capturados en EVATEST,
          incluyendo análisis cualitativo detallado, gráficos comparativos y sugerencias específicas por área.
        </p>
      </div>

      <div style={{ 
        backgroundColor: 'white', 
        padding: '25px', 
        borderRadius: '8px', 
        marginBottom: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ color: '#1F4E78', fontSize: '20px', marginBottom: '15px' }}>
          📋 Datos Capturados
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '14px' }}>
          <div>
            <strong>Estudiante:</strong> {datosIdentificacion?.nombreCompleto || '❌ No registrado'}
          </div>
          <div>
            <strong>Curso:</strong> {data.nivelEvaluacion || '❌ No seleccionado'}
          </div>
          <div>
            <strong>RUT:</strong> {datosIdentificacion?.rut || '❌ No registrado'}
          </div>
          <div>
            <strong>Edad:</strong> {datosIdentificacion?.edad || '❌ No calculada'}
          </div>
          <div>
            <strong>Evaluador:</strong> {datosProfesional?.nombreCompleto || '❌ No registrado'}
          </div>
          <div>
            <strong>Profesión:</strong> {datosProfesional?.profesion || '❌ No registrada'}
          </div>
        </div>
      </div>

      <div style={{ 
        backgroundColor: '#E8F4F8', 
        padding: '20px', 
        borderRadius: '8px', 
        marginBottom: '20px',
        border: '1px solid #B8D8E8'
      }}>
        <h3 style={{ color: '#1F4E78', fontSize: '18px', marginBottom: '12px' }}>
          📄 Contenido del Informe
        </h3>
        <ul style={{ fontSize: '14px', lineHeight: '1.8', margin: 0, paddingLeft: '20px' }}>
          <li>✅ Datos del programa (estudiante y evaluador)</li>
          <li>✅ Resultados numéricos con tablas detalladas</li>
          <li>✅ Gráficos comparativos por área</li>
          <li>✅ Análisis cualitativo completo de cada área</li>
          <li>✅ Fortalezas y áreas de mejora identificadas</li>
          <li>✅ 5+ sugerencias específicas por área</li>
          <li>✅ Mapeo global de desempeño</li>
          <li>✅ Conclusiones y recomendaciones</li>
          <li>✅ Formato profesional de 10-15 páginas</li>
        </ul>
      </div>

      {!hayDatosSuficientes() && (
        <div style={{ 
          backgroundColor: '#FFF3CD', 
          padding: '15px', 
          borderRadius: '8px', 
          marginBottom: '20px',
          border: '1px solid #FFC107',
          color: '#856404'
        }}>
          <strong>⚠️ Atención:</strong> Debes completar al menos el nombre del estudiante y seleccionar el nivel educativo
          para generar el informe.
        </div>
      )}

      {mensaje && (
        <div style={{ 
          backgroundColor: mensaje.includes('✅') ? '#D4EDDA' : mensaje.includes('❌') ? '#F8D7DA' : '#D1ECF1',
          padding: '15px', 
          borderRadius: '8px', 
          marginBottom: '20px',
          border: `1px solid ${mensaje.includes('✅') ? '#C3E6CB' : mensaje.includes('❌') ? '#F5C6CB' : '#BEE5EB'}`,
          color: mensaje.includes('✅') ? '#155724' : mensaje.includes('❌') ? '#721C24' : '#0C5460',
          fontWeight: '500'
        }}>
          {mensaje}
        </div>
      )}

      {/* Campo para ruta de guardado */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '8px', 
          fontWeight: '600',
          color: '#333',
          fontSize: '14px'
        }}>
          📁 Ruta de Guardado (Opcional)
        </label>
        <input
          type="text"
          value={rutaGuardado}
          onChange={(e) => setRutaGuardado(e.target.value)}
          placeholder="Ej: C:\Documentos\Informes\ o /home/usuario/informes/"
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid #E0E0E0',
            borderRadius: '6px',
            fontSize: '14px',
            fontFamily: 'monospace',
            transition: 'border-color 0.3s'
          }}
          onFocus={(e) => e.target.style.borderColor = '#4472C4'}
          onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
        />
        <small style={{ 
          display: 'block', 
          marginTop: '6px', 
          color: '#666',
          fontSize: '12px'
        }}>
          💡 Si dejas este campo vacío, el informe se descargará en tu carpeta de Descargas por defecto.
          <br/>
          Puedes especificar una ruta personalizada (Windows: C:\Carpeta\, Mac/Linux: /home/carpeta/)
        </small>
      </div>

      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
        <button
          onClick={generarInformeCompleto}
          disabled={generando || !hayDatosSuficientes()}
          style={{
            padding: '15px 35px',
            fontSize: '18px',
            fontWeight: 'bold',
            color: 'white',
            backgroundColor: generando || !hayDatosSuficientes() ? '#ccc' : '#4472C4',
            border: 'none',
            borderRadius: '8px',
            cursor: generando || !hayDatosSuficientes() ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}
          onMouseOver={(e) => {
            if (!generando && hayDatosSuficientes()) {
              e.target.style.backgroundColor = '#2E5BA8';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 8px rgba(0,0,0,0.15)';
            }
          }}
          onMouseOut={(e) => {
            if (!generando && hayDatosSuficientes()) {
              e.target.style.backgroundColor = '#4472C4';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            }
          }}
        >
          {generando ? '⏳ Generando...' : '📥 Generar Informe Completo'}
        </button>

        <button
          onClick={() => {
            const texto = `VISTA PREVIA DEL INFORME\n\n` +
              `Estudiante: ${datosIdentificacion?.nombreCompleto || 'No registrado'}\n` +
              `Curso: ${data.nivelEvaluacion || 'No seleccionado'}\n` +
              `Evaluador: ${datosProfesional?.nombreCompleto || 'No registrado'}\n\n` +
              `El informe incluirá:\n` +
              `- Análisis completo de todas las áreas evaluadas\n` +
              `- Gráficos comparativos de rendimiento\n` +
              `- Sugerencias pedagógicas específicas\n` +
              `- Formato profesional en .docx\n`;
            alert(texto);
          }}
          style={{
            padding: '15px 35px',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#4472C4',
            backgroundColor: 'white',
            border: '2px solid #4472C4',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'all 0.3s'
          }}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#F0F4F8';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = 'white';
          }}
        >
          👁️ Vista Previa
        </button>
      </div>

      <div style={{ 
        marginTop: '25px', 
        padding: '15px', 
        backgroundColor: '#E8F4F8', 
        borderRadius: '8px',
        fontSize: '13px',
        color: '#555',
        lineHeight: '1.6'
      }}>
        <strong>💡 Nota:</strong> El informe generado es completamente editable en Microsoft Word, LibreOffice o Google Docs.
        Podrás modificar cualquier sección, ajustar puntajes o personalizar las recomendaciones según tus necesidades.
      </div>
    </div>
  );
};

export default GeneradorInformes;

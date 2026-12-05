import React, { useState } from 'react';
import { 
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, 
  Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun 
} from 'docx';
import { saveAs } from 'file-saver';

const GeneradorInformes = ({ data, datosIdentificacion, datosDiagnostico, datosProfesional, resultados }) => {
  const [generando, setGenerando] = useState(false);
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
  // FUNCIÓN: CREAR TABLA CON BORDES PROFESIONALES
  // ============================================================================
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
              children: [new Paragraph({ text: fila[0], bold: true })],
              width: { size: 35, type: WidthType.PERCENTAGE },
              shading: { fill: "E8E8E8" }
            }),
            new TableCell({ 
              children: [new Paragraph(fila[1])],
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
        establecimiento: datosIdentificacion?.establecimiento || '[Nombre del Establecimiento]'
      };

      // Extraer datos del diagnóstico
      const diagnostico = {
        categoriaNEE: datosDiagnostico?.categoriaNEE || '[Tipo NEE]',
        diagnosticoPrincipal: datosDiagnostico?.diagnosticoPrincipal || '[Diagnóstico]',
        nivel: datosDiagnostico?.nivel || '[Nivel]',
        fechaIngresoPIE: datosDiagnostico?.fechaIngresoPIE || '[Fecha]'
      };

      // Extraer datos del profesional
      const profesional = {
        nombreCompleto: datosProfesional?.nombreCompleto || '[Nombre del Evaluador]',
        rut: datosProfesional?.rut || '[XX.XXX.XXX-X]',
        profesion: datosProfesional?.profesion || '[Especialidad]',
        registroProfesional: datosProfesional?.registroProfesional || '[N° Registro]',
        institucion: datosProfesional?.institucion || '[Nombre Institución]'
      };

      // Calcular resultados
      const areasEvaluadas = calcularAreasEvaluadas(resultados, data.nivelEvaluacion);

      // Formato fecha formal chileno
      const formatearFechaFormal = (fecha) => {
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const f = new Date(fecha);
        return `${f.getDate()} de ${meses[f.getMonth()]} de ${f.getFullYear()}`;
      };

      const fechaHoy = formatearFechaFormal(new Date());
      const promedio = (areasEvaluadas.reduce((sum, a) => sum + parseFloat(a.porcentaje), 0) / areasEvaluadas.length).toFixed(1);

      // GENERAR GRÁFICO (QuickChart o ASCII)
      let graficoImageBuffer = null;
      if (usarGraficosQuickChart && navigator.onLine) {
        setMensaje('Generando gráfico profesional...');
        const chartUrl = generarURLGraficoQuickChart(areasEvaluadas);
        graficoImageBuffer = await descargarGraficoQuickChart(chartUrl);
      }

      setMensaje('Creando documento...');

      // ============================================================================
      // CREAR DOCUMENTO WORD
      // ============================================================================
      const doc = new Document({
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
              ["Edad Cronológica", estudiante.edad.replace(' años', ' años,') + ' meses'],
              ["Curso", estudiante.curso.replace('°', '° Año')],
              ["Establecimiento", estudiante.establecimiento],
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
            // X. IDENTIFICACIÓN DEL PROFESIONAL EVALUADOR (TABLA)
            // ═══════════════════════════════════════════════════════════
            new Paragraph({
              text: "X. IDENTIFICACIÓN DEL PROFESIONAL EVALUADOR",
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
    if (!resultados || Object.keys(resultados).length === 0) {
      return [];
    }

    const areas = [];
    
    // Lenguaje y Escritura
    if (resultados.lenguaje) {
      const obtenido = Object.values(resultados.lenguaje).reduce((sum, val) => sum + (val || 0), 0);
      const ideal = Object.keys(resultados.lenguaje).length;
      areas.push({
        nombre: 'Lenguaje y Escritura',
        obtenido,
        ideal,
        porcentaje: ((obtenido / ideal) * 100).toFixed(1)
      });
    }
    
    // Matemática
    if (resultados.matematica) {
      const obtenido = Object.values(resultados.matematica).reduce((sum, val) => sum + (val || 0), 0);
      const ideal = Object.keys(resultados.matematica).length;
      areas.push({
        nombre: 'Matemática',
        obtenido,
        ideal,
        porcentaje: ((obtenido / ideal) * 100).toFixed(1)
      });
    }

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
        📄 Generar Informe Psicopedagógico v3.3.0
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

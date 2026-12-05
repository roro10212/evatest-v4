import React from 'react';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import KeyboardHelper from './KeyboardHelper';

const PruebasPedagogicasTab = ({ data, updateData }) => {
  // Habilitar navegación con teclado
  useKeyboardNavigation();

  // Estructura de las pruebas pedagógicas
  const pruebasPedagogicas = {
    'Primer Nivel de Transición - NT1 (Pre Kinder)': {
      nombre: 'Primer Nivel de Transición - NT1 (Pre Kinder) - Prueba Informal Pedagógica (Un Día 2511D)',
      ambitos: {
        'I. Desarrollo Personal y Social': {
          nucleos: {
            'Identidad y Autonomía': {
              tareas: [
                { id: 1, descripcion: 'Sentido práctico de figuras y colores', puntajeTotal: 2 },
                { id: 2, descripcion: 'Trasmite situaciones en juego y dibujo', puntajeTotal: 2 },
                { id: 3, descripcion: 'Se adapta a breves cambios de rutinas', puntajeTotal: 15 }
              ]
            },
            'Convivencia y Ciudadanía': {
              tareas: [
                { id: 1, descripcion: 'Identifica personas, figuras, grafos, letras y números', puntajeTotal: 6 },
                { id: 2, descripcion: 'Realiza ejercicios manipulativos', puntajeTotal: 6 }
              ]
            },
            'Corporalidad y Movimiento': {
              tareas: [
                { id: 1, descripcion: 'Reconoce manos', puntajeTotal: 4 },
                { id: 2, descripcion: 'Reconoce pie', puntajeTotal: 6 },
                { id: 3, descripcion: 'Manipula figuras', puntajeTotal: 6 },
                { id: 4, descripcion: 'Dibuja', puntajeTotal: 6 }
              ]
            }
          }
        },
        'II. Comunicación Integral': {
          nucleos: {
            'Lenguaje Verbal': {
              tareas: [
                { id: 1, descripcion: 'Reproduce: nombrar, comentar, preguntar, expresar', puntajeTotal: 6 },
                { id: 2, descripcion: 'Señala partes de una imagen', puntajeTotal: 3 },
                { id: 3, descripcion: 'Escuchar', puntajeTotal: 13 },
                { id: 4, descripcion: 'Escuchar, narración secuencias', puntajeTotal: 3 }
              ]
            },
            'Lenguaje Artístico': {
              tareas: [
                { id: 1, descripcion: 'Expresa emociones', puntajeTotal: 2 }
              ]
            }
          }
        },
        'III. Interacción y Comprensión del Entorno': {
          nucleos: {
            'Pensamiento Matemático': {
              tareas: [
                { id: 1, descripcion: 'Identifica números (seis), cuenta identifica cuantificadores', puntajeTotal: 5 },
                { id: 2, descripcion: 'Razonamiento figural espacial', puntajeTotal: 3 },
                { id: 3, descripcion: 'Noción de tamaño', puntajeTotal: 4 },
                { id: 4, descripcion: 'Cuantifica números', puntajeTotal: 13 }
              ]
            }
          }
        }
      }
    },
    'Segundo Nivel de Transición - NT2 (Kínder)': {
      nombre: 'Segundo Nivel de Transición - NT2 (Kínder) - Prueba Informal Pedagógica (Un Día 2511D)',
      ambitos: {
        'I. Desarrollo Personal y Social': {
          nucleos: {
            'Corporalidad y Movimiento': {
              tareas: [
                { id: 1, descripcion: 'Identifica figura humana', puntajeTotal: 8 },
                { id: 2, descripcion: 'Respeta gráficamente figura humana', puntajeTotal: 10 },
                { id: 3, descripcion: 'Verbaliza funciones del cuerpo humano', puntajeTotal: 14 },
                { id: 4, descripcion: 'Respeta márgenes', puntajeTotal: 8 },
                { id: 5, descripcion: 'Dibuja libremente', puntajeTotal: 2 },
                { id: 6, descripcion: 'Organiza representaciones', puntajeTotal: 3 }
              ]
            }
          }
        },
        'II. Comunicación Integral': {
          nucleos: {
            'Lenguaje Verbal': {
              tareas: [
                { id: 1, descripcion: 'Verbaliza respuestas', puntajeTotal: 4 },
                { id: 2, descripcion: 'Reconoce absurdo visual', puntajeTotal: 2 },
                { id: 3, descripcion: 'Reconoce analogía verbal', puntajeTotal: 2 },
                { id: 4, descripcion: 'Comprende auditivamente', puntajeTotal: 3 }
              ]
            }
          }
        },
        'III. Interacción y Comprensión del Entorno': {
          nucleos: {
            'Pensamiento Matemático': {
              tareas: [
                { id: 1, descripcion: 'Verbaliza colores', puntajeTotal: 6 },
                { id: 2, descripcion: 'Identifica correspondencia', puntajeTotal: 3 },
                { id: 3, descripcion: 'Identifica cuantificadores', puntajeTotal: 4 },
                { id: 4, descripcion: 'Identifica nociones espaciales', puntajeTotal: 6 },
                { id: 5, descripcion: 'Identifica figuras geométricas', puntajeTotal: 3 }
              ]
            }
          }
        }
      }
    }
  };

  const handlePuntajeChange = (pruebaKey, ambitoKey, nucleoKey, tareaId, value) => {
    const resultados = data.resultadosPruebasPedagogicas || {};
    
    if (!resultados[pruebaKey]) resultados[pruebaKey] = {};
    if (!resultados[pruebaKey][ambitoKey]) resultados[pruebaKey][ambitoKey] = {};
    if (!resultados[pruebaKey][ambitoKey][nucleoKey]) resultados[pruebaKey][ambitoKey][nucleoKey] = {};
    
    resultados[pruebaKey][ambitoKey][nucleoKey][tareaId] = parseFloat(value) || 0;
    
    updateData('resultadosPruebasPedagogicas', { ...resultados });
  };

  const calcularPorcentaje = (puntajeObtenido, puntajeTotal) => {
    if (!puntajeTotal || puntajeTotal === 0) return 0;
    return Math.round((puntajeObtenido / puntajeTotal) * 100);
  };

  const determinarNivelLogro = (porcentaje) => {
    if (porcentaje >= 80) return { nivel: 'Logrado', color: '#d4edda' };
    if (porcentaje >= 50) return { nivel: 'Medianamente Logrado', color: '#fff3cd' };
    return { nivel: 'Por Lograr', color: '#f8d7da' };
  };

  const [pruebaSeleccionada, setPruebaSeleccionada] = React.useState('');

  const handlePruebaChange = (key) => {
    setPruebaSeleccionada(key);
    updateData('pruebasPedagogicasNivel', key);
  };

  const prueba = pruebasPedagogicas[pruebaSeleccionada];
  const resultados = data.resultadosPruebasPedagogicas || {};
  const resultadosPrueba = resultados[pruebaSeleccionada] || {};

  return (
    <div className="tab-content">
      <KeyboardHelper compact={true} />
      
      <div className="alert alert-info" style={{ marginBottom: '20px' }}>
        <strong>ℹ️ Pruebas Pedagógicas Informales</strong>
        <p style={{ margin: '5px 0 0 0' }}>
          Estas pruebas son instrumentos pedagógicos informales que complementan la evaluación psicopedagógica. 
          Seleccione el nivel correspondiente y registre los puntajes obtenidos en cada tarea.
        </p>
      </div>

      <div className="form-section">
        <h2 className="section-title">Selección de Prueba Pedagógica</h2>
        
        <div className="form-group">
          <label className="form-label">Nivel a Evaluar *</label>
          <select
            className="form-select"
            value={pruebaSeleccionada}
            onChange={(e) => handlePruebaChange(e.target.value)}
          >
            <option value="">Seleccione el nivel a evaluar...</option>
            <option value="Primer Nivel de Transición - NT1 (Pre Kinder)">
              NT1 (Pre-Kínder) - Prueba Informal Pedagógica
            </option>
            <option value="Segundo Nivel de Transición - NT2 (Kínder)">
              NT2 (Kínder) - Prueba Informal Pedagógica
            </option>
          </select>
        </div>

        {pruebaSeleccionada && (
          <div style={{ 
            backgroundColor: '#e7f3ff', 
            padding: '15px', 
            borderRadius: '8px',
            marginTop: '15px'
          }}>
            <h4 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>
              📋 {prueba.nombre}
            </h4>
            <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
              Instrumento pedagógico informal de evaluación - Un Día 2511D
            </p>
          </div>
        )}
      </div>

      {pruebaSeleccionada && prueba && (
        <div className="form-section">
          <h2 className="section-title">Registro de Puntajes</h2>

          {Object.entries(prueba.ambitos).map(([nombreAmbito, ambitoData]) => {
            // Calcular totales del ámbito
            let puntajeTotalAmbito = 0;
            let puntajeObtenidoAmbito = 0;

            Object.entries(ambitoData.nucleos).forEach(([nombreNucleo, nucleoData]) => {
              nucleoData.tareas.forEach(tarea => {
                puntajeTotalAmbito += tarea.puntajeTotal;
                const resultadosNucleo = resultadosPrueba[nombreAmbito]?.[nombreNucleo] || {};
                puntajeObtenidoAmbito += resultadosNucleo[tarea.id] || 0;
              });
            });

            const porcentajeAmbito = calcularPorcentaje(puntajeObtenidoAmbito, puntajeTotalAmbito);
            const { nivel: nivelAmbito, color: colorAmbito } = determinarNivelLogro(porcentajeAmbito);

            // Determinar color del ámbito
            let colorHeaderAmbito = '#90EE90'; // Verde por defecto
            if (nombreAmbito.includes('Comunicación')) colorHeaderAmbito = '#FFB6C1'; // Rosa
            if (nombreAmbito.includes('Interacción')) colorHeaderAmbito = '#87CEEB'; // Azul

            return (
              <div key={nombreAmbito} style={{ marginBottom: '30px' }}>
                <div style={{
                  backgroundColor: colorHeaderAmbito,
                  padding: '15px',
                  borderRadius: '8px 8px 0 0',
                  marginBottom: '20px'
                }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', fontWeight: 'bold' }}>
                    {nombreAmbito}
                  </h3>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '10px',
                    fontSize: '14px'
                  }}>
                    <div><strong>Puntaje Total:</strong> {puntajeTotalAmbito}</div>
                    <div><strong>Puntaje Obtenido:</strong> {puntajeObtenidoAmbito.toFixed(1)}</div>
                    <div><strong>Porcentaje:</strong> {porcentajeAmbito}%</div>
                    <div><strong>Nivel de Logro:</strong> {nivelAmbito}</div>
                  </div>
                </div>

                {Object.entries(ambitoData.nucleos).map(([nombreNucleo, nucleoData]) => {
                  // Calcular totales del núcleo
                  let puntajeTotalNucleo = 0;
                  let puntajeObtenidoNucleo = 0;

                  nucleoData.tareas.forEach(tarea => {
                    puntajeTotalNucleo += tarea.puntajeTotal;
                    const resultadosNucleo = resultadosPrueba[nombreAmbito]?.[nombreNucleo] || {};
                    puntajeObtenidoNucleo += resultadosNucleo[tarea.id] || 0;
                  });

                  const porcentajeNucleo = calcularPorcentaje(puntajeObtenidoNucleo, puntajeTotalNucleo);
                  const { nivel: nivelNucleo, color: colorNucleo } = determinarNivelLogro(porcentajeNucleo);

                  return (
                    <div key={nombreNucleo} style={{ 
                      marginBottom: '25px',
                      border: '2px solid #dee2e6',
                      borderRadius: '8px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        backgroundColor: '#f8f9fa',
                        padding: '12px 15px',
                        borderBottom: '2px solid #dee2e6'
                      }}>
                        <h4 style={{ margin: '0', fontSize: '16px', fontWeight: 'bold' }}>
                          Núcleo: {nombreNucleo}
                        </h4>
                      </div>

                      <div style={{ padding: '15px' }}>
                        {nucleoData.tareas.map((tarea) => {
                          const resultadosNucleo = resultadosPrueba[nombreAmbito]?.[nombreNucleo] || {};
                          const puntajeObtenido = resultadosNucleo[tarea.id] || 0;

                          return (
                            <div key={tarea.id} style={{
                              marginBottom: '15px',
                              padding: '15px',
                              backgroundColor: '#ffffff',
                              border: '1px solid #dee2e6',
                              borderRadius: '6px'
                            }}>
                              <div style={{ marginBottom: '10px' }}>
                                <strong style={{ fontSize: '14px' }}>
                                  Tarea {tarea.id}:
                                </strong>
                                <span style={{ marginLeft: '8px', fontSize: '14px' }}>
                                  {tarea.descripcion}
                                </span>
                              </div>

                              <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: '200px 1fr',
                                gap: '15px',
                                alignItems: 'center'
                              }}>
                                <div className="form-group" style={{ margin: 0 }}>
                                  <label className="form-label" style={{ marginBottom: '5px' }}>
                                    Puntaje Obtenido (de {tarea.puntajeTotal})
                                  </label>
                                  <input
                                    type="number"
                                    className="form-input"
                                    min="0"
                                    max={tarea.puntajeTotal}
                                    step="0.5"
                                    value={puntajeObtenido || ''}
                                    onChange={(e) => handlePuntajeChange(
                                      pruebaSeleccionada,
                                      nombreAmbito,
                                      nombreNucleo,
                                      tarea.id,
                                      e.target.value
                                    )}
                                    placeholder="0"
                                  />
                                </div>

                                <div style={{
                                  padding: '10px 15px',
                                  backgroundColor: '#f8f9fa',
                                  borderRadius: '6px',
                                  fontSize: '13px'
                                }}>
                                  <div>
                                    <strong>Porcentaje:</strong> {calcularPorcentaje(puntajeObtenido, tarea.puntajeTotal)}%
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Resumen del Núcleo */}
                        <div style={{
                          marginTop: '15px',
                          padding: '15px',
                          backgroundColor: colorNucleo,
                          borderRadius: '6px',
                          border: '2px solid #dee2e6'
                        }}>
                          <h5 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: 'bold' }}>
                            Resumen del Núcleo
                          </h5>
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                            gap: '10px',
                            fontSize: '13px'
                          }}>
                            <div><strong>Puntaje Total:</strong> {puntajeTotalNucleo}</div>
                            <div><strong>Puntaje Obtenido:</strong> {puntajeObtenidoNucleo.toFixed(1)}</div>
                            <div><strong>Porcentaje:</strong> {porcentajeNucleo}%</div>
                            <div><strong>Nivel de Logro:</strong> {nivelNucleo}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {!pruebaSeleccionada && (
        <div className="alert alert-info">
          <strong>Seleccione un nivel educativo</strong> para comenzar a registrar los puntajes de la prueba pedagógica informal.
        </div>
      )}
    </div>
  );
};

export default PruebasPedagogicasTab;

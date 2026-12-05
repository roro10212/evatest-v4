import React, { useState } from 'react';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import KeyboardHelper from './KeyboardHelper';

const DiagnosticoTab = ({ data, updateData }) => {
  // Habilitar navegación con teclado
  useKeyboardNavigation();

  const [tipoNEE, setTipoNEE] = useState(data.tipoNEE || '');
  const [diagnosticoPrincipal, setDiagnosticoPrincipal] = useState(data.diagnosticoPrincipal || '');

  const handleTipoNEEChange = (value) => {
    setTipoNEE(value);
    updateData('tipoNEE', value);
    // Reset diagnóstico al cambiar tipo
    setDiagnosticoPrincipal('');
    updateData('diagnosticoPrincipal', '');
    updateData('subCategoriaDiagnostico', '');
  };

  const handleDiagnosticoChange = (value) => {
    setDiagnosticoPrincipal(value);
    updateData('diagnosticoPrincipal', value);
    // Reset subcategoría al cambiar diagnóstico
    updateData('subCategoriaDiagnostico', '');
  };

  // Opciones de diagnósticos según tipo NEE
  const diagnosticosPermanentes = [
    'Trastorno del Espectro Autista (TEA)',
    'Discapacidad Intelectual (DI)',
    'Multidéficit (síndromes como diagnostico de base)',
    'Discapacidad Visual',
    'Discapacidad Auditiva'
  ];

  const diagnosticosTransitorios = [
    'Trastorno de Déficit Atencional con y sin Hiperactividad (TDA/TDA-H)',
    'Funcionamiento Intelectual Limítrofe (FIL)',
    'Dificultad Específica del Aprendizaje (DEA)',
    'Trastorno Específico del Lenguaje (TEL)'
  ];

  // Subcategorías según diagnóstico
  const getSubCategorias = () => {
    switch (diagnosticoPrincipal) {
      case 'Discapacidad Intelectual (DI)':
        return ['Leve', 'Moderado', 'Severo', 'Profundo'];
      case 'Trastorno del Espectro Autista (TEA)':
        return ['Grado 1', 'Grado 2', 'Grado 3'];
      case 'Trastorno de Déficit Atencional con y sin Hiperactividad (TDA/TDA-H)':
        return ['Con Hiperactividad', 'Sin Hiperactividad'];
      case 'Trastorno Específico del Lenguaje (TEL)':
        return ['Expresivo', 'Mixto'];
      case 'Dificultad Específica del Aprendizaje (DEA)':
        return ['Lectura', 'Matemática', 'Lectura y Escritura'];
      case 'Funcionamiento Intelectual Limítrofe (FIL)':
        return []; // No tiene subcategorías
      default:
        return [];
    }
  };

  const subCategorias = getSubCategorias();

  return (
    <div className="tab-content">
      <KeyboardHelper compact={true} />
      
      {/* Fechas del Programa PIE */}
      <div className="form-section">
        <h2 className="section-title">Fechas del Programa PIE</h2>
        
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Fecha de Ingreso al Programa PIE *</label>
            <input
              type="date"
              className="form-input"
              value={data.fechaIngresoPIE || ''}
              onChange={(e) => updateData('fechaIngresoPIE', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fecha de Evaluación *</label>
            <input
              type="date"
              className="form-input"
              value={data.fechaEvaluacionDiagnostico || ''}
              onChange={(e) => updateData('fechaEvaluacionDiagnostico', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fecha de Informe *</label>
            <input
              type="date"
              className="form-input"
              value={data.fechaInforme || ''}
              onChange={(e) => updateData('fechaInforme', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fecha de Reevaluación *</label>
            <input
              type="date"
              className="form-input"
              value={data.fechaReevaluacion || ''}
              onChange={(e) => updateData('fechaReevaluacion', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Tipo de NEE */}
      <div className="form-section">
        <h2 className="section-title">Necesidades Educativas Especiales</h2>
        
        <div className="form-group">
          <label className="form-label">Tipo de NEE *</label>
          <select
            className="form-select"
            value={tipoNEE}
            onChange={(e) => handleTipoNEEChange(e.target.value)}
          >
            <option value="">Seleccione tipo de NEE...</option>
            <option value="permanentes">Permanentes (NEEP)</option>
            <option value="transitorias">Transitorias (NEET)</option>
          </select>
        </div>

        {/* Diagnóstico Principal */}
        {tipoNEE && (
          <div className="form-group">
            <label className="form-label">Diagnóstico Principal *</label>
            <select
              className="form-select"
              value={diagnosticoPrincipal}
              onChange={(e) => handleDiagnosticoChange(e.target.value)}
            >
              <option value="">Seleccione diagnóstico...</option>
              {tipoNEE === 'permanentes' 
                ? diagnosticosPermanentes.map(diag => (
                    <option key={diag} value={diag}>{diag}</option>
                  ))
                : diagnosticosTransitorios.map(diag => (
                    <option key={diag} value={diag}>{diag}</option>
                  ))
              }
            </select>
          </div>
        )}

        {/* Subcategoría (si aplica) */}
        {diagnosticoPrincipal && subCategorias.length > 0 && (
          <div className="form-group">
            <label className="form-label">Subcategoría *</label>
            <select
              className="form-select"
              value={data.subCategoriaDiagnostico || ''}
              onChange={(e) => updateData('subCategoriaDiagnostico', e.target.value)}
            >
              <option value="">Seleccione subcategoría...</option>
              {subCategorias.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        )}

        {/* Mensaje informativo para FIL */}
        {diagnosticoPrincipal === 'Funcionamiento Intelectual Limítrofe (FIL)' && (
          <div className="alert alert-info" style={{ marginTop: '10px' }}>
            <strong>Nota:</strong> El diagnóstico FIL no presenta subcategorías.
          </div>
        )}
      </div>

      {/* Información Clínica */}
      <div className="form-section">
        <h2 className="section-title">
          Información Clínica Complementaria
          <span style={{ color: '#666', fontSize: '14px', fontWeight: 'normal', marginLeft: '10px' }}>
            (Opcional)
          </span>
        </h2>
        
        <div className="form-group">
          <label className="form-label">Motivo de Consulta</label>
          <textarea
            className="form-textarea"
            value={data.motivoConsulta || ''}
            onChange={(e) => updateData('motivoConsulta', e.target.value)}
            placeholder="Describa el motivo principal de la evaluación..."
            rows="4"
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            Explique brevemente por qué se solicita esta evaluación
          </small>
        </div>

        <div className="form-group">
          <label className="form-label">Antecedentes Relevantes</label>
          <textarea
            className="form-textarea"
            value={data.antecedentesRelevantes || ''}
            onChange={(e) => updateData('antecedentesRelevantes', e.target.value)}
            placeholder="Historia clínica, desarrollo evolutivo, antecedentes familiares relevantes..."
            rows="5"
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            Incluya información sobre el desarrollo del estudiante, antecedentes médicos, familiares, etc.
          </small>
        </div>

        <div className="form-group">
          <label className="form-label">Tratamientos Anteriores</label>
          <textarea
            className="form-textarea"
            value={data.tratamientosAnteriores || ''}
            onChange={(e) => updateData('tratamientosAnteriores', e.target.value)}
            placeholder="Terapias, intervenciones o tratamientos previos..."
            rows="3"
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            Describa tratamientos psicológicos, fonoaudiológicos, terapia ocupacional, etc.
          </small>
        </div>

        <div className="form-group">
          <label className="form-label">Medicación Actual</label>
          <textarea
            className="form-textarea"
            value={data.medicacionActual || ''}
            onChange={(e) => updateData('medicacionActual', e.target.value)}
            placeholder="Medicamentos que está tomando actualmente..."
            rows="2"
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            Indique nombre del medicamento, dosis y para qué fue prescrito
          </small>
        </div>

        <div className="form-group">
          <label className="form-label">Observaciones Generales</label>
          <textarea
            className="form-textarea"
            value={data.observacionesGenerales || ''}
            onChange={(e) => updateData('observacionesGenerales', e.target.value)}
            placeholder="Cualquier otra información relevante..."
            rows="4"
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            Información adicional que considere importante para la evaluación
          </small>
        </div>
      </div>

      <div className="alert alert-info">
        <strong>Nota:</strong> Los campos marcados con (*) son obligatorios. Esta información es fundamental 
        para contextualizar los resultados de la evaluación y el informe PIE.
      </div>
    </div>
  );
};

export default DiagnosticoTab;

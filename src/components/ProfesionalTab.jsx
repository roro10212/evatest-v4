import React from 'react';
import { formatRut, validateRut, validateEmail } from '../utils/helpers';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import KeyboardHelper from './KeyboardHelper';

const ProfesionalTab = ({ data, updateData }) => {
  // Habilitar navegación con teclado
  useKeyboardNavigation();

  const handleRutChange = (e) => {
    const formattedRut = formatRut(e.target.value);
    updateData('rutProfesional', formattedRut);
  };

  return (
    <div className="tab-content">
      <KeyboardHelper compact={true} />
      
      <div className="form-section">
        <h2 className="section-title">Datos del Profesional Evaluador</h2>
        
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Nombre Completo *</label>
            <input
              type="text"
              className="form-input"
              value={data.nombreProfesional}
              onChange={(e) => updateData('nombreProfesional', e.target.value)}
              placeholder="Nombre completo del profesional"
            />
          </div>

          <div className="form-group">
            <label className="form-label">RUT Profesional *</label>
            <input
              type="text"
              className="form-input"
              value={data.rutProfesional}
              onChange={handleRutChange}
              placeholder="12.345.678-9"
              maxLength="12"
            />
            {data.rutProfesional && !validateRut(data.rutProfesional) && (
              <span style={{ color: 'red', fontSize: '12px' }}>RUT inválido</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Profesión *</label>
            <select
              className="form-select"
              value={data.profesion}
              onChange={(e) => updateData('profesion', e.target.value)}
            >
              <option value="">Seleccione...</option>
              <option value="Psicopedagogo/a">Psicopedagogo/a</option>
              <option value="Psicólogo/a">Psicólogo/a</option>
              <option value="Educador/a Diferencial">Educador/a Diferencial</option>
              <option value="Fonoaudiólogo/a">Fonoaudiólogo/a</option>
              <option value="Terapeuta Ocupacional">Terapeuta Ocupacional</option>
              <option value="Neurólogo/a">Neurólogo/a</option>
              <option value="Psiquiatra">Psiquiatra</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Especialidad</label>
            <input
              type="text"
              className="form-input"
              value={data.especialidad}
              onChange={(e) => updateData('especialidad', e.target.value)}
              placeholder="Ej: Dificultades del Aprendizaje, Neuropsicología, etc."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Registro Profesional *</label>
            <input
              type="text"
              className="form-input"
              value={data.registroProfesional}
              onChange={(e) => updateData('registroProfesional', e.target.value)}
              placeholder="Número de registro o matrícula profesional"
            />
            <small style={{ color: '#666', fontSize: '12px' }}>
              Número de matrícula del colegio profesional correspondiente
            </small>
          </div>

          <div className="form-group">
            <label className="form-label">Institución/Centro *</label>
            <input
              type="text"
              className="form-input"
              value={data.institucion}
              onChange={(e) => updateData('institucion', e.target.value)}
              placeholder="Nombre de la institución donde trabaja"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Profesional</label>
            <input
              type="email"
              className="form-input"
              value={data.emailProfesional}
              onChange={(e) => updateData('emailProfesional', e.target.value)}
              placeholder="correo@profesional.com"
            />
            {data.emailProfesional && !validateEmail(data.emailProfesional) && (
              <span style={{ color: 'red', fontSize: '12px' }}>Email inválido</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Teléfono Profesional</label>
            <input
              type="tel"
              className="form-input"
              value={data.telefonoProfesional}
              onChange={(e) => updateData('telefonoProfesional', e.target.value)}
              placeholder="+56 9 1234 5678"
            />
          </div>
        </div>
      </div>

      <div className="alert alert-info">
        <strong>Nota:</strong> Los campos marcados con (*) son obligatorios. Los campos de Email y Teléfono son opcionales. Esta información 
        aparecerá en el informe de evaluación generado.
      </div>

      <div className="alert alert-success" style={{ marginTop: '20px' }}>
        <strong>✓ Datos Básicos Completos</strong>
        <p style={{ margin: '10px 0 0 0', fontSize: '14px' }}>
          Una vez completados todos los datos básicos (Identificación, Diagnóstico y Profesional), 
          podrás proceder a la siguiente fase de evaluación.
        </p>
      </div>
    </div>
  );
};

export default ProfesionalTab;

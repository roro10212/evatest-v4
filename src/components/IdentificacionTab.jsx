import React, { useEffect } from 'react';
import { calculateAge, formatRut, validateRut } from '../utils/helpers';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import KeyboardHelper from './KeyboardHelper';

const IdentificacionTab = ({ data, updateData }) => {
  // Habilitar navegación con teclado
  useKeyboardNavigation();

  // Calcular edad automáticamente cuando cambia la fecha de nacimiento
  useEffect(() => {
    if (data.fechaNacimiento) {
      const edad = calculateAge(data.fechaNacimiento);
      // Solo actualizar si la edad calculada es diferente a la actual
      // Esto previene bucles infinitos
      if (edad && edad !== data.edad) {
        updateData('edad', edad);
      }
    } else if (data.edad) {
      // Limpiar edad si se borra la fecha de nacimiento
      updateData('edad', '');
    }
  }, [data.fechaNacimiento, data.edad]); // Removido updateData de dependencias

  const handleRutChange = (e) => {
    const formattedRut = formatRut(e.target.value);
    updateData('rut', formattedRut);
  };

  const handleDateChange = (field, value) => {
    updateData(field, value);
  };

  return (
    <div className="tab-content">
      <KeyboardHelper compact={true} />
      
      <div className="form-section">
        <h2 className="section-title">Datos Personales del Estudiante</h2>
        
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Nombre Completo *</label>
            <input
              type="text"
              className="form-input"
              value={data.nombreCompleto}
              onChange={(e) => updateData('nombreCompleto', e.target.value)}
              placeholder="Ingrese nombre completo"
            />
          </div>

          <div className="form-group">
            <label className="form-label">RUT *</label>
            <input
              type="text"
              className="form-input"
              value={data.rut}
              onChange={handleRutChange}
              placeholder="12.345.678-9"
              maxLength="12"
            />
            {data.rut && !validateRut(data.rut) && (
              <span style={{ color: 'red', fontSize: '12px' }}>RUT inválido</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Fecha de Nacimiento *</label>
            <input
              type="date"
              className="form-input"
              value={data.fechaNacimiento}
              onChange={(e) => handleDateChange('fechaNacimiento', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Edad</label>
            <input
              type="text"
              className="form-input"
              value={data.edad}
              readOnly
              placeholder="Se calcula automáticamente"
              style={{ backgroundColor: '#f5f5f5' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Género *</label>
            <select
              className="form-select"
              value={data.genero}
              onChange={(e) => updateData('genero', e.target.value)}
            >
              <option value="">Seleccione...</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Nacionalidad *</label>
            <input
              type="text"
              className="form-input"
              value={data.nacionalidad}
              onChange={(e) => updateData('nacionalidad', e.target.value)}
              placeholder="Ej: Chilena"
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h2 className="section-title">Información Académica</h2>
        
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Establecimiento Educacional *</label>
            <input
              type="text"
              className="form-input"
              value={data.establecimiento}
              onChange={(e) => updateData('establecimiento', e.target.value)}
              placeholder="Nombre del colegio/escuela"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Curso/Nivel *</label>
            <select
              className="form-select"
              value={data.curso}
              onChange={(e) => updateData('curso', e.target.value)}
            >
              <option value="">Seleccione...</option>
              <option value="NT1">NT1 (Pre-Kínder)</option>
              <option value="NT2">NT2 (Kínder)</option>
              <option value="1° Básico">1° Básico</option>
              <option value="2° Básico">2° Básico</option>
              <option value="3° Básico">3° Básico</option>
              <option value="4° Básico">4° Básico</option>
              <option value="5° Básico">5° Básico</option>
              <option value="6° Básico">6° Básico</option>
              <option value="7° Básico">7° Básico</option>
              <option value="8° Básico">8° Básico</option>
              <option value="1° Medio">1° Medio</option>
              <option value="2° Medio">2° Medio</option>
              <option value="3° Medio">3° Medio</option>
              <option value="4° Medio">4° Medio</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Fecha de Evaluación *</label>
            <input
              type="date"
              className="form-input"
              value={data.fechaEvaluacion}
              onChange={(e) => updateData('fechaEvaluacion', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Repitencia *</label>
            <select
              className="form-select"
              value={data.repitencia || ''}
              onChange={(e) => updateData('repitencia', e.target.value)}
            >
              <option value="">Seleccione...</option>
              <option value="No">No</option>
              <option value="Sí">Sí</option>
            </select>
          </div>

          {data.repitencia === 'Sí' && (
            <div className="form-group">
              <label className="form-label">Curso(s) Repetido(s)</label>
              <input
                type="text"
                className="form-input"
                value={data.cursosRepetidos || ''}
                onChange={(e) => updateData('cursosRepetidos', e.target.value)}
                placeholder="Ej: 3° Básico"
              />
            </div>
          )}
        </div>
      </div>

      <div className="form-section">
        <h2 className="section-title">
          Información de Contacto 
          <span style={{ color: '#666', fontSize: '14px', fontWeight: 'normal', marginLeft: '10px' }}>
            (Opcional)
          </span>
        </h2>
        
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Dirección</label>
            <input
              type="text"
              className="form-input"
              value={data.direccion}
              onChange={(e) => updateData('direccion', e.target.value)}
              placeholder="Calle, número, comuna"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Teléfono</label>
            <input
              type="tel"
              className="form-input"
              value={data.telefono}
              onChange={(e) => updateData('telefono', e.target.value)}
              placeholder="+56 9 1234 5678"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={data.email}
              onChange={(e) => updateData('email', e.target.value)}
              placeholder="correo@ejemplo.com"
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h2 className="section-title">
          Datos del Apoderado
          <span style={{ color: '#666', fontSize: '14px', fontWeight: 'normal', marginLeft: '10px' }}>
            (Opcional)
          </span>
        </h2>
        
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Nombre del Apoderado</label>
            <input
              type="text"
              className="form-input"
              value={data.nombreApoderado}
              onChange={(e) => updateData('nombreApoderado', e.target.value)}
              placeholder="Nombre completo"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Teléfono del Apoderado</label>
            <input
              type="tel"
              className="form-input"
              value={data.telefonoApoderado}
              onChange={(e) => updateData('telefonoApoderado', e.target.value)}
              placeholder="+56 9 1234 5678"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Relación con el Estudiante</label>
            <select
              className="form-select"
              value={data.relacionApoderado}
              onChange={(e) => updateData('relacionApoderado', e.target.value)}
            >
              <option value="">Seleccione...</option>
              <option value="Padre">Padre</option>
              <option value="Madre">Madre</option>
              <option value="Abuelo/a">Abuelo/a</option>
              <option value="Tío/a">Tío/a</option>
              <option value="Tutor Legal">Tutor Legal</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
        </div>
      </div>

      <div className="alert alert-info">
        <strong>Nota:</strong> Los campos marcados con (*) son obligatorios. Las secciones "Información de Contacto" y "Datos del Apoderado" son opcionales.
      </div>
    </div>
  );
};

export default IdentificacionTab;

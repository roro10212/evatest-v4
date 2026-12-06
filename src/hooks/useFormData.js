import { useState, useEffect } from 'react';

// Los datos viven SOLO en este navegador (localStorage). No se envían a ningún servidor.
const CLAVE = 'evatest_datos_v1';

const crearVacio = () => ({
  // Datos de Identificación
  identificacion: {
    nombreCompleto: '',
    rut: '',
    fechaNacimiento: '',
    edad: '',
    genero: '',
    nacionalidad: '',
    establecimiento: '',
    curso: '',
    fechaEvaluacion: '',
    repitencia: '',
    cursosRepetidos: '',
    direccion: '',
    telefono: '',
    email: '',
    nombreApoderado: '',
    telefonoApoderado: '',
    relacionApoderado: ''
  },
  
  // Datos de Diagnóstico
  diagnostico: {
    // Fechas PIE
    fechaIngresoPIE: '',
    fechaEvaluacionDiagnostico: '',
    fechaInforme: '',
    fechaReevaluacion: '',
    // Tipo NEE y Diagnóstico
    tipoNEE: '',
    diagnosticoPrincipal: '',
    subCategoriaDiagnostico: '',
    // Información Clínica
    motivoConsulta: '',
    antecedentesRelevantes: '',
    tratamientosAnteriores: '',
    medicacionActual: '',
    observacionesGenerales: ''
  },
  
  // Datos del Profesional
  profesional: {
    nombreProfesional: '',
    rutProfesional: '',
    profesion: '',
    especialidad: '',
    registroProfesional: '',
    institucion: '',
    emailProfesional: '',
    telefonoProfesional: ''
  },
  
  // Datos de Resultados
  resultados: {
    nivelEvaluacion: '',
    resultadosEvaluacion: {}
  },
  
  // Datos de Pruebas Pedagógicas
  pruebasPedagogicas: {
    pruebasPedagogicasNivel: '',
    resultadosPruebasPedagogicas: {}
  }
});

const cargarGuardado = () => {
  const base = crearVacio();
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (g && typeof g === 'object') Object.keys(base).forEach((k) => { if (g[k] && typeof g[k] === 'object') base[k] = { ...base[k], ...g[k] }; });
  } catch (e) { /* datos dañados o sin acceso: se parte vacío */ }
  return base;
};

export const useFormData = () => {
  const [formData, setFormData] = useState(cargarGuardado);

  useEffect(() => {
    try { localStorage.setItem(CLAVE, JSON.stringify(formData)); } catch (e) { /* sin espacio o bloqueado */ }
  }, [formData]);

  const updateIdentificacion = (field, value) => {
    setFormData(prev => ({
      ...prev,
      identificacion: {
        ...prev.identificacion,
        [field]: value
      }
    }));
  };

  const updateDiagnostico = (field, value) => {
    setFormData(prev => ({
      ...prev,
      diagnostico: {
        ...prev.diagnostico,
        [field]: value
      }
    }));
  };

  const updateProfesional = (field, value) => {
    setFormData(prev => ({
      ...prev,
      profesional: {
        ...prev.profesional,
        [field]: value
      }
    }));
  };

  const updateResultados = (field, value) => {
    setFormData(prev => ({
      ...prev,
      resultados: {
        ...prev.resultados,
        [field]: value
      }
    }));
  };

  const updatePruebasPedagogicas = (field, value) => {
    setFormData(prev => ({
      ...prev,
      pruebasPedagogicas: {
        ...prev.pruebasPedagogicas,
        [field]: value
      }
    }));
  };

  const getAllData = () => formData;

  const resetAllData = () => {
    setFormData(crearVacio());
    try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
  };

  return {
    formData,
    updateIdentificacion,
    updateDiagnostico,
    updateProfesional,
    updateResultados,
    updatePruebasPedagogicas,
    getAllData,
    resetAllData
  };
};

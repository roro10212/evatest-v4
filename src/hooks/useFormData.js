import { useState } from 'react';

export const useFormData = () => {
  const [formData, setFormData] = useState({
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
    setFormData({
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
        direccion: '',
        telefono: '',
        email: '',
        nombreApoderado: '',
        telefonoApoderado: '',
        relacionApoderado: ''
      },
      diagnostico: {
        fechaIngresoPIE: '',
        fechaEvaluacionDiagnostico: '',
        fechaInforme: '',
        fechaReevaluacion: '',
        tipoNEE: '',
        diagnosticoPrincipal: '',
        subCategoriaDiagnostico: '',
        motivoConsulta: '',
        antecedentesRelevantes: '',
        tratamientosAnteriores: '',
        medicacionActual: '',
        observacionesGenerales: ''
      },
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
      resultados: {
        nivelEvaluacion: '',
        resultadosEvaluacion: {}
      },
      pruebasPedagogicas: {
        pruebasPedagogicasNivel: '',
        resultadosPruebasPedagogicas: {}
      }
    });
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

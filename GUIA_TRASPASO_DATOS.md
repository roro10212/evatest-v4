# 📤 GUÍA DE TRASPASO DE DATOS

## Objetivo

Esta versión de EVATEST 3.0 está diseñada para **capturar y preparar los datos básicos** (Identificación, Diagnóstico y Profesional) que posteriormente serán utilizados en las evaluaciones específicas por nivel educativo.

## 🔄 Cómo Funciona el Traspaso de Datos

### 1. Captura de Datos (Fase Actual)

Los datos se capturan en tres pestañas:
- **Identificación**: `formData.identificacion`
- **Diagnóstico**: `formData.diagnostico`
- **Profesional**: `formData.profesional`

### 2. Estructura de Datos

```javascript
{
  identificacion: {
    nombreCompleto: string,
    rut: string,
    fechaNacimiento: string,
    edad: string,
    genero: string,
    nacionalidad: string,
    establecimiento: string,
    curso: string,
    fechaEvaluacion: string,
    direccion: string,
    telefono: string,
    email: string,
    nombreApoderado: string,
    telefonoApoderado: string,
    relacionApoderado: string
  },
  diagnostico: {
    motivoConsulta: string,
    antecedentesRelevantes: string,
    diagnosticoPrevio: string,
    tratamientosAnteriores: string,
    medicacionActual: string,
    observacionesGenerales: string
  },
  profesional: {
    nombreProfesional: string,
    rutProfesional: string,
    profesion: string,
    especialidad: string,
    registroProfesional: string,
    institucion: string,
    emailProfesional: string,
    telefonoProfesional: string
  }
}
```

## 💾 Opciones de Traspaso

### Opción 1: LocalStorage (Recomendado para desarrollo)

Modifica la función `handleExportData` en `src/App.jsx`:

```javascript
const handleExportData = () => {
  const allData = getAllData();
  
  // Guardar en localStorage
  localStorage.setItem('evatest_datos_basicos', JSON.stringify(allData));
  
  // Redirigir a la fase de evaluación
  // window.location.href = '/evaluacion';
  
  alert('Datos guardados exitosamente. Listos para la siguiente fase.');
};
```

Para recuperar los datos en la siguiente fase:

```javascript
const datosBasicos = JSON.parse(localStorage.getItem('evatest_datos_basicos'));
```

### Opción 2: API REST

```javascript
const handleExportData = async () => {
  const allData = getAllData();
  
  try {
    const response = await fetch('https://tu-api.com/api/evaluaciones', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(allData)
    });
    
    const resultado = await response.json();
    
    // Guardar ID de la evaluación para referencia
    sessionStorage.setItem('evaluacion_id', resultado.id);
    
    // Redirigir a evaluación
    window.location.href = `/evaluacion/${resultado.id}`;
  } catch (error) {
    alert('Error al guardar los datos');
  }
};
```

### Opción 3: React Context (Para SPA)

1. Crear un Context global:

```javascript
// src/context/EvaluacionContext.jsx
import { createContext, useContext, useState } from 'react';

const EvaluacionContext = createContext();

export const EvaluacionProvider = ({ children }) => {
  const [datosBasicos, setDatosBasicos] = useState(null);
  
  return (
    <EvaluacionContext.Provider value={{ datosBasicos, setDatosBasicos }}>
      {children}
    </EvaluacionContext.Provider>
  );
};

export const useEvaluacion = () => useContext(EvaluacionContext);
```

2. Usar en App.jsx:

```javascript
const { setDatosBasicos } = useEvaluacion();

const handleExportData = () => {
  const allData = getAllData();
  setDatosBasicos(allData);
  // Navegar a la siguiente fase
};
```

### Opción 4: JSON Download (Para uso offline)

```javascript
const handleExportData = () => {
  const allData = getAllData();
  const dataStr = JSON.stringify(allData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `evatest_${allData.identificacion.nombreCompleto}_${new Date().toISOString()}.json`;
  link.click();
  
  URL.revokeObjectURL(url);
};
```

## 🔗 Integración con Fase de Evaluación

### Cuando desarrolles los módulos de evaluación:

1. **Al iniciar una evaluación**, recupera los datos básicos
2. **Pasa los datos como props** a los componentes de evaluación
3. **Combina** los datos básicos con los resultados de la evaluación
4. **Genera el informe** con toda la información completa

### Ejemplo de flujo:

```javascript
// En el componente de Evaluación
const EvaluacionComponent = () => {
  // Recuperar datos básicos
  const datosBasicos = JSON.parse(localStorage.getItem('evatest_datos_basicos'));
  
  // Estado para resultados de evaluación
  const [resultadosEvaluacion, setResultadosEvaluacion] = useState({});
  
  const generarInforme = () => {
    const informeCompleto = {
      ...datosBasicos,
      resultados: resultadosEvaluacion,
      fechaGeneracion: new Date().toISOString()
    };
    
    // Enviar a generación de documento Word/PDF
    generarDocumento(informeCompleto);
  };
  
  return (
    // Tu componente de evaluación
  );
};
```

## 🎯 Próximos Pasos Sugeridos

1. **Crear Módulo de Evaluaciones**
   - Un componente por nivel educativo (NT1, NT2, 1° Básico, etc.)
   - Cada uno recibe los `datosBasicos` como prop

2. **Sistema de Navegación**
   ```
   Datos Básicos → Selección de Nivel → Evaluación Específica → Resultados → Informe
   ```

3. **Persistencia de Datos**
   - Implementar guardado automático
   - Sistema de recuperación de sesión
   - Base de datos para historial

4. **Generación de Informes**
   - Integrar biblioteca para Word (docx)
   - Plantillas personalizables
   - Exportación a PDF

## 📋 Checklist de Implementación

- [ ] Decidir método de traspaso (localStorage/API/Context)
- [ ] Implementar función de exportación
- [ ] Crear módulo de selección de nivel
- [ ] Desarrollar componentes de evaluación por nivel
- [ ] Implementar generación de informes
- [ ] Agregar sistema de guardado automático
- [ ] Crear base de datos (opcional)

## 💡 Consejos

1. **Mantén la estructura de datos consistente** para facilitar el traspaso
2. **Valida los datos** antes de permitir el traspaso
3. **Implementa un sistema de backup** para no perder información
4. **Considera la privacidad** de los datos sensibles
5. **Documenta bien** el flujo de datos para futuros desarrollos

---

**Nota**: Esta guía está diseñada para ser flexible y adaptarse a diferentes arquitecturas de aplicación. Elige la opción que mejor se adapte a tus necesidades.

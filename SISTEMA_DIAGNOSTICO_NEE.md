# 📋 SISTEMA DE DIAGNÓSTICO NEE - EVATEST 3.0

## Actualización: Sistema de Necesidades Educativas Especiales

---

## 🎯 Cambios Implementados

Se ha actualizado la pestaña **"Diagnóstico"** para incluir:

1. **Fechas del Programa PIE** (4 fechas requeridas)
2. **Clasificación de NEE** (Permanentes y Transitorias)
3. **Diagnósticos específicos** según tipo de NEE
4. **Subcategorías** para diagnósticos que las requieren

---

## 📅 Fechas del Programa PIE

### Campos obligatorios:

1. **Fecha de Ingreso al Programa PIE**
   - Fecha en que el estudiante ingresó al PIE

2. **Fecha de Evaluación**
   - Fecha en que se realizó la evaluación diagnóstica

3. **Fecha de Informe**
   - Fecha de emisión del informe de evaluación

4. **Fecha de Reevaluación**
   - Fecha programada para la próxima reevaluación

---

## 🏥 Tipos de NEE

### 1. NEE Permanentes (NEEP)

Necesidades educativas que se mantienen durante toda la escolaridad.

#### Diagnósticos disponibles:

##### 🔹 Trastorno del Espectro Autista (TEA)
**Subcategorías:**
- Grado 1 (Requiere apoyo)
- Grado 2 (Requiere apoyo sustancial)
- Grado 3 (Requiere apoyo muy sustancial)

##### 🔹 Discapacidad Intelectual (DI)
**Subcategorías:**
- Leve
- Moderado
- Severo
- Profundo

##### 🔹 Multidéficit
Síndromes como diagnóstico de base (sin subcategorías)

##### 🔹 Discapacidad Visual
Sin subcategorías específicas

##### 🔹 Discapacidad Auditiva
Sin subcategorías específicas

---

### 2. NEE Transitorias (NEET)

Necesidades educativas que pueden revertirse con apoyo adecuado.

#### Diagnósticos disponibles:

##### 🔹 Trastorno de Déficit Atencional (TDA/TDA-H)
**Subcategorías:**
- Con Hiperactividad
- Sin Hiperactividad

##### 🔹 Funcionamiento Intelectual Limítrofe (FIL)
**No presenta subcategorías**
(Nota: Se muestra mensaje informativo al seleccionar)

##### 🔹 Dificultad Específica del Aprendizaje (DEA)
**Subcategorías:**
- Lectura y Escritura
- Lectura y Cálculo

##### 🔹 Trastorno Específico del Lenguaje (TEL)
**Subcategorías:**
- Expresivo
- Mixto

---

## 🔄 Flujo de Selección

```
1. Seleccionar Tipo de NEE
   ├─ Permanentes (NEEP)
   │  └─ Mostrar diagnósticos permanentes
   │     └─ Si aplica, mostrar subcategorías
   │
   └─ Transitorias (NEET)
      └─ Mostrar diagnósticos transitorios
         └─ Si aplica, mostrar subcategorías
```

### Ejemplo de uso:

**Paso 1:** Seleccionar tipo NEE
```
Tipo de NEE: Transitorias (NEET)
```

**Paso 2:** Seleccionar diagnóstico
```
Diagnóstico Principal: Trastorno Específico del Lenguaje (TEL)
```

**Paso 3:** Seleccionar subcategoría (si aplica)
```
Subcategoría: Mixto
```

---

## 📊 Estructura de Datos Generada

```javascript
diagnostico: {
  // Fechas PIE
  fechaIngresoPIE: '2024-03-01',
  fechaEvaluacionDiagnostico: '2024-03-15',
  fechaInforme: '2024-03-20',
  fechaReevaluacion: '2025-03-15',
  
  // Clasificación NEE
  tipoNEE: 'transitorias',
  diagnosticoPrincipal: 'Trastorno Específico del Lenguaje (TEL)',
  subCategoriaDiagnostico: 'Mixto',
  
  // Información clínica
  motivoConsulta: '...',
  antecedentesRelevantes: '...',
  tratamientosAnteriores: '...',
  medicacionActual: '...',
  observacionesGenerales: '...'
}
```

---

## ✅ Validaciones Implementadas

### Campos Obligatorios:
- ✓ Las 4 fechas del PIE
- ✓ Tipo de NEE
- ✓ Diagnóstico Principal
- ✓ Subcategoría (cuando aplique)
- ✓ Motivo de Consulta
- ✓ Antecedentes Relevantes

### Validaciones Condicionales:
- Si se selecciona **FIL**, no se solicita subcategoría
- Al cambiar el **Tipo de NEE**, se resetea el diagnóstico
- Al cambiar el **Diagnóstico**, se resetea la subcategoría

---

## 🎨 Interfaz de Usuario

### Secciones Visuales:

1. **Fechas del Programa PIE**
   - Grid de 4 campos de fecha
   - Formato: calendario HTML5

2. **Necesidades Educativas Especiales**
   - Selector de tipo de NEE
   - Selector de diagnóstico (cambia según tipo)
   - Selector de subcategoría (si aplica)
   - Mensaje informativo para FIL

3. **Información Clínica Complementaria**
   - Campos de texto para información cualitativa
   - Mismos campos que la versión anterior

---

## 📝 Guía de Uso

### Para el Profesional Evaluador:

1. **Complete las fechas PIE** en orden cronológico
   
2. **Seleccione el tipo de NEE:**
   - ¿Es una necesidad permanente o transitoria?
   
3. **Elija el diagnóstico principal:**
   - Aparecerán solo los diagnósticos del tipo seleccionado
   
4. **Seleccione la subcategoría** (si aplica):
   - Algunos diagnósticos requieren especificar grado o tipo
   - FIL no requiere subcategoría
   
5. **Complete la información clínica:**
   - Motivo de consulta
   - Antecedentes relevantes
   - Tratamientos previos
   - Medicación actual
   - Observaciones

---

## 🔍 Casos Especiales

### Funcionamiento Intelectual Limítrofe (FIL)

```
Cuando se selecciona FIL:
- NO se muestra selector de subcategoría
- Aparece mensaje: "El diagnóstico FIL no presenta subcategorías"
- Se puede continuar sin seleccionar subcategoría
```

### Cambio de Diagnóstico

```
Si el usuario cambia de diagnóstico:
- Se limpia automáticamente la subcategoría seleccionada
- Aparecen las nuevas opciones de subcategoría (si aplican)
- Previene inconsistencias en los datos
```

---

## 💾 Exportación de Datos

Los datos se exportan con la siguiente estructura:

```json
{
  "diagnostico": {
    "fechaIngresoPIE": "2024-03-01",
    "fechaEvaluacionDiagnostico": "2024-03-15",
    "fechaInforme": "2024-03-20",
    "fechaReevaluacion": "2025-03-15",
    "tipoNEE": "transitorias",
    "diagnosticoPrincipal": "Trastorno Específico del Lenguaje (TEL)",
    "subCategoriaDiagnostico": "Mixto",
    "motivoConsulta": "Dificultades en expresión oral...",
    "antecedentesRelevantes": "Desarrollo normal hasta...",
    "tratamientosAnteriores": "Fonoaudiología 6 meses...",
    "medicacionActual": "No utiliza",
    "observacionesGenerales": "Estudiante colaborador..."
  }
}
```

---

## 🔗 Integración con Informes

Esta estructura de datos permite generar automáticamente:

1. **Identificación del tipo de NEE** en el informe
2. **Diagnóstico específico** con subcategoría
3. **Fechas de seguimiento** del PIE
4. **Información clínica** contextualizada
5. **Recomendaciones** según tipo de NEE

---

## 📚 Referencias Normativas

### Decreto 170/2009
Regula los requisitos, instrumentos y pruebas diagnósticas para estudiantes con NEE.

### Tipos de NEE según normativa:
- **Permanentes (NEEP):** Discapacidades que persisten durante toda la vida escolar
- **Transitorias (NEET):** Dificultades que pueden superarse con apoyo temporal

---

## ⚠️ Notas Importantes

1. **Todos los campos marcados con (*) son obligatorios**
2. **Las fechas deben ser coherentes** (evaluación antes del informe, etc.)
3. **El diagnóstico debe coincidir** con los resultados de la evaluación
4. **La subcategoría es fundamental** para la planificación de apoyos

---

## 🆘 Solución de Problemas

### No aparecen diagnósticos
→ Asegúrese de haber seleccionado primero el Tipo de NEE

### No aparece selector de subcategoría
→ El diagnóstico seleccionado no tiene subcategorías (ej: FIL)

### Se borró mi selección al cambiar
→ Esto es normal, previene inconsistencias en los datos

---

## 📊 Compatibilidad

- ✅ Compatible con normativa PIE vigente
- ✅ Basado en Decreto 170/2009
- ✅ Actualizado según Manual de Apoyo PIE
- ✅ Coherente con formularios MINEDUC

---

**Última actualización:** Octubre 2024  
**Versión:** 3.0.1

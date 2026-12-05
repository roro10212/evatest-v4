# EVATEST 3.0

Sistema de Evaluación Integral de Aprendizajes - Versión React

**Versión:** 3.0.1  
**Última actualización:** Octubre 2024

## 📋 Descripción

EVATEST 3.0 es una aplicación web moderna desarrollada en React para la gestión y registro de evaluaciones psicopedagógicas integrales. Esta versión se enfoca en el **llenado de datos básicos** hasta la sección Profesional, preparando los datos para su posterior traspaso a las evaluaciones específicas.

## ✨ Características

- **Interfaz Moderna y Responsiva**: Diseño limpio y profesional adaptado a diferentes dispositivos
- **Tres Secciones Principales**:
  - 📝 **Identificación**: Datos personales y académicos del estudiante
  - 🏥 **Diagnóstico**: Sistema actualizado de NEE (Permanentes y Transitorias), fechas PIE e información clínica
  - 👨‍⚕️ **Profesional**: Datos del evaluador y su institución

- **Sistema de Diagnóstico NEE Actualizado**:
  - Clasificación por tipo: Permanentes (NEEP) y Transitorias (NEET)
  - Diagnósticos específicos según normativa PIE
  - Subcategorías detalladas (grados, tipos, niveles)
  - 4 fechas de seguimiento del Programa PIE

- **Validaciones en Tiempo Real**:
  - Validación de RUT chileno
  - Cálculo automático de edad
  - Validación de emails
  - Campos obligatorios marcados

- **Gestión de Estado**: Sistema robusto de manejo de datos con React hooks
- **Preparado para Exportación**: Los datos quedan listos para ser traspasados a la siguiente fase

## 🚀 Instalación

### Prerrequisitos

- Node.js (versión 16 o superior)
- npm o yarn

### Pasos de Instalación

1. **Clonar o descargar el proyecto**
   ```bash
   cd evatest3.0
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Ejecutar en modo desarrollo**
   ```bash
   npm run dev
   ```

4. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## 📁 Estructura del Proyecto

```
evatest3.0/
├── src/
│   ├── components/
│   │   ├── IdentificacionTab.jsx    # Pestaña de identificación
│   │   ├── DiagnosticoTab.jsx       # Pestaña de diagnóstico
│   │   └── ProfesionalTab.jsx       # Pestaña de profesional
│   ├── hooks/
│   │   └── useFormData.js           # Hook personalizado para manejo de datos
│   ├── utils/
│   │   └── helpers.js               # Funciones auxiliares y validaciones
│   ├── styles/
│   │   └── App.css                  # Estilos globales
│   ├── App.jsx                      # Componente principal
│   └── main.jsx                     # Punto de entrada
├── public/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🎯 Uso

### Navegación

1. **Pestaña Identificación**: Complete todos los datos personales del estudiante
   - Nombre completo
   - RUT (se valida automáticamente)
   - Fecha de nacimiento (calcula edad automática)
   - Información académica y de contacto
   - Datos del apoderado

2. **Pestaña Diagnóstico**: Ingrese información clínica relevante
   - Motivo de consulta
   - Antecedentes médicos y familiares
   - Diagnósticos previos
   - Tratamientos y medicación actual

3. **Pestaña Profesional**: Complete sus datos como evaluador
   - Información profesional
   - RUT y registro profesional
   - Datos de contacto
   - Institución donde trabaja

### Guardar Datos

Al completar las tres secciones, presione el botón **"Guardar y Continuar"** para:
- Validar que todos los datos obligatorios estén completos
- Guardar los datos en el sistema
- Preparar la información para la siguiente fase de evaluación

### Limpiar Datos

Si necesita comenzar de nuevo, use el botón **"Limpiar Todo"** (se solicitará confirmación).

## 🔧 Características Técnicas

### Validaciones Implementadas

- **RUT Chileno**: Validación completa con dígito verificador
- **Email**: Formato estándar de correo electrónico
- **Edad**: Cálculo automático basado en fecha de nacimiento
- **Campos Obligatorios**: Marcados con (*) y validados antes de continuar

### Funciones Auxiliares

```javascript
// Formatear RUT
formatRut(rut) // "12345678-9" → "12.345.678-9"

// Validar RUT
validateRut(rut) // true/false

// Calcular edad
calculateAge(fechaNacimiento) // Retorna edad en años

// Validar email
validateEmail(email) // true/false
```

## 🎨 Personalización

### Colores

Los colores principales se pueden modificar en `src/styles/App.css`:

```css
:root {
  --primary-color: #2196F3;
  --primary-dark: #1976D2;
  --success-color: #4CAF50;
  --warning-color: #FF9800;
  --error-color: #F44336;
}
```

## 📊 Próximos Pasos

Esta versión está diseñada para ser la **Fase 1** del sistema completo. Los próximos desarrollos incluirán:

1. **Fase 2**: Módulo de evaluaciones por nivel educativo
2. **Fase 3**: Generación automática de informes en Word/PDF
3. **Fase 4**: Sistema de almacenamiento y gestión de evaluaciones
4. **Fase 5**: Análisis estadístico y gráficos de resultados

## 🛠️ Construcción para Producción

```bash
npm run build
```

Esto generará una carpeta `dist/` con los archivos optimizados para producción.

## 🐛 Solución de Problemas

### Error: "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Puerto 3000 en uso
Edite `vite.config.js` y cambie el puerto:
```javascript
server: {
  port: 3001 // O cualquier otro puerto disponible
}
```

## 📝 Notas de Desarrollo

- Los datos se mantienen en memoria durante la sesión
- En modo desarrollo, se muestra una vista previa JSON de los datos
- Todos los campos obligatorios están marcados con (*)
- Las validaciones se ejecutan en tiempo real

## 👨‍💻 Desarrollador

**Rodrigo Peñaloza Flores**

## 📄 Licencia

Este proyecto es parte del sistema EVATEST y está protegido por derechos de autor.

---

**Versión**: 3.0.0  
**Última actualización**: Octubre 2024

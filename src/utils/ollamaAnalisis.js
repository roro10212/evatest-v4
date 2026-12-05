// src/utils/ollamaAnalisis.js
// Integración con Ollama para generar análisis con IA

const OLLAMA_URL = 'http://localhost:11434/api/generate';

/**
 * Verifica si Ollama está disponible
 */
export const verificarOllama = async () => {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    if (response.ok) {
      const data = await response.json();
      return {
        disponible: true,
        modelos: data.models || []
      };
    }
    return { disponible: false, modelos: [] };
  } catch (error) {
    return { disponible: false, modelos: [] };
  }
};

/**
 * Genera análisis psicopedagógico usando Ollama
 */
export const generarAnalisisConOllama = async (tarea, puntajeObtenido, puntajeTotal, nivelEducativo) => {
  const porcentaje = ((puntajeObtenido / puntajeTotal) * 100).toFixed(1);
  
  let nivelLogro;
  if (porcentaje >= 80) nivelLogro = 'LOGRADO';
  else if (porcentaje >= 50) nivelLogro = 'MEDIANAMENTE LOGRADO';
  else nivelLogro = 'POR LOGRAR';

  const prompt = `Eres un psicopedagogo experto generando un informe de evaluación psicopedagógica.

TAREA EVALUADA: ${tarea}
NIVEL EDUCATIVO: ${nivelEducativo}
PUNTAJE: ${puntajeObtenido}/${puntajeTotal} (${porcentaje}%)
NIVEL DE LOGRO: ${nivelLogro}

Genera un análisis profesional estructurado en las siguientes secciones:

1. DESCRIPCIÓN GENERAL (2-3 líneas)
Describe el desempeño general del estudiante en esta tarea específica.

2. CARACTERÍSTICAS OBSERVADAS (4-6 puntos)
Lista características concretas del desempeño observado. Cada punto debe ser específico y observable.

3. PERFIL DEL ESTUDIANTE (2-3 líneas)
Describe el perfil general del estudiante según este nivel de desempeño.

4. IMPLICACIONES PARA EL APRENDIZAJE (2-3 líneas)
Explica qué significa este desempeño para el aprendizaje académico del estudiante.

5. ACCIONES PEDAGÓGICAS RECOMENDADAS (4-6 puntos)
Lista acciones concretas, específicas y aplicables que el docente o familia pueden implementar.

IMPORTANTE:
- Usa lenguaje profesional pero claro
- Sé específico y concreto, no genérico
- Las recomendaciones deben ser prácticas y aplicables
- Adapta el análisis al nivel educativo del estudiante
- No uses markdown, usa texto plano con formato simple`;

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3.2:3b', // Puedes cambiar el modelo
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7, // Creatividad moderada
          top_p: 0.9,
          max_tokens: 800
        }
      })
    });

    if (!response.ok) {
      throw new Error('Error al comunicarse con Ollama');
    }

    const data = await response.json();
    return procesarRespuestaOllama(data.response);
    
  } catch (error) {
    console.error('Error generando análisis con Ollama:', error);
    return null;
  }
};

/**
 * Procesa la respuesta de Ollama y la estructura
 */
const procesarRespuestaOllama = (textoIA) => {
  // Parsear el texto generado por la IA
  const secciones = {
    descripcion: '',
    caracteristicas: [],
    perfil: '',
    implicaciones: '',
    acciones: []
  };

  try {
    // Extraer descripción general
    const descripcionMatch = textoIA.match(/DESCRIPCIÓN GENERAL[:\n]+(.*?)(?=CARACTERÍSTICAS|$)/is);
    if (descripcionMatch) {
      secciones.descripcion = descripcionMatch[1].trim().replace(/^[-•]\s*/gm, '');
    }

    // Extraer características
    const caracteristicasMatch = textoIA.match(/CARACTERÍSTICAS OBSERVADAS[:\n]+(.*?)(?=PERFIL|$)/is);
    if (caracteristicasMatch) {
      const texto = caracteristicasMatch[1];
      secciones.caracteristicas = texto
        .split(/\n/)
        .map(line => line.trim().replace(/^[-•\d.)\s]+/, ''))
        .filter(line => line.length > 20)
        .slice(0, 6);
    }

    // Extraer perfil
    const perfilMatch = textoIA.match(/PERFIL DEL ESTUDIANTE[:\n]+(.*?)(?=IMPLICACIONES|$)/is);
    if (perfilMatch) {
      secciones.perfil = perfilMatch[1].trim().replace(/^[-•]\s*/gm, '');
    }

    // Extraer implicaciones
    const implicacionesMatch = textoIA.match(/IMPLICACIONES[:\n]+(.*?)(?=ACCIONES|$)/is);
    if (implicacionesMatch) {
      secciones.implicaciones = implicacionesMatch[1].trim().replace(/^[-•]\s*/gm, '');
    }

    // Extraer acciones
    const accionesMatch = textoIA.match(/ACCIONES[:\n]+(.*?)$/is);
    if (accionesMatch) {
      const texto = accionesMatch[1];
      secciones.acciones = texto
        .split(/\n/)
        .map(line => line.trim().replace(/^[-•\d.)\s]+/, ''))
        .filter(line => line.length > 20)
        .slice(0, 6);
    }

  } catch (error) {
    console.error('Error procesando respuesta:', error);
  }

  return secciones;
};

/**
 * Genera análisis con streaming (para mostrar progreso)
 */
export const generarAnalisisConStreamOllama = async (tarea, puntajeObtenido, puntajeTotal, nivelEducativo, onChunk) => {
  const porcentaje = ((puntajeObtenido / puntajeTotal) * 100).toFixed(1);
  
  let nivelLogro;
  if (porcentaje >= 80) nivelLogro = 'LOGRADO';
  else if (porcentaje >= 50) nivelLogro = 'MEDIANAMENTE LOGRADO';
  else nivelLogro = 'POR LOGRAR';

  const prompt = `Eres un psicopedagogo experto. Genera análisis profesional para:

TAREA: ${tarea}
NIVEL: ${nivelEducativo}
PUNTAJE: ${puntajeObtenido}/${puntajeTotal} (${porcentaje}%)
LOGRO: ${nivelLogro}

Estructura requerida:
1. DESCRIPCIÓN GENERAL
2. CARACTERÍSTICAS OBSERVADAS (4-6 puntos)
3. PERFIL DEL ESTUDIANTE
4. IMPLICACIONES PEDAGÓGICAS
5. ACCIONES RECOMENDADAS (4-6 puntos)

Sé específico, profesional y concreto.`;

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3.2:3b',
        prompt: prompt,
        stream: true, // Habilitar streaming
        options: {
          temperature: 0.7,
          top_p: 0.9,
        }
      })
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let textoCompleto = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim());

      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) {
            textoCompleto += json.response;
            if (onChunk) onChunk(json.response); // Callback para actualizar UI
          }
        } catch (e) {
          // Ignorar líneas que no sean JSON válido
        }
      }
    }

    return procesarRespuestaOllama(textoCompleto);
    
  } catch (error) {
    console.error('Error en streaming:', error);
    return null;
  }
};

export default {
  verificarOllama,
  generarAnalisisConOllama,
  generarAnalisisConStreamOllama
};

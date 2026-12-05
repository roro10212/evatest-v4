// ANÁLISIS CUALITATIVOS POR TAREA - TODOS LOS NIVELES
// Cada tarea tiene 3 niveles de análisis basados en porcentaje de logro

const ANALISIS_POR_TAREA = {
  
  // ==========================================================================
  // TAREAS ÁREA COGNITIVA
  // ==========================================================================
  
  'Memoria y Atención': {
    logrado: {
      descripcion: 'Demuestra excelente capacidad de memoria visual de corto plazo y atención sostenida durante todo el ejercicio.',
      caracteristicas: [
        'Alta concentración y persistencia en tareas largas',
        'Retiene información visual y verbal eficientemente',
        'Utiliza estrategias efectivas de memorización',
        'Mínimos errores de transposición entre símbolos',
        'Mantiene atención selectiva sin distractibilidad'
      ],
      implicaciones: 'Puede abordar tareas académicas complejas que requieren mantener múltiples informaciones simultáneamente. Está preparado para textos extensos y problemas de múltiples pasos.',
      acciones: [
        'Proporcionar actividades de complejidad creciente que desafíen estas habilidades',
        'Asignar roles de liderazgo en actividades grupales',
        'Introducir ejercicios de memoria a largo plazo'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Evidencia capacidad de memoria y atención aceptable pero inconsistente, completando aproximadamente 60-80% correctamente.',
      caracteristicas: [
        'Pérdida gradual de información memorizada conforme avanza',
        'Confusión entre elementos visualmente similares',
        'Necesidad de consultar repetidamente referencias',
        'Dificultad para mantener concentración en tareas extensas',
        'Estrategias de memorización emergentes pero no consolidadas'
      ],
      implicaciones: 'Puede realizar tareas académicas estándar pero puede experimentar fatiga en actividades prolongadas. Requiere segmentación de tareas complejas.',
      acciones: [
        'Implementar sesiones diarias de 15-20 minutos con ejercicios específicos',
        'Utilizar juegos de diferencias, memory, rompecabezas graduales',
        'Enseñar estrategias explícitas de organización visual',
        'Reducir distractores ambientales durante estudio'
      ]
    },
    por_lograr: {
      descripcion: 'Muestra dificultades significativas en procesos de memoria de trabajo y atención selectiva, completando menos del 60% correctamente.',
      caracteristicas: [
        'Incapacidad para retener más de 3-4 elementos simultáneamente',
        'Errores sistemáticos y patrones de confusión persistentes',
        'Desorganización en el rastreo visual',
        'Fatiga rápida y frustración ante tareas que requieren concentración',
        'Posible déficit atencional subyacente'
      ],
      implicaciones: 'Dificultad severa para seguir instrucciones complejas y completar tareas académicas estándar. Requiere adaptaciones significativas.',
      acciones: [
        'Derivar a evaluación neuropsicológica especializada',
        'Diseñar plan de intervención individualizado con objetivos medibles',
        'Utilizar material concreto y multisensorial',
        'Reducir cantidad de estímulos por presentación',
        'Enseñar técnicas de automonitoreo atencional',
        'Implementar estrategias en casa coordinadamente con familia'
      ]
    }
  },

  'Razonamiento Lógico': {
    logrado: {
      descripcion: 'Demuestra razonamiento deductivo sistemático e integración efectiva de múltiples premisas para resolver problemas lógicos complejos.',
      caracteristicas: [
        'Identifica patrones secuenciales y relaciones lógicas',
        'Comprende conceptos abstractos y los aplica',
        'Descarta opciones mediante exclusión lógica',
        'Pensamiento flexible y analítico',
        'Capacidad para transferir patrones a nuevas situaciones'
      ],
      implicaciones: 'Preparado para matemática avanzada y resolución de problemas complejos. Puede abordar contenidos abstractos con éxito.',
      acciones: [
        'Proporcionar problemas de mayor complejidad y pasos múltiples',
        'Introducir acertijos lógicos y juegos de estrategia avanzados',
        'Fomentar rol de tutor para modelar razonamiento a compañeros'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Evidencia razonamiento lógico presente pero con inconsistencias, identificando aproximadamente 60-75% de soluciones correctas.',
      caracteristicas: [
        'Identifica patrones simples pero falla en complejos',
        'Dificultad para mantener múltiples condiciones simultáneamente',
        'Pensamiento categorial emergente',
        'Puede requerir apoyo visual o concreto',
        'Errores por lectura superficial o análisis incompleto'
      ],
      implicaciones: 'Puede seguir razonamiento rutinario pero enfrenta desafíos con abstracciones. Necesita andamiaje en problemas no familiares.',
      acciones: [
        'Enseñanza explícita de estrategias de resolución paso a paso',
        'Utilizar organizadores gráficos para visualizar relaciones',
        'Práctica con problemas graduados en complejidad',
        'Modelamiento del proceso de pensamiento por el docente'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades en razonamiento silogístico y pensamiento abstracto, con menos de 50% de respuestas correctas.',
      caracteristicas: [
        'Pensamiento concreto sin integración lógica',
        'Dificultad para identificar relaciones conceptuales',
        'No comprende patrones o secuencias',
        'Respuestas impulsivas sin análisis',
        'Confusión con conceptos de categorización'
      ],
      implicaciones: 'Limitación severa para matemática abstracta y resolución de problemas. Requiere instrucción intensiva en fundamentos.',
      acciones: [
        'Trabajar con material concreto y experiencias directas',
        'Clasificaciones y categorizaciones como prerequisito',
        'Comenzar con relaciones muy concretas y visuales',
        'Verbalización guiada de relaciones en entorno cotidiano',
        'Evaluación especializada para descartar déficit cognitivo'
      ]
    }
  },

  'Reflexividad': {
    logrado: {
      descripcion: 'Demuestra control cognitivo maduro, planificando y verificando sistemáticamente antes de actuar o responder.',
      caracteristicas: [
        'Analiza todas las opciones antes de decidir',
        'Identifica errores y autocorrige espontáneamente',
        'Tolera incertidumbre sin impulsividad',
        'Utiliza estrategias de verificación',
        'Pensamiento metacognitivo desarrollado'
      ],
      implicaciones: 'Ejecuta tareas con precisión y pocos errores. Puede trabajar de forma autónoma con mínima supervisión.',
      acciones: [
        'Proporcionar problemas que requieran múltiples pasos de planificación',
        'Fomentar rol de modelador de estrategias reflexivas',
        'Introducir actividades de programación o juegos de estrategia avanzados'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Muestra reflexividad emergente pero con inconsistencias, presentando impulsividad ocasional especialmente bajo presión.',
      caracteristicas: [
        'Planifica en tareas familiares pero no en novedosas',
        'Requiere recordatorios para verificar',
        'Comete errores evitables por apresuramiento',
        'Mejora con tiempo adicional',
        'Estrategias de autocontrol en desarrollo'
      ],
      implicaciones: 'Desempeño variable según demandas de la tarea. Errores afectan calidad del trabajo pero no aprendizaje fundamental.',
      acciones: [
        'Implementar técnica de "pensar en voz alta" antes de responder',
        'Utilizar autoinstrucciones verbales: "Observo-Pienso-Respondo"',
        'Establecer rutina de "revisión antes de entregar"',
        'Reforzar positivamente conductas de verificación'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta impulsividad significativa con respuestas apresuradas sin análisis ni verificación, actuando sin reflexión previa.',
      caracteristicas: [
        'Responde inmediatamente sin observar completamente',
        'No identifica ni corrige errores evidentes',
        'Intolerancia a la espera o demora',
        'Patrón de "ensayo-error" sin aprendizaje',
        'Posible déficit en funciones ejecutivas'
      ],
      implicaciones: 'Errores frecuentes y evitables afectan severamente el rendimiento. Dificultad para aprender de experiencias.',
      acciones: [
        'Enseñar explícitamente estrategia por pasos (PARE: Plantear-Analizar-Resolver-Evaluar)',
        'Técnicas de modelamiento cognitivo con adulto verbalizando proceso',
        'Sistema de refuerzo que favorezca respuestas reflexivas vs impulsivas',
        'Ejercicios de "stop" motor (detener movimiento ante señal)',
        'Coordinación con familia para implementar autocontrol en casa'
      ]
    }
  },

  // ==========================================================================
  // TAREAS ÁREA LENGUAJE
  // ==========================================================================

  'Comprensión Lectora': {
    logrado: {
      descripcion: 'Demuestra comprensión profunda en los tres niveles: literal (información explícita), inferencial (significados implícitos) y crítica (propósito y valoración).',
      caracteristicas: [
        'Identifica información explícita sin dificultad',
        'Realiza inferencias contextuales acertadas',
        'Comprende propósito comunicativo del autor',
        'Integra información de múltiples partes del texto',
        'Vocabulario receptivo amplio y preciso'
      ],
      implicaciones: 'Puede acceder a textos académicos complejos. La lectura es herramienta efectiva de aprendizaje autónomo.',
      acciones: [
        'Proporcionar textos de mayor complejidad y géneros diversos',
        'Trabajar comprensión crítica y evaluativa',
        'Fomentar lectura independiente extensiva',
        'Introducir análisis literario y comparación de textos'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Logra comprensión literal adecuada pero muestra inconsistencia en inferencias y comprensión profunda, respondiendo correctamente 60-75% de preguntas complejas.',
      caracteristicas: [
        'Comprende información explícita sin problema',
        'Inconsistencia en inferencias y deducciones',
        'Puede confundir detalles secundarios',
        'Vocabulario suficiente pero con limitaciones',
        'Requiere releer para preguntas complejas'
      ],
      implicaciones: 'Comprende textos escolares básicos pero tiene dificultad con textos académicos densos. Necesita apoyo para lecturas complejas.',
      acciones: [
        'Lectura guiada con enseñanza explícita de estrategias',
        'Trabajar vocabulario clave antes de leer',
        'Organizadores gráficos para estructura textual',
        'Preguntas de distintos niveles durante y después de lectura',
        'Relectura con diferentes propósitos'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades severas incluso para extraer información explícita, con comprensión superficial y fragmentada, respondiendo menos del 50% correctamente.',
      caracteristicas: [
        'No extrae información explícita consistentemente',
        'Ausencia de inferencias',
        'Vocabulario muy limitado',
        'No distingue ideas principales de secundarias',
        'Posible dificultad en decodificación que afecta comprensión'
      ],
      implicaciones: 'Barrera crítica para aprendizaje. No puede acceder al currículo mediante lectura independiente.',
      acciones: [
        'Evaluación especializada para descartar trastorno de lectura',
        'Intervención intensiva en decodificación si hay dificultades de fluidez',
        'Programa sistemático de desarrollo de vocabulario',
        'Textos muy breves con vocabulario controlado',
        'Apoyo visual constante (imágenes, organizadores)',
        'Estrategias explícitas previas a lectura'
      ]
    }
  },

  'Velocidad Lectora (PPM)': {
    muy_rapida: {
      descripcion: 'Velocidad excepcional que supera significativamente el promedio, facilitando procesamiento eficiente de grandes volúmenes.',
      caracteristicas: [
        'Lee significativamente más rápido que promedio del nivel',
        'Mantiene comprensión adecuada a pesar de velocidad',
        'Procesa información sin esfuerzo aparente',
        'Puede leer textos extensos sin fatiga'
      ],
      implicaciones: 'Ventaja académica significativa. Puede acceder a investigación y lecturas complementarias sin carga excesiva.',
      acciones: [
        'Mantener práctica lectora con textos de interés',
        'Enfatizar comprensión profunda más que velocidad',
        'Lectura silenciosa independiente extensiva'
      ]
    },
    rapida: {
      descripcion: 'Velocidad sobre el promedio que permite lectura eficiente y productiva sin sacrificar comprensión.',
      caracteristicas: [
        'Velocidad superior al promedio del nivel',
        'Equilibrio adecuado entre velocidad y comprensión',
        'Completa lecturas asignadas en tiempo razonable',
        'No experimenta fatiga excesiva'
      ],
      implicaciones: 'Desempeño académico apropiado. Puede manejar carga lectora estándar sin dificultad.',
      acciones: [
        'Continuar lectura recreativa diaria (30 minutos)',
        'Explorar diversos géneros literarios',
        'Practicar lectura de textos académicos complejos'
      ]
    },
    medio_alta: {
      descripcion: 'Velocidad adecuada y funcional para el nivel, permitiendo desempeño académico apropiado aunque puede experimentar cansancio en lecturas muy extensas.',
      caracteristicas: [
        'Velocidad dentro del rango esperado',
        'Permite completar tareas en tiempos apropiados',
        'Puede experimentar cansancio en textos muy largos',
        'Balance razonable entre velocidad y comprensión'
      ],
      implicaciones: 'Desempeño académico apropiado. Puede requerir tiempo adicional para materiales particularmente extensos.',
      acciones: [
        'Mantener lectura diaria regular (20-30 minutos)',
        'Practicar con textos de dificultad graduada',
        'Ejercicios de rastreo visual para mejorar fluidez'
      ]
    },
    medio_baja: {
      descripcion: 'Velocidad bajo el promedio que puede generar fatiga en lecturas extensas y limitar capacidad de abordar grandes volúmenes.',
      caracteristicas: [
        'Velocidad inferior al promedio del nivel',
        'Lecturas extensas generan fatiga significativa',
        'Requiere más tiempo que pares para completar',
        'Dificultad para abordar materiales complementarios',
        'La lentitud puede afectar motivación'
      ],
      implicaciones: 'Desventaja en asignaturas con alta demanda lectora. Trabajos de investigación resultan particularmente demandantes.',
      acciones: [
        'Incrementar práctica diaria de lectura (30 minutos mínimo)',
        'Ejercicios de lectura cronometrada con progresión gradual',
        'Técnicas para reducir subvocalización',
        'Lectura repetida de textos para ganar automaticidad',
        'Considerar adaptaciones: más tiempo en evaluaciones'
      ]
    },
    lenta: {
      descripcion: 'Velocidad significativamente bajo promedio que limita acceso efectivo a contenidos escritos y puede afectar rendimiento general.',
      caracteristicas: [
        'Velocidad muy por debajo del esperado',
        'Lecturas cortas ya generan fatiga considerable',
        'Requiere tiempo significativamente mayor',
        'Dificultad severa para lecturas extensas',
        'Impacto negativo en todas las asignaturas'
      ],
      implicaciones: 'Limitación severa para acceso a contenidos académicos. Requiere adaptaciones significativas y apoyo constante.',
      acciones: [
        'Intervención sistemática con especialista en lectura',
        'Práctica guiada diaria intensiva (30-40 minutos)',
        'Ejercicios específicos de rastreo visual',
        'Lectura repetida para desarrollar automatización',
        'Evaluación para descartar dificultades específicas',
        'Adaptaciones curriculares: más tiempo, formato oral alternativo',
        'Uso de audiolibros como complemento'
      ]
    },
    muy_lenta: {
      descripcion: 'Velocidad críticamente baja que impacta severamente el rendimiento académico y limita muy significativamente acceso a contenidos escritos.',
      caracteristicas: [
        'Velocidad extremadamente baja',
        'Incluso textos breves generan fatiga extrema',
        'Lectura silábica o con pausas muy frecuentes',
        'No logra completar lecturas de longitud estándar',
        'Alta probabilidad de rechazo hacia lectura'
      ],
      implicaciones: 'Barrera crítica para aprendizaje académico. Sin intervención intensiva, no puede acceder al currículo estándar.',
      acciones: [
        'Intervención urgente con equipo especializado',
        'Programa intensivo diario supervisado (45-60 minutos)',
        'Evaluación diagnóstica completa: descartar dislexia, problemas visuales, neurológicos',
        'Adaptaciones curriculares significativas en todas las asignaturas',
        'Tecnología asistiva obligatoria: lectores de texto, software especializado',
        'Considerar formatos alternativos para todas las tareas',
        'Apoyo psicopedagógico y psicológico intensivo',
        'Plan de Adecuación Curricular Individual (PACI)'
      ]
    }
  },

  'Exactitud Lectora': {
    logrado: {
      descripcion: 'Decodifica con precisión palabras de baja frecuencia y alta complejidad silábica, demostrando dominio de correspondencias grafema-fonema.',
      caracteristicas: [
        'Decodificación precisa de palabras complejas',
        'Atención sostenida a detalles gráficos',
        'Lee con precisión independiente del significado',
        'Automatización completa de procesos de decodificación',
        'Respeta puntuación y prosodia'
      ],
      implicaciones: 'La decodificación no interfiere con comprensión. Recursos cognitivos disponibles para procesamiento de significado.',
      acciones: [
        'Enfatizar comprensión profunda y análisis crítico',
        'Proporcionar textos complejos y académicos',
        'Desarrollar velocidad manteniendo precisión'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Decodifica palabras conocidas con precisión pero muestra errores en palabras complejas, desconocidas o de baja frecuencia.',
      caracteristicas: [
        'Precisión en palabras familiares',
        'Errores en palabras complejas o desconocidas',
        'Puede omitir, sustituir o agregar letras',
        'Estrategias de decodificación emergentes',
        'Requiere verificación en palabras largas'
      ],
      implicaciones: 'Los errores de decodificación pueden afectar comprensión ocasionalmente. Lectura funcional pero no óptima.',
      acciones: [
        'Práctica con palabras de complejidad creciente',
        'Análisis explícito de estructura silábica',
        'Lectura repetida de textos para consolidar',
        'Trabajo con familias de palabras'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades significativas en decodificación con errores frecuentes que interfieren con comprensión y fluidez.',
      caracteristicas: [
        'Errores frecuentes en análisis grafémico',
        'Confusión de letras similares',
        'Omisiones, sustituciones, inversiones',
        'Lectura laboriosa y silábica',
        'Posible debilidad en conciencia fonológica'
      ],
      implicaciones: 'Barrera crítica para acceso al currículo. La decodificación deficiente imposibilita comprensión efectiva.',
      acciones: [
        'Evaluación fonológica especializada',
        'Programa de intervención intensiva',
        'Método multisensorial (Orton-Gillingham)',
        'Trabajo sistemático en conciencia fonológica',
        'Práctica diaria con retroalimentación inmediata',
        'Material decodificable con apoyo visual'
      ]
    }
  },

  'Ortografía Visual y Reglada': {
    logrado: {
      descripcion: 'Demuestra sólido léxico ortográfico mental y dominio de reglas ortográficas complejas, identificando correctamente 80-100% de palabras.',
      caracteristicas: [
        'Reconoce ortografía correcta de palabras frecuentes e infrecuentes',
        'Aplica reglas ortográficas (h, b/v, s/c/z, etc.)',
        'Atención a detalles ortográficos finos',
        'Conciencia metalingüística desarrollada',
        'Exposición significativa a lenguaje escrito de calidad'
      ],
      implicaciones: 'Base sólida para escritura académica. Probablemente lector frecuente y motivado.',
      acciones: [
        'Escritura creativa con énfasis en contenido',
        'Introducir ortografía de nivel superior',
        'Rol de editor o revisor de textos de compañeros'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Reconoce correctamente ortografía de palabras frecuentes pero muestra inseguridad en palabras poco comunes o de ortografía arbitraria.',
      caracteristicas: [
        'Dominio de palabras de alta frecuencia',
        'Inseguridad con palabras poco comunes',
        'Conoce reglas pero aplicación inconsistente',
        'Puede confundir homófonos',
        'Vocabulario ortográfico en desarrollo'
      ],
      implicaciones: 'Ortografía funcional para escritura cotidiana pero requiere fortalecimiento para escritura académica formal.',
      acciones: [
        'Exposición sistemática a vocabulario ortográfico',
        'Estudio de familias de palabras',
        'Dictados focalizados en patrones específicos',
        'Incrementar lectura de textos de calidad'
      ]
    },
    por_lograr: {
      descripcion: 'Muestra desconocimiento de reglas ortográficas básicas y no reconoce ortografía correcta incluso de palabras frecuentes.',
      caracteristicas: [
        'Errores en palabras de alta frecuencia',
        'Desconocimiento de reglas básicas',
        'Poca exposición a lectura de calidad',
        'Dificultad en memoria visual ortográfica',
        'Posible confusión fonema-grafema'
      ],
      implicaciones: 'Limitación severa para escritura académica. Errores ortográficos múltiples afectan legibilidad y credibilidad.',
      acciones: [
        'Intervención explícita y sistemática',
        'Enseñanza de reglas ortográficas paso a paso',
        'Práctica diaria con corrección inmediata',
        'Banco personal de palabras frecuentes',
        'Incrementar exposición a lectura significativamente',
        'Uso de ayudas tecnológicas (correctores) mientras se desarrollan habilidades'
      ]
    }
  },

  'Ortografía Fonética': {
    logrado: {
      descripcion: 'Representa precisa y consistentemente todos los fonemas mediante grafemas apropiados, sin errores de correspondencia sonido-letra.',
      caracteristicas: [
        'Representación fonémica precisa y automática',
        'Sin errores de sustitución, omisión o inversión',
        'Correcta representación de sinfones y dígrafos',
        'Conciencia fonológica consolidada',
        'Base sólida para ortografía más compleja'
      ],
      implicaciones: 'Fundamento ortográfico sólido. Puede concentrarse en aspectos superiores de escritura (contenido, estructura).',
      acciones: [
        'Transición hacia ortografía reglada y normativa',
        'Introducir reglas ortográficas sistemáticamente',
        'Escritura creativa con corrección posterior selectiva'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Conciencia fonológica generalmente adecuada con errores ocasionales en fonemas complejos o de adquisición tardía.',
      caracteristicas: [
        'Errores en fonemas de adquisición tardía (/rr/, /r/, /l/, /ll/)',
        'Confusiones ocasionales con sinfones complejos',
        'Representación correcta de fonemas simples',
        'Mejora con práctica focalizada',
        'Conciencia fonológica en consolidación'
      ],
      implicaciones: 'Base fonológica funcional pero requiere refuerzo. Errores no impiden comunicación escrita pero afectan corrección.',
      acciones: [
        'Práctica diaria de dictados cortos',
        'Enfoque en grafemas problemáticos específicos',
        'Análisis fonológico explícito de palabras nuevas',
        'Juegos de conciencia fonológica',
        'Corrección inmediata y positiva'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta errores fonéticos frecuentes que indican debilidades significativas en conciencia fonológica y correspondencias grafema-fonema.',
      caracteristicas: [
        'Errores sistemáticos de representación fonémica',
        'Omisiones, sustituciones o inversiones frecuentes',
        'Dificultad con análisis y síntesis fonológica',
        'Posible trastorno fonológico subyacente',
        'Escritura puede ser ininteligible'
      ],
      implicaciones: 'Barrera crítica para escritura funcional. Afecta tanto escritura como lectura. Puede indicar trastorno del aprendizaje.',
      acciones: [
        'Evaluación fonoaudiológica urgente',
        'Intervención especializada intensiva',
        'Trabajo sistemático en conciencia fonológica',
        'Enseñanza multisensorial de correspondencias',
        'Comenzar con sílabas simples CV progresando gradualmente',
        'Uso de tarjetas fonéticas con apoyos visuales',
        'Apoyo tecnológico compensatorio'
      ]
    }
  },

  'Expresión Escrita': {
    logrado: {
      descripcion: 'Produce textos coherentes, cohesionados y ortográficamente correctos con estructura clara, vocabulario variado y sintaxis compleja.',
      caracteristicas: [
        'Léxico variado, preciso y apropiado al contexto',
        'Oraciones bien estructuradas con conectores diversos',
        'Errores ortográficos mínimos o ausentes',
        'Organización textual clara (inicio, desarrollo, cierre)',
        'Adecuación al propósito y audiencia',
        'Creatividad y voz personal'
      ],
      implicaciones: 'Escritura es herramienta efectiva de comunicación y aprendizaje. Puede expresar ideas complejas por escrito.',
      acciones: [
        'Escribir textos de géneros diversos',
        'Publicación de escritos (blog, revista escolar)',
        'Revisión y edición con criterios específicos',
        'Énfasis en desarrollo de voz personal y estilo'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Produce textos comprensibles con estructura básica pero presenta inconsistencias en cohesión, vocabulario limitado y varios errores ortográficos.',
      caracteristicas: [
        'Vocabulario básico con repeticiones',
        'Oraciones simples, algunas mal estructuradas',
        'Varios errores ortográficos pero no impiden comprensión',
        'Organización presente pero incompleta',
        'Conectores básicos (y, entonces, después)',
        'Ideas comprensibles pero desarrollo limitado'
      ],
      implicaciones: 'Escritura funcional para comunicación básica pero insuficiente para demandas académicas complejas.',
      acciones: [
        'Proceso de escritura guiado (planificación-borrador-revisión)',
        'Organizadores gráficos para planificar',
        'Listas de cotejo para autoevaluación',
        'Modelamiento explícito por docente',
        'Ampliación sistemática de vocabulario',
        'Mini-lecciones sobre conectores y puntuación'
      ]
    },
    por_lograr: {
      descripcion: 'Produce textos muy breves, incoherentes o con múltiples errores que dificultan la comprensión, con vocabulario muy limitado y sintaxis deficiente.',
      caracteristicas: [
        'Vocabulario muy limitado e impreciso',
        'Oraciones fragmentadas o incoherentes',
        'Errores ortográficos numerosos y graves',
        'Sin estructura organizacional',
        'Ausencia de conectores',
        'Ideas confusas o desconectadas'
      ],
      implicaciones: 'No puede comunicarse efectivamente por escrito. Barrera severa para todas las áreas académicas.',
      acciones: [
        'Escritura compartida con adulto (dictado)',
        'Oraciones frame (completar estructuras dadas)',
        'Escritura de palabras y frases antes de textos',
        'Uso intensivo de bancos de palabras visuales',
        'Modelos muy estructurados y guiados',
        'Separar generación de ideas de transcripción',
        'Corrección selectiva (1-2 aspectos, no todo)'
      ]
    }
  },

  // ==========================================================================
  // TAREAS ÁREA MATEMÁTICA
  // ==========================================================================

  'Cálculo y Numeración': {
    logrado: {
      descripcion: 'Domina completamente operaciones aritméticas básicas, valor posicional y representación numérica con precisión y rapidez.',
      caracteristicas: [
        'Realiza operaciones con precisión y eficiencia',
        'Domina tablas de multiplicar automáticamente',
        'Comprende profundamente valor posicional',
        'Lee y escribe números grandes correctamente',
        'Identifica y corrige errores propios',
        'Aplica propiedades matemáticas flexiblemente'
      ],
      implicaciones: 'Base sólida para matemática avanzada. Puede concentrarse en resolución de problemas y conceptos superiores.',
      acciones: [
        'Desafiar con problemas aplicados y contextualizados',
        'Introducir álgebra y ecuaciones',
        'Participar en olimpiadas matemáticas',
        'Explorar programación computacional'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Comprende conceptos básicos y realiza operaciones con apoyo, pero requiere consolidar automatización y reducir errores.',
      caracteristicas: [
        'Realiza operaciones simples con apoyo ocasional',
        'Domina parcialmente tablas de multiplicar',
        'Comete errores de cálculo con cierta frecuencia',
        'Requiere material concreto para algunas operaciones',
        'Lentitud indica falta de automatización',
        'Comprende conceptos pero ejecución deficiente'
      ],
      implicaciones: 'Puede seguir ritmo de clase con apoyo pero falta de automatización limita problemas complejos y genera fatiga.',
      acciones: [
        'Práctica diaria de cálculo mental (10-15 minutos)',
        'Uso de aplicaciones: Khan Academy, Photomath, Matific',
        'Repaso sistemático de tablas con estrategias visuales',
        'Ejercicios cronometrados con progresión gradual',
        'Juegos matemáticos para agilidad',
        'Refuerzo con material manipulativo'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades significativas en operatoria básica que limitan severamente el progreso matemático y requieren intervención intensiva.',
      caracteristicas: [
        'No domina operaciones básicas sin apoyo constante',
        'Errores conceptuales en algoritmos',
        'No ha memorizado tablas de multiplicar',
        'Dependencia de material concreto o conteo con dedos',
        'Confunde operaciones o sus propiedades',
        'Dificultad con operaciones muy simples'
      ],
      implicaciones: 'Barrera crítica para todo aprendizaje matemático posterior. Sin dominio de operatoria no puede acceder a contenidos complejos.',
      acciones: [
        'Intervención especializada urgente con psicopedagogo',
        'Retroceder a fundamentos: sentido numérico, composición',
        'Programa intensivo diario (30-40 minutos)',
        'Enseñanza multisensorial con material concreto',
        'Evaluación diagnóstica de discalculia',
        'Estrategias compensatorias: uso de calculadora',
        'Adaptaciones curriculares significativas'
      ]
    }
  },

  'Resolución de Problemas': {
    logrado: {
      descripcion: 'Resuelve problemas matemáticos complejos aplicando estrategias variadas, razonamiento lógico y perseverancia ante desafíos.',
      caracteristicas: [
        'Comprende enunciados complejos',
        'Identifica datos relevantes e irrelevantes',
        'Selecciona estrategias apropiadas',
        'Representa problemas con diagramas/tablas/ecuaciones',
        'Verifica razonabilidad de soluciones',
        'Persiste ante problemas desafiantes',
        'Comunica razonamiento claramente'
      ],
      implicaciones: 'Puede aplicar matemática a situaciones reales. Preparado para matemática avanzada y pensamiento científico.',
      acciones: [
        'Desafiar con problemas abiertos y no rutinarios',
        'Participar en olimpiadas matemáticas',
        'Proyectos de modelamiento matemático',
        'Problemas interdisciplinarios'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Resuelve problemas rutinarios pero presenta dificultades con problemas no estándar que requieren estrategias no obvias.',
      caracteristicas: [
        'Resuelve problemas simples con procedimientos conocidos',
        'Dificultad para identificar estrategia en problemas complejos',
        'Requiere guía para problemas de varios pasos',
        'Repertorio limitado de estrategias',
        'Dificultad para verificar razonabilidad'
      ],
      implicaciones: 'Puede seguir resolución rutinaria pero enfrenta dificultades ante situaciones no familiares.',
      acciones: [
        'Enseñanza explícita de estrategias de resolución (Polya)',
        'Modelamiento del proceso de pensamiento',
        'Práctica con problemas graduados en complejidad',
        'Uso sistemático de diagramas y representaciones',
        'Discusión de múltiples estrategias para un problema'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades severas para resolver incluso problemas simples, indicando déficit en comprensión matemática y razonamiento.',
      caracteristicas: [
        'No comprende enunciados de problemas',
        'No identifica operación necesaria',
        'Aplica procedimientos sin sentido o al azar',
        'No puede representar el problema',
        'Respuestas incongruentes sin verificación',
        'Frustración y evitación de problemas'
      ],
      implicaciones: 'No puede aplicar matemática a situaciones reales. Requiere intervención urgente antes de que brecha sea insalvable.',
      acciones: [
        'Intervención especializada inmediata',
        'Problemas muy concretos con material manipulativo',
        'Enseñanza explícita paso a paso',
        'Modelamiento constante del docente',
        'Problemas de un solo paso con contextos familiares',
        'Evaluar si dificultades de comprensión lectora afectan',
        'Apoyos constantes: listas de pasos, plantillas'
      ]
    }
  },

  'Cálculo Mental': {
    logrado: {
      descripcion: 'Realiza cálculos mentales con rapidez y precisión, demostrando sentido numérico desarrollado y estrategias eficientes.',
      caracteristicas: [
        'Calcula mentalmente operaciones complejas con rapidez',
        'Utiliza estrategias eficientes (descomposición, compensación)',
        'Estima resultados antes de calcular',
        'Detecta errores por sentido numérico',
        'Aplica propiedades para simplificar'
      ],
      implicaciones: 'Ventaja significativa en resolución. Puede verificar resultados de calculadora y detectar errores de digitación.',
      acciones: [
        'Desafiar con cálculo mental complejo',
        'Juegos de estrategia que requieran cálculo',
        'Explorar diferentes sistemas numéricos',
        'Desarrollar estrategias personales'
      ]
    },
    medianamente_logrado: {
      descripcion: 'Puede realizar cálculos simples pero requiere fortalecer estrategias y automatización, mostrando lentitud en operaciones de complejidad media.',
      caracteristicas: [
        'Calcula mentalmente operaciones simples con lentitud',
        'Utiliza principalmente conteo o estrategias poco eficientes',
        'Dificultad con cálculos de varios pasos',
        'Requiere lápiz y papel para operaciones medias'
      ],
      implicaciones: 'Puede ralentizar resolución. Dependencia de algoritmos escritos limita flexibilidad matemática.',
      acciones: [
        'Práctica diaria de cálculo mental progresivo',
        'Enseñanza explícita de estrategias',
        'Juegos de cálculo: dados, cartas, aplicaciones',
        'Estimación antes de calcular'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades severas en cálculo mental que limitan resolución de problemas y aplicación de matemática.',
      caracteristicas: [
        'No puede realizar cálculos mentales simples',
        'Dependencia completa de algoritmos escritos',
        'Ausencia de estrategias de cálculo mental',
        'Sentido numérico muy limitado',
        'No puede estimar ni verificar razonabilidad'
      ],
      implicaciones: 'Limitación severa para matemática aplicada. Dependencia total de herramientas externas.',
      acciones: [
        'Intervención especializada intensiva',
        'Desarrollo de sentido numérico con material concreto',
        'Práctica sistemática de hechos numéricos básicos',
        'Juegos lúdicos de conteo y cálculo',
        'Estrategias visuales y manipulativas',
        'Permitir apoyos mientras se desarrollan habilidades'
      ]
    }
  }
};

export default ANALISIS_POR_TAREA;

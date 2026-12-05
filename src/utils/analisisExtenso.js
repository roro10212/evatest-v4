// ============================================================================
// BASE DE ANÁLISIS EXTENSO - Extraído de documentos Word NT1-4°Medio
// ============================================================================

export const ANALISIS_EXTENSO = {
  'Calidad de la Lectura': {
    logrado: {
      descripcion: 'El estudiante demuestra dominio integral de las competencias de lectura oral expresiva. Su desempeño se caracteriza por fluidez natural, expresividad apropiada y corrección técnica. La lectura refleja comprensión profunda del texto, ya que las pausas, énfasis y entonación corresponden al significado del contenido.',
      
      caracteristicas: [
        'Lee uniendo palabras en frases largas que constituyen unidades de significado completas',
        'Realiza autocorrecciones de manera automática y natural cuando comete algún error ocasional',
        'La lectura fluye sin interrupciones artificiales o pausas inapropiadas',
        'Respeta todos los elementos de puntuación presentes en el texto',
        'Otorga expresividad apropiada a los diferentes contextos del texto',
        'Pronuncia con precisión todas las palabras del texto',
        'Mantiene un volumen de voz adecuado, audible y confortable para el oyente'
      ],
      
      perfil: 'Ha automatizado completamente los procesos de decodificación y puede concentrar sus recursos cognitivos en la comprensión y expresión del significado. Demuestra confianza y seguridad al leer en voz alta. Su lectura es agradable de escuchar y facilita la comprensión del texto para los oyentes.',
      
      implicaciones: 'La lectura es una herramienta eficiente para el aprendizaje. El estudiante puede acceder a textos académicos complejos con facilidad. Ha desarrollado metacognición lectora y está preparado para abordar lecturas cada vez más complejas.',
      
      acciones: [
        'Continuar fomentando el hábito lector con textos cada vez más complejos',
        'Involucrar al estudiante en lecturas públicas, obras de teatro leídas, podcasts',
        'Proponer lecturas en idiomas extranjeros si corresponde',
        'Desarrollar lectura crítica y analítica ya que la fluidez está lograda',
        'Utilizar al estudiante como modelo para otros (lectura a estudiantes menores)'
      ]
    },
    
    medianamente: {
      descripcion: 'El estudiante ha desarrollado las competencias básicas de lectura oral pero presenta aspectos que requieren consolidación y práctica adicional. Su desempeño es funcional pero irregular: puede leer correctamente la mayor parte del texto, pero presenta dificultades, interrupciones o falta de expresividad en momentos específicos.',
      
      caracteristicas: [
        'Lee agrupando palabras pero presenta interrupciones en pasajes complejos',
        'Respeta algunos signos de puntuación pero omite otros (especialmente comas)',
        'La entonación es variable: apropiada en algunos momentos, monótona en otros',
        'La pronunciación es generalmente clara pero ocasionalmente imprecisa en palabras complejas',
        'El volumen es adecuado pero puede disminuir en palabras difíciles o al final de oraciones',
        'Presenta vacilaciones ocasionales que interrumpen la fluidez',
        'Requiere concentración consciente para mantener expresividad'
      ],
      
      perfil: 'Ha superado las dificultades más básicas de decodificación pero aún no ha alcanzado la automatización completa o la expresividad apropiada. Con apoyo pedagógico focalizado, puede progresar al nivel Logrado. Requiere práctica sistemática.',
      
      implicaciones: 'Puede acceder a textos apropiados para su nivel pero con mayor esfuerzo cognitivo que sus pares en nivel Logrado. Las lecturas extensas pueden generar fatiga. Requiere apoyo para textos complejos o con vocabulario especializado.',
      
      acciones: [
        'Práctica diaria de lectura oral supervisada (15-20 minutos)',
        'Modelamiento por parte del docente de lectura expresiva',
        'Grabación y autoevaluación de las propias lecturas',
        'Lectura coral para mejorar ritmo y entonación',
        'Retroalimentación específica y constructiva después de cada lectura',
        'Selección de textos con vocabulario graduado y longitud apropiada',
        'Ejercicios de lectura repetida del mismo texto para ganar automaticidad'
      ]
    },
    
    por_lograr: {
      descripcion: 'El estudiante presenta dificultades significativas en lectura oral que afectan sustancialmente su desempeño académico. La lectura no es funcional como herramienta de aprendizaje autónomo. Requiere intervención pedagógica intensiva e inmediata.',
      
      caracteristicas: [
        'Lectura silábica o palabra por palabra sin agrupamiento en frases',
        'No respeta la puntuación o hace pausas inapropiadas que dificultan la comprensión',
        'Entonación plana o inadecuada que no refleja el significado del texto',
        'Problemas de pronunciación evidentes, omisiones o sustituciones de sonidos',
        'Volumen muy bajo, inconsistente o inaudible',
        'Velocidad muy lenta que impide procesamiento del significado global',
        'Requiere apoyo constante del evaluador para completar la lectura'
      ],
      
      perfil: 'No ha consolidado la decodificación básica. La lectura requiere gran esfuerzo cognitivo, limitando o impidiendo la comprensión simultánea. Puede experimentar ansiedad, frustración o rechazo hacia actividades de lectura. Probablemente presenta dificultades específicas del aprendizaje.',
      
      implicaciones: 'Las dificultades en lectura impactan severamente el rendimiento en todas las asignaturas, ya que la mayor parte del aprendizaje escolar está mediado por textos escritos. El estudiante tiene acceso muy limitado a materiales escritos y requiere adaptaciones significativas.',
      
      acciones: [
        'Evaluación diagnóstica especializada urgente (descartar dislexia, déficit visual, problemas auditivos)',
        'Intervención con educador diferencial o psicopedagogo especialista en lectura',
        'Programa intensivo de práctica diaria supervisada (30-40 minutos)',
        'Uso de textos simplificados con vocabulario controlado y apoyo visual',
        'Ejercicios específicos de conciencia fonológica y decodificación',
        'Lectura compartida con adulto modelando fluidez y expresividad',
        'Tecnología asistiva: software de texto a voz, lectores electrónicos',
        'Adaptaciones en evaluaciones: más tiempo, formato oral, reducción de carga lectora',
        'Material didáctico multisensorial (visual, auditivo, kinestésico)',
        'Apoyo emocional para recuperar confianza y motivación hacia la lectura',
        'Coordinación con familia para práctica en casa',
        'Considerar derivación a especialistas (neurólogo, oftalmólogo) si persisten dificultades'
      ]
    }
  },

  'Comprensión de la Lectura': {
    logrado: {
      descripcion: 'El estudiante demuestra comprensión profunda y multidimensional de textos. Procesa eficientemente tanto información literal como inferencial. Integra conocimientos previos con nueva información y puede analizar críticamente el contenido.',
      
      caracteristicas: [
        'Identifica con precisión la idea principal y las ideas secundarias del texto',
        'Realiza inferencias apropiadas que van más allá de lo explícitamente mencionado',
        'Relaciona información del texto con sus conocimientos y experiencias previas',
        'Distingue entre hechos y opiniones en textos expositivos y argumentativos',
        'Comprende vocabulario contextual y puede deducir significados de palabras desconocidas',
        'Identifica propósito comunicativo del autor y audiencia prevista',
        'Sintetiza información de manera coherente y estructurada',
        'Evalúa críticamente la validez de argumentos presentados'
      ],
      
      perfil: 'Ha desarrollado estrategias metacognitivas de comprensión. Monitorea activamente su propia comprensión mientras lee y utiliza estrategias de autorregulación cuando encuentra dificultades (relectura, inferencia contextual, uso de conocimientos previos).',
      
      implicaciones: 'Puede aprender autónomamente a través de la lectura. Accede exitosamente a textos académicos complejos en todas las asignaturas. La comprensión lectora no es una barrera para su aprendizaje, sino una herramienta facilitadora.',
      
      acciones: [
        'Desafiar con textos de mayor complejidad lingüística y conceptual',
        'Fomentar análisis crítico y debates sobre textos leídos',
        'Producción de ensayos analíticos y críticos literarios',
        'Lectura de textos multidisciplinarios e interdisciplinarios',
        'Investigación autónoma a partir de múltiples fuentes',
        'Lectura de textos en formatos diversos (gráficos, infografías, multimedia)',
        'Desarrollo de lectura en lenguas extranjeras'
      ]
    },
    
    medianamente: {
      descripcion: 'El estudiante comprende aspectos básicos y literales de los textos pero requiere fortalecer el pensamiento inferencial y crítico. Su comprensión es funcional pero limitada principalmente a información explícita.',
      
      caracteristicas: [
        'Comprende información explícitamente mencionada en el texto',
        'Responde correctamente a preguntas literales de localización de información',
        'Identifica personajes principales, eventos centrales y secuencia básica',
        'Presenta dificultad para realizar inferencias complejas o abstractas',
        'Vocabulario limitado afecta comprensión de ciertos pasajes o conceptos',
        'Requiere relectura o apoyo para responder preguntas implícitas',
        'Tiene dificultad para relacionar información entre diferentes partes del texto',
        'Comprensión superficial de textos argumentativos o con estructura compleja'
      ],
      
      perfil: 'Ha consolidado comprensión literal pero está en proceso de desarrollo de habilidades inferenciales y críticas. Puede comprender textos apropiados para su nivel educativo con apoyo o andamiaje del docente.',
      
      implicaciones: 'Puede seguir clases y comprender materiales didácticos con apoyo apropiado. Requiere mediación docente para textos complejos, abstractos o con vocabulario especializado. La comprensión lectora puede ser un factor limitante en asignaturas con alta demanda de lectura autónoma.',
      
      acciones: [
        'Enseñanza explícita de estrategias de comprensión: predicción, verificación, inferencia',
        'Técnicas de lectura dirigida (antes, durante y después de leer)',
        'Ampliación sistemática de vocabulario mediante organizadores gráficos',
        'Discusión guiada post-lectura con preguntas graduadas en complejidad',
        'Práctica con preguntas que requieren diferentes niveles de procesamiento',
        'Modelamiento del pensamiento en voz alta por parte del docente',
        'Uso de textos con apoyos visuales, glosarios o explicaciones',
        'Lectura compartida y colaborativa con retroalimentación',
        'Conexión explícita entre textos y conocimientos o experiencias previas'
      ]
    },
    
    por_lograr: {
      descripcion: 'El estudiante presenta déficit significativo en comprensión lectora que limita severamente su aprendizaje académico. No logra construir significado coherente incluso de textos simples. Requiere intervención especializada urgente.',
      
      caracteristicas: [
        'Dificultad severa para identificar la idea principal incluso en textos breves y simples',
        'No logra realizar inferencias básicas o deducir información implícita',
        'Vocabulario muy limitado que impide comprensión global del texto',
        'Confunde secuencia temporal de eventos o relaciones causales',
        'No puede relacionar información entre diferentes párrafos o secciones',
        'Comprensión fragmentada: retiene datos aislados sin integración',
        'Respuestas incongruentes que no corresponden a lo leído',
        'Puede decodificar palabras pero no construye significado'
      ],
      
      perfil: 'No ha desarrollado estrategias básicas de comprensión lectora. Puede decodificar (leer las palabras) pero no logra construir representación mental coherente del texto. Probablemente presenta dificultades en memoria de trabajo, atención sostenida o procesamiento del lenguaje.',
      
      implicaciones: 'El aprendizaje en todas las asignaturas está severamente limitado, ya que la comprensión lectora es fundamental para acceder al currículo. Requiere adaptaciones curriculares significativas, materiales diferenciados y evaluación especializada.',
      
      acciones: [
        'Intervención urgente con especialista en comprensión lectora o psicopedagogo',
        'Evaluación diagnóstica completa: descartar trastornos del lenguaje, déficit atencional, problemas de memoria de trabajo',
        'Uso de textos muy simplificados con vocabulario estrictamente controlado',
        'Estrategia SQA sistemática: Qué Sé, Qué quiero saber, Qué Aprendí',
        'Organizadores gráficos para visualizar estructura e información del texto',
        'Lectura en voz alta por el docente con paradas frecuentes para verificar comprensión',
        'Enseñanza explícita y sistemática de vocabulario académico básico',
        'Material audiovisual y multimodal complementario',
        'Apoyo individualizado constante durante tareas de lectura',
        'Adaptaciones curriculares significativas: textos más simples, evaluaciones orales',
        'Uso de tecnología asistiva: audiolibros, software de apoyo a la lectura',
        'Coordinación con equipo multidisciplinario (psicopedagogo, fonoaudiólogo, psicólogo)',
        'Trabajo intensivo con la familia para refuerzo en casa'
      ]
    }
  },

  'Expresión Escrita': {
    logrado: {
      descripcion: 'Produce textos bien estructurados y coherentes que comunican ideas de manera efectiva. Domina aspectos formales y puede concentrarse en la composición y desarrollo de ideas complejas.',
      
      caracteristicas: [
        'Textos con estructura clara: introducción, desarrollo y conclusión bien definidos',
        'Utiliza variedad de conectores apropiadamente (causales, temporales, adversativos)',
        'Vocabulario amplio, variado y pertinente al tipo de texto y audiencia',
        'Respeta normas gramaticales y ortográficas en la gran mayoría del texto',
        'Ideas organizadas de manera lógica y progresiva',
        'Cohesión textual: referentes claros, uso apropiado de pronombres',
        'Adapta registro (formal/informal) según audiencia y propósito',
        'Revisión y edición del propio texto'
      ],
      
      perfil: 'Ha automatizado aspectos mecánicos de la escritura (ortografía, gramática básica) y puede concentrarse en procesos superiores de composición. Revisa, edita y mejora sus textos. Considera al lector y el propósito comunicativo.',
      
      implicaciones: 'Puede expresarse efectivamente por escrito en contextos académicos y personales variados. La escritura es una herramienta útil y funcional para su aprendizaje y comunicación.',
      
      acciones: [
        'Escritura de textos académicos complejos: ensayos argumentativos, informes de investigación',
        'Participación en talleres literarios o de escritura creativa',
        'Práctica de diferentes géneros textuales: narrativos, expositivos, argumentativos',
        'Desarrollo de portafolio de escritura que muestre evolución',
        'Exploración de escritura multimedia e hipertextual',
        'Revisión por pares y retroalimentación entre estudiantes',
        'Publicación de textos en formatos auténticos (blog, revista escolar, etc.)'
      ]
    },
    
    medianamente: {
      descripcion: 'Produce textos funcionales y comprensibles con estructura básica. Ha consolidado escritura fundamental pero requiere ampliar recursos lingüísticos y mejorar aspectos formales.',
      
      caracteristicas: [
        'Estructura textual simple pero identificable (inicio, desarrollo, cierre)',
        'Uso predominante de conectores básicos y frecuentes (y, pero, entonces, después)',
        'Vocabulario cotidiano y apropiado pero repetitivo y con poca variedad',
        'Errores ortográficos ocasionales, especialmente en palabras menos frecuentes',
        'Errores gramaticales que no impiden completamente la comprensión',
        'Ideas claras pero desarrollo simple sin profundización',
        'Cohesión básica pero con algunas ambigüedades referenciales',
        'Registro mayormente informal, desarrollo del registro formal en proceso'
      ],
      
      perfil: 'Ha consolidado escritura básica y puede producir textos simples de manera autónoma. Requiere apoyo para textos más complejos o formales. Está en transición hacia escritura más sofisticada.',
      
      implicaciones: 'Puede producir textos funcionales para la vida cotidiana y comunicación básica. Requiere andamiaje y apoyo para escritura académica compleja. Los errores formales pueden afectar la presentación de trabajos.',
      
      acciones: [
        'Práctica sistemática y frecuente de escritura con retroalimentación específica',
        'Enseñanza explícita de conectores y marcadores textuales variados',
        'Talleres de revisión y reescritura de textos propios y ajenos',
        'Uso de rúbricas y listas de cotejo para autoevaluación',
        'Modelamiento del proceso de escritura por parte del docente',
        'Ampliación de vocabulario académico mediante lectura y ejercicios específicos',
        'Ejercicios de transformación de oraciones (simples a complejas)',
        'Uso de organizadores gráficos para planificar textos antes de escribir',
        'Retroalimentación constructiva centrada en aspectos específicos (no todo a la vez)'
      ]
    },
    
    por_lograr: {
      descripcion: 'Presenta dificultades importantes en expresión escrita que limitan significativamente la comunicación efectiva. La escritura no es funcional para propósitos académicos.',
      
      caracteristicas: [
        'Textos desorganizados sin estructura identificable',
        'Ideas inconexas, mal conectadas o sin relación lógica clara',
        'Vocabulario muy limitado, repetitivo y mayormente coloquial',
        'Errores ortográficos y gramaticales severos y sistemáticos',
        'Oraciones mal construidas, incompletas o incomprensibles',
        'Dificultad severa para expresar ideas complejas o abstractas',
        'Problemas de coherencia: el texto no tiene sentido global',
        'Caligrafía ilegible o problemas motrices evidentes'
      ],
      
      perfil: 'No ha consolidado aspectos básicos de escritura. Puede presentar disgrafía, dificultades motrices finas, o déficit severo en lenguaje expresivo. La escritura genera frustración y evitación.',
      
      implicaciones: 'La escritura no es funcional para propósitos académicos o comunicativos. Requiere adaptaciones curriculares significativas y formatos alternativos de evaluación.',
      
      acciones: [
        'Intervención especializada urgente con educador diferencial o psicopedagogo',
        'Evaluación diagnóstica: descartar disgrafía, dispraxia, trastornos del lenguaje',
        'Programa intensivo y sistemático con retroalimentación inmediata',
        'Uso de organizadores gráficos obligatorio previo a toda escritura',
        'Dictados semanales con corrección inmediata para mejorar ortografía',
        'Ejercicios guiados de construcción de oraciones desde lo más simple',
        'Tecnología asistiva: correctores ortográficos, predictores de texto, software de escritura',
        'Permitir formatos alternativos: presentaciones orales, videos, audio',
        'Enseñanza explícita y sistemática de estructura textual básica',
        'Escribir textos muy cortos inicialmente, aumentando longitud gradualmente',
        'Andamiaje constante: plantillas, modelos, guías estructuradas',
        'Separar temporalmente aspectos: primero ideas/contenido, luego forma/corrección',
        'Trabajo con familia para práctica en casa sin presión',
        'Considerar terapia ocupacional si hay problemas motrices significativos'
      ]
    }
  },

  'Velocidad Lectora (PPM)': {
    muy_rapida: {
      descripcion: 'Velocidad excepcional que supera significativamente el promedio esperado para el nivel educativo. Esta rapidez facilita el procesamiento eficiente de grandes volúmenes de información escrita.',
      caracteristicas: [
        'Lee significativamente más rápido que el promedio de su nivel',
        'Mantiene comprensión adecuada a pesar de la velocidad',
        'Procesa información escrita sin esfuerzo aparente',
        'Puede leer textos extensos sin fatiga',
        'La velocidad no compromete la calidad de la lectura'
      ],
      perfil: 'Lector excepcional con automatización completa de procesos de decodificación. Puede acceder eficientemente a grandes volúmenes de lectura académica sin experimentar fatiga significativa.',
      implicaciones: 'Puede abordar materiales de lectura extensos y complejos con facilidad. Esta habilidad es una ventaja académica significativa que facilita el aprendizaje autónomo y la investigación.',
      acciones: [
        'Mantener práctica regular de lectura recreativa variada',
        'Fomentar lectura de textos académicos desafiantes',
        'Explorar diversos géneros literarios y formatos',
        'Participar en competencias de lectura o clubes literarios',
        'Desarrollar habilidades de lectura crítica y analítica'
      ]
    },
    rapida: {
      descripcion: 'Velocidad sobre el promedio que permite lectura eficiente y productiva. El estudiante lee más rápido que la mayoría de sus pares sin sacrificar comprensión.',
      caracteristicas: [
        'Velocidad superior al promedio del nivel',
        'Equilibrio adecuado entre velocidad y comprensión',
        'Puede completar lecturas asignadas en tiempo razonable',
        'No experimenta fatiga excesiva en lecturas de longitud media'
      ],
      perfil: 'Lector competente con buena automatización de procesos lectores. Puede abordar textos extensos sin fatiga excesiva y mantiene buen ritmo de lectura académica.',
      implicaciones: 'Tiene ventaja en situaciones que requieren lectura de volúmenes considerables. Puede acceder a materiales complementarios sin que esto represente carga excesiva.',
      acciones: [
        'Continuar con lectura recreativa diaria (30 minutos)',
        'Explorar diversos géneros literarios para mantener interés',
        'Practicar lectura de textos académicos complejos',
        'Desarrollar estrategias de lectura selectiva y escaneo'
      ]
    },
    medio_alta: {
      descripcion: 'Velocidad adecuada y funcional para el nivel educativo. Permite desempeño académico apropiado aunque puede experimentar cansancio en lecturas muy extensas.',
      caracteristicas: [
        'Velocidad dentro del rango esperado para el nivel',
        'Permite completar tareas de lectura en tiempos apropiados',
        'Puede experimentar cansancio en lecturas muy extensas',
        'Balance razonable entre velocidad y comprensión'
      ],
      perfil: 'Lector funcional con automatización adecuada de procesos básicos. Puede manejar las demandas típicas de lectura académica de su nivel educativo.',
      implicaciones: 'Desempeño académico apropiado en cuanto a lectura. Puede requerir tiempo adicional para materiales particularmente extensos o complejos.',
      acciones: [
        'Mantener lectura diaria regular (20-30 minutos)',
        'Practicar con textos de dificultad graduada',
        'Ejercicios de rastreo visual para mejorar fluidez',
        'Desarrollar resistencia lectora con textos progresivamente más largos'
      ]
    },
    medio_baja: {
      descripcion: 'Velocidad bajo el promedio esperado. Puede generar fatiga en lecturas extensas y limitar la capacidad de abordar grandes volúmenes de material escrito.',
      caracteristicas: [
        'Velocidad inferior al promedio del nivel',
        'Lecturas extensas generan fatiga significativa',
        'Puede requerir más tiempo que sus pares para completar lecturas',
        'Dificultad para abordar materiales complementarios voluminosos',
        'La lentitud puede afectar motivación hacia la lectura'
      ],
      perfil: 'Requiere consolidar automatización de procesos lectores. La lectura aún demanda considerable esfuerzo cognitivo, limitando velocidad y generando fatiga.',
      implicaciones: 'Puede experimentar desventaja en asignaturas con alta demanda de lectura. Los trabajos de investigación que requieren consulta de múltiples fuentes pueden resultar particularmente demandantes.',
      acciones: [
        'Incrementar práctica diaria de lectura (30 minutos mínimo)',
        'Ejercicios de lectura cronometrada con progresión gradual',
        'Técnicas para reducir subvocalización',
        'Uso de guías visuales para mejorar seguimiento',
        'Lectura repetida de textos para ganar automaticidad',
        'Considerar adaptaciones: más tiempo en evaluaciones'
      ]
    },
    lenta: {
      descripcion: 'Velocidad significativamente bajo promedio que limita acceso efectivo a contenidos escritos extensos y puede afectar rendimiento académico general.',
      caracteristicas: [
        'Velocidad muy por debajo del promedio esperado',
        'Lecturas cortas ya generan fatiga considerable',
        'Requiere tiempo significativamente mayor que sus pares',
        'Dificultad severa para abordar lecturas extensas',
        'La lentitud impacta negativamente todas las asignaturas',
        'Puede generar rechazo o evitación de tareas de lectura'
      ],
      perfil: 'Presenta dificultades importantes en automatización de lectura. Probablemente persisten problemas de decodificación o procesamiento que requieren intervención especializada.',
      implicaciones: 'Limitación severa para acceso a contenidos académicos. Requiere adaptaciones significativas y apoyo constante. El rendimiento en todas las áreas académicas puede estar afectado.',
      acciones: [
        'Intervención sistemática con especialista en lectura',
        'Práctica guiada diaria intensiva (30-40 minutos)',
        'Ejercicios específicos de rastreo visual y seguimiento',
        'Lectura repetida para desarrollar automatización',
        'Evaluación especializada para descartar dificultades específicas',
        'Adaptaciones curriculares: más tiempo, formato oral alternativo',
        'Uso de audiolibros como complemento',
        'Considerar tecnología asistiva (lectores de texto)',
        'Apoyo psicopedagógico intensivo'
      ]
    },
    muy_lenta: {
      descripcion: 'Velocidad críticamente baja que impacta severamente el rendimiento académico y limita de manera muy significativa el acceso a contenidos escritos.',
      caracteristicas: [
        'Velocidad extremadamente baja, muy alejada del promedio',
        'Incluso textos muy breves generan fatiga extrema',
        'Lectura silábica o con pausas muy frecuentes',
        'No logra completar lecturas de longitud estándar',
        'Impacto severo en todas las áreas académicas',
        'Alta probabilidad de rechazo total hacia la lectura',
        'Puede presentar ansiedad o frustración ante tareas lectoras'
      ],
      perfil: 'Presenta déficit severo en lectura que requiere intervención urgente y especializada. Probablemente coexiste con trastornos específicos del aprendizaje o déficit neurocognitivo.',
      implicaciones: 'Barrera crítica para el aprendizaje académico. Sin intervención intensiva y adaptaciones significativas, el estudiante no puede acceder al currículo estándar. Requiere evaluación multidisciplinaria urgente.',
      acciones: [
        'Intervención urgente con equipo especializado (psicopedagogo, educador diferencial)',
        'Programa intensivo diario supervisado (45-60 minutos)',
        'Evaluación diagnóstica completa: descartar dislexia, déficit visual, problemas neurológicos',
        'Adaptaciones curriculares significativas en todas las asignaturas',
        'Tecnología asistiva obligatoria: lectores de texto, software especializado',
        'Materiales con apoyo visual, auditivo y multisensorial',
        'Considerar formatos alternativos para todas las tareas: oral, audiovisual',
        'Apoyo psicopedagógico y psicológico intensivo',
        'Trabajo estrecho con familia para práctica en casa',
        'Considerar Plan de Adecuación Curricular Individual (PACI)',
        'Coordinación con equipo multidisciplinario (neurólogo, oftalmólogo, fonoaudiólogo)',
        'Apoyo emocional para manejar frustración y recuperar autoestima'
      ]
    }
  },

  'Cálculo de Operatoria Básica': {
    logrado: {
      descripcion: 'Domina las operaciones aritméticas fundamentales con precisión y rapidez. Ha automatizado los algoritmos básicos, liberando recursos cognitivos para problemas más complejos.',
      caracteristicas: [
        'Realiza sumas, restas, multiplicaciones y divisiones con precisión',
        'Domina completamente las tablas de multiplicar',
        'Aplica correctamente propiedades matemáticas (conmutativa, asociativa, distributiva)',
        'Resuelve operaciones combinadas respetando jerarquía',
        'Identifica y corrige sus propios errores de cálculo',
        'Ejecuta algoritmos con rapidez sin sacrificar precisión'
      ],
      perfil: 'Ha automatizado completamente la operatoria básica. Puede concentrarse en aspectos conceptuales y resolución de problemas sin que el cálculo represente obstáculo.',
      implicaciones: 'Base sólida para matemática avanzada. Puede abordar álgebra, geometría y resolución de problemas complejos sin limitaciones en cálculo básico.',
      acciones: [
        'Desafiar con problemas aplicados y contextualizados',
        'Introducir álgebra y ecuaciones',
        'Participar en olimpiadas o competencias matemáticas',
        'Explorar programación computacional',
        'Desarrollar proyectos que integren matemática con otras disciplinas'
      ]
    },
    medianamente: {
      descripcion: 'Comprende conceptos básicos y puede realizar operaciones con apoyo, pero requiere consolidar automatización y reducir errores.',
      caracteristicas: [
        'Realiza operaciones simples con apoyo ocasional',
        'Domina parcialmente las tablas de multiplicar',
        'Comete errores de cálculo con cierta frecuencia',
        'Requiere material concreto o visual para algunas operaciones',
        'Lentitud en resolución que indica falta de automatización'
      ],
      perfil: 'Ha desarrollado comprensión conceptual pero no ha automatizado completamente los procedimientos. Requiere práctica sistemática y uso de estrategias.',
      implicaciones: 'Puede seguir el ritmo de clase con apoyo, pero la falta de automatización limita resolución de problemas complejos y genera fatiga cognitiva.',
      acciones: [
        'Práctica diaria de cálculo mental (10-15 minutos)',
        'Uso de aplicaciones: Khan Academy, Photomath, Matific',
        'Repaso sistemático de tablas de multiplicar con estrategias visuales',
        'Ejercicios cronometrados con progresión gradual',
        'Juegos matemáticos que desarrollen agilidad de cálculo',
        'Refuerzo de algoritmos con material manipulativo'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades significativas en operatoria básica que limitan severamente el progreso matemático. Requiere intervención intensiva inmediata.',
      caracteristicas: [
        'No domina operaciones básicas sin apoyo constante',
        'Errores conceptuales en aplicación de algoritmos',
        'No ha memorizado tablas de multiplicar',
        'Dependencia de material concreto o conteo con dedos',
        'Confunde operaciones o sus propiedades',
        'Dificultad incluso con operaciones muy simples'
      ],
      perfil: 'Déficit significativo en número y cálculo que impide progreso matemático. Puede indicar discalculia o dificultades específicas que requieren evaluación especializada.',
      implicaciones: 'Barrera crítica para todo el aprendizaje matemático posterior. Sin dominio de operatoria básica no puede acceder a contenidos más complejos.',
      acciones: [
        'Intervención especializada urgente con psicopedagogo',
        'Retroceder a conceptos fundacionales: sentido numérico, composición y descomposición',
        'Programa intensivo diario con práctica guiada (30-40 minutos)',
        'Enseñanza multisensorial con material concreto (regletas, ábacos)',
        'Evaluación diagnóstica de discalculia',
        'Estrategias compensatorias: uso de calculadora para tareas complejas',
        'Adaptaciones curriculares significativas',
        'Material diferenciado con apoyos visuales constantes'
      ]
    }
  },

  'Cálculo Mental': {
    logrado: {
      descripcion: 'Realiza cálculos mentales con rapidez y precisión, demostrando sentido numérico desarrollado y estrategias eficientes.',
      caracteristicas: [
        'Calcula mentalmente con rapidez operaciones de complejidad apropiada',
        'Utiliza estrategias eficientes (descomposición, compensación, redondeo)',
        'Estima resultados antes de calcular',
        'Detecta errores por sentido numérico',
        'Aplica propiedades matemáticas para simplificar cálculos'
      ],
      perfil: 'Ha desarrollado sentido numérico robusto y flexibilidad en el pensamiento matemático. El cálculo mental es automático y eficiente.',
      implicaciones: 'Ventaja significativa en resolución de problemas. Puede verificar resultados de calculadora y detectar errores de digitación.',
      acciones: [
        'Desafiar con problemas de estimación y cálculo mental complejo',
        'Juegos de estrategia que requieran cálculo mental',
        'Explorar diferentes sistemas numéricos',
        'Desarrollar estrategias personales de cálculo'
      ]
    },
    medianamente: {
      descripcion: 'Puede realizar cálculos mentales simples pero requiere fortalecer estrategias y automatización.',
      caracteristicas: [
        'Calcula mentalmente operaciones simples con cierta lentitud',
        'Utiliza principalmente conteo o estrategias poco eficientes',
        'Dificultad con cálculos que requieren varios pasos',
        'Requiere lápiz y papel para operaciones de complejidad media'
      ],
      perfil: 'Ha iniciado desarrollo de cálculo mental pero no ha automatizado estrategias eficientes. Requiere práctica sistemática.',
      implicaciones: 'Puede ralentizar resolución de problemas. Dependencia de algoritmos escritos limita flexibilidad matemática.',
      acciones: [
        'Práctica diaria de cálculo mental progresivo',
        'Enseñanza explícita de estrategias (descomposición, compensación)',
        'Juegos de cálculo mental: dados, cartas, aplicaciones',
        'Estimación antes de calcular para desarrollar sentido numérico'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades severas en cálculo mental que limitan resolución de problemas y aplicación de matemática.',
      caracteristicas: [
        'No puede realizar cálculos mentales incluso muy simples',
        'Depende completamente de algoritmos escritos o calculadora',
        'Ausencia de estrategias de cálculo mental',
        'Sentido numérico muy limitado',
        'No puede estimar ni verificar razonabilidad de resultados'
      ],
      perfil: 'Déficit en sentido numérico y automatización de hechos numéricos básicos. Requiere intervención intensiva.',
      implicaciones: 'Limitación severa para matemática aplicada. Dependencia total de herramientas externas.',
      acciones: [
        'Intervención especializada intensiva',
        'Desarrollo de sentido numérico con material concreto',
        'Práctica sistemática de hechos numéricos básicos',
        'Juegos y actividades lúdicas de conteo y cálculo',
        'Estrategias visuales y manipulativas',
        'Permitir uso de apoyos (tabla de multiplicar, calculadora) mientras se desarrollan habilidades'
      ]
    }
  },

  'Cálculo de Porcentajes': {
    logrado: {
      descripcion: 'Comprende el concepto de porcentaje como fracción de 100 y lo aplica correctamente en diversos contextos matemáticos y de la vida real.',
      caracteristicas: [
        'Calcula porcentajes directos e inversos con precisión',
        'Resuelve problemas de descuentos, aumentos e intereses',
        'Relaciona correctamente porcentajes con fracciones y decimales',
        'Interpreta porcentajes en gráficos y tablas',
        'Aplica porcentajes a situaciones financieras reales'
      ],
      perfil: 'Dominio conceptual y procedimental de porcentajes. Puede aplicarlos a situaciones variadas incluyendo finanzas personales.',
      implicaciones: 'Habilidad esencial para toma de decisiones financieras informadas, interpretación de estadísticas y comprensión de medios de comunicación.',
      acciones: [
        'Proyectos de presupuestos personales o familiares',
        'Análisis de ofertas comerciales y comparación de precios',
        'Introducción a interés compuesto y ahorro',
        'Análisis estadístico de datos con porcentajes'
      ]
    },
    medianamente: {
      descripcion: 'Puede calcular porcentajes simples usando fórmulas pero presenta dificultades con aplicaciones complejas o encadenadas.',
      caracteristicas: [
        'Calcula porcentajes directos simples con fórmula',
        'Dificultad con porcentajes encadenados (descuento sobre descuento)',
        'Confusión entre calcular porcentaje de algo y calcular qué porcentaje representa',
        'Requiere apoyo para problemas de porcentajes en contextos reales'
      ],
      perfil: 'Comprensión mecánica pero no conceptual profunda. Requiere fortalecer interpretación y aplicación.',
      implicaciones: 'Puede realizar cálculos básicos pero enfrenta dificultades en situaciones reales que requieren interpretación.',
      acciones: [
        'Uso de calculadora de porcentajes para verificar',
        'Problemas contextualizados de la vida cotidiana (propinas, impuestos)',
        'Modelos visuales de porcentajes (círculos, barras)',
        'Práctica con descuentos comerciales reales',
        'Relación explícita entre porcentajes, fracciones y decimales'
      ]
    },
    por_lograr: {
      descripcion: 'No comprende el concepto de porcentaje o no puede aplicarlo incluso en situaciones simples.',
      caracteristicas: [
        'Confunde porcentaje con otras operaciones',
        'No comprende el concepto de "por ciento"',
        'No puede calcular ni siquiera porcentajes muy simples (10%, 50%)',
        'Desconexión total entre porcentajes y situaciones reales'
      ],
      perfil: 'Déficit conceptual severo. Requiere enseñanza desde fundamentos básicos de fracciones.',
      implicaciones: 'Limitación significativa para comprensión de información cotidiana (descuentos, impuestos, estadísticas).',
      acciones: [
        'Retomar concepto de fracción y su relación con 100',
        'Material concreto: 100 cubos o cuadrícula de 100',
        'Porcentajes muy simples con representación visual',
        'Situaciones muy concretas y familiares',
        'Uso de calculadora mientras se desarrolla comprensión conceptual'
      ]
    }
  },

  'Ecuaciones': {
    logrado: {
      descripcion: 'Comprende el concepto de ecuación como igualdad que se mantiene y resuelve ecuaciones aplicando propiedades algebraicas correctamente.',
      caracteristicas: [
        'Resuelve ecuaciones lineales de diversos tipos',
        'Aplica correctamente propiedades de igualdad',
        'Verifica soluciones sustituyendo en la ecuación original',
        'Traduce problemas verbales a ecuaciones',
        'Interpreta el significado de la solución en contexto'
      ],
      perfil: 'Pensamiento algebraico desarrollado. Comprende ecuaciones como herramienta de modelamiento matemático.',
      implicaciones: 'Preparado para álgebra avanzada y resolución de problemas complejos mediante ecuaciones.',
      acciones: [
        'Ecuaciones con paréntesis y términos complejos',
        'Sistemas de ecuaciones',
        'Problemas de modelamiento con ecuaciones',
        'Inecuaciones y desigualdades'
      ]
    },
    medianamente: {
      descripcion: 'Puede resolver ecuaciones simples mecánicamente pero presenta dificultades con ecuaciones complejas o traducción de problemas.',
      caracteristicas: [
        'Resuelve ecuaciones muy simples (x + a = b)',
        'Dificultad cuando la incógnita aparece en ambos lados',
        'Aplica procedimientos mecánicamente sin comprensión profunda',
        'No puede traducir problemas verbales a ecuaciones'
      ],
      perfil: 'Comprensión procedimental básica pero falta desarrollo conceptual. Requiere fortalecer pensamiento algebraico.',
      implicaciones: 'Puede seguir procedimientos rutinarios pero tiene dificultad para aplicar ecuaciones a problemas reales.',
      acciones: [
        'Balance/balanza como modelo concreto de ecuación',
        'Verificación sistemática de soluciones',
        'Progresión gradual de complejidad',
        'Problemas contextualizados simples',
        'Modelamiento del proceso de traducción verbal a ecuación'
      ]
    },
    por_lograr: {
      descripcion: 'No comprende el concepto de ecuación o no puede resolver ni siquiera ecuaciones muy simples.',
      caracteristicas: [
        'Confunde ecuación con otras operaciones',
        'No mantiene igualdad al operar',
        'Aplica operaciones al azar',
        'No comprende qué significa "resolver" una ecuación'
      ],
      perfil: 'Déficit en pensamiento algebraico básico. Requiere retomar conceptos fundacionales.',
      implicaciones: 'Barrera para todo álgebra posterior. Requiere intervención antes de continuar.',
      acciones: [
        'Retomar concepto de igualdad con balanza',
        'Ecuaciones muy simples con material concreto',
        'Operaciones inversas con números antes de variables',
        'Mucha práctica con verificación de soluciones',
        'Intervención especializada si persiste dificultad'
      ]
    }
  },

  'Cálculo de Probabilidades': {
    logrado: {
      descripcion: 'Comprende el concepto de probabilidad como medida de incertidumbre y calcula probabilidades en situaciones diversas.',
      caracteristicas: [
        'Comprende experimento aleatorio y espacio muestral',
        'Calcula probabilidades simples y compuestas',
        'Distingue entre eventos independientes y dependientes',
        'Utiliza diagramas de árbol correctamente',
        'Interpreta probabilidades en contextos reales'
      ],
      perfil: 'Pensamiento probabilístico desarrollado. Comprende incertidumbre y puede cuantificarla.',
      implicaciones: 'Habilidad esencial para toma de decisiones informadas bajo incertidumbre y comprensión de riesgo.',
      acciones: [
        'Estadística inferencial básica',
        'Análisis de riesgo y toma de decisiones',
        'Simulaciones Monte Carlo',
        'Análisis de juegos de azar y apuestas',
        'Aplicaciones a genética (cuadros de Punnett)'
      ]
    },
    medianamente: {
      descripcion: 'Puede calcular probabilidades simples pero presenta dificultades con situaciones más complejas o probabilidades compuestas.',
      caracteristicas: [
        'Calcula probabilidades de eventos simples',
        'Dificultad con probabilidades compuestas',
        'Confusión entre probabilidades independientes y dependientes',
        'Requiere apoyo para construir espacios muestrales complejos'
      ],
      perfil: 'Comprensión básica pero falta profundización. Requiere práctica con situaciones variadas.',
      implicaciones: 'Puede realizar cálculos básicos pero tiene dificultad interpretando situaciones complejas de incertidumbre.',
      acciones: [
        'Experimentos prácticos con dados, monedas, cartas',
        'Diagramas de árbol para visualizar',
        'Simulaciones digitales de experimentos aleatorios',
        'Conexión con frecuencias relativas',
        'Problemas graduados en complejidad'
      ]
    },
    por_lograr: {
      descripcion: 'No comprende el concepto de probabilidad o no puede realizar ni cálculos más básicos.',
      caracteristicas: [
        'No comprende qué es probabilidad',
        'Confunde probabilidad con certeza',
        'No puede enumerar resultados posibles',
        'Respuestas intuitivas incorrectas'
      ],
      perfil: 'Ausencia de pensamiento probabilístico. Requiere desarrollo desde conceptos básicos.',
      implicaciones: 'Dificultad para comprender incertidumbre y tomar decisiones informadas.',
      acciones: [
        'Juegos de azar simples para desarrollar intuición',
        'Conteo de resultados posibles con material concreto',
        'Frecuencias relativas mediante experimentos',
        'Vocabulario básico: posible, imposible, seguro, probable',
        'Situaciones muy concretas y familiares'
      ]
    }
  },

  'Relación de Tablas y Gráficos': {
    logrado: {
      descripcion: 'Interpreta correctamente diversos tipos de representaciones de datos, extrae información relevante y puede construir gráficos apropiados.',
      caracteristicas: [
        'Interpreta gráficos de barras, líneas, circulares correctamente',
        'Extrae información específica de tablas complejas',
        'Identifica tendencias y patrones en datos',
        'Compara información de múltiples fuentes',
        'Construye gráficos apropiados según tipo de datos',
        'Identifica gráficos engañosos o mal construidos'
      ],
      perfil: 'Alfabetización estadística sólida. Puede analizar datos críticamente.',
      implicaciones: 'Habilidad fundamental para ciudadanía informada. Puede interpretar información de medios, investigaciones científicas y reportes.',
      acciones: [
        'Análisis de datos reales de noticias, deportes, ciencia',
        'Uso de Excel, Google Sheets para análisis',
        'Proyectos de investigación con recolección y análisis de datos',
        'Identificación de manipulación estadística en medios'
      ]
    },
    medianamente: {
      descripcion: 'Lee información explícita en gráficos simples pero presenta dificultades con gráficos complejos o interpretación profunda.',
      caracteristicas: [
        'Lee información directa de gráficos simples',
        'Dificultad con gráficos complejos o poco familiares',
        'No identifica tendencias o patrones fácilmente',
        'Requiere apoyo para construir gráficos apropiados',
        'Dificultad comparando múltiples fuentes de datos'
      ],
      perfil: 'Competencia básica en lectura de datos pero falta profundización en análisis e interpretación.',
      implicaciones: 'Puede acceder a información básica pero tiene dificultad con análisis más profundos.',
      acciones: [
        'Análisis guiado de diversos tipos de gráficos',
        'Construcción manual de gráficos desde datos',
        'Discusión de interpretaciones posibles',
        'Identificación de título, ejes, leyenda sistemáticamente',
        'Progresión desde gráficos simples a complejos'
      ]
    },
    por_lograr: {
      descripcion: 'No puede interpretar ni siquiera gráficos muy simples o extraer información básica de tablas.',
      caracteristicas: [
        'No identifica elementos básicos (título, ejes, leyenda)',
        'No puede leer valores de un gráfico de barras simple',
        'Confunde tipos de gráficos',
        'No puede organizar datos en una tabla'
      ],
      perfil: 'Ausencia de alfabetización estadística básica. Requiere enseñanza explícita desde fundamentos.',
      implicaciones: 'Limitación significativa para acceso a información. Vulnerable a manipulación por datos mal presentados.',
      acciones: [
        'Pictogramas y gráficos muy simples',
        'Construcción de gráficos paso a paso',
        'Datos de experiencias cotidianas del estudiante',
        'Identificación de partes de un gráfico sistemáticamente',
        'Material manipulativo para organización de datos'
      ]
    }
  },

  'Resolución de Problemas': {
    logrado: {
      descripcion: 'Resuelve problemas matemáticos complejos aplicando estrategias variadas, razonamiento lógico y perseverancia.',
      caracteristicas: [
        'Comprende enunciados de problemas complejos',
        'Identifica datos relevantes e irrelevantes',
        'Selecciona estrategias apropiadas para cada problema',
        'Representa problemas con diagramas, tablas o ecuaciones',
        'Verifica razonabilidad de soluciones',
        'Persiste ante problemas desafiantes',
        'Comunica su razonamiento claramente'
      ],
      perfil: 'Pensador matemático competente con repertorio amplio de estrategias. Aborda problemas con confianza y flexibilidad cognitiva.',
      implicaciones: 'Puede aplicar matemática a situaciones reales. Preparado para matemática avanzada y pensamiento científico.',
      acciones: [
        'Desafiar con problemas abiertos y no rutinarios',
        'Olimpiadas matemáticas',
        'Proyectos de modelamiento matemático',
        'Problemas interdisciplinarios que integren ciencias'
      ]
    },
    medianamente: {
      descripcion: 'Resuelve problemas rutinarios pero presenta dificultades con problemas no estándar que requieren estrategias no obvias.',
      caracteristicas: [
        'Resuelve problemas simples con procedimientos conocidos',
        'Dificultad para identificar estrategia apropiada en problemas complejos',
        'Requiere guía para problemas de varios pasos',
        'Limitado repertorio de estrategias de resolución',
        'Dificultad para verificar razonabilidad de respuestas'
      ],
      perfil: 'Ha desarrollado habilidades básicas pero no ha consolidado pensamiento matemático flexible. Requiere ampliar estrategias.',
      implicaciones: 'Puede seguir resolución de problemas rutinarios pero enfrenta dificultades ante situaciones no familiares.',
      acciones: [
        'Enseñanza explícita de estrategias de resolución (Polya)',
        'Modelamiento del proceso de pensamiento por el docente',
        'Práctica con problemas graduados en complejidad',
        'Uso sistemático de diagramas y representaciones visuales',
        'Discusión de múltiples estrategias para un mismo problema'
      ]
    },
    por_lograr: {
      descripcion: 'Presenta dificultades severas para resolver incluso problemas simples, indicando déficit en comprensión matemática y razonamiento.',
      caracteristicas: [
        'No comprende enunciados de problemas',
        'No identifica operación o estrategia necesaria',
        'Aplica procedimientos sin sentido o al azar',
        'No puede representar el problema de ninguna forma',
        'Respuestas incongruentes sin verificación',
        'Frustración y evitación de problemas matemáticos'
      ],
      perfil: 'Déficit severo en razonamiento matemático y comprensión conceptual. Probablemente dificultades en comprensión lectora también afectan.',
      implicaciones: 'No puede aplicar matemática a situaciones reales. Requiere intervención urgente antes de que la brecha sea insalvable.',
      acciones: [
        'Intervención especializada inmediata',
        'Problemas muy concretos con material manipulativo',
        'Enseñanza explícita paso a paso de proceso de resolución',
        'Modelamiento constante del docente',
        'Problemas de un solo paso con contextos familiares',
        'Evaluar si dificultades de comprensión lectora afectan',
        'Trabajo con representaciones visuales y concretas',
        'Apoyos constantes: listas de pasos, plantillas'
      ]
    }
  },

  'Propiedades de Figuras Geométricas': {
    logrado: {
      descripcion: 'Identifica, clasifica y analiza propiedades de figuras geométricas planas y tridimensionales, aplicando conceptos geométricos correctamente.',
      caracteristicas: [
        'Identifica y clasifica figuras geométricas correctamente',
        'Conoce y aplica propiedades de figuras (ángulos, lados, simetrías)',
        'Calcula perímetros y áreas de figuras diversas',
        'Comprende relaciones entre figuras (semejanza, congruencia)',
        'Visualiza y representa figuras en diferentes posiciones',
        'Aplica teoremas geométricos básicos'
      ],
      perfil: 'Razonamiento geométrico desarrollado. Visualiza espacialmente y comprende relaciones geométricas.',
      implicaciones: 'Base sólida para geometría avanzada, trigonometría y aplicaciones en ciencias y arquitectura.',
      acciones: [
        'Demostraciones geométricas',
        'Problemas de geometría euclidiana',
        'Uso de software geométrico (GeoGebra)',
        'Proyectos de diseño que integren geometría',
        'Exploración de geometrías no euclidianas'
      ]
    },
    medianamente: {
      descripcion: 'Identifica figuras básicas y algunas propiedades pero presenta dificultades con análisis más profundo o aplicaciones.',
      caracteristicas: [
        'Identifica figuras geométricas comunes',
        'Conoce algunas propiedades básicas',
        'Dificultad con cálculos de áreas complejas',
        'Confusión con conceptos como semejanza y congruencia',
        'Limitada visualización espacial'
      ],
      perfil: 'Conocimiento básico de geometría pero falta profundización conceptual y desarrollo de visualización espacial.',
      implicaciones: 'Puede manejar problemas rutinarios pero tiene dificultad con aplicaciones o problemas no estándar.',
      acciones: [
        'Construcción de figuras con regla y compás',
        'Material manipulativo: geoplanos, tangrams',
        'Software de geometría dinámica',
        'Progresión gradual desde 2D a 3D',
        'Conexión de geometría con arte y arquitectura'
      ]
    },
    por_lograr: {
      descripcion: 'No identifica figuras geométricas básicas o no comprende sus propiedades fundamentales.',
      caracteristicas: [
        'Confunde figuras geométricas básicas',
        'No conoce propiedades elementales',
        'No puede calcular perímetros ni áreas simples',
        'Ausencia de visualización espacial',
        'Desconexión entre figuras y fórmulas'
      ],
      perfil: 'Déficit severo en razonamiento geométrico. Requiere enseñanza desde conceptos más básicos.',
      implicaciones: 'Limitación significativa para geometría, ciencias y aplicaciones prácticas.',
      acciones: [
        'Material concreto para exploración de figuras',
        'Actividades de clasificación y comparación',
        'Construcción de figuras paso a paso',
        'Conexión con objetos cotidianos',
        'Intervención especializada con enfoque manipulativo y visual'
      ]
    }
  },

  'Mecánica Operatoria': {
    logrado: {
      descripcion: 'Ejecuta algoritmos de operaciones con números naturales, decimales y fracciones con precisión, mostrando comprensión de los procedimientos.',
      caracteristicas: [
        'Ejecuta algoritmos correctamente respetando todos los pasos',
        'Organiza el trabajo espacialmente de forma clara',
        'Identifica y corrige errores en procedimientos',
        'Comprende el porqué de cada paso del algoritmo',
        'Trabaja con números de diversa magnitud sin dificultad'
      ],
      perfil: 'Dominio procedimental sólido. La precisión en algoritmos libera recursos para aspectos conceptuales.',
      implicaciones: 'Puede concentrarse en resolución de problemas sin que la ejecución de cálculos sea obstáculo.',
      acciones: [
        'Desafiar con números de mayor complejidad',
        'Explorar algoritmos alternativos',
        'Problemas que requieran cálculos extensos',
        'Verificación mediante estimación'
      ]
    },
    medianamente: {
      descripcion: 'Ejecuta algoritmos básicos pero comete errores de procedimiento o tiene dificultades con números complejos.',
      caracteristicas: [
        'Ejecuta pasos básicos pero con errores ocasionales',
        'Dificultad con números grandes o decimales',
        'Desorganización espacial del trabajo',
        'Olvida pasos intermedios en algoritmos complejos',
        'Requiere verificación externa de resultados'
      ],
      perfil: 'Comprensión procedimental básica pero falta consolidación y automatización.',
      implicaciones: 'Los errores de cálculo pueden afectar resolución de problemas incluso cuando la estrategia es correcta.',
      acciones: [
        'Práctica supervisada con retroalimentación inmediata',
        'Énfasis en organización espacial del trabajo',
        'Uso de papel cuadriculado para alinear',
        'Verificación sistemática con calculadora',
        'Repaso de pasos de algoritmos con material visual'
      ]
    },
    por_lograr: {
      descripcion: 'No puede ejecutar algoritmos correctamente, comete errores sistemáticos o no comprende los procedimientos.',
      caracteristicas: [
        'Errores sistemáticos en algoritmos básicos',
        'No sigue secuencia lógica de pasos',
        'Desorganización severa del trabajo',
        'Confusión entre diferentes operaciones',
        'Resultados muy alejados de lo correcto'
      ],
      perfil: 'Déficit severo en ejecución de procedimientos. Probablemente coexiste con dificultades conceptuales.',
      implicaciones: 'Barrera para toda matemática que requiera cálculos. Genera frustración y evitación.',
      acciones: [
        'Retomar algoritmos paso a paso con apoyo visual',
        'Material muy estructurado con espacios definidos',
        'Un tipo de operación a la vez hasta dominar',
        'Verificación constante con calculadora',
        'Intervención especializada',
        'Considerar uso de calculadora mientras se desarrollan habilidades'
      ]
    }
  },

  'Representación en Plano Cartesiano': {
    logrado: {
      descripcion: 'Comprende el sistema de coordenadas cartesianas y representa puntos, figuras y relaciones correctamente en el plano.',
      caracteristicas: [
        'Ubica puntos en el plano cartesiano sin error',
        'Lee e interpreta coordenadas correctamente',
        'Representa figuras geométricas en el plano',
        'Comprende los cuatro cuadrantes',
        'Identifica patrones y relaciones en gráficos de coordenadas'
      ],
      perfil: 'Comprensión sólida del sistema de coordenadas. Puede usar el plano cartesiano como herramienta de representación.',
      implicaciones: 'Preparado para funciones, geometría analítica y aplicaciones en física y ciencias.',
      acciones: [
        'Gráficos de funciones',
        'Transformaciones geométricas en el plano',
        'Proyectos con mapas y coordenadas',
        'Uso de software: GeoGebra, Desmos'
      ]
    },
    medianamente: {
      descripcion: 'Puede ubicar puntos simples pero presenta dificultades con coordenadas negativas o aplicaciones más complejas.',
      caracteristicas: [
        'Ubica puntos en el primer cuadrante',
        'Dificultad con coordenadas negativas',
        'Confusión entre coordenada x e y',
        'Requiere apoyo para representar figuras'
      ],
      perfil: 'Comprensión básica del plano cartesiano pero falta consolidación y extensión a todos los cuadrantes.',
      implicaciones: 'Puede trabajar con situaciones simples pero tiene dificultad con aplicaciones más complejas.',
      acciones: [
        'Práctica sistemática en los cuatro cuadrantes',
        'Juegos de coordenadas (batalla naval)',
        'Construcción de figuras punto por punto',
        'Software interactivo para visualización'
      ]
    },
    por_lograr: {
      descripcion: 'No comprende el sistema de coordenadas o no puede ubicar ni puntos simples en el plano.',
      caracteristicas: [
        'No ubica puntos incluso en primer cuadrante',
        'Confunde ejes x e y',
        'No comprende el concepto de coordenada',
        'Desorientación espacial en el plano'
      ],
      perfil: 'Ausencia de comprensión del sistema de coordenadas. Requiere enseñanza desde conceptos básicos de ubicación espacial.',
      implicaciones: 'Barrera para álgebra y geometría analítica. Requiere intervención.',
      acciones: [
        'Actividades de ubicación espacial concretas',
        'Construcción física de ejes de coordenadas',
        'Movimiento en cuadrícula física',
        'Progresión muy gradual: primero eje x, luego ambos ejes',
        'Material manipulativo y juegos'
      ]
    }
  },

  'Funciones': {
    logrado: {
      descripcion: 'Comprende el concepto de función como relación entre variables, identifica características y representa funciones en diversos formatos.',
      caracteristicas: [
        'Comprende función como relación entre variables',
        'Identifica dominio y recorrido',
        'Interpreta y construye gráficos de funciones',
        'Reconoce tipos de funciones (lineal, cuadrática)',
        'Traduce entre representaciones (tabla, gráfico, ecuación)',
        'Identifica patrones y regularidades'
      ],
      perfil: 'Pensamiento funcional desarrollado. Comprende funciones como herramienta de modelamiento matemático.',
      implicaciones: 'Base sólida para álgebra avanzada, cálculo y modelamiento de fenómenos en ciencias.',
      acciones: [
        'Funciones exponenciales y logarítmicas',
        'Modelamiento de situaciones reales',
        'Transformaciones de funciones',
        'Uso de software: GeoGebra, Desmos',
        'Aplicaciones en física y economía'
      ]
    },
    medianamente: {
      descripcion: 'Comprende funciones lineales básicas pero presenta dificultades con funciones más complejas o diferentes representaciones.',
      caracteristicas: [
        'Trabaja con funciones lineales simples',
        'Dificultad con funciones no lineales',
        'Confusión entre diferentes representaciones',
        'Limitada comprensión de dominio y recorrido',
        'Requiere apoyo para interpretación gráfica'
      ],
      perfil: 'Comprensión inicial de funciones pero falta profundización y extensión a casos más complejos.',
      implicaciones: 'Puede trabajar con funciones simples pero enfrenta dificultades con modelamiento y análisis.',
      acciones: [
        'Graficadores digitales interactivos',
        'Construcción de tablas de valores sistemáticamente',
        'Situaciones cotidianas que se modelan con funciones',
        'Progresión gradual desde funciones simples a complejas',
        'Énfasis en conexión entre representaciones'
      ]
    },
    por_lograr: {
      descripcion: 'No comprende el concepto de función o no puede trabajar ni con funciones más básicas.',
      caracteristicas: [
        'No comprende qué es una función',
        'Confunde función con ecuación',
        'No puede construir tabla de valores',
        'No interpreta gráficos de funciones'
      ],
      perfil: 'Ausencia de pensamiento funcional. Requiere desarrollo desde conceptos previos de relación y variable.',
      implicaciones: 'Barrera para álgebra y modelamiento matemático. Requiere intervención antes de continuar.',
      acciones: [
        'Retomar concepto de variable y su variación',
        'Situaciones muy concretas de dependencia entre cantidades',
        'Tablas de valores con patrones simples',
        'Gráficos de barras antes de gráficos continuos',
        'Material concreto y manipulativo',
        'Intervención especializada si persiste dificultad'
      ]
    }
  }
};

export default ANALISIS_EXTENSO;

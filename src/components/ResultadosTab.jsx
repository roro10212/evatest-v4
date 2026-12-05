import React, { useState, useEffect } from 'react';
import GeneradorInformes from './GeneradorInformes';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';

const ResultadosTab = ({ data, updateData, datosIdentificacion, datosDiagnostico, datosProfesional }) => {
  const [nivelSeleccionado, setNivelSeleccionado] = useState(data.nivelEvaluacion || '');
  
  // VERIFICACIÓN DE VERSIÓN
  const VERSION = "4.0.4-CORREGIDO";
  const tieneResultados = data.resultadosEvaluacion && Object.keys(data.resultadosEvaluacion).length > 0;

  // Habilitar navegación con teclado
  useKeyboardNavigation();

  // Tablas de referencia para Velocidad Lectora (PPM)
  const tablasVelocidadLectora = {
    '1° Básico': [
      { categoria: 'Muy Rápida', rango: [56, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [47, 55], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [38, 46], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [29, 37], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [22, 28], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 21], nivel: 'Muy Baja' }
    ],
    '2° Básico': [
      { categoria: 'Muy Rápida', rango: [84, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [74, 83], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [64, 73], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [54, 63], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [43, 53], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 42], nivel: 'Muy Baja' }
    ],
    '3° Básico': [
      { categoria: 'Muy Rápida', rango: [112, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [100, 111], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [88, 99], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [76, 87], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [64, 75], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 63], nivel: 'Muy Baja' }
    ],
    '4° Básico': [
      { categoria: 'Muy Rápida', rango: [140, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [125, 139], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [111, 124], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [97, 110], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [85, 96], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 84], nivel: 'Muy Baja' }
    ],
    '5° Básico': [
      { categoria: 'Muy Rápida', rango: [168, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [150, 167], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [136, 149], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [120, 135], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [104, 119], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 103], nivel: 'Muy Baja' }
    ],
    '6° Básico': [
      { categoria: 'Muy Rápida', rango: [196, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [178, 195], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [161, 177], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [143, 160], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [125, 142], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 124], nivel: 'Muy Baja' }
    ],
    '7° Básico': [
      { categoria: 'Muy Rápida', rango: [214, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [194, 213], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [174, 193], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [154, 173], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [135, 153], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 134], nivel: 'Muy Baja' }
    ],
    '8° Básico': [
      { categoria: 'Muy Rápida', rango: [214, 999], nivel: 'Muy Alta' },
      { categoria: 'Rápida', rango: [194, 213], nivel: 'Alta' },
      { categoria: 'Medio Alta', rango: [174, 193], nivel: 'Medio Alta' },
      { categoria: 'Medio Baja', rango: [154, 173], nivel: 'Medio Baja' },
      { categoria: 'Lenta', rango: [135, 153], nivel: 'Baja' },
      { categoria: 'Muy Lenta', rango: [0, 134], nivel: 'Muy Baja' }
    ]
  };

  // Definición de estructuras de evaluación por nivel
  const estructurasEvaluacion = {
    'NT1': {
      nombre: 'NT1 (Pre-Kínder)',
      areas: {
        'I. Percepción': {
          color: '#90EE90',
          subniveles: {
            'A. Razonamiento Perceptual': { tareas: ['1. Arma rompecabezas'], puntajeTotal: 4 },
            'B. Percepción Visual': {
              tareas: [
                '1. Reconoce diferencias',
                '2. Reproduce patrón de líneas'
              ],
              puntajeTotal: [7, 4]
            },
            'C. Percepción Auditiva': {
              tareas: ['1. Reconoce rimas entre palabras'],
              puntajeTotal: 3
            }
          }
        },
        'II. Razonamiento': {
          color: '#FFB6C1',
          subniveles: {
            'A. Razonamiento Verbal': {
              tareas: [
                '1. Relata una historia escuchada',
                '2. Responde preguntas'
              ],
              puntajeTotal: [6, 8]
            },
            'B. Analogías Verbales': {
              tareas: [
                '1. Reconoce analogías verbales',
                '2. Reconoce opuestos verbales'
              ],
              puntajeTotal: [3, 6]
            },
            'C. Descripción de Imágenes': {
              tareas: ['1. Describe imágenes coherentes'],
              puntajeTotal: 4
            }
          }
        },
        'III. Lenguaje': {
          color: '#FFB6C1',
          subniveles: {
            'A. Lectura': {
              tareas: ['1. Lectura comprensiva'],
              puntajeTotal: 6
            },
            'B. Escritura': {
              tareas: ['1. Realiza trazos (déficit, trayelul)'],
              puntajeTotal: 6
            }
          }
        },
        'IV. Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Lectura': {
              tareas: ['1. Lectura comprensiva'],
              puntajeTotal: 6
            },
            'B. Escritura': {
              tareas: ['1. Realiza trazos (déficit, trayelul)'],
              puntajeTotal: 6
            }
          }
        },
        'V. Pensamiento Matemático': {
          color: '#87CEEB',
          subniveles: {
            'A. Pensamiento Numérico y Variacional': {
              tareas: [
                '1. Asocia número y cantidad',
                '2. Grafica números según cantidad'
              ],
              puntajeTotal: [10, 3]
            },
            'B. Pensamiento Métrico y Sistemas de Medida': {
              tareas: [
                '1. Resolución de problemas',
                '2. Conceptos de tamaño',
                '3. Nociones espaciales'
              ],
              puntajeTotal: [3, 6, 3]
            },
            'C. Pensamiento Aleatorio y Dimensional': {
              tareas: [
                '1. Utiliza cuantificadores',
                '2. Reconoce conceptos espaciales'
              ],
              puntajeTotal: [4, 2]
            }
          }
        }
      }
    },
    'NT2': {
      nombre: 'NT2 (Kínder)',
      areas: {
        'I. Percepción': {
          color: '#90EE90',
          subniveles: {
            'A. Razonamiento Perceptual Traza líneas': {
              tareas: ['1. Traza líneas'],
              puntajeTotal: 8
            },
            'B. Percepción Visual Encierran Figuras Finas': {
              tareas: [
                '1. Recorta figuras con tijeras',
                '2. Reconoce diferencias',
                '3. Reproduce patrón de líneas'
              ],
              puntajeTotal: [4, 7, 4]
            },
            'C. Percepción Auditiva': {
              tareas: ['1. Reconoce rimas entre palabras'],
              puntajeTotal: 3
            }
          }
        },
        'II. Razonamiento': {
          color: '#FFB6C1',
          subniveles: {
            'A. Razonamiento Verbal': {
              tareas: [
                '1. Relata una historia escuchada',
                '2. Responde preguntas'
              ],
              puntajeTotal: [6, 8]
            },
            'B. Analogías Verbales': {
              tareas: [
                '1. Reconoce analogías verbales',
                '2. Reconoce opuestos verbales'
              ],
              puntajeTotal: [3, 6]
            },
            'C. Descripción de Imágenes': {
              tareas: ['1. Describe imágenes coherentes'],
              puntajeTotal: 4
            }
          }
        },
        'III. Lenguaje': {
          color: '#FFB6C1',
          subniveles: {
            'A. Lectura': {
              tareas: ['1. Lectura comprensiva'],
              puntajeTotal: 6
            },
            'B. Escritura': {
              tareas: ['1. Realiza trazos (déficit, trayelul)'],
              puntajeTotal: 6
            }
          }
        },
        'IV. Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Lectura': {
              tareas: ['1. Lectura comprensiva'],
              puntajeTotal: 6
            },
            'B. Escritura': {
              tareas: ['1. Realiza trazos (déficit, trayelul)'],
              puntajeTotal: 6
            }
          }
        },
        'V. Pensamiento Matemático': {
          color: '#87CEEB',
          subniveles: {
            'A. Pensamiento Numérico y Variacional': {
              tareas: [
                '1. Asocia número y cantidad',
                '2. Grafica números según cantidad'
              ],
              puntajeTotal: [10, 3]
            },
            'B. Pensamiento Métrico y Sistemas de Medida': {
              tareas: [
                '1. Resolución de problemas',
                '2. Conceptos de tamaño',
                '3. Nociones espaciales'
              ],
              puntajeTotal: [3, 6, 3]
            },
            'C. Pensamiento Aleatorio y Dimensional': {
              tareas: [
                '1. Utiliza cuantificadores',
                '2. Reconoce conceptos espaciales'
              ],
              puntajeTotal: [4, 2]
            }
          }
        }
      }
    },
    '1° Básico': {
      nombre: '1° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Memoria y Atención': { puntajeTotal: 20 },
            'B. Series': { puntajeTotal: 12 },
            'C. Clasificaciones': { puntajeTotal: 6 },
            'D. Capacidades Espaciales': { puntajeTotal: 2 },
            'E. Organización Perceptiva': { puntajeTotal: 18 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Comprensión Lectora': { puntajeTotal: 21 },
            'B. Exactitud Lectora': { puntajeTotal: 27 },
            'C. Ortografía Visual y Reglada': { puntajeTotal: 64 },
            'D. Grafomotricidad': { puntajeTotal: 12 }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 74 },
            'B. Resolución de Problemas': { puntajeTotal: 8 }
          }
        }
      }
    },
    '2° Básico': {
      nombre: '2° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Pensamiento Analógico': { puntajeTotal: 9 },
            'B. Organización Perceptiva': { puntajeTotal: 16 },
            'C. Clasificación': { puntajeTotal: 9 },
            'D. Memoria y Atención': { puntajeTotal: 19 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Comprensión Lectora': { puntajeTotal: 15 },
            'B. Exactitud Lectora': { puntajeTotal: 4 },
            'C. Grafía': { puntajeTotal: 16 },
            'D. Ortografía': { puntajeTotal: 46 }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 35 },
            'B. Resolución de Problemas': { puntajeTotal: 7 }
          }
        }
      }
    },
    '3° Básico': {
      nombre: '3° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Memoria y Atención': { puntajeTotal: 74 },
            'B. Reflexividad': { puntajeTotal: 14 },
            'C. Analogías': { puntajeTotal: 6 },
            'D. Organización Perceptiva': { puntajeTotal: 20 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Comprensión Lectora': { puntajeTotal: 18 },
            'B. Ortografía Fonética': { puntajeTotal: 18 },
            'C. Grafía y Expresión Escrita': { puntajeTotal: 10 },
            'D. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 37 },
            'B. Resolución de Problemas': { puntajeTotal: 15 }
          }
        }
      }
    },
    '4° Básico': {
      nombre: '4° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Memoria y Atención': { puntajeTotal: 49 },
            'B. Razonamiento Perceptivo': { puntajeTotal: 8 },
            'C. Analogías Verbales': { puntajeTotal: 8 },
            'D. Organización Perceptiva': { puntajeTotal: 24 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Ortografía': { puntajeTotal: 18 },
            'B. Escritura': { puntajeTotal: 22 },
            'C. Lectura y Comprensión': { puntajeTotal: 24 },
            'D. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 37 },
            'B. Resolución de Problemas': { puntajeTotal: 8 }
          }
        }
      }
    },
    '5° Básico': {
      nombre: '5° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Memoria y Atención': { puntajeTotal: 107 },
            'B. Razonamiento Lógico': { puntajeTotal: 41 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Comprensión Lectora': { puntajeTotal: 8 },
            'B. Ortografía Visual y Reglada': { puntajeTotal: 24 },
            'C. Exactitud Lectora': { puntajeTotal: 23 },
            'D. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'E. Ortografía Fonética': { puntajeTotal: 18 },
            'F. Expresión Escrita': { puntajeTotal: 10 }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 86 },
            'B. Resolución de Problemas': { puntajeTotal: 12 }
          }
        }
      }
    },
    '6° Básico': {
      nombre: '6° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Reflexividad': { puntajeTotal: 4 },
            'B. Pensamiento Analógico': { puntajeTotal: 6 },
            'C. Organización Perceptiva': { puntajeTotal: 4 },
            'D. Memoria y Atención': { puntajeTotal: 7 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Comprensión Lectora': { puntajeTotal: 18 },
            'B. Expresión Escrita': { puntajeTotal: 10 },
            'C. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'D. Ortografía Visual y Reglada': { puntajeTotal: 10 },
            'E. Ortografía Fonética': { puntajeTotal: 26 }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 14 },
            'B. Resolución de Problemas': { puntajeTotal: 8 }
          }
        }
      }
    },
    '7° Básico': {
      nombre: '7° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Atención y Concentración': { puntajeTotal: 151 },
            'B. Razonamiento Deductivo': { puntajeTotal: 6 },
            'C. Razonamiento Inductivo': { puntajeTotal: 9 },
            'D. Razonamiento Espacial': { puntajeTotal: 14 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Eficacia Lectora': { puntajeTotal: 24 },
            'B. Comprensión Lectora': { puntajeTotal: 5 },
            'C. Expresión Escrita': { puntajeTotal: 10 },
            'D. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'E. Ortografía Visual y Reglada': { puntajeTotal: 10 },
            'F. Ortografía Fonética': { puntajeTotal: 30 }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 18 },
            'B. Resolución de Problemas': { puntajeTotal: 8 }
          }
        }
      }
    },
    '8° Básico': {
      nombre: '8° Básico',
      areas: {
        'I. Área Cognitiva': {
          color: '#90EE90',
          subniveles: {
            'A. Atención y Concentración': { puntajeTotal: 128 },
            'B. Razonamiento Deductivo': { puntajeTotal: 12 },
            'C. Razonamiento Inductivo': { puntajeTotal: 8 },
            'D. Razonamiento Espacial': { puntajeTotal: 6 }
          }
        },
        'II. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Eficacia Lectora': { puntajeTotal: 11 },
            'B. Comprensión Lectora': { puntajeTotal: 9 },
            'C. Expresión Escrita': { puntajeTotal: 10 },
            'D. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'E. Ortografía Visual y Reglada': { puntajeTotal: 10 },
            'F. Ortografía Fonética': { puntajeTotal: 30 }
          }
        },
        'III. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo y Numeración': { puntajeTotal: 13 },
            'B. Resolución de Problemas': { puntajeTotal: 8 }
          }
        }
      }
    },
    '1° Medio': {
      nombre: '1° Medio',
      areas: {
        'I. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Calidad de la Lectura': { puntajeTotal: 10 },
            'B. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'C. Comprensión de la Lectura': { puntajeTotal: 10 },
            'D. Expresión Escrita': { puntajeTotal: 10 }
          }
        },
        'II. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo de Operatoria Básica': { puntajeTotal: 8 },
            'B. Cálculo de Porcentajes': { puntajeTotal: 4 },
            'C. Ecuaciones': { puntajeTotal: 6 },
            'D. Cálculo de Probabilidades': { puntajeTotal: 4 },
            'E. Relación de Tablas y Gráficos': { puntajeTotal: 4 },
            'F. Representación en Plano Cartesiano': { puntajeTotal: 9 },
            'G. Propiedades de Figuras Geométricas': { puntajeTotal: 9 },
            'H. Mecánica Operatoria': { puntajeTotal: 16 },
            'I. Cálculo Mental': { puntajeTotal: 12 },
            'J. Resolución de Problemas': { puntajeTotal: 14 }
          }
        }
      }
    },
    '2° Medio': {
      nombre: '2° Medio',
      areas: {
        'I. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Calidad de la Lectura': { puntajeTotal: 10 },
            'B. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'C. Comprensión de la Lectura': { puntajeTotal: 10 },
            'D. Expresión Escrita': { puntajeTotal: 10 }
          }
        },
        'II. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo de Operatoria Básica': { puntajeTotal: 8 },
            'B. Cálculo de Porcentajes': { puntajeTotal: 4 },
            'C. Ecuaciones': { puntajeTotal: 6 },
            'D. Cálculo de Probabilidades': { puntajeTotal: 4 },
            'E. Relación de Tablas y Gráficos': { puntajeTotal: 4 },
            'F. Representación en Plano Cartesiano': { puntajeTotal: 9 },
            'G. Propiedades de Figuras Geométricas': { puntajeTotal: 9 },
            'H. Mecánica Operatoria': { puntajeTotal: 16 },
            'I. Cálculo Mental': { puntajeTotal: 12 },
            'J. Resolución de Problemas': { puntajeTotal: 14 }
          }
        }
      }
    },
    '3° Medio': {
      nombre: '3° Medio',
      areas: {
        'I. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Calidad de la Lectura': { puntajeTotal: 10 },
            'B. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'C. Comprensión de la Lectura': { puntajeTotal: 10 },
            'D. Expresión Escrita': { puntajeTotal: 10 }
          }
        },
        'II. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo de Operatoria Básica': { puntajeTotal: 8 },
            'B. Cálculo de Porcentajes': { puntajeTotal: 6 },
            'C. Funciones': { puntajeTotal: 4 },
            'D. Cálculo de Probabilidades': { puntajeTotal: 4 },
            'E. Relación de Tablas y Gráficos': { puntajeTotal: 4 },
            'F. Propiedades de Figuras Geométricas': { puntajeTotal: 8 },
            'G. Ecuaciones': { puntajeTotal: 6 },
            'H. Mecánica Operatoria': { puntajeTotal: 16 },
            'I. Cálculo Mental': { puntajeTotal: 12 },
            'J. Resolución de Problemas': { puntajeTotal: 12 }
          }
        }
      }
    },
    '4° Medio': {
      nombre: '4° Medio',
      areas: {
        'I. Área Lectura y Escritura': {
          color: '#FFB6C1',
          subniveles: {
            'A. Calidad de la Lectura': { puntajeTotal: 10 },
            'B. Velocidad Lectora (PPM)': { puntajeTotal: 0, esVelocidad: true },
            'C. Comprensión de la Lectura': { puntajeTotal: 10 },
            'D. Expresión Escrita': { puntajeTotal: 10 }
          }
        },
        'II. Área Matemática': {
          color: '#87CEEB',
          subniveles: {
            'A. Cálculo de Operatoria Básica': { puntajeTotal: 8 },
            'B. Cálculo de Porcentajes': { puntajeTotal: 6 },
            'C. Funciones': { puntajeTotal: 4 },
            'D. Cálculo de Probabilidades': { puntajeTotal: 4 },
            'E. Relación de Tablas y Gráficos': { puntajeTotal: 4 },
            'F. Propiedades de Figuras Geométricas': { puntajeTotal: 8 },
            'G. Ecuaciones': { puntajeTotal: 6 },
            'H. Mecánica Operatoria': { puntajeTotal: 16 },
            'I. Cálculo Mental': { puntajeTotal: 12 },
            'J. Resolución de Problemas': { puntajeTotal: 12 }
          }
        }
      }
    }
  };

  useEffect(() => {
    // Si hay un curso seleccionado en identificación, pre-seleccionar el nivel
    if (datosIdentificacion?.curso && !nivelSeleccionado) {
      const curso = datosIdentificacion.curso;
      const nivelesDisponibles = [
        'NT1', 'NT2', '1° Básico', '2° Básico', '3° Básico', '4° Básico', 
        '5° Básico', '6° Básico', '7° Básico', '8° Básico', 
        '1° Medio', '2° Medio', '3° Medio', '4° Medio'
      ];
      if (nivelesDisponibles.includes(curso)) {
        setNivelSeleccionado(curso);
        updateData('nivelEvaluacion', curso);
      }
    }
  }, [datosIdentificacion]);

  const handleNivelChange = (nivel) => {
    setNivelSeleccionado(nivel);
    updateData('nivelEvaluacion', nivel);
    // Limpiar resultados anteriores al cambiar de nivel
    updateData('resultadosEvaluacion', {});
    updateData('pruebasSeleccionadas', {});
  };

  const handlePuntajeChange = (area, subnivel, tareaIndex, valor, puntajeMaximo) => {
    const resultados = { ...(data.resultadosEvaluacion || {}) };
    resultados[area] = { ...(resultados[area] || {}) };
    const sub = { ...(resultados[area][subnivel] || {}) };

    if (valor === '' || valor === null || valor === undefined) {
      // Campo vacío = puntaje NO ingresado (distinto de 0)
      delete sub[tareaIndex];
    } else {
      let puntaje = parseFloat(valor);
      if (isNaN(puntaje) || puntaje < 0) puntaje = 0;
      if (puntajeMaximo && puntaje > puntajeMaximo) {
        puntaje = puntajeMaximo;
        alert(`⚠️ El puntaje máximo para esta tarea es ${puntajeMaximo}.\nSe ha ajustado automáticamente.`);
      }
      // El 0 es un puntaje válido y se guarda
      sub[tareaIndex] = { obtenido: puntaje, total: puntajeMaximo || 0 };
    }

    if (Object.keys(sub).length === 0) delete resultados[area][subnivel];
    else resultados[area][subnivel] = sub;
    if (Object.keys(resultados[area]).length === 0) delete resultados[area];

    updateData('resultadosEvaluacion', resultados);
  };

  const calcularPorcentaje = (puntajeObtenido, puntajeTotal) => {
    if (!puntajeTotal || puntajeTotal === 0) return 0;
    return ((puntajeObtenido / puntajeTotal) * 100).toFixed(1);
  };

  const determinarNivelLogro = (porcentaje) => {
    if (porcentaje >= 80) return { nivel: 'Logrado', color: '#d4edda' };
    if (porcentaje >= 50) return { nivel: 'Medianamente Logrado', color: '#fff3cd' };
    return { nivel: 'Por Lograr', color: '#f8d7da' };
  };

  const determinarCalidadLectora = (ppm, nivel) => {
    const tabla = tablasVelocidadLectora[nivel];
    if (!tabla || !ppm) return null;

    for (const categoria of tabla) {
      if (ppm >= categoria.rango[0] && ppm <= categoria.rango[1]) {
        let color = '#d4edda'; // Verde por defecto
        if (categoria.categoria === 'Muy Rápida') color = '#d1ecf1'; // Azul claro
        if (categoria.categoria === 'Rápida') color = '#d1ecf1';
        if (categoria.categoria === 'Medio Alta') color = '#d4edda'; // Verde claro
        if (categoria.categoria === 'Medio Baja') color = '#fff3cd'; // Amarillo
        if (categoria.categoria === 'Lenta') color = '#f8d7da'; // Rojo claro
        if (categoria.categoria === 'Muy Lenta') color = '#f8d7da';
        
        return {
          categoria: categoria.categoria,
          nivel: categoria.nivel,
          rango: categoria.rango,
          color: color
        };
      }
    }
    
    return null;
  };

  const estructura = estructurasEvaluacion[nivelSeleccionado];

  // ---------- Pruebas aplicadas (selección) ----------
  const claveSub = (area, sub) => `${area}::${sub}`;
  const seleccionadas = data.pruebasSeleccionadas || {};
  const estaSeleccionada = (area, sub) => !!seleccionadas[claveSub(area, sub)];

  // Un puntaje cuenta como ingresado si no está vacío. El 0 SÍ es válido.
  const puntajeIngresado = (valor) => {
    const v = valor && typeof valor === 'object' ? valor.obtenido : valor;
    return v !== undefined && v !== null && v !== '' && !isNaN(parseFloat(v));
  };
  const leerObtenido = (valor) => {
    const v = valor && typeof valor === 'object' ? valor.obtenido : valor;
    return puntajeIngresado(valor) ? parseFloat(v) : 0;
  };

  const resumenSubnivel = (subData, resultadosSub) => {
    const totales = Array.isArray(subData.puntajeTotal) ? subData.puntajeTotal : [subData.puntajeTotal];
    let total = 0;
    let obtenido = 0;
    let ingresadas = 0;
    totales.forEach((pt, idx) => {
      total += pt;
      const valor = resultadosSub[idx];
      if (puntajeIngresado(valor)) {
        ingresadas++;
        obtenido += leerObtenido(valor);
      }
    });
    return { total, obtenido, ingresadas, tareas: totales.length };
  };

  const resumenGeneral = (() => {
    const out = { aplicadas: 0, completas: 0, total: 0, obtenido: 0, pendientes: [] };
    if (!estructura) return out;
    Object.entries(estructura.areas).forEach(([a, areaD]) => {
      Object.entries(areaD.subniveles).forEach(([sNombre, sData]) => {
        if (sData.esVelocidad || !estaSeleccionada(a, sNombre)) return;
        const r = resumenSubnivel(sData, data.resultadosEvaluacion?.[a]?.[sNombre] || {});
        out.aplicadas++;
        out.total += r.total;
        out.obtenido += r.obtenido;
        if (r.ingresadas === r.tareas) out.completas++;
        else out.pendientes.push(sNombre);
      });
    });
    return out;
  })();
  const porcentajeGeneral = resumenGeneral.total > 0
    ? ((resumenGeneral.obtenido / resumenGeneral.total) * 100).toFixed(1)
    : '0.0';

  const velocidadSeleccionada = estructura
    ? Object.entries(estructura.areas).some(([a, areaD]) =>
        Object.entries(areaD.subniveles).some(([sNombre, sData]) => sData.esVelocidad && estaSeleccionada(a, sNombre)))
    : false;

  // Nombres de las tareas de cada prueba, para que el informe pueda sintetizar habilidades
  const tareasPorPrueba = {};
  if (estructura) {
    Object.entries(estructura.areas).forEach(([a, areaD]) => {
      Object.entries(areaD.subniveles).forEach(([sNombre, sData]) => {
        if (Array.isArray(sData.tareas)) tareasPorPrueba[claveSub(a, sNombre)] = sData.tareas;
      });
    });
  }

  const paresEnAlcance = (soloArea, incluirVel = false) =>
    Object.entries(estructura.areas)
      .filter(([a]) => !soloArea || a === soloArea)
      .flatMap(([a, areaD]) =>
        Object.keys(areaD.subniveles)
          .filter((sNombre) => incluirVel || !areaD.subniveles[sNombre].esVelocidad)
          .map((sNombre) => [a, sNombre])
      );

  const toggleSubnivel = (area, sub, checked) => {
    const nuevas = { ...seleccionadas };
    if (checked) nuevas[claveSub(area, sub)] = true;
    else delete nuevas[claveSub(area, sub)];
    updateData('pruebasSeleccionadas', nuevas);
  };

  const seleccionarTodas = (soloArea) => {
    const nuevas = { ...seleccionadas };
    paresEnAlcance(soloArea).forEach(([a, sNombre]) => { nuevas[claveSub(a, sNombre)] = true; });
    updateData('pruebasSeleccionadas', nuevas);
  };

  const limpiarSeleccion = (soloArea) => {
    const pares = paresEnAlcance(soloArea, true);
    const nuevas = { ...seleccionadas };
    const res = { ...(data.resultadosEvaluacion || {}) };
    pares.forEach(([a, sNombre]) => {
      delete nuevas[claveSub(a, sNombre)];
      if (res[a]) {
        res[a] = { ...res[a] };
        delete res[a][sNombre];
        if (Object.keys(res[a]).length === 0) delete res[a];
      }
    });
    updateData('pruebasSeleccionadas', nuevas);
    updateData('resultadosEvaluacion', res);
  };

  return (
    <div className="tab-content">
      {/* BANNER DE ESTADO DE VERSIÓN */}
      <div style={{
        backgroundColor: '#e3f2fd',
        border: '2px solid #2196f3',
        borderRadius: '8px',
        padding: '15px',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <span style={{ fontSize: '24px' }}>✅</span>
          <div>
            <strong style={{ color: '#1976d2', fontSize: '16px' }}>
              EVATEST v{VERSION}
            </strong>
            <div style={{ fontSize: '13px', color: '#555', marginTop: '5px' }}>
              {tieneResultados ? (
                <span style={{ color: '#2e7d32' }}>
                  ✓ Puntajes ingresados: {Object.keys(data.resultadosEvaluacion).length} áreas
                </span>
              ) : (
                <span style={{ color: '#f57c00' }}>
                  ⚠️ Sin puntajes ingresados - Completa los campos abajo
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={{ fontSize: '12px', color: '#666', borderTop: '1px solid #bbdefb', paddingTop: '10px' }}>
          <strong>Estado:</strong> Correcciones aplicadas • Análisis por tarea integrado • Ollama disponible
        </div>
      </div>

      <div className="form-section">
        <h2 className="section-title">Selección de Nivel de Evaluación</h2>
        
        <div className="form-group">
          <label className="form-label">Nivel Educativo *</label>
          <select
            className="form-select"
            value={nivelSeleccionado}
            onChange={(e) => handleNivelChange(e.target.value)}
          >
            <option value="">Seleccione el nivel a evaluar...</option>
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
          {datosIdentificacion?.curso && (
            <small style={{ color: '#666', fontSize: '12px' }}>
              Curso del estudiante: {datosIdentificacion.curso}
            </small>
          )}
        </div>
      </div>

      {nivelSeleccionado && estructura && (
        <div className="form-section">
          <h2 className="section-title">
            Registro de Puntajes - {estructura.nombre}
          </h2>

          <div className="alert alert-info" style={{ marginBottom: '15px' }}>
            <strong>Marca las pruebas que aplicaste.</strong> El informe y el porcentaje se calculan solo con las
            pruebas marcadas (el 100% corresponde al puntaje total de esas pruebas). El puntaje <strong>0 es válido</strong>;
            un campo vacío significa que aún no lo ingresas. La velocidad lectora (PPM) es opcional: márcala solo si la aplicaste.
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '15px' }}>
            <button type="button" onClick={() => seleccionarTodas()}
              style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #28a745', background: '#e8f5e9', color: '#1b5e20', cursor: 'pointer', fontWeight: 'bold' }}>
              ✓ Seleccionar todas
            </button>
            <button type="button" onClick={() => limpiarSeleccion()}
              style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #dc3545', background: '#fdecea', color: '#b71c1c', cursor: 'pointer', fontWeight: 'bold' }}>
              ✗ Limpiar todo
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '20px' }}>
            <div style={{ padding: '12px', borderRadius: '8px', background: '#e3f2fd' }}>
              <div style={{ fontSize: '12px', color: '#555' }}>Pruebas aplicadas</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{resumenGeneral.aplicadas}</div>
              <div style={{ fontSize: '12px', color: '#555' }}>{resumenGeneral.completas} con puntajes completos</div>
            </div>
            <div style={{ padding: '12px', borderRadius: '8px', background: '#fff3e0' }}>
              <div style={{ fontSize: '12px', color: '#555' }}>Puntaje obtenido</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{resumenGeneral.obtenido.toFixed(1)} <span style={{ fontSize: '14px', fontWeight: 'normal' }}>de {resumenGeneral.total}</span></div>
            </div>
            <div style={{ padding: '12px', borderRadius: '8px', background: determinarNivelLogro(parseFloat(porcentajeGeneral)).color }}>
              <div style={{ fontSize: '12px', color: '#555' }}>Porcentaje de logro</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{porcentajeGeneral}%</div>
              <div style={{ fontSize: '12px', color: '#555' }}>{resumenGeneral.aplicadas > 0 ? determinarNivelLogro(parseFloat(porcentajeGeneral)).nivel : 'Sin pruebas aplicadas'}</div>
            </div>
          </div>

          {Object.entries(estructura.areas).map(([nombreArea, areaData]) => (
            <div key={nombreArea} style={{ marginBottom: '30px' }}>
              <div
                style={{
                  backgroundColor: areaData.color,
                  padding: '15px',
                  borderRadius: '8px',
                  marginBottom: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap'
                }}
              >
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
                  {nombreArea}
                </h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => seleccionarTodas(nombreArea)}
                    style={{ padding: '4px 10px', borderRadius: '4px', border: '1px solid #666', background: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '12px' }}>
                    Marcar área
                  </button>
                  <button type="button" onClick={() => limpiarSeleccion(nombreArea)}
                    style={{ padding: '4px 10px', borderRadius: '4px', border: '1px solid #666', background: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '12px' }}>
                    Limpiar área
                  </button>
                </div>
              </div>

              {Object.entries(areaData.subniveles).map(([nombreSubnivel, subniveleData]) => {
                const resultadosSubnivel = data.resultadosEvaluacion?.[nombreArea]?.[nombreSubnivel] || {};
                
                // Totales del subnivel (solo cuentan si la prueba está marcada como aplicada)
                const esVelocidad = subniveleData.esVelocidad === true;
                const seleccionada = estaSeleccionada(nombreArea, nombreSubnivel);
                const rs = esVelocidad
                  ? { total: 0, obtenido: 0, ingresadas: 0, tareas: 0 }
                  : resumenSubnivel(subniveleData, resultadosSubnivel);
                const puntajeTotalSubnivel = rs.total;
                const puntajeObtenidoSubnivel = seleccionada ? rs.obtenido : 0;
                const porcentaje = esVelocidad || !seleccionada ? 0 : calcularPorcentaje(puntajeObtenidoSubnivel, puntajeTotalSubnivel);
                const { nivel, color } = esVelocidad
                  ? { nivel: 'Registro Informativo', color: '#e9ecef' }
                  : determinarNivelLogro(porcentaje);

                return (
                  <div
                    key={nombreSubnivel}
                    style={{
                      backgroundColor: '#f8f9fa',
                      padding: '15px',
                      borderRadius: '4px',
                      marginBottom: '10px',
                      border: '1px solid #dee2e6'
                    }}
                  >
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginBottom: seleccionada ? '10px' : 0 }}>
                      <input
                        type="checkbox"
                        checked={seleccionada}
                        onChange={(e) => toggleSubnivel(nombreArea, nombreSubnivel, e.target.checked)}
                      />
                      <span style={{ fontSize: '16px', fontWeight: 'bold' }}>{nombreSubnivel}</span>
                      {esVelocidad ? (
                        <span style={{ color: seleccionada ? '#1b5e20' : '#888', fontSize: '12px' }}>
                          (Opcional · solo informativo) {seleccionada ? '· Aplicada' : '· No aplicada'}
                        </span>
                      ) : (
                        <span style={{ color: seleccionada ? '#1b5e20' : '#888', fontSize: '12px' }}>
                          (Puntaje total: {puntajeTotalSubnivel}) {seleccionada ? '· Aplicada' : '· No aplicada'}
                        </span>
                      )}
                    </label>

                    {seleccionada && (<>

                    <div className="form-grid">
                      {subniveleData.esVelocidad ? (
                        // Caso especial: Velocidad Lectora (PPM) - Calculadora
                        <div style={{ width: '100%' }}>
                          <div style={{ 
                            backgroundColor: '#e7f3ff', 
                            padding: '15px', 
                            borderRadius: '8px',
                            border: '1px solid #b3d9ff',
                            marginBottom: '10px'
                          }}>
                            <h5 style={{ marginBottom: '10px', fontSize: '14px', fontWeight: 'bold' }}>
                              📐 Calculadora de Velocidad Lectora (PPM)
                            </h5>
                            
                            <div style={{ 
                              display: 'grid', 
                              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                              gap: '15px',
                              marginBottom: '15px'
                            }}>
                              <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label" style={{ fontSize: '13px' }}>
                                  Palabras Leídas
                                </label>
                                <input
                                  type="number"
                                  className="form-input"
                                  min="0"
                                  step="1"
                                  value={resultadosSubnivel.palabras ?? ''}
                                  onChange={(e) => {
                                    const nuevosResultados = { ...resultadosSubnivel, palabras: e.target.value === '' ? '' : parseInt(e.target.value) };
                                    
                                    // Calcular PPM automáticamente
                                    const palabras = nuevosResultados.palabras || 0;
                                    const errores = nuevosResultados.errores || 0;
                                    const tiempoSegundos = nuevosResultados.tiempoSegundos || 0;
                                    
                                    if (tiempoSegundos > 0) {
                                      const ppm = Math.round(((palabras - errores) / (tiempoSegundos / 60)) * 100) / 100;
                                      nuevosResultados[0] = ppm;
                                    }
                                    
                                    const resultados = data.resultadosEvaluacion || {};
                                    if (!resultados[nombreArea]) resultados[nombreArea] = {};
                                    resultados[nombreArea][nombreSubnivel] = nuevosResultados;
                                    updateData('resultadosEvaluacion', { ...resultados });
                                  }}
                                  placeholder="Ej: 150"
                                />
                              </div>

                              <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label" style={{ fontSize: '13px' }}>
                                  Errores de Lectura
                                </label>
                                <input
                                  type="number"
                                  className="form-input"
                                  min="0"
                                  step="1"
                                  value={resultadosSubnivel.errores ?? ''}
                                  onChange={(e) => {
                                    const nuevosResultados = { ...resultadosSubnivel, errores: e.target.value === '' ? '' : parseInt(e.target.value) };
                                    
                                    // Calcular PPM automáticamente
                                    const palabras = nuevosResultados.palabras || 0;
                                    const errores = nuevosResultados.errores || 0;
                                    const tiempoSegundos = nuevosResultados.tiempoSegundos || 0;
                                    
                                    if (tiempoSegundos > 0) {
                                      const ppm = Math.round(((palabras - errores) / (tiempoSegundos / 60)) * 100) / 100;
                                      nuevosResultados[0] = ppm;
                                    }
                                    
                                    const resultados = data.resultadosEvaluacion || {};
                                    if (!resultados[nombreArea]) resultados[nombreArea] = {};
                                    resultados[nombreArea][nombreSubnivel] = nuevosResultados;
                                    updateData('resultadosEvaluacion', { ...resultados });
                                  }}
                                  placeholder="Ej: 5"
                                />
                              </div>

                              <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label" style={{ fontSize: '13px' }}>
                                  Tiempo (segundos)
                                </label>
                                <input
                                  type="number"
                                  className="form-input"
                                  min="0"
                                  step="1"
                                  value={resultadosSubnivel.tiempoSegundos ?? ''}
                                  onChange={(e) => {
                                    const nuevosResultados = { ...resultadosSubnivel, tiempoSegundos: e.target.value === '' ? '' : parseInt(e.target.value) };
                                    
                                    // Calcular PPM automáticamente
                                    const palabras = nuevosResultados.palabras || 0;
                                    const errores = nuevosResultados.errores || 0;
                                    const tiempoSegundos = nuevosResultados.tiempoSegundos || 0;
                                    
                                    if (tiempoSegundos > 0) {
                                      const ppm = Math.round(((palabras - errores) / (tiempoSegundos / 60)) * 100) / 100;
                                      nuevosResultados[0] = ppm;
                                    }
                                    
                                    const resultados = data.resultadosEvaluacion || {};
                                    if (!resultados[nombreArea]) resultados[nombreArea] = {};
                                    resultados[nombreArea][nombreSubnivel] = nuevosResultados;
                                    updateData('resultadosEvaluacion', { ...resultados });
                                  }}
                                  placeholder="Ej: 90"
                                />
                              </div>
                            </div>

                            <div style={{
                              backgroundColor: '#ffffff',
                              padding: '10px',
                              borderRadius: '4px',
                              fontFamily: 'monospace',
                              fontSize: '12px',
                              textAlign: 'center',
                              marginBottom: '10px'
                            }}>
                              <strong>Fórmula:</strong> PPM = (Palabras - Errores) / (Tiempo en seg / 60)
                            </div>

                            {resultadosSubnivel[0] && (
                              <div style={{
                                backgroundColor: '#d4edda',
                                padding: '15px',
                                borderRadius: '4px',
                                textAlign: 'center',
                                border: '2px solid #28a745'
                              }}>
                                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#155724' }}>
                                  Resultado: {resultadosSubnivel[0]} PPM
                                </div>
                                <div style={{ fontSize: '12px', color: '#155724', marginTop: '5px' }}>
                                  Palabras por Minuto calculado automáticamente
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : subniveleData.tareas ? (
                        // Si tiene tareas definidas
                        subniveleData.tareas.map((tarea, tareaIdx) => {
                          const puntajeTotal = Array.isArray(subniveleData.puntajeTotal)
                            ? subniveleData.puntajeTotal[tareaIdx]
                            : subniveleData.puntajeTotal;

                          return (
                            <div key={tareaIdx} className="form-group">
                              <label className="form-label">
                                {tarea}
                                <span style={{ color: '#666', fontSize: '12px', marginLeft: '5px' }}>
                                  (Puntaje Total: {puntajeTotal})
                                </span>
                              </label>
                              <input
                                type="number"
                                className="form-input"
                                min="0"
                                max={puntajeTotal}
                                step="0.5"
                                value={
                                  typeof resultadosSubnivel[tareaIdx] === 'object' && resultadosSubnivel[tareaIdx] !== null
                                    ? resultadosSubnivel[tareaIdx].obtenido ?? ''
                                    : resultadosSubnivel[tareaIdx] ?? ''
                                }
                                onChange={(e) =>
                                  handlePuntajeChange(nombreArea, nombreSubnivel, tareaIdx, e.target.value, puntajeTotal)
                                }
                                placeholder="Puntaje obtenido (0 es válido)"
                              />
                              {puntajeIngresado(resultadosSubnivel[tareaIdx]) && leerObtenido(resultadosSubnivel[tareaIdx]) === 0 && (
                                <small style={{ color: '#28a745' }}>✓ Puntaje 0 válido</small>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        // Si solo tiene puntaje total (sin tareas específicas)
                        <div className="form-group">
                          <label className="form-label">
                            Puntaje Obtenido
                            <span style={{ color: '#666', fontSize: '12px', marginLeft: '5px' }}>
                              (Puntaje Total: {subniveleData.puntajeTotal})
                            </span>
                          </label>
                          <input
                            type="number"
                            className="form-input"
                            min="0"
                            max={subniveleData.puntajeTotal}
                            step="0.5"
                            value={
                              typeof resultadosSubnivel[0] === 'object' && resultadosSubnivel[0] !== null
                                ? resultadosSubnivel[0].obtenido ?? ''
                                : resultadosSubnivel[0] ?? ''
                            }
                            onChange={(e) =>
                              handlePuntajeChange(nombreArea, nombreSubnivel, 0, e.target.value, subniveleData.puntajeTotal)
                            }
                            placeholder="Puntaje obtenido (0 es válido)"
                              />
                              {puntajeIngresado(resultadosSubnivel[0]) && leerObtenido(resultadosSubnivel[0]) === 0 && (
                                <small style={{ color: '#28a745' }}>✓ Puntaje 0 válido</small>
                              )}
                        </div>
                      )}
                    </div>

                    {/* Resumen del subnivel */}
                    <div
                      style={{
                        marginTop: '15px',
                        padding: '10px',
                        backgroundColor: color,
                        borderRadius: '4px',
                        display: 'grid',
                        gridTemplateColumns: esVelocidad ? '1fr' : 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: '10px'
                      }}
                    >
                      {esVelocidad ? (
                        <div>
                          <strong>PPM Registrado:</strong> {resultadosSubnivel[0] || 'No registrado'} palabras/minuto
                        </div>
                      ) : (
                        <>
                          <div>
                            <strong>Puntaje Total:</strong> {puntajeTotalSubnivel}
                          </div>
                          <div>
                            <strong>Puntaje Obtenido:</strong> {puntajeObtenidoSubnivel.toFixed(1)}
                          </div>
                          <div>
                            <strong>Porcentaje:</strong> {porcentaje}%
                          </div>
                          <div>
                            <strong>Nivel de Logro:</strong> {nivel}
                          </div>
                        </>
                      )}
                    </div>

                    {!esVelocidad && rs.ingresadas < rs.tareas && (
                      <div style={{ marginTop: '8px', fontSize: '12px', color: '#b45309' }}>
                        ⚠️ Faltan {rs.tareas - rs.ingresadas} de {rs.tareas} puntaje(s) por ingresar. Si el estudiante obtuvo 0, escribe 0.
                      </div>
                    )}
                    </>)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Análisis de Calidad Lectora */}
      {nivelSeleccionado && velocidadSeleccionada && tablasVelocidadLectora[nivelSeleccionado] && (() => {
        // Buscar el PPM registrado en los resultados
        let ppmRegistrado = null;
        const resultados = data.resultadosEvaluacion || {};
        
        Object.keys(resultados).forEach(area => {
          Object.keys(resultados[area]).forEach(subnivel => {
            if (subnivel.includes('Velocidad Lectora')) {
              ppmRegistrado = resultados[area][subnivel][0];
            }
          });
        });

        const calidadLectora = determinarCalidadLectora(ppmRegistrado, nivelSeleccionado);

        return (
          <div className="form-section">
            <h2 className="section-title">📊 Análisis de Calidad Lectora</h2>
            
            {ppmRegistrado ? (
              <div style={{ 
                backgroundColor: calidadLectora?.color || '#f8f9fa', 
                padding: '20px', 
                borderRadius: '8px',
                marginBottom: '20px'
              }}>
                <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>
                  Resultado del Estudiante
                </h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '15px'
                }}>
                  <div>
                    <strong>Velocidad Lectora:</strong> {ppmRegistrado} PPM
                  </div>
                  <div>
                    <strong>Categoría:</strong> {calidadLectora?.categoria || 'No determinada'}
                  </div>
                  <div>
                    <strong>Nivel de Desempeño:</strong> {calidadLectora?.nivel || 'No determinado'}
                  </div>
                  {calidadLectora && (
                    <div>
                      <strong>Rango de Referencia:</strong> {calidadLectora.rango[0]} - {calidadLectora.rango[1]} PPM
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="alert alert-info" style={{ marginBottom: '20px' }}>
                <strong>ℹ️ No se ha registrado Velocidad Lectora (PPM)</strong>
                <p style={{ margin: '5px 0 0 0' }}>
                  Complete el campo de Velocidad Lectora en el Área de Lectura y Escritura para ver el análisis de calidad lectora.
                </p>
              </div>
            )}

            {/* Tabla de Referencia */}
            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              overflowX: 'auto'
            }}>
              <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>
                Tabla de Referencia - {nivelSeleccionado}
              </h3>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#dee2e6' }}>
                    <th style={{ padding: '10px', border: '1px solid #adb5bd', textAlign: 'left' }}>
                      Categoría
                    </th>
                    <th style={{ padding: '10px', border: '1px solid #adb5bd', textAlign: 'left' }}>
                      Rango PPM
                    </th>
                    <th style={{ padding: '10px', border: '1px solid #adb5bd', textAlign: 'left' }}>
                      Nivel de Desempeño
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tablasVelocidadLectora[nivelSeleccionado].map((item, index) => {
                    let bgColor = '#ffffff';
                    if (item.categoria === 'Muy Rápida' || item.categoria === 'Rápida') bgColor = '#d1ecf1';
                    if (item.categoria === 'Medio Alta') bgColor = '#d4edda';
                    if (item.categoria === 'Medio Baja') bgColor = '#fff3cd';
                    if (item.categoria === 'Lenta' || item.categoria === 'Muy Lenta') bgColor = '#f8d7da';

                    const esCategoriActual = ppmRegistrado && 
                      ppmRegistrado >= item.rango[0] && 
                      ppmRegistrado <= item.rango[1];

                    return (
                      <tr 
                        key={index} 
                        style={{ 
                          backgroundColor: bgColor,
                          fontWeight: esCategoriActual ? 'bold' : 'normal',
                          border: esCategoriActual ? '2px solid #495057' : 'none'
                        }}
                      >
                        <td style={{ padding: '10px', border: '1px solid #adb5bd' }}>
                          {item.categoria}
                          {esCategoriActual && ' ← Estudiante'}
                        </td>
                        <td style={{ padding: '10px', border: '1px solid #adb5bd' }}>
                          {item.rango[0]} - {item.rango[1] === 999 ? '∞' : item.rango[1]} PPM
                        </td>
                        <td style={{ padding: '10px', border: '1px solid #adb5bd' }}>
                          {item.nivel}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Fórmula para calcular PPM */}
            <div style={{
              backgroundColor: '#e7f3ff',
              padding: '15px',
              borderRadius: '8px',
              marginTop: '20px',
              border: '1px solid #b3d9ff'
            }}>
              <h4 style={{ marginBottom: '10px', fontSize: '16px' }}>
                📐 Fórmula para Calcular PPM
              </h4>
              <div style={{
                fontFamily: 'monospace',
                fontSize: '16px',
                textAlign: 'center',
                padding: '10px',
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                marginBottom: '10px'
              }}>
                PPM = (Número de palabras leídas - Errores de lectura) / (Tiempo en segundos / 60)
              </div>
              <p style={{ marginBottom: '5px', fontSize: '14px' }}>
                <strong>Ejemplo:</strong> Si el estudiante leyó 150 palabras en 90 segundos con 5 errores:
              </p>
              <p style={{ margin: 0, fontSize: '14px', fontFamily: 'monospace' }}>
                PPM = (150 - 5) / (90 / 60) = 145 / 1.5 = <strong>96.67 PPM</strong>
              </p>
            </div>
          </div>
        );
      })()}

      {!nivelSeleccionado && (
        <div className="alert alert-info">
          <strong>Seleccione un nivel educativo</strong> para comenzar a registrar los puntajes de la evaluación.
        </div>
      )}

      {nivelSeleccionado && (
        <div className="alert alert-success">
          <strong>💡 Instrucciones:</strong>
          <ul style={{ marginTop: '10px', marginBottom: 0, paddingLeft: '20px' }}>
            <li>Ingrese los puntajes obtenidos en cada área y subnivel</li>
            <li>El porcentaje y nivel de logro se calculan automáticamente</li>
            <li>Los puntajes pueden incluir decimales (ej: 7.5)</li>
            <li>Los resultados se guardan automáticamente mientras escribe</li>
            <li><strong>⌨️ Navegación rápida:</strong> Use <kbd>Enter</kbd> o <kbd>↓</kbd> para bajar al siguiente campo, <kbd>↑</kbd> para subir</li>
          </ul>
        </div>
      )}

      {/* Generador de Informes */}
      {nivelSeleccionado && (
        <GeneradorInformes 
          data={data}
          datosIdentificacion={datosIdentificacion}
          datosDiagnostico={datosDiagnostico}
          datosProfesional={datosProfesional}
          resultados={data.resultadosEvaluacion || {}}
          pendientes={resumenGeneral.pendientes}
          tareasPorPrueba={tareasPorPrueba}
        />
      )}
    </div>
  );
};

export default ResultadosTab;
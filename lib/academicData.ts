export interface ProgramPlanOption {
  id: string;
  label: string;
  frequency: string;
  priceMxn: number;
  priceUsd: number;
}

export interface AcademicProgram {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: 'AMATEUR' | 'PRO' | 'PERSONALIZADO';
  level: string;
  recommendedElo: string;
  targetAge: string;
  duration: string;
  sessionCount: string;
  modality: string;
  schedule: string;
  instructor: string;
  priceMxn: number;
  priceUsd: number;
  billingPeriod: string;
  plans?: ProgramPlanOption[];
  featuredBadge?: string;
  description: string;
  objectives: string[];
  syllabus: string[];
  includes: string[];
  benefits: string[];
  materialsIncluded: string[];
  chessgoraIncluded: boolean;
}

export interface CoachProfile {
  id: string;
  slug: string;
  name: string;
  fideTitle: string;
  fideId?: string;
  role: string;
  nationality: string;
  avatarUrl: string;
  ratingPeak?: number;
  ratingCurrent?: number;
  bio: string;
  experienceYears: number;
  achievements: string[];
  specialties: string[];
  teachingStyle: string;
  programsTaught: string[];
}

export const ACADEMIC_PROGRAMS: AcademicProgram[] = [
  // 1. Grupo Amateur (< 1800 Elo)
  {
    id: 'prog-amateur',
    slug: 'grupo-amateur',
    name: 'Grupo Amateur',
    subtitle: 'Recomendado para jugadores con rating aproximado menor a 1800 Elo.',
    category: 'AMATEUR',
    level: 'Menos de 1800 Elo',
    recommendedElo: 'Menos de 1800 Elo (aprox.)',
    targetAge: 'Niños (desde 6 años), jóvenes y adultos',
    duration: 'Mensual renovable',
    sessionCount: 'Plan 2 días o Plan 4 días por semana',
    modality: 'Online en vivo (Chessgora.com)',
    schedule: 'Martes a jueves • 6:00 p. m. a 7:00 p. m.',
    instructor: 'Equipo Docente Alekhins • Dirección MI Roberto Martín del Campo',
    priceMxn: 399,
    priceUsd: 24,
    billingPeriod: 'mes (desde)',
    plans: [
      { id: 'amateur-2d', label: 'Plan 2 días / semana', frequency: '2 días por semana', priceMxn: 399, priceUsd: 24 },
      { id: 'amateur-4d', label: 'Plan 4 días / semana', frequency: '4 días por semana', priceMxn: 799, priceUsd: 45 },
    ],
    featuredBadge: 'Menos de 1800 Elo',
    description:
      'Grupo diseñado para jugadores que buscan consolidar sus bases, eliminar errores tácticos, estructurar su repertorio de aperturas y ganar solidez estratégica en torneos y partidas en línea.',
    objectives: [
      'Fortalecer la visión táctica y reducir descuidos en el tablero.',
      'Comprender planes de medio juego y estructuras de peones.',
      'Construir un repertorio sólido con blancas y negras.',
      'Dominar finales prácticos fundamentales.'
    ],
    syllabus: [
      'Fundamentos tácticos y cálculo de variantes en 2 y 3 jugadas.',
      'Principios estratégicos de desarrollo, centro y actividad de piezas.',
      'Repertorio práctico contra 1.e4 y 1.d4.',
      'Finales básicos de peones, piezas menores y torres.',
      'Análisis de partidas de alumnos.'
    ],
    includes: [
      'Clases grupales en vivo de 6:00 p. m. a 7:00 p. m. (martes a jueves).',
      'Plan 2 días ($399 MXN/mes): 2 sesiones en vivo a elegir entre martes y jueves.',
      'Plan 4 días ($799 MXN/mes): 3 clases en vivo (mar–jue) + 1 sesión semanal de práctica dirigida y análisis.',
      'Material didáctico y ejercicios semanales.',
      'Acceso completo a la plataforma Chessgora.com.',
      'Sin plazos forzosos.'
    ],
    benefits: [
      'Progreso constante con metodología estructurada.',
      'Plataforma Chessgora.com incluida sin costo adicional.'
    ],
    materialsIncluded: ['Guías en PDF y archivos PGN', 'Ejercicios en Chessgora.com'],
    chessgoraIncluded: true,
  },

  // 2. Grupo Pro (> 1800 Elo)
  {
    id: 'prog-pro',
    slug: 'grupo-pro',
    name: 'Grupo Pro',
    subtitle: 'Recomendado para jugadores competitivos con rating superior a 1800 Elo.',
    category: 'PRO',
    level: 'Más de 1800 Elo',
    recommendedElo: 'Más de 1800 Elo (aprox.)',
    targetAge: 'Juvenil y Adultos competitivos',
    duration: 'Mensual renovable',
    sessionCount: 'Plan 2 días o Plan 4 días por semana',
    modality: 'Online en vivo (Chessgora.com)',
    schedule: 'Martes a jueves • 7:30 p. m. a 8:30 p. m.',
    instructor: 'MI Roberto Martín del Campo Cárdenas y cuerpo técnico FIDE',
    priceMxn: 399,
    priceUsd: 24,
    billingPeriod: 'mes (desde)',
    plans: [
      { id: 'pro-2d', label: 'Plan 2 días / semana', frequency: '2 días por semana', priceMxn: 399, priceUsd: 24 },
      { id: 'pro-4d', label: 'Plan 4 días / semana', frequency: '4 días por semana', priceMxn: 799, priceUsd: 45 },
    ],
    featuredBadge: 'Más de 1800 Elo',
    description:
      'Entrenamiento grupal de alto nivel para jugadores de torneo que buscan afinar el cálculo profundo, la profilaxis, el laboratorio de aperturas y la técnica de finales magistrales.',
    objectives: [
      'Desarrollar cálculo preciso en posiciones complejas y críticas.',
      'Dominar desequilibrios posicionales, profilaxis y técnica de conversión.',
      'Depurar el repertorio de aperturas con criterio magistral.',
      'Mejorar la toma de decisiones bajo presión de reloj.'
    ],
    syllabus: [
      'Cálculo profundo y método de jugadas candidatas.',
      'Estructuras avanzadas de peones y maniobras estratégicas.',
      'Finales teóricos y prácticos de nivel magistral (torres y piezas menores).',
      'Análisis crítico de partidas de torneo y clásicos comentados.'
    ],
    includes: [
      'Clases grupales en vivo de 7:30 p. m. a 8:30 p. m. (martes a jueves).',
      'Plan 2 días ($399 MXN/mes): 2 sesiones en vivo a elegir entre martes y jueves.',
      'Plan 4 días ($799 MXN/mes): 3 clases en vivo (mar–jue) + 1 sesión semanal de práctica dirigida y análisis.',
      'Bases PGN y ejercicios de alto nivel.',
      'Acceso completo a la plataforma Chessgora.com.',
      'Sin plazos forzosos.'
    ],
    benefits: [
      'Entrenamiento exigente orientado a competir y subir Elo FIDE/nacional.',
      'Plataforma Chessgora.com incluida sin costo adicional.'
    ],
    materialsIncluded: ['Bases PGN comentadas', 'Acceso al aula virtual Chessgora.com'],
    chessgoraIncluded: true,
  },

  // 3. Clases Personalizadas (1 a 1)
  {
    id: 'prog-personalizado',
    slug: 'entrenamiento-personalizado',
    name: 'Entrenamiento Personalizado 1 a 1',
    subtitle: 'Tu entrenamiento. Tu ritmo. Tus objetivos individuales.',
    category: 'PERSONALIZADO',
    level: 'Todos los niveles (adaptación 100% individual)',
    recommendedElo: 'Desde principiantes hasta aspirantes a titulación FIDE',
    targetAge: 'Todas las edades',
    duration: 'Paquete de 10 sesiones o sesión individual',
    sessionCount: 'Sesiones individuales de 60 minutos',
    modality: 'Online 1 a 1 interactivo y flexible',
    schedule: 'Horarios flexibles a convenir con el alumno',
    instructor: 'MI Roberto Martín del Campo Cárdenas (Titular Académico)',
    priceMxn: 5000,
    priceUsd: 275,
    billingPeriod: 'paquete de 10 sesiones ($600 MXN / $35 USD individual)',
    featuredBadge: 'Atención Directa MI',
    description:
      'El servicio de mayor atención individual de la Academia Alekhins. Cada alumno recibe un plan de entrenamiento individualizado impartido directamente por el Maestro Internacional Roberto Martín del Campo.',
    objectives: [
      'Diagnóstico minucioso del estilo de juego y corrección de debilidades específicas.',
      'Confección de repertorio personalizado según la personalidad ajedrecística del alumno.',
      'Análisis crítico de las partidas jugadas en torneos oficiales con corrección inmediata.'
    ],
    syllabus: [
      'Diagnóstico inicial y detección de patrones de error.',
      'Repertorio de aperturas a la medida del alumno.',
      'Cálculo táctico y técnica de visualización.',
      'Estrategia de medio juego y técnica en finales.',
      'Análisis de partidas propias y preparación para competencias.'
    ],
    includes: [
      'Sesiones individuales de 60 minutos.',
      'Plan de entrenamiento personalizado.',
      'Material didáctico y ejercicios específicos.',
      'Trabajo de aperturas, medio juego y finales.',
      'Análisis y corrección de partidas del alumno.',
      'Tareas y actividades para trabajar en casa.',
      'Acceso a la plataforma de entrenamiento Chessgora.com.'
    ],
    benefits: [
      'Atención y cátedra 100% individual del Maestro Internacional.',
      'Máxima flexibilidad de días y horarios.',
      'Avance hasta 3 veces más rápido que en metodologías genéricas.'
    ],
    materialsIncluded: ['Plan de trabajo personalizado', 'Archivos PGN comentados', 'Acceso a Chessgora.com'],
    chessgoraIncluded: true,
  },
];

export const COACHES: CoachProfile[] = [
  {
    id: 'coach-roberto-martin-del-campo',
    slug: 'roberto-martin-del-campo',
    name: 'MI Roberto Abel Martín del Campo Cárdenas',
    fideTitle: 'Maestro Internacional & Entrenador FIDE (FIDE Trainer)',
    fideId: '5100046',
    role: 'Director Académico & Fundador',
    nationality: 'México (FIDE)',
    avatarUrl: '/maestro-roberto-partida.jpg',
    ratingPeak: 2485,
    ratingCurrent: 2360,
    experienceYears: 38,
    bio:
      'Una de las leyendas vivientes más laureadas del ajedrez mexicano e internacional. Maestro Internacional FIDE y Entrenador Oficial FIDE (FIDE Trainer). Medalla de Oro en la Olimpiada Mundial de Novi Sad 1990, Campeón Panamericano Juvenil, múltiple Campeón Nacional Abierto y formador de decenas de maestros y medallistas mundiales infantiles y juveniles.',
    achievements: [
      'Maestro Internacional FIDE y Entrenador Certificado FIDE (FIDE Trainer).',
      'Rating FIDE más alto alcanzado: 2485 puntos Elo.',
      'Medalla de Oro en la Olimpiada Mundial de Ajedrez celebrada en Novi Sad 1990.',
      '4 veces representante olímpico de México: Salónica 1988, Novi Sad 1990, Manila 1992 y Elista 1998.',
      'Campeón Panamericano Juvenil en Asunción, Paraguay (1987).',
      'Medalla de Plata individual en el Campeonato Mundial Sub-26 en Curitiba, Brasil (1993).',
      'Campeón Nacional Abierto de México (1994, 1995, 2005 Copa Cinco de Mayo).',
      'Bicampeón del Torneo Internacional "Carlos Torre Repetto" (1987, 1996).',
      'Co-Campeón Senior en ambas ediciones del Torneo US Masters en Charlotte, Estados Unidos (2021 y 2022).',
      'Entrenador de Matías Martínez Flores (3er Lugar en el Campeonato Mundial Escolar Sub-12 Panamá 2022).',
      'Entrenador de las Selecciones de Chihuahua (múltiple campeón nacional), Tabasco (Campeón Nacional 2005) y de la UNAM.'
    ],
    specialties: [
      'Cálculo profundo de variantes y visualización forzada.',
      'Construcción y depuración de repertorio magistral con blancas y negras.',
      'Estrategia de la Escuela Soviética y técnica posicional depurada.',
      'Técnica de finales prácticos y teóricos.',
      'Psicología competitiva y preparación específica frente a rivales de élite.'
    ],
    teachingStyle:
      'Metódico, riguroso, de alta exigencia analítica pero sumamente cercano y motivador. Aplica la disciplina clásica de la Escuela Soviética complementada con herramientas de análisis moderno y bases de datos.',
    programsTaught: [
      'Entrenamiento Personalizado 1 a 1',
      'Grupo Pro (+1800 Elo)',
      'Grupo Amateur (-1800 Elo)'
    ]
  },
  {
    id: 'coach-pedagogia-inicial',
    slug: 'equipo-pedagogia-inicial',
    name: 'Cuerpo Docente de Iniciación & Desarrollo',
    fideTitle: 'Entrenadores Certificados FIDE / FENAMAC',
    role: 'Especialistas en Ajedrez Infantil & Juvenil',
    nationality: 'México / Internacional',
    avatarUrl: '/maestro-roberto.jpg',
    experienceYears: 12,
    bio:
      'Equipo pedagógico interdisciplinario avalado por la Academia Alekhins para la formación inicial, desarrollo de pensamiento lógico y enseñanza dinámica para niños y aficionados en etapas de desarrollo.',
    achievements: [
      'Certificaciones oficiales FIDE School Instructor y FENAMAC.',
      'Cientos de alumnos iniciados con éxito en competiciones escolares e infantiles.',
      'Metodología lúdico-progresiva que garantiza motivación y retención.'
    ],
    specialties: [
      'Pedagogía infantil temprana (desde 6 años).',
      'Estimulación cognitiva y hábitos de estudio a través del ajedrez.',
      'Táctica básica, visión espacial y finales elementales.'
    ],
    teachingStyle:
      'Dinámico, empático, visual e interactivo. Logra que los alumnos disfruten cada partida mientras adquieren disciplina de razonamiento.',
    programsTaught: [
      'Grupo Amateur (-1800 Elo)'
    ]
  }
];

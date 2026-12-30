export interface ArticleEntry {
  id: string;
  slug: string;
  title: string;
  category: string;
  authorName: string;
  coverImage: string;
  excerpt: string;
  readingMinutes: number;
  publishedAt: string;
  fen?: string;
  fenCaption?: string;
  ctaLabel?: string;
  ctaHref?: string;
  content: string;
}

export const ARTICLE_CATALOG: ArticleEntry[] = [
  {
    id: 'art-1',
    slug: 'como-construir-repertorio-aperturas-solido',
    title: 'Cómo Construir un Repertorio de Aperturas Sólido y Dinámico',
    category: 'Aperturas',
    authorName: 'MI Roberto Martín del Campo',
    coverImage: '/disculpen_las_aperturas_2.jpg',
    excerpt:
      'Aprende a estructurar tus primeras jugadas según tu estilo de juego, comprendiendo los planes típicos de medio juego en lugar de memorizar variantes de forma mecánica.',
    readingMinutes: 6,
    publishedAt: '2026-09-15',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 4 6',
    fenCaption: 'Estructura clásica de Apertura Italiana: comprensión de planes sobre memorización ciega.',
    ctaLabel: 'Evaluar mi nivel de repertorio',
    ctaHref: '/evaluacion',
    content: `Uno de los errores más frecuentes en jugadores entre 1000 y 1800 puntos Elo es intentar memorizar líneas de 15 o 20 jugadas de Grandes Maestros sin comprender las ideas estratégicas detrás de cada movimiento.

En Academia Alekhins enseñamos que la apertura es únicamente el puente hacia el medio juego. Antes de memorizar una variante aguda, debes responder tres preguntas fundamentales:

1. ¿Qué estructura de peones buscas obtener al salir de la jugada 10?
2. ¿Cuál es tu pieza menos activa y por qué casilla o diagonal debe mejorar?
3. ¿Dónde se producirán las rupturas temáticas de peón para abrir columnas o debilitar al rey enemigo?

Cómo estructurar un repertorio práctico en 3 pasos:
• Define una respuesta principal frente a 1.e4 y otra frente a 1.d4/1.c4 que compartan patrones estratégicos similares.
• Revisa al menos 15 partidas modelo de Maestros Internacionales o Grandes Maestros en esas mismas estructuras para absorber los planes típicos de medio juego.
• Analiza tus propias partidas tras cada torneo o sesión en Chessgora.com para detectar exactamente dónde te desviaste de las ideas temáticas, no solo de la teoría.`,
  },
  {
    id: 'art-2',
    slug: 'el-arte-de-la-profilaxis-en-el-medio-juego',
    title: 'El Arte de la Profilaxis en el Medio Juego: Prevenir Antes de Atacar',
    category: 'Estrategia',
    authorName: 'MI Roberto Martín del Campo',
    coverImage: '/tablero-de-ajedrez-con-logotipo-de-la-uscf-escaques-de-57-cms.jpg',
    excerpt:
      'La profilaxis es el sello de los grandes campeones mundiales como Petrosián y Kárpov. Descubre cómo anticipar las amenazas del rival antes de ejecutar tus propios planes.',
    readingMinutes: 7,
    publishedAt: '2026-08-20',
    fen: 'r2qr1k1/1p1nbppp/p2p1n2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R w - - 2 12',
    fenCaption: 'Posición típica de Siciliana Ataque Inglés: ¿qué jugada preventiva consolida antes de lanzar g4?',
    ctaLabel: 'Conocer Programa Alto Rendimiento',
    ctaHref: '/programas',
    content: `Cuando un jugador amateur evalúa una posición, suele preguntar únicamente: "¿Qué quiero hacer yo en las próximas tres jugadas?". El maestro titulado hace primero la pregunta inversa: "¿Qué amenaza o plan tiene mi oponente si le tocara jugar dos veces seguidas?".

Ese hábito mental es la profilaxis: neutralizar los recursos activos del adversario antes de iniciar nuestra propia ofensiva.

Tres reglas de oro para aplicar profilaxis en torneo:
• Pregunta "¿Para qué jugó eso?" después de cada movimiento rival, incluso cuando parezca tranquilo.
• Limita las rupturas liberadoras del rival (como ...d5 en estructuras sicilianas o ...f5 en estructuras cerradas) antes de comprometer tus peones del flanco.
• Recuerda que una jugada profiláctica bien cronometrada (como h3, Rb1 o Te1) suele ahorrar varios tiempos defensivos más adelante y desespera a rivales impacientes.`,
  },
  {
    id: 'art-3',
    slug: 'tecnica-indispensable-finales-torres-philidor-lucena',
    title: 'Técnica Indispensable en Finales de Torres: La Posición de Lucena y Philidor',
    category: 'Finales',
    authorName: 'MI Roberto Martín del Campo',
    coverImage: '/713QtLhmJiL._AC_SX679_.jpg',
    excerpt:
      'Más del 50% de los finales en competición involucran torres. Domina el puente de Lucena para ganar y el método de Philidor para salvar tablas con peón de menos.',
    readingMinutes: 8,
    publishedAt: '2026-07-10',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
    fenCaption: 'Posición clásica de Lucena: el bando fuerte construye el "puente" con 1.Tc4 seguido de Tc1-d1/e4.',
    ctaLabel: 'Ver libros de finales en Tienda',
    ctaHref: '/tienda?categoria=libros',
    content: `No importa cuánto tiempo dediques a memorizar aperturas: si desconoces los finales teóricos fundamentales de torres, dejarás escapar medio punto o el punto completo tras cuatro horas de lucha.

1. La Defensa de Philidor (para hacer tablas con peón de menos):
Cuando tu rey está delante del peón enemigo y el peón aún no ha alcanzado la sexta fila, mantén tu torre en la tercera fila (sexta para las negras) cortando el paso del rey contrario. En cuanto el peón avance a la sexta fila, lleva la torre a la primera fila para dar jaques continuos por detrás.

2. La Posición de Lucena (para ganar con peón de más):
Cuando tu rey está en octava fila delante del peón en séptima y la torre rival corta tu salida lateral, recuerda la técnica del "puente":
• Desaloja al rey rival a una columna de distancia si es posible.
• Lleva tu torre a la cuarta fila (c4/f4 según el flanco) antes de sacar tu rey, para poder interponer la torre frente a los jaques verticales desde la retaguardia.`,
  },
  {
    id: 'art-4',
    slug: 'como-elegir-reloj-tablero-ajedrez-torneo',
    title: 'Guía de Compra FIDE: Cómo Elegir tu Primer Set Staunton y Reloj Digital',
    category: 'Guías de Material',
    authorName: 'MI Roberto Martín del Campo',
    coverImage: '/tablero-de-ajedrez-con-logotipo-de-la-uscf-escaques-de-57-cms.jpg',
    excerpt:
      'Evita comprar material fuera de medida. Especificaciones oficiales FIDE de peso Staunton #6, tableros de vinil vs. neopreno y relojes digitales con incremento.',
    readingMinutes: 6,
    publishedAt: '2026-10-05',
    ctaLabel: 'Explorar Sets y Relojes FIDE en Tienda',
    ctaHref: '/tienda?categoria=relojes',
    content: `Elegir el equipo correcto marca una enorme diferencia en la comodidad durante partidas largas y evita inconvenientes al llegar a un torneo oficial avalado por FENAMAC o FIDE.

1. Medidas oficiales de piezas y tablero:
• El tamaño estándar internacional es Staunton #6 (altura de rey cercana a 9.5 cm / 3.75 pulgadas).
• Procura que las piezas tengan peso adicional ("triple weighted") y base afelpada para que no vuelquen en apuros de tiempo.
• El tablero debe contar con escaques de 5.0 a 5.7 cm y coordenadas alfanuméricas si estás en etapa formativa.
• ¿Vinil o Mousepad (Neopreno)? El vinil es económico, lavable y ligero; el mousepad de neopreno siempre queda 100% plano al instante y amortigua el golpe en partidas blitz.

2. Qué buscar en un reloj digital de ajedrez:
• Debe incluir modo Fischer (incremento en segundos por jugada) y modo Bronstein/Delay para ritmos oficiales.
• Los referentes indiscutibles en torneos oficiales son DGT 2010, DGT 2500 y DGT 3000; para entrenamiento diario o presupuestos escolares, el reloj Leap ofrece gran precisión y durabilidad.`,
  },
  {
    id: 'art-5',
    slug: 'beneficios-ajedrez-ninos-edad-recomendada',
    title: 'Ajedrez para Niños: Beneficios Cognitivos y a Qué Edad Empezar',
    category: 'Pedagogía Infantil',
    authorName: 'Equipo Docente Academia Alekhins',
    coverImage: '/maestro-roberto-tablero.jpg',
    excerpt:
      'Cómo el ajedrez fortalece la concentración, el cálculo lógico y la toma de decisiones en niños desde los 6 años sin convertirse en memorización aburrida.',
    readingMinutes: 5,
    publishedAt: '2026-10-18',
    ctaLabel: 'Hacer Diagnóstico para Mi Hijo (60 seg)',
    ctaHref: '/evaluacion',
    content: `Muchos padres preguntan cuál es la edad ideal para que su hijo comience clases formales de ajedrez. Nuestra experiencia en Academia Alekhins confirma que a partir de los 6 años los niños ya cuentan con la madurez atencional necesaria para disfrutar sesiones dinámicas de 60 minutos.

Beneficios comprobados en el desarrollo académico y emocional:
• Atención sostenida y memoria de trabajo: aprender a verificar el tablero completo antes de mover reduce la impulsividad.
• Pensamiento consecuencial: cada jugada tiene respuesta del rival; el alumno aprende a anticipar efectos de sus decisiones.
• Manejo sano de la derrota y resiliencia: analizar por qué se perdió una partida transforma la frustración en aprendizaje objetivo.

En nuestro Grupo de Ajedrez Inicial combinamos clases en vivo amigables, retos visuales semanales y práctica protegida en Chessgora.com.`,
  },
  {
    id: 'art-6',
    slug: 'siete-errores-frenan-tu-elo-como-corregirlos',
    title: '7 Errores que Frenan tu Progreso de Elo (y Cómo Corregirlos con Método)',
    category: 'Alto Rendimiento',
    authorName: 'MI Roberto Martín del Campo',
    coverImage: '/maestro-roberto-partida.jpg',
    excerpt:
      '¿Juegas decenas de partidas blitz al día pero tu rating sigue estancado? Identifica los 7 bloqueos metodológicos más comunes y cómo romper tu techo.',
    readingMinutes: 7,
    publishedAt: '2026-11-02',
    ctaLabel: 'Solicitar Diagnóstico & Plan 1 a 1',
    ctaHref: '/clases-personalizadas',
    content: `Estancarse durante meses en el mismo rango de Elo rara vez se debe a falta de talento. Casi siempre responde a hábitos de estudio desordenados:

1. Jugar exceso de Blitz (3+0) sin analizar ninguna partida después.
2. Estudiar solo aperturas mientras se pierden partidas por errores tácticos elementales en 1 o 2 jugadas.
3. No practicar finales prácticos con reloj.
4. Mover por impulso en posiciones críticas sin aplicar un árbol claro de jugadas candidatas.
5. Descuidar el estado físico y el manejo del reloj en torneos presenciales.
6. Aprender con videos aislados sin un temario secuencial.
7. No contar con retroalimentación experta de un entrenador titulado que detecte puntos ciegos en tu razonamiento.

La solución pasa por equilibrar tu semana: 40% cálculo y táctica diaria, 30% análisis profundo de tus propias partidas lentas, 20% finales y estrategia posicional, y 10% ajuste de aperturas.`,
  },
  {
    id: 'art-7',
    slug: 'calculo-variantes-metodo-jugadas-candidatas',
    title: 'Cálculo de Variantes: El Método de las Jugadas Candidatas en Competición',
    category: 'Táctica y Cálculo',
    authorName: 'MI Roberto Martín del Campo',
    coverImage: '/apertura italiana.jpg',
    excerpt:
      'Aprende a ordenar tu cálculo mental revisando jaques, capturas y amenazas forzadas para eliminar despistes tácticos en el tablero.',
    readingMinutes: 6,
    publishedAt: '2026-11-12',
    fen: 'r1b2rk1/pp1nqppp/2p1pn2/3p4/2PP4/2NBPN2/PPQ2PPP/R3K2R w KQ - 2 10',
    fenCaption: 'Posición de medio juego cerrado: selecciona 3 jugadas candidatas antes de calcular variantes.',
    ctaLabel: 'Ver Partida Analizada por GothamChess',
    ctaHref: '/videos',
    content: `Inspirado en los grandes clásicos de la Escuela Soviética, el cálculo ordenado comienza siempre seleccionando un grupo breve de "jugadas candidatas" antes de profundizar en cualquier línea.

Orden de prioridad al calcular en una posición táctica:
1. Jaques (incluso los aparentemente absurdos o sacrificios de desviación).
2. Capturas que alteran el equilibrio material o eliminan defensores clave.
3. Amenazas directas contra piezas sin sostén o puntos débiles alrededor del rey.

Nunca calcules la misma variante dos veces en desorden ("pensamiento circular"). Evalúa una candidata hasta una posición clara, fija tu veredicto y pasa a la siguiente.`,
  },
  {
    id: 'art-8',
    slug: 'guia-ajedrez-escolar-colegios-clubes-mexico',
    title: 'Cómo Implementar un Taller o Programa Curricular de Ajedrez Exitoso en tu Colegio',
    category: 'Escuelas y Clubes',
    authorName: 'Dirección Académica Alekhins',
    coverImage: '/chess-knight.jpg',
    excerpt:
      'Claves para directivos escolares y coordinadores deportivos: currículo por grado, capacitación docente, equipamiento duradero y torneos intercolegiales.',
    readingMinutes: 5,
    publishedAt: '2026-11-25',
    ctaLabel: 'Cotizar Convenio Escolar',
    ctaHref: '/clubes-y-escuelas',
    content: `Cada vez más colegios y universidades integran el ajedrez dentro de su currículo por su impacto directo en la lógica matemática, la comprensión lectora y la autorregulación de los alumnos.

Para que un proyecto escolar perdure más allá del primer trimestre necesita cuatro pilares:
1. Plan de estudios graduado por edades (Primaria Baja, Primaria Alta, Secundaria y Preparatoria).
2. Material reglamentario resistente que no se extravíe ni rompa en pocas semanas.
3. Seguimiento digital homogéneo (como el entorno de Chessgora.com) para que los alumnos practiquen entre clases.
4. Festivales y torneos internos que motiven a toda la comunidad educativa y familias.`,
  },
];

export function getArticleBySlug(slug: string): ArticleEntry | undefined {
  return ARTICLE_CATALOG.find((a) => a.slug === slug);
}


'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Timer,
  Brain,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Crown,
  Send,
  MessageCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ChessFenViewer } from '@/components/chess/ChessFenViewer';
import { submitLeadAction } from '@/lib/actions';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '525525350012';

/* ============================================================
   TIPOS
============================================================ */
type Category = 'Reglas' | 'Táctica' | 'Aperturas' | 'Estrategia' | 'Finales' | 'Cálculo';

interface ChessQuestion {
  kind: 'chess';
  id: string;
  category: Category;
  level: 1 | 2 | 3 | 4;
  prompt: string;
  fen?: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface ProfileQuestion {
  kind: 'profile';
  id: 'who' | 'age' | 'exp' | 'goal' | 'time';
  prompt: string;
  hint?: string;
  options: { label: string; value: number }[];
}

type Item = ProfileQuestion | ChessQuestion;
type Mode = 'quick' | 'complete';
type Stage = 'intro' | 'quiz' | 'result';

/* ============================================================
   PERFIL DEL JUGADOR (no puntúa)
============================================================ */
const PROFILE: ProfileQuestion[] = [
  {
    kind: 'profile',
    id: 'who',
    prompt: '¿Para quién es la evaluación?',
    options: [
      { label: 'Para mí', value: 0 },
      { label: 'Para mi hijo/a', value: 1 },
      { label: 'Para un grupo, club o escuela', value: 2 },
    ],
  },
  {
    kind: 'profile',
    id: 'age',
    prompt: '¿Qué edad tiene el jugador?',
    options: [
      { label: '6 a 9 años', value: 0 },
      { label: '10 a 13 años', value: 1 },
      { label: '14 a 17 años', value: 2 },
      { label: '18 a 39 años', value: 3 },
      { label: '40 años o más', value: 4 },
    ],
  },
  {
    kind: 'profile',
    id: 'exp',
    prompt: '¿Cómo describirías la experiencia actual del jugador?',
    hint: 'Elige la opción que más se acerque; el test te ubicará con más precisión.',
    options: [
      { label: 'Está empezando (conoce poco o nada las reglas)', value: 0 },
      { label: 'Conoce las reglas y juega de forma casual', value: 1 },
      { label: 'Juega en línea con regularidad (rating aprox. menor a 1200)', value: 2 },
      { label: 'Ha jugado torneos escolares o de club (1200 – 1600)', value: 3 },
      { label: 'Jugador de torneo (1600 – 2000)', value: 4 },
      { label: 'Jugador avanzado o titulado nacional (2000+)', value: 5 },
    ],
  },
  {
    kind: 'profile',
    id: 'goal',
    prompt: '¿Cuál es el objetivo principal?',
    options: [
      { label: 'Aprender desde cero con bases sólidas', value: 0 },
      { label: 'Mejorar mi nivel de forma constante', value: 1 },
      { label: 'Prepararme para competir en torneos', value: 2 },
      { label: 'Alto rendimiento: buscar títulos y normas', value: 3 },
      { label: 'Entrenar de forma individual con el Maestro', value: 4 },
    ],
  },
  {
    kind: 'profile',
    id: 'time',
    prompt: '¿Cuánto tiempo semanal puede dedicar al ajedrez?',
    options: [
      { label: '2 a 3 horas por semana', value: 0 },
      { label: '4 a 6 horas por semana', value: 1 },
      { label: '7 horas o más por semana', value: 2 },
    ],
  },
];

/* ============================================================
   BANCO DE PREGUNTAS DE AJEDREZ
   - QUICK: evaluación de ~10 minutos
   - EXTRA: preguntas adicionales para la evaluación completa
============================================================ */
const QUICK: ChessQuestion[] = [
  {
    kind: 'chess',
    id: 'q-peon',
    category: 'Reglas',
    level: 1,
    prompt: '¿Cuál de estas piezas nunca puede retroceder?',
    options: ['Alfil', 'Peón', 'Caballo', 'Torre'],
    correct: 1,
    explanation: 'El peón solo avanza. Al llegar a la última fila se corona y se convierte en otra pieza.',
  },
  {
    kind: 'chess',
    id: 'q-enroque',
    category: 'Reglas',
    level: 1,
    prompt: '¿Cuál de estas condiciones impide enrocar?',
    options: [
      'Haber movido ya el rey o la torre implicada',
      'Tener un peón en la columna h',
      'Haber capturado una pieza antes',
      'Estar en la jugada 10 o posterior',
    ],
    correct: 0,
    explanation:
      'Solo se puede enrocar si ni el rey ni esa torre se han movido, no hay piezas entre ellos y el rey no pasa por casillas atacadas ni está en jaque.',
  },
  {
    kind: 'chess',
    id: 'q-valores',
    category: 'Reglas',
    level: 1,
    prompt: '¿Cuál es el valor relativo aproximado de las piezas?',
    options: [
      'Peón 1, caballo 2, alfil 4, torre 6, dama 10',
      'Todas las piezas menores valen 5',
      'Peón 1, caballo y alfil 3, torre 5, dama 9',
      'Peón 2, caballo 3, torre 4, dama 8',
    ],
    correct: 2,
    explanation: 'Escala clásica: peón 1, caballo y alfil 3, torre 5 y dama 9. Sirve para decidir cambios y sacrificios.',
  },
  {
    kind: 'chess',
    id: 'q-escolar',
    category: 'Táctica',
    level: 1,
    prompt: 'Juegan blancas. ¿Cuál es la mejor jugada?',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    options: ['Qxe5+', 'Bxf7+', 'Qxf7#', 'Qh4'],
    correct: 2,
    explanation:
      'Qxf7 es jaque mate (el famoso «mate del pastor»): la dama está protegida por el alfil de c4 y el rey no tiene casillas de escape.',
  },
  {
    kind: 'chess',
    id: 'q-backrank',
    category: 'Táctica',
    level: 1,
    prompt: 'Juegan blancas. ¿Cómo se gana de inmediato?',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    options: ['Rd1', 'Re8#', 'Kf1', 'Re7'],
    correct: 1,
    explanation:
      'Mate de la última fila: el rey negro está encerrado por sus propios peones y no puede escapar del jaque de la torre.',
  },
  {
    kind: 'chess',
    id: 'q-fork',
    category: 'Táctica',
    level: 2,
    prompt: 'Juegan blancas. ¿Qué jugada gana material?',
    fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
    options: ['Nf6+', 'Nb6', 'Nc7+', 'Ne3'],
    correct: 2,
    explanation: 'Nc7+ es una horquilla: ataca al rey y a la torre de a8 al mismo tiempo, y las blancas ganan la torre.',
  },
  {
    kind: 'chess',
    id: 'q-principios',
    category: 'Aperturas',
    level: 1,
    prompt: '¿Cuáles son los principios básicos de la apertura?',
    options: [
      'Mover muchas veces la misma pieza',
      'Desarrollar las piezas, controlar el centro y enrocar',
      'Sacar la dama lo antes posible',
      'Avanzar todos los peones laterales',
    ],
    correct: 1,
    explanation: 'Desarrollo rápido, control del centro y seguridad del rey son la base de toda apertura sana.',
  },
  {
    kind: 'chess',
    id: 'q-ruy',
    category: 'Aperturas',
    level: 2,
    prompt: 'Tras 1.e4 e5 2.Cf3 Cc6 3.Ab5, ¿qué apertura se juega?',
    options: ['Apertura Italiana', 'Defensa Siciliana', 'Apertura Española (Ruy López)', 'Gambito de Rey'],
    correct: 2,
    explanation: 'La jugada 3.Ab5 caracteriza a la Apertura Española o Ruy López, una de las más antiguas y profundas.',
  },
  {
    kind: 'chess',
    id: 'q-opposition',
    category: 'Finales',
    level: 3,
    prompt: 'Juegan negras. Rey y peón contra rey: ¿cuál es el resultado con juego correcto?',
    fen: '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1',
    options: [
      'Tablas',
      'Ganan las negras',
      'Ganan las blancas, aunque muevan las negras',
      'Depende de quién tenga el turno',
    ],
    correct: 2,
    explanation:
      'El rey blanco ocupa una casilla clave delante del peón (en la sexta fila). Con el rey ahí, el peón corona sin importar a quién le toque mover.',
  },
  {
    kind: 'chess',
    id: 'q-clavada',
    category: 'Táctica',
    level: 2,
    prompt: '¿Qué es una clavada?',
    options: [
      'Una pieza que no puede moverse sin exponer a otra de mayor valor',
      'Una pieza capturada por un peón',
      'Un jaque que no se puede evitar',
      'Un movimiento de peón de dos casillas',
    ],
    correct: 0,
    explanation: 'La pieza clavada está alineada con otra más valiosa (o el rey) y moverla sería perder material o ilegal.',
  },
  {
    kind: 'chess',
    id: 'q-columna',
    category: 'Estrategia',
    level: 2,
    prompt: '¿Por qué las torres son más fuertes en columnas abiertas?',
    options: [
      'Porque ahí pueden penetrar hasta la séptima y octava fila rival',
      'Porque en columnas abiertas no pueden ser atacadas',
      'Porque se mueven en diagonal',
      'Porque dan jaque automáticamente',
    ],
    correct: 0,
    explanation: 'Sin peones que las bloqueen, las torres ganan movilidad y pueden invadir el campo contrario.',
  },
  {
    kind: 'chess',
    id: 'q-rey-activo',
    category: 'Finales',
    level: 2,
    prompt: 'En el final de la partida, ¿qué papel debe tener el rey?',
    options: [
      'Quedarse siempre en el enroque',
      'Ser una pieza activa y centralizada',
      'Evitar el centro del tablero',
      'Permanecer detrás de los peones',
    ],
    correct: 1,
    explanation: 'Con pocas piezas el rey deja de ser vulnerable y se convierte en una pieza de combate.',
  },
];

const EXTRA: ChessQuestion[] = [
  {
    kind: 'chess',
    id: 'e-ahogado',
    category: 'Finales',
    level: 2,
    prompt: 'Juegan negras. ¿Cuál es el resultado?',
    fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
    options: ['Ganan las negras', 'Tablas por rey ahogado', 'Jaque mate', 'Las negras juegan Rg8'],
    correct: 1,
    explanation:
      'El rey negro no está en jaque pero no tiene ninguna casilla libre ni otra pieza que mover: es rey ahogado, es decir, tablas.',
  },
  {
    kind: 'chess',
    id: 'e-oposicion',
    category: 'Finales',
    level: 3,
    prompt: 'En finales de rey y peón, ¿qué significa «tener la oposición»?',
    options: [
      'Que los reyes están frente a frente, con una casilla entre ellos, y el rival debe mover',
      'Que el rey está en una esquina',
      'Que tienes más peones que el rival',
      'Que tu rey puede dar jaque',
    ],
    correct: 0,
    explanation:
      'Quien tiene la oposición obliga al rival a ceder el paso. Es el concepto base para ganar o salvar finales de peones.',
  },
  {
    kind: 'chess',
    id: 'e-cuadrado',
    category: 'Finales',
    level: 3,
    prompt: '¿Para qué sirve la «regla del cuadrado»?',
    options: [
      'Para saber si el rey puede alcanzar a un peón pasado antes de que corone',
      'Para calcular el valor de las piezas',
      'Para decidir qué torre cambiar',
      'Para enrocar con seguridad',
    ],
    correct: 0,
    explanation: 'Se dibuja un cuadrado desde el peón hasta la fila de coronación: si el rey rival entra en él, alcanza al peón.',
  },
  {
    kind: 'chess',
    id: 'e-lucena',
    category: 'Finales',
    level: 4,
    prompt: 'En la posición de Lucena (torre y peón en séptima contra torre), ¿cuál es la técnica ganadora?',
    options: [
      'Avanzar el rey sin más',
      'Construir el «puente»: colocar la torre en la cuarta fila para proteger al rey de los jaques',
      'Cambiar las torres inmediatamente',
      'Sacrificar el peón para ahogar al rival',
    ],
    correct: 1,
    explanation: 'El puente (torre a la cuarta fila) cubre al rey de los jaques laterales y permite coronar el peón.',
  },
  {
    kind: 'chess',
    id: 'e-philidor',
    category: 'Finales',
    level: 4,
    prompt: 'En la posición de Philidor (torre contra torre y peón), ¿qué método defensivo es el clásico?',
    options: [
      'Mantener la torre en la tercera fila (desde la perspectiva defensora) y dar jaques por detrás cuando el peón avance a la sexta',
      'Atacar el peón con el rey inmediatamente',
      'Cambiar torres a toda costa',
      'Dejar la torre en la primera fila',
    ],
    correct: 0,
    explanation:
      'La torre en la tercera fila impide que el rey rival avance; cuando el peón llega a la sexta, los jaques desde atrás salvan las tablas.',
  },
  {
    kind: 'chess',
    id: 'e-alfil-malo',
    category: 'Estrategia',
    level: 2,
    prompt: '¿Qué es un «alfil malo»?',
    options: [
      'Un alfil que ya fue capturado',
      'Un alfil cuyos peones propios están en casillas de su mismo color, limitando su acción',
      'Un alfil en la esquina del tablero',
      'Un alfil que da jaque al descubierto',
    ],
    correct: 1,
    explanation: 'Los peones propios bloquean al alfil. Una buena práctica es cambiarlo o reubicar la estructura de peones.',
  },
  {
    kind: 'chess',
    id: 'e-peon-aislado',
    category: 'Estrategia',
    level: 3,
    prompt: '¿Cuál es la principal debilidad de un peón aislado?',
    options: [
      'Que no puede avanzar',
      'No puede ser defendido por otros peones y la casilla frente a él es un buen puesto para las piezas rivales',
      'Que siempre se pierde en la apertura',
      'Que bloquea al rey',
    ],
    correct: 1,
    explanation:
      'Sin peones vecinos que lo protejan, depende de las piezas. A cambio suele dar actividad, por lo que conviene valorarlo según la posición.',
  },
  {
    kind: 'chess',
    id: 'e-puesto-avanzado',
    category: 'Estrategia',
    level: 3,
    prompt: '¿Qué caracteriza a un buen «puesto de avanzada» para un caballo?',
    options: [
      'Está en la primera fila',
      'Es una casilla en territorio rival que ya no puede ser atacada por peones contrarios',
      'Es una casilla de borde',
      'Es cualquier casilla central',
    ],
    correct: 1,
    explanation:
      'Un caballo bien instalado y protegido por un peón, que no puede expulsarse con peones, suele ser decisivo.',
  },
  {
    kind: 'chess',
    id: 'e-cambios',
    category: 'Estrategia',
    level: 3,
    prompt: 'Si tienes ventaja material, ¿qué conviene hacer en general?',
    options: [
      'Evitar cualquier cambio',
      'Cambiar piezas (no peones) para simplificar hacia un final ganado',
      'Cambiar peones y conservar todas las piezas',
      'Atacar el flanco de rey sin plan',
    ],
    correct: 1,
    explanation:
      'Con ventaja de material, cambiar piezas aumenta el peso relativo de esa ventaja. Los peones, en cambio, conviene conservarlos.',
  },
  {
    kind: 'chess',
    id: 'e-zugzwang',
    category: 'Estrategia',
    level: 3,
    prompt: '¿Qué es el «zugzwang»?',
    options: [
      'Un tipo de jaque mate',
      'Una situación en la que tener que mover empeora la posición',
      'Una jugada de enroque largo',
      'Un sacrificio de dama',
    ],
    correct: 1,
    explanation: 'En zugzwang cualquier jugada legal deteriora la posición. Es clave en finales de peones y torre.',
  },
  {
    kind: 'chess',
    id: 'e-pareja-alfiles',
    category: 'Estrategia',
    level: 4,
    prompt: '¿En qué tipo de posiciones suele ser más valiosa la pareja de alfiles?',
    options: [
      'En posiciones cerradas con muchos peones bloqueados',
      'En posiciones abiertas con diagonales largas',
      'Nunca vale más que dos caballos',
      'Solo en el final de torres',
    ],
    correct: 1,
    explanation:
      'La pareja de alfiles barre ambas diagonales y gana valor cuando la posición se abre y hay espacio en el tablero.',
  },
  {
    kind: 'chess',
    id: 'e-gambito-dama',
    category: 'Aperturas',
    level: 2,
    prompt: 'Tras 1.d4 d5 2.c4, ¿qué apertura es?',
    options: ['Defensa India de Rey', 'Gambito de Dama', 'Defensa Francesa', 'Apertura Inglesa'],
    correct: 1,
    explanation:
      'El Gambito de Dama ofrece el peón de c para controlar el centro. Es una de las aperturas más sólidas y clásicas.',
  },
  {
    kind: 'chess',
    id: 'e-siciliana',
    category: 'Aperturas',
    level: 3,
    prompt: '1.e4 c5 (Defensa Siciliana): ¿qué característica define esta apertura?',
    options: [
      'Las negras buscan igualdad simétrica',
      'Las negras luchan por el control de d4 desde el flanco y crean desequilibrios asimétricos',
      'Las negras entregan el centro sin compensación',
      'Las blancas obtienen siempre ventaja forzada',
    ],
    correct: 1,
    explanation:
      'La Siciliana genera estructuras asimétricas y un juego muy dinámico, por eso es la respuesta más combativa a 1.e4.',
  },
  {
    kind: 'chess',
    id: 'e-errores-apertura',
    category: 'Aperturas',
    level: 2,
    prompt: '¿Cuál es un error típico en la apertura?',
    options: [
      'Enrocar pronto',
      'Sacar la dama temprano y mover varias veces la misma pieza sin necesidad',
      'Desarrollar caballos antes que alfiles',
      'Controlar el centro con peones',
    ],
    correct: 1,
    explanation: 'Perder tiempos con la dama o repitiendo piezas permite al rival ganar tempo y desarrollo.',
  },
  {
    kind: 'chess',
    id: 'e-descubierto',
    category: 'Táctica',
    level: 2,
    prompt: '¿Qué es un jaque a la descubierta?',
    options: [
      'Un jaque dado por el peón',
      'Mover una pieza para que otra, que estaba detrás, dé jaque',
      'Un jaque con la dama sola',
      'Un jaque que se evita con el enroque',
    ],
    correct: 1,
    explanation:
      'La pieza que se mueve puede, además, crear una segunda amenaza: por eso el jaque descubierto es tan poderoso.',
  },
  {
    kind: 'chess',
    id: 'e-desviacion',
    category: 'Táctica',
    level: 3,
    prompt: '¿En qué consiste la «desviación» como motivo táctico?',
    options: [
      'En alejar a una pieza defensora de su tarea para explotar una debilidad',
      'En cambiar el color de las casillas',
      'En retirar el rey del jaque',
      'En avanzar peones laterales',
    ],
    correct: 0,
    explanation:
      'Forzar a una pieza a abandonar la defensa (normalmente con un sacrificio) deja desprotegido un objetivo clave.',
  },
  {
    kind: 'chess',
    id: 'e-calidad',
    category: 'Cálculo',
    level: 3,
    prompt: '¿Qué significa «sacrificar la calidad»?',
    options: [
      'Entregar una torre por una pieza menor (alfil o caballo)',
      'Entregar la dama por una torre',
      'Ceder un peón en la apertura',
      'Jugar sin calcular',
    ],
    correct: 0,
    explanation: 'Se cede material (torre por una pieza menor) a cambio de iniciativa, estructura o seguridad del rey.',
  },
  {
    kind: 'chess',
    id: 'e-kotov',
    category: 'Cálculo',
    level: 4,
    prompt: 'Según el método de Kotov para calcular variantes, ¿qué se recomienda?',
    options: [
      'Calcular solo una jugada y confiar en la intuición',
      'Hacer una lista de jugadas candidatas y analizar cada variante a fondo una sola vez, sin volver atrás',
      'Calcular siempre las mismas ramas varias veces',
      'Mirar solo las jugadas de captura',
    ],
    correct: 1,
    explanation:
      'Evitar el «bucle» de calcular y recalcular ramas es clave para no perder tiempo ni cometer errores de visualización.',
  },
  {
    kind: 'chess',
    id: 'e-control',
    category: 'Cálculo',
    level: 2,
    prompt: 'Antes de ejecutar una jugada importante, ¿qué pregunta conviene hacerse siempre?',
    options: [
      '¿Cuál es la jugada más rápida?',
      '¿Qué amenaza tiene mi rival después de esta jugada?',
      '¿Cuántos peones me quedan?',
      '¿Puedo enrocar ahora?',
    ],
    correct: 1,
    explanation: 'Verificar la amenaza del rival evita la mayoría de los errores graves («jugadas dejadas»).',
  },
];

const QUICK_COUNT = PROFILE.length + QUICK.length;

const AGE_LABELS = ['6 a 9 años', '10 a 13 años', '14 a 17 años', '18 a 39 años', '40 años o más'];

const CATEGORY_ORDER: Category[] = ['Reglas', 'Táctica', 'Aperturas', 'Estrategia', 'Finales', 'Cálculo'];

/* ============================================================
   RECOMENDACIÓN
============================================================ */
interface Recommendation {
  slug: string;
  name: string;
  levelLabel: string;
  eloRange: string;
  reliable: boolean;
  reason: string;
  secondary?: { slug: string; name: string; reason: string };
}

function buildRecommendation(
  index: number,
  expTier: number,
  ageBand: number,
  goal: number,
  reliable: boolean
): Recommendation {
  let levelLabel = 'Iniciación';
  let eloRange = 'Menos de 800';
  if (index >= 0.8) {
    levelLabel = 'Avanzado';
    eloRange = 'Más de 2000';
  } else if (index >= 0.6) {
    levelLabel = 'Intermedio-Avanzado';
    eloRange = '1600 – 2000';
  } else if (index >= 0.4) {
    levelLabel = 'Intermedio';
    eloRange = '1200 – 1600';
  } else if (index >= 0.2) {
    levelLabel = 'Desarrollo';
    eloRange = '800 – 1200';
  }

  let primary: { slug: string; name: string; reason: string };
  if (index < 0.2) {
    primary = {
      slug: 'iniciacion',
      name: 'Programa de Iniciación y Fundamentos',
      reason:
        ageBand === 0
          ? 'Ideal para niños que comienzan: reglas, geometría del tablero, táctica básica y jaque mate con metodología lúdica.'
          : 'Construye una base sólida: reglas, tácticas elementales, jaque mate y principios de apertura.',
    };
  } else if (index < 0.4) {
    primary = {
      slug: 'desarrollo',
      name: 'Programa de Desarrollo y Visión Táctica',
      reason:
        'Ya conoces las bases. Toca fortalecer la visión táctica, los finales sencillos y el repertorio de apertura.',
    };
  } else if (index < 0.65) {
    primary = {
      slug: 'intermedio',
      name: 'Programa Intermedio y Estrategia Posicional',
      reason:
        'Tu nivel permite trabajar planes estratégicos, estructuras de peones, finales de torre y cálculo de variantes.',
    };
  } else {
    primary = {
      slug: 'alto-rendimiento',
      name: 'Grupo de Alto Rendimiento y Maestría',
      reason:
        'Perfil competitivo: preparación de repertorio, finales técnicos, cálculo profundo y psicología de torneo.',
    };
  }

  let secondary: Recommendation['secondary'];
  if (goal === 4) {
    secondary = {
      slug: 'entrenamiento-personalizado',
      name: 'Entrenamiento Personalizado 1 a 1',
      reason: 'Por tu objetivo, las sesiones individuales con el MI Roberto Martín del Campo son la mejor opción.',
    };
  } else if (goal === 2 || goal === 3 || expTier >= 4) {
    secondary = {
      slug: 'preparacion-torneos',
      name: 'Clínica de Preparación para Torneos y Competencia',
      reason: 'Complementa tu entrenamiento con preparación específica para competir.',
    };
  }

  return { ...primary, levelLabel, eloRange, reliable, secondary };
}

/* ============================================================
   COMPONENTE
============================================================ */
export function LevelAssessmentQuiz() {
  const [stage, setStage] = useState<Stage>('intro');
  const [mode, setMode] = useState<Mode>('quick');
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsed, setElapsed] = useState(0);

  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const sequence: Item[] = useMemo(
    () => (mode === 'quick' ? [...PROFILE, ...QUICK] : [...PROFILE, ...QUICK, ...EXTRA]),
    [mode]
  );

  useEffect(() => {
    if (stage !== 'quiz') return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [stage]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const scrollTop = () => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const start = (selected: Mode) => {
    setMode(selected);
    setAnswers({});
    setIdx(0);
    setElapsed(0);
    setSent(false);
    setStage('quiz');
    scrollTop();
  };

  const continueToComplete = () => {
    const full: Item[] = [...PROFILE, ...QUICK, ...EXTRA];
    const firstPending = full.findIndex((q) => answers[q.id] === undefined);
    setMode('complete');
    setIdx(firstPending === -1 ? 0 : firstPending);
    setStage('quiz');
    scrollTop();
  };

  const current = sequence[idx];
  const answeredCurrent = current ? answers[current.id] !== undefined : false;
  const total = sequence.length;
  const progress = Math.round((idx / total) * 100);
  const estMinutes = mode === 'quick' ? 10 : 30;

  const choose = (optionIndex: number) => {
    if (!current) return;
    if (current.kind === 'chess' && answers[current.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [current.id]: optionIndex }));
  };

  const goNext = () => {
    if (idx < total - 1) {
      setIdx(idx + 1);
    } else {
      setStage('result');
      scrollTop();
    }
  };

  const goPrev = () => {
    if (idx > 0) setIdx(idx - 1);
  };

  /* ---------- Cálculo de resultados ---------- */
  const results = useMemo(() => {
    const chess = sequence.filter((q): q is ChessQuestion => q.kind === 'chess');
    const answered = chess.filter((q) => answers[q.id] !== undefined);
    const earned = answered.reduce((acc, q) => acc + (answers[q.id] === q.correct ? q.level : 0), 0);
    const possible = answered.reduce((acc, q) => acc + q.level, 0);
    const perf = possible > 0 ? earned / possible : 0;
    const correctCount = answered.filter((q) => answers[q.id] === q.correct).length;

    const expTier = answers['exp'] !== undefined ? PROFILE[2].options[answers['exp']].value : 0;
    const ageBand = answers['age'] !== undefined ? PROFILE[1].options[answers['age']].value : 3;
    const goal = answers['goal'] !== undefined ? PROFILE[3].options[answers['goal']].value : 1;
    const self = expTier / 5;

    const reliable = answered.length >= 8;
    let index = reliable ? 0.65 * perf + 0.35 * self : self;
    // Si el desempeño en el tablero es muy bajo, el perfil declarado no puede inflar el nivel
    if (reliable && perf < 0.25) index = Math.min(index, 0.35);
    index = Math.max(0, Math.min(1, index));

    const byCategory = CATEGORY_ORDER.map((cat) => {
      const qs = answered.filter((q) => q.category === cat);
      const ok = qs.filter((q) => answers[q.id] === q.correct).length;
      return { cat, total: qs.length, ok };
    }).filter((c) => c.total > 0);

    const recommendation = buildRecommendation(index, expTier, ageBand, goal, reliable);

    const strengths = byCategory.filter((c) => c.total >= 2 && c.ok / c.total >= 0.75).map((c) => c.cat);
    const weaknesses = byCategory.filter((c) => c.total >= 2 && c.ok / c.total <= 0.4).map((c) => c.cat);

    return {
      correctCount,
      answeredCount: answered.length,
      byCategory,
      recommendation,
      strengths,
      weaknesses,
      ageBand,
    };
  }, [answers, sequence]);

  const buildSummary = () => {
    const r = results;
    return [
      `Modo: ${mode === 'quick' ? 'Test rápido (10 min)' : 'Evaluación completa'}`,
      `Aciertos: ${r.correctCount}/${r.answeredCount}`,
      `Nivel estimado: ${r.recommendation.levelLabel}`,
      `Programa sugerido: ${r.recommendation.name}`,
      r.recommendation.secondary ? `Complemento: ${r.recommendation.secondary.name}` : '',
      r.strengths.length ? `Fortalezas: ${r.strengths.join(', ')}` : '',
      r.weaknesses.length ? `A reforzar: ${r.weaknesses.join(', ')}` : '',
      `Tiempo: ${formatTime(elapsed)}`,
    ]
      .filter(Boolean)
      .join(' | ');
  };

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadEmail.trim() || !leadName.trim()) return;
    setSending(true);
    try {
      await submitLeadAction({
        name: leadName.trim(),
        email: leadEmail.trim(),
        phone: leadPhone.trim() || 'Por definir',
        entityType: 'EVALUACION',
        studentAge: AGE_LABELS[results.ageBand] || undefined,
        notes: `Evaluación de nivel. ${buildSummary()}`,
      });
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola Maestro Roberto Martín del Campo, realicé la evaluación de nivel en Academia Alekhins. ${buildSummary()}. Quisiera orientación.`
  )}`;

  /* ============================================================
     VISTA: INTRO
  ============================================================ */
  if (stage === 'intro') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#172B46] border-2 border-[#C5A46D] p-6 sm:p-8 space-y-5 shadow-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C5A46D]">
                <Timer className="w-4 h-4" /> Test de ~10 minutos
              </span>
              <span className="bg-[#C5A46D] text-[#0F1D30] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                Recomendado
              </span>
            </div>
            <h2 className="font-serif-editorial text-2xl font-bold text-white">Diagnóstico Rápido</h2>
            <p className="text-sm text-[#C4CBD4] leading-relaxed">
              {PROFILE.length} preguntas de perfil y {QUICK.length} de ajedrez (reglas, táctica con tablero, aperturas y
              finales). Al terminar recibes tu nivel estimado y el programa recomendado.
            </p>
            <ul className="space-y-1.5 text-xs text-[#FAF8F2]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> {QUICK_COUNT} preguntas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> Posiciones reales en tablero
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> Explicación de cada respuesta
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => start('quick')}
            className="btn-dorado w-full text-xs uppercase font-extrabold py-3.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Comenzar test de 10 minutos</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-3xl bg-[#0F1D30] border-2 border-[#233F65] hover:border-[#C5A46D] transition p-6 sm:p-8 space-y-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C5A46D]">
                <Brain className="w-4 h-4" /> Evaluación completa
              </span>
              <span className="bg-[#172B46] border border-[#C5A46D]/60 text-[#C5A46D] text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                Análisis a fondo
              </span>
            </div>
            <h2 className="font-serif-editorial text-2xl font-bold text-white">Evaluación del Maestro</h2>
            <p className="text-sm text-[#C4CBD4] leading-relaxed">
              Una evaluación más profunda con {QUICK.length + EXTRA.length} preguntas de ajedrez en seis áreas: reglas,
              táctica, aperturas, estrategia, finales y cálculo. Incluye un informe con tus fortalezas y puntos a
              reforzar.
            </p>
            <ul className="space-y-1.5 text-xs text-[#FAF8F2]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> {PROFILE.length + QUICK.length + EXTRA.length}{' '}
                preguntas (~30 min)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> Preguntas de nivel avanzado (finales de torre,
                cálculo)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> Informe por áreas y rango de Elo estimado
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => start('complete')}
            className="btn-navy-outline w-full text-xs uppercase font-extrabold py-3.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Iniciar evaluación completa</span>
            <Crown className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ============================================================
     VISTA: QUIZ
  ============================================================ */
  if (stage === 'quiz' && current) {
    const chosen = answers[current.id];
    const chessQ = current.kind === 'chess' ? current : null;
    const isCorrect = chessQ ? chosen === chessQ.correct : false;

    return (
      <div className="rounded-3xl bg-[#172B46] border-2 border-[#233F65] p-5 sm:p-8 space-y-6 shadow-2xl">
        {/* Barra superior */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#C4CBD4] font-semibold">
            <span>
              Pregunta {idx + 1} de {total} •{' '}
              <span className="text-[#C5A46D]">{mode === 'quick' ? 'Test de 10 minutos' : 'Evaluación completa'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[#C5A46D]">
              <Timer className="w-3.5 h-3.5" /> {formatTime(elapsed)} / ~{estMinutes}:00
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#0F1D30] overflow-hidden border border-[#233F65]">
            <div className="h-full bg-[#C5A46D] transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Pregunta */}
        <div className="space-y-4">
          {chessQ && (
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0F1D30] border border-[#C5A46D]/50 text-[#C5A46D] text-[10px] font-bold uppercase tracking-wider">
              {chessQ.category}
            </span>
          )}
          <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-white leading-snug">
            {current.prompt}
          </h3>
          {current.kind === 'profile' && current.hint && <p className="text-xs text-[#9CA3AF]">{current.hint}</p>}

          {chessQ?.fen && (
            <div className="flex justify-center py-2">
              <ChessFenViewer fen={chessQ.fen} size="md" />
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {current.kind === 'profile'
              ? current.options.map((opt, i) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => choose(i)}
                    className={`text-left px-4 py-3 rounded-xl border text-sm transition cursor-pointer ${
                      chosen === i
                        ? 'bg-[#C5A46D] text-[#0F1D30] border-[#C5A46D] font-bold'
                        : 'bg-[#0F1D30] text-[#FAF8F2] border-[#233F65] hover:border-[#C5A46D]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))
              : current.options.map((opt, i) => {
                  let cls = 'bg-[#0F1D30] text-[#FAF8F2] border-[#233F65] hover:border-[#C5A46D]';
                  if (chosen !== undefined) {
                    if (i === current.correct) cls = 'bg-emerald-900/40 text-emerald-200 border-emerald-500';
                    else if (i === chosen) cls = 'bg-red-900/40 text-red-200 border-red-500';
                    else cls = 'bg-[#0F1D30] text-[#6B7280] border-[#233F65]';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => choose(i)}
                      disabled={chosen !== undefined}
                      className={`text-left px-4 py-3 rounded-xl border text-sm transition ${
                        chosen === undefined ? 'cursor-pointer' : 'cursor-default'
                      } ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
          </div>

          {/* Retroalimentación */}
          {chessQ && chosen !== undefined && (
            <div
              className={`p-4 rounded-xl border text-xs leading-relaxed ${
                isCorrect
                  ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-100'
                  : 'bg-red-950/30 border-red-700/50 text-red-100'
              }`}
            >
              <div className="flex items-center gap-2 font-bold mb-1">
                {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {isCorrect ? '¡Correcto!' : 'Respuesta incorrecta'}
              </div>
              <p>{chessQ.explanation}</p>
            </div>
          )}
        </div>

        {/* Navegación */}
        <div className="flex items-center justify-between pt-2 border-t border-[#233F65]">
          <button
            type="button"
            onClick={goPrev}
            disabled={idx === 0}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C4CBD4] hover:text-[#C5A46D] disabled:opacity-30 cursor-pointer disabled:cursor-default"
          >
            <ArrowLeft className="w-4 h-4" /> Anterior
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={!answeredCurrent}
            className="btn-dorado text-xs uppercase font-extrabold py-2.5 px-6 inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{idx === total - 1 ? 'Ver resultado' : 'Siguiente'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ============================================================
     VISTA: RESULTADO
  ============================================================ */
  const rec = results.recommendation;
  const pct = results.answeredCount > 0 ? Math.round((results.correctCount / results.answeredCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#172B46] via-[#1C3454] to-[#0F1D30] border-2 border-[#C5A46D] p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F1D30] border border-[#C5A46D]/60 text-[#C5A46D] text-[11px] font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5" />{' '}
            {mode === 'quick' ? 'Resultado del test de 10 minutos' : 'Informe de evaluación completa'}
          </span>
          <span className="font-mono text-xs text-[#C4CBD4]">Tiempo: {formatTime(elapsed)}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
            <span className="text-[10px] uppercase font-bold text-[#9CA3AF] block">Aciertos</span>
            <strong className="font-serif-editorial text-2xl text-[#C5A46D]">
              {results.correctCount}/{results.answeredCount}
            </strong>
            <span className="text-[11px] text-[#C4CBD4] block">{pct}% de efectividad</span>
          </div>
          <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
            <span className="text-[10px] uppercase font-bold text-[#9CA3AF] block">Nivel estimado</span>
            <strong className="font-serif-editorial text-2xl text-white">{rec.levelLabel}</strong>
          </div>
          <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
            <span className="text-[10px] uppercase font-bold text-[#9CA3AF] block">Rango Elo aprox.</span>
            <strong className="font-serif-editorial text-lg text-white leading-tight block">{rec.eloRange}</strong>
          </div>
        </div>
        {!rec.reliable && (
          <p className="text-[11px] text-[#9CA3AF] italic">
            Estimación basada principalmente en tu perfil. Responde más preguntas de ajedrez para una estimación más precisa.
          </p>
        )}

        {/* Programa recomendado */}
        <div className="p-5 rounded-2xl bg-[#0F1D30] border-2 border-[#C5A46D] space-y-2">
          <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Programa recomendado
          </span>
          <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-white">{rec.name}</h3>
          <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed">{rec.reason}</p>
          <Link
            href={`/programas#${rec.slug}`}
            className="inline-flex items-center gap-1.5 text-xs text-[#C5A46D] hover:underline font-bold pt-1"
          >
            Ver programa y temario <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {rec.secondary && (
            <div className="pt-3 mt-3 border-t border-[#233F65]">
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#9CA3AF] block">
                Complemento sugerido
              </span>
              <p className="text-sm font-bold text-white">{rec.secondary.name}</p>
              <p className="text-xs text-[#C4CBD4]">{rec.secondary.reason}</p>
            </div>
          )}
        </div>

        {/* Desglose por categoría */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D]">Desempeño por área</h4>
          <div className="space-y-2.5">
            {results.byCategory.map((c) => {
              const p = Math.round((c.ok / c.total) * 100);
              return (
                <div key={c.cat} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#FAF8F2]">
                    <span className="font-semibold">{c.cat}</span>
                    <span className="font-mono text-[#C4CBD4]">
                      {c.ok}/{c.total}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#0F1D30] overflow-hidden border border-[#233F65]">
                    <div className="h-full bg-[#C5A46D]" style={{ width: `${p}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {(results.strengths.length > 0 || results.weaknesses.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              {results.strengths.length > 0 && (
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-700/50 text-emerald-100">
                  <strong className="block mb-0.5">Fortalezas</strong>
                  {results.strengths.join(', ')}
                </div>
              )}
              {results.weaknesses.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-700/50 text-amber-100">
                  <strong className="block mb-0.5">Áreas a reforzar</strong>
                  {results.weaknesses.join(', ')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Invitación a la evaluación completa (solo tras el test rápido) */}
      {mode === 'quick' && (
        <div className="rounded-3xl bg-[#0F1D30] border-2 border-[#C5A46D]/70 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5 shadow-xl">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] flex items-center justify-center md:justify-start gap-1.5">
              <Brain className="w-3.5 h-3.5" /> ¿Quieres un diagnóstico más preciso?
            </span>
            <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-white">
              Continúa con la evaluación completa del Maestro
            </h3>
            <p className="text-xs text-[#C4CBD4] leading-relaxed">
              Responde {EXTRA.length} preguntas más (finales de torre, estrategia, cálculo y aperturas) y recibe un
              informe detallado por áreas. Tus respuestas actuales se conservan.
            </p>
          </div>
          <button
            type="button"
            onClick={continueToComplete}
            className="btn-dorado text-xs uppercase font-extrabold py-3 px-6 shrink-0 inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Continuar evaluación completa</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Captura de lead + WhatsApp */}
      <div className="rounded-3xl bg-[#172B46] border border-[#233F65] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-3">
          <h3 className="font-serif-editorial text-xl font-bold text-white">
            Recibe tu resultado y orientación personalizada
          </h3>
          <p className="text-xs text-[#C4CBD4] leading-relaxed">
            Déjanos tus datos y el equipo de la Academia te contactará con una propuesta de plan acorde a tu evaluación.
            También puedes escribirnos directamente por WhatsApp con tu resultado.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-navy-outline text-xs uppercase font-bold py-3 px-5 inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-[#C5A46D]" />
            <span>Enviar mi resultado por WhatsApp</span>
          </a>
        </div>

        {sent ? (
          <div className="p-5 rounded-2xl bg-[#0F1D30] border border-[#C5A46D] text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto" />
            <p className="text-sm font-bold text-white">¡Gracias! Hemos recibido tu evaluación.</p>
            <p className="text-xs text-[#C4CBD4]">Nuestro equipo se pondrá en contacto contigo muy pronto.</p>
          </div>
        ) : (
          <form onSubmit={submitLead} className="space-y-3">
            <input
              type="text"
              required
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder="Nombre completo"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none"
            />
            <input
              type="email"
              required
              value={leadEmail}
              onChange={(e) => setLeadEmail(e.target.value)}
              placeholder="Correo electrónico"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none"
            />
            <input
              type="tel"
              value={leadPhone}
              onChange={(e) => setLeadPhone(e.target.value)}
              placeholder="Teléfono / WhatsApp (opcional)"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              className="btn-dorado w-full text-xs uppercase font-extrabold py-3 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? 'Enviando...' : 'Quiero mi plan personalizado'}</span>
            </button>
          </form>
        )}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={() => setStage('intro')}
          className="text-xs text-[#C5A46D] hover:underline font-bold uppercase tracking-wider cursor-pointer"
        >
          Repetir la evaluación
        </button>
      </div>
    </div>
  );
}

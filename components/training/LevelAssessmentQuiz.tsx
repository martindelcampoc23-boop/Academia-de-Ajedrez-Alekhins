'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
    options: ['Dxe5+', 'Axf7+', 'Dxf7#', 'Dh4'],
    correct: 2,
    explanation:
      'Dxf7# es jaque mate (el famoso «mate del pastor»): la dama está protegida por el alfil de c4 y el rey no tiene casillas de escape.',
  },
  {
    kind: 'chess',
    id: 'q-backrank',
    category: 'Táctica',
    level: 1,
    prompt: 'Juegan blancas. ¿Cómo se gana de inmediato?',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    options: ['Td1', 'Te8#', 'Rf1', 'Te7'],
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
    options: ['Cf6+', 'Cb6', 'Cc7+', 'Ce3'],
    correct: 2,
    explanation: 'Cc7+ es una horquilla: ataca al rey y a la torre de a8 al mismo tiempo, y las blancas ganan la torre.',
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

// 19 preguntas avanzadas (nivel 4) para completar exactamente 50 preguntas de ajedrez en la Evaluación Completa (12 + 19 + 19 = 50)
const ADVANCED: ChessQuestion[] = [
  {
    kind: 'chess',
    id: 'a-smothered',
    category: 'Táctica',
    level: 4,
    prompt: 'Juegan blancas. ¿Cómo se remata con el clásico «mate ahogado»?',
    fen: '5r1k/6pp/7N/8/8/1Q6/6PP/6K1 w - - 0 1',
    options: [
      '1.Dg8+ Txg8 2.Cf7#',
      '1.Cf7+ Txf7 2.Dxf7',
      '1.Db8 Txb8 2.Cf7+',
      '1.Df7 Txf7 2.Cxf7+',
    ],
    correct: 0,
    explanation:
      'Sacrificio clásico de dama: tras 1.Dg8+! la única legal es 1...Txg8, encerrando al propio rey negro y permitiendo 2.Cf7#.',
  },
  {
    kind: 'chess',
    id: 'a-anastasia',
    category: 'Táctica',
    level: 4,
    prompt: 'Juegan blancas. Encuentra el remate forzado (Mate de Anastasia).',
    fen: 'r4rk1/4Nppp/8/7Q/8/R7/6PP/6K1 w - - 0 1',
    options: [
      '1.Th3 h6 2.Df5',
      '1.Dxh7+ Rxh7 2.Th3#',
      '1.Cg6 fxg6 2.Dd5+',
      '1.Dh6 gxh6 2.Tg3+',
    ],
    correct: 1,
    explanation:
      'El caballo en e7 controla g8 y g6. Tras 1.Dxh7+! Rxh7 (única), la torre entra con 2.Th3# dando el clásico Mate de Anastasia.',
  },
  {
    kind: 'chess',
    id: 'a-boden',
    category: 'Táctica',
    level: 4,
    prompt: 'Juegan blancas. ¿Qué sacrificio ejecuta el «Mate de Boden»?',
    fen: '2kr3r/pp3ppp/2n5/8/5B2/2Q5/PPP2PPP/2KR1B2 w - - 0 1',
    options: [
      '1.Txd8+ Rxd8 2.Aa6',
      '1.Dxc6+ bxc6 2.Aa6#',
      '1.Aa6 Dxc3?',
      '1.Ae5 Txd1+',
    ],
    correct: 1,
    explanation:
      'En el Mate de Boden se sacrifica la dama para despejar la diagonal a6-c8: 1.Dxc6+! bxc6 (única) 2.Aa6#, con ambos alfiles cruzando al rey.',
  },
  {
    kind: 'chess',
    id: 'a-wrong-bishop',
    category: 'Finales',
    level: 4,
    prompt: 'Juegan negras. El peón de h6 quiere coronar en h8 (casilla oscura) con alfil de casillas claras. ¿Cuál es el resultado teórico?',
    fen: '7k/8/7P/6K1/8/8/4B3/8 b - - 0 1',
    options: [
      'Ganan las blancas con 1...Rg8 2.Ac4+',
      'Tablas teóricas: el rey negro no puede ser desalojado de la esquina h8',
      'Ganan las blancas forzando zugzwang en g6',
      'Ganan las negras por ahogado forzado',
    ],
    correct: 1,
    explanation:
      'Regla de oro del final: peón de torre (a o h) con alfil del color contrario a la casilla de coronación (h8 es oscura y el alfil de e2 es de casillas claras) es tablas teóricas si el rey defensor controla la esquina.',
  },
  {
    kind: 'chess',
    id: 'a-vancura',
    category: 'Finales',
    level: 4,
    prompt: 'En el final de torre y peón de torre en sexta fila contra torre (posición de Vancura), ¿cuál es el método defensivo correcto?',
    options: [
      'Colocar el rey defensor delante del peón en octava',
      'Mantener la torre en la sexta fila atacando el peón lateralmente desde el lado largo (f6/g6)',
      'Dar jaques infinitos desde la primera fila',
      'Avanzar el rey hacia el centro lejos de la esquina',
    ],
    correct: 1,
    explanation:
      'En la posición de Vancura (con el rey defensor cortado), la torre en la sexta fila hostiga al peón desde lejos e impide que el rey atacante encuentre refugio contra los jaques.',
  },
  {
    kind: 'chess',
    id: 'a-triangulacion',
    category: 'Finales',
    level: 4,
    prompt: 'En un final de reyes y peones con casillas conjugadas, ¿para qué se emplea la técnica de «triangulación»?',
    options: [
      'Para acercar el rey al centro en tres tiempos exactos',
      'Para regresar a la misma casilla habiendo cedido el turno (poner en zugzwang) al rival',
      'Para crear un peón pasado protegido en tres jugadas',
      'Para forzar tablas por triple repetición',
    ],
    correct: 1,
    explanation:
      'Cuando ambos reyes se vigilan mediante casillas correspondientes, triangular permite perder un tiempo con el rey y obligar al rival a ceder el paso en zugzwang.',
  },
  {
    kind: 'chess',
    id: 'a-fortaleza',
    category: 'Finales',
    level: 4,
    prompt: '¿Qué define una «fortaleza» en el final de ajedrez?',
    options: [
      'Una estructura donde el rey nunca puede recibir jaque',
      'Una posición defensiva con desventaja material en la que el bando fuerte no puede progresar ni romper el bloqueo',
      'El enroque con fianchetto intacto y torre en e1',
      'Dos torres dobladas en séptima fila',
    ],
    correct: 1,
    explanation:
      'Una fortaleza (por ejemplo dama contra torre y peón protegido, o torre contra alfil con bloqueo) garantiza tablas pese a tener menos material.',
  },
  {
    kind: 'chess',
    id: 'a-dos-caballos',
    category: 'Finales',
    level: 4,
    prompt: 'Respecto al final de Rey y dos caballos contra Rey y peón (estudio de Troitzky), ¿qué afirmación es correcta?',
    options: [
      'Nunca se puede ganar ni siquiera con peón rival',
      'Contra un rey solo no es mate forzado, pero un peón rival bloqueado detrás de la línea de Troitzky elimina el ahogado y permite ganar',
      'Siempre es tablas por falta de material',
      'Solo se gana si el peón rival ya llegó a la séptima fila',
    ],
    correct: 1,
    explanation:
      'Rey y dos caballos vs rey es tablas con juego exacto, pero si el rival conserva un peón bloqueado detrás de la línea de Troitzky, se evita el ahogado y el bando fuerte puede forzar mate.',
  },
  {
    kind: 'chess',
    id: 'a-intermezzo',
    category: 'Cálculo',
    level: 4,
    prompt: '¿En qué consiste una jugada intermedia («zwischenzug») durante el cálculo?',
    options: [
      'En retrasar una recaptura obvia para intercalar primero una amenaza más fuerte (como un jaque o ataque a la dama)',
      'En cambiar todas las piezas menores antes de abrir el centro',
      'En repetir jugadas para ganar tiempo en el reloj',
      'En ofrecer tablas después de una simplificación',
    ],
    correct: 0,
    explanation:
      'El zwischenzug es una de las fuentes más frecuentes de errores tácticos: obliga al rival a responder primero a la amenaza intercalada, alterando por completo el balance material.',
  },
  {
    kind: 'chess',
    id: 'a-interferencia',
    category: 'Táctica',
    level: 4,
    prompt: '¿Qué caracteriza al motivo táctico de «interferencia»?',
    options: [
      'Mover el rey fuera de la columna abierta',
      'Colocar una pieza entre dos piezas enemigas que se defienden o coordinan sobre la misma línea para cortar su comunicación',
      'Clavar un peón contra la dama',
      'Sacrificar un peón para abrir la columna h',
    ],
    correct: 1,
    explanation:
      'Al interrumpir una fila, columna o diagonal común (por ejemplo con un sacrificio en la intersección), las dos piezas rivales dejan de protegerse mutuamente.',
  },
  {
    kind: 'chess',
    id: 'a-atraccion',
    category: 'Táctica',
    level: 4,
    prompt: '¿Cuál es la diferencia esencial entre «atracción (señuelo)» y «desviación»?',
    options: [
      'Son exactamente lo mismo en cualquier posición',
      'La atracción lleva una pieza rival (a menudo el rey) a una casilla mala específica; la desviación la aparta de una tarea defensiva',
      'La desviación solo ocurre con peones y la atracción solo con caballos',
      'La atracción solo se da en la apertura',
    ],
    correct: 1,
    explanation:
      'En la desviación se busca alejar al defensor de lo que protege; en la atracción se obliga a una pieza a ocupar una casilla fatal (para un mate, horquilla o clavada).',
  },
  {
    kind: 'chess',
    id: 'a-sac-calidad-pos',
    category: 'Estrategia',
    level: 4,
    prompt: '¿Qué justifica un sacrificio posicional de calidad (torre por alfil o caballo) sin ganancia táctica inmediata?',
    options: [
      'Tener miedo a perder en el reloj',
      'Eliminar un defensor clave y obtener compensación duradera: dominio de un color de casillas, peón pasado protegido o ataque prolongado',
      'Simplificar rápidamente hacia un final de peones',
      'Solo se juega si conduce a mate en dos',
    ],
    correct: 1,
    explanation:
      'Clásico recurso de Petrosian, Botvinnik y Alekhine: ceder la torre a cambio de una pieza menor crítica genera una ventaja estratégica de largo plazo.',
  },
  {
    kind: 'chess',
    id: 'a-profilaxis',
    category: 'Estrategia',
    level: 4,
    prompt: 'En estrategia avanzada, ¿qué es la «profilaxis» (escuela de Nimzowitsch y Karpov)?',
    options: [
      'Atacar el enroque rival con todos los peones sin importar la defensa',
      'Anticiparse a los planes e ideas del oponente para neutralizarlos antes de que se concreten',
      'Memorizar veinte jugadas de apertura sin comprender las ideas',
      'Evitar cualquier contacto entre piezas',
    ],
    correct: 1,
    explanation:
      'El pensamiento profiláctico consiste en preguntarse continuamente «¿qué quiere jugar mi rival si yo pasara el turno?» y frustrar su mejor idea.',
  },
  {
    kind: 'chess',
    id: 'a-peones-colgantes',
    category: 'Estrategia',
    level: 4,
    prompt: 'En el medio juego, ¿cuál es la valoración correcta de los «peones colgantes» (por ejemplo c4 y d4 sin peones en b y e)?',
    options: [
      'Siempre están perdidos y no ofrecen compensación',
      'Son una estructura dinámica: controlan casillas centrales y apoyan ataques, pero si se bloquean se vuelven débiles y vulnerables',
      'Equivalen automáticamente a tener un peón de más',
      'Impiden desarrollar los alfiles',
    ],
    correct: 1,
    explanation:
      'El bando con peones colgantes busca dinamismo, ruptura central y actividad de piezas; el rival intenta cambiar piezas y fijarlos en casillas de bloqueo.',
  },
  {
    kind: 'chess',
    id: 'a-mayoria-flanco',
    category: 'Estrategia',
    level: 4,
    prompt: 'Cuando ambos reyes están en el flanco de rey, ¿por qué suele ser peligrosa una mayoría sana de peones del rival en el flanco de dama (ej. 3 contra 2)?',
    options: [
      'Porque facilita un mate directo en h7',
      'Porque puede convertirse en un peón pasado lejano que distraiga al rey defensor en el final',
      'Porque bloquea las torres propias',
      'Porque obliga al enroque largo',
    ],
    correct: 1,
    explanation:
      'Un peón pasado distante en el ala opuesta a los reyes obliga al rey contrario a alejarse, permitiendo al bando fuerte invadir y ganar los peones del otro flanco.',
  },
  {
    kind: 'chess',
    id: 'a-najdorf-e5',
    category: 'Aperturas',
    level: 4,
    prompt: 'En la Defensa Siciliana Najdorf (1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 a6), ¿cuál es uno de los propósitos clave de 5...a6?',
    options: [
      'Preparar el enroque largo inmediato',
      'Evitar Ab5+/Cb5 y preparar la expansión ...b5 o el contragolpe central ...e5 con flexibilidad',
      'Encerrar al alfil blanco de casillas claras',
      'Forzar el cambio de damas en d8',
    ],
    correct: 1,
    explanation:
      'La jugada 5...a6 controla b5 (impidiendo saltos molestos de caballo o jaques de alfil), prepara ...b5 y habilita ...e5 sin quedar vulnerables en b5.',
  },
  {
    kind: 'chess',
    id: 'a-ruy-cerrada',
    category: 'Aperturas',
    level: 4,
    prompt: 'En la Apertura Española Cerrada (Ruy López), ¿cuál es el propósito de la clásica maniobra blanca Cb1-d2-f1-g3 (o e3)?',
    options: [
      'Cambiar el caballo por el alfil negro de a7',
      'Reubicar el caballo hacia el flanco de rey para presionar f5/h5 y apoyar el avance central d4 sin estorbar al peón c3',
      'Preparar ...c4 con las blancas',
      'Bloquear el propio alfil de c1 definitivamente',
    ],
    correct: 1,
    explanation:
      'En la Española Cerrada el peón ocupa c3 (dando sostén a d4 y refugio al alfil), por lo que el caballo de b1 realiza la célebre ruta d2-f1 hacia el centro o el ala de rey.',
  },
  {
    kind: 'chess',
    id: 'a-india-rey',
    category: 'Aperturas',
    level: 4,
    prompt: 'En la Defensa India de Rey clásica con centro cerrado (d5-e4 blancas vs d6-e5 negras), ¿cuál es el choque estratégico típico?',
    options: [
      'Blancas atacan por la columna h y negras en el flanco de dama',
      'Blancas progresan en el flanco de dama con la ruptura c4-c5; negras contraatacan en el flanco de rey con ...f5',
      'Ambos bandos buscan tablas rápidas cambiando todo en el centro',
      'Las negras intentan siempre jugar ...b5 antes de enrocar',
    ],
    correct: 1,
    explanation:
      'Con las cadenas cerradas apuntando en direcciones opuestas, cada bando ataca donde tiene ventaja de espacio: blancas con c5 en el ala de dama y negras con ...f5-f4 en el ala de rey.',
  },
  {
    kind: 'chess',
    id: 'a-carokann',
    category: 'Aperturas',
    level: 4,
    prompt: 'En la Defensa Caro-Kann del Avance (1.e4 c6 2.d4 d5 3.e5), ¿cuál es la gran ventaja estructural de desarrollar ...Af5 antes de jugar ...e6?',
    options: [
      'Permite enrocar en dos jugadas',
      'Evita que el alfil de casillas claras quede encerrado detrás de la propia cadena de peones (diferencia clave frente a la Defensa Francesa)',
      'Gana un peón central por fuerza',
      'Obliga a las blancas a jugar Ad3 y cambiar damas',
    ],
    correct: 1,
    explanation:
      'Mientras que en la Francesa (1.e4 e6) el alfil de c8 suele quedar pasivo, la Caro-Kann resuelve su desarrollo activo por f5 antes de cerrar con ...e6.',
  },
];

const COMPLETE_CHESS = [...QUICK, ...EXTRA, ...ADVANCED];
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
  if (index < 0.7) {
    primary = {
      slug: 'grupo-amateur',
      name: 'Grupo Amateur (-1800 Elo)',
      reason:
        ageBand === 0
          ? 'Ideal para jugadores en formación (menos de 1800 Elo): horario de martes a jueves de 6:00 p. m. a 7:00 p. m., con plan de 2 días ($399 MXN/mes) o 4 días ($799 MXN/mes).'
          : 'Recomendado para jugadores con rating menor a 1800 Elo: martes a jueves de 6:00 p. m. a 7:00 p. m., eligiendo plan de 2 días ($399 MXN/mes) o 4 días ($799 MXN/mes).',
    };
  } else {
    primary = {
      slug: 'grupo-pro',
      name: 'Grupo Pro (+1800 Elo)',
      reason:
        'Recomendado para jugadores de más de 1800 Elo: cálculo profundo, estrategia avanzada y técnica de torneo, de martes a jueves de 7:30 p. m. a 8:30 p. m. (plan de 2 días $399 MXN/mes o 4 días $799 MXN/mes).',
    };
  }

  let secondary: Recommendation['secondary'];
  if (goal === 4) {
    secondary = {
      slug: 'entrenamiento-personalizado',
      name: 'Entrenamiento Personalizado 1 a 1',
      reason: 'Por tu objetivo, las sesiones individuales con el MI Roberto Martín del Campo son la mejor opción.',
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
  const [savedTestId, setSavedTestId] = useState<string | null>(null);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const savedRunRef = useRef(false);

  const DRAFT_KEY = 'alekhins_level_quiz_draft_v1';

  // Detectar progreso guardado si el usuario cerró accidentalmente el test de 50 preguntas
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.answers && Object.keys(d.answers).length > 0 && d.stage === 'quiz') {
          setHasSavedDraft(true);
        }
      }
    } catch {}
  }, []);

  // Autoguardar progreso mientras responde
  useEffect(() => {
    if (stage === 'quiz' && Object.keys(answers).length > 0) {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ mode, idx, answers, elapsed, stage }));
      } catch {}
    } else if (stage === 'result') {
      try {
        localStorage.removeItem(DRAFT_KEY);
        setHasSavedDraft(false);
      } catch {}
    }
  }, [stage, mode, idx, answers, elapsed]);

  const resumeDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      setMode(d.mode === 'complete' ? 'complete' : 'quick');
      setAnswers(d.answers || {});
      setIdx(Number(d.idx || 0));
      setElapsed(Number(d.elapsed || 0));
      savedRunRef.current = false;
      setHasSavedDraft(false);
      setStage('quiz');
      scrollTop();
    } catch {}
  };

  const sequence: Item[] = useMemo(
    () => (mode === 'quick' ? [...PROFILE, ...QUICK] : [...PROFILE, ...COMPLETE_CHESS]),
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
    setSavedTestId(null);
    savedRunRef.current = false;
    setStage('quiz');
    scrollTop();
  };

  const continueToComplete = () => {
    const full: Item[] = [...PROFILE, ...COMPLETE_CHESS];
    const firstPending = full.findIndex((q) => answers[q.id] === undefined);
    setMode('complete');
    setIdx(firstPending === -1 ? 0 : firstPending);
    setSent(false);
    setSavedTestId(null);
    savedRunRef.current = false;
    setStage('quiz');
    scrollTop();
  };

  const current = sequence[idx];
  const answeredCurrent = current ? answers[current.id] !== undefined : false;
  const total = sequence.length;
  const progress = Math.round((idx / total) * 100);
  const estMinutes = mode === 'quick' ? 10 : 45;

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

    const profileSummary: Record<string, string> = {};
    for (const pq of PROFILE) {
      if (answers[pq.id] !== undefined && pq.options[answers[pq.id]]) {
        profileSummary[pq.id] = pq.options[answers[pq.id]].label;
      }
    }

    const answerDetails = answered.map((q) => ({
      id: q.id,
      category: q.category,
      level: q.level,
      prompt: q.prompt,
      chosen: q.options[answers[q.id]] || '—',
      correct: q.options[q.correct] || '—',
      isCorrect: answers[q.id] === q.correct,
    }));

    return {
      correctCount,
      answeredCount: answered.length,
      totalChessQuestions: chess.length,
      byCategory,
      recommendation,
      strengths,
      weaknesses,
      ageBand,
      profileSummary,
      answerDetails,
    };
  }, [answers, sequence]);

  // Persistir automáticamente el resultado al llegar a la pantalla de resultado (visible para Admin/Superadmin)
  useEffect(() => {
    if (stage !== 'result' || savedRunRef.current) return;
    savedRunRef.current = true;
    const pctVal =
      results.answeredCount > 0 ? Math.round((results.correctCount / results.answeredCount) * 100) : 0;

    fetch('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode,
        correctCount: results.correctCount,
        answeredCount: results.answeredCount,
        totalChessQuestions: results.totalChessQuestions,
        percentage: pctVal,
        elapsedSec: elapsed,
        levelLabel: results.recommendation.levelLabel,
        eloRange: results.recommendation.eloRange,
        recommendedProgram: results.recommendation.name,
        secondaryProgram: results.recommendation.secondary?.name,
        strengths: results.strengths,
        weaknesses: results.weaknesses,
        byCategory: results.byCategory,
        profile: results.profileSummary,
        answers: results.answerDetails,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.testId) setSavedTestId(data.testId);
      })
      .catch(() => {});
  }, [stage, mode, elapsed, results]);

  const buildSummary = () => {
    const r = results;
    return [
      `Modo: ${mode === 'quick' ? 'Test rápido (10 min)' : 'Evaluación completa (50 preguntas)'}`,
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
      await Promise.all([
        submitLeadAction({
          name: leadName.trim(),
          email: leadEmail.trim(),
          phone: leadPhone.trim() || 'Por definir',
          entityType: 'EVALUACION',
          studentAge: AGE_LABELS[results.ageBand] || undefined,
          notes: `Evaluación de nivel. ${buildSummary()}`,
        }),
        savedTestId
          ? fetch('/api/evaluaciones', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                testId: savedTestId,
                leadName: leadName.trim(),
                leadEmail: leadEmail.trim(),
                leadPhone: leadPhone.trim() || undefined,
              }),
            })
          : Promise.resolve(),
      ]);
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
      <div className="space-y-5">
        {hasSavedDraft && (
          <div className="p-4 rounded-2xl bg-[#172B46] border-2 border-[#C5A46D] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="text-white font-semibold">
              💾 Tienes una evaluación sin terminar guardada automáticamente.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={resumeDraft}
                className="btn-dorado px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                Continuar donde lo dejé
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(DRAFT_KEY);
                  } catch {}
                  setHasSavedDraft(false);
                }}
                className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                Descartar
              </button>
            </div>
          </div>
        )}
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
            <h2 className="font-serif-editorial text-2xl font-bold text-white">Evaluación del Maestro (50 preguntas)</h2>
            <p className="text-sm text-[#C4CBD4] leading-relaxed">
              Evaluación profunda con <strong>{COMPLETE_CHESS.length} preguntas de ajedrez</strong> en seis áreas: reglas,
              táctica, aperturas, estrategia, finales y cálculo. Incluye preguntas de nivel avanzado (mates forzados,
              Vancura, triangulación, Najdorf, profilaxis y sacrificio posicional).
            </p>
            <ul className="space-y-1.5 text-xs text-[#FAF8F2]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> {COMPLETE_CHESS.length} preguntas de ajedrez (+{PROFILE.length} de perfil, ~45 min)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" /> 19 retos avanzados (diagramas de mate y finales teóricos)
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
              Responde {EXTRA.length + ADVANCED.length} preguntas más (finales teóricos, estrategia avanzada, mates
              forzados, cálculo y aperturas) para completar las 50 preguntas de ajedrez. Tus respuestas actuales se conservan.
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

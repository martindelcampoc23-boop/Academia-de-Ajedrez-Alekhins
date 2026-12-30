export type PuzzleTheme =
  | 'Mate'
  | 'Última fila'
  | 'Ataque doble'
  | 'Clavada'
  | 'Descubierto'
  | 'Desviación'
  | 'Sacrificio'
  | 'Finales';

export interface ChessPuzzle {
  id: string;
  title: string;
  fen: string;
  /** Secuencia de jugadas UCI (ej. 'h5f7', 'e7e8q'). Índices pares = jugador, impares = respuesta automática. */
  moves: string[];
  rating: number;
  themes: PuzzleTheme[];
  explanation: string;
}

export const CHESS_PUZZLES: ChessPuzzle[] = [
  // ─── NIVEL INICIACIÓN (750 – 1150) ─────────────────────────────────────────
  {
    id: 'pz-01',
    title: 'Mate del Pastor en f7',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    moves: ['h5f7'],
    rating: 750,
    themes: ['Mate'],
    explanation: 'La dama captura en f7 apoyada por el alfil de c4: jaque mate inmediato.',
  },
  {
    id: 'pz-02',
    title: 'Mate de la última fila',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    moves: ['e1e8'],
    rating: 800,
    themes: ['Mate', 'Última fila'],
    explanation: 'Los peones negros en f7, g7 y h7 encierran a su rey; Te8# es jaque mate.',
  },
  {
    id: 'pz-03',
    title: 'Mate capturando la torre defensora',
    fen: '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    moves: ['d1d8'],
    rating: 830,
    themes: ['Mate', 'Última fila'],
    explanation: 'Txd8# elimina la única defensa y da mate en la octava fila.',
  },
  {
    id: 'pz-04',
    title: 'Mate de Dama en e8',
    fen: '6k1/5ppp/6P1/8/8/8/4Q3/6K1 w - - 0 1',
    moves: ['e2e8'],
    rating: 850,
    themes: ['Mate', 'Última fila'],
    explanation: 'La dama penetra en e8 y da mate aprovechando la falta de aire del rey negro.',
  },
  {
    id: 'pz-05',
    title: 'Mate de escalera con dos Torres',
    fen: '6k1/1R6/8/8/8/8/R7/6K1 w - - 0 1',
    moves: ['a2a8'],
    rating: 880,
    themes: ['Mate'],
    explanation: 'La torre de b7 corta la séptima fila y Ta8# remata al rey en la octava.',
  },
  {
    id: 'pz-06',
    title: 'Horquilla real con Caballo',
    fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
    moves: ['d5c7'],
    rating: 900,
    themes: ['Ataque doble'],
    explanation: 'Cc7+ ataca al rey en e8 y a la torre en a8 al mismo tiempo.',
  },
  {
    id: 'pz-07',
    title: 'Horquilla de Peón',
    fen: '4k3/8/2n1b3/8/3P4/8/8/4K3 w - - 0 1',
    moves: ['d4d5'],
    rating: 940,
    themes: ['Ataque doble'],
    explanation: 'El avance d5 ataca simultáneamente al caballo de c6 y al alfil de e6.',
  },
  {
    id: 'pz-08',
    title: 'Mate en g7 con apoyo del Rey',
    fen: '6k1/7p/5K2/8/8/8/6Q1/8 w - - 0 1',
    moves: ['g2g7'],
    rating: 960,
    themes: ['Mate'],
    explanation: 'El rey en f6 apoya a la dama en g7 para dar el mate del beso de la muerte.',
  },
  {
    id: 'pz-09',
    title: 'Mate por la gran diagonal',
    fen: 'r4rk1/p1p2p1p/1p4p1/8/8/2Q5/PBP2PPP/4R1K1 w - - 0 1',
    moves: ['c3g7'],
    rating: 990,
    themes: ['Mate'],
    explanation: 'Dg7# aprovechando el alfil de b2 en la gran diagonal a1-h8.',
  },
  {
    id: 'pz-10',
    title: 'Captura de Dama clavada',
    fen: '3qk3/8/8/8/8/8/3R4/4K3 w - - 0 1',
    moves: ['d2d8'],
    rating: 1020,
    themes: ['Clavada'],
    explanation: 'Txd8+ aprovecha la columna abierta para ganar la dama.',
  },
  {
    id: 'pz-11',
    title: 'Horquilla de Dama al Rey y Torre',
    fen: '4k3/8/8/1r6/8/8/4Q3/6K1 w - - 0 1',
    moves: ['e2b5'],
    rating: 1060,
    themes: ['Ataque doble'],
    explanation: 'Dxb5+ da jaque al rey y captura la torre indefensa.',
  },
  {
    id: 'pz-12',
    title: 'Mate Árabe (Torre y Caballo)',
    fen: '7k/6R1/5N2/8/8/8/8/6K1 w - - 0 1',
    moves: ['g7h7'],
    rating: 1120,
    themes: ['Mate'],
    explanation: 'El caballo en f6 cubre g8 y protege h7; Th7# es el clásico Mate Árabe.',
  },

  // ─── NIVEL AMATEUR (1150 – 1650) ───────────────────────────────────────────
  {
    id: 'pz-13',
    title: 'Clavada absoluta con Alfil',
    fen: '4k3/3r4/8/8/B7/8/8/4K3 w - - 0 1',
    moves: ['a4d7'],
    rating: 1160,
    themes: ['Clavada'],
    explanation: 'El alfil captura la torre clavada contra el rey negro.',
  },
  {
    id: 'pz-14',
    title: 'Mate en 2 por la octava fila',
    fen: '3r2k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1',
    moves: ['e2e8', 'd8e8', 'e1e8'],
    rating: 1220,
    themes: ['Mate', 'Última fila', 'Desviación'],
    explanation: 'Te8+ fuerza Txe8 y la segunda torre blanca remata con Txe8#.',
  },
  {
    id: 'pz-15',
    title: 'Eliminación de defensa en d5',
    fen: 'r2q1rk1/ppp2ppp/2n5/3np3/2B5/5N2/PPP2PPP/R1BQ1RK1 w - - 0 1',
    moves: ['c4d5'],
    rating: 1260,
    themes: ['Ataque doble'],
    explanation: 'Axd5 captura el caballo central y presiona el punto f7.',
  },
  {
    id: 'pz-16',
    title: 'Desviación de la Torre en f8',
    fen: '5rk1/5ppp/8/8/8/1B6/4QPPP/4R1K1 w - - 0 1',
    moves: ['e2e8', 'f8e8', 'e1e8'],
    rating: 1320,
    themes: ['Desviación', 'Mate', 'Última fila'],
    explanation: 'De8+ obliga a Txe8 y la torre blanca remata con Txe8#.',
  },
  {
    id: 'pz-17',
    title: 'Jaque descubierto ganando pieza',
    fen: '4k3/8/4b3/8/1B6/8/4R3/4K3 w - - 0 1',
    moves: ['e2e6'],
    rating: 1360,
    themes: ['Descubierto'],
    explanation: 'Txe6+ gana el alfil limpio con jaque.',
  },
  {
    id: 'pz-18',
    title: 'Coronación táctica en el final',
    fen: '8/4P1k1/8/8/8/8/6K1/8 w - - 0 1',
    moves: ['e7e8q'],
    rating: 1400,
    themes: ['Finales'],
    explanation: 'El peón corona en e8 convirtiéndose en dama.',
  },
  {
    id: 'pz-19',
    title: 'Horquilla de Caballo en e7',
    fen: 'r2q1rk1/ppp2ppp/2n5/3N4/8/8/PPP2PPP/R2Q1RK1 w - - 0 1',
    moves: ['d5e7'],
    rating: 1460,
    themes: ['Ataque doble'],
    explanation: 'Ce7+ da jaque al rey y ataca la casilla crítica con ganancia de tiempo y material.',
  },
  {
    id: 'pz-20',
    title: 'Mate de Legal (Patrón clásico)',
    fen: 'r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',
    moves: ['f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'],
    rating: 1550,
    themes: ['Mate', 'Sacrificio'],
    explanation: '¡Clásico Mate de Legal! Cxe5 entrega la dama para rematar con Axf7+ Re7 Cd5#.',
  },
  {
    id: 'pz-21',
    title: 'Mate de Boden con dos Alfiles',
    fen: '2kr4/p2p1ppp/2p5/8/5B2/3B4/PPP2PPP/4K3 w - - 0 1',
    moves: ['d3a6'],
    rating: 1620,
    themes: ['Mate'],
    explanation: 'Aa6# cruza ambos alfiles sobre el rey negro encerrado en c8.',
  },

  // ─── NIVEL PRO (1650 – 2200) ───────────────────────────────────────────────
  {
    id: 'pz-22',
    title: 'Mate de la Coz directo',
    fen: '6rk/6pp/8/4N3/8/8/6Q1/6K1 w - - 0 1',
    moves: ['e5f7'],
    rating: 1680,
    themes: ['Mate'],
    explanation: 'Cf7# da mate directo aprovechando la torre en g8 y los peones en g7 y h7.',
  },
  {
    id: 'pz-23',
    title: 'Mate de la Coz clásico (Philidor)',
    fen: '5rk1/5Npp/8/8/2Q5/8/8/6K1 w - - 0 1',
    moves: ['f7h6', 'g8h8', 'c4g8', 'f8g8', 'h6f7'],
    rating: 1780,
    themes: ['Mate', 'Sacrificio', 'Descubierto'],
    explanation: 'Ch6+ (jaque doble), Rh8, Dg8+! Txg8, Cf7# — la secuencia clásica del mate de la coz.',
  },
  {
    id: 'pz-24',
    title: 'Mate de Anastasía',
    fen: '5r1k/4N1p1/6P1/8/8/8/7R/6K1 w - - 0 1',
    moves: ['h2h7'],
    rating: 1850,
    themes: ['Mate'],
    explanation: 'El caballo en e7 corta g8 y el peón de g6 protege h7: Th7# es mate.',
  },
  {
    id: 'pz-25',
    title: 'Sacrificio en h7 y ataque decisivo',
    fen: 'r1bq1rk1/pppn1ppp/4pn2/3p4/1b1P4/2NBPN2/PPPB1PPP/R2QK2R w KQ - 0 8',
    moves: ['c3d5', 'e6d5', 'd2b4'],
    rating: 1920,
    themes: ['Sacrificio', 'Ataque doble'],
    explanation: 'Cxd5! exd5 Axb4 gana un peón limpio y la pareja de alfiles con gran iniciativa.',
  },
  {
    id: 'pz-26',
    title: 'Oposición y coronación en final de peones',
    fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    moves: ['e6d6', 'e8d8', 'e5e6', 'd8e8', 'e6e7'],
    rating: 2000,
    themes: ['Finales'],
    explanation: 'El rey mantiene casillas clave delante del peón para asegurar la coronación.',
  },
];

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
  /** ID oficial de Lichess (https://lichess.org/training/{lichessId}) */
  lichessId?: string;
  /** URL de la partida original en Lichess */
  gameUrl?: string;
  title: string;
  /** Posición FEN exacta en la que le toca jugar al alumno (después de la última jugada del rival). */
  fen: string;
  /** Última jugada del rival en UCI que originó la táctica (para resaltarla en el tablero). */
  setupMove?: string;
  setupFrom?: string;
  setupTo?: string;
  setupSan?: string;
  /** Secuencia de jugadas UCI (ej. 'h5f7', 'e7e8q'). Índices pares = jugador, impares = respuesta automática. */
  moves: string[];
  /** Secuencia de jugadas en notación algebraica en español (R, D, T, A, C). */
  movesEs?: string[];
  rating: number;
  popularity?: number;
  nbPlays?: number;
  themes: PuzzleTheme[];
  explanation: string;
}

/**
 * Base de 210 ejercicios tácticos reales y verificados provenientes de la base pública
 * oficial de Lichess (licencia CC0, popularidad >= 90, >= 400 partidas jugadas).
 * Todas las posiciones y líneas de solución han sido validadas con chess.js y convertidas a notación española.
 */
export const CHESS_PUZZLES: ChessPuzzle[] = [
  {
    "id": "li-00A9Q",
    "lichessId": "00A9Q",
    "gameUrl": "https://lichess.org/game/Eek8XUCN#43",
    "title": "Mate en 1",
    "fen": "2rq1rk1/1p3p1p/p1pn2p1/P1Np4/1P1PnP2/4P3/5PBP/R1Q3RK b - - 3 22",
    "setupMove": "d3c5",
    "setupFrom": "d3",
    "setupTo": "c5",
    "setupSan": "Cc5",
    "moves": [
      "e4f2"
    ],
    "movesEs": [
      "Cxf2#"
    ],
    "rating": 627,
    "popularity": 100,
    "nbPlays": 610,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #00A9Q (Mate en 1 · Mate ahogado). Tras Cc5, la línea ganadora es: Cxf2#."
  },
  {
    "id": "li-0LmWG",
    "lichessId": "0LmWG",
    "gameUrl": "https://lichess.org/game/2E7vNeBd#53",
    "title": "Mate de pasillo (última fila)",
    "fen": "5r1k/4q2n/p2p4/1p1B3Q/4P3/P3b3/1PP3PP/5R1K b - - 2 27",
    "setupMove": "g1h1",
    "setupFrom": "g1",
    "setupTo": "h1",
    "setupSan": "Rh1",
    "moves": [
      "f8f1"
    ],
    "movesEs": [
      "Txf1#"
    ],
    "rating": 636,
    "popularity": 93,
    "nbPlays": 418,
    "themes": [
      "Última fila",
      "Mate"
    ],
    "explanation": "Lichess #0LmWG (Mate de pasillo (última fila) · Pieza indefensa). Tras Rh1, la línea ganadora es: Txf1#."
  },
  {
    "id": "li-008GK",
    "lichessId": "008GK",
    "gameUrl": "https://lichess.org/game/9vFFDYsH/black#62",
    "title": "Mate de pasillo (última fila)",
    "fen": "1k6/ppp3p1/8/1P5p/8/P3n2P/2P1r1P1/B2rNRK1 w - - 5 32",
    "setupMove": "d8d1",
    "setupFrom": "d8",
    "setupTo": "d1",
    "setupSan": "Td1",
    "moves": [
      "f1f8",
      "d1d8",
      "f8d8"
    ],
    "movesEs": [
      "Tf8+",
      "Td8",
      "Txd8#"
    ],
    "rating": 651,
    "popularity": 90,
    "nbPlays": 1783,
    "themes": [
      "Última fila",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #008GK (Mate de pasillo (última fila) · Final). Tras Td1, la línea ganadora es: Tf8+ Td8 Txd8#."
  },
  {
    "id": "li-0LlAD",
    "lichessId": "0LlAD",
    "gameUrl": "https://lichess.org/game/7zYBUUlJ/black#28",
    "title": "Ataque a la descubierta",
    "fen": "r1b1r1k1/p1p2p1p/2p2p2/8/3q1b2/3B1P2/PPP3PP/R2Q1R1K w - - 4 15",
    "setupMove": "d2f4",
    "setupFrom": "d2",
    "setupTo": "f4",
    "setupSan": "Af4",
    "moves": [
      "d3h7",
      "g8h7",
      "d1d4"
    ],
    "movesEs": [
      "Axh7+",
      "Rxh7",
      "Dxd4"
    ],
    "rating": 671,
    "popularity": 94,
    "nbPlays": 2186,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0LlAD (Ataque a la descubierta). Tras Af4, la línea ganadora es: Axh7+ Rxh7 Dxd4."
  },
  {
    "id": "li-000rZ",
    "lichessId": "000rZ",
    "gameUrl": "https://lichess.org/game/seIMDWkD#25",
    "title": "Mate en 1",
    "fen": "2kr1b1r/p1p2pp1/2pqN3/7p/6n1/2NPB3/PPP2PPP/R2Q1RK1 b - - 0 13",
    "setupMove": "d4e6",
    "setupFrom": "d4",
    "setupTo": "e6",
    "setupSan": "Cxe6",
    "moves": [
      "d6h2"
    ],
    "movesEs": [
      "Dxh2#"
    ],
    "rating": 697,
    "popularity": 100,
    "nbPlays": 673,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #000rZ (Mate en 1). Tras Cxe6, la línea ganadora es: Dxh2#."
  },
  {
    "id": "li-0CKct",
    "lichessId": "0CKct",
    "gameUrl": "https://lichess.org/game/JQRvQE4D/black#86",
    "title": "Mate de pasillo (última fila)",
    "fen": "7k/6pp/3p4/2p1prP1/2P1P1qP/3PK3/1RR2P2/r7 w - - 0 44",
    "setupMove": "f8f5",
    "setupFrom": "f8",
    "setupTo": "f5",
    "setupSan": "Txf5",
    "moves": [
      "b2b8",
      "f5f8",
      "b8f8"
    ],
    "movesEs": [
      "Tb8+",
      "Tf8",
      "Txf8#"
    ],
    "rating": 721,
    "popularity": 93,
    "nbPlays": 774,
    "themes": [
      "Última fila",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0CKct (Mate de pasillo (última fila) · Final). Tras Txf5, la línea ganadora es: Tb8+ Tf8 Txf8#."
  },
  {
    "id": "li-0B9v1",
    "lichessId": "0B9v1",
    "gameUrl": "https://lichess.org/game/gWkXcylJ#23",
    "title": "Ataque a la descubierta",
    "fen": "r2qk2r/2p1n1pp/p1pbR3/8/3Q4/8/PPP2PPP/RNB3K1 b kq - 0 12",
    "setupMove": "e1e6",
    "setupFrom": "e1",
    "setupTo": "e6",
    "setupSan": "Txe6",
    "moves": [
      "d6h2",
      "g1h2",
      "d8d4"
    ],
    "movesEs": [
      "Axh2+",
      "Rxh2",
      "Dxd4"
    ],
    "rating": 722,
    "popularity": 97,
    "nbPlays": 1938,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0B9v1 (Ataque a la descubierta). Tras Txe6, la línea ganadora es: Axh2+ Rxh2 Dxd4."
  },
  {
    "id": "li-050sa",
    "lichessId": "050sa",
    "gameUrl": "https://lichess.org/game/jbSsxe39/black#74",
    "title": "Final",
    "fen": "2r3k1/4ppb1/p1Np2p1/8/7P/1P2B3/6P1/5K2 w - - 1 38",
    "setupMove": "e8c8",
    "setupFrom": "e8",
    "setupTo": "c8",
    "setupSan": "Tc8",
    "moves": [
      "c6e7",
      "g8f8",
      "e7c8"
    ],
    "movesEs": [
      "Cxe7+",
      "Rf8",
      "Cxc8"
    ],
    "rating": 742,
    "popularity": 98,
    "nbPlays": 854,
    "themes": [
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #050sa (Final · Ataque doble / Horquilla). Tras Tc8, la línea ganadora es: Cxe7+ Rf8 Cxc8."
  },
  {
    "id": "li-02VTF",
    "lichessId": "02VTF",
    "gameUrl": "https://lichess.org/game/0AnD8r6v/black#34",
    "title": "Mate en 1",
    "fen": "3r1r1k/pp3p1p/2npqp2/4pN2/4P3/2P3Q1/P4PPP/R4RK1 w - - 7 18",
    "setupMove": "g8h8",
    "setupFrom": "g8",
    "setupTo": "h8",
    "setupSan": "Rh8",
    "moves": [
      "g3g7"
    ],
    "movesEs": [
      "Dg7#"
    ],
    "rating": 767,
    "popularity": 100,
    "nbPlays": 597,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #02VTF (Mate en 1). Tras Rh8, la línea ganadora es: Dg7#."
  },
  {
    "id": "li-0OplV",
    "lichessId": "0OplV",
    "gameUrl": "https://lichess.org/game/K4CJGTNw#99",
    "title": "Final",
    "fen": "8/1R6/2p2ppk/8/4q3/P3n1P1/7K/2Q5 b - - 9 50",
    "setupMove": "b2c1",
    "setupFrom": "b2",
    "setupTo": "c1",
    "setupSan": "Dc1",
    "moves": [
      "e4g2"
    ],
    "movesEs": [
      "Dg2#"
    ],
    "rating": 768,
    "popularity": 100,
    "nbPlays": 814,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0OplV (Final · Mate en 1). Tras Dc1, la línea ganadora es: Dg2#."
  },
  {
    "id": "li-0B7I3",
    "lichessId": "0B7I3",
    "gameUrl": "https://lichess.org/game/gnMU1EXW/black#82",
    "title": "Final",
    "fen": "7k/7n/2p2r2/p1P3q1/P2pB3/3P2PQ/4PPK1/1r6 w - - 0 42",
    "setupMove": "e5d4",
    "setupFrom": "e5",
    "setupTo": "d4",
    "setupSan": "exd4",
    "moves": [
      "h3h7"
    ],
    "movesEs": [
      "Dxh7#"
    ],
    "rating": 781,
    "popularity": 100,
    "nbPlays": 506,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0B7I3 (Final · Mate en 1). Tras exd4, la línea ganadora es: Dxh7#."
  },
  {
    "id": "li-008rw",
    "lichessId": "008rw",
    "gameUrl": "https://lichess.org/game/t8GAyoIk/black#16",
    "title": "Mate en 1",
    "fen": "rn2kb1r/pp2pp1p/2p2np1/4q3/8/2N4Q/PPPPBPPP/R1B1K2R w KQkq - 0 9",
    "setupMove": "g7g6",
    "setupFrom": "g7",
    "setupTo": "g6",
    "setupSan": "g6",
    "moves": [
      "h3c8"
    ],
    "movesEs": [
      "Dc8#"
    ],
    "rating": 852,
    "popularity": 100,
    "nbPlays": 588,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #008rw (Mate en 1). Tras g6, la línea ganadora es: Dc8#."
  },
  {
    "id": "li-04xSr",
    "lichessId": "04xSr",
    "gameUrl": "https://lichess.org/game/wxWVQA0E/black#128",
    "title": "Desviación",
    "fen": "8/4k3/4r3/3K4/8/8/8/7R w - - 21 65",
    "setupMove": "f7e7",
    "setupFrom": "f7",
    "setupTo": "e7",
    "setupSan": "Re7",
    "moves": [
      "h1h7",
      "e7f6",
      "h7h6",
      "f6g5",
      "h6e6"
    ],
    "movesEs": [
      "Th7+",
      "Rf6",
      "Th6+",
      "Rg5",
      "Txe6"
    ],
    "rating": 853,
    "popularity": 100,
    "nbPlays": 1164,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #04xSr (Desviación · Final). Tras Re7, la línea ganadora es: Th7+ Rf6 Th6+ Rg5 Txe6."
  },
  {
    "id": "li-00cl7",
    "lichessId": "00cl7",
    "gameUrl": "https://lichess.org/game/xfdgilVH#33",
    "title": "Mate en 1",
    "fen": "r5k1/ppp1p1b1/4N1Q1/3pq1Bp/7P/5N2/PPP2rP1/2KR4 b - - 2 17",
    "setupMove": "d2f3",
    "setupFrom": "d2",
    "setupTo": "f3",
    "setupSan": "Cf3",
    "moves": [
      "e5b2"
    ],
    "movesEs": [
      "Dxb2#"
    ],
    "rating": 864,
    "popularity": 100,
    "nbPlays": 707,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #00cl7 (Mate en 1). Tras Cf3, la línea ganadora es: Dxb2#."
  },
  {
    "id": "li-00dzT",
    "lichessId": "00dzT",
    "gameUrl": "https://lichess.org/game/Kxd5ijdt#51",
    "title": "Final",
    "fen": "6k1/1Q4p1/p1p4p/3pP3/P3bq2/2N4P/1P4P1/5B1K b - - 2 26",
    "setupMove": "h2h1",
    "setupFrom": "h2",
    "setupTo": "h1",
    "setupSan": "Rh1",
    "moves": [
      "f4f1",
      "h1h2",
      "f1g2"
    ],
    "movesEs": [
      "Dxf1+",
      "Rh2",
      "Dxg2#"
    ],
    "rating": 866,
    "popularity": 100,
    "nbPlays": 624,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #00dzT (Final · Pieza indefensa). Tras Rh1, la línea ganadora es: Dxf1+ Rh2 Dxg2#."
  },
  {
    "id": "li-00xGN",
    "lichessId": "00xGN",
    "gameUrl": "https://lichess.org/game/g17XFBDp#19",
    "title": "Ataque a la descubierta",
    "fen": "r2q1rk1/ppp1nppp/3b4/1B6/3QP3/2N2P2/PPP2P1P/R1B2RK1 b - - 0 10",
    "setupMove": "g2f3",
    "setupFrom": "g2",
    "setupTo": "f3",
    "setupSan": "gxf3",
    "moves": [
      "d6h2",
      "g1h2",
      "d8d4"
    ],
    "movesEs": [
      "Axh2+",
      "Rxh2",
      "Dxd4"
    ],
    "rating": 867,
    "popularity": 95,
    "nbPlays": 447,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #00xGN (Ataque a la descubierta). Tras gxf3, la línea ganadora es: Axh2+ Rxh2 Dxd4."
  },
  {
    "id": "li-0B7SH",
    "lichessId": "0B7SH",
    "gameUrl": "https://lichess.org/game/SRouevRK#67",
    "title": "Final",
    "fen": "8/pp4Np/k1b3p1/2Q5/PP6/2q5/5PPP/R5K1 b - - 1 34",
    "setupMove": "e7c5",
    "setupFrom": "e7",
    "setupTo": "c5",
    "setupSan": "Dc5",
    "moves": [
      "c3a1",
      "c5c1",
      "a1c1"
    ],
    "movesEs": [
      "Dxa1+",
      "Dc1",
      "Dxc1#"
    ],
    "rating": 873,
    "popularity": 100,
    "nbPlays": 522,
    "themes": [
      "Finales",
      "Ataque doble",
      "Mate"
    ],
    "explanation": "Lichess #0B7SH (Final · Ataque doble / Horquilla). Tras Dc5, la línea ganadora es: Dxa1+ Dc1 Dxc1#."
  },
  {
    "id": "li-04zUx",
    "lichessId": "04zUx",
    "gameUrl": "https://lichess.org/game/aXOwT1fS#25",
    "title": "Ataque doble / Horquilla",
    "fen": "r1bB1rk1/ppp2p2/2np4/3np3/2B1P3/P2P4/1PP2bPP/R2Q1K1R b - - 0 13",
    "setupMove": "g5d8",
    "setupFrom": "g5",
    "setupTo": "d8",
    "setupSan": "Axd8",
    "moves": [
      "d5e3",
      "f1f2",
      "e3d1"
    ],
    "movesEs": [
      "Ce3+",
      "Rxf2",
      "Cxd1+"
    ],
    "rating": 883,
    "popularity": 100,
    "nbPlays": 935,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #04zUx (Ataque doble / Horquilla). Tras Axd8, la línea ganadora es: Ce3+ Rxf2 Cxd1+."
  },
  {
    "id": "li-07Sg1",
    "lichessId": "07Sg1",
    "gameUrl": "https://lichess.org/game/mNQfu9UR/black#54",
    "title": "Mate de pasillo (última fila)",
    "fen": "1R3nk1/5ppp/2N5/8/2P1P3/2r2P1b/5r2/3B3K w - - 0 28",
    "setupMove": "a3c3",
    "setupFrom": "a3",
    "setupTo": "c3",
    "setupSan": "Txc3",
    "moves": [
      "c6e7",
      "g8h8",
      "b8f8"
    ],
    "movesEs": [
      "Ce7+",
      "Rh8",
      "Txf8#"
    ],
    "rating": 884,
    "popularity": 100,
    "nbPlays": 685,
    "themes": [
      "Última fila",
      "Desviación",
      "Mate"
    ],
    "explanation": "Lichess #07Sg1 (Mate de pasillo (última fila) · Desviación). Tras Txc3, la línea ganadora es: Ce7+ Rh8 Txf8#."
  },
  {
    "id": "li-01OgB",
    "lichessId": "01OgB",
    "gameUrl": "https://lichess.org/game/3ASaJgPf#43",
    "title": "Final",
    "fen": "r3r1k1/1ppQ1pp1/1p5p/1P6/3P4/2P5/3B1PPP/5K2 b - - 0 22",
    "setupMove": "g1f1",
    "setupFrom": "g1",
    "setupTo": "f1",
    "setupSan": "Rxf1",
    "moves": [
      "a8a1",
      "d2c1",
      "a1c1"
    ],
    "movesEs": [
      "Ta1+",
      "Ac1",
      "Txc1#"
    ],
    "rating": 896,
    "popularity": 100,
    "nbPlays": 1398,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #01OgB (Final · Mate en 2). Tras Rxf1, la línea ganadora es: Ta1+ Ac1 Txc1#."
  },
  {
    "id": "li-00M92",
    "lichessId": "00M92",
    "gameUrl": "https://lichess.org/game/Sa0qih4O/black#42",
    "title": "Mate en 2",
    "fen": "3q1r1k/p3r1pp/1p1b1p2/2p5/3pR2N/1QPn2P1/PP1B1P1P/R5K1 w - - 0 22",
    "setupMove": "e5d3",
    "setupFrom": "e5",
    "setupTo": "d3",
    "setupSan": "Cxd3",
    "moves": [
      "h4g6",
      "h7g6",
      "e4h4"
    ],
    "movesEs": [
      "Cg6+",
      "hxg6",
      "Th4#"
    ],
    "rating": 903,
    "popularity": 96,
    "nbPlays": 416,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #00M92 (Mate en 2 · Sacrificio). Tras Cxd3, la línea ganadora es: Cg6+ hxg6 Th4#."
  },
  {
    "id": "li-00BNd",
    "lichessId": "00BNd",
    "gameUrl": "https://lichess.org/game/52dQ8pN2/black#42",
    "title": "Ataque doble / Horquilla",
    "fen": "1rr3k1/4ppbp/3p1np1/1b1N4/P2BP3/5P2/P2R2PP/R5K1 w - - 0 22",
    "setupMove": "d7b5",
    "setupFrom": "d7",
    "setupTo": "b5",
    "setupSan": "Axb5",
    "moves": [
      "d5e7",
      "g8f8",
      "e7c8"
    ],
    "movesEs": [
      "Cxe7+",
      "Rf8",
      "Cxc8"
    ],
    "rating": 906,
    "popularity": 100,
    "nbPlays": 740,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #00BNd (Ataque doble / Horquilla). Tras Axb5, la línea ganadora es: Cxe7+ Rf8 Cxc8."
  },
  {
    "id": "li-0LkDT",
    "lichessId": "0LkDT",
    "gameUrl": "https://lichess.org/game/62SZGCRi/black#60",
    "title": "Final",
    "fen": "7k/6rp/1p4n1/2r5/8/2B1P3/PP3PP1/3R2K1 w - - 0 31",
    "setupMove": "g8g7",
    "setupFrom": "g8",
    "setupTo": "g7",
    "setupSan": "Txg7",
    "moves": [
      "d1d8",
      "g6f8",
      "d8f8"
    ],
    "movesEs": [
      "Td8+",
      "Cf8",
      "Txf8#"
    ],
    "rating": 908,
    "popularity": 100,
    "nbPlays": 459,
    "themes": [
      "Finales",
      "Mate",
      "Clavada"
    ],
    "explanation": "Lichess #0LkDT (Final · Mate en 2). Tras Txg7, la línea ganadora es: Td8+ Cf8 Txf8#."
  },
  {
    "id": "li-0B7DX",
    "lichessId": "0B7DX",
    "gameUrl": "https://lichess.org/game/ATn41cqc#105",
    "title": "Final",
    "fen": "6k1/6p1/1P6/6K1/3PQBP1/5P2/8/7q b - - 2 53",
    "setupMove": "h4g5",
    "setupFrom": "h4",
    "setupTo": "g5",
    "setupSan": "Rg5",
    "moves": [
      "h1h6",
      "g5f5",
      "h6f6"
    ],
    "movesEs": [
      "Dh6+",
      "Rf5",
      "Df6#"
    ],
    "rating": 921,
    "popularity": 100,
    "nbPlays": 445,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0B7DX (Final · Mate en 2). Tras Rg5, la línea ganadora es: Dh6+ Rf5 Df6#."
  },
  {
    "id": "li-0Icn2",
    "lichessId": "0Icn2",
    "gameUrl": "https://lichess.org/game/1DKtImEa#157",
    "title": "Final",
    "fen": "8/8/8/2p5/1bP5/NK6/3k4/8 b - - 0 79",
    "setupMove": "c2a3",
    "setupFrom": "c2",
    "setupTo": "a3",
    "setupSan": "Cxa3",
    "moves": [
      "b4a3",
      "b3a3",
      "d2c3",
      "a3a2",
      "c3c4"
    ],
    "movesEs": [
      "Axa3",
      "Rxa3",
      "Rc3",
      "Ra2",
      "Rxc4"
    ],
    "rating": 925,
    "popularity": 100,
    "nbPlays": 1108,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0Icn2 (Final). Tras Cxa3, la línea ganadora es: Axa3 Rxa3 Rc3 Ra2 Rxc4."
  },
  {
    "id": "li-01wS5",
    "lichessId": "01wS5",
    "gameUrl": "https://lichess.org/game/lVaVeCfQ/black#64",
    "title": "Final",
    "fen": "b5rk/6p1/1qpQR2p/5p2/3P4/5P2/1P4PP/6K1 w - - 0 33",
    "setupMove": "a6b6",
    "setupFrom": "a6",
    "setupTo": "b6",
    "setupSan": "Dxb6",
    "moves": [
      "e6h6",
      "g7h6",
      "d6h6"
    ],
    "movesEs": [
      "Txh6+",
      "gxh6",
      "Dxh6#"
    ],
    "rating": 946,
    "popularity": 99,
    "nbPlays": 3113,
    "themes": [
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #01wS5 (Final · Mate en 2). Tras Dxb6, la línea ganadora es: Txh6+ gxh6 Dxh6#."
  },
  {
    "id": "li-0EERR",
    "lichessId": "0EERR",
    "gameUrl": "https://lichess.org/game/K41wFXrY/black#98",
    "title": "Final",
    "fen": "8/4k3/4p3/7p/5Kp1/8/5P1P/8 w - - 0 50",
    "setupMove": "h7h5",
    "setupFrom": "h7",
    "setupTo": "h5",
    "setupSan": "h5",
    "moves": [
      "f4g5",
      "e7f7",
      "g5h5"
    ],
    "movesEs": [
      "Rg5",
      "Rf7",
      "Rxh5"
    ],
    "rating": 948,
    "popularity": 100,
    "nbPlays": 418,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0EERR (Final · Final de peones). Tras h5, la línea ganadora es: Rg5 Rf7 Rxh5."
  },
  {
    "id": "li-0CKaK",
    "lichessId": "0CKaK",
    "gameUrl": "https://lichess.org/game/AHetDQ1p#47",
    "title": "Ataque a la descubierta",
    "fen": "r3r1k1/pp3p2/2p3pQ/4n3/8/1P5P/PqBR1PP1/4R1K1 b - - 3 24",
    "setupMove": "d1d2",
    "setupFrom": "d1",
    "setupTo": "d2",
    "setupSan": "Td2",
    "moves": [
      "e5f3",
      "g2f3",
      "e8e1"
    ],
    "movesEs": [
      "Cf3+",
      "gxf3",
      "Txe1+"
    ],
    "rating": 960,
    "popularity": 96,
    "nbPlays": 470,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0CKaK (Ataque a la descubierta). Tras Td2, la línea ganadora es: Cf3+ gxf3 Txe1+."
  },
  {
    "id": "li-0Ig8K",
    "lichessId": "0Ig8K",
    "gameUrl": "https://lichess.org/game/evdSgpHa#35",
    "title": "Ataque doble / Horquilla",
    "fen": "2r2rk1/pp1b2p1/1q2p2B/3pp2B/6Q1/bPP5/P1RN1PPP/4R1K1 b - - 0 18",
    "setupMove": "f4h6",
    "setupFrom": "f4",
    "setupTo": "h6",
    "setupSan": "Axh6",
    "moves": [
      "b6f2",
      "g1h1",
      "f2e1",
      "d2f1",
      "e1f1"
    ],
    "movesEs": [
      "Dxf2+",
      "Rh1",
      "Dxe1+",
      "Cf1",
      "Dxf1#"
    ],
    "rating": 965,
    "popularity": 100,
    "nbPlays": 516,
    "themes": [
      "Ataque doble",
      "Mate"
    ],
    "explanation": "Lichess #0Ig8K (Ataque doble / Horquilla · Mate en 3). Tras Axh6, la línea ganadora es: Dxf2+ Rh1 Dxe1+ Cf1 Dxf1#."
  },
  {
    "id": "li-04zl6",
    "lichessId": "04zl6",
    "gameUrl": "https://lichess.org/game/X2nZTKPN/black#48",
    "title": "Mate en 2",
    "fen": "2r1rbk1/1n3pp1/2b4p/1p2p2P/1P2Nn1q/2PQ2N1/1BB2PP1/R3R1K1 w - - 4 25",
    "setupMove": "d5f4",
    "setupFrom": "d5",
    "setupTo": "f4",
    "setupSan": "Cf4",
    "moves": [
      "e4f6",
      "g7f6",
      "d3h7"
    ],
    "movesEs": [
      "Cf6+",
      "gxf6",
      "Dh7#"
    ],
    "rating": 971,
    "popularity": 98,
    "nbPlays": 829,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #04zl6 (Mate en 2 · Sacrificio). Tras Cf4, la línea ganadora es: Cf6+ gxf6 Dh7#."
  },
  {
    "id": "li-0CM0F",
    "lichessId": "0CM0F",
    "gameUrl": "https://lichess.org/game/NGT0bGZK#27",
    "title": "Ataque a la descubierta",
    "fen": "r1bq1rk1/pp4bp/4pnp1/8/2PpNB2/3B3P/PP3PP1/R2Q1RK1 b - - 1 14",
    "setupMove": "c3e4",
    "setupFrom": "c3",
    "setupTo": "e4",
    "setupSan": "Ce4",
    "moves": [
      "f6e4",
      "d3e4",
      "f8f4"
    ],
    "movesEs": [
      "Cxe4",
      "Axe4",
      "Txf4"
    ],
    "rating": 983,
    "popularity": 98,
    "nbPlays": 934,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0CM0F (Ataque a la descubierta). Tras Ce4, la línea ganadora es: Cxe4 Axe4 Txf4."
  },
  {
    "id": "li-01Qwv",
    "lichessId": "01Qwv",
    "gameUrl": "https://lichess.org/game/hT9Udn33/black#62",
    "title": "Desviación",
    "fen": "5rk1/p3Q1pp/2p5/8/4p1B1/6PP/4P1K1/3q4 w - - 4 32",
    "setupMove": "d5d1",
    "setupFrom": "d5",
    "setupTo": "d1",
    "setupSan": "Dd1",
    "moves": [
      "g4e6",
      "g8h8",
      "e7f8"
    ],
    "movesEs": [
      "Ae6+",
      "Rh8",
      "Dxf8#"
    ],
    "rating": 987,
    "popularity": 95,
    "nbPlays": 1624,
    "themes": [
      "Desviación",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #01Qwv (Desviación · Final). Tras Dd1, la línea ganadora es: Ae6+ Rh8 Dxf8#."
  },
  {
    "id": "li-09uk2",
    "lichessId": "09uk2",
    "gameUrl": "https://lichess.org/game/n8FRAdCL/black#92",
    "title": "Final",
    "fen": "1N6/4k1p1/P2Np2p/r3p3/8/6Pn/4K3/8 w - - 0 47",
    "setupMove": "f6e5",
    "setupFrom": "f6",
    "setupTo": "e5",
    "setupSan": "fxe5",
    "moves": [
      "b8c6",
      "e7d6",
      "c6a5"
    ],
    "movesEs": [
      "Cc6+",
      "Rxd6",
      "Cxa5"
    ],
    "rating": 989,
    "popularity": 97,
    "nbPlays": 2923,
    "themes": [
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #09uk2 (Final · Ataque doble / Horquilla). Tras fxe5, la línea ganadora es: Cc6+ Rxd6 Cxa5."
  },
  {
    "id": "li-06FY2",
    "lichessId": "06FY2",
    "gameUrl": "https://lichess.org/game/y5nR5BN8/black#46",
    "title": "Mate en 2",
    "fen": "2b1rk2/p2r1p1p/2qp2pN/2p1b3/2P1PQ2/1P1B4/P5PP/3R1RK1 w - - 6 24",
    "setupMove": "c3e5",
    "setupFrom": "c3",
    "setupTo": "e5",
    "setupSan": "Ae5",
    "moves": [
      "f4f7",
      "d7f7",
      "f1f7"
    ],
    "movesEs": [
      "Dxf7+",
      "Txf7",
      "Txf7#"
    ],
    "rating": 990,
    "popularity": 92,
    "nbPlays": 522,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #06FY2 (Mate en 2 · Sacrificio). Tras Ae5, la línea ganadora es: Dxf7+ Txf7 Txf7#."
  },
  {
    "id": "li-0B7Em",
    "lichessId": "0B7Em",
    "gameUrl": "https://lichess.org/game/hc9DZ5Oz/black#26",
    "title": "Ataque doble / Horquilla",
    "fen": "r3k2r/pp3ppp/q3p3/1b1pPn2/Pb1P1B2/2N2N2/1P2QPPP/R3K2R w KQkq - 4 14",
    "setupMove": "c6b5",
    "setupFrom": "c6",
    "setupTo": "b5",
    "setupSan": "Ab5",
    "moves": [
      "e2b5",
      "a6b5",
      "a4b5"
    ],
    "movesEs": [
      "Dxb5+",
      "Dxb5",
      "axb5"
    ],
    "rating": 994,
    "popularity": 98,
    "nbPlays": 1120,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #0B7Em (Ataque doble / Horquilla). Tras Ab5, la línea ganadora es: Dxb5+ Dxb5 axb5."
  },
  {
    "id": "li-06DMB",
    "lichessId": "06DMB",
    "gameUrl": "https://lichess.org/game/dLco3omB/black#64",
    "title": "Final",
    "fen": "4r1k1/R1p3pp/2p5/3q4/4Np2/P3pP2/1PP2r2/2K3Q1 w - - 4 33",
    "setupMove": "e5d5",
    "setupFrom": "e5",
    "setupTo": "d5",
    "setupSan": "Dd5",
    "moves": [
      "e4f6",
      "g8f8",
      "f6d5"
    ],
    "movesEs": [
      "Cf6+",
      "Rf8",
      "Cxd5"
    ],
    "rating": 1001,
    "popularity": 94,
    "nbPlays": 607,
    "themes": [
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #06DMB (Final · Clavada). Tras Dd5, la línea ganadora es: Cf6+ Rf8 Cxd5."
  },
  {
    "id": "li-039vE",
    "lichessId": "039vE",
    "gameUrl": "https://lichess.org/game/aSrUOp85#39",
    "title": "Mate en 2",
    "fen": "rn2k3/pp3p2/2pp4/4p1Q1/2P1P1b1/2NP2Pq/PP3P1N/R4R1K b q - 0 20",
    "setupMove": "d2g5",
    "setupFrom": "d2",
    "setupTo": "g5",
    "setupSan": "Dxg5",
    "moves": [
      "g4f3",
      "h1g1",
      "h3g2"
    ],
    "movesEs": [
      "Af3+",
      "Rg1",
      "Dg2#"
    ],
    "rating": 1007,
    "popularity": 98,
    "nbPlays": 1572,
    "themes": [
      "Mate",
      "Clavada"
    ],
    "explanation": "Lichess #039vE (Mate en 2 · Clavada). Tras Dxg5, la línea ganadora es: Af3+ Rg1 Dg2#."
  },
  {
    "id": "li-01vCu",
    "lichessId": "01vCu",
    "gameUrl": "https://lichess.org/game/sEAi1dbu/black#34",
    "title": "Mate de pasillo (última fila)",
    "fen": "rn2r1k1/ppp2ppp/3p4/4q3/4P3/4BQP1/P1P4P/R4RK1 w - - 4 18",
    "setupMove": "d4e5",
    "setupFrom": "d4",
    "setupTo": "e5",
    "setupSan": "De5",
    "moves": [
      "f3f7",
      "g8h8",
      "f7f8",
      "e8f8",
      "f1f8"
    ],
    "movesEs": [
      "Dxf7+",
      "Rh8",
      "Df8+",
      "Txf8",
      "Txf8#"
    ],
    "rating": 1008,
    "popularity": 91,
    "nbPlays": 1507,
    "themes": [
      "Última fila",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #01vCu (Mate de pasillo (última fila) · Mate en 3). Tras De5, la línea ganadora es: Dxf7+ Rh8 Df8+ Txf8 Txf8#."
  },
  {
    "id": "li-0IfLD",
    "lichessId": "0IfLD",
    "gameUrl": "https://lichess.org/game/XAqDko0H#61",
    "title": "Mate de pasillo (última fila)",
    "fen": "5r1k/1Q6/p3Bq1p/8/4P3/3P4/PP4PP/R5K1 b - - 0 31",
    "setupMove": "b4b7",
    "setupFrom": "b4",
    "setupTo": "b7",
    "setupSan": "Dxb7",
    "moves": [
      "f6f2",
      "g1h1",
      "f2f1",
      "a1f1",
      "f8f1"
    ],
    "movesEs": [
      "Df2+",
      "Rh1",
      "Df1+",
      "Txf1",
      "Txf1#"
    ],
    "rating": 1013,
    "popularity": 94,
    "nbPlays": 6136,
    "themes": [
      "Última fila",
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0IfLD (Mate de pasillo (última fila) · Final). Tras Dxb7, la línea ganadora es: Df2+ Rh1 Df1+ Txf1 Txf1#."
  },
  {
    "id": "li-07T43",
    "lichessId": "07T43",
    "gameUrl": "https://lichess.org/game/iO96aZmw#57",
    "title": "Final",
    "fen": "8/5Qpk/p6p/1p1Pp3/1qR1P3/4BP2/P5PP/6K1 b - - 0 29",
    "setupMove": "c1c4",
    "setupFrom": "c1",
    "setupTo": "c4",
    "setupSan": "Txc4",
    "moves": [
      "b4e1"
    ],
    "movesEs": [
      "De1#"
    ],
    "rating": 1016,
    "popularity": 100,
    "nbPlays": 1410,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #07T43 (Final · Mate en 1). Tras Txc4, la línea ganadora es: De1#."
  },
  {
    "id": "li-039sR",
    "lichessId": "039sR",
    "gameUrl": "https://lichess.org/game/rLEebE7j#59",
    "title": "Ataque a la descubierta",
    "fen": "6k1/p2q2pp/8/4pN2/3b2P1/2pQ3P/P1P2P2/6K1 b - - 1 30",
    "setupMove": "e3f5",
    "setupFrom": "e3",
    "setupTo": "f5",
    "setupSan": "Cf5",
    "moves": [
      "d4f2",
      "g1f2",
      "d7d3",
      "c2d3",
      "c3c2"
    ],
    "movesEs": [
      "Axf2+",
      "Rxf2",
      "Dxd3",
      "cxd3",
      "c2"
    ],
    "rating": 1017,
    "popularity": 94,
    "nbPlays": 422,
    "themes": [
      "Descubierto",
      "Finales",
      "Sacrificio"
    ],
    "explanation": "Lichess #039sR (Ataque a la descubierta · Final). Tras Cf5, la línea ganadora es: Axf2+ Rxf2 Dxd3 cxd3 c2."
  },
  {
    "id": "li-01Pkt",
    "lichessId": "01Pkt",
    "gameUrl": "https://lichess.org/game/7GmDEdjf#67",
    "title": "Final",
    "fen": "8/p6p/6p1/1P2p3/Pk2K3/5P2/6PP/8 b - - 5 34",
    "setupMove": "e3e4",
    "setupFrom": "e3",
    "setupTo": "e4",
    "setupSan": "Re4",
    "moves": [
      "b4a4",
      "e4e5",
      "a4b5",
      "f3f4",
      "a7a5"
    ],
    "movesEs": [
      "Rxa4",
      "Rxe5",
      "Rxb5",
      "f4",
      "a5"
    ],
    "rating": 1021,
    "popularity": 100,
    "nbPlays": 1101,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #01Pkt (Final · Final de peones). Tras Re4, la línea ganadora es: Rxa4 Rxe5 Rxb5 f4 a5."
  },
  {
    "id": "li-00xmm",
    "lichessId": "00xmm",
    "gameUrl": "https://lichess.org/game/Pci9z8kp/black#48",
    "title": "Clavada",
    "fen": "r6r/ppk3pp/2pb4/4P3/8/6PQ/PP3PKP/R1Bq4 w - - 0 25",
    "setupMove": "b4d6",
    "setupFrom": "b4",
    "setupTo": "d6",
    "setupSan": "Axd6",
    "moves": [
      "e5d6",
      "d1d6",
      "c1f4",
      "d6f4",
      "g3f4"
    ],
    "movesEs": [
      "exd6+",
      "Dxd6",
      "Af4",
      "Dxf4",
      "gxf4"
    ],
    "rating": 1025,
    "popularity": 93,
    "nbPlays": 465,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #00xmm (Clavada). Tras Axd6, la línea ganadora es: exd6+ Dxd6 Af4 Dxf4 gxf4."
  },
  {
    "id": "li-0CJjQ",
    "lichessId": "0CJjQ",
    "gameUrl": "https://lichess.org/game/W6grszKZ#61",
    "title": "Ataque a la descubierta",
    "fen": "3r2k1/R5p1/7p/8/5n2/B2b2P1/PP3P1P/3R3K b - - 0 31",
    "setupMove": "g2g3",
    "setupFrom": "g2",
    "setupTo": "g3",
    "setupSan": "g3",
    "moves": [
      "d3e4",
      "h1g1",
      "d8d1"
    ],
    "movesEs": [
      "Ae4+",
      "Rg1",
      "Txd1#"
    ],
    "rating": 1027,
    "popularity": 96,
    "nbPlays": 842,
    "themes": [
      "Descubierto",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0CJjQ (Ataque a la descubierta · Final). Tras g3, la línea ganadora es: Ae4+ Rg1 Txd1#."
  },
  {
    "id": "li-07Uaj",
    "lichessId": "07Uaj",
    "gameUrl": "https://lichess.org/game/jyeC10F4/black#74",
    "title": "Final",
    "fen": "8/6pp/1p3r1k/4p3/4Q3/4p2P/3qB1K1/8 w - - 10 38",
    "setupMove": "c3d2",
    "setupFrom": "c3",
    "setupTo": "d2",
    "setupSan": "Dd2",
    "moves": [
      "e4h4",
      "h6g6",
      "h4h5"
    ],
    "movesEs": [
      "Dh4+",
      "Rg6",
      "Dh5#"
    ],
    "rating": 1038,
    "popularity": 100,
    "nbPlays": 918,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #07Uaj (Final · Mate en 2). Tras Dd2, la línea ganadora es: Dh4+ Rg6 Dh5#."
  },
  {
    "id": "li-02Wmm",
    "lichessId": "02Wmm",
    "gameUrl": "https://lichess.org/game/0UoZZrxF#75",
    "title": "Final",
    "fen": "2kr4/Q6R/2q1p3/1R2Pp2/5P2/2P3Pp/3P3P/6K1 b - - 0 38",
    "setupMove": "b1b5",
    "setupFrom": "b1",
    "setupTo": "b5",
    "setupSan": "Txb5",
    "moves": [
      "c6g2"
    ],
    "movesEs": [
      "Dg2#"
    ],
    "rating": 1038,
    "popularity": 100,
    "nbPlays": 593,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #02Wmm (Final · Mate en 1). Tras Txb5, la línea ganadora es: Dg2#."
  },
  {
    "id": "li-0416t",
    "lichessId": "0416t",
    "gameUrl": "https://lichess.org/game/CMNusADV#53",
    "title": "Desviación",
    "fen": "7k/1Q4bp/6p1/8/8/8/6PP/q4RK1 b - - 2 27",
    "setupMove": "f2f1",
    "setupFrom": "f2",
    "setupTo": "f1",
    "setupSan": "Tf1",
    "moves": [
      "g7d4",
      "g1h1",
      "a1f1"
    ],
    "movesEs": [
      "Ad4+",
      "Rh1",
      "Dxf1#"
    ],
    "rating": 1044,
    "popularity": 98,
    "nbPlays": 2370,
    "themes": [
      "Desviación",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0416t (Desviación · Final). Tras Tf1, la línea ganadora es: Ad4+ Rh1 Dxf1#."
  },
  {
    "id": "li-02Wbe",
    "lichessId": "02Wbe",
    "gameUrl": "https://lichess.org/game/VqGqk92B#113",
    "title": "Desviación",
    "fen": "8/8/2k5/P2RK1p1/8/5P2/r7/8 b - - 6 57",
    "setupMove": "b5d5",
    "setupFrom": "b5",
    "setupTo": "d5",
    "setupSan": "Td5",
    "moves": [
      "a2e2",
      "e5d4",
      "e2d2",
      "d4e3",
      "d2d5"
    ],
    "movesEs": [
      "Te2+",
      "Rd4",
      "Td2+",
      "Re3",
      "Txd5"
    ],
    "rating": 1049,
    "popularity": 100,
    "nbPlays": 767,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #02Wbe (Desviación · Final). Tras Td5, la línea ganadora es: Te2+ Rd4 Td2+ Re3 Txd5."
  },
  {
    "id": "li-00yIS",
    "lichessId": "00yIS",
    "gameUrl": "https://lichess.org/game/fIQfIXST/black#84",
    "title": "Desviación",
    "fen": "7k/p5p1/5q1p/8/P1b5/3rQ1RP/6BK/8 w - - 7 43",
    "setupMove": "d8d3",
    "setupFrom": "d8",
    "setupTo": "d3",
    "setupSan": "Td3",
    "moves": [
      "e3e8",
      "c4g8",
      "g3d3"
    ],
    "movesEs": [
      "De8+",
      "Ag8",
      "Txd3"
    ],
    "rating": 1050,
    "popularity": 100,
    "nbPlays": 902,
    "themes": [
      "Desviación",
      "Descubierto",
      "Finales"
    ],
    "explanation": "Lichess #00yIS (Desviación · Ataque a la descubierta). Tras Td3, la línea ganadora es: De8+ Ag8 Txd3."
  },
  {
    "id": "li-00LNB",
    "lichessId": "00LNB",
    "gameUrl": "https://lichess.org/game/MQYDGoEM/black#76",
    "title": "Final",
    "fen": "kr6/1pR4p/p4R2/n7/P3p3/3rB3/6PP/6K1 w - - 1 39",
    "setupMove": "d5d3",
    "setupFrom": "d5",
    "setupTo": "d3",
    "setupSan": "Td3",
    "moves": [
      "f6a6",
      "b7a6",
      "c7a7"
    ],
    "movesEs": [
      "Txa6+",
      "bxa6",
      "Ta7#"
    ],
    "rating": 1051,
    "popularity": 98,
    "nbPlays": 3369,
    "themes": [
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #00LNB (Final · Mate en 2). Tras Td3, la línea ganadora es: Txa6+ bxa6 Ta7#."
  },
  {
    "id": "li-043dJ",
    "lichessId": "043dJ",
    "gameUrl": "https://lichess.org/game/rkBSKIor#53",
    "title": "Desviación",
    "fen": "1k3r2/pp5p/2B1pN2/8/3n2P1/7Q/PPP4P/2KRq3 b - - 2 27",
    "setupMove": "d2d1",
    "setupFrom": "d2",
    "setupTo": "d1",
    "setupSan": "Td1",
    "moves": [
      "d4e2",
      "c1b1",
      "e1d1"
    ],
    "movesEs": [
      "Ce2+",
      "Rb1",
      "Dxd1#"
    ],
    "rating": 1060,
    "popularity": 94,
    "nbPlays": 445,
    "themes": [
      "Desviación",
      "Mate"
    ],
    "explanation": "Lichess #043dJ (Desviación · Mate en 2). Tras Td1, la línea ganadora es: Ce2+ Rb1 Dxd1#."
  },
  {
    "id": "li-0OoaC",
    "lichessId": "0OoaC",
    "gameUrl": "https://lichess.org/game/IepjS0aP/black#114",
    "title": "Final",
    "fen": "6K1/4kn1P/8/1pp5/1P6/8/8/8 w - - 0 58",
    "setupMove": "c6c5",
    "setupFrom": "c6",
    "setupTo": "c5",
    "setupSan": "c5",
    "moves": [
      "b4c5",
      "b5b4",
      "c5c6",
      "b4b3",
      "c6c7",
      "b3b2",
      "c7c8q",
      "f7h6",
      "g8g7"
    ],
    "movesEs": [
      "bxc5",
      "b4",
      "c6",
      "b3",
      "c7",
      "b2",
      "c8=D",
      "Ch6+",
      "Rg7"
    ],
    "rating": 1060,
    "popularity": 100,
    "nbPlays": 605,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0OoaC (Final · Final de caballos). Tras c5, la línea ganadora es: bxc5 b4 c6 b3 c7 b2 c8=D Ch6+ Rg7."
  },
  {
    "id": "li-08i9G",
    "lichessId": "08i9G",
    "gameUrl": "https://lichess.org/game/frTYTiMw#109",
    "title": "Final",
    "fen": "8/4k3/4p3/3nP3/2N2PK1/1p6/8/8 b - - 1 55",
    "setupMove": "h4g4",
    "setupFrom": "h4",
    "setupTo": "g4",
    "setupSan": "Rg4",
    "moves": [
      "d5e3",
      "c4e3",
      "b3b2",
      "e3c4",
      "b2b1q"
    ],
    "movesEs": [
      "Ce3+",
      "Cxe3",
      "b2",
      "Cc4",
      "b1=D"
    ],
    "rating": 1062,
    "popularity": 100,
    "nbPlays": 693,
    "themes": [
      "Finales",
      "Sacrificio"
    ],
    "explanation": "Lichess #08i9G (Final · Final de caballos). Tras Rg4, la línea ganadora es: Ce3+ Cxe3 b2 Cc4 b1=D."
  },
  {
    "id": "li-0CJLB",
    "lichessId": "0CJLB",
    "gameUrl": "https://lichess.org/game/5Dr2OCsv/black#38",
    "title": "Mate en 1",
    "fen": "3qkb1r/p2rnppp/2Q1p3/1NPpP3/8/2P1B3/P4PK1/1R3R2 w k - 1 20",
    "setupMove": "g8e7",
    "setupFrom": "g8",
    "setupTo": "e7",
    "setupSan": "Ce7",
    "moves": [
      "b5d6"
    ],
    "movesEs": [
      "Cd6#"
    ],
    "rating": 1072,
    "popularity": 100,
    "nbPlays": 935,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #0CJLB (Mate en 1 · Mate ahogado). Tras Ce7, la línea ganadora es: Cd6#."
  },
  {
    "id": "li-0Icfn",
    "lichessId": "0Icfn",
    "gameUrl": "https://lichess.org/game/VMKGK4EK#43",
    "title": "Mate en 1",
    "fen": "b1r3k1/N3ppbp/2qp2p1/4n3/8/1QP1B2P/2P1BPP1/1R4K1 b - - 8 22",
    "setupMove": "b5a7",
    "setupFrom": "b5",
    "setupTo": "a7",
    "setupSan": "Ca7",
    "moves": [
      "c6g2"
    ],
    "movesEs": [
      "Dxg2#"
    ],
    "rating": 1074,
    "popularity": 100,
    "nbPlays": 882,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #0Icfn (Mate en 1). Tras Ca7, la línea ganadora es: Dxg2#."
  },
  {
    "id": "li-00AfZ",
    "lichessId": "00AfZ",
    "gameUrl": "https://lichess.org/game/xSsuq2RP/black#86",
    "title": "Mate en 1",
    "fen": "2r3kq/Q7/8/1brpN3/5Pp1/4P1P1/6K1/1B6 w - - 0 44",
    "setupMove": "f6h8",
    "setupFrom": "f6",
    "setupTo": "h8",
    "setupSan": "Dxh8",
    "moves": [
      "a7f7"
    ],
    "movesEs": [
      "Df7#"
    ],
    "rating": 1076,
    "popularity": 100,
    "nbPlays": 610,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #00AfZ (Mate en 1). Tras Dxh8, la línea ganadora es: Df7#."
  },
  {
    "id": "li-00AoZ",
    "lichessId": "00AoZ",
    "gameUrl": "https://lichess.org/game/356BAYqk/black#88",
    "title": "Desviación",
    "fen": "8/1R6/p1pk4/2q3bp/1QP5/P7/KP6/3r4 w - - 3 45",
    "setupMove": "g1c5",
    "setupFrom": "g1",
    "setupTo": "c5",
    "setupSan": "Dc5",
    "moves": [
      "b7d7",
      "d6d7",
      "b4c5"
    ],
    "movesEs": [
      "Td7+",
      "Rxd7",
      "Dxc5"
    ],
    "rating": 1088,
    "popularity": 93,
    "nbPlays": 3465,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #00AoZ (Desviación · Final). Tras Dc5, la línea ganadora es: Td7+ Rxd7 Dxc5."
  },
  {
    "id": "li-0ECTq",
    "lichessId": "0ECTq",
    "gameUrl": "https://lichess.org/game/dnBsIk6v/black#68",
    "title": "Final",
    "fen": "7k/6b1/3pQ2p/2pP4/2n5/2P3BP/1P4PK/3q4 w - - 3 35",
    "setupMove": "g8h8",
    "setupFrom": "g8",
    "setupTo": "h8",
    "setupSan": "Rh8",
    "moves": [
      "e6e8",
      "h8h7",
      "e8e4",
      "h7g8",
      "e4c4"
    ],
    "movesEs": [
      "De8+",
      "Rh7",
      "De4+",
      "Rg8",
      "Dxc4"
    ],
    "rating": 1091,
    "popularity": 100,
    "nbPlays": 1241,
    "themes": [
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #0ECTq (Final · Ataque doble / Horquilla). Tras Rh8, la línea ganadora es: De8+ Rh7 De4+ Rg8 Dxc4."
  },
  {
    "id": "li-08jRp",
    "lichessId": "08jRp",
    "gameUrl": "https://lichess.org/game/NMmMkvyu/black#50",
    "title": "Desviación",
    "fen": "r4r2/1pp1N1k1/3p3p/3Pq1p1/2P1Qp2/P6P/4BPPK/8 w - - 4 26",
    "setupMove": "g8g7",
    "setupFrom": "g8",
    "setupTo": "g7",
    "setupSan": "Rg7",
    "moves": [
      "e4g6",
      "g7h8",
      "g6h6"
    ],
    "movesEs": [
      "Dg6+",
      "Rh8",
      "Dxh6#"
    ],
    "rating": 1092,
    "popularity": 97,
    "nbPlays": 954,
    "themes": [
      "Desviación",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #08jRp (Desviación · Final). Tras Rg7, la línea ganadora es: Dg6+ Rh8 Dxh6#."
  },
  {
    "id": "li-02UFP",
    "lichessId": "02UFP",
    "gameUrl": "https://lichess.org/game/Nw1ZVsBg/black#36",
    "title": "Ataque a la descubierta",
    "fen": "r1b3k1/pp3rpp/8/3pp1B1/2pn3P/P1qB2Q1/2P2PP1/1R1K3R w - - 0 19",
    "setupMove": "c5c4",
    "setupFrom": "c5",
    "setupTo": "c4",
    "setupSan": "c4",
    "moves": [
      "d3h7",
      "g8h7",
      "g3c3"
    ],
    "movesEs": [
      "Axh7+",
      "Rxh7",
      "Dxc3"
    ],
    "rating": 1097,
    "popularity": 94,
    "nbPlays": 20805,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #02UFP (Ataque a la descubierta). Tras c4, la línea ganadora es: Axh7+ Rxh7 Dxc3."
  },
  {
    "id": "li-07SgE",
    "lichessId": "07SgE",
    "gameUrl": "https://lichess.org/game/dyVXwZrD#117",
    "title": "Ataque a la descubierta",
    "fen": "8/1p3QPk/p1p1p3/2P5/PP1P1K2/1q6/8/8 b - - 2 59",
    "setupMove": "f6f7",
    "setupFrom": "f6",
    "setupTo": "f7",
    "setupSan": "Df7",
    "moves": [
      "e6e5",
      "f4e4",
      "b3f7"
    ],
    "movesEs": [
      "e5+",
      "Re4",
      "Dxf7"
    ],
    "rating": 1106,
    "popularity": 97,
    "nbPlays": 696,
    "themes": [
      "Descubierto",
      "Finales"
    ],
    "explanation": "Lichess #07SgE (Ataque a la descubierta · Final). Tras Df7, la línea ganadora es: e5+ Re4 Dxf7."
  },
  {
    "id": "li-0IfZq",
    "lichessId": "0IfZq",
    "gameUrl": "https://lichess.org/game/mP6g3RPP#43",
    "title": "Ataque doble / Horquilla",
    "fen": "3rr2k/1p3pp1/p1b1p3/3q4/3PB1n1/1P2BP2/P1Q3PP/R4RK1 b - - 2 22",
    "setupMove": "h7e4",
    "setupFrom": "h7",
    "setupTo": "e4",
    "setupSan": "Ae4",
    "moves": [
      "g4e3",
      "e4d5",
      "e3c2"
    ],
    "movesEs": [
      "Cxe3",
      "Axd5",
      "Cxc2"
    ],
    "rating": 1107,
    "popularity": 100,
    "nbPlays": 707,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #0IfZq (Ataque doble / Horquilla · Pieza indefensa). Tras Ae4, la línea ganadora es: Cxe3 Axd5 Cxc2."
  },
  {
    "id": "li-01QSk",
    "lichessId": "01QSk",
    "gameUrl": "https://lichess.org/game/CAhxmY2w#101",
    "title": "Final",
    "fen": "6k1/7r/4P1p1/Q7/3PK3/1r6/6P1/8 b - - 10 51",
    "setupMove": "f3e4",
    "setupFrom": "f3",
    "setupTo": "e4",
    "setupSan": "Re4",
    "moves": [
      "h7h4",
      "e4d5",
      "h4h5",
      "d5c4",
      "h5a5"
    ],
    "movesEs": [
      "Th4+",
      "Rd5",
      "Th5+",
      "Rc4",
      "Txa5"
    ],
    "rating": 1117,
    "popularity": 100,
    "nbPlays": 504,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #01QSk (Final · Enfilada (Rayos X)). Tras Re4, la línea ganadora es: Th4+ Rd5 Th5+ Rc4 Txa5."
  },
  {
    "id": "li-08hQ1",
    "lichessId": "08hQ1",
    "gameUrl": "https://lichess.org/game/VMG0bKuO/black#78",
    "title": "Mate de pasillo (última fila)",
    "fen": "1q5k/3P1Qpp/8/5p2/5P2/5B1P/3q2PK/5b2 w - - 1 40",
    "setupMove": "c1d2",
    "setupFrom": "c1",
    "setupTo": "d2",
    "setupSan": "Dd2",
    "moves": [
      "f7e8",
      "b8e8",
      "d7e8q"
    ],
    "movesEs": [
      "De8+",
      "Dxe8",
      "dxe8=D#"
    ],
    "rating": 1118,
    "popularity": 94,
    "nbPlays": 1027,
    "themes": [
      "Última fila",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #08hQ1 (Mate de pasillo (última fila) · Final). Tras Dd2, la línea ganadora es: De8+ Dxe8 dxe8=D#."
  },
  {
    "id": "li-04zy6",
    "lichessId": "04zy6",
    "gameUrl": "https://lichess.org/game/Vevcuw4Q/black#22",
    "title": "Mate en 2",
    "fen": "r1b1r3/pp2kpbp/2p1pnp1/8/2B1P3/2B5/PPP2PPP/RN1R2K1 w - - 4 12",
    "setupMove": "d8e7",
    "setupFrom": "d8",
    "setupTo": "e7",
    "setupSan": "Re7",
    "moves": [
      "c3b4",
      "c6c5",
      "b4c5"
    ],
    "movesEs": [
      "Ab4+",
      "c5",
      "Axc5#"
    ],
    "rating": 1120,
    "popularity": 100,
    "nbPlays": 785,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #04zy6 (Mate en 2). Tras Re7, la línea ganadora es: Ab4+ c5 Axc5#."
  },
  {
    "id": "li-07UYW",
    "lichessId": "07UYW",
    "gameUrl": "https://lichess.org/game/vOWd4NPX#25",
    "title": "Desviación",
    "fen": "Q1b1k2r/p1pp1pp1/1p5p/2b1P3/5B2/2N3P1/PPP5/R3KBq1 b Qk - 0 13",
    "setupMove": "e4a8",
    "setupFrom": "e4",
    "setupTo": "a8",
    "setupSan": "Dxa8",
    "moves": [
      "g1f2",
      "e1d1",
      "f2f1"
    ],
    "movesEs": [
      "Df2+",
      "Rd1",
      "Dxf1+"
    ],
    "rating": 1122,
    "popularity": 97,
    "nbPlays": 964,
    "themes": [
      "Desviación"
    ],
    "explanation": "Lichess #07UYW (Desviación). Tras Dxa8, la línea ganadora es: Df2+ Rd1 Dxf1+."
  },
  {
    "id": "li-0EFKg",
    "lichessId": "0EFKg",
    "gameUrl": "https://lichess.org/game/CywC8xiU/black#36",
    "title": "Mate en 1",
    "fen": "2rq2r1/pp1bpp1k/3p4/6Qp/4P2P/2N5/PPP5/R3K1R1 w Q - 4 19",
    "setupMove": "f8g8",
    "setupFrom": "f8",
    "setupTo": "g8",
    "setupSan": "Tg8",
    "moves": [
      "g5h5"
    ],
    "movesEs": [
      "Dxh5#"
    ],
    "rating": 1123,
    "popularity": 100,
    "nbPlays": 561,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #0EFKg (Mate en 1). Tras Tg8, la línea ganadora es: Dxh5#."
  },
  {
    "id": "li-0394d",
    "lichessId": "0394d",
    "gameUrl": "https://lichess.org/game/ka6grr0n/black#60",
    "title": "Final",
    "fen": "8/1b1kpp2/p6p/1p6/3B1Q1P/PP3q2/2P5/2KN2r1 w - - 0 31",
    "setupMove": "d5f3",
    "setupFrom": "d5",
    "setupTo": "f3",
    "setupSan": "Dxf3",
    "moves": [
      "f4f3",
      "b7f3",
      "d4g1"
    ],
    "movesEs": [
      "Dxf3",
      "Axf3",
      "Axg1"
    ],
    "rating": 1128,
    "popularity": 100,
    "nbPlays": 1266,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0394d (Final). Tras Dxf3, la línea ganadora es: Dxf3 Axf3 Axg1."
  },
  {
    "id": "li-041KE",
    "lichessId": "041KE",
    "gameUrl": "https://lichess.org/game/UVeNKmOk#45",
    "title": "Mate en 2",
    "fen": "r4r1k/2q3pp/p1p1N3/1p2b3/4P2n/PQ3p1P/1P3PP1/2BR1RK1 b - - 1 23",
    "setupMove": "d4e6",
    "setupFrom": "d4",
    "setupTo": "e6",
    "setupSan": "Ce6",
    "moves": [
      "e5h2",
      "g1h1",
      "f3g2"
    ],
    "movesEs": [
      "Ah2+",
      "Rh1",
      "fxg2#"
    ],
    "rating": 1136,
    "popularity": 98,
    "nbPlays": 3560,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #041KE (Mate en 2). Tras Ce6, la línea ganadora es: Ah2+ Rh1 fxg2#."
  },
  {
    "id": "li-038TX",
    "lichessId": "038TX",
    "gameUrl": "https://lichess.org/game/0P7kSZ1h#49",
    "title": "Mate de pasillo (última fila)",
    "fen": "3r2k1/5ppp/bQn1p3/8/8/Rp1q1NB1/3N1PPP/1R4K1 b - - 0 25",
    "setupMove": "c5b6",
    "setupFrom": "c5",
    "setupTo": "b6",
    "setupSan": "Dxb6",
    "moves": [
      "d3b1",
      "d2b1",
      "d8d1",
      "f3e1",
      "d1e1"
    ],
    "movesEs": [
      "Dxb1+",
      "Cxb1",
      "Td1+",
      "Ce1",
      "Txe1#"
    ],
    "rating": 1140,
    "popularity": 95,
    "nbPlays": 4021,
    "themes": [
      "Última fila",
      "Ataque doble",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #038TX (Mate de pasillo (última fila) · Ataque doble / Horquilla). Tras Dxb6, la línea ganadora es: Dxb1+ Cxb1 Td1+ Ce1 Txe1#."
  },
  {
    "id": "li-00BJm",
    "lichessId": "00BJm",
    "gameUrl": "https://lichess.org/game/Umzi5RNZ/black#36",
    "title": "Ataque doble / Horquilla",
    "fen": "r4rk1/1Q2bppp/p1N1p3/1p1q4/2pP1n2/2P5/PP3PPP/R4RK1 w - - 2 19",
    "setupMove": "d8d5",
    "setupFrom": "d8",
    "setupTo": "d5",
    "setupSan": "Dd5",
    "moves": [
      "c6e7",
      "g8h8",
      "e7d5"
    ],
    "movesEs": [
      "Cxe7+",
      "Rh8",
      "Cxd5"
    ],
    "rating": 1142,
    "popularity": 97,
    "nbPlays": 1283,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #00BJm (Ataque doble / Horquilla · Pieza indefensa). Tras Dd5, la línea ganadora es: Cxe7+ Rh8 Cxd5."
  },
  {
    "id": "li-039qo",
    "lichessId": "039qo",
    "gameUrl": "https://lichess.org/game/z8ezrLxm/black#36",
    "title": "Mate en 1",
    "fen": "r2qrk2/pb2np1Q/1p3b2/2p3N1/8/P2P2P1/1P2PPBP/R4RK1 w - - 2 19",
    "setupMove": "g8f8",
    "setupFrom": "g8",
    "setupTo": "f8",
    "setupSan": "Rf8",
    "moves": [
      "h7f7"
    ],
    "movesEs": [
      "Dxf7#"
    ],
    "rating": 1150,
    "popularity": 100,
    "nbPlays": 800,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #039qo (Mate en 1). Tras Rf8, la línea ganadora es: Dxf7#."
  },
  {
    "id": "li-041yQ",
    "lichessId": "041yQ",
    "gameUrl": "https://lichess.org/game/HMPPmCe6/black#80",
    "title": "Desviación",
    "fen": "8/1p3pk1/p1pN1bp1/2P5/1P6/Pq4P1/3Q1P1K/8 w - - 10 41",
    "setupMove": "b1b3",
    "setupFrom": "b1",
    "setupTo": "b3",
    "setupSan": "Db3",
    "moves": [
      "d6e8",
      "g7f8",
      "e8f6"
    ],
    "movesEs": [
      "Ce8+",
      "Rf8",
      "Cxf6"
    ],
    "rating": 1151,
    "popularity": 100,
    "nbPlays": 873,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #041yQ (Desviación · Final). Tras Db3, la línea ganadora es: Ce8+ Rf8 Cxf6."
  },
  {
    "id": "li-043Mi",
    "lichessId": "043Mi",
    "gameUrl": "https://lichess.org/game/TUVaETdo/black#72",
    "title": "Final",
    "fen": "4Q3/5rk1/b1p5/3qp3/1p3pP1/1P3n2/KP6/7R w - - 2 37",
    "setupMove": "e4d5",
    "setupFrom": "e4",
    "setupTo": "d5",
    "setupSan": "Dd5",
    "moves": [
      "e8h8",
      "g7g6",
      "h8h6"
    ],
    "movesEs": [
      "Dh8+",
      "Rg6",
      "Dh6#"
    ],
    "rating": 1152,
    "popularity": 100,
    "nbPlays": 1258,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #043Mi (Final · Mate en 2). Tras Dd5, la línea ganadora es: Dh8+ Rg6 Dh6#."
  },
  {
    "id": "li-02W8D",
    "lichessId": "02W8D",
    "gameUrl": "https://lichess.org/game/LcPfwK6u#155",
    "title": "Final",
    "fen": "8/8/8/p7/PpK4R/1P6/5bk1/8 b - - 0 78",
    "setupMove": "h8h4",
    "setupFrom": "h8",
    "setupTo": "h4",
    "setupSan": "Txh4",
    "moves": [
      "f2h4",
      "c4b5",
      "h4d8"
    ],
    "movesEs": [
      "Axh4",
      "Rb5",
      "Ad8"
    ],
    "rating": 1160,
    "popularity": 98,
    "nbPlays": 3032,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #02W8D (Final · Pieza indefensa). Tras Txh4, la línea ganadora es: Axh4 Rb5 Ad8."
  },
  {
    "id": "li-02X70",
    "lichessId": "02X70",
    "gameUrl": "https://lichess.org/game/ZSZSv3ld/black#54",
    "title": "Atracción",
    "fen": "5rk1/5ppp/rn6/q1Q3P1/1p5P/1P6/P3R3/1K1R4 w - - 3 28",
    "setupMove": "a3a5",
    "setupFrom": "a3",
    "setupTo": "a5",
    "setupSan": "Da5",
    "moves": [
      "c5f8",
      "g8f8",
      "d1d8"
    ],
    "movesEs": [
      "Dxf8+",
      "Rxf8",
      "Td8#"
    ],
    "rating": 1162,
    "popularity": 94,
    "nbPlays": 1089,
    "themes": [
      "Desviación",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #02X70 (Atracción · Mate en 2). Tras Da5, la línea ganadora es: Dxf8+ Rxf8 Td8#."
  },
  {
    "id": "li-04yLX",
    "lichessId": "04yLX",
    "gameUrl": "https://lichess.org/game/lX0tP0zc/black#68",
    "title": "Ataque a la descubierta",
    "fen": "6k1/5pp1/5q1p/2p2P2/1p6/1P3Q1P/2P1RKP1/3r4 w - - 3 35",
    "setupMove": "d4d1",
    "setupFrom": "d4",
    "setupTo": "d1",
    "setupSan": "Td1",
    "moves": [
      "e2e8",
      "g8h7",
      "f3d1"
    ],
    "movesEs": [
      "Te8+",
      "Rh7",
      "Dxd1"
    ],
    "rating": 1166,
    "popularity": 94,
    "nbPlays": 7267,
    "themes": [
      "Descubierto",
      "Finales"
    ],
    "explanation": "Lichess #04yLX (Ataque a la descubierta · Final). Tras Td1, la línea ganadora es: Te8+ Rh7 Dxd1."
  },
  {
    "id": "li-09uNs",
    "lichessId": "09uNs",
    "gameUrl": "https://lichess.org/game/D0gv4PkK#85",
    "title": "Final",
    "fen": "8/pp3kp1/2p5/P1P5/1P1PP3/3K2R1/8/r7 b - - 0 43",
    "setupMove": "a4a5",
    "setupFrom": "a4",
    "setupTo": "a5",
    "setupSan": "a5",
    "moves": [
      "a1a3",
      "d3c4",
      "a3g3"
    ],
    "movesEs": [
      "Ta3+",
      "Rc4",
      "Txg3"
    ],
    "rating": 1170,
    "popularity": 100,
    "nbPlays": 595,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #09uNs (Final · Final de torres). Tras a5, la línea ganadora es: Ta3+ Rc4 Txg3."
  },
  {
    "id": "li-01w3s",
    "lichessId": "01w3s",
    "gameUrl": "https://lichess.org/game/vDbgzIXr/black#42",
    "title": "Final",
    "fen": "r4r1k/ppp1q1p1/6p1/5Q2/2B5/2P5/P1P2PPP/2KR4 w - - 0 22",
    "setupMove": "h7g6",
    "setupFrom": "h7",
    "setupTo": "g6",
    "setupSan": "hxg6",
    "moves": [
      "f5h3",
      "e7h4",
      "h3h4"
    ],
    "movesEs": [
      "Dh3+",
      "Dh4",
      "Dxh4#"
    ],
    "rating": 1171,
    "popularity": 98,
    "nbPlays": 6016,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #01w3s (Final · Mate en 2). Tras hxg6, la línea ganadora es: Dh3+ Dh4 Dxh4#."
  },
  {
    "id": "li-01vYl",
    "lichessId": "01vYl",
    "gameUrl": "https://lichess.org/game/o8LdbiLg/black#36",
    "title": "Desviación",
    "fen": "r6r/p1p3k1/1p1qpbp1/8/3P2R1/2P2P2/PPQ2P1P/2KR4 w - - 0 19",
    "setupMove": "f7g6",
    "setupFrom": "f7",
    "setupTo": "g6",
    "setupSan": "fxg6",
    "moves": [
      "c2g6",
      "g7f8",
      "g6f6"
    ],
    "movesEs": [
      "Dxg6+",
      "Rf8",
      "Dxf6+"
    ],
    "rating": 1174,
    "popularity": 98,
    "nbPlays": 907,
    "themes": [
      "Desviación"
    ],
    "explanation": "Lichess #01vYl (Desviación). Tras fxg6, la línea ganadora es: Dxg6+ Rf8 Dxf6+."
  },
  {
    "id": "li-0OqGQ",
    "lichessId": "0OqGQ",
    "gameUrl": "https://lichess.org/game/Zb4M4B8d/black#50",
    "title": "Desviación",
    "fen": "1Q2b1k1/5ppp/2p1p3/2b1N3/P1PqPP2/3Pn3/6PP/6K1 w - - 0 26",
    "setupMove": "c3d4",
    "setupFrom": "c3",
    "setupTo": "d4",
    "setupSan": "Dxd4",
    "moves": [
      "b8e8",
      "c5f8",
      "e8f7",
      "g8h8",
      "f7f8"
    ],
    "movesEs": [
      "Dxe8+",
      "Af8",
      "Dxf7+",
      "Rh8",
      "Dxf8#"
    ],
    "rating": 1176,
    "popularity": 96,
    "nbPlays": 10770,
    "themes": [
      "Desviación",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0OqGQ (Desviación · Final). Tras Dxd4, la línea ganadora es: Dxe8+ Af8 Dxf7+ Rh8 Dxf8#."
  },
  {
    "id": "li-00f1Y",
    "lichessId": "00f1Y",
    "gameUrl": "https://lichess.org/game/5k1h2DTZ/black#72",
    "title": "Ataque a la descubierta",
    "fen": "2r5/p2n1pkp/4p1p1/2Np4/1r6/1P1K1P1P/P3R1P1/2R5 w - - 6 37",
    "setupMove": "b8c8",
    "setupFrom": "b8",
    "setupTo": "c8",
    "setupSan": "Tc8",
    "moves": [
      "c5e6",
      "f7e6",
      "c1c8"
    ],
    "movesEs": [
      "Cxe6+",
      "fxe6",
      "Txc8"
    ],
    "rating": 1179,
    "popularity": 100,
    "nbPlays": 814,
    "themes": [
      "Descubierto",
      "Finales"
    ],
    "explanation": "Lichess #00f1Y (Ataque a la descubierta · Final). Tras Tc8, la línea ganadora es: Cxe6+ fxe6 Txc8."
  },
  {
    "id": "li-08hfz",
    "lichessId": "08hfz",
    "gameUrl": "https://lichess.org/game/9RHW3JM8/black#62",
    "title": "Final",
    "fen": "6k1/pp1r4/2p1q1pQ/3ppr1p/8/1P6/PKP5/6R1 w - - 2 32",
    "setupMove": "f3f5",
    "setupFrom": "f3",
    "setupTo": "f5",
    "setupSan": "Tf5",
    "moves": [
      "g1g6",
      "e6g6",
      "h6g6",
      "d7g7",
      "g6f5"
    ],
    "movesEs": [
      "Txg6+",
      "Dxg6",
      "Dxg6+",
      "Tg7",
      "Dxf5"
    ],
    "rating": 1180,
    "popularity": 98,
    "nbPlays": 3556,
    "themes": [
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #08hfz (Final · Ataque doble / Horquilla). Tras Tf5, la línea ganadora es: Txg6+ Dxg6 Dxg6+ Tg7 Dxf5."
  },
  {
    "id": "li-0B9eZ",
    "lichessId": "0B9eZ",
    "gameUrl": "https://lichess.org/game/y1iPxvxX/black#42",
    "title": "Desviación",
    "fen": "5rk1/pbq1r1p1/1p2p2p/4P1N1/3P4/3BQ3/PP4PP/5R1K w - - 0 22",
    "setupMove": "c8f8",
    "setupFrom": "c8",
    "setupTo": "f8",
    "setupSan": "Txf8",
    "moves": [
      "d3h7",
      "g8h8",
      "f1f8"
    ],
    "movesEs": [
      "Ah7+",
      "Rh8",
      "Txf8#"
    ],
    "rating": 1186,
    "popularity": 96,
    "nbPlays": 22646,
    "themes": [
      "Desviación",
      "Mate"
    ],
    "explanation": "Lichess #0B9eZ (Desviación · Mate en 2). Tras Txf8, la línea ganadora es: Ah7+ Rh8 Txf8#."
  },
  {
    "id": "li-06Crp",
    "lichessId": "06Crp",
    "gameUrl": "https://lichess.org/game/pml83hHS#65",
    "title": "Ataque a la descubierta",
    "fen": "8/p2qk1pp/1pn1pp2/2b5/Q1P5/P3PN2/1B2KPPP/8 b - - 9 33",
    "setupMove": "a6a4",
    "setupFrom": "a6",
    "setupTo": "a4",
    "setupSan": "Da4",
    "moves": [
      "c6d4",
      "e3d4",
      "d7a4"
    ],
    "movesEs": [
      "Cd4+",
      "exd4",
      "Dxa4"
    ],
    "rating": 1191,
    "popularity": 97,
    "nbPlays": 1240,
    "themes": [
      "Descubierto",
      "Finales"
    ],
    "explanation": "Lichess #06Crp (Ataque a la descubierta · Final). Tras Da4, la línea ganadora es: Cd4+ exd4 Dxa4."
  },
  {
    "id": "li-04x8i",
    "lichessId": "04x8i",
    "gameUrl": "https://lichess.org/game/DHOCDKqJ/black#38",
    "title": "Mate de pasillo (última fila)",
    "fen": "2k2b1r/pppr2p1/5p1p/8/2B5/2nP2P1/PPP4P/2K1RR2 w - - 0 20",
    "setupMove": "d5c3",
    "setupFrom": "d5",
    "setupTo": "c3",
    "setupSan": "Cxc3",
    "moves": [
      "e1e8",
      "d7d8",
      "c4e6",
      "c8b8",
      "e8d8"
    ],
    "movesEs": [
      "Te8+",
      "Td8",
      "Ae6+",
      "Rb8",
      "Txd8#"
    ],
    "rating": 1195,
    "popularity": 100,
    "nbPlays": 566,
    "themes": [
      "Última fila",
      "Desviación",
      "Mate"
    ],
    "explanation": "Lichess #04x8i (Mate de pasillo (última fila) · Desviación). Tras Cxc3, la línea ganadora es: Te8+ Td8 Ae6+ Rb8 Txd8#."
  },
  {
    "id": "li-0LmpF",
    "lichessId": "0LmpF",
    "gameUrl": "https://lichess.org/game/Rda6iCEe#55",
    "title": "Ataque a la descubierta",
    "fen": "3r2k1/p4pp1/1p5p/4p3/1P1q4/P4QP1/3R2BP/R6K b - - 0 28",
    "setupMove": "d1d2",
    "setupFrom": "d1",
    "setupTo": "d2",
    "setupSan": "Txd2",
    "moves": [
      "d4a1",
      "g2f1",
      "d8d2",
      "f3a8",
      "g8h7"
    ],
    "movesEs": [
      "Dxa1+",
      "Af1",
      "Txd2",
      "Da8+",
      "Rh7"
    ],
    "rating": 1195,
    "popularity": 100,
    "nbPlays": 2784,
    "themes": [
      "Descubierto",
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #0LmpF (Ataque a la descubierta · Final). Tras Txd2, la línea ganadora es: Dxa1+ Af1 Txd2 Da8+ Rh7."
  },
  {
    "id": "li-050qo",
    "lichessId": "050qo",
    "gameUrl": "https://lichess.org/game/QJnPh0WG/black#34",
    "title": "Ataque a la descubierta",
    "fen": "r3r1k1/2pq1ppp/pbn3b1/1p1NP3/6P1/5N1P/PP3P2/R1BQR1K1 w - - 1 18",
    "setupMove": "f8e8",
    "setupFrom": "f8",
    "setupTo": "e8",
    "setupSan": "Tfe8",
    "moves": [
      "d5f6",
      "g7f6",
      "d1d7"
    ],
    "movesEs": [
      "Cf6+",
      "gxf6",
      "Dxd7"
    ],
    "rating": 1202,
    "popularity": 95,
    "nbPlays": 26480,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #050qo (Ataque a la descubierta). Tras Tfe8, la línea ganadora es: Cf6+ gxf6 Dxd7."
  },
  {
    "id": "li-0B9iA",
    "lichessId": "0B9iA",
    "gameUrl": "https://lichess.org/game/nMds3cZ9/black#48",
    "title": "Atracción",
    "fen": "2r1brk1/6p1/4p1P1/ppbp1p1R/5B2/2PBP2P/PP3q2/2KQ4 w - - 5 25",
    "setupMove": "h4f2",
    "setupFrom": "h4",
    "setupTo": "f2",
    "setupSan": "Df2",
    "moves": [
      "h5h8",
      "g8h8",
      "d1h5",
      "h8g8",
      "h5h7"
    ],
    "movesEs": [
      "Th8+",
      "Rxh8",
      "Dh5+",
      "Rg8",
      "Dh7#"
    ],
    "rating": 1206,
    "popularity": 95,
    "nbPlays": 22429,
    "themes": [
      "Desviación",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0B9iA (Atracción · Mate en 3). Tras Df2, la línea ganadora es: Th8+ Rxh8 Dh5+ Rg8 Dh7#."
  },
  {
    "id": "li-04zRh",
    "lichessId": "04zRh",
    "gameUrl": "https://lichess.org/game/4ke2Q1eC#65",
    "title": "Final",
    "fen": "8/5pkp/4p1p1/p3b3/N3b3/1B4PP/PP3P1K/3Qq3 b - - 4 33",
    "setupMove": "d8d1",
    "setupFrom": "d8",
    "setupTo": "d1",
    "setupSan": "Dd1",
    "moves": [
      "e1f2"
    ],
    "movesEs": [
      "Dxf2#"
    ],
    "rating": 1210,
    "popularity": 98,
    "nbPlays": 3394,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #04zRh (Final · Mate en 1). Tras Dd1, la línea ganadora es: Dxf2#."
  },
  {
    "id": "li-02U27",
    "lichessId": "02U27",
    "gameUrl": "https://lichess.org/game/QtxKYi0C#47",
    "title": "Desviación",
    "fen": "2r3k1/p4ppp/3r1n2/2b3B1/Q7/6P1/PPB1qP1P/4RRK1 b - - 8 24",
    "setupMove": "a1e1",
    "setupFrom": "a1",
    "setupTo": "e1",
    "setupSan": "Tae1",
    "moves": [
      "c5f2",
      "f1f2",
      "e2e1"
    ],
    "movesEs": [
      "Axf2+",
      "Txf2",
      "Dxe1+"
    ],
    "rating": 1212,
    "popularity": 99,
    "nbPlays": 903,
    "themes": [
      "Desviación",
      "Ataque doble"
    ],
    "explanation": "Lichess #02U27 (Desviación · Ataque doble / Horquilla). Tras Tae1, la línea ganadora es: Axf2+ Txf2 Dxe1+."
  },
  {
    "id": "li-00cy1",
    "lichessId": "00cy1",
    "gameUrl": "https://lichess.org/game/TsSnBR0S/black#54",
    "title": "Clavada",
    "fen": "2rknb2/3q1pp1/p1pP3r/1pQ1P3/5P1p/1P4P1/PB4K1/3R4 w - - 0 28",
    "setupMove": "h5h4",
    "setupFrom": "h5",
    "setupTo": "h4",
    "setupSan": "h4",
    "moves": [
      "c5b6",
      "e8c7",
      "d6c7"
    ],
    "movesEs": [
      "Db6+",
      "Cc7",
      "dxc7+"
    ],
    "rating": 1216,
    "popularity": 96,
    "nbPlays": 1095,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #00cy1 (Clavada). Tras h4, la línea ganadora es: Db6+ Cc7 dxc7+."
  },
  {
    "id": "li-01ws7",
    "lichessId": "01ws7",
    "gameUrl": "https://lichess.org/game/3bf6R7A4#15",
    "title": "Ataque doble / Horquilla",
    "fen": "rnb1kb1r/pp3ppp/1q2P3/2p1P3/2B1p3/8/PPP2PPP/R1BQK1NR b KQkq - 0 8",
    "setupMove": "d5e6",
    "setupFrom": "d5",
    "setupTo": "e6",
    "setupSan": "dxe6",
    "moves": [
      "b6b4",
      "c2c3",
      "b4c4"
    ],
    "movesEs": [
      "Db4+",
      "c3",
      "Dxc4"
    ],
    "rating": 1250,
    "popularity": 100,
    "nbPlays": 415,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #01ws7 (Ataque doble / Horquilla). Tras dxe6, la línea ganadora es: Db4+ c3 Dxc4."
  },
  {
    "id": "li-09tJM",
    "lichessId": "09tJM",
    "gameUrl": "https://lichess.org/game/EX6mTdQz#59",
    "title": "Final",
    "fen": "3B2k1/p4pp1/7p/7n/8/P4P2/1PQpq1PP/3R2K1 b - - 0 30",
    "setupMove": "h4d8",
    "setupFrom": "h4",
    "setupTo": "d8",
    "setupSan": "Axd8",
    "moves": [
      "e2e1",
      "d1e1",
      "d2e1q"
    ],
    "movesEs": [
      "De1+",
      "Txe1",
      "dxe1=D#"
    ],
    "rating": 1255,
    "popularity": 98,
    "nbPlays": 3062,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #09tJM (Final · Mate en 2). Tras Axd8, la línea ganadora es: De1+ Txe1 dxe1=D#."
  },
  {
    "id": "li-09sh1",
    "lichessId": "09sh1",
    "gameUrl": "https://lichess.org/game/IFsqo3m2#29",
    "title": "Clavada",
    "fen": "2rq1rk1/1pb1nppp/2n5/1B1pPp2/1P1B1P2/P1N5/2P3PP/R2Q1RK1 b - - 0 15",
    "setupMove": "f2f4",
    "setupFrom": "f2",
    "setupTo": "f4",
    "setupSan": "f4",
    "moves": [
      "c6d4",
      "d1d4",
      "c7b6"
    ],
    "movesEs": [
      "Cxd4",
      "Dxd4",
      "Ab6"
    ],
    "rating": 1260,
    "popularity": 95,
    "nbPlays": 4575,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #09sh1 (Clavada). Tras f4, la línea ganadora es: Cxd4 Dxd4 Ab6."
  },
  {
    "id": "li-08fwr",
    "lichessId": "08fwr",
    "gameUrl": "https://lichess.org/game/cLyw8uSL#101",
    "title": "Final",
    "fen": "8/1p3p1k/6p1/2P5/1P2Q2p/5P2/3K1P2/1q6 b - - 5 51",
    "setupMove": "e2e4",
    "setupFrom": "e2",
    "setupTo": "e4",
    "setupSan": "De4",
    "moves": [
      "b1e4",
      "f3e4",
      "h4h3",
      "d2e3",
      "h3h2"
    ],
    "movesEs": [
      "Dxe4",
      "fxe4",
      "h3",
      "Re3",
      "h2"
    ],
    "rating": 1268,
    "popularity": 99,
    "nbPlays": 3268,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #08fwr (Final · Final de damas). Tras De4, la línea ganadora es: Dxe4 fxe4 h3 Re3 h2."
  },
  {
    "id": "li-0G5it",
    "lichessId": "0G5it",
    "gameUrl": "https://lichess.org/game/UYlJ1Wx9#81",
    "title": "Atracción",
    "fen": "6k1/1R5p/2p1np2/p7/2P2Pp1/2KQ1qP1/PP6/8 b - - 6 41",
    "setupMove": "d7d3",
    "setupFrom": "d7",
    "setupTo": "d3",
    "setupSan": "Dd3",
    "moves": [
      "f3d3",
      "c3d3",
      "e6c5",
      "d3d4",
      "c5b7"
    ],
    "movesEs": [
      "Dxd3+",
      "Rxd3",
      "Cc5+",
      "Rd4",
      "Cxb7"
    ],
    "rating": 1270,
    "popularity": 97,
    "nbPlays": 16096,
    "themes": [
      "Desviación",
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #0G5it (Atracción · Final). Tras Dd3, la línea ganadora es: Dxd3+ Rxd3 Cc5+ Rd4 Cxb7."
  },
  {
    "id": "li-0B8iU",
    "lichessId": "0B8iU",
    "gameUrl": "https://lichess.org/game/oSjNZjBs#33",
    "title": "Ataque doble / Horquilla",
    "fen": "2kr1b1r/pp5p/2n1bp2/6p1/2P1n3/PP2BN1P/K2NBPP1/R6R b - - 2 17",
    "setupMove": "b1d2",
    "setupFrom": "b1",
    "setupTo": "d2",
    "setupSan": "Cbd2",
    "moves": [
      "e4c3",
      "a2b2",
      "c3e2"
    ],
    "movesEs": [
      "Cc3+",
      "Rb2",
      "Cxe2"
    ],
    "rating": 1276,
    "popularity": 98,
    "nbPlays": 5591,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #0B8iU (Ataque doble / Horquilla). Tras Cbd2, la línea ganadora es: Cc3+ Rb2 Cxe2."
  },
  {
    "id": "li-08juH",
    "lichessId": "08juH",
    "gameUrl": "https://lichess.org/game/TZctnBC9/black#78",
    "title": "Final",
    "fen": "4r3/6k1/pp1P2pp/3Qnp2/8/2P5/PPB5/1KN2q2 w - - 3 40",
    "setupMove": "g8g7",
    "setupFrom": "g8",
    "setupTo": "g7",
    "setupSan": "Rg7",
    "moves": [
      "d6d7",
      "e5d7",
      "d5d7",
      "g7f6",
      "d7e8"
    ],
    "movesEs": [
      "d7",
      "Cxd7",
      "Dxd7+",
      "Rf6",
      "Dxe8"
    ],
    "rating": 1280,
    "popularity": 97,
    "nbPlays": 9470,
    "themes": [
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #08juH (Final · Ataque doble / Horquilla). Tras Rg7, la línea ganadora es: d7 Cxd7 Dxd7+ Rf6 Dxe8."
  },
  {
    "id": "li-0OrGJ",
    "lichessId": "0OrGJ",
    "gameUrl": "https://lichess.org/game/XUkLA0xW/black#64",
    "title": "Ataque a la descubierta",
    "fen": "6k1/6pp/8/1P3p2/3Pp3/8/r5PK/4qB1R w - - 0 33",
    "setupMove": "d5e4",
    "setupFrom": "d5",
    "setupTo": "e4",
    "setupSan": "dxe4",
    "moves": [
      "f1c4",
      "g8f8",
      "h1e1"
    ],
    "movesEs": [
      "Ac4+",
      "Rf8",
      "Txe1"
    ],
    "rating": 1281,
    "popularity": 97,
    "nbPlays": 9810,
    "themes": [
      "Descubierto",
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #0OrGJ (Ataque a la descubierta · Final). Tras dxe4, la línea ganadora es: Ac4+ Rf8 Txe1."
  },
  {
    "id": "li-09szu",
    "lichessId": "09szu",
    "gameUrl": "https://lichess.org/game/hCUMVI2a#41",
    "title": "Atracción",
    "fen": "4rk2/ppp4p/6p1/3n4/8/P2P4/2PKBPPP/1R6 b - - 1 21",
    "setupMove": "h1b1",
    "setupFrom": "h1",
    "setupTo": "b1",
    "setupSan": "Tb1",
    "moves": [
      "e8e2",
      "d2e2",
      "d5c3",
      "e2e3",
      "c3b1"
    ],
    "movesEs": [
      "Txe2+",
      "Rxe2",
      "Cc3+",
      "Re3",
      "Cxb1"
    ],
    "rating": 1286,
    "popularity": 96,
    "nbPlays": 3507,
    "themes": [
      "Desviación",
      "Finales",
      "Ataque doble",
      "Sacrificio"
    ],
    "explanation": "Lichess #09szu (Atracción · Final). Tras Tb1, la línea ganadora es: Txe2+ Rxe2 Cc3+ Re3 Cxb1."
  },
  {
    "id": "li-00AdI",
    "lichessId": "00AdI",
    "gameUrl": "https://lichess.org/game/WWyIGzPi#71",
    "title": "Ataque a la descubierta",
    "fen": "3r4/4kp1p/1PQ1p1p1/p3b3/1p2P2P/1P5K/6P1/8 b - - 2 36",
    "setupMove": "h2h3",
    "setupFrom": "h2",
    "setupTo": "h3",
    "setupSan": "Rh3",
    "moves": [
      "d8d3",
      "g2g3",
      "d3g3",
      "h3h2",
      "g3c3"
    ],
    "movesEs": [
      "Td3+",
      "g3",
      "Txg3+",
      "Rh2",
      "Tc3+"
    ],
    "rating": 1289,
    "popularity": 97,
    "nbPlays": 8712,
    "themes": [
      "Descubierto",
      "Finales"
    ],
    "explanation": "Lichess #00AdI (Ataque a la descubierta · Final). Tras Rh3, la línea ganadora es: Td3+ g3 Txg3+ Rh2 Tc3+."
  },
  {
    "id": "li-0CJ7z",
    "lichessId": "0CJ7z",
    "gameUrl": "https://lichess.org/game/6y7Wg99z/black#62",
    "title": "Final",
    "fen": "8/ppR2pp1/4pr2/1k6/1r2P3/8/6P1/3R2K1 w - - 4 32",
    "setupMove": "c5b5",
    "setupFrom": "c5",
    "setupTo": "b5",
    "setupSan": "Rb5",
    "moves": [
      "c7b7",
      "b5c5",
      "d1c1",
      "b4c4",
      "b7c7"
    ],
    "movesEs": [
      "Txb7+",
      "Rc5",
      "Tc1+",
      "Tc4",
      "Tc7+"
    ],
    "rating": 1290,
    "popularity": 97,
    "nbPlays": 12926,
    "themes": [
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #0CJ7z (Final · Clavada). Tras Rb5, la línea ganadora es: Txb7+ Rc5 Tc1+ Tc4 Tc7+."
  },
  {
    "id": "li-02XyH",
    "lichessId": "02XyH",
    "gameUrl": "https://lichess.org/game/CyCNqXWq/black#26",
    "title": "Ataque a la descubierta",
    "fen": "r4rk1/pp2bppp/2b1pn2/4N3/3qN3/3B4/PP3PPP/R2QR1K1 w - - 0 14",
    "setupMove": "d8d4",
    "setupFrom": "d8",
    "setupTo": "d4",
    "setupSan": "Dxd4",
    "moves": [
      "e4f6",
      "e7f6",
      "d3h7",
      "g8h7",
      "d1d4"
    ],
    "movesEs": [
      "Cxf6+",
      "Axf6",
      "Axh7+",
      "Rxh7",
      "Dxd4"
    ],
    "rating": 1302,
    "popularity": 97,
    "nbPlays": 6208,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #02XyH (Ataque a la descubierta). Tras Dxd4, la línea ganadora es: Cxf6+ Axf6 Axh7+ Rxh7 Dxd4."
  },
  {
    "id": "li-003S3",
    "lichessId": "003S3",
    "gameUrl": "https://lichess.org/game/Eu6S0GPA/black#30",
    "title": "Clavada",
    "fen": "1r3k1r/pNqnppb1/6pn/2p3Np/7P/2P2Q2/PP3PP1/R1B1K2R w KQ - 3 16",
    "setupMove": "a8b8",
    "setupFrom": "a8",
    "setupTo": "b8",
    "setupSan": "Tb8",
    "moves": [
      "g5e6",
      "f8g8",
      "e6c7"
    ],
    "movesEs": [
      "Ce6+",
      "Rg8",
      "Cxc7"
    ],
    "rating": 1319,
    "popularity": 95,
    "nbPlays": 15522,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #003S3 (Clavada). Tras Tb8, la línea ganadora es: Ce6+ Rg8 Cxc7."
  },
  {
    "id": "li-0G4UZ",
    "lichessId": "0G4UZ",
    "gameUrl": "https://lichess.org/game/rxRLSEfE/black#132",
    "title": "Final",
    "fen": "8/8/5KPk/8/8/4r3/4p3/4R3 w - - 0 67",
    "setupMove": "h7h6",
    "setupFrom": "h7",
    "setupTo": "h6",
    "setupSan": "Rxh6",
    "moves": [
      "e1h1",
      "e3h3",
      "h1h3"
    ],
    "movesEs": [
      "Th1+",
      "Th3",
      "Txh3#"
    ],
    "rating": 1331,
    "popularity": 100,
    "nbPlays": 2158,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0G4UZ (Final · Mate en 2). Tras Rxh6, la línea ganadora es: Th1+ Th3 Txh3#."
  },
  {
    "id": "li-00KAq",
    "lichessId": "00KAq",
    "gameUrl": "https://lichess.org/game/bqU1drSK#51",
    "title": "Final",
    "fen": "5rr1/3pk1q1/p3p3/1pP4p/1P1R1p2/2P2QP1/1P3P1P/5RK1 b - - 2 26",
    "setupMove": "d6d4",
    "setupFrom": "d6",
    "setupTo": "d4",
    "setupSan": "Td4",
    "moves": [
      "f4g3",
      "d4d7",
      "e7d7",
      "f3b7",
      "d7e8"
    ],
    "movesEs": [
      "fxg3",
      "Txd7+",
      "Rxd7",
      "Db7+",
      "Re8"
    ],
    "rating": 1336,
    "popularity": 100,
    "nbPlays": 1234,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #00KAq (Final). Tras Td4, la línea ganadora es: fxg3 Txd7+ Rxd7 Db7+ Re8."
  },
  {
    "id": "li-01PBg",
    "lichessId": "01PBg",
    "gameUrl": "https://lichess.org/game/1LECkn6C/black#56",
    "title": "Clavada",
    "fen": "5r2/2p2pbk/4p1p1/7p/1q3P1n/pP3Q2/P5P1/1BBR3K w - - 0 29",
    "setupMove": "f5h4",
    "setupFrom": "f5",
    "setupTo": "h4",
    "setupSan": "Cxh4",
    "moves": [
      "f3h5",
      "h7g8",
      "h5h4"
    ],
    "movesEs": [
      "Dxh5+",
      "Rg8",
      "Dxh4"
    ],
    "rating": 1348,
    "popularity": 96,
    "nbPlays": 5187,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #01PBg (Clavada). Tras Cxh4, la línea ganadora es: Dxh5+ Rg8 Dxh4."
  },
  {
    "id": "li-0EDu4",
    "lichessId": "0EDu4",
    "gameUrl": "https://lichess.org/game/fV1GNdwI/black#100",
    "title": "Atracción",
    "fen": "2k5/1p1n3r/1P1R4/3P4/8/4p1K1/5r2/R7 w - - 10 51",
    "setupMove": "d8c8",
    "setupFrom": "d8",
    "setupTo": "c8",
    "setupSan": "Rc8",
    "moves": [
      "a1a8",
      "d7b8",
      "a8b8",
      "c8b8",
      "d6d8"
    ],
    "movesEs": [
      "Ta8+",
      "Cb8",
      "Txb8+",
      "Rxb8",
      "Td8#"
    ],
    "rating": 1353,
    "popularity": 97,
    "nbPlays": 10457,
    "themes": [
      "Desviación",
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0EDu4 (Atracción · Final). Tras Rc8, la línea ganadora es: Ta8+ Cb8 Txb8+ Rxb8 Td8#."
  },
  {
    "id": "li-08j3h",
    "lichessId": "08j3h",
    "gameUrl": "https://lichess.org/game/XXcb2spr/black#70",
    "title": "Atracción",
    "fen": "7k/ppp3pp/4pn2/1QP1qp1P/8/3R4/PP3r2/K2B4 w - - 5 36",
    "setupMove": "e4e5",
    "setupFrom": "e4",
    "setupTo": "e5",
    "setupSan": "De5",
    "moves": [
      "d3d8",
      "f6g8",
      "d8g8",
      "h8g8",
      "b5e8"
    ],
    "movesEs": [
      "Td8+",
      "Cg8",
      "Txg8+",
      "Rxg8",
      "De8#"
    ],
    "rating": 1361,
    "popularity": 96,
    "nbPlays": 29404,
    "themes": [
      "Desviación",
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #08j3h (Atracción · Final). Tras De5, la línea ganadora es: Td8+ Cg8 Txg8+ Rxg8 De8#."
  },
  {
    "id": "li-043J0",
    "lichessId": "043J0",
    "gameUrl": "https://lichess.org/game/7x8GO3VZ/black#62",
    "title": "Final",
    "fen": "4R3/3n1pBk/2p4p/1b1p1r1N/8/1P4K1/6PP/8 w - - 0 32",
    "setupMove": "f1f5",
    "setupFrom": "f1",
    "setupTo": "f5",
    "setupSan": "Txf5",
    "moves": [
      "e8h8",
      "h7g6",
      "h8h6",
      "g6g5",
      "h2h4"
    ],
    "movesEs": [
      "Th8+",
      "Rg6",
      "Txh6+",
      "Rg5",
      "h4#"
    ],
    "rating": 1365,
    "popularity": 100,
    "nbPlays": 1637,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #043J0 (Final · Mate en 3). Tras Txf5, la línea ganadora es: Th8+ Rg6 Txh6+ Rg5 h4#."
  },
  {
    "id": "li-09tN6",
    "lichessId": "09tN6",
    "gameUrl": "https://lichess.org/game/0XUqSjpj/black#68",
    "title": "Mate en 3",
    "fen": "5rk1/bp3rpp/8/p1pQ4/3q4/P3R1NP/6P1/5R1K w - - 0 35",
    "setupMove": "b2d4",
    "setupFrom": "b2",
    "setupTo": "d4",
    "setupSan": "Dxd4",
    "moves": [
      "d5f7",
      "f8f7",
      "e3e8",
      "f7f8",
      "f1f8"
    ],
    "movesEs": [
      "Dxf7+",
      "Txf7",
      "Te8+",
      "Tf8",
      "Tfxf8#"
    ],
    "rating": 1390,
    "popularity": 96,
    "nbPlays": 28705,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #09tN6 (Mate en 3 · Sacrificio). Tras Dxd4, la línea ganadora es: Dxf7+ Txf7 Te8+ Tf8 Tfxf8#."
  },
  {
    "id": "li-039e3",
    "lichessId": "039e3",
    "gameUrl": "https://lichess.org/game/QIQnXBRu#71",
    "title": "Final",
    "fen": "5r1k/b5p1/2p4p/p1P3N1/5R2/6P1/PP5P/7K b - - 6 36",
    "setupMove": "e4f4",
    "setupFrom": "e4",
    "setupTo": "f4",
    "setupSan": "Tf4",
    "moves": [
      "f8f4",
      "g3f4",
      "h6g5"
    ],
    "movesEs": [
      "Txf4",
      "gxf4",
      "hxg5"
    ],
    "rating": 1398,
    "popularity": 99,
    "nbPlays": 4503,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #039e3 (Final). Tras Tf4, la línea ganadora es: Txf4 gxf4 hxg5."
  },
  {
    "id": "li-009BH",
    "lichessId": "009BH",
    "gameUrl": "https://lichess.org/game/QauOOpOY/black#102",
    "title": "Final",
    "fen": "3r3k/6p1/4Q3/4B3/1p3P2/4PKP1/3q4/8 w - - 18 52",
    "setupMove": "g8h8",
    "setupFrom": "g8",
    "setupTo": "h8",
    "setupSan": "Rh8",
    "moves": [
      "e6h6",
      "h8g8",
      "h6g7"
    ],
    "movesEs": [
      "Dh6+",
      "Rg8",
      "Dxg7#"
    ],
    "rating": 1400,
    "popularity": 96,
    "nbPlays": 9362,
    "themes": [
      "Finales",
      "Mate",
      "Clavada"
    ],
    "explanation": "Lichess #009BH (Final · Mate en 2). Tras Rh8, la línea ganadora es: Dh6+ Rg8 Dxg7#."
  },
  {
    "id": "li-01tjv",
    "lichessId": "01tjv",
    "gameUrl": "https://lichess.org/game/HIXIuFaM#49",
    "title": "Ataque a la descubierta",
    "fen": "4rr1k/2p3pp/p2P4/1p3p2/1P4P1/1BP1q2R/P4QP1/R5K1 b - - 0 25",
    "setupMove": "f3g4",
    "setupFrom": "f3",
    "setupTo": "g4",
    "setupSan": "fxg4",
    "moves": [
      "e3f2",
      "g1f2",
      "f5g4",
      "f2g1",
      "g4h3"
    ],
    "movesEs": [
      "Dxf2+",
      "Rxf2",
      "fxg4+",
      "Rg1",
      "gxh3"
    ],
    "rating": 1401,
    "popularity": 96,
    "nbPlays": 31017,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #01tjv (Ataque a la descubierta · Jugada intermedia). Tras fxg4, la línea ganadora es: Dxf2+ Rxf2 fxg4+ Rg1 gxh3."
  },
  {
    "id": "li-01PDL",
    "lichessId": "01PDL",
    "gameUrl": "https://lichess.org/game/SWSZt5hP#61",
    "title": "Final",
    "fen": "8/p6k/6p1/1K2Bp2/2p2P2/P2bP1P1/1P5P/8 b - - 0 31",
    "setupMove": "c5b5",
    "setupFrom": "c5",
    "setupTo": "b5",
    "setupSan": "Rxb5",
    "moves": [
      "c4c3",
      "b5b4",
      "c3c2",
      "b4c3",
      "c2c1q"
    ],
    "movesEs": [
      "c3+",
      "Rb4",
      "c2",
      "Rc3",
      "c1=D+"
    ],
    "rating": 1408,
    "popularity": 100,
    "nbPlays": 903,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #01PDL (Final). Tras Rxb5, la línea ganadora es: c3+ Rb4 c2 Rc3 c1=D+."
  },
  {
    "id": "li-04xFI",
    "lichessId": "04xFI",
    "gameUrl": "https://lichess.org/game/GnV1hasx#55",
    "title": "Final",
    "fen": "1k5r/pp3p2/4p3/3pP1p1/1Q1P4/PP2qRK1/3N4/8 b - - 1 28",
    "setupMove": "f6f3",
    "setupFrom": "f6",
    "setupTo": "f3",
    "setupSan": "Tf3",
    "moves": [
      "e3g1"
    ],
    "movesEs": [
      "Dg1#"
    ],
    "rating": 1420,
    "popularity": 99,
    "nbPlays": 2488,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #04xFI (Final · Mate en 1). Tras Tf3, la línea ganadora es: Dg1#."
  },
  {
    "id": "li-0CJhN",
    "lichessId": "0CJhN",
    "gameUrl": "https://lichess.org/game/GVeVU8fl#65",
    "title": "Final",
    "fen": "k7/1p4Q1/p7/7P/8/P4qP1/1Prr4/KR5R b - - 0 33",
    "setupMove": "h4h5",
    "setupFrom": "h4",
    "setupTo": "h5",
    "setupSan": "h5",
    "moves": [
      "f3a3",
      "b2a3",
      "c2a2"
    ],
    "movesEs": [
      "Dxa3+",
      "bxa3",
      "Ta2#"
    ],
    "rating": 1428,
    "popularity": 100,
    "nbPlays": 1743,
    "themes": [
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0CJhN (Final · Mate en 2). Tras h5, la línea ganadora es: Dxa3+ bxa3 Ta2#."
  },
  {
    "id": "li-0CMNQ",
    "lichessId": "0CMNQ",
    "gameUrl": "https://lichess.org/game/JeZ9LPE3/black#88",
    "title": "Final",
    "fen": "1k1r4/8/p7/1p6/1Pp1Q3/P1P1RBqP/r5P1/3K4 w - - 13 45",
    "setupMove": "g8d8",
    "setupFrom": "g8",
    "setupTo": "d8",
    "setupSan": "Td8+",
    "moves": [
      "d1c1",
      "a2a1",
      "c1b2"
    ],
    "movesEs": [
      "Rc1",
      "Ta1+",
      "Rb2"
    ],
    "rating": 1431,
    "popularity": 98,
    "nbPlays": 5690,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0CMNQ (Final). Tras Td8+, la línea ganadora es: Rc1 Ta1+ Rb2."
  },
  {
    "id": "li-0EEvZ",
    "lichessId": "0EEvZ",
    "gameUrl": "https://lichess.org/game/u88bB58m#41",
    "title": "Sacrificio",
    "fen": "2rr2k1/p2n1ppp/1p2p1q1/2p3Q1/P2Pb3/B1P2N2/4BP1P/R1R2K2 b - - 3 21",
    "setupMove": "e3g5",
    "setupFrom": "e3",
    "setupTo": "g5",
    "setupSan": "Dg5",
    "moves": [
      "e4f3",
      "g5g6",
      "f3e2"
    ],
    "movesEs": [
      "Axf3",
      "Dxg6",
      "Axe2+"
    ],
    "rating": 1447,
    "popularity": 93,
    "nbPlays": 21178,
    "themes": [
      "Sacrificio"
    ],
    "explanation": "Lichess #0EEvZ (Sacrificio). Tras Dg5, la línea ganadora es: Axf3 Dxg6 Axe2+."
  },
  {
    "id": "li-0G5sb",
    "lichessId": "0G5sb",
    "gameUrl": "https://lichess.org/game/bZqWOkFT/black#34",
    "title": "Ataque a la descubierta",
    "fen": "r4rk1/pp1n1ppp/2p1bp2/8/8/q2B1Q2/2PKNPPP/3R3R w - - 6 18",
    "setupMove": "b8d7",
    "setupFrom": "b8",
    "setupTo": "d7",
    "setupSan": "Cd7",
    "moves": [
      "d3h7",
      "g8h7",
      "f3a3"
    ],
    "movesEs": [
      "Axh7+",
      "Rxh7",
      "Dxa3"
    ],
    "rating": 1457,
    "popularity": 96,
    "nbPlays": 5563,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0G5sb (Ataque a la descubierta). Tras Cd7, la línea ganadora es: Axh7+ Rxh7 Dxa3."
  },
  {
    "id": "li-08gaI",
    "lichessId": "08gaI",
    "gameUrl": "https://lichess.org/game/Ts7I8Xx8/black#92",
    "title": "Final",
    "fen": "8/2n5/7p/1p1kPppP/1p1P4/1P2K1PN/8/8 w - - 5 47",
    "setupMove": "a6c7",
    "setupFrom": "a6",
    "setupTo": "c7",
    "setupSan": "Cc7",
    "moves": [
      "h3g5",
      "h6g5",
      "h5h6"
    ],
    "movesEs": [
      "Cxg5",
      "hxg5",
      "h6"
    ],
    "rating": 1458,
    "popularity": 99,
    "nbPlays": 2726,
    "themes": [
      "Finales",
      "Sacrificio"
    ],
    "explanation": "Lichess #08gaI (Final · Final de caballos). Tras Cc7, la línea ganadora es: Cxg5 hxg5 h6."
  },
  {
    "id": "li-08iRv",
    "lichessId": "08iRv",
    "gameUrl": "https://lichess.org/game/AQbuyOvL#73",
    "title": "Atracción",
    "fen": "5r2/R7/2pp4/p3b1kp/4P3/1P4P1/P1P1KN1P/8 b - - 1 37",
    "setupMove": "e7a7",
    "setupFrom": "e7",
    "setupTo": "a7",
    "setupSan": "Ta7",
    "moves": [
      "f8f2",
      "e2f2",
      "e5d4",
      "f2g2",
      "d4a7"
    ],
    "movesEs": [
      "Txf2+",
      "Rxf2",
      "Ad4+",
      "Rg2",
      "Axa7"
    ],
    "rating": 1458,
    "popularity": 94,
    "nbPlays": 2229,
    "themes": [
      "Desviación",
      "Finales",
      "Ataque doble",
      "Sacrificio"
    ],
    "explanation": "Lichess #08iRv (Atracción · Final). Tras Ta7, la línea ganadora es: Txf2+ Rxf2 Ad4+ Rg2 Axa7."
  },
  {
    "id": "li-00coU",
    "lichessId": "00coU",
    "gameUrl": "https://lichess.org/game/msAMDBoS#99",
    "title": "Final",
    "fen": "6k1/R3K3/8/1r6/5r2/p4N2/8/5R2 b - - 4 50",
    "setupMove": "f6e7",
    "setupFrom": "f6",
    "setupTo": "e7",
    "setupSan": "Re7",
    "moves": [
      "f4f7",
      "e7d6",
      "f7a7"
    ],
    "movesEs": [
      "Tf7+",
      "Rd6",
      "Txa7"
    ],
    "rating": 1459,
    "popularity": 100,
    "nbPlays": 1734,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #00coU (Final · Enfilada (Rayos X)). Tras Re7, la línea ganadora es: Tf7+ Rd6 Txa7."
  },
  {
    "id": "li-039ga",
    "lichessId": "039ga",
    "gameUrl": "https://lichess.org/game/AImlWKqO/black#46",
    "title": "Ataque a la descubierta",
    "fen": "r2q2r1/4p2k/3p1bpB/p7/1P6/2N2P2/1PP3P1/2KR3R w - - 0 24",
    "setupMove": "h8h7",
    "setupFrom": "h8",
    "setupTo": "h7",
    "setupSan": "Rxh7",
    "moves": [
      "h6f8",
      "f6h4",
      "h1h4"
    ],
    "movesEs": [
      "Af8+",
      "Ah4",
      "Txh4#"
    ],
    "rating": 1464,
    "popularity": 95,
    "nbPlays": 28528,
    "themes": [
      "Descubierto",
      "Mate"
    ],
    "explanation": "Lichess #039ga (Ataque a la descubierta · Mate en 2). Tras Rxh7, la línea ganadora es: Af8+ Ah4 Txh4#."
  },
  {
    "id": "li-09vaO",
    "lichessId": "09vaO",
    "gameUrl": "https://lichess.org/game/wXzPNfwB/black#88",
    "title": "Ataque a la descubierta",
    "fen": "3r3k/7B/3q3Q/8/4p3/P1p3PP/5P1K/4r3 w - - 3 45",
    "setupMove": "g8h8",
    "setupFrom": "g8",
    "setupTo": "h8",
    "setupSan": "Rh8",
    "moves": [
      "h7g6",
      "h8g8",
      "h6h7",
      "g8f8",
      "h7f7"
    ],
    "movesEs": [
      "Ag6+",
      "Rg8",
      "Dh7+",
      "Rf8",
      "Df7#"
    ],
    "rating": 1475,
    "popularity": 98,
    "nbPlays": 22375,
    "themes": [
      "Descubierto",
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #09vaO (Ataque a la descubierta · Final). Tras Rh8, la línea ganadora es: Ag6+ Rg8 Dh7+ Rf8 Df7#."
  },
  {
    "id": "li-0CImW",
    "lichessId": "0CImW",
    "gameUrl": "https://lichess.org/game/ddjsaN3f/black#76",
    "title": "Desviación",
    "fen": "6k1/6b1/2Pqb2p/p6P/Pp6/1P1r1QN1/5P2/4R1K1 w - - 2 39",
    "setupMove": "d4d3",
    "setupFrom": "d4",
    "setupTo": "d3",
    "setupSan": "Td3",
    "moves": [
      "e1e6",
      "d6e6",
      "f3d3"
    ],
    "movesEs": [
      "Txe6",
      "Dxe6",
      "Dxd3"
    ],
    "rating": 1478,
    "popularity": 96,
    "nbPlays": 8305,
    "themes": [
      "Desviación"
    ],
    "explanation": "Lichess #0CImW (Desviación). Tras Td3, la línea ganadora es: Txe6 Dxe6 Dxd3."
  },
  {
    "id": "li-01RWL",
    "lichessId": "01RWL",
    "gameUrl": "https://lichess.org/game/mp7s11NO#91",
    "title": "Final de alfiles",
    "fen": "8/3K4/B4k2/8/1P4p1/5p2/P7/8 b - - 0 46",
    "setupMove": "b7a6",
    "setupFrom": "b7",
    "setupTo": "a6",
    "setupSan": "Axa6",
    "moves": [
      "g4g3",
      "b4b5",
      "g3g2",
      "b5b6",
      "g2g1q"
    ],
    "movesEs": [
      "g3",
      "b5",
      "g2",
      "b6",
      "g1=D"
    ],
    "rating": 1481,
    "popularity": 100,
    "nbPlays": 1735,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #01RWL (Final de alfiles · Final). Tras Axa6, la línea ganadora es: g3 b5 g2 b6 g1=D."
  },
  {
    "id": "li-02WmY",
    "lichessId": "02WmY",
    "gameUrl": "https://lichess.org/game/GQ4qa2uk/black#22",
    "title": "Ataque doble / Horquilla",
    "fen": "r2qk2r/1p3pbp/p1npb1p1/3np3/4P3/2NB4/PPP2PPP/R1BQK2R w KQkq - 0 12",
    "setupMove": "f6d5",
    "setupFrom": "f6",
    "setupTo": "d5",
    "setupSan": "Cxd5",
    "moves": [
      "e4d5",
      "e6d5",
      "c3d5",
      "d8a5",
      "d5c3"
    ],
    "movesEs": [
      "exd5",
      "Axd5",
      "Cxd5",
      "Da5+",
      "Cc3"
    ],
    "rating": 1501,
    "popularity": 96,
    "nbPlays": 24644,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #02WmY (Ataque doble / Horquilla). Tras Cxd5, la línea ganadora es: exd5 Axd5 Cxd5 Da5+ Cc3."
  },
  {
    "id": "li-00wUm",
    "lichessId": "00wUm",
    "gameUrl": "https://lichess.org/game/nBCoCtRO/black#56",
    "title": "Mate en 3",
    "fen": "5rk1/pR1Q1ppp/4N3/3p1n2/8/7P/q4rP1/4R1K1 w - - 0 29",
    "setupMove": "c2f2",
    "setupFrom": "c2",
    "setupTo": "f2",
    "setupSan": "Txf2",
    "moves": [
      "d7f7",
      "f8f7",
      "b7b8",
      "f7f8",
      "b8f8"
    ],
    "movesEs": [
      "Dxf7+",
      "Txf7",
      "Tb8+",
      "Tf8",
      "Txf8#"
    ],
    "rating": 1510,
    "popularity": 97,
    "nbPlays": 19026,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #00wUm (Mate en 3 · Sacrificio). Tras Txf2, la línea ganadora es: Dxf7+ Txf7 Tb8+ Tf8 Txf8#."
  },
  {
    "id": "li-02XhI",
    "lichessId": "02XhI",
    "gameUrl": "https://lichess.org/game/LgivqCbm/black#46",
    "title": "Ataque doble / Horquilla",
    "fen": "2kr4/1pp2p2/2qp2p1/1N6/PP6/8/2P2Qnr/R5K1 w - - 0 24",
    "setupMove": "h8h2",
    "setupFrom": "h8",
    "setupTo": "h2",
    "setupSan": "Txh2",
    "moves": [
      "b5a7",
      "c8b8",
      "a7c6",
      "b7c6",
      "g1h2"
    ],
    "movesEs": [
      "Ca7+",
      "Rb8",
      "Cxc6+",
      "bxc6",
      "Rxh2"
    ],
    "rating": 1545,
    "popularity": 97,
    "nbPlays": 5053,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #02XhI (Ataque doble / Horquilla). Tras Txh2, la línea ganadora es: Ca7+ Rb8 Cxc6+ bxc6 Rxh2."
  },
  {
    "id": "li-06FI0",
    "lichessId": "06FI0",
    "gameUrl": "https://lichess.org/game/N0jNKOCH#53",
    "title": "Atracción",
    "fen": "5rk1/2p4p/1p1pN1p1/3Pp3/2P1R3/3Q4/r4qPP/6RK b - - 3 27",
    "setupMove": "a1g1",
    "setupFrom": "a1",
    "setupTo": "g1",
    "setupSan": "Tg1",
    "moves": [
      "f2g1",
      "h1g1",
      "a2a1",
      "e4e1",
      "a1e1",
      "d3f1",
      "e1f1"
    ],
    "movesEs": [
      "Dxg1+",
      "Rxg1",
      "Ta1+",
      "Te1",
      "Txe1+",
      "Df1",
      "Texf1#"
    ],
    "rating": 1545,
    "popularity": 94,
    "nbPlays": 3988,
    "themes": [
      "Desviación",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #06FI0 (Atracción · Mate en 4). Tras Tg1, la línea ganadora es: Dxg1+ Rxg1 Ta1+ Te1 Txe1+ Df1 Texf1#."
  },
  {
    "id": "li-09usI",
    "lichessId": "09usI",
    "gameUrl": "https://lichess.org/game/a46bAk6h/black#66",
    "title": "Mate en 3",
    "fen": "5qk1/1b3p2/pp1p1r2/3PnN1p/PP2Q1pP/6P1/2B2RK1/8 w - - 0 34",
    "setupMove": "g6f6",
    "setupFrom": "g6",
    "setupTo": "f6",
    "setupSan": "Txf6",
    "moves": [
      "f5e7",
      "f8e7",
      "e4h7",
      "g8f8",
      "h7h8"
    ],
    "movesEs": [
      "Ce7+",
      "Dxe7",
      "Dh7+",
      "Rf8",
      "Dh8#"
    ],
    "rating": 1557,
    "popularity": 94,
    "nbPlays": 4321,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #09usI (Mate en 3 · Sacrificio). Tras Txf6, la línea ganadora es: Ce7+ Dxe7 Dh7+ Rf8 Dh8#."
  },
  {
    "id": "li-00AFG",
    "lichessId": "00AFG",
    "gameUrl": "https://lichess.org/game/xpx24bwV/black#42",
    "title": "Ataque a la descubierta",
    "fen": "r4rk1/5ppp/p3bp2/2q2N1Q/Ppp5/8/1PP2PPP/R2R2K1 w - - 0 22",
    "setupMove": "c7c5",
    "setupFrom": "c7",
    "setupTo": "c5",
    "setupSan": "Dxc5",
    "moves": [
      "f5h6",
      "g7h6",
      "h5c5"
    ],
    "movesEs": [
      "Ch6+",
      "gxh6",
      "Dxc5"
    ],
    "rating": 1560,
    "popularity": 99,
    "nbPlays": 2704,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #00AFG (Ataque a la descubierta). Tras Dxc5, la línea ganadora es: Ch6+ gxh6 Dxc5."
  },
  {
    "id": "li-09wKl",
    "lichessId": "09wKl",
    "gameUrl": "https://lichess.org/game/xIBS5zQN#81",
    "title": "Desviación",
    "fen": "8/2q4r/kp4R1/8/1PP5/4Q1P1/P5K1/8 b - - 0 41",
    "setupMove": "b3b4",
    "setupFrom": "b3",
    "setupTo": "b4",
    "setupSan": "b4",
    "moves": [
      "c7b7",
      "e3f3",
      "h7h2",
      "g2h2",
      "b7f3"
    ],
    "movesEs": [
      "Db7+",
      "Df3",
      "Th2+",
      "Rxh2",
      "Dxf3"
    ],
    "rating": 1562,
    "popularity": 100,
    "nbPlays": 511,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #09wKl (Desviación · Final). Tras b4, la línea ganadora es: Db7+ Df3 Th2+ Rxh2 Dxf3."
  },
  {
    "id": "li-01Qdr",
    "lichessId": "01Qdr",
    "gameUrl": "https://lichess.org/game/HyDaLl1q#59",
    "title": "Atracción",
    "fen": "6k1/pp4p1/7p/1PPp4/P2b2rq/5QN1/6PP/4R2K b - - 0 30",
    "setupMove": "d1f3",
    "setupFrom": "d1",
    "setupTo": "f3",
    "setupSan": "Dxf3",
    "moves": [
      "h4h2",
      "h1h2",
      "g4h4"
    ],
    "movesEs": [
      "Dxh2+",
      "Rxh2",
      "Th4#"
    ],
    "rating": 1583,
    "popularity": 94,
    "nbPlays": 4611,
    "themes": [
      "Desviación",
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #01Qdr (Atracción · Final). Tras Dxf3, la línea ganadora es: Dxh2+ Rxh2 Th4#."
  },
  {
    "id": "li-06CpY",
    "lichessId": "06CpY",
    "gameUrl": "https://lichess.org/game/swjdreC7/black#84",
    "title": "Final",
    "fen": "8/R5pk/5p1p/P2b3N/8/7P/r5PK/8 w - - 2 43",
    "setupMove": "e6d5",
    "setupFrom": "e6",
    "setupTo": "d5",
    "setupSan": "Ad5",
    "moves": [
      "h5f6",
      "h7g6",
      "f6d5"
    ],
    "movesEs": [
      "Cxf6+",
      "Rg6",
      "Cxd5"
    ],
    "rating": 1586,
    "popularity": 96,
    "nbPlays": 22165,
    "themes": [
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #06CpY (Final · Clavada). Tras Ad5, la línea ganadora es: Cxf6+ Rg6 Cxd5."
  },
  {
    "id": "li-0OqQP",
    "lichessId": "0OqQP",
    "gameUrl": "https://lichess.org/game/KJdedT0U/black#54",
    "title": "Ataque doble / Horquilla",
    "fen": "5rk1/3q1p1n/p2p2p1/1ppN2r1/3PPQPN/2P5/PP6/5RK1 w - - 1 28",
    "setupMove": "c7d7",
    "setupFrom": "c7",
    "setupTo": "d7",
    "setupSan": "Dd7",
    "moves": [
      "f4g5",
      "h7g5",
      "d5f6",
      "g8g7",
      "f6d7"
    ],
    "movesEs": [
      "Dxg5",
      "Cxg5",
      "Cf6+",
      "Rg7",
      "Cxd7"
    ],
    "rating": 1587,
    "popularity": 94,
    "nbPlays": 4397,
    "themes": [
      "Ataque doble",
      "Sacrificio"
    ],
    "explanation": "Lichess #0OqQP (Ataque doble / Horquilla · Sacrificio). Tras Dd7, la línea ganadora es: Dxg5 Cxg5 Cf6+ Rg7 Cxd7."
  },
  {
    "id": "li-0IfeK",
    "lichessId": "0IfeK",
    "gameUrl": "https://lichess.org/game/z212nfCT/black#42",
    "title": "Desviación",
    "fen": "2rk1b1r/5ppp/4p3/2pp1b2/Qq6/4B2P/4BPP1/2R2RK1 w - - 0 22",
    "setupMove": "b6b4",
    "setupFrom": "b6",
    "setupTo": "b4",
    "setupSan": "Dxb4",
    "moves": [
      "a4b4",
      "c5b4",
      "e3b6",
      "d8e7",
      "c1c8"
    ],
    "movesEs": [
      "Dxb4",
      "cxb4",
      "Ab6+",
      "Re7",
      "Txc8"
    ],
    "rating": 1601,
    "popularity": 96,
    "nbPlays": 30667,
    "themes": [
      "Desviación"
    ],
    "explanation": "Lichess #0IfeK (Desviación). Tras Dxb4, la línea ganadora es: Dxb4 cxb4 Ab6+ Re7 Txc8."
  },
  {
    "id": "li-02WQg",
    "lichessId": "02WQg",
    "gameUrl": "https://lichess.org/game/rHtewr3D#99",
    "title": "Desviación",
    "fen": "6k1/1PQ2p2/6pp/8/5K2/3q2P1/6P1/8 b - - 8 50",
    "setupMove": "f3f4",
    "setupFrom": "f3",
    "setupTo": "f4",
    "setupSan": "Rf4",
    "moves": [
      "g6g5",
      "f4e5",
      "d3g3"
    ],
    "movesEs": [
      "g5+",
      "Re5",
      "Dxg3+"
    ],
    "rating": 1602,
    "popularity": 100,
    "nbPlays": 1483,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #02WQg (Desviación · Final). Tras Rf4, la línea ganadora es: g5+ Re5 Dxg3+."
  },
  {
    "id": "li-09uZ7",
    "lichessId": "09uZ7",
    "gameUrl": "https://lichess.org/game/xe4a9AHF/black#56",
    "title": "Desviación",
    "fen": "4r1rk/pp3qp1/2pp1pRp/4p2P/4P2P/P3Q3/1PP5/2K3R1 w - - 0 29",
    "setupMove": "c7c6",
    "setupFrom": "c7",
    "setupTo": "c6",
    "setupSan": "c6",
    "moves": [
      "g6h6",
      "g7h6",
      "e3h6",
      "f7h7",
      "h6f6",
      "h7g7",
      "g1g7"
    ],
    "movesEs": [
      "Txh6+",
      "gxh6",
      "Dxh6+",
      "Dh7",
      "Dxf6+",
      "Dg7",
      "Txg7"
    ],
    "rating": 1610,
    "popularity": 94,
    "nbPlays": 1084,
    "themes": [
      "Desviación",
      "Finales",
      "Sacrificio"
    ],
    "explanation": "Lichess #09uZ7 (Desviación · Final). Tras c6, la línea ganadora es: Txh6+ gxh6 Dxh6+ Dh7 Dxf6+ Dg7 Txg7."
  },
  {
    "id": "li-0CL0B",
    "lichessId": "0CL0B",
    "gameUrl": "https://lichess.org/game/GUT8VWEu/black#70",
    "title": "Final",
    "fen": "7k/1p4p1/1p3q1p/8/2Q5/2r3NP/2b3PK/4R3 w - - 2 36",
    "setupMove": "b3c3",
    "setupFrom": "b3",
    "setupTo": "c3",
    "setupSan": "Tc3",
    "moves": [
      "e1e8",
      "h8h7",
      "c4g8",
      "h7g6",
      "e8e6",
      "f6e6",
      "g8e6"
    ],
    "movesEs": [
      "Te8+",
      "Rh7",
      "Dg8+",
      "Rg6",
      "Te6",
      "Dxe6",
      "Dxe6+"
    ],
    "rating": 1611,
    "popularity": 95,
    "nbPlays": 31480,
    "themes": [
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #0CL0B (Final · Clavada). Tras Tc3, la línea ganadora es: Te8+ Rh7 Dg8+ Rg6 Te6 Dxe6 Dxe6+."
  },
  {
    "id": "li-0Llk5",
    "lichessId": "0Llk5",
    "gameUrl": "https://lichess.org/game/PSCCjHmE/black#78",
    "title": "Final",
    "fen": "r6r/6k1/p3P3/1p1N2Pp/1b1n3K/8/8/5R2 w - - 0 40",
    "setupMove": "c2d4",
    "setupFrom": "c2",
    "setupTo": "d4",
    "setupSan": "Cxd4",
    "moves": [
      "f1f7",
      "g7g8",
      "d5f6"
    ],
    "movesEs": [
      "Tf7+",
      "Rg8",
      "Cf6#"
    ],
    "rating": 1614,
    "popularity": 100,
    "nbPlays": 1521,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #0Llk5 (Final · Mate en 2). Tras Cxd4, la línea ganadora es: Tf7+ Rg8 Cf6#."
  },
  {
    "id": "li-0BAYE",
    "lichessId": "0BAYE",
    "gameUrl": "https://lichess.org/game/vy4ItwXP/black#100",
    "title": "Final de alfiles",
    "fen": "8/8/P3k3/1KB1P2p/8/6p1/5b2/8 w - - 0 51",
    "setupMove": "g4g3",
    "setupFrom": "g4",
    "setupTo": "g3",
    "setupSan": "g3",
    "moves": [
      "a6a7",
      "f2c5",
      "a7a8q"
    ],
    "movesEs": [
      "a7",
      "Axc5",
      "a8=D"
    ],
    "rating": 1621,
    "popularity": 100,
    "nbPlays": 1144,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0BAYE (Final de alfiles · Final). Tras g3, la línea ganadora es: a7 Axc5 a8=D."
  },
  {
    "id": "li-06Ees",
    "lichessId": "06Ees",
    "gameUrl": "https://lichess.org/game/nIdYrlmT#41",
    "title": "Ataque a la descubierta",
    "fen": "rb2Q3/p5Bk/1p2p3/2pq1r2/3pN3/P2P3P/1Pn3P1/1R3RK1 b - - 0 21",
    "setupMove": "h6g7",
    "setupFrom": "h6",
    "setupTo": "g7",
    "setupSan": "Axg7",
    "moves": [
      "b8h2",
      "g1h2",
      "a8e8"
    ],
    "movesEs": [
      "Ah2+",
      "Rxh2",
      "Txe8"
    ],
    "rating": 1630,
    "popularity": 99,
    "nbPlays": 1659,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #06Ees (Ataque a la descubierta). Tras Axg7, la línea ganadora es: Ah2+ Rxh2 Txe8."
  },
  {
    "id": "li-04zUd",
    "lichessId": "04zUd",
    "gameUrl": "https://lichess.org/game/Vwq5CRMh/black#48",
    "title": "Final",
    "fen": "4r1k1/r4qp1/2p2pQp/p2p1N2/8/P6P/1PP3P1/5RK1 w - - 2 25",
    "setupMove": "d7f7",
    "setupFrom": "d7",
    "setupTo": "f7",
    "setupSan": "Df7",
    "moves": [
      "f5h6",
      "g8f8",
      "h6f7"
    ],
    "movesEs": [
      "Cxh6+",
      "Rf8",
      "Cxf7"
    ],
    "rating": 1650,
    "popularity": 97,
    "nbPlays": 4192,
    "themes": [
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #04zUd (Final · Clavada). Tras Df7, la línea ganadora es: Cxh6+ Rf8 Cxf7."
  },
  {
    "id": "li-00LNH",
    "lichessId": "00LNH",
    "gameUrl": "https://lichess.org/game/gVcbpusg#43",
    "title": "Clavada",
    "fen": "1k2r3/pp2r2p/2pqbpp1/3n4/3P1p2/1B3N1P/PPQB1PP1/1K1RR3 b - - 3 22",
    "setupMove": "c4b3",
    "setupFrom": "c4",
    "setupTo": "b3",
    "setupSan": "Ab3",
    "moves": [
      "e6f5",
      "c2f5",
      "g6f5"
    ],
    "movesEs": [
      "Af5",
      "Dxf5",
      "gxf5"
    ],
    "rating": 1663,
    "popularity": 99,
    "nbPlays": 2513,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #00LNH (Clavada). Tras Ab3, la línea ganadora es: Af5 Dxf5 gxf5."
  },
  {
    "id": "li-07ST6",
    "lichessId": "07ST6",
    "gameUrl": "https://lichess.org/game/epdcED1c/black#44",
    "title": "Atracción",
    "fen": "2q2rk1/1r3pp1/p6p/1p6/4N3/7Q/Pb3PPP/3RR1K1 w - - 2 23",
    "setupMove": "c7c8",
    "setupFrom": "c7",
    "setupTo": "c8",
    "setupSan": "Dc8",
    "moves": [
      "h3c8",
      "f8c8",
      "e4d6",
      "b7b8",
      "d6c8"
    ],
    "movesEs": [
      "Dxc8",
      "Txc8",
      "Cd6",
      "Tbb8",
      "Cxc8"
    ],
    "rating": 1682,
    "popularity": 96,
    "nbPlays": 18872,
    "themes": [
      "Desviación",
      "Ataque doble"
    ],
    "explanation": "Lichess #07ST6 (Atracción · Ataque doble / Horquilla). Tras Dc8, la línea ganadora es: Dxc8 Txc8 Cd6 Tbb8 Cxc8."
  },
  {
    "id": "li-0G4k0",
    "lichessId": "0G4k0",
    "gameUrl": "https://lichess.org/game/2fw7sJ2A#51",
    "title": "Final",
    "fen": "r5k1/qR4p1/P6p/5p2/2N1n3/2P1P2P/6P1/Q5K1 b - - 2 26",
    "setupMove": "b5b7",
    "setupFrom": "b5",
    "setupTo": "b7",
    "setupSan": "Tb7",
    "moves": [
      "a7b7",
      "a6b7",
      "a8a1",
      "g1h2",
      "a1b1"
    ],
    "movesEs": [
      "Dxb7",
      "axb7",
      "Txa1+",
      "Rh2",
      "Tb1"
    ],
    "rating": 1685,
    "popularity": 100,
    "nbPlays": 908,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0G4k0 (Final). Tras Tb7, la línea ganadora es: Dxb7 axb7 Txa1+ Rh2 Tb1."
  },
  {
    "id": "li-07TTy",
    "lichessId": "07TTy",
    "gameUrl": "https://lichess.org/game/UIKGQwNj#29",
    "title": "Clavada",
    "fen": "r3k2r/1bq2p1p/p2ppn2/1p2n1Q1/4P3/PNNB3P/1PP2PP1/3R1RK1 b kq - 0 15",
    "setupMove": "e3g5",
    "setupFrom": "e3",
    "setupTo": "g5",
    "setupSan": "Dxg5",
    "moves": [
      "e5f3",
      "g2f3",
      "h8g8",
      "g5g8",
      "f6g8"
    ],
    "movesEs": [
      "Cf3+",
      "gxf3",
      "Tg8",
      "Dxg8+",
      "Cxg8"
    ],
    "rating": 1691,
    "popularity": 95,
    "nbPlays": 20262,
    "themes": [
      "Clavada",
      "Sacrificio"
    ],
    "explanation": "Lichess #07TTy (Clavada · Sacrificio). Tras Dxg5, la línea ganadora es: Cf3+ gxf3 Tg8 Dxg8+ Cxg8."
  },
  {
    "id": "li-01wIv",
    "lichessId": "01wIv",
    "gameUrl": "https://lichess.org/game/xNeKTRXN#79",
    "title": "Final",
    "fen": "3r4/p5R1/8/2p2p1k/4rB2/1KP2bR1/PP3P2/8 b - - 4 40",
    "setupMove": "c4b3",
    "setupFrom": "c4",
    "setupTo": "b3",
    "setupSan": "Rb3",
    "moves": [
      "f3d1",
      "b3a3",
      "e4a4"
    ],
    "movesEs": [
      "Ad1+",
      "Ra3",
      "Ta4#"
    ],
    "rating": 1702,
    "popularity": 98,
    "nbPlays": 7080,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #01wIv (Final · Mate en 2). Tras Rb3, la línea ganadora es: Ad1+ Ra3 Ta4#."
  },
  {
    "id": "li-06DfC",
    "lichessId": "06DfC",
    "gameUrl": "https://lichess.org/game/PvaO7KiL/black#48",
    "title": "Clavada",
    "fen": "2k5/p1pr3r/1p1Bp1Q1/1q1pPn1p/6p1/8/PP3PPP/2RKR3 w - - 2 25",
    "setupMove": "d4f5",
    "setupFrom": "d4",
    "setupTo": "f5",
    "setupSan": "Cf5",
    "moves": [
      "g6e8",
      "c8b7",
      "c1c7",
      "d7c7",
      "e8b5"
    ],
    "movesEs": [
      "De8+",
      "Rb7",
      "Txc7+",
      "Txc7",
      "Dxb5"
    ],
    "rating": 1708,
    "popularity": 95,
    "nbPlays": 1922,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #06DfC (Clavada). Tras Cf5, la línea ganadora es: De8+ Rb7 Txc7+ Txc7 Dxb5."
  },
  {
    "id": "li-00AEM",
    "lichessId": "00AEM",
    "gameUrl": "https://lichess.org/game/xJtWPx56/black#44",
    "title": "Final",
    "fen": "r2q1rk1/p4p1p/1p3Qp1/2p4P/3p4/5R2/PPP2PP1/4R1K1 w - - 1 23",
    "setupMove": "d7d8",
    "setupFrom": "d7",
    "setupTo": "d8",
    "setupSan": "Dd8",
    "moves": [
      "e1e7",
      "d8e7",
      "f6e7"
    ],
    "movesEs": [
      "Te7",
      "Dxe7",
      "Dxe7"
    ],
    "rating": 1708,
    "popularity": 100,
    "nbPlays": 657,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #00AEM (Final). Tras Dd8, la línea ganadora es: Te7 Dxe7 Dxe7."
  },
  {
    "id": "li-08h7Y",
    "lichessId": "08h7Y",
    "gameUrl": "https://lichess.org/game/MZeu35aU/black#36",
    "title": "Ataque doble / Horquilla",
    "fen": "5rk1/r1p1q1pp/pp2ppn1/8/3N4/2P1Q3/PP3PPP/R4RK1 w - - 2 19",
    "setupMove": "d8e7",
    "setupFrom": "d8",
    "setupTo": "e7",
    "setupSan": "De7",
    "moves": [
      "d4c6",
      "e7d7",
      "c6a7"
    ],
    "movesEs": [
      "Cc6",
      "Dd7",
      "Cxa7"
    ],
    "rating": 1710,
    "popularity": 97,
    "nbPlays": 15851,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #08h7Y (Ataque doble / Horquilla). Tras De7, la línea ganadora es: Cc6 Dd7 Cxa7."
  },
  {
    "id": "li-08fdf",
    "lichessId": "08fdf",
    "gameUrl": "https://lichess.org/game/qbn2hfxQ#51",
    "title": "Ataque doble / Horquilla",
    "fen": "r4rk1/1b5p/p7/1p2B1pq/2pP1p2/2P2PP1/PPB3KP/R2QR3 b - - 1 26",
    "setupMove": "e3e1",
    "setupFrom": "e3",
    "setupTo": "e1",
    "setupSan": "Te1",
    "moves": [
      "f4g3",
      "e5g3",
      "b7f3",
      "g2g1",
      "f3d1"
    ],
    "movesEs": [
      "fxg3",
      "Axg3",
      "Axf3+",
      "Rg1",
      "Axd1"
    ],
    "rating": 1713,
    "popularity": 95,
    "nbPlays": 12869,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #08fdf (Ataque doble / Horquilla). Tras Te1, la línea ganadora es: fxg3 Axg3 Axf3+ Rg1 Axd1."
  },
  {
    "id": "li-00Kia",
    "lichessId": "00Kia",
    "gameUrl": "https://lichess.org/game/hH8qwFYM/black#74",
    "title": "Ataque a la descubierta",
    "fen": "5r1k/4n2p/1p4p1/pP5Q/P2pB2K/6P1/2P4P/4q3 w - - 0 38",
    "setupMove": "g7g6",
    "setupFrom": "g7",
    "setupTo": "g6",
    "setupSan": "g6",
    "moves": [
      "h5e5",
      "h8g8",
      "e4d5",
      "e7d5",
      "e5e1"
    ],
    "movesEs": [
      "De5+",
      "Rg8",
      "Ad5+",
      "Cxd5",
      "Dxe1"
    ],
    "rating": 1717,
    "popularity": 96,
    "nbPlays": 5073,
    "themes": [
      "Descubierto",
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #00Kia (Ataque a la descubierta · Final). Tras g6, la línea ganadora es: De5+ Rg8 Ad5+ Cxd5 Dxe1."
  },
  {
    "id": "li-06FKc",
    "lichessId": "06FKc",
    "gameUrl": "https://lichess.org/game/2xjNwBHF/black#34",
    "title": "Mate en 2",
    "fen": "3k3r/2p1n1p1/p1Qbbq1p/8/4p3/4B3/PPP2PPP/2KR3R w - - 4 18",
    "setupMove": "g8e7",
    "setupFrom": "g8",
    "setupTo": "e7",
    "setupSan": "Ce7",
    "moves": [
      "d1d6",
      "c7d6",
      "e3b6"
    ],
    "movesEs": [
      "Txd6+",
      "cxd6",
      "Ab6#"
    ],
    "rating": 1725,
    "popularity": 96,
    "nbPlays": 7362,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #06FKc (Mate en 2 · Sacrificio). Tras Ce7, la línea ganadora es: Txd6+ cxd6 Ab6#."
  },
  {
    "id": "li-0LmeN",
    "lichessId": "0LmeN",
    "gameUrl": "https://lichess.org/game/iOUAbcim#55",
    "title": "Final",
    "fen": "3r2k1/1p3p2/p1n3p1/3B3p/1qP2Q1P/2P2P2/P2K2P1/3R4 b - - 0 28",
    "setupMove": "c2c3",
    "setupFrom": "c2",
    "setupTo": "c3",
    "setupSan": "c3",
    "moves": [
      "d8d5",
      "c4d5",
      "b4f4"
    ],
    "movesEs": [
      "Txd5+",
      "cxd5",
      "Dxf4+"
    ],
    "rating": 1725,
    "popularity": 96,
    "nbPlays": 4537,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0LmeN (Final). Tras c3, la línea ganadora es: Txd5+ cxd5 Dxf4+."
  },
  {
    "id": "li-0Oqid",
    "lichessId": "0Oqid",
    "gameUrl": "https://lichess.org/game/RUg0Mywp/black#48",
    "title": "Ataque doble / Horquilla",
    "fen": "r5r1/3n1p1k/p2P4/1p6/2pPN3/4QP1q/PP3P1P/1K4R1 w - - 0 25",
    "setupMove": "h8h7",
    "setupFrom": "h8",
    "setupTo": "h7",
    "setupSan": "Rxh7",
    "moves": [
      "e4g5",
      "g8g5",
      "e3g5",
      "h3h6",
      "g5f5"
    ],
    "movesEs": [
      "Cg5+",
      "Txg5",
      "Dxg5",
      "Dh6",
      "Df5+"
    ],
    "rating": 1746,
    "popularity": 100,
    "nbPlays": 933,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #0Oqid (Ataque doble / Horquilla). Tras Rxh7, la línea ganadora es: Cg5+ Txg5 Dxg5 Dh6 Df5+."
  },
  {
    "id": "li-0G6WJ",
    "lichessId": "0G6WJ",
    "gameUrl": "https://lichess.org/game/2vwRR2Yi#89",
    "title": "Final",
    "fen": "R7/P6k/4pp2/8/1KP3pp/8/5PP1/r7 b - - 0 45",
    "setupMove": "c3c4",
    "setupFrom": "c3",
    "setupTo": "c4",
    "setupSan": "c4",
    "moves": [
      "h4h3",
      "g2h3",
      "g4h3",
      "a8d8",
      "h3h2",
      "a7a8r",
      "a1a8"
    ],
    "movesEs": [
      "h3",
      "gxh3",
      "gxh3",
      "Td8",
      "h2",
      "a8=T",
      "Txa8"
    ],
    "rating": 1748,
    "popularity": 95,
    "nbPlays": 17900,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0G6WJ (Final · Final de torres). Tras c4, la línea ganadora es: h3 gxh3 gxh3 Td8 h2 a8=T Txa8."
  },
  {
    "id": "li-06FcT",
    "lichessId": "06FcT",
    "gameUrl": "https://lichess.org/game/iux7OI5O#79",
    "title": "Final",
    "fen": "8/8/p1p1k1pp/2P5/PP6/5P1P/5P2/5K2 b - - 2 40",
    "setupMove": "g1f1",
    "setupFrom": "g1",
    "setupTo": "f1",
    "setupSan": "Rf1",
    "moves": [
      "e6d5",
      "f3f4",
      "d5c4",
      "f1e2",
      "c4b4",
      "e2f3",
      "b4c5"
    ],
    "movesEs": [
      "Rd5",
      "f4",
      "Rc4",
      "Re2",
      "Rxb4",
      "Rf3",
      "Rxc5"
    ],
    "rating": 1749,
    "popularity": 96,
    "nbPlays": 3422,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #06FcT (Final · Final de peones). Tras Rf1, la línea ganadora es: Rd5 f4 Rc4 Re2 Rxb4 Rf3 Rxc5."
  },
  {
    "id": "li-0Oq1M",
    "lichessId": "0Oq1M",
    "gameUrl": "https://lichess.org/game/S2djLOza#49",
    "title": "Atracción",
    "fen": "r4rk1/1p4b1/2p4p/p2p3R/6Q1/2P1q3/PP4P1/1K1R1BN1 b - - 1 25",
    "setupMove": "c4g4",
    "setupFrom": "c4",
    "setupTo": "g4",
    "setupSan": "Dg4",
    "moves": [
      "f8f1",
      "d1f1",
      "e3d3",
      "b1c1",
      "d3f1"
    ],
    "movesEs": [
      "Txf1",
      "Txf1",
      "Dd3+",
      "Rc1",
      "Dxf1+"
    ],
    "rating": 1750,
    "popularity": 94,
    "nbPlays": 2045,
    "themes": [
      "Desviación",
      "Ataque doble",
      "Sacrificio"
    ],
    "explanation": "Lichess #0Oq1M (Atracción · Ataque doble / Horquilla). Tras Dg4, la línea ganadora es: Txf1 Txf1 Dd3+ Rc1 Dxf1+."
  },
  {
    "id": "li-0CJ5Y",
    "lichessId": "0CJ5Y",
    "gameUrl": "https://lichess.org/game/wYXFAamf/black#36",
    "title": "Mate en 2",
    "fen": "r3kb1r/1bq2ppp/p2p4/1p3P2/3nN3/1PP5/1P2Q1PP/R4RK1 w kq - 0 19",
    "setupMove": "c6d4",
    "setupFrom": "c6",
    "setupTo": "d4",
    "setupSan": "Cxd4",
    "moves": [
      "e4f6",
      "e8d8",
      "e2e8"
    ],
    "movesEs": [
      "Cf6+",
      "Rd8",
      "De8#"
    ],
    "rating": 1753,
    "popularity": 96,
    "nbPlays": 21135,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #0CJ5Y (Mate en 2). Tras Cxd4, la línea ganadora es: Cf6+ Rd8 De8#."
  },
  {
    "id": "li-043eX",
    "lichessId": "043eX",
    "gameUrl": "https://lichess.org/game/7QZcZJXk/black#80",
    "title": "Final",
    "fen": "2bk4/p2r2Qp/1p1p4/2pP4/2P2p1q/1P1P4/PB4B1/6K1 w - - 11 41",
    "setupMove": "e7d8",
    "setupFrom": "e7",
    "setupTo": "d8",
    "setupSan": "Rd8",
    "moves": [
      "b2f6",
      "d8c7",
      "g7d7",
      "c8d7",
      "f6h4"
    ],
    "movesEs": [
      "Af6+",
      "Rc7",
      "Dxd7+",
      "Axd7",
      "Axh4"
    ],
    "rating": 1759,
    "popularity": 95,
    "nbPlays": 15995,
    "themes": [
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #043eX (Final · Ataque doble / Horquilla). Tras Rd8, la línea ganadora es: Af6+ Rc7 Dxd7+ Axd7 Axh4."
  },
  {
    "id": "li-0OpM5",
    "lichessId": "0OpM5",
    "gameUrl": "https://lichess.org/game/5L0I7lZk#81",
    "title": "Ataque doble / Horquilla",
    "fen": "b4r1k/6p1/1p6/p1B1P2p/6N1/P2Q4/1r4PP/5R1K b - - 0 41",
    "setupMove": "f2c5",
    "setupFrom": "f2",
    "setupTo": "c5",
    "setupSan": "Axc5",
    "moves": [
      "a8g2",
      "h1g1",
      "f8f1",
      "d3f1",
      "g2f1"
    ],
    "movesEs": [
      "Axg2+",
      "Rg1",
      "Txf1+",
      "Dxf1",
      "Axf1"
    ],
    "rating": 1770,
    "popularity": 97,
    "nbPlays": 4159,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #0OpM5 (Ataque doble / Horquilla). Tras Axc5, la línea ganadora es: Axg2+ Rg1 Txf1+ Dxf1 Axf1."
  },
  {
    "id": "li-001XA",
    "lichessId": "001XA",
    "gameUrl": "https://lichess.org/game/KZRiN695/black#46",
    "title": "Ataque a la descubierta",
    "fen": "2r2rk1/pbq1bppp/8/8/2p1N3/P1Bn2P1/2Q2PBP/1R3RK1 w - - 4 24",
    "setupMove": "b8c7",
    "setupFrom": "b8",
    "setupTo": "c7",
    "setupSan": "Dc7",
    "moves": [
      "b1b7",
      "c7b7",
      "e4f6",
      "e7f6",
      "g2b7"
    ],
    "movesEs": [
      "Txb7",
      "Dxb7",
      "Cf6+",
      "Axf6",
      "Axb7"
    ],
    "rating": 1774,
    "popularity": 91,
    "nbPlays": 1379,
    "themes": [
      "Descubierto",
      "Sacrificio"
    ],
    "explanation": "Lichess #001XA (Ataque a la descubierta · Sacrificio). Tras Dc7, la línea ganadora es: Txb7 Dxb7 Cf6+ Axf6 Axb7."
  },
  {
    "id": "li-0Os8v",
    "lichessId": "0Os8v",
    "gameUrl": "https://lichess.org/game/HyO68D3n/black#102",
    "title": "Final",
    "fen": "8/7k/8/4K3/1pp5/1pP5/1P6/8 w - - 0 52",
    "setupMove": "b5b4",
    "setupFrom": "b5",
    "setupTo": "b4",
    "setupSan": "b4",
    "moves": [
      "e5d4",
      "b4c3",
      "d4c3"
    ],
    "movesEs": [
      "Rd4",
      "bxc3",
      "Rxc3"
    ],
    "rating": 1782,
    "popularity": 96,
    "nbPlays": 17634,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0Os8v (Final · Final de peones). Tras b4, la línea ganadora es: Rd4 bxc3 Rxc3."
  },
  {
    "id": "li-02Uju",
    "lichessId": "02Uju",
    "gameUrl": "https://lichess.org/game/gTC1F0td/black#82",
    "title": "Final",
    "fen": "8/1pp2pk1/p4Np1/4P1K1/1Pr5/2r4R/8/8 w - - 0 42",
    "setupMove": "a3c3",
    "setupFrom": "a3",
    "setupTo": "c3",
    "setupSan": "Taxc3",
    "moves": [
      "h3h7",
      "g7f8",
      "h7h8",
      "f8e7",
      "h8e8"
    ],
    "movesEs": [
      "Th7+",
      "Rf8",
      "Th8+",
      "Re7",
      "Te8#"
    ],
    "rating": 1788,
    "popularity": 96,
    "nbPlays": 4847,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #02Uju (Final · Mate del gancho). Tras Taxc3, la línea ganadora es: Th7+ Rf8 Th8+ Re7 Te8#."
  },
  {
    "id": "li-00MDy",
    "lichessId": "00MDy",
    "gameUrl": "https://lichess.org/game/LQDmrg5w#83",
    "title": "Final",
    "fen": "8/pp6/2p1k3/2Pp2pp/1P1P1p2/P2K1PP1/7P/8 b - - 0 42",
    "setupMove": "g2g3",
    "setupFrom": "g2",
    "setupTo": "g3",
    "setupSan": "g3",
    "moves": [
      "f4g3",
      "h2g3",
      "h5h4",
      "g3h4",
      "g5h4"
    ],
    "movesEs": [
      "fxg3",
      "hxg3",
      "h4",
      "gxh4",
      "gxh4"
    ],
    "rating": 1789,
    "popularity": 97,
    "nbPlays": 3048,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #00MDy (Final · Final de peones). Tras g3, la línea ganadora es: fxg3 hxg3 h4 gxh4 gxh4."
  },
  {
    "id": "li-0CJpu",
    "lichessId": "0CJpu",
    "gameUrl": "https://lichess.org/game/OPP2Z8ZI#47",
    "title": "Atracción",
    "fen": "r7/1p3pk1/p3q1pr/3pPn2/3P4/P4Q2/1P1B1P1P/4R1RK b - - 9 24",
    "setupMove": "c3d2",
    "setupFrom": "c3",
    "setupTo": "d2",
    "setupSan": "Ad2",
    "moves": [
      "h6h2",
      "h1h2",
      "a8h8",
      "h2g2",
      "f5h4"
    ],
    "movesEs": [
      "Txh2+",
      "Rxh2",
      "Th8+",
      "Rg2",
      "Ch4+"
    ],
    "rating": 1793,
    "popularity": 91,
    "nbPlays": 1438,
    "themes": [
      "Desviación",
      "Sacrificio"
    ],
    "explanation": "Lichess #0CJpu (Atracción · Sacrificio). Tras Ad2, la línea ganadora es: Txh2+ Rxh2 Th8+ Rg2 Ch4+."
  },
  {
    "id": "li-00e7H",
    "lichessId": "00e7H",
    "gameUrl": "https://lichess.org/game/DTE43D0V#87",
    "title": "Desviación",
    "fen": "8/7p/p1p4k/1p1p4/3Qpq2/2P3pP/PP1N2K1/8 b - - 1 44",
    "setupMove": "f3d2",
    "setupFrom": "f3",
    "setupTo": "d2",
    "setupSan": "Cd2",
    "moves": [
      "c6c5",
      "d4c5",
      "f4d2"
    ],
    "movesEs": [
      "c5",
      "Dxc5",
      "Dxd2+"
    ],
    "rating": 1805,
    "popularity": 94,
    "nbPlays": 14404,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #00e7H (Desviación · Final). Tras Cd2, la línea ganadora es: c5 Dxc5 Dxd2+."
  },
  {
    "id": "li-001xO",
    "lichessId": "001xO",
    "gameUrl": "https://lichess.org/game/fNCePFgY#37",
    "title": "Sacrificio",
    "fen": "k1r1b3/p1r1nppp/Bp1qpn2/2Np4/1P1P4/PQR1PN2/5PPP/2R3K1 b - - 1 19",
    "setupMove": "d3a6",
    "setupFrom": "d3",
    "setupTo": "a6",
    "setupSan": "Aa6",
    "moves": [
      "b6c5",
      "a6c8",
      "c5c4"
    ],
    "movesEs": [
      "bxc5",
      "Axc8",
      "c4"
    ],
    "rating": 1806,
    "popularity": 91,
    "nbPlays": 1405,
    "themes": [
      "Sacrificio"
    ],
    "explanation": "Lichess #001xO (Sacrificio). Tras Aa6, la línea ganadora es: bxc5 Axc8 c4."
  },
  {
    "id": "li-0CMKk",
    "lichessId": "0CMKk",
    "gameUrl": "https://lichess.org/game/hwBR3VM9#97",
    "title": "Desviación",
    "fen": "8/4R2P/1p6/6P1/4p3/pk4K1/5P2/7r b - - 0 49",
    "setupMove": "g4g5",
    "setupFrom": "g4",
    "setupTo": "g5",
    "setupSan": "g5",
    "moves": [
      "a3a2",
      "e7a7",
      "h1h7",
      "a7h7",
      "a2a1q"
    ],
    "movesEs": [
      "a2",
      "Ta7",
      "Txh7",
      "Txh7",
      "a1=D"
    ],
    "rating": 1811,
    "popularity": 95,
    "nbPlays": 19556,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #0CMKk (Desviación · Final). Tras g5, la línea ganadora es: a2 Ta7 Txh7 Txh7 a1=D."
  },
  {
    "id": "li-041Zm",
    "lichessId": "041Zm",
    "gameUrl": "https://lichess.org/game/sBtGdam3#111",
    "title": "Final de alfiles",
    "fen": "4k1K1/4P3/8/B7/ppp3P1/P7/1P6/8 b - - 1 56",
    "setupMove": "d8a5",
    "setupFrom": "d8",
    "setupTo": "a5",
    "setupSan": "Aa5",
    "moves": [
      "c4c3",
      "b2c3",
      "b4b3",
      "a5b4",
      "b3b2"
    ],
    "movesEs": [
      "c3",
      "bxc3",
      "b3",
      "Ab4",
      "b2"
    ],
    "rating": 1816,
    "popularity": 96,
    "nbPlays": 10846,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #041Zm (Final de alfiles · Final). Tras Aa5, la línea ganadora es: c3 bxc3 b3 Ab4 b2."
  },
  {
    "id": "li-07TO9",
    "lichessId": "07TO9",
    "gameUrl": "https://lichess.org/game/HZjRjq58#69",
    "title": "Atracción",
    "fen": "3Q4/4r1kp/3P2p1/p5q1/1pP5/8/PP2r3/1KR4R b - - 0 35",
    "setupMove": "d5d6",
    "setupFrom": "d5",
    "setupTo": "d6",
    "setupSan": "d6",
    "moves": [
      "e2b2",
      "b1b2",
      "e7e2"
    ],
    "movesEs": [
      "Txb2+",
      "Rxb2",
      "Te2+"
    ],
    "rating": 1824,
    "popularity": 93,
    "nbPlays": 5621,
    "themes": [
      "Desviación",
      "Finales",
      "Sacrificio"
    ],
    "explanation": "Lichess #07TO9 (Atracción · Final). Tras d6, la línea ganadora es: Txb2+ Rxb2 Te2+."
  },
  {
    "id": "li-0Ll81",
    "lichessId": "0Ll81",
    "gameUrl": "https://lichess.org/game/P45NkWPq/black#34",
    "title": "Ataque a la descubierta",
    "fen": "r1b2rk1/1p1p2pp/p3pn2/4n1B1/8/2qB2Q1/P4PPP/R3R1K1 w - - 0 18",
    "setupMove": "c6e5",
    "setupFrom": "c6",
    "setupTo": "e5",
    "setupSan": "Cxe5",
    "moves": [
      "d3h7",
      "f6h7",
      "g3c3",
      "e5f3",
      "g2f3"
    ],
    "movesEs": [
      "Axh7+",
      "Cxh7",
      "Dxc3",
      "Cf3+",
      "gxf3"
    ],
    "rating": 1825,
    "popularity": 93,
    "nbPlays": 3859,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0Ll81 (Ataque a la descubierta). Tras Cxe5, la línea ganadora es: Axh7+ Cxh7 Dxc3 Cf3+ gxf3."
  },
  {
    "id": "li-01Qia",
    "lichessId": "01Qia",
    "gameUrl": "https://lichess.org/game/JJboyzp6/black#54",
    "title": "Clavada",
    "fen": "1k4rr/pp3p2/b3p3/3p4/6R1/Q6P/PPq2PP1/4R1K1 w - - 0 28",
    "setupMove": "g6c2",
    "setupFrom": "g6",
    "setupTo": "c2",
    "setupSan": "Dxc2",
    "moves": [
      "a3g3",
      "e6e5",
      "g4g8",
      "h8g8",
      "g3g8"
    ],
    "movesEs": [
      "Dg3+",
      "e5",
      "Txg8+",
      "Txg8",
      "Dxg8+"
    ],
    "rating": 1836,
    "popularity": 96,
    "nbPlays": 4353,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #01Qia (Clavada). Tras Dxc2, la línea ganadora es: Dg3+ e5 Txg8+ Txg8 Dxg8+."
  },
  {
    "id": "li-0EFFe",
    "lichessId": "0EFFe",
    "gameUrl": "https://lichess.org/game/Tm6WbTwp/black#52",
    "title": "Final",
    "fen": "4q1k1/p4pp1/Q6p/3p4/3PrP2/4rR2/P6P/2R4K w - - 0 27",
    "setupMove": "e2e3",
    "setupFrom": "e2",
    "setupTo": "e3",
    "setupSan": "T2xe3",
    "moves": [
      "f3e3",
      "e4e3",
      "c1c8"
    ],
    "movesEs": [
      "Txe3",
      "Txe3",
      "Tc8"
    ],
    "rating": 1836,
    "popularity": 93,
    "nbPlays": 11583,
    "themes": [
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #0EFFe (Final · Clavada). Tras T2xe3, la línea ganadora es: Txe3 Txe3 Tc8."
  },
  {
    "id": "li-00bqJ",
    "lichessId": "00bqJ",
    "gameUrl": "https://lichess.org/game/FMvI8Grp#53",
    "title": "Atracción",
    "fen": "r7/1pp4k/p2p3p/3Ppq2/2P2bb1/1N2R3/PPQ5/1K1N2R1 b - - 9 27",
    "setupMove": "d2c2",
    "setupFrom": "d2",
    "setupTo": "c2",
    "setupSan": "Dc2",
    "moves": [
      "f5c2",
      "b1c2",
      "g4d1",
      "g1d1",
      "f4e3"
    ],
    "movesEs": [
      "Dxc2+",
      "Rxc2",
      "Axd1+",
      "Txd1",
      "Axe3"
    ],
    "rating": 1837,
    "popularity": 95,
    "nbPlays": 3869,
    "themes": [
      "Desviación"
    ],
    "explanation": "Lichess #00bqJ (Atracción). Tras Dc2, la línea ganadora es: Dxc2+ Rxc2 Axd1+ Txd1 Axe3."
  },
  {
    "id": "li-00dqP",
    "lichessId": "00dqP",
    "gameUrl": "https://lichess.org/game/6NRhzen2/black#42",
    "title": "Ataque a la descubierta",
    "fen": "r1b2rk1/5p1p/p3pq2/1p1p4/7n/1P5P/P1P1QPB1/1K1R2R1 w - - 0 22",
    "setupMove": "f4f6",
    "setupFrom": "f4",
    "setupTo": "f6",
    "setupSan": "Dxf6",
    "moves": [
      "g2d5",
      "h4g6",
      "d5a8"
    ],
    "movesEs": [
      "Axd5+",
      "Cg6",
      "Axa8"
    ],
    "rating": 1839,
    "popularity": 94,
    "nbPlays": 7221,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #00dqP (Ataque a la descubierta). Tras Dxf6, la línea ganadora es: Axd5+ Cg6 Axa8."
  },
  {
    "id": "li-00MQl",
    "lichessId": "00MQl",
    "gameUrl": "https://lichess.org/game/2FmZuSC3#29",
    "title": "Ataque a la descubierta",
    "fen": "r1b2k1r/pp3ppp/2p5/2bp4/5Pnq/1B2BN2/PPP3PP/RN1QR2K b - - 5 15",
    "setupMove": "d4f3",
    "setupFrom": "d4",
    "setupTo": "f3",
    "setupSan": "Cf3",
    "moves": [
      "c5e3",
      "f3h4",
      "g4f2",
      "h1g1",
      "f2d1"
    ],
    "movesEs": [
      "Axe3",
      "Cxh4",
      "Cf2+",
      "Rg1",
      "Cxd1+"
    ],
    "rating": 1843,
    "popularity": 100,
    "nbPlays": 1070,
    "themes": [
      "Descubierto",
      "Ataque doble",
      "Sacrificio"
    ],
    "explanation": "Lichess #00MQl (Ataque a la descubierta · Ataque doble / Horquilla). Tras Cf3, la línea ganadora es: Axe3 Cxh4 Cf2+ Rg1 Cxd1+."
  },
  {
    "id": "li-00zdb",
    "lichessId": "00zdb",
    "gameUrl": "https://lichess.org/game/kUZZ0jiG/black#40",
    "title": "Ataque a la descubierta",
    "fen": "3qr1k1/pb3p2/1p4pp/n1rp4/P1pRnN2/2P2N1P/BPQ2PP1/3R2K1 w - - 3 21",
    "setupMove": "c8c5",
    "setupFrom": "c8",
    "setupTo": "c5",
    "setupSan": "Tc5",
    "moves": [
      "d4e4",
      "d5e4",
      "d1d8"
    ],
    "movesEs": [
      "Txe4",
      "dxe4",
      "Txd8"
    ],
    "rating": 1864,
    "popularity": 93,
    "nbPlays": 2926,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #00zdb (Ataque a la descubierta). Tras Tc5, la línea ganadora es: Txe4 dxe4 Txd8."
  },
  {
    "id": "li-0CKzc",
    "lichessId": "0CKzc",
    "gameUrl": "https://lichess.org/game/0zUZaEFY#67",
    "title": "Atracción",
    "fen": "2k3r1/1pp5/p6r/3P4/2P1pN1p/P4pPq/1P3P1P/R3Q1RK b - - 5 34",
    "setupMove": "e6f4",
    "setupFrom": "e6",
    "setupTo": "f4",
    "setupSan": "Cf4",
    "moves": [
      "h3h2",
      "h1h2",
      "h4g3"
    ],
    "movesEs": [
      "Dxh2+",
      "Rxh2",
      "hxg3#"
    ],
    "rating": 1886,
    "popularity": 97,
    "nbPlays": 4119,
    "themes": [
      "Desviación",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0CKzc (Atracción · Mate en 2). Tras Cf4, la línea ganadora es: Dxh2+ Rxh2 hxg3#."
  },
  {
    "id": "li-00JqT",
    "lichessId": "00JqT",
    "gameUrl": "https://lichess.org/game/HwVtqWsg#59",
    "title": "Desviación",
    "fen": "2r2rk1/pp2R3/5p2/3p1q2/3P2P1/4QP1p/PP3R1P/6K1 b - - 0 30",
    "setupMove": "g3g4",
    "setupFrom": "g3",
    "setupTo": "g4",
    "setupSan": "g4",
    "moves": [
      "f5b1",
      "f2f1",
      "b1b2",
      "e3e6",
      "g8h8"
    ],
    "movesEs": [
      "Db1+",
      "Tf1",
      "Dxb2",
      "De6+",
      "Rh8"
    ],
    "rating": 1887,
    "popularity": 98,
    "nbPlays": 758,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #00JqT (Desviación · Final). Tras g4, la línea ganadora es: Db1+ Tf1 Dxb2 De6+ Rh8."
  },
  {
    "id": "li-01Rax",
    "lichessId": "01Rax",
    "gameUrl": "https://lichess.org/game/szQCm5Dn/black#84",
    "title": "Final",
    "fen": "8/1p4k1/p2p1N2/P1pPp3/2P1Pbp1/1P6/6K1/8 w - - 1 43",
    "setupMove": "g8g7",
    "setupFrom": "g8",
    "setupTo": "g7",
    "setupSan": "Rg7",
    "moves": [
      "f6e8",
      "g7f8",
      "e8d6"
    ],
    "movesEs": [
      "Ce8+",
      "Rf8",
      "Cxd6"
    ],
    "rating": 1894,
    "popularity": 95,
    "nbPlays": 13974,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #01Rax (Final). Tras Rg7, la línea ganadora es: Ce8+ Rf8 Cxd6."
  },
  {
    "id": "li-06Fnc",
    "lichessId": "06Fnc",
    "gameUrl": "https://lichess.org/game/VkLw8Joi/black#68",
    "title": "Final",
    "fen": "kb5Q/pp6/4q3/PPrN1p2/4p3/6Pp/5P1P/3R2K1 w - - 4 35",
    "setupMove": "d6b8",
    "setupFrom": "d6",
    "setupTo": "b8",
    "setupSan": "Ab8",
    "moves": [
      "d5b6",
      "a7b6",
      "a5b6",
      "e6b6",
      "d1a1"
    ],
    "movesEs": [
      "Cb6+",
      "axb6",
      "axb6",
      "Dxb6",
      "Ta1+"
    ],
    "rating": 1896,
    "popularity": 92,
    "nbPlays": 1775,
    "themes": [
      "Finales",
      "Sacrificio"
    ],
    "explanation": "Lichess #06Fnc (Final · Sacrificio). Tras Ab8, la línea ganadora es: Cb6+ axb6 axb6 Dxb6 Ta1+."
  },
  {
    "id": "li-0EEFr",
    "lichessId": "0EEFr",
    "gameUrl": "https://lichess.org/game/XyJc12ed#35",
    "title": "Atracción",
    "fen": "6k1/1b1nB1p1/pq1Q3p/1p6/4P1n1/P1N5/1PP2rPP/R3R1K1 b - - 0 18",
    "setupMove": "d2d6",
    "setupFrom": "d2",
    "setupTo": "d6",
    "setupSan": "Dxd6",
    "moves": [
      "f2f1",
      "g1f1",
      "b6f2"
    ],
    "movesEs": [
      "Tf1+",
      "Rxf1",
      "Df2#"
    ],
    "rating": 1904,
    "popularity": 95,
    "nbPlays": 18038,
    "themes": [
      "Desviación",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0EEFr (Atracción · Mate en 2). Tras Dxd6, la línea ganadora es: Tf1+ Rxf1 Df2#."
  },
  {
    "id": "li-08gCM",
    "lichessId": "08gCM",
    "gameUrl": "https://lichess.org/game/lgaurp9F/black#38",
    "title": "Clavada",
    "fen": "r5k1/pp2prb1/2np2p1/3Q2B1/4P3/1N6/PPP1Bq2/2K4R w - - 1 20",
    "setupMove": "f8f7",
    "setupFrom": "f8",
    "setupTo": "f7",
    "setupSan": "Tf7",
    "moves": [
      "h1f1",
      "f2f1",
      "e2f1"
    ],
    "movesEs": [
      "Tf1",
      "Dxf1+",
      "Axf1"
    ],
    "rating": 1906,
    "popularity": 95,
    "nbPlays": 16695,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #08gCM (Clavada). Tras Tf7, la línea ganadora es: Tf1 Dxf1+ Axf1."
  },
  {
    "id": "li-00cxg",
    "lichessId": "00cxg",
    "gameUrl": "https://lichess.org/game/gegRTD5O/black#34",
    "title": "Ataque doble / Horquilla",
    "fen": "r2qk2r/1p2bp2/p2pp1p1/8/4b2P/4B3/PPPQB3/2K3RR w kq - 0 18",
    "setupMove": "g7g6",
    "setupFrom": "g7",
    "setupTo": "g6",
    "setupSan": "g6",
    "moves": [
      "d2d4",
      "e4h1",
      "d4h8",
      "e8d7",
      "h8d8"
    ],
    "movesEs": [
      "Dd4",
      "Axh1",
      "Dxh8+",
      "Rd7",
      "Dxd8+"
    ],
    "rating": 1948,
    "popularity": 95,
    "nbPlays": 2632,
    "themes": [
      "Ataque doble"
    ],
    "explanation": "Lichess #00cxg (Ataque doble / Horquilla). Tras g6, la línea ganadora es: Dd4 Axh1 Dxh8+ Rd7 Dxd8+."
  },
  {
    "id": "li-038eV",
    "lichessId": "038eV",
    "gameUrl": "https://lichess.org/game/G9eMrQ1I/black#24",
    "title": "Pieza indefensa",
    "fen": "r1b1kb1r/p4ppp/1p6/2pnn3/8/6P1/PP3PBP/RNB2RK1 w kq - 0 13",
    "setupMove": "c6e5",
    "setupFrom": "c6",
    "setupTo": "e5",
    "setupSan": "Cxe5",
    "moves": [
      "g2d5",
      "a8b8",
      "f1e1",
      "f7f6",
      "f2f4"
    ],
    "movesEs": [
      "Axd5",
      "Tb8",
      "Te1",
      "f6",
      "f4"
    ],
    "rating": 1958,
    "popularity": 94,
    "nbPlays": 12015,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #038eV (Pieza indefensa · Clavada). Tras Cxe5, la línea ganadora es: Axd5 Tb8 Te1 f6 f4."
  },
  {
    "id": "li-01wET",
    "lichessId": "01wET",
    "gameUrl": "https://lichess.org/game/4SBlrc5J#77",
    "title": "Final",
    "fen": "6k1/1P1B1p2/4p3/3pP1Pp/P4K1P/2r5/1R1Q2P1/2q5 b - - 6 39",
    "setupMove": "f2d2",
    "setupFrom": "f2",
    "setupTo": "d2",
    "setupSan": "Dd2",
    "moves": [
      "c1f1",
      "d2f2",
      "f1c4",
      "f2d4",
      "c4d4"
    ],
    "movesEs": [
      "Df1+",
      "Df2",
      "Dc4+",
      "Dd4",
      "Dxd4#"
    ],
    "rating": 1961,
    "popularity": 95,
    "nbPlays": 12713,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #01wET (Final · Mate en 3). Tras Dd2, la línea ganadora es: Df1+ Df2 Dc4+ Dd4 Dxd4#."
  },
  {
    "id": "li-07R2h",
    "lichessId": "07R2h",
    "gameUrl": "https://lichess.org/game/g7P5S6O1#71",
    "title": "Final",
    "fen": "3q2k1/1Q2Ppb1/4n2p/2P3p1/8/P5P1/1P4BP/3R2K1 b - - 0 36",
    "setupMove": "d6e7",
    "setupFrom": "d6",
    "setupTo": "e7",
    "setupSan": "dxe7",
    "moves": [
      "d8d1",
      "g2f1",
      "g7d4",
      "g1g2",
      "e6f4",
      "g3f4",
      "d1g4",
      "g2h1",
      "g4g1"
    ],
    "movesEs": [
      "Dxd1+",
      "Af1",
      "Ad4+",
      "Rg2",
      "Cf4+",
      "gxf4",
      "Dg4+",
      "Rh1",
      "Dg1#"
    ],
    "rating": 1967,
    "popularity": 96,
    "nbPlays": 3581,
    "themes": [
      "Finales",
      "Mate"
    ],
    "explanation": "Lichess #07R2h (Final · Pieza indefensa). Tras dxe7, la línea ganadora es: Dxd1+ Af1 Ad4+ Rg2 Cf4+ gxf4 Dg4+ Rh1 Dg1#."
  },
  {
    "id": "li-0IdXz",
    "lichessId": "0IdXz",
    "gameUrl": "https://lichess.org/game/6aZLF4mM#59",
    "title": "Ataque a la descubierta",
    "fen": "1r3rk1/4qpp1/1b1p3p/p2P4/P1p1P1PN/2Q5/1B3R1P/5RK1 b - - 2 30",
    "setupMove": "f6f2",
    "setupFrom": "f6",
    "setupTo": "f2",
    "setupSan": "T6f2",
    "moves": [
      "b6f2",
      "f1f2",
      "b8b2",
      "f2b2",
      "e7h4"
    ],
    "movesEs": [
      "Axf2+",
      "Txf2",
      "Txb2",
      "Txb2",
      "Dxh4"
    ],
    "rating": 1967,
    "popularity": 92,
    "nbPlays": 2930,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0IdXz (Ataque a la descubierta). Tras T6f2, la línea ganadora es: Axf2+ Txf2 Txb2 Txb2 Dxh4."
  },
  {
    "id": "li-00ynV",
    "lichessId": "00ynV",
    "gameUrl": "https://lichess.org/game/oQvJjKHd/black#60",
    "title": "Final",
    "fen": "3r4/1p3pk1/1q3Npr/p7/2B5/2P2Q2/1PK2PP1/8 w - - 0 31",
    "setupMove": "h8h6",
    "setupFrom": "h8",
    "setupTo": "h6",
    "setupSan": "Txh6",
    "moves": [
      "f6e8",
      "g7h8",
      "f3f7",
      "d8d2",
      "c2d2"
    ],
    "movesEs": [
      "Ce8+",
      "Rh8",
      "Dxf7",
      "Td2+",
      "Rxd2"
    ],
    "rating": 1979,
    "popularity": 100,
    "nbPlays": 561,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #00ynV (Final). Tras Txh6, la línea ganadora es: Ce8+ Rh8 Dxf7 Td2+ Rxd2."
  },
  {
    "id": "li-0B7LJ",
    "lichessId": "0B7LJ",
    "gameUrl": "https://lichess.org/game/GiUzLOmt/black#92",
    "title": "Desviación",
    "fen": "1Q6/8/k1b3Rp/8/8/5pPP/5P1K/1rq5 w - - 5 47",
    "setupMove": "b7c6",
    "setupFrom": "b7",
    "setupTo": "c6",
    "setupSan": "Ac6",
    "moves": [
      "g6c6",
      "c1c6",
      "b8b1"
    ],
    "movesEs": [
      "Txc6+",
      "Dxc6",
      "Dxb1"
    ],
    "rating": 1982,
    "popularity": 94,
    "nbPlays": 2908,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #0B7LJ (Desviación · Final). Tras Ac6, la línea ganadora es: Txc6+ Dxc6 Dxb1."
  },
  {
    "id": "li-0Ie6m",
    "lichessId": "0Ie6m",
    "gameUrl": "https://lichess.org/game/G8pecaoI/black#56",
    "title": "Desviación",
    "fen": "r3q3/pp3rpk/4p2p/3p4/3P4/2P1Q1RR/PP4PP/6K1 w - - 9 29",
    "setupMove": "e7f7",
    "setupFrom": "e7",
    "setupTo": "f7",
    "setupSan": "Tf7",
    "moves": [
      "g3g7",
      "f7g7",
      "e3h6",
      "h7g8",
      "h6h8",
      "g8f7",
      "h3f3",
      "f7e7",
      "h8g7"
    ],
    "movesEs": [
      "Txg7+",
      "Txg7",
      "Dxh6+",
      "Rg8",
      "Dh8+",
      "Rf7",
      "Tf3+",
      "Re7",
      "Dxg7+"
    ],
    "rating": 1997,
    "popularity": 93,
    "nbPlays": 2137,
    "themes": [
      "Desviación",
      "Finales",
      "Sacrificio"
    ],
    "explanation": "Lichess #0Ie6m (Desviación · Final). Tras Tf7, la línea ganadora es: Txg7+ Txg7 Dxh6+ Rg8 Dh8+ Rf7 Tf3+ Re7 Dxg7+."
  },
  {
    "id": "li-0CJYV",
    "lichessId": "0CJYV",
    "gameUrl": "https://lichess.org/game/lsQj3J1U/black#84",
    "title": "Final",
    "fen": "q7/4P2k/3P2p1/1p2Rp1p/pB3P1P/P5P1/5P1K/2r5 w - - 3 43",
    "setupMove": "c6c1",
    "setupFrom": "c6",
    "setupTo": "c1",
    "setupSan": "Tc1",
    "moves": [
      "b4e1",
      "a8e8",
      "d6d7",
      "e8d7",
      "e7e8q",
      "d7e8",
      "e5e8"
    ],
    "movesEs": [
      "Ae1",
      "De8",
      "d7",
      "Dxd7",
      "e8=D",
      "Dxe8",
      "Txe8"
    ],
    "rating": 2004,
    "popularity": 96,
    "nbPlays": 3168,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #0CJYV (Final · Coronación). Tras Tc1, la línea ganadora es: Ae1 De8 d7 Dxd7 e8=D Dxe8 Txe8."
  },
  {
    "id": "li-07SAP",
    "lichessId": "07SAP",
    "gameUrl": "https://lichess.org/game/U36Gcu66#59",
    "title": "Atracción",
    "fen": "8/p3R1pk/1p3n1p/7P/2Pr1pP1/P1B5/5P2/2K5 b - - 2 30",
    "setupMove": "b4c3",
    "setupFrom": "b4",
    "setupTo": "c3",
    "setupSan": "Ac3",
    "moves": [
      "d4c4",
      "c1b2",
      "c4c3",
      "b2c3",
      "f6d5",
      "c3c4",
      "d5e7"
    ],
    "movesEs": [
      "Txc4",
      "Rb2",
      "Txc3",
      "Rxc3",
      "Cd5+",
      "Rc4",
      "Cxe7"
    ],
    "rating": 2011,
    "popularity": 94,
    "nbPlays": 7456,
    "themes": [
      "Desviación",
      "Finales",
      "Ataque doble",
      "Clavada"
    ],
    "explanation": "Lichess #07SAP (Atracción · Final). Tras Ac3, la línea ganadora es: Txc4 Rb2 Txc3 Rxc3 Cd5+ Rc4 Cxe7."
  },
  {
    "id": "li-039F6",
    "lichessId": "039F6",
    "gameUrl": "https://lichess.org/game/TaH4THfG#111",
    "title": "Final",
    "fen": "8/5p2/4pk2/8/3p1P2/5P1P/4K3/8 b - - 1 56",
    "setupMove": "f2e2",
    "setupFrom": "f2",
    "setupTo": "e2",
    "setupSan": "Re2",
    "moves": [
      "f6f5",
      "e2d3",
      "f5f4",
      "h3h4",
      "e6e5"
    ],
    "movesEs": [
      "Rf5",
      "Rd3",
      "Rxf4",
      "h4",
      "e5"
    ],
    "rating": 2018,
    "popularity": 96,
    "nbPlays": 2646,
    "themes": [
      "Finales"
    ],
    "explanation": "Lichess #039F6 (Final · Final de peones). Tras Re2, la línea ganadora es: Rf5 Rd3 Rxf4 h4 e5."
  },
  {
    "id": "li-0LjER",
    "lichessId": "0LjER",
    "gameUrl": "https://lichess.org/game/AA4uBsyY/black#64",
    "title": "Desviación",
    "fen": "8/7p/5pp1/2k1p3/4K1P1/2P2P2/7P/8 w - - 1 33",
    "setupMove": "c6c5",
    "setupFrom": "c6",
    "setupTo": "c5",
    "setupSan": "Rc5",
    "moves": [
      "g4g5",
      "f6g5",
      "e4e5",
      "g5g4",
      "f3g4"
    ],
    "movesEs": [
      "g5",
      "fxg5",
      "Rxe5",
      "g4",
      "fxg4"
    ],
    "rating": 2093,
    "popularity": 99,
    "nbPlays": 1703,
    "themes": [
      "Desviación",
      "Finales"
    ],
    "explanation": "Lichess #0LjER (Desviación · Final). Tras Rc5, la línea ganadora es: g5 fxg5 Rxe5 g4 fxg4."
  },
  {
    "id": "li-0BAXi",
    "lichessId": "0BAXi",
    "gameUrl": "https://lichess.org/game/Ktt7agOe#59",
    "title": "Ataque a la descubierta",
    "fen": "5r1k/1Q6/p2pB1pp/3Pp3/3pP3/3P2PP/PP4R1/5qbK b - - 4 30",
    "setupMove": "h2h1",
    "setupFrom": "h2",
    "setupTo": "h1",
    "setupSan": "Rh1",
    "moves": [
      "g1f2",
      "h1h2",
      "f2g3",
      "g2g3",
      "f8f2",
      "g3g2",
      "f2g2"
    ],
    "movesEs": [
      "Af2+",
      "Rh2",
      "Axg3+",
      "Txg3",
      "Tf2+",
      "Tg2",
      "Txg2#"
    ],
    "rating": 2126,
    "popularity": 95,
    "nbPlays": 6211,
    "themes": [
      "Descubierto",
      "Finales",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0BAXi (Ataque a la descubierta · Final). Tras Rh1, la línea ganadora es: Af2+ Rh2 Axg3+ Txg3 Tf2+ Tg2 Txg2#."
  },
  {
    "id": "li-00dt1",
    "lichessId": "00dt1",
    "gameUrl": "https://lichess.org/game/AQkAsoMX#107",
    "title": "Mate árabe",
    "fen": "Q7/8/3B4/2p5/1rkn4/K7/8/8 b - - 2 54",
    "setupMove": "a4a3",
    "setupFrom": "a4",
    "setupTo": "a3",
    "setupSan": "Ra3",
    "moves": [
      "d4b5",
      "a3a2",
      "b5c3",
      "a2a1",
      "b4b1"
    ],
    "movesEs": [
      "Cb5+",
      "Ra2",
      "Cc3+",
      "Ra1",
      "Tb1#"
    ],
    "rating": 2143,
    "popularity": 95,
    "nbPlays": 18329,
    "themes": [
      "Mate",
      "Finales",
      "Ataque doble"
    ],
    "explanation": "Lichess #00dt1 (Mate árabe · Final). Tras Ra3, la línea ganadora es: Cb5+ Ra2 Cc3+ Ra1 Tb1#."
  },
  {
    "id": "li-0LmCW",
    "lichessId": "0LmCW",
    "gameUrl": "https://lichess.org/game/odaNa1yl#43",
    "title": "Ataque a la descubierta",
    "fen": "2kr1b1R/p5p1/1pp1Qqp1/3n4/5NP1/5P2/PPP5/2R1K3 b - - 1 22",
    "setupMove": "e4e6",
    "setupFrom": "e4",
    "setupTo": "e6",
    "setupSan": "De6+",
    "moves": [
      "f6e6",
      "f4e6",
      "f8b4",
      "c2c3",
      "d8h8"
    ],
    "movesEs": [
      "Dxe6+",
      "Cxe6",
      "Ab4+",
      "c3",
      "Txh8"
    ],
    "rating": 2150,
    "popularity": 93,
    "nbPlays": 1551,
    "themes": [
      "Descubierto"
    ],
    "explanation": "Lichess #0LmCW (Ataque a la descubierta). Tras De6+, la línea ganadora es: Dxe6+ Cxe6 Ab4+ c3 Txh8."
  },
  {
    "id": "li-02Y2h",
    "lichessId": "02Y2h",
    "gameUrl": "https://lichess.org/game/jltOox36#81",
    "title": "Mate en 2",
    "fen": "7k/8/5p2/1b2pP2/1P2K3/P2N1B1r/6r1/R3R3 b - - 1 41",
    "setupMove": "e2f3",
    "setupFrom": "e2",
    "setupTo": "f3",
    "setupSan": "Af3",
    "moves": [
      "b5c6",
      "e4e3",
      "h3f3"
    ],
    "movesEs": [
      "Ac6+",
      "Re3",
      "Txf3#"
    ],
    "rating": 2170,
    "popularity": 100,
    "nbPlays": 411,
    "themes": [
      "Mate"
    ],
    "explanation": "Lichess #02Y2h (Mate en 2). Tras Af3, la línea ganadora es: Ac6+ Re3 Txf3#."
  },
  {
    "id": "li-08iP2",
    "lichessId": "08iP2",
    "gameUrl": "https://lichess.org/game/rMuQbA6Y/black#40",
    "title": "Atracción",
    "fen": "r4rk1/1p2bppp/pq2pn2/4P3/8/1PBP1P1P/1P2Q3/R3K1R1 w Q - 1 21",
    "setupMove": "d6b6",
    "setupFrom": "d6",
    "setupTo": "b6",
    "setupSan": "Db6",
    "moves": [
      "g1g7",
      "g8g7",
      "e5f6",
      "g7h8",
      "f6e7"
    ],
    "movesEs": [
      "Txg7+",
      "Rxg7",
      "exf6+",
      "Rh8",
      "fxe7+"
    ],
    "rating": 2175,
    "popularity": 94,
    "nbPlays": 3540,
    "themes": [
      "Desviación",
      "Descubierto",
      "Ataque doble"
    ],
    "explanation": "Lichess #08iP2 (Atracción · Ataque a la descubierta). Tras Db6, la línea ganadora es: Txg7+ Rxg7 exf6+ Rh8 fxe7+."
  },
  {
    "id": "li-0Os8Q",
    "lichessId": "0Os8Q",
    "gameUrl": "https://lichess.org/game/LcZlhDwC#25",
    "title": "Clavada",
    "fen": "r1bq1rk1/ppp3p1/1b5p/3PQp2/2P5/2N1B3/PPP2PPP/R3K2R b KQ - 0 13",
    "setupMove": "e4e5",
    "setupFrom": "e4",
    "setupTo": "e5",
    "setupSan": "Dxe5",
    "moves": [
      "f5f4",
      "e3b6",
      "f8e8",
      "b6c7",
      "e8e5"
    ],
    "movesEs": [
      "f4",
      "Axb6",
      "Te8",
      "Axc7",
      "Txe5+"
    ],
    "rating": 2181,
    "popularity": 94,
    "nbPlays": 474,
    "themes": [
      "Clavada",
      "Sacrificio"
    ],
    "explanation": "Lichess #0Os8Q (Clavada · Sacrificio). Tras Dxe5, la línea ganadora es: f4 Axb6 Te8 Axc7 Txe5+."
  },
  {
    "id": "li-0Ieoa",
    "lichessId": "0Ieoa",
    "gameUrl": "https://lichess.org/game/gzj6onV1#97",
    "title": "Desviación",
    "fen": "r5k1/5p2/2R3pp/1Q1p4/3PnPP1/rP2P2P/P1R5/K1N4q b - - 6 49",
    "setupMove": "e2b5",
    "setupFrom": "e2",
    "setupTo": "b5",
    "setupSan": "Db5",
    "moves": [
      "h1c1",
      "c2c1",
      "a3a2",
      "a1b1",
      "e4d2"
    ],
    "movesEs": [
      "Dxc1+",
      "Txc1",
      "Txa2+",
      "Rb1",
      "Cd2#"
    ],
    "rating": 2197,
    "popularity": 92,
    "nbPlays": 1956,
    "themes": [
      "Desviación",
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #0Ieoa (Desviación · Mate en 3). Tras Db5, la línea ganadora es: Dxc1+ Txc1 Txa2+ Rb1 Cd2#."
  },
  {
    "id": "li-07USS",
    "lichessId": "07USS",
    "gameUrl": "https://lichess.org/game/Xp35GImV/black#36",
    "title": "Clavada",
    "fen": "2r1kb2/pR3pp1/2n1p1p1/1Qpp2B1/4qPP1/7r/P3B3/4KR2 w - - 0 19",
    "setupMove": "h8h3",
    "setupFrom": "h8",
    "setupTo": "h3",
    "setupSan": "Txh3",
    "moves": [
      "b7b8",
      "e8d7",
      "b8c8",
      "e4b4",
      "b5b4"
    ],
    "movesEs": [
      "Tb8",
      "Rd7",
      "Txc8",
      "Db4+",
      "Dxb4"
    ],
    "rating": 2208,
    "popularity": 95,
    "nbPlays": 1400,
    "themes": [
      "Clavada"
    ],
    "explanation": "Lichess #07USS (Clavada). Tras Txh3, la línea ganadora es: Tb8 Rd7 Txc8 Db4+ Dxb4."
  },
  {
    "id": "li-00LRq",
    "lichessId": "00LRq",
    "gameUrl": "https://lichess.org/game/i9yxFCW9/black#56",
    "title": "Mate en 4",
    "fen": "1k6/1p1q2r1/P2p3p/1NpPpn1Q/5b2/2P5/1P2B1P1/R6K w - - 4 29",
    "setupMove": "g3g7",
    "setupFrom": "g3",
    "setupTo": "g7",
    "setupSan": "Tg7",
    "moves": [
      "a6a7",
      "b8a8",
      "b5c7",
      "d7c7",
      "h5e8",
      "c7b8",
      "a7b8q"
    ],
    "movesEs": [
      "a7+",
      "Ra8",
      "Cc7+",
      "Dxc7",
      "De8+",
      "Db8",
      "axb8=D#"
    ],
    "rating": 2259,
    "popularity": 92,
    "nbPlays": 2391,
    "themes": [
      "Mate",
      "Sacrificio"
    ],
    "explanation": "Lichess #00LRq (Mate en 4 · Coronación). Tras Tg7, la línea ganadora es: a7+ Ra8 Cc7+ Dxc7 De8+ Db8 axb8=D#."
  },
  {
    "id": "li-041Ts",
    "lichessId": "041Ts",
    "gameUrl": "https://lichess.org/game/oqCrd5vb#67",
    "title": "Ataque a la descubierta",
    "fen": "8/p7/2p2ppk/1q6/2nP2P1/2p4R/PP2Q3/1K6 b - - 2 34",
    "setupMove": "d3h3",
    "setupFrom": "d3",
    "setupTo": "h3",
    "setupSan": "Th3+",
    "moves": [
      "h6g5",
      "b1c2",
      "c4a3",
      "b2a3",
      "b5e2"
    ],
    "movesEs": [
      "Rg5",
      "Rc2",
      "Ca3+",
      "bxa3",
      "Dxe2+"
    ],
    "rating": 2322,
    "popularity": 92,
    "nbPlays": 7176,
    "themes": [
      "Descubierto",
      "Finales",
      "Clavada"
    ],
    "explanation": "Lichess #041Ts (Ataque a la descubierta · Final). Tras Th3+, la línea ganadora es: Rg5 Rc2 Ca3+ bxa3 Dxe2+."
  }
];

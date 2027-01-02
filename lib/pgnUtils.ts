import { Chess } from 'chess.js';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PIECE_ES_MAP: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };

export function toSpanishSan(san: string): string {
  return san.replace(/[KQRBN]/g, (c) => PIECE_ES_MAP[c] || c);
}

export interface ParsedPgnMove {
  san: string;
  fen: string;
  from: string;
  to: string;
}

export interface ParsedPgnGame {
  index: number;
  event: string;
  white: string;
  black: string;
  result: string;
  date: string;
  eco: string;
  initialFen: string;
  rawPgn: string;
  moves: ParsedPgnMove[];
}

function extractHeader(text: string, tag: string): string {
  const re = new RegExp(`\\[${tag}\\s+"([^"]*)"\\]`, 'i');
  const m = text.match(re);
  return m ? m[1].trim() : '';
}

/**
 * Divide un archivo o texto PGN (1 o múltiples partidas) en una lista de bloques.
 */
export function splitPgnDatabase(pgnText: string): string[] {
  const cleaned = pgnText.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  // Separar cada vez que inicia un bloque de etiquetas [Event "..."] después de una línea en blanco o al inicio
  const chunks: string[] = [];
  const lines = cleaned.split('\n');
  let buffer: string[] = [];
  let seenMoves = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^\[Event\s+"/i.test(trimmed) && (seenMoves || buffer.some((l) => l.trim().startsWith('[Event')))) {
      const joined = buffer.join('\n').trim();
      if (joined) chunks.push(joined);
      buffer = [line];
      seenMoves = false;
      continue;
    }
    if (trimmed && !trimmed.startsWith('[')) {
      seenMoves = true;
    }
    buffer.push(line);
  }

  const last = buffer.join('\n').trim();
  if (last) chunks.push(last);
  return chunks;
}

/**
 * Parsea un texto PGN completo (multi-partida) y valida sus jugadas con chess.js.
 * Limita a las primeras 150 partidas para mantener velocidad óptima en el navegador.
 */
export function parsePgnDatabase(pgnText: string, maxGames = 150): ParsedPgnGame[] {
  const blocks = splitPgnDatabase(pgnText).slice(0, maxGames);
  const games: ParsedPgnGame[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const raw = blocks[i];
    const event = extractHeader(raw, 'Event') || `Partida ${i + 1}`;
    const white = extractHeader(raw, 'White') || 'Blancas';
    const black = extractHeader(raw, 'Black') || 'Negras';
    const result = extractHeader(raw, 'Result') || '*';
    const date = extractHeader(raw, 'Date') || '';
    const eco = extractHeader(raw, 'ECO') || '';
    const headerFen = extractHeader(raw, 'FEN');
    const initialFen = headerFen || START_FEN;

    try {
      const chess = new Chess();
      // Cargar PGN completo con chess.js (acepta comentarios, variantes y resultados)
      chess.loadPgn(raw);
      const verbose = chess.history({ verbose: true });

      const replay = new Chess(initialFen);
      const moves: ParsedPgnMove[] = [];
      for (const mv of verbose) {
        const applied = replay.move({
          from: mv.from,
          to: mv.to,
          promotion: mv.promotion || undefined,
        });
        if (!applied) break;
        moves.push({
          san: toSpanishSan(applied.san),
          fen: replay.fen(),
          from: applied.from,
          to: applied.to,
        });
      }

      if (moves.length > 0 || headerFen) {
        games.push({
          index: games.length,
          event,
          white,
          black,
          result,
          date,
          eco,
          initialFen,
          rawPgn: raw,
          moves,
        });
      }
    } catch {
      // Fallback: extraer jugadas manualmente si el PGN tiene comentarios raros
      try {
        const bodyOnly = raw
          .replace(/^\[.*\]$/gm, '')
          .replace(/\{[^}]*\}/g, ' ')
          .replace(/\([^)]*\)/g, ' ')
          .replace(/;.*$/gm, ' ')
          .replace(/\$\d+/g, ' ')
          .replace(/\d+\.(\.\.)?/g, ' ')
          .replace(/\b(1-0|0-1|1\/2-1\/2|\*)\b/g, ' ')
          .trim();

        const tokens = bodyOnly.split(/\s+/).filter(Boolean);
        const replay = new Chess(initialFen);
        const moves: ParsedPgnMove[] = [];
        for (const tok of tokens) {
          const applied = replay.move(tok);
          if (!applied) break;
          moves.push({
            san: toSpanishSan(applied.san),
            fen: replay.fen(),
            from: applied.from,
            to: applied.to,
          });
        }
        if (moves.length > 0 || headerFen) {
          games.push({
            index: games.length,
            event,
            white,
            black,
            result,
            date,
            eco,
            initialFen,
            rawPgn: raw,
            moves,
          });
        }
      } catch {
        continue;
      }
    }
  }

  return games;
}

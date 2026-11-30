// Statische Datenstruktur der Standard-Startaufstellung. Liefert bei jedem Aufruf neue
// Arrays/Objekte — kein geteilter, mutierbarer Zustand zwischen Aufrufen.

/** @typedef {{ file: number, rank: number }} Square */
/** @typedef {{ type: 'K'|'Q'|'R'|'B'|'N'|'P', color: 'white'|'black', square: Square }} Piece */

// Grundreihe von Feld a (file 0) bis h (file 7).
const BACK_RANK_ORDER = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];

/**
 * Liefert die 32 Figuren der klassischen Standard-Startaufstellung. `rank` folgt der
 * Schachzählung minus 1 (rank 0 = Reihe 1, rank 7 = Reihe 8): weiße Grundreihe auf rank 0,
 * weiße Bauern auf rank 1, schwarze Bauern auf rank 6, schwarze Grundreihe auf rank 7.
 *
 * @returns {Piece[]}
 */
export function initialPieces() {
  const pieces = [];
  for (let file = 0; file < 8; file += 1) {
    pieces.push({ type: BACK_RANK_ORDER[file], color: 'white', square: { file, rank: 0 } });
    pieces.push({ type: 'P', color: 'white', square: { file, rank: 1 } });
    pieces.push({ type: 'P', color: 'black', square: { file, rank: 6 } });
    pieces.push({ type: BACK_RANK_ORDER[file], color: 'black', square: { file, rank: 7 } });
  }
  return pieces;
}


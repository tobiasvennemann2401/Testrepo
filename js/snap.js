// Reine, UI-unabhängige Geometrie-Funktionen für das Schachbrett. Keine DOM-Abhängigkeit,
// keine Seiteneffekte: jede Funktion berechnet ihr Ergebnis ausschließlich aus den
// übergebenen Argumenten.

/**
 * @typedef {{ left: number, top: number, width: number, height: number }} BoardRect
 *   Abmessungen des Brett-Containers in Dokument-Koordinaten (z. B. aus
 *   `element.getBoundingClientRect()`). `width` und `height` sind gleich und durch 8 teilbar.
 * @typedef {{ file: number, rank: number }} Square  // je 0..7
 */

/**
 * Liefert das Feld, dessen Mittelpunkt (x, y) am nächsten liegt. Funktioniert auch für Punkte
 * außerhalb des Bretts (liefert dann das nächstgelegene Randfeld) — ob (x, y) tatsächlich
 * innerhalb der Brettfläche liegt, prüft `isInsideBoard`, nicht diese Funktion.
 *
 * @param {number} x
 * @param {number} y
 * @param {BoardRect} boardRect
 * @returns {Square}
 */
export function nearestSquare(x, y, boardRect) {
  const squareWidth = boardRect.width / 8;
  const squareHeight = boardRect.height / 8;
  const file = clamp(Math.floor((x - boardRect.left) / squareWidth), 0, 7);
  const rank = clamp(Math.floor((y - boardRect.top) / squareHeight), 0, 7);
  return { file, rank };
}

/**
 * true, wenn (x, y) innerhalb der Brettfläche von boardRect liegt (inklusive Rand).
 *
 * @param {number} x
 * @param {number} y
 * @param {BoardRect} boardRect
 * @returns {boolean}
 */
export function isInsideBoard(x, y, boardRect) {
  return (
    x >= boardRect.left &&
    x <= boardRect.left + boardRect.width &&
    y >= boardRect.top &&
    y <= boardRect.top + boardRect.height
  );
}

/**
 * Mittelpunkt-Koordinaten eines Feldes in Dokument-Koordinaten.
 *
 * @param {Square} square
 * @param {BoardRect} boardRect
 * @returns {{ x: number, y: number }}
 */
export function squareCenter(square, boardRect) {
  const squareWidth = boardRect.width / 8;
  const squareHeight = boardRect.height / 8;
  return {
    x: boardRect.left + (square.file + 0.5) * squareWidth,
    y: boardRect.top + (square.rank + 0.5) * squareHeight,
  };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}


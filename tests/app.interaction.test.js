import { describe, it, expect, beforeEach } from 'vitest';
import { initApp } from '../js/app.js';

// Brett-Koordinaten für die Tests: 400x400px, 50px je Feld, Brett-Ursprung bei (0, 0) im
// Dokument. getBoundingClientRect() liefert in jsdom ohne echtes Layout immer Nullen; die
// Geometrie wird deshalb je Test gezielt gestubbt (Vorbedingung laut design.md C.3: "boardRect
// bekannt"), nicht durch echtes CSS-Layout hergestellt.
const BOARD_RECT = { left: 0, top: 0, width: 400, height: 400, right: 400, bottom: 400 };

function setupBoard() {
  document.body.innerHTML = '<div id="board"></div>';
  initApp(document);
  const board = document.getElementById('board');
  board.getBoundingClientRect = () => BOARD_RECT;
  return board;
}

function findPieceAt(board, file, rank) {
  return [...board.querySelectorAll('.piece')].find(
    (el) => Number(el.dataset.file) === file && Number(el.dataset.rank) === rank
  );
}

function dispatchPointerEvent(target, type, { clientX, clientY, pointerId = 1 } = {}) {
  // jsdom implementiert PointerEvent nicht in jeder Version (beobachtet: "PointerEvent is not
  // defined"); app.js liest ohnehin nur clientX/clientY/pointerId vom Event, ein
  // MouseEvent mit nachgetragenem pointerId bildet das für den Test ausreichend nach.
  const hasPointerEvent = typeof PointerEvent === 'function';
  const event = hasPointerEvent
    ? new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, pointerId })
    : new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY });
  if (!hasPointerEvent) {
    Object.defineProperty(event, 'pointerId', { value: pointerId });
  }
  target.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('Initial-Rendering (AK-1)', () => {
  it('TC-1-1.1: rendert genau 64 Feld-Elemente und 32 Figur-Elemente', () => {
    const board = setupBoard();
    expect(board.querySelectorAll('.square').length).toBe(64);
    expect(board.querySelectorAll('.piece').length).toBe(32);
  });
});

describe('Drag folgt dem Zeiger (AK-2)', () => {
  it('TC-1-2.1: Figur folgt pointermove stufenlos, bevor losgelassen wird (kein vorzeitiges Snap)', () => {
    const board = setupBoard();
    const pawn = findPieceAt(board, 4, 1); // e2
    dispatchPointerEvent(pawn, 'pointerdown', { clientX: 225, clientY: 75 });
    dispatchPointerEvent(pawn, 'pointermove', { clientX: 230, clientY: 150 });

    expect(pawn.style.left).toBe('230px');
    expect(pawn.style.top).toBe('150px');
  });

  it('TC-1-2.2: darf auf ein bereits besetztes Feld gezogen werden, beide Figuren bleiben bestehen', () => {
    const board = setupBoard();
    const whitePawn = findPieceAt(board, 4, 1); // e2
    // e7 (file 4, rank 6) ist von einem schwarzen Bauern besetzt; Mittelpunkt (225, 325).
    dispatchPointerEvent(whitePawn, 'pointerdown', { clientX: 225, clientY: 75 });
    dispatchPointerEvent(whitePawn, 'pointermove', { clientX: 225, clientY: 325 });
    dispatchPointerEvent(whitePawn, 'pointerup', { clientX: 225, clientY: 325 });

    expect(board.querySelectorAll('.piece').length).toBe(32);
    const piecesAtE7 = [...board.querySelectorAll('.piece')].filter(
      (el) => Number(el.dataset.file) === 4 && Number(el.dataset.rank) === 6
    );
    expect(piecesAtE7).toHaveLength(2);
    expect(piecesAtE7).toContain(whitePawn);
  });
});

describe('Snap auf Feldmitte beim Loslassen (AK-3)', () => {
  it('TC-1-3.3: Figur landet nach Drop innerhalb d4 exakt auf dessen Mittelpunkt', () => {
    const board = setupBoard();
    const pawn = findPieceAt(board, 4, 1); // e2
    // d4 = file 3, rank 3; Mittelpunkt (175, 175). Drop nicht exakt mittig.
    dispatchPointerEvent(pawn, 'pointerdown', { clientX: 225, clientY: 75 });
    dispatchPointerEvent(pawn, 'pointermove', { clientX: 165, clientY: 160 });
    dispatchPointerEvent(pawn, 'pointerup', { clientX: 165, clientY: 160 });

    expect(pawn.style.left).toBe('175px');
    expect(pawn.style.top).toBe('175px');
    expect(pawn.dataset.file).toBe('3');
    expect(pawn.dataset.rank).toBe('3');
  });
});

describe('Rückfall auf Ausgangsposition außerhalb des Bretts (AK-4)', () => {
  it('TC-1-4.2: Figur springt bei Drop weit außerhalb des Bretts auf ihre Ausgangsposition zurück', () => {
    const board = setupBoard();
    const pawn = findPieceAt(board, 4, 1); // e2, Mittelpunkt (225, 75)
    dispatchPointerEvent(pawn, 'pointerdown', { clientX: 225, clientY: 75 });
    dispatchPointerEvent(pawn, 'pointermove', { clientX: 225, clientY: -500 });
    dispatchPointerEvent(pawn, 'pointerup', { clientX: 225, clientY: -500 });

    expect(pawn.style.left).toBe('225px');
    expect(pawn.style.top).toBe('75px');
    expect(pawn.dataset.file).toBe('4');
    expect(pawn.dataset.rank).toBe('1');
  });
});



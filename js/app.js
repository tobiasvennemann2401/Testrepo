// Orchestrierung: Rendering von Feldern und Figuren aus boardState.js, Pointer-Event-Handler
// je Figur. Die Geometrie-Entscheidungen (Zielfeld, Außerhalb-Erkennung) liegen vollständig in
// snap.js; dieses Modul ist nur für DOM-Aufbau und -Mutation zuständig.

import { initialPieces } from './boardState.js';
import { nearestSquare, isInsideBoard, squareCenter } from './snap.js';

const SYMBOLS = {
  white: { K: '\u2654', Q: '\u2655', R: '\u2656', B: '\u2657', N: '\u2658', P: '\u2659' },
  black: { K: '\u265A', Q: '\u265B', R: '\u265C', B: '\u265D', N: '\u265E', P: '\u265F' },
};

/**
 * Baut das Brett (64 Feld-Elemente) und die Figuren (aus initialPieces()) im übergebenen
 * Dokument auf. Exportiert für Tests, die den Rendering-/Drag-Ablauf ohne echten Browser
 * nachstellen (jsdom).
 *
 * @param {Document} doc
 */
export function initApp(doc) {
  const boardEl = doc.getElementById('board');
  if (!boardEl) {
    return;
  }
  boardEl.innerHTML = '';
  renderSquares(boardEl);
  renderPieces(boardEl, initialPieces());
}

function renderSquares(boardEl) {
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const square = document.createElement('div');
      square.className = `square ${(file + rank) % 2 === 0 ? 'light' : 'dark'}`;
      square.dataset.file = String(file);
      square.dataset.rank = String(rank);
      square.style.left = `${(file / 8) * 100}%`;
      square.style.top = `${(rank / 8) * 100}%`;
      square.style.width = `${100 / 8}%`;
      square.style.height = `${100 / 8}%`;
      boardEl.appendChild(square);
    }
  }
}

function renderPieces(boardEl, pieces) {
  for (const piece of pieces) {
    const pieceEl = document.createElement('div');
    pieceEl.className = `piece ${piece.color}`;
    pieceEl.textContent = SYMBOLS[piece.color][piece.type];
    pieceEl.dataset.pieceType = piece.type;
    pieceEl.dataset.pieceColor = piece.color;
    boardEl.appendChild(pieceEl);
    positionPieceAtSquare(pieceEl, piece.square, boardEl);
    attachDragHandlers(pieceEl, boardEl);
  }
}

function positionPieceAtSquare(pieceEl, square, boardEl) {
  const boardRect = boardEl.getBoundingClientRect();
  const center = squareCenter(square, boardRect);
  pieceEl.style.left = `${center.x - boardRect.left}px`;
  pieceEl.style.top = `${center.y - boardRect.top}px`;
  pieceEl.dataset.file = String(square.file);
  pieceEl.dataset.rank = String(square.rank);
}

function attachDragHandlers(pieceEl, boardEl) {
  let dragging = false;
  let startSquare = { file: Number(pieceEl.dataset.file), rank: Number(pieceEl.dataset.rank) };

  pieceEl.addEventListener('pointerdown', (event) => {
    dragging = true;
    startSquare = { file: Number(pieceEl.dataset.file), rank: Number(pieceEl.dataset.rank) };
    pieceEl.classList.add('dragging');
    try {
      pieceEl.setPointerCapture(event.pointerId);
    } catch {
      // Pointer Capture ist in manchen Testumgebungen nicht implementiert; ohne sie
      // funktioniert das Ziehen in jsdom trotzdem, weil die Events direkt auf dem
      // Figur-Element dispatcht werden.
    }
  });

  pieceEl.addEventListener('pointermove', (event) => {
    if (!dragging) {
      return;
    }
    // Stufenloses Folgen während des Ziehens: kein Snap vor dem Loslassen.
    const boardRect = boardEl.getBoundingClientRect();
    pieceEl.style.left = `${event.clientX - boardRect.left}px`;
    pieceEl.style.top = `${event.clientY - boardRect.top}px`;
  });

  pieceEl.addEventListener('pointerup', (event) => {
    if (!dragging) {
      return;
    }
    dragging = false;
    pieceEl.classList.remove('dragging');
    const boardRect = boardEl.getBoundingClientRect();
    const target = isInsideBoard(event.clientX, event.clientY, boardRect)
      ? nearestSquare(event.clientX, event.clientY, boardRect)
      : startSquare;
    positionPieceAtSquare(pieceEl, target, boardEl);
  });
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('DOMContentLoaded', () => initApp(document));
}




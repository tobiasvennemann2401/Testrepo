import { describe, it, expect } from 'vitest';
import { nearestSquare, isInsideBoard, squareCenter } from '../js/snap.js';
import { initialPieces } from '../js/boardState.js';

// 400x400 Brett, 8 Felder à 50px — dieselben Maße wie in design.md C.3 benutzt.
const boardRect = { left: 0, top: 0, width: 400, height: 400 };

describe('nearestSquare', () => {
  it('TC-1-3.1: snapt auf die exakte Feldmitte bei Drop nahe, aber nicht exakt auf d4', () => {
    // d4 = file 3, rank 3; Mittelpunkt bei (175, 175).
    expect(nearestSquare(175 + 5, 175 + 5, boardRect)).toEqual({ file: 3, rank: 3 });
  });

  it('TC-1-3.2: liefert auf der Grenze zwischen c3 und d3 deterministisch ein Feld', () => {
    // Grenze zwischen c3 (file 2) und d3 (file 3) liegt bei x = 150.
    const result = nearestSquare(150, 125, boardRect);
    expect(result).toEqual({ file: 3, rank: 2 });
    expect(Number.isNaN(result.file)).toBe(false);
    expect(Number.isNaN(result.rank)).toBe(false);
  });

  it('klemmt Koordinaten weit außerhalb des Bretts auf das nächstgelegene Randfeld', () => {
    expect(nearestSquare(-1000, -1000, boardRect)).toEqual({ file: 0, rank: 0 });
    expect(nearestSquare(1000, 1000, boardRect)).toEqual({ file: 7, rank: 7 });
  });
});

describe('isInsideBoard', () => {
  it('TC-1-4.1: erkennt einen Punkt knapp außerhalb des Bretts (links) korrekt', () => {
    expect(isInsideBoard(boardRect.left - 1, 100, boardRect)).toBe(false);
  });

  it('liefert true für einen Punkt innerhalb des Bretts', () => {
    expect(isInsideBoard(10, 10, boardRect)).toBe(true);
  });

  it('liefert true für einen Punkt genau auf dem Rand (inklusive Rand)', () => {
    expect(isInsideBoard(boardRect.left, boardRect.top, boardRect)).toBe(true);
    expect(isInsideBoard(boardRect.left + boardRect.width, boardRect.top + boardRect.height, boardRect)).toBe(true);
  });
});

describe('squareCenter', () => {
  it('berechnet den korrekten Mittelpunkt für e2 (file 4, rank 1)', () => {
    expect(squareCenter({ file: 4, rank: 1 }, boardRect)).toEqual({ x: 225, y: 75 });
  });
});

describe('initialPieces (TC-1-1.2)', () => {
  it('liefert die 32 Figuren der klassischen Standard-Startaufstellung', () => {
    const pieces = initialPieces();
    expect(pieces).toHaveLength(32);

    const find = (file, rank) => pieces.find((p) => p.square.file === file && p.square.rank === rank);

    // Bauern auf Rang 2 (rank 1) und Rang 7 (rank 6).
    for (let file = 0; file < 8; file += 1) {
      expect(find(file, 1)).toMatchObject({ type: 'P', color: 'white' });
      expect(find(file, 6)).toMatchObject({ type: 'P', color: 'black' });
    }

    // Türme auf a/h1 (rank 0) und a/h8 (rank 7).
    expect(find(0, 0)).toMatchObject({ type: 'R', color: 'white' });
    expect(find(7, 0)).toMatchObject({ type: 'R', color: 'white' });
    expect(find(0, 7)).toMatchObject({ type: 'R', color: 'black' });
    expect(find(7, 7)).toMatchObject({ type: 'R', color: 'black' });

    // König/Dame auf e/d, je Farbe.
    expect(find(4, 0)).toMatchObject({ type: 'K', color: 'white' });
    expect(find(3, 0)).toMatchObject({ type: 'Q', color: 'white' });
    expect(find(4, 7)).toMatchObject({ type: 'K', color: 'black' });
    expect(find(3, 7)).toMatchObject({ type: 'Q', color: 'black' });
  });

  it('liefert bei jedem Aufruf neue, unabhängige Arrays (kein geteilter Zustand)', () => {
    const first = initialPieces();
    first[0].square.file = 99;
    const second = initialPieces();
    expect(second[0].square.file).not.toBe(99);
  });
});


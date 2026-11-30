# Spezifikation

## Schachbrett-Ansicht

Die Anwendung zeigt eine einzelne Seite mit einem Schachbrett aus 8×8 Feldern in
alternierender Färbung. Beim Laden stehen alle 32 Schachfiguren (je 16 pro Farbe) in der
klassischen Standard-Startaufstellung.

Jede Figur lässt sich mit Maus oder Touch frei über das Brett ziehen. Während des Ziehens
folgt die Figur der Zeigerposition stufenlos; es gelten dabei keine Schachregeln (Zuglogik,
Schlagen, Schach/Matt) — jede Figur darf auf jedes Feld bewegt werden, auch auf ein von einer
anderen Figur belegtes (beide Figuren bleiben danach sichtbar).

Beim Loslassen rastet die Figur immer auf die Mitte genau eines Feldes ein: das Feld, dessen
Mittelpunkt dem Mittelpunkt der Figur beim Loslassen am nächsten liegt. Ein Zwischenstand
zwischen zwei Feldern ist nach dem Loslassen ausgeschlossen.

Wird eine Figur außerhalb der Brettfläche losgelassen, kehrt sie auf die Position zurück, die
sie vor Beginn dieses Ziehvorgangs hatte.

Der Zustand des Bretts (Positionen der Figuren) wird nicht gespeichert; nach einem Neuladen der
Seite zeigt sie wieder die Startaufstellung.


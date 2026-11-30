# Architektur-Guideline

## ADR 0001: Technologie-Grundansatz ohne Build-Pipeline

- **Status:** angenommen
- **Kontext:** Das Projekt ist eine kleine, rein clientseitige Anwendung ohne Backend. Es gibt
  noch keine Architektur-Entscheidung zum Technologie-Stack.
- **Optionen:**
  - Vanilla HTML/CSS/JS ohne Build-Step — minimaler Rüstaufwand, direkt im Browser lauffähig,
    passend zur geringen Projektgröße.
  - Bundler-basiertes Setup (z. B. Vite) mit ES-Modulen, npm-Abhängigkeiten — mehr Komfort
    (Dev-Server, Modul-Bündelung), aber zusätzlicher Rüstaufwand und Abhängigkeiten, die für
    den aktuellen Projektumfang nicht gerechtfertigt sind.
- **Entscheidung:** Vanilla HTML/CSS/JS ohne Build-Step. Anwendungscode liegt als native
  ES-Module (`<script type="module">`) direkt unter `js/`, ohne Transpilierung oder Bündelung.
- **Konsequenzen:** Künftige Erweiterungen halten sich an flache, direkt lauffähige Dateien;
  Browser-Kompatibilität ist auf Evergreen-Browser mit nativer ES-Modul-Unterstützung begrenzt.
  Ein optionales, von der Anwendung unabhängiges Node-Tooling für Tests (siehe ADR 0002) bleibt
  davon unberührt.
- **Alternativen (verworfen):** Bundler-Setup, verworfen wegen unverhältnismäßigem Rüstaufwand
  für den Projektumfang.

## ADR 0002: Teststrategie Vitest + jsdom

- **Status:** angenommen
- **Kontext:** Es gibt noch keine festgelegte Teststrategie. Drag- und Snap-Verhalten muss
  automatisiert nachweisbar sein.
- **Optionen:**
  - Vitest + jsdom für Unit-Tests (reine Logik) und simulierte DOM-Interaktion.
  - Vitest + jsdom zusätzlich mit Playwright für echte Browser-End-to-End-Tests.
- **Entscheidung:** Vitest + jsdom, ohne verpflichtendes Browser-End-to-End-Werkzeug. Reine
  Logik-Module werden als Unit-Tests geführt; DOM-/Interaktionsverhalten wird über simulierte
  Events in jsdom geprüft.
- **Konsequenzen:** Geringerer Rüstaufwand und keine Browser-Automatisierungs-Infrastruktur
  nötig; dafür kein automatisierter Nachweis von echtem Browser-Rendering-/Layout-Verhalten.
  Layoutkritisches Verhalten muss diese Lücke ggf. durch gezielte manuelle Prüfung schließen
  oder die Guideline per eigenem ADR erweitern.
- **Alternativen (verworfen):** Playwright verbindlich für jede Änderung, verworfen als
  unverhältnismäßiger Dauer-Rüstaufwand für den aktuellen Qualitätsanspruch.

## Ablagekonvention

Anwendungscode liegt unter `js/` als native ES-Module (ein Modul je Datei, Dateiname in
`camelCase.js`). UI-unabhängige, reine Logik (Geometrie-, Zustandsberechnung ohne DOM-Zugriff)
wird in eigenen Modulen gekapselt (z. B. `js/snap.js`), getrennt von Modulen, die DOM-Aufbau
und -Mutation orchestrieren (z. B. `js/app.js`). Tests liegen unter `tests/`, Node-Tooling für
Tests (`package.json`, Vitest-Konfiguration) ist unabhängig vom Anwendungscode und zieht keine
Bundler-/Transpiler-Pipeline für die Anwendung selbst nach sich (siehe ADR 0001).


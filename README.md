# Zauberstart

Interaktive und druckbare Lernhilfe, um Jugendlichen die Grundlagen von
Magic: The Gathering näherzubringen.

## Funktionen

- Lebenspunktezähler für zwei Personen; Stand und Zugschritt überstehen ein
  Neuladen und verschwinden beim Schließen des Tabs (`sessionStorage`, keine
  Übertragung)
- geführter Zugablauf in zehn Schritten, auch mit Pfeiltasten, Pos1 und Ende
- sechs kompakte Grundregeln
- nachschlagbare Kartenbegriffe mit englischem Kartenwort
- zweitseitige A4-Druckansicht
- responsive Bedienung für Handy und Tablet mit fester Sprungleiste

## Online

Nach erfolgreicher GitHub-Pages-Veröffentlichung:

<https://tschenso.github.io/zauberstart/>

## Entwicklung

Voraussetzung: Node.js 22 oder neuer und pnpm.

```bash
pnpm install
pnpm dev
```

Prüfungen:

```bash
pnpm build
pnpm test
pnpm build:pages
```

`pnpm build` erzeugt den Sites-/Cloudflare-Build. `pnpm build:pages` erzeugt
den statischen Export für GitHub Pages.

## Veröffentlichung

Ein Push auf `main` startet den Workflow
`.github/workflows/pages.yml` und veröffentlicht den Inhalt aus `out/`.

## Hinweise

Die Lernhilfe vereinfacht komplexe Sonderfälle. Kartentext geht allgemeinen
Regeln vor; für Turnierentscheidungen gelten die aktuellen offiziellen Regeln.

Regelstand: am 23.12.2026 mit den Comprehensive Rules vom 06.11.2026 verglichen
(<https://magic.wizards.com/en/rules>). Die geprüften Regelnummern stehen im Test
`tests/rendered-html.test.mjs`. Zusammengefasst sind die offiziell zwölf
Segmente und Hauptphasen eines Zuges: Das Ende des Kampfes steht bei Schritt 8,
das Aufräumsegment bei Schritt 10.

Inoffizielles, kostenloses Fan-Angebot, nicht von Wizards of the Coast erstellt
oder geprüft.

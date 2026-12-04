# Einleitung

Dies ist die Anleitung für das Sunflower-WordPress-Theme.

## Neuerungen

Am 10. April 2026 ist Version 3.0 von Sunflower mit vielen Änderungen erschienen. [Hier findest du eine Liste mit den Neuerungen.](changelog.md#version-30-sunflower26)

Die aktuellsten Neuerungen (Releases) der Version von Sunflower sind bei [github zu finden](https://github.com/verdigado/sunflower/releases).

## Voraussetzungen
* WordPress 7.1
* Sunflower Theme 2.0.x: PHP 7.4 oder 8.2
* Sunflower Theme 2.1, 2.2: PHP 8.2, 8.3
* Sunflower Theme 3.0: PHP 8.2, 8.3, 8.4

## Features
* [Barrierefrei nach WCAG 2.1 AA](accessibility.md)
* eine Musterstartseite erstellt man mit nur einem Knopfdruck
* eigene Terminverwaltung, Kalender können per ics importiert werden
* [Erweiterungen](extensions.md) für Personen und Teams sowie für Kartenmeldungen
* responsives Layout für verschiedene Bildschirmgrößen (Handys, Tablet, Desktops)

## Technik
* basiert auf [Bootstrap 5](https://getbootstrap.com/docs/5.0/getting-started/introduction/)
* Buildprozesse für SCSS, JavaScript und Übersetzungen
* basiert auf [underscores](https://underscores.me/)
* [mehr zur Technik](development.md)

Die Seite /aktuelles wurde mit dem Tool Pa11y auf Barrierefreiheit geprüft.

Testtool: Pa11y CLI

Prüfstandard: WCAG 2.1 AA

Ergebnis: ✔️ Keine Fehler gefunden

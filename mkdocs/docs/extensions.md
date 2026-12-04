# Erweiterungen

Neben dem Theme gibt es zwei Plugins von verdigado, die auf Sunflower abgestimmt sind. Sie sind nicht Teil des Themes und müssen einzeln installiert werden.

| Plugin | Wofür |
|---|---|
| [Sunflower Persons](#sunflower-persons) | Personen und Teams vorstellen, z.B. Vorstand, Fraktion oder Kandidierende |
| [Sunflower Map Points](#sunflower-map-points) | Hinweise auf einer Karte sammeln, z.B. für Mängelmelder oder Beteiligungsaktionen |

Beide setzen WordPress 6.8 und PHP 8.2 voraus.

## Installation

1. Lade das ZIP der aktuellen Version herunter:
    * Sunflower Persons: [github.com/verdigado/sunflower-persons/releases/latest](https://github.com/verdigado/sunflower-persons/releases/latest)
    * Sunflower Map Points: [github.com/verdigado/sunflower-map-points/releases/latest](https://github.com/verdigado/sunflower-map-points/releases/latest)

    Auf der Release-Seite findest Du das ZIP unter *Assets*, z.B. `sunflower-persons-v1.7.3.zip`. Nimm diese Datei, nicht den *Source code*. Das ist der unfertige Quellcode, der sich so nicht installieren lässt.

2. Gehe in WordPress auf `Plugins -> Neues Plugin hinzufügen -> Plugin hochladen`, wähle das ZIP aus und aktiviere das Plugin.

Updates kommen danach wie beim Theme automatisch über WordPress. Damit sie ohne Dein Zutun eingespielt werden, aktiviere unter `Plugins` beim jeweiligen Plugin *Automatische Aktualisierungen aktivieren*.

## Sunflower Persons

Das Plugin legt im Backend den Bereich **Personen** an. Jede Person ist ein eigener Eintrag mit Name, Foto, Kurzbiographie und weiteren Angaben, etwa Amt, Mandat, Wahlkreis, Kontaktdaten und Social-Media-Profilen. Über **Gruppen** fasst Du Personen zusammen, z.B. "Vorstand" oder "Kreistagsfraktion".

Jede Person hat eine eigene Seite unter `/person/name`. Mit *Personen Einzelseite deaktivieren* lässt sich das pro Person abschalten.

### Block "Person(en)"

Mit dem Block **Person(en)** zeigst Du Personen auf einer Seite an. In den Block-Einstellungen wählst Du

* **eine einzelne Person** oder **alle Personen**, eingeschränkt auf bestimmte Gruppen oder Schlagwörter,
* die **Ansicht**: Liste, Raster oder Carousel,
* die **Reihenfolge**: alphabetisch A–Z, Z–A oder zufällig, und wie viele Personen erscheinen,
* welche Angaben zu sehen sind: Telefonnummer (auf Wunsch anklickbar), Amt, Mandat und Biographie,
* die **Bild-Gestaltung**: rund oder quadratisch.

Bei mehreren Gruppen kann der Block über der Liste **Filter-Buttons** anzeigen, mit denen Besucher\*innen nach Gruppe filtern. Im Carousel lassen sich zusätzlich Vor-/Zurück-Buttons, automatisches Weiterblättern mit einstellbarer Zeit und die Startposition einstellen.

## Sunflower Map Points

Das Plugin bringt eine Karte mit Meldeformular. Besucher\*innen klicken auf eine Stelle der Karte und schicken dazu einen Hinweis ab, z.B. "Hier fehlt ein Fahrradständer". Jeder Hinweis wird im Backend unter **Kartenmeldungen** gespeichert und zusätzlich per E-Mail verschickt.

### Block "Leaflet Formular Map"

* **Karteneinstellungen**: Klicke im Editor in die Karte und verschiebe sie an die gewünschte Stelle. Position und Zoomstufe werden übernommen. Die Höhe der Karte stellst Du daneben ein.
* **E-Mail-Empfänger**: Ohne Angabe gehen die Hinweise an die Administrations-Adresse der Website.
* **Themen**: Aus welchen Themen Besucher\*innen im Formular wählen können, z.B. Baum, Bank, Abfalleimer. Die Liste aller Themen pflegst Du unter `Kartenmeldungen -> Einstellungen`, im Block wählst Du aus, welche davon angeboten werden.
* **Marker auf der Karte**: Ob bereits eingegangene Hinweise als Marker erscheinen. Zur Auswahl stehen nur im Backend (Standard), gar nicht, oder im Front- und Backend.

!!! Warning "Hinweise werden ohne Freigabe sichtbar"
    Mit der Einstellung *Front- & Backend* erscheinen eingegangene Hinweise sofort und ohne Prüfung für alle Besucher\*innen auf der Karte, samt dem eingegebenen Text. Name, E-Mail-Adresse und Telefonnummer werden dabei nicht angezeigt. Nutze diese Einstellung nur, wenn Du die Meldungen regelmäßig durchsiehst, und weise im Formularumfeld darauf hin, dass der Hinweistext öffentlich wird.

### Block "Leaflet Hint Counter"

Zeigt an, wie viele Hinweise eingegangen sind. Den Text legst Du selbst fest, mit den Platzhaltern `%COUNT%` für die Anzahl und `%DATE%` für das Datum, z.B. "Seit %DATE% sind %COUNT% Hinweise eingegangen". Trägst Du ein Datum ein, zählt der Block nur Hinweise, die danach eingegangen sind.

### Export

Unter `Kartenmeldungen -> POIs exportieren` lädst Du alle Hinweise als CSV-Datei herunter, z.B. zur Weitergabe an die Verwaltung.

!!! Info "Datenschutz"
    Das Formular speichert Name, E-Mail-Adresse und Telefonnummer der meldenden Person. Ergänze Deine Datenschutzerklärung entsprechend, und lösche Meldungen, die Du nicht mehr brauchst.

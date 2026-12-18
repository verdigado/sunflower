# Blöcke

## Allgemeine WordPress-Blöcke
### Wie lege ich ein vollflächiges Bild an?
- Wähle den Block "Medien > Cover"

### Hero-Cover (vollflächiges Titelbild)

Ein Hero-Cover ist ein großes Titelbild, das den gesamten oberen Bereich der Seite einnimmt. Dafür muss der Cover-Block der **erste Block** im Inhaltsbereich sein.

Es gibt zwei Varianten:

**Variante 1: Sunflower-Hero-Stil**

1. Füge einen Cover-Block als ersten Block auf der Seite ein.
2. Wähle in den Block-Einstellungen unter **Stile** den Stil **Sunflower Hero** aus.
3. Der Seitentitel wird automatisch ausgeblendet, das Cover nimmt die volle Viewport-Höhe ein.
4. Auf dem Desktop erscheint der Text unten links auf dem Bild mit farbigem Hintergrund. Auf Smartphones wird der Text unterhalb des Bildes angezeigt.

**Bild nicht zuschneiden**

Unter **Stile** findest Du beim Sunflower-Hero den Schalter **Bild nicht zuschneiden**.

* **aus** (Standard): Das Bild füllt die volle Bildschirmhöhe und wird an den Rändern zugeschnitten. Auf Smartphones wird es auf einen 350 Pixel hohen Streifen zugeschnitten.
* **an**: Das Bild wird in voller Breite ohne Zuschnitt angezeigt, die Höhe ergibt sich aus seinem Seitenverhältnis. Das gilt auch auf Smartphones.

**Besonderheiten im eckigen Design**

* Das Hero-Bild reicht bis an den Rand des Browserfensters.
* Ohne weitere Einstellung wird das Bild nach unten hin leicht abgedunkelt, damit der Text lesbar bleibt. Wählst Du im Block unter **Overlay** eine eigene Farbe, wird stattdessen diese verwendet. Setzt Du die Deckkraft des Overlays auf 0, entfällt die Abdunkelung ganz.

**Variante 2: Gestyltes Layout**

1. Füge einen Cover-Block als ersten Block auf der Seite ein (beliebiger Stil).
2. Wähle in den Seiteneinstellungen unter **Layout** die Option **gestyltes Layout**.
3. Das Cover rutscht nach oben, der Text bleibt dabei auf dem Bild.

!!! tip "Tipp"
    Variante 1 eignet sich besonders für Startseiten und Landingpages. Variante 2 ist flexibler, da sie mit jedem Cover-Stil funktioniert.

### Wie lege ich eine farbige Fläche unter einen Bereich?
- Gruppiere die jeweiligen Elemente
- Wählen in den Block-Einstellungen die Farbeinstellungen aus

---

## Sunflower Eigenentwicklungen
Das Sunflower Theme liefert spezialisierte Blöcke mit, die im Editor unter der Kategorie **Sunflower** zu finden sind.

### Neueste Beiträge (Sunflower)
Dieser Block zeigt aktuelle Beiträge an. Du kannst steuern, welche Kategorien angezeigt oder ausgeschlossen werden und wie viele Beiträge erscheinen sollen.

#### Raster- vs. Listenansicht
Seit dem Release von 2.1 kannst du die Ansicht beim Sunflower Block umstellen. Dafür musst du nur im Block oben über den Button die Ansicht einstellen. Es ist eine reine gestalterische und geschmackliche Frage, wie du die neusten Beiträge angezeigt haben möchtest. Direkt durch das Umstellen der Einstellung siehst du im Backend, wie die Darstellung aussieht.

<figure markdown="span">
  ![Screenshot von Einstellung der Ansicht Neuste Beiträge (Sunflower) Block](images/neuste-beitraege-ansicht-umstellen.png){ width="" }
  <figcaption>Ansicht umstellen</figcaption>
</figure>

Im Bild ist die Rasteransicht ausgewählt. Links daneben siehst du den Button für die Listenansicht.

#### Einstellungen
<figure markdown="span">
  ![Screenshot von Einstellung des Neuste Beiträge (Sunflower) Blocks](images/neuste-beitraege-einstellungen.png){ width="" }
  <figcaption>Einstellmöglichkeiten für die Neusten Beiträge (Sunflower)</figcaption>
</figure>

Die Einstellungen für den Block siehst du bei der Auswahl des Blocks an der rechten Seite. Wenn du ihn nicht siehst, dann wähle den Block aus und stelle sicher, dass im oberen rechten Abschnitt auch Block (nicht Seite) ausgewählt ist.

**Wichtige Optionen:**

- **Titel**: Überschrift des Bereichs.
- **Archiv-Text**: Text für den Link zur Gesamtübersicht.
- **Kategorien**: Filterung auf bestimmte Kategorien.
- **Anzahl**: Wie viele Beiträge angezeigt werden (Standard: 6).
- **Spalten**: Anzahl der Spalten in der Rasteransicht.

### Nächste Termine (Sunflower)
Dieser Block zeigt anstehende Events aus dem Veranstaltungskalender (`sunflower_event`). Er unterstützt zudem eine automatische Silbentrennung für bessere Lesbarkeit.

#### Raster- vs. Listenansicht
Auch in diesem Block kannst du die Ansicht der nächsten Termine steuern.

<figure markdown="span">
  ![Screenshot von Einstellung der Ansicht der nächsten Termine (Sunflower) Block](images/naechste-termine-einstellung-ansicht.png){ width="" }
  <figcaption>Ansicht umstellen</figcaption>
</figure>

Im Bild ist die Listenansicht ausgewählt. rechts daneben siehst du den Button für die Rasteransicht.

#### Einstellungen
<figure markdown="span">
  ![Screenshot von Einstellung der nächsten Termine (Sunflower) Blocks](images/naechste-termine-einstellung.png){ width="" }
  <figcaption>Einstellmöglichkeiten für die nächste Termine (Sunflower)</figcaption>
</figure>

**Wichtige Optionen:**

- **Titel**: Überschrift des Bereichs.
- **Tags**: Filterung der Termine nach Schlagworten.
- **Anzahl**: Wie viele Termine maximal angezeigt werden.
- **Links**: Unter dem Block können zwei Buttons stehen:
    - **Alle Termine** führt zur Terminseite ohne Filter. Der Button ist voreingestellt und lässt sich abschalten.
    - Ein zweiter Button führt zur Terminseite, gefiltert nach den im Block gewählten Tags. Den Text legst Du selbst fest, z.B. "Alle Termine des Kreisverbands". Ohne eigenen Text heißt er "Alle Termine". Der Button erscheint nur, wenn mindestens ein Tag gewählt ist. Der Filter nach Titel wird dabei nicht übernommen, den gibt es auf der Terminseite nicht.

#### Gefilterte Terminseite verlinken

Die Terminseite lässt sich auch von Hand gefiltert verlinken, z.B. in einem Menü oder Button. Hänge dazu die Tags mit `#` an, mehrere durch Komma getrennt:

```
/termine/#kreisverband
/termine/#kreisverband,ortsverband-nord
```

Angezeigt werden dann alle Termine, die einen der Tags tragen. Anzugeben ist jeweils die *Titelform* des Schlagworts, zu finden unter `Termine -> Schlagwörter` in der gleichnamigen Spalte.

### Accordion / Aufklappelement (Sunflower)
Das Accordion wird verwendet, um große Textmengen kompakt darzustellen. Nutzer können auf die Überschrift klicken, um den Inhalt auszuklappen.

**Einstellungen:**

- **Überschrift**: Der Text, der immer sichtbar ist.
- **Inhalt**: Der Text/Content, der erst nach dem Klick erscheint.

Tipp: WordPress hat mittlerweile einen eigenen Akkordeon-Block. Dieser erlaubt mehr als nur Text im Inhalts-Abschnitt.

### Kontaktformular (Sunflower)
Ein integriertes Formular, das ohne zusätzliche Plugins direkt im Theme funktioniert.

**Konfigurationsmöglichkeiten:**

- **Empfänger-E-Mail**: An welche Adresse die Nachrichten gesendet werden sollen.
- **Pflichtfelder**: Du kannst festlegen, ob E-Mail und Telefonnummer zwingend erforderlich sind. E-Mail ist standardmäßig ein Pflichtfeld.
- **Telefonanzeige**: Optionale Anzeige des Telefonfeldes im Formular.
- **Bestätigung an Absender**: Sendet eine kurze Bestätigung über den erfolgreichen Versand an die Person, die das Formular ausfüllt. (Es werden keine Benutzereingaben in dieser Mail übertragen).
- **Zahlen-Captcha**: Einfache Rechenaufgabe als Spamschutz. Honeypot, Zeitfalle und Rate-Limit bleiben unabhängig davon aktiv.

Die Einstellungen gelten auch auf dem Server: Ein ausgeblendetes Telefonfeld wird nicht verschickt, und Pflichtfelder werden auch dann geprüft, wenn jemand das Formular am Browser vorbei abschickt.

**Mehrere Formulare auf einer Seite:** Du kannst den Block mehrfach auf einer Seite einsetzen, z.B. mit verschiedenen Empfängern. Jedes Formular verwendet dabei seine eigenen Einstellungen. Das gilt für Formulare direkt im Seiteninhalt. In synchronisierten Vorlagen oder Widgets greifen die Standardeinstellungen.

**Hinweis zur Datenverarbeitung:** Unter dem Formular steht ein fester Hinweis mit Link auf die Datenschutzerklärung. Er lässt sich nicht pro Formular ändern; die Hintergründe dazu stehen unter [Datenschutz](privacy.md#kontaktformular).

### Metadaten-Zeile (Sunflower)
Ein kleines Hilfselement, um Informationen mit einem Icon (z.B. Uhrzeit, Ort, Telefon) darzustellen.

**Einstellungen:**

- **Icon**: Auswahl des passenden Symbols (via FontAwesome).
- **Link**: Optionaler Link, der hinter der Zeile liegt.

---

## Weitere Anpassungen

### RSS-Block
Wir haben den RSS Block angepasst. Darüber könntest du Beiträge einer anderen Gliederung z.B. auf deiner Seite mit anzeigen lassen. Dafür nutze einfach den entsprechenden RSS-Link der Seite und füge ihn ein. So kannst du von unterschiedlichen Gliederungen die neuesten News anzeigen lassen und direkt auf deren Seite verlinken.

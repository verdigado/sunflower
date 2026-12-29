# Veranstaltungen / Termine

## Termin manuell anlegen

Termine sind ein eigener Inhaltstyp, ähnlich wie Beiträge und Seiten. Du findest sie im Backend-Menü als extra Menüpunkt *Termine*. Dort kannst Du auf *Erstellen* klicken.

Ein Termin besteht aus einer normalen Überschrift und normalem Inhalt, genauso wie Seiten und Beiträge. Zusätzlich gibt es in der Seitenleiste den Bereich *Termin*. Hier kannst Du folgendes einstellen:

- Start- und ggf. Enddatum, mit Uhrzeit
- ganztägiger Termin oder nicht
- Veranstaltungsort, Straße und Stadt

Außerdem kannst Du eine Markierung auf einer Landkarte [OpenStreetMap](https://www.openstreetmap.de/) setzen. Diese Landkarte wird nach einem Opt-In-Klick durch der\*die Besucher\*innen im Frontend angezeigt.

## Übersichtsseite im Menü einfügen

- Design > Menüs
- Termine > alle anzeigen
- Den obersten Eintrag zum Menü hinzufügen

Wenn Du keine "Termine" siehst, klicke rechts oben auf das Zahnrad und blende Termine ein.

### In der Menüansicht werden keine Termine angezeigt

- Klicke auf *Ansicht anpassen* und
- Setze den Haken bei Termine

### Die Terminseite wird im Frontend nicht gefunden

Wenn die Seite nicht gefunden wird, musst Du die die Permalink-Struktur neu einlesen.
Das kannst Du direkt in den Sunflower-Einstellungen machen unter `Sunflower > Einstellungen > Permalinks`.

Alternativ kannst Du folgendes probieren:

- Einstellungen Permalinks
- Wähle eine beliebige andere Einstellung aus und speichere sie
- Wähle Deine bisherige Einstellung wieder aus und speichere sie
- Fertig, jetzt muss der Link im Menü funktionieren

## Termine über iCal importieren

*Sunflower* kann Termine aus mehreren externen Kalendern per iCal-URL (zB Grüne Kalender aus der Wolke, siehe unten) importieren. Du kannst jeden Kalender importieren, der eine öffentliche URL im iCal-Format anbietet.

Bitte trage diese iCal-URLs in den Sunflower-Einstellungen unter `Sunflower > Termine > URLs der iCal-Kalender` ein. Die Termine werden regelmäßig automatisch synchronisiert/aktualisiert. Solche Termine solltest Du nicht mehr im WordPress-Backend bearbeiten, weil Änderungen wieder überschrieben würden.

Du kannst das Importieren von Termine auch gewollt auslösen (zusätzlich zum automatischen Import alle paar Stunden), indem Du in den Sunflower-Einstellungen auf *Kalender importieren* klickst.

Importiert werden:

- Titel
- Beschreibung
- Start- und Enddatum
- Kategorien (technisch sind das WordPress-Schlagwörter)
- Ort (dazu holt sich *Sunflower* selbstständig Geodaten, siehe unten)
- Auf Wunsch bekommen Termine eines Kalenders eine automatische Kategorie in WordPress zugewiesen. Trage dazu in den Einstellungen nach der KalenderURL einen Strichpunkt ; ein und dann den beliebigen Namen der automatisch zugewiesenenen Kategorie.

### Wolke-Kalender erstellen und importieren

In der grünen Wolke gibt es auch einen Service für grüne Mitglieder und Gliederungen. Unter [wolke.netzbegruenung.de -> Kalender](https://wolke.netzbegruenung.de/apps/calendar/dayGridMonth/now) findest Du Deine eigenen Kalender. Dort kanst Du mehrere Kalender anlegen, zum Beispiel einen nur für die Webseite.

1. Klicke auf *+ Neuer Kalender* und vergebe einen beliebigen Namen, zum Beispiel "GRÜNE TERMINE (OV)".
2. Fahre mit der Maus über den Kalendernamen. Es erscheint ein Stift-Symbol. Klicke darauf, um das Bearbeitungsmenü zu öffnen.
3. Öffne das Untermenü *Link teilen*, indem Du rechts zuerst auf das Plus-Symbol und dann auf die drei Punkte klickst.
4. Klicke anschließend auf *Abonnement-Link kopieren*.
5. Füge diesen Link in den Sunflower-Einstellungen unter `Sunflower > Termine > URLs der iCal-Kalender` ein.

Eine bebilderte Anleitung findest du auch [hier](https://gcms-intern.de/anleitungen/single/termine-anlegen#c892817).

### Kalender im eigenen Netz (z. B. Nextcloud auf demselben Server)

Aus Sicherheitsgründen lädt WordPress keine Adressen aus dem lokalen oder privaten Netz. Dazu gehören `localhost`, `127.0.0.1` und private Adressen wie `10.x.x.x`, `172.16.x.x` bis `172.31.x.x` und `192.168.x.x`. Außerdem sind nur die Ports 80, 443 und 8080 erlaubt. So kann eine Kalender-URL nicht missbraucht werden, um interne Dienste abzufragen.

Läuft Dein Kalender, z. B. eine Nextcloud, auf demselben Server oder im selben internen Netz wie WordPress, schlägt der Import deshalb fehl. In den Sunflower-Einstellungen unter `Sunflower > Termine` steht dann beim Import eine Meldung wie *„Die Kalender-URL zeigt auf eine Adresse im lokalen oder privaten Netz“* oder ein Hinweis auf den nicht erlaubten Port.

Wenn das so gewollt ist, kannst Du den Host des Kalenders in der *wp-config.php* ausdrücklich erlauben:

``define('SUNFLOWER_ICAL_ALLOWED_HOSTS', 'cloud.example.org');``

Mehrere Hosts trennst Du mit Komma, z. B. `'cloud.example.org, 127.0.0.1'`. Einzutragen ist nur der Hostname aus der Kalender-URL, ohne `https://`, Pfad und Port. Für erlaubte Hosts ist jeder Port zulässig. Die Ausnahme gilt nur für den Kalender-Import, alle anderen Anfragen von WordPress bleiben geschützt.

Trage nur Hosts ein, denen Du vertraust: Jeder, der die Kalender-URLs in den Einstellungen ändern kann, kann dann Adressen auf diesen Hosts abrufen lassen.

### Import-Häufigkeit festlegen
Standardmäßig holt sich *Sunflower* alle drei Stunden neue Daten vom externen Kalender. Um diese Zeit zu ändern, kannst Du in der wp-config.php folgendes eintragen:

``define('SUNFLOWER_EVENT_IMPORT_EVERY_N_HOUR', 1);``

wobei die 1 hier im Beispiel für jede Stunde steht.

### Anzahl der zu importierenden Termine festlegen

Standardmäßig holt sich *Sunflower* alle Termine der nächsten sechs Monate vom externen Kalender. Um dies zu ändern, kannst Du in der wp-config.php folgendes eintragen:

``define('SUNFLOWER_EVENT_TIME_RANGE', '3 months');``

Von Haus aus werden vergangene Termine nicht mehr importiert. Um das zu ändern, kannst Du in der wp-config.php folgendes eintragen:

``define('SUNFLOWER_EVENT_TIME_RANGE_BACK', '3 months');``

Dabei kannst Du bspw. folgendes nutzen:

- 4 weeks
- 9 months
- 1 year

### Anzahl der sich wiederholenden Termine beim Import festlegen

Sich wiederholende Termine werden bis längstens in einem Jahr importiert. Du kannst die Höchstzahl der zu
importierenden Termine bei sich wiederholenden Terminen so festlegen:
``define('SUNFLOWER_EVENT_RECURRING_EVENTS', 10);``

### Geokodierung der Veranstaltungsorte

Die Information zum Veranstaltungsort werden über [Nominatim](https://nominatim.openstreetmap.org/ui/) auf einer Landkarte gesucht. Die Geokoordinaten werden lokal gespeichert. Pro Import-Lauf werden höchstens drei neue Orte über Nominatim gesucht, damit die Import-Performance hoch bleibt.

Wird ein Ort mit Straße und Ort beschrieben ist die Genauigkeit sehr hoch. Ein allgemeiner Begriff, wie z.B. "Geschäftsstelle" führt zu einem zufälligen Ergebnis.

Fehlerhafte Geodaten können in den Sunflower-Einstellungen unter `Sunflower > Termine > Korrektur der Marker auf Landkarten von importierten Terminen` korrigiert werden. Sie werden bei allen zukünftigen Import-Läufen mit der selben Ortsbezeichnung wirksam.

### Zoom-Level für importierte Termine festlegen

Importierte Termine haben standardmäßig das Zoom-Level 12. Wenn Du davon abweichen möchtest, trage in der *wp-config.php* bitte die Zeile

``define('SUNFLOWER_EVENT_IMPORTED_ZOOM', 10);``

ein, wobei die *10* das neue Zoomlevel angibt. Die Änderung wird erst beim nächsten Import verwendet, diesen Import kannst Du aber manuell auslösen (wie, siehe oben).

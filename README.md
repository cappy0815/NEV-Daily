# NEV Daily

Handy-Webseite zum Trainingsplan des Neusser EV.

- **Jetzt auf dem Eis:** wer gerade die Eisfläche belegt, wer im Off-Ice-Raum ist und wer als Nächstes aufs Eis geht.
- **Heute:** Tagesplan der Halle, chronologisch, mit Blättern auf andere Tage. Optional alle Termine inkl. Auswärtsspiele und externer Eiszeiten.
- **Mannschaft:** Team wählen (wird im Browser gemerkt) und alle Termine der Woche Mo–So sehen, mit Blättern auf andere Wochen.

## Datenquelle

Google Sheet „NEV Trainingsplan“, ein Tabellenblatt pro Monat mit dem Namen `<Monat> <Jahr>` (z. B. `November 2026`).
Die Seite liest die Blätter über die öffentliche HTML-Ansicht von Google (`htmlview`). Die Liste der Blätter (Name → gid) kommt aus der Übersicht der Arbeitsmappe; dort stehen nur sichtbare Blätter – ein ausgeblendetes Monatsblatt gilt als „noch nicht online“. Voraussetzung: Das Sheet ist für „Jeder mit dem Link“ lesbar.

**Durchgestrichen = fällt aus.** Die HTML-Ansicht enthält die Formatierung; durchgestrichene Zeilen einer Zelle werden zeilengenau als ausgefallen markiert (in der Liste durchgestrichen mit „fällt aus“) und zählen für „Jetzt auf dem Eis“, „Nächste NEV-Eiszeit“ und die Eisaufbereitung nicht.

Wird ein Monatsblatt noch nicht gefunden, zeigt die Seite „Plan … noch nicht online“.

**Halle geschlossen.** Steht an einem Tag in irgendeiner Spalte „Halle geschlossen“, gilt die Halle den ganzen Tag als zu: Die Jetzt-Karte zeigt „Halle geschlossen“, im Tagesplan und in der Wochenansicht steht ein entsprechender Hinweis, und der Belegungsplan Stadt (NSK, öffentlicher Lauf, Schule) sowie die Eisaufbereitung werden für diesen Tag nicht angezeigt.

Erkannte Zellformate:

| Zelle | Bedeutung |
|---|---|
| `17.35 - 18.30 K2` oder `15.00 - 16.15` + Zeile `K3/K4/K5` | Eiszeit in Neuss, Kabine(n) |
| `18.45 - 19.30 Off-Ice A` | Off-Ice, Raum A (B, AB) |
| `18.15 - 19.15` + Zeile `Eissporthalle Moers` | Eiszeit extern |
| `LS 15.00 - …` / `TW 11.30 - …` | Laufschule / Torwart-Training |
| `H 20.00` + Gegner | Heimspiel |
| `A 18.00` + Gegner | Auswärtsspiel |
| `H 20.30 @ Moers` / `A 12.45` + `@ Ratingen` | Spielort extern |

Spiele haben im Plan nur eine Anfangszeit. Für die Anzeige „Halle belegt“ wird eine Dauer von 150 Minuten angenommen (`GAME_DURATION_MIN` in `app.js`).

## Dateien

- `index.html`, `style.css`, `app.js` – die Seite, ohne Build-Schritt und ohne externe Bibliotheken
- `manifest.webmanifest`, `assets/` – Logo und Icons, damit die Seite als App auf den Startbildschirm gelegt werden kann

## Veröffentlichen (GitHub Pages)

Settings → Pages → Source „Deploy from a branch“ → Branch `main`, Ordner `/ (root)`.
Erreichbar unter https://cappy0815.github.io/NEV-Daily/ – andere Schreibweisen (z. B. `/nev-daily`) leitet die `404.html` im Repo `cappy0815.github.io` weiter.

## Belegungsplan Stadt

Steht laut Trainingsplan kein NEV-Team auf dem Eis, zeigt die Seite die Belegung aus dem Blatt „Belegungsplan Stadt“ (NSK, öffentlicher Lauf, Schule/Kindergarten). Das Blatt ist ein Wochenplan im Viertelstunden-Raster; verbundene Zellen sind die Belegungsblöcke, Ziffern in Klammern verweisen auf die Fußnoten darunter. Es wird über `htmlview` geladen, weil nur dort die verbundenen Zellen enthalten sind. NEV-Blöcke aus diesem Plan zählen nur, wenn im Trainingsplan zur selben Zeit nichts steht.

Logo und Farben: Neusser EV (neusserev.de).

## Neue Version veröffentlichen

GitHub Pages liefert alle Dateien mit `Cache-Control: max-age=600` aus; Handys nehmen `app.js` und `style.css` dann bis zu 10 Minuten aus dem Cache, auch beim Neuladen.
Deshalb bei jeder Änderung in `index.html` die Versionsnummer erhöhen (drei Stellen: `style.css?v=…`, `app.js?v=…` und die Anzeige „Version …“ im Footer).

## Sonderpläne der Stadt

`ausnahmen-stadt.json` enthält Tage, an denen die Stadt vom Wochenplan abweicht (z. B. Weihnachten/Neujahr, Schulferien). An diesen Tagen ersetzt die Liste den „Belegungsplan Stadt“ komplett. Format je Tag: `{ "von": "HH:MM", "bis": "HH:MM", "label": "NSK" | "Öffentl." | "Öffentl. Disco" | "NSK Laufschule" | "NEV" | "Schule" }`. Die Jetzt-Karte zeigt dann „laut Sonderplan der Stadt (Stand …)“, der Tagesplan das Kennzeichen „Sonderplan Stadt“. „Halle geschlossen“ im Trainingsplan hat Vorrang.

## Geschäftsstelle (GS)

- **Anzeige:** NEV Daily liest das Blatt „Geschäftsstelle“ im Trainingsplan (Spalten ID | Datum TT.MM.JJJJ | von | bis | Initialen | eingetragen am). Ist die GS gerade geöffnet, erscheint über der Jetzt-Karte ein grüner Hinweis; ein Eintrag für später am Tag wird ebenfalls angezeigt. Im Tagesplan steht die GS als grüne Karte, in jeder Ansicht und unabhängig von den Filtern.
- **Eintragen/Löschen:** `gs.html` (GS-Knopf oben in NEV Daily). Ein gemeinsames Passwort für alle.
- **Speichern:** `apps-script/Code.gs`, ein Google Apps Script, gebunden an den Trainingsplan und als Web-App bereitgestellt. Es prüft das Passwort serverseitig; das Passwort steht nicht im Code, sondern in den Script-Eigenschaften (`GS_PASSWORT`). Die Web-App-URL steht in `gs.html` (`GS_URL`).

Einrichtung des Scripts: Trainingsplan → Erweiterungen → Apps Script → Inhalt von `apps-script/Code.gs` einfügen → Projekteinstellungen → Script-Eigenschaft `GS_PASSWORT` anlegen → Bereitstellen → Neue Bereitstellung → Web-App, „Ausführen als: Ich“, „Zugriff: Jeder“ → URL in `gs.html` eintragen.

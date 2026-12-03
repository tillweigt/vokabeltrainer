# Lerntrainer als mobile Website (iPhone) – Projektplan

Dieses Dokument fasst ein Vorgespräch zusammen. Es dient als Grundlage, um die App mit Claude Code zuerst im Detail zu planen und dann in kleinen Schritten umzusetzen. Bitte nicht alles auf einmal bauen, sondern Phase für Phase (siehe Abschnitt 13 „Umsetzung in Etappen“). **Zuerst Abschnitt 0 (Arbeitsweise) und Abschnitt 4 (Setup) lesen.**

---

## Stand: Ansehen pro Liste (festgelegt am 22.11.2026)

Ergänzt die Abschnitte „Stand: …“ darunter. Bei Widersprüchen gilt dieser Abschnitt.

- Unter jeder Liste links neben dem Testknopf: **„📖 Ansehen“**. Nicht für die Super-Liste.
- Zeigt **alle Vokabeln mit Übersetzung** als Liste zum Scrollen, zwei Spalten: Englisch (mit den Varianten aus `auch`) links, Deutsch rechts. Reihenfolge wie im Buch. Lange Einträge brechen um, seitlich wird nie gescrollt.
- **Antippen einer Zeile** liest das Englische vor (die eigene Lösung `en`).
- **„Englisch verdecken“** oben rechts verdeckt die englische Spalte, weil die App Deutsch → Englisch fragt. Der erste Tipp deckt eine Zeile auf, der zweite liest vor. Beim Öffnen ist immer alles zu sehen.
- **Zurück:** „‹ Listen“ oben links bleibt beim Scrollen stehen, am Ende der Liste steht „Zur Übersicht“. Beides führt an die Stelle der Startseite zurück, von der man kam. Wischen vom Rand führt nicht zurück (wie in der Abfrage).
- **Es wird nichts gespeichert:** keine Sterne, kein Verlauf, kein Protokoll. Kein Lernstand (●●○) in der Liste.

---

## Stand: Test pro Liste (festgelegt am 22.11.2026)

Ergänzt die Abschnitte „Stand: …“ darunter. Bei Widersprüchen gilt dieser Abschnitt.

- Unter jeder Liste auf der Startseite steht ein kleiner Knopf **„📝 Alle 58 testen“**, dazu das letzte Ergebnis („Letzter Test: 49 von 58 richtig am 22.11.“). Nicht für die Super-Liste.
- Ein Test fragt **alle** Vokabeln der Liste, auch schon geschaffte, gemischt und **genau einmal**. Oben „Karte 3 von 58“, keine Punkte. Rückmeldung nach jeder Antwort wie sonst.
- **Zählt:** Verlauf, Sterne (gleiche Formel) und Protokoll mit `modus: "test"`. **Zählt nicht:** Punkte ●○○ und 🏆-Runden der Liste.
- **Ende:** „49 von 58 richtig“, verdiente Sterne, **„Fehler nochmal“** (nur die falschen Vokabeln, wieder genau einmal; erscheint nur bei Fehlern) und „Zur Übersicht“. Keine Liste der Fehler.
- „Fehler nochmal“ zählt für Verlauf und Sterne, ändert aber das gemerkte Ergebnis nicht.
- **Unterbrechen:** Test und „Fehler nochmal“ werden pro Liste gespeichert und fortgesetzt („📝 Test fortsetzen (12 von 58)“). Vokabeln, die es nach einem Update nicht mehr gibt, werden übersprungen. Das Ergebnis steht sofort nach der letzten Antwort fest.
- **Neu starten** (ergänzt am 3.12.2026): Bei einem angefangenen Test oder „Fehler nochmal“ steht unter den beiden Knöpfen der Liste „↺ Test neu starten“. Nach der Rückfrage („Angefangenen Test (12 von 58) verwerfen und neu anfangen?“ mit „Ja“ und „Abbrechen“) beginnt sofort ein neuer Test mit allen Vokabeln. Das letzte Ergebnis bleibt stehen; die schon gegebenen Antworten zählen weiter für Verlauf und Sterne.
- Ein Test verwirft die angefangene Portion der Super-Liste nicht.
- Speicher: `vokabeltrainer:v1:<liste>:test` und `…:testergebnis`, unabhängig von `durchlauf`, Teil der Sicherung.
- **Auswertung:** Antworten aus dem Test zählen überall mit, nur nicht als Auswahl der Super-Liste („App überprüfen“).

**Liste Unit 1 – Teil 3:** `they` = „sie (Pl.)“ und `their` = „ihr/-e (Pl.)“, abweichend von der Tafel im Buch. Sonst wäre die Frage dieselbe wie bei `she` und `her`, und es gälte immer beides. `you` und `your` sind je ein Eintrag mit zwei Bedeutungen.

---

## Stand: Mehrdeutigkeit über Listen und Varianten (festgelegt am 11.11.2026)

Ergänzt und ändert die Abschnitte „Stand: …“ darunter (vor allem „Verlauf und Super-Liste“ und „MVP“). Bei Widersprüchen gilt dieser Abschnitt.

**Varianten aus dem Buch (`auch`)**
- Neues optionales Feld `auch` pro Vokabel: weitere richtige Schreibweisen. Beispiele: „there's (= there is)“ → `{ "en": "there's", "auch": ["there is"], "de": ["es gibt"] }`, „to listen (to)“ → `"en": "to listen to"` mit `"auch": ["to listen"]`.
- Die Vokabel bleibt `en`: Verlauf, Punkte und Sterne hängen daran, 🔊 liest `en`.

**Mehrdeutigkeit über alle Listen eines Fachs**
- Richtig ist jede Lösung (samt ihrer `auch`-Varianten) aus **allen Listen desselben Fachs**, deren deutsche Bedeutungen sich mit denen der Frage überschneiden (exakter Vergleich der `de`-Einträge wie bisher). Beispiel: „klein“ → `little` (Unit 1) oder `small` (Unit 1 – Teil 2). Listen anderer Fächer zählen nicht.
- Gilt in **beiden Modi** (einzelne Liste und Super-Liste), damit dieselbe Frage überall gleich bewertet wird.
- Reihenfolge der erlaubten Antworten: eigene Lösung, eigene `auch`, Alternativen aus derselben Liste, dann aus anderen Listen. Ohne Doppelte, verglichen nach `normalize` (`I’m` = `I'm`).
- Sterne, Punkte und Verlauf zählen für die **gefragte** Vokabel, nicht für die getippte.
- Umsetzung: `buildCards(list, allLists)` in `js/logic.js`. App und Auswertung übergeben alle Listen, die Regel „gleiches Fach“ steckt in `buildCards`.

**Rückmeldung**
- Nur eine Lösung muss getippt werden. Nach einer **richtigen** Antwort steht zusätzlich „Auch richtig: …“ mit den übrigen gültigen Lösungen (ohne die getippte). Nach einer **falschen** wie bisher „Richtig wäre: …“ und „Auch richtig: …“. Das gilt für jede Karte mit mehreren Lösungen, auch innerhalb einer Liste („Ich heiße …“).

**Auswertung**
- Bewertet wie die App (dieselbe Funktion `buildCards` mit allen Listen).
- Neue Fehlerart **„jetzt richtig“**, als erste geprüft: Die Antwort war damals falsch, ist nach den heutigen Listen aber richtig (z. B. „small“ auf „klein“, bevor Unit 1 – Teil 2 dazukam). Sie zählt nicht zur lockeren Bewertung und nicht für „Nochmal ansehen“.
- Verwechslungen erkennen auch die `auch`-Varianten anderer Vokabeln.
- Alte Protokolleinträge bleiben, wie sie sind: `richtig` zeigt, wie die App damals bewertet hat.

**Tests:** Unit-Tests für `buildCards` (Reihenfolge, `auch`, andere Fächer, keine Doppelten), Vitest für Katalog und Fehlerarten, E2E mit zwei Englisch-Listen und einer Liste aus einem anderen Fach (Fixture `two_lists`).

---

## Stand: Auswertung (festgelegt und umgesetzt am 3.11.2026)

Eigene Seite für Till in `auswertung/`, veröffentlicht unter `/vokabeltrainer/auswertung/`. Zweck: im Browser am Computer sehen, wann und wie lange geübt wird, wie gut die Vokabeln sitzen und wie sich die Sterne verhalten, dazu Hinweise, ob App und Listen passen.

**Technik:** TypeScript, React, Vite, Plotly (eigene kleine React-Hülle); Tests mit Vitest, Levenshtein zusätzlich gegen das Paket `fastest-levenshtein` (nur für Tests). Reine Logik in `src/analysis/`, Oberfläche in `src/components/`. Die Funktionen der App (`normalize`, `buildCards`, `starsFor`, `weight`, `parseBackup`, …) kommen typisiert über `src/analysis/app-logic.ts` aus `js/logic.js`. Die Vokabellisten werden beim Bauen eingepackt. GitHub Actions testet, baut und veröffentlicht App und Auswertung nach jedem Push auf `main`. Die App selbst bleibt ohne npm und Build-Schritt.

**Daten:** Die Sicherungsdateien werden auf der Seite ausgewählt, nur im Browser gelesen und zusammengeführt: Protokoll ohne Doppelte (über `art`, `zeit`, `liste`, `vokabel`), nach Zeit sortiert; Verlauf und Sterne aus der neuesten Datei. Echte Sicherungsdateien stehen in der `.gitignore`.

- **Datenprüfung:** Protokoll nachspielen und mit dem Verlauf der neuesten Datei vergleichen, Summe der Sterne (nachgetragene Antworten mit `starsFor` nachgerechnet) mit dem Kontostand. Bei Abweichung oben eine Warnung. Wegen der Überlappung schadet eine einzelne fehlende Datei nicht, erst zwei hintereinander.
- **Nutzung** (nur echte Antworten):
  - Zeitstrahl der 14 Tage bis zur letzten Antwort: eine Zeile pro Tag (auch ohne Übung), waagerecht die Uhrzeit, ein Balken pro Einheit mit Dauer, Antworten und davon richtig.
  - Eine Einheit endet nach mehr als 10 Minuten ohne Antwort. Dauer = erste bis letzte Antwort plus eine typische Antwortzeit (Median der Abstände in Einheiten, anfangs 15 s).
  - Durchschnitte über die ganze Zeit: Übungstage pro Woche, Minuten pro Woche, Minuten pro Übungstag, Länge einer Einheit (unter einer Woche nicht hochgerechnet). Dazu Minuten pro Woche (Montag bis Sonntag) als Balken.
- **Können pro Vokabel:** `(R + 1) / (n + 2)` über die letzten 5 Antworten (= 1 − Gewicht der Super-Liste), nachgetragene zählen mit. Stufen: sitzt (ab 80 %), meistens (60–80 %), wackelt (40–60 %), noch nicht (unter 40 %), nie gefragt; ganzzahlig verglichen, damit Grenzfälle stimmen.
  - gestapelter Balken pro Liste und für alle Vokabeln, Verteilung im Zeitverlauf (Stand am Ende jedes Tages), Tabelle aller Vokabeln mit „zuletzt gefragt“
- **Fehlerarten** (nur Antworten mit `getippt`), eingeordnet nach der ersten Stufe, bei der die Antwort passt:
  1. Kleinigkeit: Groß- und Kleinschreibung, Satzzeichen
  2. Kurzform: feste Tabelle (`here's` ↔ `here is`), `'s` nur aus der Tabelle (wegen Besitz-s)
  3. „to“ fehlt oder ist zu viel
  4. Verwechslung: Lösung einer anderen Vokabel (vor Tippfehler geprüft: `bad` statt `bed` ist ein anderes Wort)
  5. Tippfehler: Levenshtein-Distanz bis 1 bei Lösungen bis 4 Zeichen, sonst bis 2; bis 2 Zeichen gar nicht (`he` → `me`)
  6. falsch
  - Dazu der Anteil der Fehler, die bei lockerer Bewertung (1–3) richtig gewesen wären, und Problemvokabeln (noch nicht, wackelt) mit den zuletzt getippten Antworten.
- **Nochmal ansehen:** Vokabeln mit mindestens 2 Fehlern der Stufen 1–3, die mindestens die Hälfte ihrer Fehler ausmachen: weitere Lösung erlauben oder Bewertung lockern? Verwechslungen: Ist die deutsche Frage eindeutig? In der App bleibt „fast richtig“ falsch.
- **App überprüfen:** Antworten bis zum ersten „sitzt“ und Rückfälle danach; Auswahl der Super-Liste pro Stufe im Vergleich zu reinem Zufall (Faktor über 1 = öfter).
- **Sterne:** Kontostand im Zeitverlauf mit 🏆-Boni und Einlösungen, verdient pro Woche, Sterne pro Übungsminute und pro richtiger Antwort.
- Nicht dabei: Öffnen und Schließen der App.

---

## Vorgemerkt für später (Stand: 3.11.2026)

Noch nicht umsetzen, erst wenn Till es ansagt. Bis dahin gelten die Regeln aus CLAUDE.md unverändert (für die App: keine Frameworks, kein Build-Schritt, keine npm-Pakete).

**1. App auf TypeScript und React umstellen**
- Ziel: Till lernt TypeScript im Detail, als universelle Ergänzung zu Python (Web, Apps, Desktop, Server). Swift, Dart und Kotlin sind verworfen, weil sie außerhalb des App Stores wenig bringen. Der Einstieg ist mit der Auswertung gemacht (siehe „Stand: Auswertung“).
- Weg: zuerst `js/logic.js` nach TypeScript übertragen, mit den bestehenden Unit- und E2E-Tests als Sicherheitsnetz. Danach die Oberfläche in React.
- Offen:
  - Lernmodus: Till schreibt selbst mit Coaching, oder Claude baut und Till liest mit (Empfehlung: Coaching).
  - React fürs Web oder gleich React Native mit Expo (eine Codebasis für Web und App)? Bei React fürs Web bleibt beim späteren Wechsel zur App die Logik, die Oberfläche wird neu geschrieben.
  - Die iOS-Eigenheiten der Tastatur (Fokus) müssen auch in React gelten.

**2. App im App Store** (danach)
- Ziel: lernen, wie man Apps über den Store anbietet. Weg: React Native mit Expo, also dieselbe Sprache.
- Kosten: Apple Developer Program 99 € pro Jahr. Bei einer kostenlosen App keine Provision.
- Ablauf: Simulator und eigenes iPhone (kostenlos) → TestFlight intern → TestFlight extern (erste Prüfung durch Apple) → eventuell öffentlich im Store. Die Store-Schritte macht Till selbst, Claude coacht.
- Zu beachten:
  - Die Vokabellisten stammen aus dem Schulbuch. In einer öffentlichen App ist das heikel (Richtlinie 5.2). Öffentlich bräuchte es eigene Listen der Nutzer.
  - Als Einzelperson steht Tills Name als Anbieter im Store.
  - Die App hat einen eigenen Speicher. Die Daten ziehen über die Sicherungsdatei um.
- Offen: öffentlich oder nur TestFlight für die Familie? Android auch? Ab wann ist das MacBook da?

---

## Stand: Antwortprotokoll (festgelegt am 31.10.2026)

Zweck: Auswertung durch Till (z. B. mit Python am Mac). Die App selbst nutzt das Protokoll nicht.

**Format:** eine Liste von Einträgen unter dem Speicherschlüssel `vokabeltrainer:v1:protokoll`, Teil jeder Sicherungsdatei. Alle Felder stehen immer da, Unbekanntes ist `null`.

| Feld | Inhalt |
|---|---|
| `art` | `"antwort"` (jede Antwort, Liste und Super-Liste), `"runde"` (Liste komplett geschafft, 🏆), `"einloesung"` (Sterne eingelöst) |
| `zeit` | sekundengenau mit Zeitzone, z. B. `"2026-10-31T18:32:05+01:00"` |
| `liste` | z. B. `"en-unit-1"` (bei Einlösung `null`) |
| `vokabel` | englisches Wort, z. B. `"friend"` (bei Runde und Einlösung `null`) |
| `frage` | angezeigte Frage, z. B. `"Freund / Freundin"` (bei Runde und Einlösung `null`) |
| `getippt` | eingetippte Antwort, immer (bei Runde und Einlösung `null`) |
| `richtig` | `true` / `false` (bei Runde und Einlösung `null`) |
| `modus` | `"liste"` / `"super"` / `"test"` (seit 22.11.2026; bei Einlösung `null`) |
| `sterne` | Änderung des Kontostands: Antwort `+7` bzw. `0`, Runde `+29` (Bonus), Einlösung `-20`. Summe über die Zeit = Kontostand. |
| `nachgetragen` | `true` nur bei den einmalig nachgetragenen Altdaten, sonst `false` |

**Erweiterung:** Neue Felder dürfen später dazukommen (ältere Einträge haben sie dann nicht). Bestehende Felder werden nie umbenannt oder umgedeutet.

**Aufbewahrung auf dem Gerät**
- Nach jeder erfolgreichen Sicherung werden die Einträge gelöscht, die schon in der **vorletzten** Sicherung standen. Die Dateien überlappen sich also; Doppelte werden bei der Auswertung über `art`, `zeit`, `liste`, `vokabel` entfernt. **Alte Sicherungsdateien behalten.** Die Grenze dafür gehört zum Gerät und ist nicht Teil der Sicherung.
- Obergrenze **5.000 Einträge**, die ältesten fallen weg. Im Eltern-Bereich steht „Im Protokoll: N Einträge“, ab 4.000 orange.

**Nachtragen der Altdaten** (einmalig beim ersten Start nach dem Update)
- Aus jedem `R`/`F` im bisherigen Verlauf wird ein Eintrag `art: "antwort"` mit `richtig` aus R/F und `frage` aus der heutigen Liste. `getippt`, `modus` und `sterne` sind `null`, `nachgetragen` ist `true`.
- Zeitpunkt fest **31.10.2026 ab 10:00:00 (+01:00)**, sekundenweise hochgezählt, die Reihenfolge pro Vokabel bleibt erhalten. (Laut Till wurde vorher nur an diesem Tag geübt.)

**Nicht gespeichert:** Antwortzeit, Antippen von 🔊, Geräte-Kennung.

**Tests:** Unit-Tests für das Erzeugen der Einträge, das Nachtragen, die Obergrenze und das Löschen mit Überlappung; E2E-Tests für Einträge aus Liste, Super-Liste, Runde und Einlösung sowie für das Protokoll in der Sicherungsdatei.

---

## Stand: Datensicherung (festgelegt am 31.10.2026)

Stufe 1: Sicherung von Hand. Stufe 2 (später): automatisches Hochladen nach Google Drive über ein Apps-Script, im selben Dateiformat.

**Versteckter Eltern-Bereich**
- Zugang: **5× schnell** (innerhalb von 3 Sekunden) auf die Überschrift „Vokabeltrainer“ tippen. Ohne PIN.
- Der Bereich klappt unten auf der Startseite auf. Er hat einen Knopf „Schließen“ und ist beim nächsten Öffnen der App wieder zu.
- Inhalt: „Letzte Sicherung: vor X Tagen“ (bzw. „noch nie“, ab 7 Tagen orange), „💾 Daten sichern“, „Daten wiederherstellen“.

**Sichern**
- Eine Datei `vokabeltrainer-JJJJ-MM-TT-HHMM.json` (mit Uhrzeit, damit mehrere Sicherungen am Tag eindeutig sind und die neueste beim Sortieren unten steht) mit allen Daten der App aus dem Speicher (Punkte, Runden, Verlauf, Sterne, Einlösungen, angefangene Portion) plus `app`, `version` und `exportiert`. Kein Name in Datei oder Code.
- Über das iPhone-Teilen-Menü → „In Dateien sichern“ → ein geteilter Ordner in Tills iCloud Drive (Familienfreigabe, Schreibrecht). Ohne Teilen-Funktion (z. B. am Rechner) wird die Datei heruntergeladen.
- Das Datum der letzten Sicherung wird gespeichert, sobald das Teilen-Menü erfolgreich abgeschlossen wurde (Abbrechen zählt nicht). Es gehört zum Gerät und ist nicht Teil der Sicherung.

**Wiederherstellen**
- Über die Dateiauswahl des iPhones eine Sicherung auswählen. Automatisch „die neueste Datei“ geht nicht, weil eine Website nicht selbst in Ordner schauen darf.
- Prüfung: Stammt die Datei nicht vom Vokabeltrainer oder hat sie eine unbekannte Version, erscheint „Das ist keine Sicherung vom Vokabeltrainer.“, und es passiert nichts.
- Rückfrage mit Vergleich: „Sicherung vom 24.10. einspielen? In der Sicherung: 128 ⭐ · jetzt auf dem Gerät: 213 ⭐. Der Stand auf diesem Gerät wird ersetzt.“ mit „Ja, einspielen“ und „Abbrechen“.
- Bei „Ja“ wird der **gesamte** Stand der App ersetzt (nicht zusammengeführt), danach lädt die Startseite neu.

**Tests:** Unit-Tests für das Zusammenstellen und Prüfen der Datei, E2E-Tests für den Geheimzugang, Sichern (mit Attrappe für das Teilen-Menü) und Wiederherstellen (mit Testdatei, falscher Datei und Abbrechen).

---

## Stand: Vorlesen (festgelegt am 30.10.2026)

- Knopf „🔊 Anhören“ in der Rückmeldung, **erst nach dem Prüfen** (vorher würde er die Lösung verraten), bei richtigen und falschen Antworten.
- **Nur auf Knopfdruck**, nie automatisch. Return bleibt „Weiter“.
- Läuft noch eine Ausgabe, wird sie abgebrochen und die neue startet nach 150 ms (Safari verschluckt sie sonst, WebKit-Fehler 191745). Läuft nichts, startet sie sofort im Tipp, weil iOS sie nur dort erlaubt.
- **Britisches Englisch** (`en-GB`) über die eingebaute Sprachausgabe des Geräts (Web Speech API): keine Bibliothek, keine Audiodateien, funktioniert offline.
- Vorgelesen wird immer die eigentliche Lösung der Karte, auch wenn eine erlaubte Alternative getippt wurde. Platzhalter „…“ werden vorher entfernt.
- Der Knopf nimmt dem Eingabefeld nicht den Fokus, die Tastatur bleibt offen.

---

## Stand: Sterne (festgelegt am 30.10.2026)

Ergänzt und ändert die Abschnitte „Stand: …“ darunter. Bei Widersprüchen gilt dieser Abschnitt.

**Sterne verdienen**
- Jede richtige Antwort bringt Sterne, in Liste und Super-Liste gleich: **⌈8 · 2^(−k/3)⌉**. k = Anzahl der bisherigen richtigen Antworten dieser Vokabel (`R` im Verlauf vor dieser Antwort). Ergibt 8, 7, 6, 4, 4, 3, 2, 2, 2, 1, 1 …: Alle 3 richtigen Antworten halbiert sich der Wert, durch das Aufrunden bleibt es bei mindestens 1.
- Falsche Antwort: 0 Sterne, es wird nichts abgezogen. Fehler verändern den Wert nicht, deshalb lässt sich das nicht austricksen.
- Mehrdeutigkeit: Die abgefragte Vokabel bekommt die Sterne.
- **🏆-Bonus:** Wird eine Liste komplett geschafft, gibt es +1 ⭐ pro Vokabel der Liste (auch wenn eine schon früher komplett geschaffte Liste nachträglich als Runde gezählt wird).
- **Start bei 0 ⭐**, keine rückwirkende Gutschrift. Der bisherige Verlauf zählt aber für k.

**Anzeige**
- Abfrage: `⭐ 3` neben der Frage (Wert der aktuellen Vokabel), nach einer richtigen Antwort „Richtig! +3 ⭐“. Der Kontostand steht oben in der Kopfzeile.
- Ende einer Portion der Super-Liste: „4 von 5 richtig · +23 ⭐“. Bei „Liste geschafft!“: „+29 ⭐ Bonus“.

**Kontostand und Einlösen**
- Startseite ganz oben: „⭐ 128 Sterne“, Zahlenfeld und Knopf „Einlösen“, darunter die letzten 3 Einlösungen mit Datum.
- Kontostand = verdient − eingelöst, getrennt gespeichert (nicht aus dem Verlauf berechnet), damit Korrekturen an Listen keine Sterne löschen.
- Einlösen: ganze Zahl von 1 bis zum Kontostand, Zahlentastatur, Rückfrage auf der Seite („20 ⭐ wirklich einlösen?“ mit „Ja“ und „Abbrechen“).
- Die Belohnung selbst gibt es im echten Leben. Die Sterne liegen nur auf dem Gerät: Gehen die Daten verloren, sind die Sterne weg.

**Super-Liste (Änderung)**
- Eine Portion hat **5** statt 10 Karten.
- Eine angefangene Portion wird gespeichert und fortgesetzt (App geschlossen, Akku leer, Pause, zurück zur Startseite). Der Knopf zeigt dann „weiter bei Karte 4 von 5“.
- Sie wird verworfen, sobald in einer normalen Liste **geantwortet** wird (Öffnen allein reicht nicht). Fehlt eine gespeicherte Vokabel nach einem Update, wird sie übersprungen. Bleibt nichts übrig, wird neu gezogen.

**Tests:** Unit-Tests für die Formel, den Kontostand und das Speichern der Portion, E2E-Tests für 5er-Portion, Sterne und Einlösen.

---

## Stand: Verlauf und Super-Liste (festgelegt am 29.10.2026)

Ergänzt und ändert den Abschnitt „Stand: MVP“ darunter. Bei Widersprüchen gilt dieser Abschnitt.

**Einzelne Listen (Änderung)**
- Jede offene Vokabel kommt pro Durchgang **genau einmal**, egal ob richtig oder falsch. Danach wird neu gemischt (einfach zufällig). Die Wiederholung „falsche Karte 3 Karten später“ entfällt.
- Unverändert: 3× richtig = geschafft, Fehler setzen nichts zurück, nach allen ●●● 🏆 +1 und neue Runde, Stufen-Anzeige.

**Verlauf pro Vokabel (neu)**
- Jede Antwort wird als `R` oder `F` angehängt, aus einzelnen Listen **und** der Super-Liste.
- Dauerhaft: bleibt nach „Liste geschafft!“ und beim Erhöhen von `durchlauf` erhalten. Nur intern, keine Anzeige.
- Beginnt mit dem Update leer. Neues `en` → neuer Verlauf.

**Super-Liste „Alle Englisch-Vokabeln“ (neu)**
- Ganz oben auf der Startseite: „🔀 Alle Englisch-Vokabeln · N Vokabeln aus M Listen · immer 10 Karten“.
- Enthält alle Vokabeln aller Englisch-Listen, auch geschaffte und nie geübte.
- Portion mit **10 verschiedenen** Vokabeln (bei weniger Vokabeln: alle).
- **Gewicht** = `(F + 1) / (n + 2)` über die **letzten 5** Antworten des Verlaufs (nie gefragt → 1/2). Gezogen wird zufällig proportional zum Gewicht, neu bei jeder Portion.
- Mehrdeutigkeit damals nur innerhalb der eigenen Liste. Seit 11.11.2026 über alle Listen des Fachs, siehe „Stand: Mehrdeutigkeit über Listen und Varianten“.
- Oben „Karte 3 von 10“, keine Punkte. Ende: „7 von 10 richtig“ mit „Weiter üben“ und „Zur Übersicht“.
- Antworten gehen **nur in den Verlauf**, nicht in Punkte oder Runden der Listen.

**Tests:** Unit-Tests für `js/logic.js` mit `node --test` (`make unit`), E2E wie bisher (`make e2e`), beides mit `make test`.

**Geparkt:** Test-Modus mit mehreren ausgewählten Listen, Anzeige des Verlaufs. (Mehrdeutigkeit über Listen hinweg ist seit 11.11.2026 umgesetzt, siehe oben.)

---

## Stand: MVP (festgelegt am 27.10.2026)

Für die erste Live-Version gilt Folgendes. Wo es dem Rest des Dokuments widerspricht, hat dieser Abschnitt Vorrang.

- **Ziel:** so schnell wie möglich live. Refactoring und Unit-Tests kommen danach.
- **Hauptgerät:** iPhone (Safari).
- **Inhalte:** Vokabelfotos kommen in den Chat, Claude legt daraus `lists/<id>.json` an. Die Website bleibt rein statisch.
- **Mehrere Listen**, auf der Startseite nach Fach gruppiert, je Liste „X von Y geschafft“.
- **Nur Vokabeln, nur Deutsch → Englisch.** Angezeigt werden alle deutschen Varianten („Wie heißt du? / Wie heißen Sie?“).
- **Bewertung streng:** Groß-/Kleinschreibung und Satzzeichen zählen. Toleriert werden nur Apostroph-Varianten (`’` statt `'`), überflüssige Leerzeichen und der Platzhalter „…“ (bzw. „...“).
- **Mehrdeutigkeit:** Jedes Englisch, dessen deutsche Varianten sich mit der Frage überschneiden, zählt als richtig („Ich heiße …“ → „I'm …“ oder „My name is …“).
- **Feedback:** richtig → grün; falsch → rot mit richtiger Lösung (und Alternativen). Weiter **immer per Return oder Knopf**, nie automatisch. Die Tastatur bleibt offen.
- **Endlose Runde in Durchgängen:** Ein Durchgang enthält alle noch nicht geschafften Karten, gemischt. Eine falsche Karte kommt im selben Durchgang 3 Karten später wieder, bis sie richtig getippt ist.
- **Geschafft:** 3× richtig beim ersten Versuch im Durchgang. Ein Fehler setzt nichts zurück. Richtig nach einem Fehler im selben Durchgang zählt nicht. Geschaffte Karten kommen nicht mehr. Sind alle geschafft: „Liste geschafft!“.
- **Runden:** Sind alle Vokabeln geschafft, zählt das als eine Runde. Der Fortschritt wird geleert, beim nächsten Antippen beginnt die nächste Runde.
- **Anzeige Startseite:** „🏆 N× komplett geschafft“ (auch bei 0), „X von Y geschafft“ und die Stufen „○○○ 9 ●○○ 8 ●●○ 5 ●●● 2“.
- **Anzeige Abfrage:** „X von Y geschafft“ und 3 Punkte pro Karte (●●○), keine Rundenzahl.
- **Speicher:** `localStorage` auf dem Gerät. **Zurücksetzen** nur über den Code: Feld `"durchlauf"` in der Listendatei erhöhen (setzt Fortschritt und Runden zurück). Kein Knopf dafür.
- **Listenformat:** `lists/index.json` ist nur ein Array von IDs (`["en-pick-up-a"]`). Titel, Fach und `durchlauf` stehen in der Listendatei. `strikt` entfällt, es wird immer streng geprüft.
- **Hosting:** öffentliches Repo `vokabeltrainer` auf GitHub Pages (kein GitHub Pro).
- **Tests:** E2E mit Playwright (Python, pytest), ohne Projekt-Abhängigkeiten über `uv run --with`.
- **Git:** Commits und Pushes macht nur Till. Claude schlägt Befehle zum Kopieren vor.
- **Bewusst noch nicht:** Richtungs-Umschalter, Statistik/Serie/„heute geschafft“, „Nur Fehler üben“, Manifest/Icons/Standalone, `validate.py`, Mathe/Deutsch-Typen, Unit-Tests.

---

## 0. Arbeitsweise mit Claude Code (bitte zuerst lesen)

Ich bin erfahrener Python-Entwickler, habe aber **noch nie ein JavaScript-Projekt gemacht**. Ich arbeite in **VS Code**. Ziel ist nicht nur eine fertige App, sondern dass ich verstehe, wie sie funktioniert, und sie selbst ausführen, testen und debuggen kann.

Regeln für die Zusammenarbeit:

1. **Erst klären, dann bauen.** Bevor App-Code entsteht, klären wir gemeinsam das Setup (Abschnitt 4). Claude Code erklärt die Optionen, empfiehlt eine, ich entscheide.
2. **Kleine Schritte.** Jeder Schritt ist eine überschaubare Änderung (eine Funktion, ein UI-Element) und endet in einem **lauffähigen Zustand**.
3. **Nach jedem Schritt** erklärt Claude Code kurz:
   - was geändert wurde und warum,
   - welche JavaScript-Konzepte neu sind (gern mit Python-Vergleich),
   - wie ich es **starte** und was ich sehen sollte,
   - wie ich es **teste** (Unit-Test und/oder manuell im Browser),
   - wo ich beim **Debuggen** hinschaue (Konsole, Breakpoint, Local Storage).
4. **Auf mein Okay warten**, bevor der nächste Schritt beginnt.
5. **Nach jedem funktionierenden Schritt ein Git-Commit** mit klarer Nachricht, damit ich jederzeit zurück kann.
6. **Keine neuen Abhängigkeiten oder Tools ohne Rückfrage.** Lieber einfach und verständlich als elegant.
7. **Nur die Dateien ändern, die für den Schritt nötig sind.**
8. Logik möglichst als **reine Funktionen ohne DOM** schreiben, damit sie per Unit-Test prüfbar ist.

Diese Regeln werden in Phase 0 in eine `CLAUDE.md` im Repo übernommen, damit sie in jeder Sitzung automatisch gelten.

---

## 1. Ziel und Kontext

- **Nutzerin:** Meine Tochter (Grundschule / Unterstufe), lernt Englisch-Vokabeln aus dem Schulbuch. Später auch Mathe und Deutsch.
- **Problem mit bestehenden Apps:**
  - Duolingo erlaubt keine eigenen Vokabellisten.
  - Vokabelheld (iOS) kann Listen per Foto importieren, aber die eingebaute KI kürzt deutsche Sätze (z. B. „Wie alt bist du?“ → „Wie alt“). Außerdem fängt das Training mit Multiple Choice an, Schreiben kommt erst spät.
- **Kernanforderung:** Die Vokabel wird angezeigt, die Lösung muss **eingetippt** werden. Die App prüft, ob sie richtig ist, und zählt richtig/falsch pro Wort.
- **Beobachtung:** Am Handy lernt meine Tochter lieber als auf Papier. Motivation (sofortiges Feedback, sichtbarer Fortschritt, kleine Portionen) ist deshalb ein echtes Ziel, kein Extra.

## 2. Grundprinzip: Inhalte und App sind getrennt

Der Ablauf hat zwei Schritte:

1. **Inhalte erzeugen (außerhalb der App):** Foto der Buchseite an Claude (Chat) schicken → Claude liefert die Vokabeln als JSON → ich prüfe kurz → Datei wird ins Repo gelegt.
2. **Lernen (in der App):** Die App ist nur die Oberfläche. Sie lädt die JSON-Listen und fragt ab.

Daraus folgt: **kein Backend, kein API-Key, keine KI in der App.**

## 3. Technische Entscheidungen

| Thema | Entscheidung |
|---|---|
| Art der App | Statische mobile Website (HTML, CSS, Vanilla JavaScript) |
| Entwicklung | VS Code mit Claude Code |
| Frameworks / Build | Keine Frameworks, kein Bundler, kein Build-Step. Node.js höchstens für Unit-Tests (ohne npm-Abhängigkeiten) |
| Code-Struktur | ES-Module (`<script type="module">`), Logik getrennt vom DOM |
| Externe Bibliotheken | Keine (alles selbst geschrieben, Umfang ist klein) |
| Hosting | GitHub Pages (kostenlos, Update per `git push`) |
| Datenhaltung Inhalte | JSON-Dateien im Ordner `lists/` |
| Datenhaltung Fortschritt | `localStorage` im Browser des iPhones (pro Gerät) |
| „App-Gefühl“ | Über Safari „Zum Home-Bildschirm“, Web-App-Manifest, Standalone-Modus |
| Lokales Testen | `python -m http.server` im Projektordner |
| Hilfsskripte | Python (z. B. Validierung der JSON-Listen) |

**Bewusste Nicht-Ziele:** kein Login, keine Synchronisation zwischen Geräten, keine Server-Datenbank, keine KI-Bewertung offener Antworten, kein Tracking, keine Werbung.

## 4. Entwicklungsumgebung und Projekt-Setup (in Phase 0 klären)

Das ist mein erstes JavaScript-Projekt. Der folgende Vorschlag ist ein Ausgangspunkt: Claude Code soll ihn prüfen, Alternativen nennen und mit mir entscheiden, **bevor** die App gebaut wird.

### 4.1 Werkzeuge (Vorschlag)

- **VS Code** mit den Erweiterungen:
  - Claude Code
  - Live Server (startet einen lokalen Server und lädt die Seite bei jeder Änderung automatisch neu); Alternative: `python -m http.server`
  - optional ESLint (findet Fehler beim Tippen) und Prettier (formatiert Code)
- **Git** und ein **GitHub-Account** (für Versionskontrolle und GitHub Pages).
- **Chrome oder Safari** am Rechner (Entwicklertools).
- **Node.js (LTS):** für die App selbst **nicht** nötig. Nur für Unit-Tests mit dem eingebauten Test-Runner `node --test` (kein npm-Paket nötig).
- **Python:** bereits vorhanden (lokaler Server, `tools/validate.py`).

### 4.2 Spickzettel Python → JavaScript

| Python | JavaScript in diesem Projekt |
|---|---|
| `print()` | `console.log()` (Ausgabe in der Browser-Konsole) |
| `breakpoint()` / pdb | `debugger;` im Code oder Breakpoint in DevTools / VS Code |
| `pytest` | `node --test` mit `node:test` und `node:assert` |
| `import` / Module | `import` / `export` (ES-Module) |
| `requirements.txt` / pip | `package.json` / npm (hier ohne Abhängigkeiten) |
| venv | nicht nötig |
| `dict` / `list` | Objekt `{}` / Array `[]` |
| `json.loads()` | `JSON.parse()` |
| `requests.get()` | `fetch()` mit `async` / `await` |
| f-String `f"{x}"` | Template-String `` `${x}` `` |

### 4.3 Code-Aufteilung für Testbarkeit

- `js/logic.js`: **reine Funktionen ohne DOM**, z. B. `normalize()`, `isCorrect()`, `buildCards()`, Warteschlangen-Operationen, Berechnung von „sicher“. In Node testbar.
- `js/storage.js`: Zugriff auf `localStorage` (gekapselt, mit `try/catch`).
- `js/app.js`: DOM, Events, Bildschirmwechsel; ruft `logic.js` und `storage.js` auf.
- `tests/logic.test.js`: Unit-Tests für `logic.js`.
- `package.json` minimal, etwa: `{ "type": "module", "scripts": { "test": "node --test" } }`.
- Wichtig: ES-Module laufen im Browser **nur über einen HTTP-Server**, nicht per Doppelklick auf `index.html`.

### 4.4 Ausführen, Testen, Debuggen

- **Starten:** Live Server oder `python -m http.server` im Projektordner, dann `http://localhost:8000` (Port je nach Server).
- **Unit-Tests:** `npm test` (bzw. `node --test`).
- **Debuggen am Rechner:**
  - DevTools: Konsole, Breakpoints im Tab „Sources“, Tab „Application“ → Local Storage ansehen und löschen.
  - Gerätesimulation (iPhone-Ansicht) in den DevTools.
  - Optional: VS Code-Debugger mit `.vscode/launch.json` („Chrome gegen localhost starten“), um Breakpoints direkt im Editor zu setzen.
- **Testen auf dem iPhone:** Rechner und iPhone im selben WLAN, dann `http://<IP-des-Rechners>:<Port>` in Safari öffnen.
- **Debuggen auf dem iPhone:**
  - Mit Mac: Web-Inspektor auf dem iPhone aktivieren (Safari-Einstellungen → Erweitert), iPhone per Kabel verbinden, am Mac in Safari über das Menü „Entwickler“ verbinden.
  - Ohne Mac: ein kleines **Fehler-Overlay** im Entwicklungsmodus, das `window.onerror` und nicht behandelte Promise-Fehler direkt auf der Seite anzeigt.

### 4.5 Fragen, die Claude Code in Phase 0 mit mir klären soll

- Live Server oder `python -m http.server`?
- Node.js für Unit-Tests: ja oder nein?
- ESLint / Prettier: ja oder nein, und mit welcher minimalen Konfiguration?
- VS Code-Debugger einrichten?
- Habe ich einen Mac für den Web-Inspektor? (Antwort: _____)
- Git-Workflow: direkt auf `main` oder mit Branches?
- Wie sieht ein „Hallo Welt“ aus, an dem ich Server, Konsole, Breakpoint und Unit-Test einmal ausprobiere?

## 5. Ordnerstruktur

```
lerntrainer/
├── index.html            Oberfläche: drei „Bildschirme“ als <section>s
├── style.css             Aussehen, mobil-optimiert
├── js/
│   ├── app.js            DOM, Events, Bildschirmwechsel
│   ├── logic.js          reine Funktionen (normalisieren, prüfen, Karten, Warteschlange)
│   └── storage.js        Zugriff auf localStorage
├── tests/
│   └── logic.test.js     Unit-Tests für logic.js (node --test)
├── lists/
│   ├── index.json        Verzeichnis aller Listen
│   └── en-pick-up-a.json
├── tools/
│   └── validate.py       prüft alle JSON-Listen vor dem Commit
├── manifest.json         Web-App-Manifest (Name, Icon, standalone)
├── icon-180.png          Apple-Touch-Icon (180×180)
├── icon-512.png          Icon fürs Manifest
├── package.json          nur "type": "module" und Test-Skript, keine Abhängigkeiten
├── .vscode/
│   ├── extensions.json   empfohlene Erweiterungen
│   └── launch.json       optional: Debugging in VS Code
├── .gitignore
├── CLAUDE.md             Arbeitsregeln aus Abschnitt 0
├── PLAN.md               dieses Dokument
└── README.md             Anleitung: starten, testen, Liste hinzufügen, deployen
```

`lists/index.json` ist nötig, weil GitHub Pages keinen Ordnerinhalt auflisten kann.

## 6. Datenformate

### 6.1 `lists/index.json`

```json
[
  { "id": "en-pick-up-a", "titel": "Pick-up A – We're from Greenwich", "fach": "Englisch" }
]
```

Die `id` entspricht dem Dateinamen ohne `.json`.

### 6.2 Vokabelliste (`typ: "vokabel"`)

```json
{
  "id": "en-pick-up-a",
  "titel": "Pick-up A – We're from Greenwich",
  "fach": "Englisch",
  "typ": "vokabel",
  "strikt": false,
  "items": [
    { "en": "What's your name?", "de": ["Wie heißt du?", "Wie heißen Sie?"] },
    { "en": "boy", "de": ["Junge"] }
  ]
}
```

- `en` ist ein String, `de` ist **immer ein Array** mit allen erlaubten Antworten.
- Ellipsen („We're from …“) dürfen im Text stehen. Die Normalisierung entfernt sie beim Vergleich.

### 6.3 Allgemeine Aufgabenliste (`typ: "luecke"`, `"textaufgabe"`, `"diktat"`)

```json
{
  "id": "de-das-dass-1",
  "titel": "das oder dass",
  "fach": "Deutsch",
  "typ": "luecke",
  "strikt": true,
  "items": [
    { "frage": "Ich glaube, ___ er heute kommt.", "antworten": ["dass"] }
  ]
}
```

- `luecke`: `frage` ist ein Satz mit `___`, `antworten` füllt die Lücke.
- `textaufgabe` (Mathe): `frage` ist die Aufgabe, `antworten` z. B. `["42"]`. Optional `"zahl": true` (Zahlentastatur, numerischer Vergleich) und `"ausdruck": "6*7"` zur automatischen Gegenprüfung durch `validate.py`.
- `diktat`: `frage` ist der Text, der **vorgelesen und nicht angezeigt** wird. `antworten` ist `[frage]`.

### 6.4 Generierte Aufgaben (`typ: "kopfrechnen"`)

Kopfrechnen braucht keine Items, die Aufgaben erzeugt die App per Zufall:

```json
{
  "id": "ma-einmaleins",
  "titel": "Kleines Einmaleins",
  "fach": "Mathe",
  "typ": "kopfrechnen",
  "config": { "operationen": ["*"], "min": 1, "max": 10, "anzahl": 20 }
}
```

## 7. Bildschirme

Alle drei Bildschirme liegen in `index.html`. Es ist immer nur einer sichtbar.

### 7.1 Start / Listenauswahl
- Listen nach Fach gruppiert, je Liste ein großer Knopf.
- Pro Liste ein Hinweis auf den Fortschritt (z. B. „18 von 24 sicher“).
- Oben: „Heute geschafft: N“ und Serie („3 Tage am Stück“).
- Bei Vokabellisten: Umschalter für die Richtung (Deutsch → Englisch / Englisch → Deutsch).

### 7.2 Abfrage
- Oben: Fortschrittsbalken der Runde („7 / 24“) und ein Knopf zum Abbrechen.
- Die Frage groß in der Mitte. Bei Diktat stattdessen ein Knopf „Nochmal vorlesen“.
- **Eingabefeld im oberen Bildschirmbereich**, damit die Tastatur es nicht verdeckt.
- Prüfen per Knopf und per Return-Taste der Tastatur.
- Feedback:
  - Richtig: grün, kurz „Richtig!“, dann automatisch oder per Tipp weiter.
  - Falsch: rot, die richtige Lösung (alle Varianten) anzeigen, Knopf „Weiter“.

### 7.3 Ergebnis
- „X von Y beim ersten Versuch richtig“.
- Liste der schwierigen Wörter dieser Runde.
- Knöpfe: „Nochmal“, „Nur Fehler üben“, „Zur Übersicht“.

## 8. Logik (`js/logic.js` und `js/app.js`)

Alles, was ohne DOM geht (Karten bilden, Normalisieren, Prüfen, Warteschlange, Statistik berechnen), gehört in `logic.js` und bekommt Unit-Tests. `app.js` verbindet das nur mit der Oberfläche.

### 8.1 Ablauf
1. **Start:** `lists/index.json` laden und die Listenauswahl rendern.
2. **Liste gewählt:** die Listendatei laden, Items in **Karten** umwandeln (je nach Typ und Richtung, siehe 8.2), mischen, als Warteschlange ablegen.
3. **Abfrage:** die erste Karte der Warteschlange anzeigen.
4. **Prüfen:** Eingabe und alle erlaubten Antworten normalisieren (8.3) und vergleichen.
5. **Richtig:** Karte aus der Warteschlange entfernen. Merken, ob es der erste Versuch war.
6. **Falsch:** Karte **nicht ans Ende, sondern ca. 3 Positionen später** wieder einreihen (bzw. ans Ende, wenn weniger übrig sind), damit sie bald wiederkommt.
7. **Zählen:** Bei jeder Antwort die Statistik in `localStorage` aktualisieren (8.4).
8. **Warteschlange leer:** Ergebnisbildschirm.

### 8.2 Karten bilden
Eine Karte hat die Form `{ key, frage, antworten, vorlesen?, zahl? }`.

- **Vokabel, Englisch → Deutsch:** `frage = en`, `antworten = de`.
- **Vokabel, Deutsch → Englisch:** `frage = de.join(" / ")`, `antworten = [en]`.
  - **Mehrdeutigkeit:** Mehrere englische Einträge können dieselbe deutsche Bedeutung haben (z. B. „I'm …“ und „My name is …“ → beide „Ich heiße …“). Deshalb in dieser Richtung **jedes `en` akzeptieren, dessen `de`-Liste eine der angezeigten deutschen Varianten enthält.**
  - **Standardrichtung: Deutsch → Englisch**, weil Vokabeltests in der Schule meist so abfragen.
- **luecke / textaufgabe:** `frage` und `antworten` direkt übernehmen.
- **diktat:** `frage` wird nicht angezeigt, sondern vorgelesen.
- **kopfrechnen:** Karten aus `config` erzeugen (z. B. `7 · 8`, Antwort `"56"`).
- `key` ist eine stabile ID für die Statistik: `listId + "|" + (en oder frage)`.

### 8.3 Normalisierung beim Vergleich
Eine Funktion `normalize(text, strikt)`:

Immer:
- Leerzeichen am Anfang/Ende entfernen, mehrfache Leerzeichen zu einem zusammenfassen.
- **Typografische Apostrophe und Anführungszeichen vereinheitlichen:** `’ ‘ ʼ` → `'`, `„ “ ”` → `"`. Wichtig, weil das iPhone `'` automatisch in `’` umwandelt („I’m“).
- Ellipsen `…` und `...` entfernen.

Nur wenn `strikt: false`:
- Alles in Kleinbuchstaben.
- Satzzeichen `. , ! ? ; :` entfernen.

Wenn `strikt: true` (Deutsch-Rechtschreibung): Groß-/Kleinschreibung und Satzzeichen **zählen**.

Umlaute und ß werden nie ersetzt („ae“ ist nicht „ä“).

Bei `zahl: true`: Komma und Punkt als Dezimaltrenner gleich behandeln und numerisch vergleichen. Brüche (z. B. „1/2“) optional später.

### 8.4 Statistik in `localStorage`
- Schlüssel mit Präfix und Version, z. B. `lerntrainer:v1:stats` und `lerntrainer:v1:tage`.
- `stats`: `{ "<key>": { "richtig": 3, "falsch": 1, "zuletzt": "2026-10-06", "letzteRichtig": true } }`
- `tage`: Liste der Datumswerte, an denen geübt wurde, für „heute geschafft“ und die Serie.
- **„Sicher“** (Vorschlag, in der Planung festlegen): mindestens 3× richtig und die letzte Antwort war richtig.
- Jeder Zugriff in `try/catch`. Wenn der Speicher leer oder nicht verfügbar ist, läuft die App trotzdem.

### 8.5 Laden der Listen
- `fetch(url, { cache: "no-cache" })`, damit neue oder geänderte Listen nach dem Deploy sofort ankommen (Safari und der Home-Bildschirm-Modus cachen sonst hartnäckig).
- Bei einem Ladefehler eine verständliche Meldung anzeigen.

## 9. iPhone-spezifische Anforderungen

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
- Safe-Area beachten (`env(safe-area-inset-top)` usw.), weil im Standalone-Modus die Statusleiste über der Seite liegt.
- `<meta name="apple-mobile-web-app-capable" content="yes">`, `apple-mobile-web-app-title`, `<link rel="apple-touch-icon" href="icon-180.png">`, `<link rel="manifest" href="manifest.json">`, `theme-color`.
- `manifest.json` mit `"display": "standalone"`, Name, Kurzname, Icons.
- **Eingabefeld:**
  - `autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false"` (sonst „korrigiert“ das iPhone die Vokabeln).
  - Schriftgröße **mindestens 16px**, sonst zoomt Safari beim Antippen.
  - `enterkeyhint="go"` bzw. `"next"`, Prüfen über ein `<form>`-Submit, damit die Return-Taste funktioniert.
  - `inputmode="decimal"` bei Mathe-Aufgaben für die Zahlentastatur.
- **Tastatur offen halten:** iOS öffnet die Tastatur nur, wenn `focus()` **synchron in einem Tipp-/Submit-Handler** aufgerufen wird. Beim Wechsel zur nächsten Karte das Feld daher direkt im Handler leeren und fokussieren, nicht in einem `setTimeout`.
- **Vorlesen (Diktat):** `speechSynthesis` mit `lang = "de-DE"`. Auf iOS muss das erste Vorlesen durch einen Tipp ausgelöst werden. Die Stimmen laden asynchron (`voiceschanged`).
- Touch-Ziele mindestens 44×44 px, große Schrift, guter Kontrast. Dark Mode über `prefers-color-scheme` ist nett, aber optional.

## 10. Motivation (bewusst einfach)

- Fortschrittsbalken in jeder Runde.
- Sofortiges, klares Feedback (grün/rot).
- „Heute geschafft: N Wörter“ und Tage-Serie auf dem Startbildschirm.
- Kleine Belohnung am Rundenende (z. B. kurze CSS-Animation), ohne externe Bibliothek.
- Runden kurz halten (Option: maximal 10–15 Karten pro Runde).

## 11. Inhalte erstellen (Workflow)

1. Buchseite fotografieren.
2. Foto mit dem passenden Prompt (siehe unten) an Claude im Chat schicken.
3. Ergebnis kurz gegenlesen. Claude kann sich bei Lösungen oder Regeln vertun, und ein falscher „richtiger“ Lösungsvorschlag frustriert ein Kind.
4. Als `lists/<id>.json` speichern und in `lists/index.json` eintragen.
5. `python tools/validate.py` ausführen.
6. Lokal testen: `python -m http.server`, dann `http://localhost:8000`. Auf dem iPhone im selben WLAN: `http://<IP-des-Rechners>:8000`.
7. `git commit` und `git push`. GitHub Pages aktualisiert die Seite.

### Prompt: Vokabeln aus Foto
```
Extrahiere alle Vokabeln aus dem Foto als JSON-Objekt in diesem Format:
{"id": "<id>", "titel": "<Titel der Lektion>", "fach": "Englisch",
 "typ": "vokabel", "strikt": false,
 "items": [{"en": "...", "de": ["...", "..."]}]}
Regeln: Übernimm alles wörtlich, kürze nichts und lass keine Wörter weg.
Lautschrift, Beispielsätze und Hinweise weglassen. Mehrere deutsche
Übersetzungen (durch Semikolon getrennt) als einzelne Einträge in "de".
Gib nur das JSON aus.
```

### Prompt: Lückentext Deutsch
```
Erstelle 15 Lückensätze zum Thema <Thema, z. B. das/dass> für ein Kind
der <Klasse>. Klasse. Format:
{"id": "<id>", "titel": "<Titel>", "fach": "Deutsch", "typ": "luecke",
 "strikt": true, "items": [{"frage": "Satz mit ___", "antworten": ["..."]}]}
Jede Lücke hat genau eine richtige Lösung. Gib nur das JSON aus.
```

### Prompt: Mathe-Textaufgaben
```
Erstelle 10 Textaufgaben zum Thema <Thema> für die <Klasse>. Klasse.
Format:
{"id": "<id>", "titel": "<Titel>", "fach": "Mathe", "typ": "textaufgabe",
 "strikt": false, "items": [{"frage": "...", "antworten": ["<Zahl>"],
 "zahl": true, "ausdruck": "<Rechnung, z. B. 3*4+2>"}]}
Das Ergebnis muss eine eindeutige Zahl sein. Gib nur das JSON aus.
```

## 12. `tools/validate.py`

Prüft vor jedem Commit:
- Alle Dateien in `lists/` sind gültiges JSON.
- Jeder Eintrag in `index.json` hat eine Datei, und jede Datei steht in `index.json`. Die `id` passt zum Dateinamen und ist eindeutig.
- Pflichtfelder je `typ` sind vorhanden, keine leeren Antworten, `de`/`antworten` sind Arrays.
- Keine doppelten Items innerhalb einer Liste.
- Bei `textaufgabe` mit `ausdruck`: den Ausdruck **sicher** auswerten (über `ast`, kein `eval`) und mit `antworten[0]` vergleichen.
- Bei `kopfrechnen`: `config` ist plausibel (min ≤ max, erlaubte Operationen).
- Ausgabe: klare Fehlermeldungen mit Datei und Item-Nummer, Exit-Code ≠ 0 bei Fehlern.

## 13. Umsetzung in Etappen

Jeder Schritt endet lauffähig, mit Commit und mit einem kurzen Test (Unit-Test und/oder im Browser). Wo sinnvoll, zusätzlich auf dem echten iPhone testen. Die Phasen 2 bis 7 werden beim Erreichen nach demselben Muster in Teilschritte zerlegt wie Phase 1.

| Schritt | Inhalt | Fertig, wenn … |
|---|---|---|
| 0a | Setup klären (Abschnitt 4.5), Werkzeuge installieren | Entscheidungen sind festgehalten (z. B. im README) |
| 0b | Repo anlegen, Ordnergerüst, `CLAUDE.md`, `.gitignore`, `package.json`, `.vscode/` | Erster Commit, Repo auf GitHub |
| 0c | „Hallo Welt“: `index.html` lädt `js/app.js` als Modul und schreibt etwas in die Seite und in die Konsole | Seite läuft lokal und auf dem iPhone, Konsolenausgabe sichtbar |
| 0d | Erste Funktion in `logic.js` mit einem Unit-Test; einmal einen Breakpoint setzen | `npm test` grün, Breakpoint wurde getroffen |
| 1a | Eine fest eingebaute Vokabel wird als Karte angezeigt | Sichtbar am Rechner und am iPhone |
| 1b | Eingabefeld und Prüfen-Knopf; Eingabe vorerst nur in die Konsole schreiben | Return-Taste löst aus, Autokorrektur ist aus, kein Zoom beim Antippen |
| 1c | `normalize()` in `logic.js` mit Unit-Tests (Apostroph `’`, Satzzeichen, Groß/klein, Ellipse, Leerzeichen) | Alle Tests grün |
| 1d | `isCorrect()` mit Tests; Prüfen und Feedback grün/rot in der Oberfläche | „I’m …“ wird am iPhone als richtig erkannt |
| 1e | Warteschlange mit Wiederholung falscher Karten (Logik + Tests), fest eingebaute Mini-Liste durchspielen | Runde lässt sich komplett durchspielen |
| 1f | Fokus/Tastatur: nach jeder Karte bleibt die Tastatur am iPhone offen | Flüssiges Tippen ohne erneutes Antippen |
| 2 | `lists/index.json`, Listen per `fetch` laden, Listenauswahl, Richtungs-Umschalter inkl. Mehrdeutigkeits-Regel, Ergebnisbildschirm | Zwei Listen auswählbar, beide Richtungen funktionieren |
| 3 | `storage.js`, Statistik, „Nur Fehler üben“, Fortschrittsbalken, „heute geschafft“, Serie | Fortschritt bleibt nach Neuladen erhalten |
| 4 | iPhone-Feinschliff: Manifest, Icons, Standalone, Safe-Area; Deploy auf GitHub Pages | App liegt auf dem Home-Bildschirm und startet ohne Safari-Leisten |
| 5 | `tools/validate.py` und Inhalte-Workflow im README | Eine fehlerhafte Testdatei wird erkannt |
| 6 | Typ-System: `kopfrechnen`, `luecke`, `textaufgabe`, `diktat` mit `strikt` | Je Typ funktioniert eine Beispielliste |
| 7 (optional) | Erweiterungen aus Abschnitt 14 | – |

## 14. Ideen für später

- **Karteikasten (Leitner):** Fächer 1–5 mit wachsenden Abständen, Wörter aus höheren Fächern seltener abfragen.
- **„Fast richtig“:** Bei genau einem Tippfehler (Levenshtein-Distanz 1) einen Hinweis zeigen, aber trotzdem als falsch werten.
- **Nach falscher Antwort einmal richtig abtippen** lassen, bevor es weitergeht.
- **Papier-Modus:** App zeigt das Wort, das Kind schreibt auf Papier und tippt danach „gewusst“ / „nicht gewusst“. Gut als Generalprobe vor dem Test, weil der Test handschriftlich ist.
- **Diktat-Auswertung auf Wortebene:** falsche Wörter im Satz markieren.
- **Mathe:** Brüche und gemischte Zahlen als Antwort akzeptieren.
- **Export/Import der Statistik** als JSON (falls das Gerät gewechselt wird).

## 15. Offene Fragen für die Planung

- Name der App?
- Standardrichtung bei Vokabeln: Deutsch → Englisch (Vorschlag) – passt das?
- Genaue Definition von „sicher“.
- Nach Richtig automatisch weiter (z. B. nach 0,8 s) oder per Tipp?
- Maximale Rundenlänge?
- Soll ein Lehrer-/Eltern-Bereich die Statistik übersichtlich zeigen?

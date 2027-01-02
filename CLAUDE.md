# Dreikampf Rallye

- Alles steckt in `index.html` (three.js 0.147 liegt als `three.min.js` daneben, kein Build). Kommentare und Texte auf Deutsch, Texte ohne Fachbegriffe.
- Hier arbeiten mehrere Claude-Sitzungen. Vor jeder Arbeit `git pull`, nur eigene Änderungen einspielen und nie `index.html` durch eine ältere Kopie ersetzen (am 29.12.2026 ging so das Erklärvideo kurz verloren).
- Vor jedem Hochladen prüfen: `cd tests && npm ci && node pruefen.mjs` (rund anderthalb Minuten). Nach jedem Push prüft GitHub dasselbe (`.github/workflows/pruefen.yml`) und stellt nur online, was besteht. Den Lauf abwarten, erst dann ist die Änderung online.
- Bei jeder Änderung am Spiel `VER` in `index.html` und `version.json` gleich hochzählen. Daran erkennt das Handy eine neue Version (`neu`).
- Neue Funktionen bekommen eine Prüfung in `tests/pruefen.mjs`. Absichtlich entfernte Teile in `tests/entfernt.txt` eintragen. In den Prüfungen nur erfundene Namen, nie echte Daten.
- Neue Dateien, die die Webseite braucht, auch in `pruefen.yml` unter „Seite packen“ eintragen.
- Sebastian ist kein Programmierer: Änderungen kurz und alltagssprachlich erklären.
- Nur Tiere und Haustier-Autos aus Dreikampf verwenden. Reines Rennspiel, keine anderen Spielarten hineinmischen.
- Das Fahrgefühl ist abgestimmt. Lenkung und Drift (`drive`, `steerNow`) nur auf ausdrücklichen Wunsch ändern.
- Einstellungen liegen im Browser unter `elchtest`. Schlüssel mit `dk_` gehören Dreikampf (gleiche Adresse): nur lesen. Ausnahme: das Profil setzt `dk_id` und `dk_name`, genau wie Dreikampf selbst.

## Strecken (`BAHNEN`)
- Sieben: `fjord`, `schanze`, `gezeiten`, `hafen`, `geysir`, `sturm`, `monaco`. Jede hat Verlauf, Höhe `H`, Boden, Tempofelder, Pakete, Stimmungen (`wetter`) und Lied. `BA` ist die gezeigte, `P`, `LEN`, `SEG`, `H`, `PADS` gehören immer zu ihr. Wechseln nur mit `strecke(id)`, danach `setMood`. Alle haben `N` Abschnitte.
- Alles, was zu einer Strecke gehört, hängt über `feld` in ihrer Gruppe `BA.g`. Alle außer dem Fjord werden erst beim ersten Fahren gebaut (`bau`). Die Garage steht immer am Fjord.
- Der Fjord darf sich durch Arbeiten an anderen Strecken nicht ändern (beim Umbau Bild für Bild verglichen).
- Schanze (`flug`, `landung`): ändert nur die Höhe `k.hy`, nie Lenkung und Drift. Jedes Handy rechnet den Sprung fremder Autos selbst aus. In der Luft treffen Marmelade und Schneebälle nicht.
- Auswahl: `wahl`. Große Karten zum Durchwischen (`#wobahn`), darunter alle Strecken im Überblick (`#wostreif`), dann die Gegnerstärke, ganz unten „Zufall“ und „Losfahren“. Antippen wählt nur aus. Die Gegnerstärke steht bewusst unter den Strecken: Darüber sah sie aus wie Reiter, als gäbe es je Stärke andere Strecken (Basti, 30.12.2026). Sie steht nur dort und im Raum, nicht in den Einstellungen. Mit Freunden steht die Strecke im Rennen (`bahn`), `st` in der Karte sagt, wie viele Strecken das andere Handy kennt. Neue Strecke: `st` hochzählen und `kann` anpassen.
- Geschenke und Tempofelder dürfen nie in einer Insel liegen (am Geysirtal steckten sie bis 30.12.2026 in den Säulen). Liegt eine Reihe Geschenke neben einer Insel, mit `reihen` die Abstände je Reihe setzen: zwei auf jeden Weg. Eine Prüfung wacht darüber.
- Das Ziel ist auf der kleinen Karte (`zielstrich`) und auf den Karten der Auswahl (`umriss`) eingezeichnet.
- Bilder für die Auswahl: `strecke-ID.jpg` (klein) und `strecke-ID-gross.jpg` (hochkant, 780×940, lädt erst kurz vor dem Zeigen), aus dem Spiel aufgenommen.
- Bausteine für neue Strecken: `breit` (Fahrbahnbreite je Abschnitt, lesen mit `br(i)`), `inseln` (zwei Wege, `wahl` sagt den Computerfahrern welchen), `kraft` (wirkt nur auf eigene Autos), `absprung` (gilt auf jedem Handy gleich), `ki`, `gegner` (Tempo der Computerfahrer), `rand`, `sog`, `flach`. Alles Bewegte hängt nur an `raceT`, nie an Zufall, sonst sehen Freunde Verschiedenes.
- Gezeitendamm: `pegel(t)` lässt das Wasser steigen, der Sandweg ist anfangs schneller, später der Damm. Hafennacht: Klappbrücken rechts, ab Tempo 30 fliegt man, sonst platscht man. Geysirtal: neun Geysire, Ausbruch alle 4,2 s. Sturmküste: Böe alle 9 s, erst Pfeil und Pfeifen (`boewarn`), dann schiebt sie das Auto zur Seite, dreht aber nie am Lenkrad. Monaco: echter Straßenverlauf ohne Logos und Teamnamen, Schub knapp an der Leitplanke, längerer Windschatten.
- Regeln für eine neue Strecke, an Proberennen gemessen (29.12.2026): mindestens 90 % der Führungswechsel vom Fjord (rund 11), Feld höchstens anderthalbmal so lang, zwei Wege höchstens 1 s auseinander, ein Fahrer wie Basti gewinnt gegen „Stark“ rund 7 bis 8 von 10. Schmale Strecken ziehen das Feld auseinander.
- `ausgleich` (nur Monaco): kleiner Tempoausgleich je Eigenheit, weil dort sonst Wendige zu oft gewinnen. `ausgleich5` ist die Fassung für „rasant“, gemessen 16,6 bis 23,9 % Siege. Nicht weiter verstärken: Am Steuer (Autopilot) sind die Wendigen dort sonst zu langsam. `TRAITS` dafür nicht ändern.
- `wunsch()` ist die ausgesuchte Strecke, `bahnNow()` die des laufenden Rennens. Fürs nächste Rennen immer `wunsch()` nehmen.
- `TEMPO`: Bei schnellen Tempos fahren die Computerfahrer etwas langsamer, weil Menschen dort mehr Fehler machen. Ausgerichtet an nur fünf Rennen von Basti (30.12.2026). Bei „rasant“ entspricht er in Proberennen einem Fahrer mit `f=0.96` (bei „mittel“ 1,06). Mit neuen Daten nachprüfen. Führungswechsel nur mit passendem Fahrer messen, sonst täuscht das Ergebnis.
- Tempofelder nie in eine enge Kurve legen (in Monaco lag bis 30.12.2026 eins in der engsten).
- Gegner „Profi“ (`PROFI`): an Bastis Rennen vom 29.12.2026 ausgerichtet, ein Fahrer wie er gewinnt in Proberennen rund 4 von 10. `gegner` gleicht aus, dass Computerfahrer am Schanzenberg sonst leichter wären.

## Mehrspieler
- Firebase-Projekt `dreikampf`, nur Realtime Database unter `rallye/rooms/CODE`. Firestore gehört Dreikampf, dort greift nur der Abschnitt „Profil“ zu.
- `meta` Spielleitung und Rennen, `p` Leute im Raum, `s` laufender Stand (10 mal pro Sekunde), `ev` Gegenstände und Treffer.
- Jedes Handy rechnet nur Autos mit `k.mine`. Computerfahrer und Verschwundene rechnet `driver()`. Fremde Autos laufen über `follow()`.
- Ob ein Treffer zählt, entscheidet das Handy des Getroffenen.
- Feldlängen in `pack2`/`take` und `card`/`read` gehören zusammen. Regeln in `database.rules.json` mitziehen und Sebastian sagen, dass er sie in der Konsole neu einfügen muss.
- Spannung (29.12.2026): Computerfahrer verteilen sich gleichmäßig auf die Freunde (`k.mit`, gesetzt in `own`). Wer hinter dem vordersten Freund liegt, bekommt bis zu 3 % Tempo (`drive`, nur mit Freunden). Beides an Proberennen abgestimmt.
- Hinweis bei schlechter Verbindung (`stockt`): bestätigt die Datenbank eigene Meldungen länger als 1,2 s nicht, liegt es am eigenen Handy, sonst am anderen. Dauer steht in `technik.eigen` und `technik.fremd`.
- Einladen: erst eine Hauptsache („Freunde einladen“), der Code ist der zweite Weg und startet nach vier Zeichen von selbst. Im Raum wechselt die Hauptsache: allein „Link verschicken“, ab zwei Leuten „Rennen starten“.
- Der Knopf „Mit Freunden fahren“ erscheint nur auf github.io und localhost.

- Bis zu sechs Leute (`MAXP`, seit 30.12.2026, vorher drei): so viele, wie Autos mitfahren. Mehr ginge nur mit einem größeren Umbau. Ab vier Leuten wird die Liste im Raum zweispaltig (`#folk.eng`), im vollen Raum gibt es keine Computerfahrer. Geprüft mit sechs nachgebauten Handys (Teil `sechs`), auf echten Geräten noch nicht.

## Gegenstände werfen
- `useItem(k,w)`: ohne `w` wie üblich, `w=-1` nach hinten, `w=1` nach vorn. `WURF` nennt die übliche Richtung. Am Knopf: antippen, runter oder hoch wischen. `um` heißt andersherum und wird im Netz als letztes Feld mitgeschickt.
- Nur der Knopf (und die Leertaste) löst Gegenstände aus. Tippen auf die Strecke wollte Basti ausdrücklich nicht.
- Neu (30.12.2026): `rakete` (fliegt über alles, `k.rak`), `strom` (fährt selbst und leise, `k.strom`), `nagel` (Reifenpanne, `k.platt`), `torte` (Sahne auf dem Bildschirm, `k.sahne`), `wasch` (alle davor schrumpfen, `k.klein`). Nägel, Torte und Wäsche laufen über `aerger`: nur langsamer, nie drehen oder lenken. Rakete und Stromer lenken über `schiene`. Keine Markennamen oder Logos. Aussehen in `beiwerk`, Zustände gehen als Bits in `pack2` mit.
- Rakete und Kochwäsche nur in der hinteren Hälfte (`LUCK`). `WARTE`: Pakete sind nach 1 Sekunde wieder da, mit 4 ging der Letzte in 9 von 10 Fällen leer aus.
- Nach vorn geworfene Marmelade fliegt `FLUG` Sekunden, der Werfer ist danach vier Sekunden ausgenommen.

## Ton
- `mkSound` erzeugt alles selbst (keine Dateien): `sfx` Geräusche, `song` Musik, `motor`. Rangfolge: Treffer, Turbo und Gegenstände, Musik, ganz hinten der Motor.
- Alles in D-Dur. `LV` sind gemessene Pegel: neue Geräusche nachmessen, nicht nach Gefühl einstellen.
- Der Motor muss bei gleichem Tempo leise werden (Sebastian fand das Dauergeräusch nervig).

## Aufzeichnung der Rennen
- Ein Eintrag je Rennen und Mensch (`rec…`), erst auf dem Handy (`rallye_queue`), dann nach `rallye/races/ID`. Jeder kann nur die eigenen Einträge abfragen, ändern niemand.
- `technik.rechen` ist die Rechenzeit je Bild, `technik.bild` die ganze Arbeit samt Grafik (alle zwei Sekunden ein Bild gemessen). Unter 16,7 ms sind 60 Bilder möglich.
- Bei neuen Feldern `VER` hochzählen und die Obergrenze von 4000 Zeichen beachten.

## Profil (gemeinsam mit Dreikampf)
- Anmeldeseite (`V.start`, beim ersten Öffnen `V.start(1)`): „Anmelden“ (Name und PIN oder Code), „Neu hier“, „Ohne Profil losfahren“. Keine Pflicht. Auf der Startseite ohne Abdunklung (`#prof.start`): Die Garage rückt über das Blatt (`HOME.ub`), die Knöpfe dahinter sind ausgeblendet. Wer als Gast fährt, wird nach dem Rennen erinnert (`endan`, höchstens dreimal, nie nach „Nein danke“), auch wer über eine Einladung kam. Beim Anmelden nach Gast-Rennen kommt ein Eintrag `typ:'link'` dazu (`von` gleich `zu`), damit sie sofort in den Listen stehen.
- Eigenes Profil (`V.mein`): oben Bild, Name, drei Zahlen und die nächste Belohnung, darunter nur Dinge, die man wirklich braucht. PIN, Code und Video stehen zusammen unter `V.geraete`.
- `profil` liest `players`, `results`, `solo`, `alias`, `pins`, `profiles`, `config/founder` und schreibt nur `players` (Name, `seen`), `pins` und `alias`, immer in der Form, die Dreikampf schreibt. Nie einen vorhandenen `players`-Eintrag mit `set` überschreiben (laufendes Quiz).
- Richtung beim Zusammenführen wie `mergeDir` in Dreikampf: Ziel ist das zuletzt benutzte Profil. Ändert sich das dort, hier nachziehen.
- Rennen tragen `pk`, einen Prüfwert der Kennung, nie die Kennung selbst. Beim Auswerten `alias` (Kennungen in Prüfwerte umrechnen) und Einträge mit `typ:'link'` (`von` gehört zu `zu`) beachten. Ganz frühe Einträge haben kein `pk`, nur `u`.
- `DK` ordnet die Kennungen aus Dreikampf den Listen hier zu (gleiche Reihenfolge). Neue Sachen in beiden Listen ergänzen.

## Startseite (Garage)
- `HOME` ist eine eigene kleine Bühne auf dem Fjord, nur im Modus `menu` sichtbar. Das Auto dreht sich, die Kamera steht fest. `camera` rechnet das Bild in die freie Fläche ein: Die Höhe der Knöpfe auf der Startseite misst sie selbst (`HOME.hh`), für die Garderobe stehen feste Randwerte in `pass(...)`.
- Der Schriftzug besteht aus eigenen Buchstaben (`LET`, `LOGO`), keine Schriftart. Er hängt als Schild an der Garage, kein zweiter Titel im Bild.
- Startseite: „Allein fahren“ und „Mit Freunden“ als zwei gleich große Kacheln nebeneinander (Wunsch von Basti, 30.12.2026). „Garderobe“ (früher „Umziehen“) sitzt darüber direkt am Auto. Im Raum gibt es statt der zwei Kacheln eine breite: „Zum Raum“. Alles andere gehört ins Menü oder in `#wardrobe`. „Losfahren“ heißt nur der Knopf in der Streckenwahl, weil erst dort das Rennen startet.
- Erklärvideo `film`: Datei liegt nur bei Dreikampf (`/Dreikampf/profil-rallye.mp4`). Zu finden bei „Wie heißt du in Dreikampf?“ und im eigenen Profil unter „Auf einem anderen Handy spielen“. Ändern sich die Anmeldeschritte, passt das Video nicht mehr.
- Beim Aussuchen der Garagenwand rollt das Auto aus dem Bild (`HOME.w`), sonst sieht man das Bild nicht.
- Tageszeit und Wetter (`MOODS`, je Strecke `wetter`) wechseln von selbst mit jedem Rennen (`wetter`), mit Freunden für alle gleich. Einen Knopf dafür wollte Basti ausdrücklich nicht.
- Texte beim Anmelden: immer nur eine Frage pro Schritt, keine Fachwörter.

## Gestaltung („Cozy-Karting“, 2.1.2027)
- Farben stehen einmal in `:root` (`--bg-sheet`, `--accent-primary` …), die kurzen Namen (`--ink`, `--paper`, `--red` …) zeigen darauf. Schrift: Nunito. Bausteine (Blatt, `.karte`, Reiter, Knöpfe) und die neuen Bildschirme im letzten `<style>` vor `#neu`.
- Kein Weichzeichner (`backdrop-filter`) über der Streckenwahl (`#wohin`): Dahinter dreht sich die Garage, das kostete ohne Grafikkarte rund ein Drittel der Bilder (gemessen 2.1.2027: 7 statt 11 je Sekunde).
- `progressionConfig`: Rallye-Rang (10 Punkte je Rennen, 25 je Sieg gegen Freunde), Meilensteine, Medaillen. Reine Rechnung, nichts wird gespeichert. Der Rang heißt nie „Level“, das gehört dem Quiz.
- Medaillen-Zielzeiten sind gemessen (2.1.2027, je 24 Proberennen): mittlere Siegerzeit der Computerfahrer bei „Profi“ (Gold), „Stark“ (Silber), „Mittel“ (Bronze). Ändert sich das Tempo der Computerfahrer oder eine Strecke, neu messen.
- `trackAssets`: Bilder je Strecke mit Farbverlauf als Ersatz. Neue Strecke dort und in `MEDAILLEN` eintragen.
- Unter „Auto“ steht vor dem Fahrwert das Bild des Fahrers, weil die Werte am Fahrer hängen.

## Figuren und Autos
- Alles ist im Programm gebaut, keine 3D-Dateien. `knet` verschmilzt Grundkörper (`ei`, `klotz`, `wurst`) zu einer glatten Form, `ab` schneidet weg, `fleck`, `streif` und `tupfen` legen Muster auf die Form. Körper nur für x ≥ 0 angeben, sie werden gespiegelt.
- `bakeF` macht daraus je Teil einen Zeichenschritt. Ein Material (`FIG`) für alles, der Glanz steckt in den Punkten: 0 matt (Tiere), um .7 Lack, ab 1.5 Metall. Keine schwarzen Umrisse mehr an Fahrern und Autos, nur noch in der Landschaft und an Gegenständen.
- Zwei Fassungen: fein in der Garage, sparsam im Rennen (`fein`, `garage`). Eine Prüfung begrenzt die sparsame auf 24.000 Dreiecke je Auto samt Fahrer, Deckel und Hülle.
- Kopfmitte (0/.6/0) und Größe sind bei allen gleich, sonst sitzen Hüte (`FIT`) und Brillen (`FACE`) schief. Räder stehen bei allen Autos gleich, vordere Stoßkante bei z 2,3. Aussehen ändert nie Trefferflächen oder Fahrwerte.
- `KRAGEN`: eigener Halsschmuck je Fahrer. Ein Teil unter „Hals“ ersetzt ihn ganz. `COAT`: Farben, die ein Sonderlack übermalt, bei neuen Farben mitziehen.
- `GRUND`: Hintergrund der Fahrerbilder, ähnliche Köpfe (Ferkel, Axolotl, Nacktmull) weit auseinander.

## Bestenliste (`tafel`)
- Zu jedem beendeten Rennen kommt eine Kurzzeile nach `rallye/board/ID` (`zeile`), lesbar für alle, ohne `u`. Reihenfolge beim Übertragen: erst `races`, dann `board`, das prüft die Datenbank.
- Alle Tabellen rechnet das Handy aus den Zeilen (`rechne`, `besten`, `liga`). Neue Rekorde: Eintrag in `CAT`. Neue Felder nur in `zeile`, alte Zeilen haben sie dann nicht.
- „Ich“ und Profile anderer: `person`. Rekorde stehen je Strecke in einer Karte mit Bild, ohne Strecke unter „Auf allen Strecken“.
- Bestzeiten je Strecke (`ort`), alte Zeilen ohne Strecke zählen zum Fjord.
- Bestzeiten nur bei 3 Runden und den Tempos 3 („mittel“) und 5 („rasant“), streng getrennt (`giltT(q,tempo)`, Kennungen `z5-`, `b5-`, `sp5`). Rasant kam am 30.12.2026 dazu, weil Basti es mit Absicht fährt. Streckenwahl und Rekordliste zeigen das eingestellte Tempo. Liga nur Rennen mit Freunden: 1 Punkt fürs Ankommen, 1 je geschlagenem Freund (zu sechst also höchstens 6). Gäste stehen erst nach dem Anmelden in den Listen.
- Zielzeiten (`k.done`) sind auf Tausendstel genau zurückgerechnet und gehen mit drei Stellen ins Netz, sonst sehen zwei Handys verschiedene Sieger. Anzeige in Hundertsteln, bei Gleichstand Tausendstel. Fotofinish: höchstens `BEL.KNAPP` (0,1 s), `kn` in der Zeile ist der Vorsprung beim Sieg.
- Zeilen werden unter `rallye_tafel` gemerkt, geladen wird nur Neues (`s`).

## Freischalten (`frei`)
- Nur Aussehen, nie Leistung. Frei ist: `START` (alle), alles aus Dreikampf (`DKR`), Belohnungen aus `belohnung.js` (gelten in beiden Spielen) und `WEG` (Autos und Tiere durch Rennen, gelten nur hier). Ohne Profil gilt nur `START`. Phönix und Phönix-Feuersturm nur für den Gründer.
- `belohnung.js` ist die einzige Stelle für Bedingungen, Zeichnungen und das Rechnen mit den Zeilen der Bestenliste. Dreikampf lädt sie von `/Rallye/belohnung.js`. Nach jeder Änderung `python3 tools/einbauen.py` ausführen (trägt sie in `index.html` ein).
- `DKR` ist wörtlich aus Dreikampf geholt: ändern sich dort Regeln, `node tools/dreikampf-regeln.mjs PFAD/index.html index.html` ausführen, nie von Hand ändern.
- Neue Sachen immer hinten an die Listen und an `DK` hängen (Reihenfolge steht in Einstellungen und im Netz).
- Der Knopf in der Garderobe heißt „Speichern“ (Wunsch von Basti), bei Gesperrtem „Zurück“, weil dann nichts gespeichert wird.
- Anprobe: Gesperrtes liegt in `probe`, gespeichert und an andere geschickt wird nur `echt(...)`. Neue Stellen, die das eigene Aussehen weitergeben, müssen `echt` benutzen.
- Hinweis `gruss` (einmal je Gerät, später nur, wenn etwas Getragenes gesperrt ist): zeigen statt erklären. Großes Bild mit Balken, drei schnell erreichbare Belohnungen (`naechste`, geordnet nach `MUEHE`), höchstens zwei kurze Sätze. Nur Zahlen nennen, die stimmen („Ohne Hut“ ist keine Sache).
- Pokale auf dem Schild (`pokale`): je gehaltenem Rekord einer (höchstens fünf), ein großer ab dem ersten Ligasieg.

## Auswertung (`ausw`, `auswertung.js`)
- Wo es beim Fahren hakt, wird je Strecke getrennt gerechnet (`X.bahnen`).
- Nur für den Gründer, zu finden im Profil. `auswertung.js` wird erst beim Öffnen geladen und rechnet aus `rallye/races`.
- Freigabe je Gerät: `rallye/leitung/ANMELDUNG` muss gleich `rallye/kennwort` sein (Basti legt es in der Konsole an, mindestens acht Zeichen). Das Kennwort nie ins Projekt schreiben. Ändert er es, sind alle Geräte wieder gesperrt.
- Aufbau: eine Übersicht mit sechs Fragen und je einer Antwort (`antworten`), dahinter die Einzelheiten (`S`). Keine Prozente unter der Mindestmenge, stattdessen „3 von 10“ und wie viel noch fehlt. Keine Fachwörter, keine Abschnittsnummern ohne Ortsangabe (`wo`).
- Jede Zahl nennt ihre Grundlage. Urteile nur über Zufall hinaus (`bereich`), darunter „zu wenig Daten“, Mindestmengen in `MIN`. Einträge mit dem Namen „Test“ und Zeiten unter 50 s fallen heraus.
- `wirkung` (ab 2026-12-28.5): je Gegenstand Anzahl und gewonnene Plätze sechs Sekunden nach dem Einsatz, `ohne` ist der Vergleich ohne Einsatz.
- Eine Seite zum Mitschauen von Spielern ist ausdrücklich nicht gewünscht.

## Tiere (`TRAITS`)
- Am 28.12.2026 ausgeglichen (Bastis Auftrag). Nach jeder Änderung an `TRAITS` oder am Fahren `python3 tools/fair.py 3000` und `python3 tools/fair.py 3000 STRECKE` (dahinter wahlweise das Tempo) für die anderen Strecken laufen lassen und in `auswertung.js` `FAIR` auf die neue Version setzen.
- Zum Ausgleichen nur `v` und `a` ändern, nie `t` (Lenkung). `v` ist sehr empfindlich: 0,01 sind rund 0,8 s je Rennen.

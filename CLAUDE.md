# Dreikampf Rallye

- Alles steckt in `index.html` (three.js 0.147 von jsdelivr, kein Build). Kommentare und Texte auf Deutsch, Texte ohne Fachbegriffe.
- Sebastian ist kein Programmierer: Änderungen kurz und alltagssprachlich erklären.
- Nur Tiere und Haustier-Autos aus Dreikampf verwenden. Reines Rennspiel, keine anderen Spielarten hineinmischen.
- Das Fahrgefühl ist abgestimmt. Lenkung und Drift (`drive`, `steerNow`) nur auf ausdrücklichen Wunsch ändern.
- Einstellungen liegen im Browser unter `elchtest`. Schlüssel mit `dk_` gehören Dreikampf (gleiche Adresse): nur lesen, nie schreiben.

## Mehrspieler
- Firebase-Projekt `dreikampf`, nur Realtime Database unter `rallye/rooms/CODE`. Firestore gehört Dreikampf und bleibt unberührt.
- `meta` Spielleitung und Rennen, `p` Leute im Raum, `s` laufender Stand (10 mal pro Sekunde), `ev` Gegenstände und Treffer.
- Jedes Handy rechnet nur Autos mit `k.mine`. Computerfahrer und Verschwundene rechnet `driver()`. Fremde Autos laufen über `follow()`.
- Ob ein Treffer zählt, entscheidet das Handy des Getroffenen.
- Feldlängen in `pack2`/`take` und `card`/`read` gehören zusammen. Regeln in `database.rules.json` mitziehen und Sebastian sagen, dass er sie in der Konsole neu einfügen muss.
- Der Knopf „Mit Freunden fahren“ erscheint nur auf github.io und localhost.

## Ton
- `mkSound` erzeugt alles selbst (keine Dateien): `sfx` Geräusche, `song` Musik, `motor`. Rangfolge: Treffer, Turbo und Gegenstände, Musik, ganz hinten der Motor.
- Alles in D-Dur. `LV` sind gemessene Pegel: neue Geräusche nachmessen, nicht nach Gefühl einstellen.
- Der Motor muss bei gleichem Tempo leise werden (Sebastian fand das Dauergeräusch nervig).

## Aufzeichnung der Rennen
- Ein Eintrag je Rennen und Mensch (`rec…`), erst auf dem Handy (`rallye_queue`), dann nach `rallye/races/ID`. Niemand kann Einträge lesen oder ändern, bis Bestenliste und Auswertung gebaut sind.
- Bei neuen Feldern `VER` hochzählen und die Obergrenze von 4000 Zeichen beachten.

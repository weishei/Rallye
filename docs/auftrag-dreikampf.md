# Auftrag für Dreikampf: Rallye-Belohnungen im Quiz tragen

Auftraggeber: Basti (Freigabe Rallye-Stufe 4, 28.12.2026). Dieser Auftrag ändert das Repo **Dreikampf**, nicht dieses hier.

## Ziel
Wer in der Rallye etwas gewinnt (14 Belohnungen, z. B. Rennhelm oder Siegerkranz), kann es auch im Quiz anziehen. Gesperrtes steht dort mit Bedingung („Rallye: 3 Rennen beenden“).

## Regeln
- Quiz-Level, XP, Monatsliga und alle bestehenden Freischaltungen bleiben unverändert.
- Zeichnungen, Bedingungen und Rechnung stehen nur in `/Rallye/belohnung.js` (gleiche Adresse, github.io). Nichts davon nach Dreikampf kopieren.
- Fehlt die Datei oder gibt es keine Verbindung, läuft das Quiz wie bisher.
- Keine Profil-Kennungen anzeigen oder protokollieren.

## Änderung
Fünf Stellen in `index.html`. Das Skript bricht ab, wenn eine Stelle nicht genau einmal vorkommt (geprüft mit Dreikampf 99b113e). Dann die Stelle von Hand sinngemäß anpassen. Einmal im Dreikampf-Ordner ausführen:

```python
s=open('index.html',encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r('\n<script>\n','\n<script src="/Rallye/belohnung.js"></script>\n<script>\n')
r('UNLOCKS[i]=["für alle (Neujahr 2027)",()=>true];});','''UNLOCKS[i]=["für alle (Neujahr 2027)",()=>true];});
/* ========== Rallye-Belohnungen: Zeichnungen, Bedingungen und Rechnung stehen in /Rallye/belohnung.js. Fehlt die Datei, läuft das Quiz unverändert ========== */
const RY=window.RALLYE||null;
if(RY){const _h=hatSvg,_g=glSvg,_d=handSvg,_n=neckSvg,_f=fxSvg,_r=frameSvg,_c=cheerFx;
 hatSvg=(i,x,y)=>RY.Z.hut(i,x,y)||_h(i,x,y);glSvg=(i,a,b,y)=>RY.Z.brille(i,a,b,y)||_g(i,a,b,y);handSvg=(i,x,y)=>RY.Z.hand(i,x,y)||_d(i,x,y);
 neckSvg=(i,x,y)=>RY.Z.hals(i,x,y)||_n(i,x,y);fxSvg=(i,f,x,y)=>RY.Z.fx(i,f)||_f(i,f,x,y);frameSvg=(i,q)=>RY.Z.rahmen(i,q)||_r(i,q);
 cheerFx=id=>{const c=id||profOf(ME).eq.cheer;if(RY.JUBEL[c])fxParticles(RY.JUBEL[c]);else _c(id);};
 Object.assign(BGX,RY.BG);Object.assign(ITEMS,RY.ITEMS);Object.keys(RY.ITEMS).forEach(i=>{UNLOCKS[i]=[RY.text(i),a=>RY.frei(i,a.u,ME)];});}''')
r('unlocked:Object.assign({},NY_FREE),nemesis','unlocked:Object.assign({},NY_FREE,RY?RY.offen(u,ME):{}),nemesis')
r('''(CHEER_ICON[o.v]||"🚫")''','''(CHEER_ICON[o.v]||(RY&&RY.ICON[o.v])||"🚫")''')
r('''  DB.collection("profiles").onSnapshot(s=>''','''  if(RY)setTimeout(()=>RY.start({token:()=>firebase.auth().currentUser.getIdToken(),ich:()=>ME,alias:()=>ALIAS,neu:()=>applyAlias()}),3000);
  DB.collection("profiles").onSnapshot(s=>''')
open('index.html','w',encoding='utf-8').write(s)
```

Was die Stellen tun: 1. Datei laden, 2. Zeichnungen und Bedingungen anhängen, 3. Leute ohne Quizspiel, 4. Symbol für den Jubel, 5. Zahlen aus der Rallye holen (Realtime Database `rallye/board`, nur lesen).

## Prüfen
- Syntax-Prüfung und Hook-Kopie wie in der CLAUDE.md beschrieben.
- Garderobe: Unter Hut steht „Rennhelm“, unter Jubel „Zieleinlauf“, gesperrt mit Hinweis.
- `UNLOCKS` und `ITEMS` haben je 14 Einträge mehr, Level und XP aller Personen sind vorher und nachher gleich.
- Mit blockierter `belohnung.js` startet das Quiz ohne Fehler.

## Danach
- Version wie üblich hochzählen, veröffentlichen.
- In die CLAUDE.md: „Rallye-Belohnungen kommen aus /Rallye/belohnung.js (Block RY). Werden Freischalt-Regeln (`UNLOCKS`, `LEVEL_ITEMS`, `BADGE_ITEMS`, `FIG_LOCK`, `buildProg`) geändert oder neue Gegenstände ergänzt, muss die Rallye nachziehen: dort `tools/dreikampf-regeln.mjs` ausführen und neue Gegenstände in `DK` eintragen.“

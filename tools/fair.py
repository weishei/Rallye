# Fairness der Tiere prüfen: lässt Proberennen laufen und vergleicht die sechs Eigenheiten.
# Vorher: npm i three@0.147.0, pip install playwright. Aufruf im Projektordner: python3 tools/fair.py 3000
# Fair: Siege nahe 20 %, Autopilot nahe 0 s.
import json,sys,os
from playwright.sync_api import sync_playwright
from statistics import mean,stdev
lib=open('node_modules/three/build/three.min.js').read()
NAM=['Pinguin/Hase','Dackel/Tiger/Phönix','Axolotl/Oktopus','Faultier/Löwe','Ferkel/Taube','Waschbär/Nacktmull']
JS='''([W,n,s])=>{const t=__test,CA=t.LISTS.who,O=[];CA.forEach(c=>{if(W)Object.assign(c,W[c.t0])});for(let r=0;r<n;r++){t.S.lvl=2;t.S.pace=3;t.S.who=1+(s+r)%12;t.race();let k=0,pk=0,rv=0;while(!t.karts.every(k=>k.done)&&k++<30*200){const go=t.mode==='race';t.inp.id=1;t.inp.val=go&&!t.me.done?t.aiSteer(t.me,1/30):0;if(t.me.item&&(pk++>40)){t.useItem(t.me);pk=0}t.tick(1/30)}
 O.push([t.me.c.t0,t.me.done,t.rankOf(t.me),t.karts.filter(k=>k!==t.me).sort((a,b)=>a.done-b.done).map(k=>[k.c.t0,k.done])])}return O}'''
def lauf(W,n=400,seite=[None]):
    if not seite[0]:
        p=sync_playwright().start();b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':390,'height':760})
        pg.route('**/three@0.147.0/**',lambda r:r.fulfill(body=lib,content_type='application/javascript'));pg.route('**/fonts.g*/**',lambda r:r.abort());pg.add_init_script("window.__hold=1;localStorage.setItem('elchtest','{\"seen\":true,\"v2\":1,\"v3\":1,\"snd\":false,\"who\":1}')");pg.goto('file://'+os.path.abspath('index.html'));pg.wait_for_timeout(3000);seite[0]=(p,b,pg)
    O=[]
    for i in range(0,n,24):O+=seite[0][2].evaluate(JS,[W,24,i])
    return O
def werte(O):
    R=[]
    for i in range(6):
        ai=[t for o in O for c,t in o[3] if c==i];s=sum(o[3][0][0]==i for o in O);me=[o[1] for o in O if o[0]==i]
        R.append(dict(n=len(ai),sieg=s/len(ai),ai=mean(ai),aie=stdev(ai)/len(ai)**.5,me=mean(me),mee=stdev(me)/len(me)**.5,mn=len(me)))
    return R
def zeig(R):
    ma=mean(r['ai'] for r in R);mm=mean(r['me'] for r in R)
    for n,r in zip(NAM,R):print(f"{n:22s} Siege {r['sieg']*100:4.1f}% (n={r['n']})  Computer {r['ai']-ma:+.2f}s ±{r['aie']*2:.2f}  Autopilot {r['me']-mm:+.2f}s ±{r['mee']*2:.2f}")
if __name__=='__main__':
    zeig(werte(lauf(None,int(sys.argv[1]) if len(sys.argv)>1 else 720)))

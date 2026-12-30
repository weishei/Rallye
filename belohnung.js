/* Rallye-Belohnungen für beide Spiele: Rechnen, Bedingungen und Zeichnungen an einer Stelle.
   Die Rallye trägt diese Datei fest in index.html (tools/einbauen.py), Dreikampf lädt sie von /Rallye/belohnung.js.
   Koordinaten der Zeichnungen wie in Dreikampf (Figur 100 x 100). Belohnungen ändern nur das Aussehen, nie die Leistung. */
window.RALLYE=(()=>{
  const max=Math.max,min=Math.min;
  /* ---------- Rechnen aus den Zeilen der Bestenliste ---------- */
  /* Bestzeiten gibt es bei „mittel“ (3) und „rasant“ (5), streng getrennt. Die Untergrenzen sortieren Unmögliches aus */
  const GRENZE={3:[68,22],5:[55,18]},giltT=(q,t)=>q.t===t&&q.r===3&&q.z>GRENZE[t][0]&&q.b>GRENZE[t][1],gilt=q=>giltT(q,3);
  const ort=q=>q.k||'fjord'; /* Strecke; jede hat eigene Bestzeiten */
  /* Wert eines Rennens je Rekord: min = kleiner ist besser, sum = wird zusammengezählt */
  const WERT=[{id:'z',v:q=>gilt(q)&&ort(q)==='fjord'?q.z:0,min:1},{id:'b',v:q=>gilt(q)&&ort(q)==='fjord'?q.b:0,min:1},{id:'sieg',sum:1,v:q=>q.m>1&&q.pm===1?1:0},{id:'pod',sum:1,v:q=>q.f>=6&&q.e>=2&&q.pl<=3?1:0},
    {id:'d',v:q=>q.d},{id:'s',sum:1,v:q=>q.s},{id:'tu',v:q=>q.tu},{id:'tr',v:q=>q.tr},{id:'au',v:q=>q.au},{id:'ab',v:q=>q.ab},{id:'kn',v:q=>q.kn>0?q.kn:0,min:1},
    {id:'zs',v:q=>gilt(q)&&ort(q)==='schanze'?q.z:0,min:1},{id:'bs',v:q=>gilt(q)&&ort(q)==='schanze'?q.b:0,min:1},{id:'sp',v:q=>gilt(q)&&q.sp>0?q.sp:0},
    ...['gezeiten','hafen','geysir','sturm','monaco'].flatMap(o=>[{id:'z-'+o,v:q=>gilt(q)&&ort(q)===o?q.z:0,min:1},{id:'b-'+o,v:q=>gilt(q)&&ort(q)===o?q.b:0,min:1}]),
    ...['fjord','schanze','gezeiten','hafen','geysir','sturm','monaco'].flatMap(o=>[{id:'z5-'+o,v:q=>giltT(q,5)&&ort(q)===o?q.z:0,min:1},{id:'b5-'+o,v:q=>giltT(q,5)&&ort(q)===o?q.b:0,min:1}]),{id:'sp5',v:q=>giltT(q,5)&&q.sp>0?q.sp:0}]; /* kn = Vorsprung beim Sieg in Sekunden */
  const KNAPP=.1; /* bis hierher heißt es Fotofinish */
  /* Zusammengeführte Profile und mitgenommene Gast-Rennen zählen für eine Person */
  const rechne=(rows,paare)=>{const V={...paare};for(const q of Object.values(rows))if(q.l&&q.von!==q.zu&&!V[q.von])V[q.von]=q.zu;const wo=k=>{let n=0;while(V[k]&&n++<8)k=V[k];return k};
    const L=Object.entries(rows).filter(([,q])=>!q.l).map(([id,q])=>({...q,id,p:wo(q.p)})),M={};for(const q of L){const m=M[q.p]=M[q.p]||{p:q.p,n:'',w:q.w,a:0,ok:0};if(!q.g)m.ok=1;if(q.a>=m.a){m.a=q.a;m.w=q.w;if(q.n)m.n=q.n}else if(!m.n)m.n=q.n}
    for(const q of Object.values(rows))if(q.l){const m=M[wo(q.zu)];if(m){m.ok=1;if(!m.n&&q.n)m.n=q.n}} /* wer sich nach dem ersten Rennen anmeldet, steht sofort in den Listen */
    return{L:L.filter(q=>M[q.p].ok),alle:L,M,wo}};
  const besten=(D,c)=>{const o={};for(const q of D.L){const v=c.v(q);if(!v)continue;const w=o[q.p];if(c.sum)o[q.p]={p:q.p,v:(w?w.v:0)+v,a:max(w?w.a:0,q.a)};else if(!w||(c.min?v<w.v:v>w.v)||(v===w.v&&q.a<w.a))o[q.p]={p:q.p,v,a:q.a}}return Object.values(o).sort((a,b)=>(c.min?a.v-b.v:b.v-a.v)||a.a-b.a)};
  const mk=t=>{const d=new Date(t);return d.getFullYear()*12+d.getMonth()};
  /* Liga: 1 Punkt fürs Ankommen, 1 für jeden geschlagenen Freund */
  const liga=(D,m)=>{const o={};for(const q of D.L){if(q.m<2||mk(q.a)!==m)continue;const w=o[q.p]=o[q.p]||{p:q.p,v:0,n:0,s:0};w.v+=1+max(0,min(q.m,3)-q.pm);w.n++;if(q.pm===1)w.s++}return Object.values(o).sort((a,b)=>b.v-a.v||b.s-a.s||a.n-b.n)};
  /* Was jemand bisher geschafft hat */
  const LEER={rennen:0,freunde:0,fsiege:0,erster:0,start:0,turbo:0,drift:0,best:0,rekord:0,meister:0,halte:0,foto:0};
  const werte=D=>{const W={},w=p=>W[p]=W[p]||{...LEER},bz={},top={},mon={};
    for(const q of [...D.alle].sort((a,b)=>a.a-b.a)){const x=w(q.p);x.rennen++;if(q.m>1){x.freunde++;if(q.pm===1)x.fsiege++;mon[mk(q.a)]=1}if(q.f>=6&&q.e>=2&&q.pl===1)x.erster++;if(q.kn>0&&q.kn<=KNAPP+1e-6)x.foto++;x.start+=q.s?1:0;x.turbo+=+q.tu||0;x.drift=max(x.drift,+q.d||0);
      if(GRENZE[q.t]&&giltT(q,q.t)){const o=q.p+'|'+ort(q)+'|'+q.t;if(bz[o]&&q.z<bz[o]-.0005)x.best++;bz[o]=min(bz[o]||999,q.z)}
      if(D.M[q.p].ok)for(const c of WERT){if(c.sum||c.id==='ab')continue;const v=c.v(q),t=top[c.id];if(!v||(t&&!(c.min?v<t.v-.0005:v>t.v+.0005)))continue;if(t&&t.p!==q.p)x.rekord++;top[c.id]={p:q.p,v}}}
    for(const c of WERT){const b=besten(D,c)[0];if(b)w(b.p).halte++}
    const jetzt=mk(Date.now());for(const m in mon)if(+m<jetzt){const b=liga(D,+m)[0];if(b)w(b.p).meister++}
    return W};
  /* ---------- Belohnungen: s = Platz in Dreikampf, k = Wert von oben, z = Ziel ---------- */
  const L=[{id:'rennhelm',s:'hat',n:'Rennhelm',k:'rennen',z:3,t:'3 Rennen beenden'},
    {id:'fliegerbrille',s:'gl',n:'Fliegerbrille',k:'rennen',z:10,t:'10 Rennen beenden'},
    {id:'zielflagge',s:'hand',n:'Zielflagge',k:'fsiege',z:1,t:'1 Rennen gegen Freunde gewinnen'},
    {id:'siegerkranz',s:'neck',n:'Siegerkranz',k:'fsiege',z:5,t:'5 Rennen gegen Freunde gewinnen'},
    {id:'stoppuhr',s:'neck',n:'Stoppuhr',k:'best',z:5,t:'5-mal die eigene Bestzeit verbessern'},
    {id:'reifenqualm',s:'fx',n:'Reifenqualm',k:'drift',z:6,t:'6 Sekunden am Stück driften',e:' s'},
    {id:'fr_karo',s:'frame',n:'Zielkaro',k:'start',z:10,t:'10 perfekte Starts'},
    {id:'garage',s:'bg',n:'Garage am Fjord',k:'freunde',z:10,t:'10 Rennen mit Freunden fahren'},
    {id:'zieleinlauf',s:'cheer',n:'Zieleinlauf',k:'rekord',z:1,t:'1 fremden Rekord brechen'},
    {id:'t_blitzstart',s:'title',n:'Blitzstarter',k:'start',z:25,t:'25 perfekte Starts'},
    {id:'t_drift',s:'title',n:'Driftkönig',k:'turbo',z:150,t:'150 Drift-Turbos zünden'},
    {id:'t_rekord',s:'title',n:'Rekordjäger',k:'rekord',z:5,t:'5 fremde Rekorde brechen'},
    {id:'t_rallye',s:'title',n:'Rallye-Meister',k:'meister',z:1,t:'1 Monat in der Rallye-Liga gewinnen'},
    {id:'t_foto',s:'title',n:'Fotofinish',k:'foto',z:1,t:'1 Rennen mit höchstens 0,1 Sekunden Vorsprung gewinnen'}];
  const BY=Object.fromEntries(L.map(b=>[b.id,b])),hat=(b,w)=>!!w&&w[b.k]>=b.z-1e-6;
  /* ---------- Zeichnungen ---------- */
  const g=(x,y,b)=>'<g transform="translate('+x+' '+y+')">'+b+'</g>',karo=(x,y,s,n,m)=>{let o='';for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i+j)%2)o+='<rect x="'+(x+i*s)+'" y="'+(y+j*s)+'" width="'+s+'" height="'+s+'" fill="#1b1c23"/>';return o};
  const Z={
    hut:(i,x,y)=>i==='rennhelm'?g(x,y,'<path d="M-14 4Q-16-18 0-19Q16-18 14 4z" fill="#c23b2c"/><path d="M-3.400-18.700Q0-19.500 3.400-18.700L4 4H-4z" fill="#fff"/><circle cx="0" cy="-8" r="5" fill="#fff" stroke="#1b1c23" stroke-width="1.200"/><path d="M-1.600-10L.6-11.200V-5" stroke="#1b1c23" stroke-width="1.800" fill="none"/><path d="M-16 2Q0-3 16 2L15 6Q0 1-15 6z" fill="#1b1c23"/><path d="M-9.500-11Q-7-15-4.500-16" stroke="#fff" stroke-width="1.600" opacity=".6" fill="none" stroke-linecap="round"/>'):'',
    brille:(i,a,b,y)=>i==='fliegerbrille'?'<path d="M'+(a-15)+' '+(y-3)+'H'+(b+15)+'" stroke="#6b4426" stroke-width="4"/><path d="M'+(a+4)+' '+y+'H'+(b-4)+'" stroke="#c98b3a" stroke-width="3"/>'+[a,b].map(c=>'<circle cx="'+c+'" cy="'+y+'" r="6" fill="#bfe6ef" stroke="#c98b3a" stroke-width="2.400"/><path d="M'+(c-3)+' '+(y+1)+'l3.600-4" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>').join(''):'',
    hand:(i,x,y)=>i==='zielflagge'?g(x,y,'<path d="M-6 10V-17" stroke="#8a5a33" stroke-width="2.200" stroke-linecap="round"/><g transform="skewY(-7)"><rect x="-5" y="-18" width="16" height="12" fill="#fff"/>'+karo(-5,-18,4,4,3)+'<rect x="-5" y="-18" width="16" height="12" fill="none" stroke="#1b1c23" stroke-width="1"/></g>'):'',
    hals:(i,x,y)=>i==='siegerkranz'?g(x,y,[-1,1].map(e=>[[12,-4,65],[10.500,1,45],[7,5,25],[2.800,7.200,8]].map(p=>'<ellipse cx="'+e*p[0]+'" cy="'+p[1]+'" rx="2" ry="4.400" fill="'+(p[2]%2?'#3f8f4f':'#57ad62')+'" transform="rotate('+e*(90-p[2])+' '+e*p[0]+' '+p[1]+')"/>').join('')).join('')+'<path d="M0 8l-4 8M0 8l4 8" stroke="#d3303c" stroke-width="2.800" stroke-linecap="round"/><circle cx="0" cy="8" r="2.400" fill="#ffc93c"/>')
      :i==='stoppuhr'?g(x,y,'<path d="M-9-3Q-6 3 0 4Q6 3 9-3" stroke="#d3303c" stroke-width="2" fill="none"/><rect x="-1.400" y="3" width="2.800" height="3" fill="#8d97a8"/><circle cx="0" cy="11" r="6" fill="#fff" stroke="#8d97a8" stroke-width="2"/><path d="M0 11V7.400M0 11l2.400 1.400" stroke="#1b1c23" stroke-width="1.300" stroke-linecap="round"/>'):'',
    fx:(i,vorn)=>i==='reifenqualm'&&!vorn?'<g fill="#dfe5e8">'+[[14,88,9],[27,92,8],[8,76,6],[20,74,7],[86,88,9],[73,92,8],[92,76,6],[80,74,7],[14,62,4],[86,62,4]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" opacity="'+(p[2]>6?.95:.7)+'"/>').join('')+'</g>':'',
    rahmen:(i,q)=>i!=='fr_karo'?'':q?'<rect x="2.500" y="2.500" width="95" height="95" fill="none" stroke="#fff" stroke-width="5"/><rect x="2.500" y="2.500" width="95" height="95" fill="none" stroke="#1b1c23" stroke-width="5" stroke-dasharray="5"/>':'<circle cx="50" cy="50" r="47.500" fill="none" stroke="#fff" stroke-width="5"/><circle cx="50" cy="50" r="47.500" fill="none" stroke="#1b1c23" stroke-width="5" stroke-dasharray="4.974"/>'};
  const BG={garage:'<rect width="100" height="100" fill="#bfe3ea"/><path d="M0 52L18 30L32 46L52 24L74 48L88 34L100 46V66H0z" fill="#8fb0b4"/><path d="M52 24l-6 7l5-1l4 4l5-2zM18 30l-5 6l5-1l5 3z" fill="#fff"/><rect y="62" width="100" height="24" fill="#3f8a99"/><path d="M4 70h14M76 74h18M8 78h10" stroke="#bfe3ea" stroke-width="1.200"/><path d="M22 84V46L50 22L78 46V84z" fill="#a93c2e"/><path d="M30 40V84M38 33V84M62 33V84M70 40V84" stroke="#7d2a20" stroke-width=".8"/><path d="M18 50L50 21L82 50" fill="none" stroke="#f7f4ec" stroke-width="4" stroke-linejoin="round"/><rect x="33" y="52" width="34" height="32" fill="#4a3426" stroke="#f7f4ec" stroke-width="2.600"/><path d="M34 56h32M34 60h32" stroke="#d8ccb0" stroke-width="2.600"/><circle cx="28" cy="58" r="2.200" fill="#ffd98a"/><circle cx="72" cy="58" r="2.200" fill="#ffd98a"/><rect y="84" width="100" height="16" fill="#c9a273"/><path d="M0 89h100M0 95h100" stroke="#9a7148" stroke-width="1"/>'};
  const JUBEL={zieleinlauf:'emo:🏁🎉🏁'};
  /* ---------- Anschluss für Dreikampf ----------
     start({token,ich,alias,neu}): token() liefert den Anmelde-Schlüssel, ich() die eigene Kennung, alias() die Zusammenführungen, neu() zeichnet neu.
     Die Kennung verlässt das Gerät nicht: verglichen wird nur ihr Prüfwert, wie in der Rallye. */
  const DB='https://dreikampf-default-rtdb.europe-west1.firebasedatabase.app/rallye/board.json',get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const hash=async id=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('rallye:'+id)))].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');
  let mein=get('rallye_werte',{});
  /* Bei anderen steht das Stück nur im Profil, wenn sie es freigeschaltet haben */
  const frei=(id,u,ich)=>u!==ich||(mein.u===ich&&hat(BY[id],mein.w));
  const stand=(id)=>{const b=BY[id];return min(b.z,(mein.w||LEER)[b.k]||0)};
  let zuletzt=0;const lauf=async o=>{const u=o.ich();if(!u)return;zuletzt=Date.now();const T=get('rallye_tafel',{last:0,rows:{},paare:{}}),t=await o.token(),r=await fetch(DB+'?orderBy="s"&startAt='+((T.last||0)+1)+'&auth='+encodeURIComponent(t));if(!r.ok)throw new Error('Rallye '+r.status);
    const n=await r.json()||{};for(const id in n)try{const q=JSON.parse(n[id].d);if(q&&(q.l||(typeof q.p==='string'&&+q.z>0&&+q.a>0)))T.rows[id]=q;T.last=max(T.last||0,+n[id].s||0)}catch(e){}
    const A=o.alias?o.alias():{};for(const a in A)if(A[a])T.paare[await hash(a)]=await hash(A[a]);put('rallye_tafel',T);
    const D=rechne(T.rows,T.paare),w=werte(D)[D.wo(await hash(u))]||{...LEER},alt=JSON.stringify(mein);mein={u,w};put('rallye_werte',mein);if(JSON.stringify(mein)!==alt&&o.neu)o.neu()};
  /* Fehler (kein Netz, Regeln) stören das Quiz nie; nachgesehen wird auch nach der Rückkehr aus der Rallye */
  const start=o=>{const f=()=>lauf(o).catch(e=>{try{console.warn('Rallye',e)}catch(x){}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-zuletzt>60000)f()});return f()};
  return{gilt,giltT,GRENZE,ort,WERT,KNAPP,rechne,besten,liga,mk,werte,LEER,L,BY,hat,Z,BG,JUBEL,karo,start,frei,offen:(u,ich)=>Object.fromEntries(L.filter(b=>frei(b.id,u,ich)).map(b=>[b.id,1])),stand,ICON:{zieleinlauf:'🏁'},ITEMS:Object.fromEntries(L.map(b=>[b.id,{s:b.s,n:b.n}])),text:id=>'Rallye: '+BY[id].t}})();

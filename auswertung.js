/* Auswertung der Rallye, nur für den Gründer. Wird vom Spiel erst beim Öffnen geladen.
   Rechnet aus den vollständigen Renneinträgen (rallye/races). Jede Zahl nennt ihre Grundlage,
   unter der Mindestmenge steht „zu wenig Daten“ statt eines Urteils. h = Listen aus dem Spiel. */
window.AUSWERTUNG=h=>{
  const {esc,CAST,GARAGE,TRAITS,ITEMS,P,N}=h,min=Math.min,max=Math.max;
  const sum=a=>a.reduce((x,y)=>x+y,0),mit=a=>a.length?sum(a)/a.length:0,med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0},kom=(x,n=1)=>x.toFixed(n).replace('.',','),pz=(k,n)=>n?Math.round(k/n*100)+' %':'–',mal=(n,a,b)=>n.toLocaleString('de-DE')+' '+(n===1?a:b),werte=o=>sum(Object.values(o||{}).map(Number));
  /* Vertrauensbereich eines Anteils (Wilson): z 2,58 = 99 % bei vielen Vergleichen, 1,96 = 95 % */
  const bereich=(k,n,z)=>{const p=k/n,d=1+z*z/n,m=(p+z*z/2/n)/d,s=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return[m-s,m+s]};
  const uhr=t=>{const x=Math.round(t);return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
  const FAIR='2026-12-28.6'; /* ab hier gelten die ausgeglichenen Tiere; ändern sich TRAITS, hier die neue Version eintragen */
  const MIN={tier:60,gegner:20,ding:20,wirkung:20,fahren:20,geraet:10};
  const wenig=(n,z)=>`zu wenig Daten, ab ${z}`;
  /* ---------- Vorbereiten ---------- */
  const lesen=(roh,paare)=>{const wo=k=>{let n=0;while(paare[k]&&n++<8)k=paare[k];return k},L=[],U={},V={};
    for(const v of roh)try{const o=JSON.parse(v.d);if(o.typ==='link'){if(o.von!==o.zu)V[o.von]=o.zu;continue}if(o.pk&&v.u)U[v.u]=U[v.u]||o.pk;o.u0=v.u;L.push(o)}catch(e){}
    for(const k in V)if(!paare[k])paare[k]=V[k];const aus=o=>o.name==='Test'||(o.zeit>0&&o.zeit<50);
    const R=L.filter(o=>!aus(o)&&o.at>0);for(const o of R){const pk=o.pk||U[o.u0];o.wer=pk?wo(pk):'u'+o.u0;delete o.u0}
    const M={};for(const o of R.sort((a,b)=>a.at-b.at)){const m=M[o.wer]=M[o.wer]||{n:'',w:o.tier};m.w=o.tier;if(o.name)m.n=o.name}
    return{R,M,raus:L.length-R.length}};
  const name=(D,k)=>D.M[k]&&D.M[k].n||'Ohne Namen';
  /* Ein gemeinsames Rennen kommt von mehreren Handys, für die Balance zählt es einmal */
  const einmal=F=>{const g={};for(const o of F){const k=o.rennen||o.id;if(!g[k])g[k]=o}return Object.values(g)};
  /* ---------- Rechnen ---------- */
  const rechne=D=>{const R=D.R,F=R.filter(o=>o.zeit>0&&!o.abbruch),A=R.filter(o=>o.abbruch),E=einmal(F),X={R,F,A,E,D};
    /* Eigenheiten: Computerfahrer fahren alle gleich, Unterschiede kommen nur vom Tier. Zwei Tiere teilen sich eine Eigenheit */
    X.tiere=TRAITS.map((t,i)=>({t,namen:CAST.filter(c=>c.t0===i&&!c.own).map(c=>c.name),ids:CAST.filter(c=>c.t0===i).map(c=>c.id),n:0,k:0,e:0}));
    for(const o of E){if(o.ver<FAIR)continue;const C=(o.feld||[]).filter(f=>f[2]===0&&f[3]>0);if(C.length<3)continue;C.forEach((f,i)=>{const q=X.tiere.find(x=>x.ids.includes(f[0]));if(q){q.n++;q.e+=1/C.length;if(i===0)q.k++}})}
    for(const q of X.tiere){q.soll=q.n?q.e/q.n:0;const[a,b]=q.n?bereich(q.k,q.n,2.58):[0,1];q.urteil=q.n<MIN.tier?0:a>q.soll?1:b<q.soll?-1:2}
    /* Gegnerstärken: nur allein gefahren, volles Feld */
    X.gegner=[1,2,3].map((l,i)=>{const L=R.filter(o=>o.gegner===l&&o.menschen===1),f=L.filter(o=>o.zeit>0&&!o.abbruch),k=f.filter(o=>o.platz===1).length,z=[[.6,.85],[.3,.6],[.1,.4]][i],[a,b]=f.length?bereich(k,f.length,1.96):[0,1];return{n:f.length,k,ab:L.length-f.length,alle:L.length,platz:mit(f.map(o=>o.platz)),z,t:['Leicht','Mittel','Stark'][i],urteil:f.length<MIN.gegner?0:a>z[1]?1:b<z[0]?-1:2}});
    /* Gegenstände */
    const zs=(k,i)=>sum(R.map(o=>+((o[k]||{})[i])||0)),pak=sum(R.map(o=>werte(o.paket)));
    X.dinge=Object.keys(ITEMS).map(i=>{const q={i,n:ITEMS[i].n.split('\n')[0],pak:zs('paket',i),be:zs('benutzt',i),tr:zs('treffer',i),wn:0,ws:0};for(const o of R){const w=(o.wirkung||{})[i];if(w){q.wn+=w[0];q.ws+=w[1]}}return q}).sort((a,b)=>b.pak-a.pak);X.pak=pak;
    X.ohne=[0,0];for(const o of R){const w=(o.wirkung||{}).ohne;if(w){X.ohne[0]+=w[0];X.ohne[1]+=w[1]}}
    X.ball={be:zs('benutzt','snow')+zs('benutzt','snow3'),tr:zs('treffer','snow')};
    /* Fahrgefühl */
    X.neben=Array.from({length:24},(_,i)=>sum(F.map(o=>+((o.nebenwo||{})[i])||0))/max(1,F.length));
    X.start={p:F.filter(o=>(o.schub||{}).startperfekt).length,g:F.filter(o=>(o.schub||{}).startgut).length,z:F.filter(o=>(o.start||{}).zuviel).length};X.start.o=F.length-X.start.p-X.start.g-X.start.z;
    X.turbo=F.map(o=>(o.schub||{}).turbo||0);X.sog=F.map(o=>(o.schub||{}).sog||0);
    /* Nutzung */
    const G={};for(const o of R){const g=G[o.wer]=G[o.wer]||{k:o.wer,f:0,a:0,m:0,z:0,o:null};o.abbruch?g.a++:g.f++;if(o.menschen>1)g.m++;if(o.at>g.z){g.z=o.at;g.o=o}}X.leute=Object.values(G).sort((a,b)=>b.f+b.a-a.f-a.a);
    /* Technik */
    const T={};for(const o of R){const t=o.technik;if(!t||!t.fps)continue;const g=T[o.geraet]=T[o.geraet]||{g:o.geraet,L:[]};g.L.push(o)}X.technik=Object.values(T);
    X.funde=funde(X);return X};
  /* Nur was über Zufall hinausgeht oder klar gezählt ist */
  const funde=X=>{const o=[];for(const q of X.tiere)if(q.urteil===1||q.urteil===-1)o.push(`${q.namen.join(' und ')} gewinnen zu ${q.urteil>0?'oft':'selten'}: ${pz(q.k,q.n)}, erwartet ${Math.round(q.soll*100)} % (${q.n} Starts)`);
    for(const q of X.gegner)if(q.urteil===1||q.urteil===-1)o.push(`Gegner „${q.t}“ sind zu ${q.urteil>0?'leicht':'schwer'}: Sieg in ${pz(q.k,q.n)} (${q.n} Rennen)`);
    const n=X.F.length;if(n>=MIN.fahren){const s=sum(X.neben),i=X.neben.indexOf(max(...X.neben));if(X.neben[i]>.4&&X.neben[i]>s/24*3)o.push(`Problemstelle: In Abschnitt ${i+1} sind alle zusammen im Schnitt ${kom(X.neben[i])} s je Rennen neben der Strecke (${n} Rennen)`);
      const[,b]=bereich(X.sog.filter(x=>x>0).length,n,1.96);if(b<.5)o.push(`Windschatten wird kaum genutzt: nur in ${pz(X.sog.filter(x=>x>0).length,n)} der Rennen`);const[a]=bereich(X.start.z,n,1.96);if(a>.3)o.push(`Start zu schwierig: ${pz(X.start.z,n)} geben zu viel Gas`)}
    if(X.R.length>=MIN.fahren){const[a]=bereich(X.A.length,X.R.length,1.96);if(a>.2)o.push(`Viele Abbrüche: ${pz(X.A.length,X.R.length)} von ${X.R.length} Rennen`)}
    for(const t of X.technik){const l=t.L.filter(q=>q.technik.fps<45).length;if(t.L.length>=MIN.geraet&&bereich(l,t.L.length,1.96)[0]>.1)o.push(`${GER[t.g]||esc(t.g)}: ${pz(l,t.L.length)} der Rennen laufen ruckelig`)}
    return o};
  const GER={ios:'iPhone und iPad',android:'Android',computer:'Computer'};
  /* ---------- Anzeige ---------- */
  const urt=(u,txt)=>`<em class="u${u===2?' ok':u===0?'':' an'}">${txt}</em>`,balken=(v,a,b)=>`<div class="skala">${a!==undefined?`<s style="left:${a*100}%;width:${max(1.2,(b-a)*100)}%"></s>`:''}<i style="width:${min(100,v*100)}%"></i></div>`;
  const zeile=(t,k,w,bar,u)=>`<li><div><b>${t}</b><strong>${w}</strong></div>${bar||''}<div><small>${k}</small>${u||''}</div></li>`;
  const kachel=(a,b)=>`<div><b>${a}</b><span>${b}</span></div>`,tag=t=>new Date(t).toLocaleDateString('de-DE',{day:'numeric',month:'short'});
  const S={
    ueberblick:X=>`<div class="werte">${kachel(X.E.length,'Rennen beendet')}${kachel(X.A.length,'abgebrochen')}${kachel(X.leute.length,'Fahrer')}${kachel(X.F.length?uhr(mit(X.F.map(o=>o.zeit))):'–','Minuten je Rennen')}</div><h3>Das fällt auf</h3>${X.funde.length?`<ul class="funde">${X.funde.map(t=>`<li>${t}</li>`).join('')}</ul>`:`<p>${X.F.length<MIN.fahren?`Noch zu wenig Daten für Urteile. Es sind ${mal(X.F.length,'Rennen','Rennen')}, ab ${MIN.fahren} wird es aussagekräftig, für die Tiere ab etwa ${MIN.tier*6/5>>0}.`:'Nichts Auffälliges. Alle geprüften Werte liegen im Rahmen.'}</p>`}`,
    balance:X=>{const best=max(.34,...X.tiere.map(q=>q.n?q.k/q.n:0));return`<h3>Eigenheiten der Tiere</h3><p>Wie oft gewinnt ein Computerfahrer gegen die anderen Computerfahrer? Der helle Strich ist fair. Gezählt wird ab dem Ausgleich vom 28. Dezember.</p><ul class="aw">${X.tiere.map(q=>zeile(q.namen.map(esc).join(', '),`${esc(q.t.trait)}. ${mal(q.n,'Start','Starts')}`,pz(q.k,q.n),q.n?balken(q.k/q.n/best,q.soll/best,q.soll/best):'',urt(q.urteil,q.urteil===0?wenig(q.n,MIN.tier):q.urteil===2?'fair':q.urteil>0?'zu stark':'zu schwach'))).join('')}</ul>
      <h3>Gegnerstärken</h3><p>Siege allein gegen fünf Computerfahrer. Der helle Bereich ist ein Vorschlag, wie oft man gewinnen sollte.</p><ul class="aw">${X.gegner.map(q=>zeile(q.t,`${mal(q.n,'Rennen','Rennen')}${q.n?', im Schnitt Platz '+kom(q.platz):''}${q.ab?', '+q.ab+' abgebrochen':''}`,pz(q.k,q.n),balken(q.n?q.k/q.n:0,...q.z),urt(q.urteil,q.urteil===0?wenig(q.n,MIN.gegner):q.urteil===2?'passt':q.urteil>0?'zu leicht':'zu schwer'))).join('')}</ul>
      <h3>Gegenstände</h3><p>Aus ${mal(X.pak,'Paket','Paketen')} der Menschen. „Plätze“ heißt: wie viele Plätze man sechs Sekunden nach dem Einsatz gewonnen hat. Ohne Gegenstand sind es ${X.ohne[0]>=MIN.wirkung?plus(X.ohne[1]/X.ohne[0]):'noch zu wenig Daten'}. Das ist ein Richtwert: Hinten gibt es andere Gegenstände als vorn.</p><ul class="aw">${X.dinge.map(q=>{const wurf={big:1,horn:1,rod:1,aurora:1}[q.i];return zeile(esc(q.n),`${q.pak}-mal bekommen, ${q.be}-mal benutzt${wurf&&q.be?', '+mal(q.tr,'Treffer','Treffer'):''}`,pz(q.pak,X.pak),'',urt(q.wn<MIN.wirkung?0:2,q.wn<MIN.wirkung?'Plätze: '+wenig(q.wn,MIN.wirkung):plus(q.ws/q.wn)+' Plätze'))}).join('')}</ul>${X.ball.be?`<p>Schneebälle: ${X.ball.tr} Treffer bei ${X.ball.be} Würfen (${pz(X.ball.tr,X.ball.be)}).</p>`:''}`},
    fahren:X=>{const n=X.F.length,g=n<MIN.fahren?`<p class="u" style="text-align:left;max-width:none">Erst ${n} Rennen, ab ${MIN.fahren} wird es aussagekräftig. Die Werte sind bis dahin nur ein erster Eindruck.</p>`:'',r=[...X.neben].map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).filter(x=>x[0]>.05).slice(0,3);
      return`<h3>Wo kommen Leute ab?</h3>${g}<p>Je dicker und röter, desto länger neben der Strecke. ${mal(n,'Rennen','Rennen')}.</p>${karte(X.neben)}${r.length?`<p>${r.map(([v,i])=>`Abschnitt ${i+1}: ${kom(v)} s je Rennen`).join('<br>')}</p>`:'<p>Kaum jemand kommt von der Strecke ab.</p>'}
      <h3>Start</h3><ul class="aw">${[['Perfekt',X.start.p],['Gut',X.start.g],['Zu viel Gas',X.start.z],['Kein Turbo',X.start.o]].map(([t,k])=>zeile(t,`${k} von ${n}`,pz(k,n),balken(n?k/n:0))).join('')}</ul>
      <h3>Drift und Windschatten</h3><div class="werte">${kachel(n?kom(mit(X.turbo)):'–','Drift-Turbos je Rennen')}${kachel(pz(X.turbo.filter(x=>!x).length,n),'ganz ohne Drift-Turbo')}${kachel(n?kom(mit(X.sog)):'–','Windschatten je Rennen')}${kachel(pz(X.sog.filter(x=>!x).length,n),'ganz ohne Windschatten')}${kachel(n?kom(mit(X.F.map(o=>o.neben||0)))+' s':'–','neben der Strecke')}${kachel(n?kom(mit(X.F.map(o=>werte(o.abbekommen)))):'–','Treffer abbekommen')}</div>
      <h3>Einstellungen</h3><p>Letzter Stand je Fahrer, ${mal(X.leute.length,'Person','Personen')}.</p><ul class="aw">${[['Fahrhilfe aus',o=>!o.hilfe],['Automatisch driften aus',o=>!o.autodrift],['Lenkung verstellt',o=>o.lenkung!==5],['Musik aus',o=>!o.musik],['Geräusche aus',o=>!o.geraeusche]].map(([t,f])=>{const k=X.leute.filter(l=>f(l.o)).length;return zeile(t,`${k} von ${X.leute.length}`,pz(k,X.leute.length),balken(X.leute.length?k/X.leute.length:0))}).join('')}</ul>`},
    nutzung:X=>{const T=[],e=new Date();e.setHours(0,0,0,0);for(let i=13;i>=0;i--){const a=new Date(e);a.setDate(a.getDate()-i);const b=new Date(a);b.setDate(b.getDate()+1);T.push([+a,X.E.filter(o=>o.at>=+a&&o.at<+b).length])}const hoch=max(1,...T.map(t=>t[1])),g=X.E.filter(o=>o.menschen>1).length,WHY={menue:'zurück ins Menü',neustart:'neu gestartet',app:'App geschlossen'},W={};X.A.forEach(o=>W[o.abbruch]=(W[o.abbruch]||0)+1);const zaehl=(f,k)=>{const c={};X.R.forEach(o=>c[f(o)]=(c[f(o)]||0)+1);return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,k)},nT=i=>(CAST.find(c=>c.id===i)||{name:i}).name;
      return`<h3>Letzte 14 Tage</h3><div class="tage" role="img" aria-label="Beendete Rennen je Tag">${T.map(([t,n])=>`<div><b>${n||''}</b><i style="height:${n/hoch*70}px"></i></div>`).join('')}</div><div class="tagl"><span>${tag(T[0][0])}</span><span>heute</span></div>
      <h3>Wer fährt?</h3><ul class="aw">${X.leute.map(l=>zeile(esc(name(X.D,l.k)),`zuletzt ${tag(l.z)}, ${l.m} mit Freunden${l.a?', '+l.a+' abgebrochen':''}`,mal(l.f,'Rennen','Rennen'))).join('')||'<li>Noch niemand.</li>'}</ul>
      <h3>Allein oder zusammen</h3><ul class="aw">${zeile('Mit Freunden',`${g} von ${X.E.length} Rennen`,pz(g,X.E.length),balken(X.E.length?g/X.E.length:0))}</ul>
      <h3>Abbrüche</h3>${X.A.length?`<ul class="aw">${zeile('Abgebrochen',`${X.A.length} von ${X.R.length}`,pz(X.A.length,X.R.length),balken(X.A.length/X.R.length))}</ul><p>${Object.entries(W).map(([k,n])=>`${WHY[k]||esc(k)}: ${n}`).join(', ')}. Im Schnitt nach ${Math.round(mit(X.A.map(o=>o.gefahren||0))*100)} % der Strecke.</p>`:'<p>Kein Rennen abgebrochen.</p>'}
      <h3>Beliebt</h3><p>Tiere: ${zaehl(o=>o.tier,3).map(([k,n])=>`${esc(nT(k))} (${n})`).join(', ')||'–'}<br>Autos: ${zaehl(o=>o.auto,3).map(([k,n])=>`${esc((GARAGE[k]||{n:'?'}).n.replace(/^i[mn] (der )?/,''))} (${n})`).join(', ')||'–'}<br>Tempo: ${zaehl(o=>o.tempo,3).map(([k,n])=>`${['gemütlich','ruhig','mittel','schnell','rasant'][k-1]} (${n})`).join(', ')||'–'}</p>`},
    technik:X=>{const N0=X.R.filter(o=>o.menschen>1&&o.technik&&o.technik.verz);return`<p>Flüssig heißt 60 Bilder pro Sekunde, ruckelig unter 45. Rennen gelten als ruckelig, wenn der Schnitt darunter liegt.</p>${X.technik.map(t=>{const L=t.L,l=L.filter(o=>o.technik.fps<45).length,n=L.length;return`<h3>${GER[t.g]||esc(t.g)}</h3><ul class="aw">${zeile('Bilder pro Sekunde',mal(n,'Rennen','Rennen'),Math.round(med(L.map(o=>o.technik.fps))),balken(min(1,med(L.map(o=>o.technik.fps))/60)),urt(n<MIN.geraet?0:l/n>.1?1:2,n<MIN.geraet?wenig(n,MIN.geraet):l?l+' ruckelig':'flüssig'))}${zeile('Kurze Hänger','länger als eine Achtelsekunde',kom(mit(L.map(o=>o.technik.haenger)))+' je Rennen')}</ul>`}).join('')||'<p>Noch keine Messwerte.</p>'}
      <h3>Verzögerung mit Freunden</h3>${N0.length?`<ul class="aw">${zeile('Üblich',mal(N0.length,'Eintrag','Einträge'),kom(med(N0.map(o=>o.technik.verz))/1000,2)+' s','',urt(N0.length<MIN.geraet?0:med(N0.map(o=>o.technik.verz))>350?1:2,N0.length<MIN.geraet?wenig(N0.length,MIN.geraet):med(N0.map(o=>o.technik.verz))>350?'zu hoch':'gut'))}${zeile('Schlimmster Moment','',kom(max(...N0.map(o=>o.technik.verzMax))/1000,2)+' s')}</ul>`:'<p>Noch keine gemeinsamen Rennen mit Messwerten.</p>'}
      <h3>Versionen</h3><p>${Object.entries(X.R.reduce((c,o)=>(c[o.ver]=(c[o.ver]||0)+1,c),{})).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,4).map(([v,n])=>esc(v)+': '+n).join('<br>')||'–'}</p>`}};
  const plus=x=>{const r=Math.round(x*10)/10;return(r>0?'+':r<0?'−':'')+kom(Math.abs(r))};
  /* Strecke in 24 Abschnitten, dieselbe Ausrichtung wie die kleine Karte im Rennen */
  const karte=V=>{const xs=P.map(p=>-p.x),ys=P.map(p=>-p.z),x0=min(...xs),y0=min(...ys),w=max(...xs)-x0,h0=max(...ys)-y0,s=300/w,H=h0*s,pt=i=>{const p=P[(i+N)%N];return[(-p.x-x0)*s+20,(-p.z-y0)*s+20]},m=max(.3,...V);let o='';
    for(let a=0;a<24;a++){let d='';for(let i=0;i<=30;i+=3){const q=pt(a*30+i);d+=(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}const v=V[a]/m;o+=`<path d="${d}" fill="none" stroke="${v>.08?`rgb(${Math.round(63+106*v)},${Math.round(106-46*v)},${Math.round(112-66*v)})`:'#9fb0ad'}" stroke-width="${(5+v*13).toFixed(1)}" stroke-linecap="round"/>`}
    V.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,3).filter(x=>x[0]>.05).forEach(([,i])=>{const q=pt(i*30+15);o+=`<circle cx="${q[0]}" cy="${q[1]}" r="13" fill="#f7f4ec" stroke="#1f2d33" stroke-width="2.500"/><text x="${q[0]}" y="${q[1]+5}" text-anchor="middle" font-size="15" font-weight="700" fill="#1f2d33">${i+1}</text>`});
    const z=pt(0);return`<svg class="karte" viewBox="0 0 340 ${(H+40).toFixed(0)}" role="img" aria-label="Strecke, gefärbt nach Zeit neben der Straße">${o}<circle cx="${z[0]}" cy="${z[1]}" r="6" fill="#e9b044" stroke="#1f2d33" stroke-width="2"/><text x="${z[0]+12}" y="${z[1]+16}" font-size="13" fill="#1f2d33">Start</text></svg>`};
  /* Export wie in Dreikampf: Namen statt Kennungen, keine Anmeldedaten */
  const ausfuhr=(D,seit)=>({exportiert:new Date().toISOString(),hinweis:'Rallye-Rennen. Prüfwerte durch Namen ersetzt, keine Anmeldedaten enthalten.',seit:seit?new Date(seit).toISOString():'Anfang',anzahl:{eintraege:D.R.length,ausgelassen:D.raus,fahrer:Object.keys(D.M).length},rennen:(()=>{const K=Object.keys(D.M),nr={},da={};for(const k of K){const n=name(D,k);da[n]=(da[n]||0)+1;nr[k]=n+(da[n]>1?' #'+da[n]:'')}return D.R.map(({pk,wer,name:_,...o})=>({fahrer:nr[wer],...o}))})()});
  return{lesen,rechne,S,ausfuhr,bereich,MIN}};

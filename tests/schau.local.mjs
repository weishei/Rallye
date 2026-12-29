// Prüft die Rallye, bevor sie online geht. Aufruf: cd tests && npm ci && node pruefen.mjs
// Einzelne Teile: node pruefen.mjs dateien solo zuzweit profil netz    Alle Namen und Daten sind erfunden.
import{readFileSync as lies,existsSync as da,mkdirSync}from'node:fs';import{execFileSync,spawn}from'node:child_process';import{createServer}from'node:http';import{createHash}from'node:crypto';import{fileURLToPath}from'node:url';import path from'node:path';import vm from'node:vm';
import{chromium}from'playwright-core';
const HIER=path.dirname(fileURLToPath(import.meta.url)),W=path.dirname(HIER),FBD=HIER+'/node_modules/firebase/',WEB=8299,DB=5255,TEILE=process.argv.slice(2),text=p=>lies(W+'/'+p,'utf8');
let fehler=0,anzahl=0;const ok=(name,gut,info='')=>{anzahl++;if(!gut)fehler++;console.log((gut?'  ok      ':'  FEHLER  ')+name+(gut||info===''?'':'\n            '+(typeof info==='string'?info:JSON.stringify(info))))};
const teil=async(k,t,f)=>{if(TEILE.length&&!TEILE.includes(k))return;console.log('\n'+t);try{await f()}catch(e){ok(t+' lief bis zum Ende durch',false,String(e&&e.stack||e).slice(0,900))}};
const warte=ms=>new Promise(r=>setTimeout(r,ms)),git=(...a)=>{try{return execFileSync('git',a,{cwd:W,encoding:'utf8',maxBuffer:3e7,stdio:['ignore','pipe','ignore']})}catch(e){return null}};
const bis=async(f,ms=15000,takt=100)=>{const t=Date.now();for(;;){const v=await f();if(v)return v;if(Date.now()-t>ms)return v;await warte(takt)}};
const zahl=v=>{const[d,n]=String(v).split('.');return[d,+n||0]},neuer=(a,b)=>{const[x,i]=zahl(a),[y,j]=zahl(b);return x===y?i>j:x>y};

/* ---------- Bühne: kleiner Webserver, nachgebaute Datenbank, Browser ---------- */

const ART={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png'};
const web=createServer((q,s)=>{const p=decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'),f=path.join(W,p);if(!f.startsWith(W)||!da(f)||p.includes('node_modules')){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':ART[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});s.end(lies(f))}).listen(WEB);
const db=spawn('node',['datenbank.cjs'],{cwd:HIER,env:{...process.env,PORT:DB,LAT:40}});db.stderr.on('data',d=>console.error(String(d).slice(0,400)));await new Promise(r=>db.stdout.once('data',r));
const D=async(p,b)=>(await fetch(`http://127.0.0.1:${DB+1}/${p}`,b?{method:'POST',body:JSON.stringify(b)}:{})).text(),stand=async()=>JSON.parse(await D('')),rally=async()=>(await stand()).data.rallye||{};
const chrome=process.env.CHROME||['/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(da);
const br=await chromium.launch({executablePath:chrome,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const js=t=>r=>r.fulfill({body:t,contentType:'application/javascript'}),FBA=lies(FBD+'firebase-app-compat.js','utf8'),FBB=lies(FBD+'firebase-database-compat.js','utf8'),FBS=lies(HIER+'/konto.js','utf8');
/* Ein Handy: eigene Anmeldung, eigener Speicher, alles Fremde nachgebaut. halt = Zeit läuft nur auf Kommando */
const offen=[];const handy=async(uid,{ls={},konten={},pfad='',halt=true}={})=>{const cx=await br.newContext({viewport:{width:390,height:760},hasTouch:true}),E=[];
  await cx.route(u=>u.hostname!=='localhost',r=>r.abort());
  await cx.route('**/firebase-app-compat.js',js(FBA));await cx.route('**/firebase-auth-compat.js',js(`firebase.auth=()=>({setPersistence:async()=>{},currentUser:{getIdToken:async()=>"x"},onAuthStateChanged(f){setTimeout(()=>f({uid:"${uid}"}),20);return()=>{}},signInAnonymously:async()=>({user:{uid:"${uid}"}})});firebase.auth.Auth={Persistence:{LOCAL:1}};`));
  await cx.route('**/firebase-database-compat.js',js(FBB+`;{const o=firebase.database;let d;firebase.database=()=>{if(!d){d=o();d.useEmulator("127.0.0.1",${DB},{mockUserToken:{sub:"${uid}",user_id:"${uid}"}})}return d}}`));await cx.route('**/firebase-firestore-compat.js',js(FBS));
  await cx.addInitScript(([h,l,k])=>{window.__hold=h?1:0;if(!localStorage.getItem('mockfs')){localStorage.setItem('mockfs',JSON.stringify(k));localStorage.setItem('rallye_frei',JSON.stringify({gruss:1}));localStorage.setItem('elchtest',JSON.stringify({seen:true,hallo:true,turned:true,wurf:3,snd:false,mus:false,v2:1,v3:1,who:1,car:1,auto:true}));for(const q in l)localStorage.setItem(q,l[q])}},[halt,ls,konten]);
  const pg=await cx.newPage();pg.on('pageerror',e=>E.push(String(e).slice(0,300)));pg.E=E;pg.zu=()=>cx.close();offen.push(pg);await pg.goto(`http://localhost:${WEB}/index.html${pfad}`);await pg.waitForFunction(()=>window.__test&&__test.karts,null,{timeout:20000});await pg.waitForTimeout(600);return pg};
/* Autopilot in echter Zeit, für Rennen zu zweit */
const lenken=pg=>pg.evaluate(()=>{const t=__test;let l=performance.now();window.auto=true;setInterval(()=>{const n=performance.now(),dt=Math.min(.25,(n-l)/1000);l=n;if(!auto)return;if(t.mode==='race'&&!t.me.done){t.inp.id=1;t.inp.val=t.aiSteer(t.me,dt)}else t.inp.id=null;t.tick(dt)},33)});
const bild=async(pg,n)=>{mkdirSync(HIER+'/bilder',{recursive:true});try{await pg.screenshot({path:HIER+`/bilder/${n}.png`})}catch(e){}};


const AUS=process.env.AUS||'/tmp/s',ID=n=>('T'+createHash('sha256').update(n).digest('hex')).slice(0,28),pin=(u,p)=>{let x=5381;for(const c of u+':'+p+':dk')x=((x*33)^c.charCodeAt(0))>>>0;return x.toString(36)},key=i=>createHash('sha256').update('rallye:'+i).digest('hex').slice(0,24);
await D('reset');const E=JSON.parse(lies('/mnt/user-data/uploads/d4a8e8c6-rallye-daten-2026-12-29.json','utf8')).rennen,put={'rallye/kennwort':'nurzumtesten'};
E.forEach((o,i)=>{const{fahrer,...r}=o;put['rallye/races/'+o.id]={u:'u'+fahrer,s:o.at,d:JSON.stringify({...r,name:fahrer,pk:key(ID(fahrer))})}});
const K={'config/founder':{u:ID('Basti')}};for(const n of['Basti','Selina'])K['players/'+ID(n)]={name:n,g:'',t:Date.now()-1e6,seen:Date.now()-1e6,ans:{}};K['pins/'+ID('Basti')]={h:pin(ID('Basti'),'1234'),at:1};K['profiles/'+ID('Basti')]={fig:'phoenix',col:'#ffc93c',eq:{pet:'katze'}};
await D('put',put);
const lsB={dk_id:ID('Basti'),dk_name:'Basti',elchtest:JSON.stringify({seen:true,hallo:true,turned:true,wurf:3,snd:false,mus:false,v2:1,v3:1,who:6,car:6,title:30,auto:true})};
let H=await handy('bastiHandy'+'b'.repeat(18),{konten:K,ls:lsB,halt:false});const Z=await H.evaluate(L=>{const t=__test.tafel;return L.map(o=>{const q=t.zeile(o);return q&&JSON.stringify(q)})},E.map(o=>({...o,name:o.fahrer,pk:key(ID(o.fahrer))})));const p2={};Z.forEach((z,i)=>{if(z)p2['rallye/board/'+E[i].id]={s:E[i].at,d:z}});await D('put',p2);await H.reload();await H.waitForFunction(()=>window.__test&&__test.profil.ich.has,null,{timeout:20000});await H.waitForTimeout(3000);
await H.setViewportSize({width:390,height:844});
const foto=async(n,voll)=>{await H.waitForTimeout(500);await H.screenshot({path:AUS+'-'+n+'.png'});console.log(n)};
await (new Function('H','foto','warte','return (async()=>{'+lies(process.env.TAT,'utf8')+'})()'))(H,foto,warte);
console.log('Fehler',H.E);await br.close();db.kill();web.close();process.exit(0);

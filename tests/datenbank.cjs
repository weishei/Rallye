// Nachbau der Firebase Realtime Database mit den echten Regeln aus database.rules.json. Nur für die Prüfungen, nichts davon ist mit dem echten Firebase verbunden.
const WS=require('ws'),tar=require('targaryen'),fs=require('fs');
const rules=JSON.parse(fs.readFileSync(__dirname+'/../database.rules.json','utf8')),LAT=+process.env.LAT||60;
let db=tar.database(rules,{},Date.now());const stat={ok:0,denied:[]};
const split=p=>p.split('/').filter(Boolean);
let data={};const get=p=>split(p).reduce((o,k)=>o&&typeof o==='object'?o[k]:undefined,data);
const put=(p,v)=>{const a=split(p);if(!a.length){data=v||{};return}let o=data;const st=[];for(const k of a.slice(0,-1)){if(typeof o[k]!=='object'||!o[k])o[k]={};st.push([o,k]);o=o[k]}const l=a[a.length-1];if(v===null||v===undefined||(typeof v==='object'&&!Object.keys(v).length))delete o[l];else o[l]=v;for(const[q,k]of st.reverse())if(!Object.keys(q[k]).length)delete q[k]};
const conns=new Set(),stumm={},PORT=+process.env.PORT||5055; /* stumm: Antworten an ein Handy zurückhalten, wie bei schlechtem Netz */
const filt=(L,v)=>{if(!L.q||v===undefined||v===null||typeof v!=='object')return v??null;const o={};const I=L.q.i&&L.q.i!=='.key'?L.q.i:null;for(const k of Object.keys(v).sort()){const w=I?(v[k]||{})[I]:k;if((L.q.sp===undefined||w>=L.q.sp)&&(L.q.ep===undefined||w<=L.q.ep))o[k]=v[k]}return Object.keys(o).length?o:null};
const rel=(a,b)=>{const x=split(a),y=split(b);for(let i=0;i<Math.min(x.length,y.length);i++)if(x[i]!==y[i])return false;return true};
const notify=p=>{for(const c of conns)for(const L of c.ls)if(rel(L.p,p))c.push(L)};
new WS.Server({port:PORT}).on('connection',(ws,rq)=>{
  const c={ls:[],auth:null,od:new Map(),push:L=>{const d=filt(L,get(L.p)),j=JSON.stringify(d);if(L.last===j)return;L.last=j;c.send({t:'d',d:{a:'d',b:{p:split(L.p).join('/'),d:JSON.parse(j),...(L.t?{t:L.t}:{})}}})},send:m=>setTimeout(()=>{try{ws.send(JSON.stringify(m))}catch(e){}},Math.max(LAT,(stumm[c.auth&&c.auth.uid]||0)-Date.now()))};conns.add(c);
  const sv=(v,n)=>v&&typeof v==='object'?v['.sv']==='timestamp'?n:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,sv(x,n)])):v;const write=(p,v,r,upd)=>{const now=Date.now();v=sv(v,now);const D=db.as(c.auth);let res;try{res=upd?D.update(p,v,{now}):D.write(p,v,{now})}catch(e){res={allowed:false,info:String(e)}}
    if(!res.allowed){stat.denied.push([c.auth&&c.auth.uid,p,JSON.stringify(v).slice(0,80)]);if(r!==undefined)c.send({t:'d',d:{r,b:{s:'permission_denied',d:'Permission denied'}}});return}
    stat.ok++;db=res.newDatabase;if(upd)for(const k in v)put(p+'/'+k,v[k]);else put(p,v);if(r!==undefined)c.send({t:'d',d:{r,b:{s:'ok',d:''}}});notify(p)};
  let buf='';ws.on('message',d=>{d=d.toString();if(d==='0'||/^\d+$/.test(d)&&!buf)return;buf+=d;let m;try{m=JSON.parse(buf)}catch(e){return}buf='';if(m.t!=='d')return;setTimeout(()=>{const{r,a,b}=m.d;
    const ok=x=>c.send({t:'d',d:{r,b:{s:'ok',d:x??{}}}});
    if(a==='auth'||a==='gauth'){try{const t=JSON.parse(Buffer.from(b.cred.split('.')[1],'base64').toString());c.auth={uid:t.user_id||t.sub,token:t,provider:'anonymous'}}catch(e){c.auth=null}return ok({auth:c.auth})}
    if(a==='q'||a==='g'){const Q=b.q||{},qq=Q.i&&Q.i!=='.key'?{orderByChild:Q.i,...(Q.sp!==undefined&&Q.sp===Q.ep?{equalTo:Q.sp}:{})}:{};let res;try{res=db.as(c.auth).read(b.p,{query:qq})}catch(e){res={allowed:false,info:String(e)};console.log(String(e).slice(0,200))}if(!res.allowed){stat.denied.push([c.auth&&c.auth.uid,'lesen '+b.p]);return c.send({t:'d',d:{r,b:{s:'permission_denied',d:'Permission denied'}}})}
      if(a==='g')return ok(filt({q:b.q},get(b.p)));const L={p:b.p,t:b.t,q:b.q};c.ls.push(L);c.push(L);return ok({})}
    if(a==='n'){c.ls=c.ls.filter(L=>!(L.p===b.p&&(!b.q||JSON.stringify(L.q)===JSON.stringify(b.q))));return ok()}
    if(a==='p')return write(b.p,b.d,r);if(a==='m')return write(b.p,b.d,r,1);
    if(a==='o'){c.od.set(b.p,b.d);return ok()}if(a==='oc'){c.od.delete(b.p);return ok()}ok()},LAT)});
  ws.on('close',()=>{conns.delete(c);for(const[p,v]of c.od)write(p,v)});
  c.send({t:'c',d:{t:'h',d:{ts:Date.now(),v:'5',h:'localhost:'+PORT,s:'x'+Math.random()}}});
});
require('http').createServer((q,s)=>{s.setHeader('access-control-allow-origin','*');if(q.url==='/put'){let t='';q.on('data',d=>t+=d).on('end',()=>{const o=JSON.parse(t);for(const p in o){put(p,o[p])}db=tar.database(rules,JSON.parse(JSON.stringify(data)),Date.now());for(const p in o)notify(p);s.end('ok')});return}if(q.url.startsWith('/stumm')){const u=new URL(q.url,'http://x').searchParams;stumm[u.get('uid')]=Date.now()+ +u.get('ms')}if(q.url==='/reset'){data={};db=tar.database(rules,{},Date.now());stat.ok=0;stat.denied=[]}s.end(JSON.stringify({ok:stat.ok,denied:stat.denied.slice(0,12),n:stat.denied.length,data}))}).listen(PORT+1);
console.log('bereit');

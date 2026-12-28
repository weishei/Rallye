// Holt die Freischalt-Regeln wörtlich aus Dreikampf und schreibt sie in die Rallye (zwischen DKR-ANFANG und DKR-ENDE).
// Aufruf: npm i acorn && node tools/dreikampf-regeln.mjs ../Dreikampf/index.html index.html
import fs from 'fs';import {createRequire} from 'module';const {parse}=createRequire(process.cwd()+'/')('acorn');
const [src,ziel]=process.argv.slice(2),html=fs.readFileSync(src,'utf8');
const NAMEN=['LEVEL_ITEMS','LEVEL_ITEMS2','BADGE_ITEMS','UNLOCKS','FIG_LOCK','NY_FREE','LEVELS','SKILLS','skBest','levelOf','num0','xpParts','xpOf','buildProg','xmG','xmW','xmasOn','skMetric','leagueOf','monthChampions','dayKey','monthKey','figOk','BADGES','emptyProg'];
let best='';for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))if(m[1].includes('function buildProg('))best=m[1];
const ast=parse(best,{ecmaVersion:2022});let body=ast.body;const f=body.find(n=>n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&/buildProg\(/.test(best.slice(n.start,n.end)));if(f)body=f.expression.callee.body.body;
const T=[],da=new Set();for(const n of body){const t=best.slice(n.start,n.end);if(n.type==='FunctionDeclaration'&&NAMEN.includes(n.id.name)){T.push(t);da.add(n.id.name)}
  else if(n.type==='VariableDeclaration')for(const d of n.declarations){if(d.id.type==='Identifier'&&NAMEN.includes(d.id.name)){T.push('const '+best.slice(d.start,d.end)+';');da.add(d.id.name)}}
  else if(n.type==='ExpressionStatement'&&/^(Object\.assign\((UNLOCKS|FIG_LOCK|LEVEL_ITEMS2?),|Object\.keys\(NY_FREE\)\.forEach)/.test(t))T.push(t)}
const fehlt=NAMEN.filter(n=>!da.has(n));if(fehlt.length)throw new Error('Nicht gefunden: '+fehlt.join(', '));
const out=`/* DKR-ANFANG: wörtlich aus Dreikampf, erzeugt von tools/dreikampf-regeln.mjs, nicht von Hand ändern */
const DKR=(()=>{let RES=[],FOUNDER='';
${T.join('\n')}
return{rechne(res,solo,founder){RES=res;FOUNDER=founder;return buildProg(res.concat(solo))},leer:Object.keys(NY_FREE),UNLOCKS,FIG_LOCK,figOk,LEVEL_ITEMS,LEVEL_ITEMS2,LEVELS,BADGE_ITEMS,BADGES,emptyProg,xmG,xmW}})();
/* DKR-ENDE */`;
if(!ziel){console.log(out);process.exit()}
let z=fs.readFileSync(ziel,'utf8');const a=z.indexOf('/* DKR-ANFANG'),b=z.indexOf('/* DKR-ENDE */');if(a<0||b<0)throw new Error('Marken fehlen');z=z.slice(0,a)+out+z.slice(b+14);fs.writeFileSync(ziel,z);console.log('ok,',out.length,'Zeichen');

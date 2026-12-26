const fs=require('fs'),vm=require('vm'),r=__dirname+'/../';
const h=fs.readFileSync(r+'index.html','utf8').replace(/\r/g,'');
// The page script must parse.
new Function(h.match(/<script>([\s\S]*?)<\/script>/)[1]);
const c=vm.createContext({console,document:{},structuredClone,process});
vm.runInContext(fs.readFileSync(r+'stats.js','utf8'),c);
const a=h.indexOf('const LV=['),b=h.indexOf('let S={heroes:[sample()]');
let src=h.slice(a,b)+';const game=h=>G.find(g=>g.code===h.code),gsk=(h,s)=>game(h)?.sk.find(x=>x.id===s.sid);let G;';
const line=n=>h.split('\n').filter(l=>l.startsWith('const '+n+'=')).join('\n');
const i=h.indexOf('const parts='),j=h.indexOf('const fromGame='),k=h.indexOf('\n',j);
src+=h.slice(i,k)+`
GD=JSON.parse(sj);${line('FOE')}\nfor(const [m,l] of JSON.parse(bj).foe)for(const r of l)FOE[m+'|'+r[0]]=r;const hj=JSON.parse(hs);G=Array.isArray(hj)?hj:hj.heroes||Object.values(hj);

let bad=0;const ok=(n,c,v)=>{console.log(c?'PASS':'FAIL',n,v??'');if(!c)bad++};
const mk=()=>{const x=sample();x.skills=fromGame(game(x),90);return norm(x)};
let x=mk(),s=x.skills[0],e=x.enemy;const A=(x,s=x.skills[0])=>Math.round(avg(live(x,s,x.enemy),s,x.enemy));
ok('sample',A(x)===401261,A(x));
x.classLv=30;x.guildLv=10;ok('class 30 + guild 10 = +62%',Math.abs(live(x,s,e).atkBuff-62)<1e-9,A(x));
x=mk();x.enemy.critRes=300;ok('crit resist 300 -> 25%',chance(live(x,s,x.enemy),x.enemy)===0.25);
x.enemy.critRes=3000;ok('resist floors at 0',chance({critRate:55},x.enemy)===0);
ok('crit 100% without resist',chance({critRate:100},{})===1&&chance({critRate:300},{})===1);
ok('block curve',softBlock(225)===225&&softBlock(450)===270&&softBlock(500)===450-Math.trunc(4.5e8/2.75e6),softBlock(500));
for(const q of [softCrit,softResist,softBlock,soft]){let m=-1,o=1;for(let i=0;i<=3000;i++){if(q(i)<m)o=0;m=q(i)}ok('curve never drops',o,m)}
// old saves
const o=mk();for(const k of ['classLv','guildLv'])delete o[k];for(const k of ['critRes','boss'])delete o.enemy[k];o.manual=1;o.atkBuff=20;norm(o);
ok('old save defaults',o.classLv===0&&o.guildLv===0&&o.enemy.critRes===0&&o.enemy.boss===true&&live(o,s,o.enemy).atkBuff===20,A(o));
const c=norm({...newHero('Custom'),code:undefined});ok('custom hero finite',Number.isFinite(A(c)),A(c));
// every hero, every skill, every perk
let n=0,nan=0;for(const g of G){if(!GD.base[g.code])continue;const h=newHero(g.name);h.code=g.code;h.manual=0;h.type=g.atk==='p'?'Physical':'Magic';h.skills=fromGame(g,90);const all=GD.base[g.code][6].flat().filter(Boolean);
 for(const p of [0,...all])for(const s of h.skills){h.perks=p?[p]:[];h.enemy.hero=n%2===0;const v=avg(live(h,s,h.enemy),s,h.enemy);n++;if(!Number.isFinite(v)||v<1)nan++}}
ok('all heroes x perks x skills',!nan,n+' cases');

// perk keys
{const key={};for(const g of G){if(!GD.base[g.code])continue;for(const p of GD.base[g.code][6].flat().filter(Boolean)){const f=GD.perks[p]?.[2]||{};for(const k of ['all','vsHero','boss'])if(f[k]){
 const h=newHero(g.name);h.code=g.code;h.manual=0;h.type=g.atk==='p'?'Physical':'Magic';h.skills=fromGame(g,90);
 const r=[[0,0],[0,1],[1,0]].map(([he,bo])=>{h.enemy.hero=!!he;h.enemy.boss=!!bo;h.perks=[p];const a=live(h,h.skills[0],h.enemy).dmgBonus;h.perks=[];return a-live(h,h.skills[0],h.enemy).dmgBonus>0?1:0}).join('');
 (key[k]??={})[r+' '+JSON.stringify(f)]=1+((key[k]||{})[r+' '+JSON.stringify(f)]||0)}}}
console.log('perk response [plain,boss,hero]',JSON.stringify(key,null,1))}
// flags
{let tot=0,got=0,dup=0,dec=0,miss=[];const by={};for(const g of G){const h=newHero(g.name);h.code=g.code;h.type=g.atk==='p'?'Physical':'Magic';h.skills=fromGame(g,90);
 g.sk.forEach(k=>k.dmg.forEach(d=>{if(Math.abs(d.atk*10-Math.round(d.atk*10))>1e-6)dec++;
  if(!d.f)return;tot++;const s={...h.skills.find(s=>s.sid===k.id),base:d.base,atk:d.atk};
  if(s&&flags(h,s)===d.f){got++;(by[d.f]??=[]).push([h,s,g.name+'/'+s.name])}else miss.push(g.name+'/'+k.name+' '+JSON.stringify(k.dmg))}));
 for(const s of h.skills){const k=gsk(h,s);if(k&&k.dmg.filter(d=>d.base===s.base&&d.atk===s.atk).length>1&&k.dmg.some(d=>d.f))dup++}}
console.log('flagged',tot,'returned',got,'ambiguous',dup,'atk>1dp',dec,Object.entries(by).map(([k,v])=>k+':'+v.map(x=>x[2])));console.log('MISSED',miss);
for(const [bit,n] of [[4,'always crits'],[8,'never crits'],[256,'ignores def'],[16384,'ignores block'],[32768,'ignores toughness']]){
 const all=Object.entries(by).filter(([k])=>k&bit).flatMap(x=>x[1]);const good=all.every(([h,s])=>{const E={...h.enemy,def:100000},c=(o,cr)=>calc(h,s,{...E,...o},cr).d;
 return bit<=8?c({},0)===c({},1):bit===256?c({},0)===c({def:9e6},0):bit===16384?c({},0)===c({block:true},0):c({},0)===c({tough:900},0)});
 ok(n+' ('+all.length+' skills)',all.length?good:false)}}
const eff=new Set(Object.values(GD.perks).flatMap(p=>Object.keys(p[2]||{})));console.log([...eff].join(' '));
// bosses
{const x=mk(),s=x.skills[0],d=(e,o)=>calc(live(x,s,x.enemy),s,{...e,defDown:0,taken:0,...o},0).d,L=foeOf({...x.enemy,bs:'World Boss|Xanadus'},'Magic'),P=foeOf({...x.enemy,bs:'World Boss|Protianus'},'Magic'),b=live(x,s,P).dmgBonus;
 ok('locked DEF ignores DEF cuts',L.def===280000&&L.critRes===300&&d(L)===d(L,{defDown:60})&&d(P)<d(P,{defDown:60}));
 ok('boss DMG taken counts',P.bt===100&&Math.abs(d(P)/d(P,{bt:0})-(200+b)/(100+b))<.001,b+'% own bonus');
 const c=foeOf({...L,bs:''},'Magic');ok('clearing the boss clears its lock',!c.lock&&!c.bt&&!c.ramp)}
process.exitCode=bad?1:0;
`;
c.sj=fs.readFileSync(r+'stats.json','utf8');c.bj=fs.readFileSync(r+'battle.json','utf8');c.hs=fs.readFileSync(r+'heroes.json','utf8');
vm.runInContext(src,c);

// Works out a hero's stat sheet the way the game does. Percentages are per mille (1000 = 100%).
(()=>{
const T=Math.trunc;
const CAP=[30,40,50,60,70],TCAP=[70,80,90,100,100,100],STAR=[1000,2000,3500,5500,8000];
const cap=h=>h.star<5?CAP[h.star-1]:TCAP[h.tr||0];
// option code: [label, stats it changes, shown as a percentage]
const OP={45:['ATK',['atkP'],1],67:['Crit Chance',['crit']],64:['Crit DMG',['critd'],1],57:['Penetration',['pen']],76:['ACC',['acc']],105:['ATK Speed',['aspd'],1],
 31:['Max HP',['hpP'],1],39:['All DEF',['pdefP','mdefP'],1],40:['P.DEF',['pdefP'],1],41:['M.DEF',['mdefP'],1],107:['Lifesteal',['ls']],61:['CC Resist',['ccr']],62:['CC ACC',['cca']],
 50:['All Block',['pblock','mblock']],51:['P.Block',['pblock']],52:['M.Block',['mblock']],53:['All Block DEF',['pblockp','mblockp']],54:['P.Block DEF',['pblockp']],55:['M.Block DEF',['mblockp']],
 73:['All Dodge',['pdodge','mdodge']],74:['P.Dodge',['pdodge']],75:['M.Dodge',['mdodge']],70:['All Crit Resist',['pcres','mcres']],71:['P.Crit Resist',['pcres']],72:['M.Crit Resist',['mcres']],
 108:['All Tough',['ptough','mtough']],109:['P.Tough',['ptough']],110:['M.Tough',['mtough']],49:['Recovery',['rec'],1],120:['Mana per attack',['mpa'],1],122:['Mana on damage',['mpd'],1],126:['Mana per second',['mpt'],1],
 30:['Max HP (flat)',['hp']],34:['All DEF (flat)',['pdef','mdef']],35:['P.DEF (flat)',['pdef']],36:['M.DEF (flat)',['mdef']],42:['ATK (flat)',['atk']]};
const PCT=new Set(['atkP','hpP','pdefP','mdefP','critd','aspd','rec','mpa','mpd','mpt']);
const NAME={atkP:'ATK',hpP:'Max HP',pdefP:'P.DEF',mdefP:'M.DEF',crit:'Crit Chance',critd:'Crit DMG',pen:'Penetration',acc:'ACC',aspd:'ATK Speed',ls:'Lifesteal',ccr:'CC Resist',cca:'CC ACC',pdodge:'P.Dodge',mdodge:'M.Dodge',pblock:'P.Block',mblock:'M.Block',pblockp:'P.Block DEF',mblockp:'M.Block DEF',ptough:'P.Tough',mtough:'M.Tough',pcres:'P.Crit Resist',mcres:'M.Crit Resist',rec:'Recovery',mpa:'Mana per attack',mpd:'Mana on damage',mpt:'Mana per second'};
const FIX={p:{5:'crit',6:'critd',11:'acc',12:'pen'},m:{25:'crit',26:'critd',31:'acc',32:'pen'},b:{8:'pdodge',28:'mdodge',9:'pblock',29:'mblock',13:'ptough',33:'mtough',15:'pcres',35:'mcres',43:'ccr',48:'cca',52:'ls',76:'aspd'}};
const PUN={2:'atkP',12:'pen',5:'crit',6:'critd',48:'cca',10:'pblockp',13:'ptough',9:'pblock',3:'pdef',4:'pdefP',8:'pdodge',15:'pcres',30:'mblockp',33:'mtough',28:'mdodge',23:'mdef',24:'mdefP',29:'mblock',35:'mcres',52:'ls',73:'mpa',76:'aspd',43:'ccr',51:'hpP',72:'mpd',37:'rec',74:'mpt',11:'acc'};
const SLOTS=[[1,'Weapon'],[2,'Armor'],[3,'Accessory'],[4,'Secondary'],[6,'Orb'],[7,'Main Treasure'],[8,'Secondary Treasure'],[9,'Secondary Treasure'],[10,'Secondary Treasure'],[5,'Artifact']];
const KIND={10:['Ring','hp'],11:['Earring','atk'],12:['Necklace','mdef'],13:['Bracelet','pdef']};
const GRADE={1001:'Common',2001:'Uncommon',3001:'Rare',4001:'Heroic',5001:'Ancient',6001:'Legendary',6002:'Legendary Treasure',7001:'Mystical',9001:'Technomagic',9011:'Restored Technomagic',90001:'Unique Weapon',90002:'Artifact',90003:'Class Weapon',90004:'Unique Treasure',90005:'Unique Gear'};
// EquipEnchantableConditionTable: only Ancient and Legendary gear takes an enchant.
const canEn=d=>d===5001||d===6001;
const LINES={1001:0,2001:1,3001:2,4001:3,5001:3,6001:4,6002:4,7001:4,9001:2,9011:2,90004:2};
const PTS=[0,10,25,45,65,90];
const part=s=>s>7&&s<11?7:s,stat=(s,sub)=>({1:'atk',2:'pdef',4:'mdef',6:'hp',7:'hp',11:'pdef',13:'mdef',14:'hp'})[s]||KIND[sub||11][1];
const at=(D,s,cls,g)=>{const q=D.gear[part(s)]?.[g.t]?.[g.d];return q&&(q['sub'+(g.sub||11)]??q[cls]??q.all)};
// [tier, grade code] pairs that this class can wear in a slot, best first
const items=(D,s,cls)=>{const o=[];for(const t of Object.keys(D.gear[part(s)]).map(Number).sort((a,b)=>b-a))for(const d of Object.keys(D.gear[part(s)][t]).map(Number).sort((a,b)=>b-a))if(at(D,s,cls,{t,d})!=null&&(s<8||s>10||d===90004))o.push([t,d]);return o};
const opts=(D,s,g)=>D.ol[D.oi[[part(s),g.t,g.d]]]||{};
const range=(r,star)=>r.length>2?r.slice(star*2,star*2+2):r;
function main(D,s,cls,g,level){
  if(s===5||s>7&&s<11)return 0;const b=D.base1?.[g.k]?.base??at(D,s,cls,g);if(b==null)return 0;
  const u=D.up[g.d][g.star];return T(b*(g.d>90000?u[level-1]:u[{atk:0,hp:1}[stat(s,g.sub)]??2])/1000)}
// Soul Weapon ATK and Max HP share one roll of 100%: r goes to ATK (30% to 70%), the rest to HP, and each adds its 20% bonus.
function soul(D,h,g){
  const W=D.soul,s=h.soul||{};if(!W?.h[g.code]||!s.on||D.base1?.[h.gear?.[1]?.k]?.d!==90001)return null;
  const one=(p,hp)=>{const m=p*(1000+W.rate[s.lv])*(1000+W.up[s.a])/1e9,at=(r,b)=>{const v=T(r*m);return v+T(v*b/1000)},x=s.r??700;return {m,min:at(300,0),max:at(700,200),v:at(hp?1000-x:x,200)}};
  return {atk:one(W.atk[g.cls]),hp:one(W.hp,1)}}
function sheet(D,h,g){
  const B=D.base[g.code],lv=h.level-1,base={},pct={},flat={},gear={};
  const add=(o,k,v)=>{if(v)o[k]=(o[k]||0)+v},put=(k,v)=>k.endsWith('P')?add(pct,k,v):add(flat,k,v),grow=(b,f)=>T(T(b*D.F[f][lv]/1e6)*STAR[h.star-1]/1000);
  base.atk=grow(B[g.atk==='p'?0:1],0);base.hp=grow(B[2],1);base.pdef=grow(B[3],0);base.mdef=grow(B[4],0);
  for(const [i,v] of Object.entries(D.fix[B[5]])){const k=FIX[g.atk][i]||FIX.b[i];if(k)add(base,k,v)}
  const hero={...base},count={};
  for(const [s] of SLOTS){const i=h.gear?.[s];if(!i)continue;
    add(gear,stat(s,i.sub),main(D,s,g.cls,i,h.level));if(i.set)count[i.set]=(count[i.set]||0)+1;
    for(const [op,v] of [...(i.o||[]),i.e||[]])if(OP[op])for(const k of OP[op][1])put(k,v)}
  const sw=soul(D,h,g),st=h.soul||{};add(gear,'atk',sw?sw.atk.v:st.on?0:st.atk);add(gear,'hp',sw?sw.hp.v:st.on?0:st.hp);
  // rune values join the base, except ATK, HP and DEF which are percentages
  for(let i=0;i<5;i++){const r=D.runes[h.runes?.[i]];if(r)for(const [k,v] of Object.entries(r[1]))k.endsWith('P')?add(pct,k,v):add(gear,k,v)}
  for(let i=5;i<10;i++){const r=h.runes?.[i];if(r){const x=D.pun[D.punIds.indexOf(r[0])],k=x&&PUN[x[0][0]];if(k)k.endsWith('P')?add(pct,k,r[1]):add(gear,k,r[1])}}
  for(const [s,n] of Object.entries(count))[2,4].forEach((c,i)=>{const e=D.sets[s][i];if(n>=c&&e)for(const k of OP[e[0]][1])put(k,e[1])});
  const out={};for(const k of new Set([...Object.keys(NAME).map(k=>k.replace(/P$/,'')),...Object.keys(base)])){
    const b=(base[k]||0)+(gear[k]||0);out[k]=T(b*(1000+(pct[k+'P']||0))/1000)+(flat[k]||0)}
  return {hero,gear,pct,flat,out,count}}
// What an artifact does at its star level: [text, bonuses that always apply].
const artifact=(D,i)=>{const l=D.art?.[i?.k];return l?.[Math.min(i.star||0,l.length-1)]};
// How many pieces of a set with a special effect are equipped.
const worn=(D,h,set)=>Object.values(h.gear||{}).filter(i=>D.base1?.[i?.k]?.set===+set).length;
// Always-on bonuses of the artifact, weapon, main treasure and special sets.
const gearFx=(D,h)=>[artifact(D,h.gear?.[5]),...[1,7].map(s=>D.fx?.[h.gear?.[s]?.k]?.[h.gear[s].star||0]),...Object.entries(D.sfx||{}).flatMap(([s,l])=>l.filter((_,i)=>worn(D,h,s)>=2+i*2))].flatMap(x=>x?.[1]||[]);
// Perks and gear effects work like passive skills, so they apply in battle on top of the stat sheet.
function perks(D,h,digit){const o={part:[],num:[]},own=v=>o.num.push(...v.filter(x=>x[1]===digit).map(x=>[x[0],x[2]]));if(!h.manual)for(const e of gearFx(D,h))for(const [k,v] of Object.entries(e))if(k==='sk')o.part.push(...v[digit]||[]);else if(k==='n')own(v);else o[k]=(o[k]||0)+v;
  for(const p of h.perks||[]){const e=D.perks[p]?.[2];if(!e)continue;
  for(const [k,v] of Object.entries(e))if(k==='sb'){if(e.s===digit)o.sb=(o.sb||0)+v}else if(k==='n')own(v);else if(k!=='s')o[k]=(o[k]||0)+v}return o}
const cost=t=>t===0?10:15,points=(D,h,g)=>(h.perks||[]).reduce((n,p)=>n+(D.base[g.code][6][0].includes(p)?10:15),0);
globalThis.Stats={soul,cap,OP,PCT,NAME,PUN,SLOTS,KIND,GRADE,LINES,canEn,PTS,items,opts,range,main,stat,sheet,gearFx,artifact,worn,perks,cost,points};
})();

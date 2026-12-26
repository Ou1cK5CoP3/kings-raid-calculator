const fs=require('fs'),D0=__dirname+'/',K=D0+'../',s=require(K+'stats.json'),it=require(K+'items.json'),h=require(K+'heroes.json'),b=require(K+'battle.json');
const GP=s.perks||it.perks,base=s.base,codes=h.map(g=>g.code),perkOf={},cls={};
for(const c in base)for(const l of base[c][6]||[])for(const p of l||[])(perkOf[p]??=new Set()).add(c);
const PCT=/^(atkP|own|ownM|ownhp|owndef|critd|aspd|taken|takenP|takenM|def|defP|defM|wk|non|boss|all|manaP|tough|ptough|mtough|hpP|pdefP|mdefP|matk|patk|bp)$/,bad=[],num=/\d+(?:\.\d+)?/g;
const txt=(c,k)=>{if(k[0]==='t')return it.fx[`TREASURE_UNIQUE_${c.toUpperCase()}_${k[1]}`]?.map(x=>x[0]);if(k[0]==='g')return it.fx[`WEAPON_UNIQUE_${c.toUpperCase()}_1`]?.map(x=>x[0]);if(k[0]==='w')return [s.soul.h[c]?.d[k[1]]]};
const U={ClauseTraitor:'REBELCLAUSE'};
function src(a){let c,k;if(/^\d+$/.test(a[0])){k=6e7+ +a.shift();const o=perkOf[k];if(!o)bad.push('no owner '+k);if(o&&o.size===1)c=[...o][0];else c=0;return [c,k,[GP[k]?.[1]]]}
  c=a.shift();k=a.shift();if(!codes.includes(c))bad.push('no hero '+c);const t=k[0]==='s'?null:txt(c,k);if(k[0]!=='s'&&!t?.[0])bad.push('no text '+c+k);return [c,k,t]}
const val=(t,v,u,at)=>{let nth=0;const m=v.match(/^(~?)([\d.]+)(?:@(\d))?(?:\*([\d.]+))?$/);if(!m){return v}const x=+(m[4]||1),f=PCT.test(u)?10:1;if(m[1])return +m[2]*x;
  const L=t.at(-1)?.match(num)||[],want=+m[2];let i=-1,left=+(m[3]||1);L.forEach((q,j)=>{if(+q===want&&left&&--left===0)i=j});
  if(i<0){bad.push(at+' '+u+'='+v+' not in: '+(t.at(-1)||'').slice(0,160));return 0}
  if(t.length===1)return +(want*x*f).toFixed(2);
  if(new Set(t.map(z=>(z.match(num)||[]).length)).size>1)bad.push(at+' number count changes by star');
  return [i,x*f]};
const time=z=>{if(!z||z==='x')return ['x'];const [a,c]=z.split('/');return [a==='c'||a==='i'?a:+a,...(c?[c==='x'?'x':+c]:[])]};
const read=f=>fs.readFileSync(D0+f,'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&l[0]!=='#');
const S=read('exs.txt').map(l=>{const [q,note]=l.split(' ; '),a=q.split(' '),[c,k,t]=src(a),[who,z,st]=a;return [c,k,+who,time(z),Object.fromEntries(st.split(',').map(e=>{const [u,v]=e.split('=');return [u,val(t||[''],v,u,l)]})),...(note?[note]:[])]});
const D=read('exd.txt').map(l=>{const a=l.split(' '),n=+a.shift(),[c,k]=src(a);return [n,c,k,a[0]==='self'?'s':+a[0],time(a[1])]});
const T=read('ext.txt').map(l=>{const a=l.split(' '),[c,k,t]=src(a),[u,v]=a[0].split('=');if(k[0]==='t'||k[0]==='g'){const x=it.fx[(k[0]==='t'?`TREASURE_UNIQUE_${c.toUpperCase()}_${k[1]}`:`WEAPON_UNIQUE_${c.toUpperCase()}_1`)].at(-1)[1];if(x)console.log('has stats',l,JSON.stringify(x))}else if(GP[k][2])console.log('perk has stats',l,JSON.stringify(GP[k][2]));return [c,k,time(a[1]),{[u]:val(t,v,u,l)}]});
const calls={};for(const id in b.r){const r=b.r[id];if(r.n)(calls[r.n]??=[]).push(0);for(const o of r.ops)if(/^(UseSkill|NextSkill|EnablePassiveSkill|UsePassiveSkill)$/.test(o.t))(calls[o.v[0]]??=[]).push(o.o||0)}
// Effects that a perk switches on are listed with the perk.
const chg=[],old=JSON.parse(fs.readFileSync(D0+'q0.json','utf8')).filter(r=>!Object.values(r[5]).some(([,q,p])=>{const o=b.r[q]?.ops.find(o=>o.i===p),z=calls[q],x=o&&(o.o||z&&z.every(Boolean));if(x)console.log('only with a perk',r[1],r[2]);return x}));
console.log('raised',chg.length,chg.join('; '));console.log('BAD',bad.length+'\n'+bad.join('\n'));console.log(S.length,D.length,T.length);
console.log('class rows',S.filter(r=>!r[0]).map(r=>r[1]+':'+[...perkOf[r[1]]].slice(0,3)+' of '+perkOf[r[1]].size).join(' | '));
const M={},cl=z=>z.toLowerCase().replace(/[^a-z0-9]/g,'');for(const [c,k] of codes.flatMap(c=>[1,2,3,4].map(i=>[c,'t'+i])).filter(([c,k])=>txt(c,k)?.[0])){const g=h.find(g=>g.code===c),nm=[...txt(c,k).at(-1).matchAll(/\[([^\]]+)\]/g)].map(x=>cl(x[1])),n=nm.map(q=>g.sk.findIndex(s=>cl(s.name)===q||cl(s.name).slice(0,12)===q.slice(0,12))+1).find(Boolean);if(!n)console.log('no skill',c+k,nm.join());if(n!==+k[1])M[c+k[1]]=n}
console.log(Object.keys(M).length,'treasures on another skill',bad.length);
if(!bad.length||process.argv[2]){b.q=old;b.a={s:S,d:D,t:T,m:M};fs.writeFileSync(K+'battle.json',JSON.stringify(b))}

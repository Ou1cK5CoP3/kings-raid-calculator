// Plays the skill effects stored inside each model file
import * as T from 'three';

const MAX=600, MAXMESH=60, FLY=.35;
const V=()=>new T.Vector3(), Q=()=>new T.Quaternion();
const a=V(), b=V(), c=V(), d=V(), q1=Q(), eu=new T.Euler();
const rnd=v=>Array.isArray(v)?v[0]+Math.random()*(v[1]-v[0]):v||0;
const hex=h=>[0,2,4,6].map(i=>parseInt(h.substr(i,2),16)/255);
const curve=(k,t)=>{const x=Math.min(7.999,Math.max(0,t*8)),i=x|0;return k[i]+(k[i+1]-k[i])*(x-i)};
const FRAG='uniform sampler2D map;varying vec2 vU;varying vec4 vR,vC;void main(){vec2 u=fract(vU);vec4 t=texture2D(map,vR.xy+vec2(u.x,1.-u.y)*vR.zw)*vC;if(t.a<.004)discard;gl_FragColor=t;}';
const QUAD='attribute vec4 rect,tint;varying vec2 vU;varying vec4 vR,vC;void main(){vU=uv;vR=rect;vC=tint;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
const MESH='attribute vec4 vcol;uniform vec4 rect,tint,st;varying vec2 vU;varying vec4 vR,vC;void main(){vU=uv*st.xy+st.zw;vR=rect;vC=tint*vcol;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const cache=new Map();

const GLOW={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
const mat=(map,add,mesh)=>new T.ShaderMaterial({
  uniforms:mesh?{map:{value:map},rect:{value:new T.Vector4()},tint:{value:new T.Vector4()},st:{value:new T.Vector4(1,1,0,0)}}:{map:{value:map}},
  vertexShader:mesh?MESH:QUAD,fragmentShader:add?FRAG.replace('*vC;','*vC;t.a*=.6;'):FRAG,transparent:true,depthWrite:false,side:T.DoubleSide,
  ...(add?GLOW:{blending:T.NormalBlending})});

function meshGeo(m){
  const g=new T.BufferGeometry(),n=m.v.length/3;
  g.setAttribute('position',new T.Float32BufferAttribute(m.v.map(x=>x*m.s/999),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(m.u.map(x=>x/500),2));
  const col=new Float32Array(n*4).fill(1);
  if(m.c)for(let i=0;i<n*4;i++)col[i]=parseInt(m.c.substr(i*2,2),16)/255;
  g.setAttribute('vcol',new T.BufferAttribute(col,4));
  g.setIndex(m.i);
  return g;
}

export async function loadFx(code,data){
  if(!data?.fx)return null;
  if(!cache.has(code))cache.set(code,(async()=>{
    try{
      const j=data.fx,map=await new T.TextureLoader().loadAsync(data.sheet);
      map.flipY=false;map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.needsUpdate=true;
      const [w,h]=j.size;
      for(const L of Object.values(j.skills))for(const e of L){
        e.rect=[e.t[0]/w,e.t[1]/h,e.t[2]/w,e.t[3]/h];
        e.cs=(e.c||['ffffffff']).map(hex);if(e.C)e.CC=e.C.map(hex);
        e.quat=e.q?new T.Quaternion(...e.q):new T.Quaternion();
      }
      return {map,skills:j.skills,geo:j.mesh.map(meshGeo)};
    }catch{return null}
  })());
  return cache.get(code);
}

function layer(map,add){
  const g=new T.BufferGeometry(),dyn=(n,s)=>{const x=new T.BufferAttribute(new Float32Array(MAX*4*s),s);x.setUsage(T.DynamicDrawUsage);g.setAttribute(n,x);return x.array};
  const o={p:dyn('position',3),u:dyn('uv',2),r:dyn('rect',4),t:dyn('tint',4),n:0,g};
  const idx=new Uint16Array(MAX*6);
  for(let i=0;i<MAX;i++)idx.set([0,1,2,0,2,3].map(k=>i*4+k),i*6);
  g.setIndex(new T.BufferAttribute(idx,1));
  o.mesh=new T.Mesh(g,mat(map,add));o.mesh.frustumCulled=false;o.mesh.renderOrder=add?12:11;
  return o;
}

// Start position and direction for a particle, in the emitter's local space
function shape(e,pos,dir){
  pos.set(0,0,0);dir.set(0,0,1);
  if(!e.sh)return;
  const [ty,R,ang,thick,len,arc]=e.sh,r=R*(1-thick*Math.random()**2),th=Math.random()*arc*Math.PI/180;
  if(ty<4){dir.randomDirection();if(ty>1)dir.z=Math.abs(dir.z);pos.copy(dir).multiplyScalar(R*(1-thick*(1-Math.cbrt(Math.random()))))}
  else if(ty==4||ty==7||ty==8||ty==9){
    const f=R?r/R:Math.random(),s=Math.sin(ang*Math.PI/180)*f;
    dir.set(Math.cos(th)*s,Math.sin(th)*s,Math.cos(ang*Math.PI/180*f)).normalize();
    pos.set(Math.cos(th)*r,Math.sin(th)*r,0);
    if(ty>7)pos.addScaledVector(dir,Math.random()*len);
  }
  else if(ty==5||ty==15||ty==16)pos.set(Math.random()-.5,Math.random()-.5,Math.random()-.5);
  else if(ty==12){pos.set((Math.random()*2-1)*R,0,0);dir.set(0,1,0)}
  else if(ty==10||ty==11||ty==17){dir.set(Math.cos(th),Math.sin(th),0);pos.copy(dir).multiplyScalar(r)}
  if(e.sS){pos.x*=e.sS[0];pos.y*=e.sS[1];pos.z*=e.sS[2]}
  if(e.sr){eu.set(...e.sr.map(x=>x*Math.PI/180),'YXZ');pos.applyEuler(eu);dir.applyEuler(eu)}
  if(e.sp)pos.x+=e.sp[0],pos.y+=e.sp[1],pos.z+=e.sp[2];
  if(e.rd){d.randomDirection();dir.lerp(d,e.rd).normalize()}
}

export function playFx(fx,skill,{scene,camera,weapon,center,height=1.8,delay=0}){
  const list=fx?.skills?.[skill]||[],h=height,parts=[],free=[];
  const layers=[layer(fx.map,0),layer(fx.map,1)];
  const group=new T.Group();group.add(layers[0].mesh,layers[1].mesh);scene.add(group);
  const target=center.clone().add(new T.Vector3(0,h*.45,h*1.5)),from=V();
  const flies=list.some(e=>e.r=='p');
  let time=0,meshes=0,gone=false,shot=false;
  const ems=list.map(e=>{
    const start=delay+(e.r=='h'?(flies?FLY:.1):0)+rnd(e.d);
    const span=e.r=='p'?Math.min(FLY,e.L?9:e.D):e.L?Math.min(1.2,Math.max(.4,e.D)):e.D;
    const at=[];
    for(const [t,n,cyc,gap] of e.B||[])for(let i=0;i<Math.min(cyc||50,50);i++)if(t+i*gap<=span)at.push([t+i*gap,n]);
    at.sort((x,y)=>x[0]-y[0]);
    return {e,start,span,at,i:0,acc:0,live:0};
  });
  function anchor(e,out){
    if(e.r=='h'){out.copy(target);if(e.w==1)out.y=center.y+.02}
    else if(e.r=='p'){
      out.copy(from).lerp(target,Math.min(1,Math.max(0,(time-delay)/FLY)));
    }
    else if(e.w==1)out.copy(center).setY(center.y+.02);
    else if(e.w==0&&weapon)weapon.getWorldPosition(out);
    else out.copy(center).setY(center.y+h*.5);
    return out;
  }
  function spawn(em){
    const e=em.e,k=e.sc||1;
    if(parts.length>=MAX||em.live>=e.mx||e.m!=null&&meshes>=MAXMESH)return;
    shape(e,a,b);
    a.multiplyScalar(k).applyQuaternion(e.quat);b.applyQuaternion(e.quat);
    if(e.p)a.x+=e.p[0],a.y+=e.p[1],a.z+=e.p[2];
    const p={e,em,t:0,life:Math.min(2.5,Math.max(.02,rnd(e.l))),pos:a.clone(),vel:b.clone().multiplyScalar(rnd(e.v)*k),base:e.loc?null:anchor(e,V()),
      sx:rnd(e.s)*k,rot:Array.isArray(e.R)&&e.R.length==3?rnd(e.R[2]):rnd(e.R),frame:e.uv?rnd(e.uv[4]):0,row:e.uv?.[3]==1?Math.random()*e.uv[1]|0:0};
    p.sy=e.sy!=null?rnd(e.sy)*k:p.sx;p.sz=e.sz!=null?rnd(e.sz)*k:p.sx;
    p.rx=Array.isArray(e.R)&&e.R.length==3?rnd(e.R[0]):0;p.ry=Array.isArray(e.R)&&e.R.length==3?rnd(e.R[1]):0;
    p.rv=Array.isArray(e.rv)&&e.rv.length==3?e.rv.map(rnd):[0,0,rnd(e.rv)];
    if(e.V){p.ev=new T.Vector3(...e.V.map(rnd));if(!e.Vw)p.ev.applyQuaternion(e.quat)}
    const m=Math.random();p.col=e.cs.length==2?e.cs[0].map((x,i)=>x+(e.cs[1][i]-x)*m):e.cs[0];p.cols=e.cs.length==3?e.cs:null;
    if(e.m!=null){
      const o=free.pop()||new T.Mesh(fx.geo[e.m],mat(fx.map,0,1));
      o.geometry=fx.geo[e.m];Object.assign(o.material,e.b?GLOW:{blending:T.NormalBlending});
      o.material.uniforms.st.value.set(...(e.st||[1,1,0,0]));
      o.frustumCulled=false;o.renderOrder=e.b?12:11;o.visible=true;group.add(o);p.o=o;meshes++;
    }
    parts.push(p);em.live++;
  }
  function rect(p,u,out){
    const e=p.e,r=e.rect;
    if(!e.uv){out[0]=r[0];out[1]=r[1];out[2]=r[2];out[3]=r[3];return}
    const [tx,ty,cyc,anim,,over]=e.uv,n=anim==1?tx:tx*ty,f=over=='c'?u*cyc:rnd(over)*cyc;
    const i=Math.floor(((p.frame+f)%1)*n+1e-4)%n,x=i%tx,y=anim==1?p.row:i/tx|0;
    out[2]=r[2]/tx;out[3]=r[3]/ty;out[0]=r[0]+x*out[2];out[1]=r[1]+y*out[3];
  }
  const R=[0,0,0,0],right=V(),up=V(),ax=V(),ay=V(),w=V(),view=V();
  const fxo={done:false,
    update(dt){
      if(fxo.done||gone)return;
      dt=Math.min(dt,.05);time+=dt;
      if(!shot&&time>=delay){shot=true;if(weapon)weapon.getWorldPosition(from);else from.copy(center).setY(center.y+h*.5)}
      let busy=false;
      for(const em of ems){
        const t=(time-em.start)*(em.e.ss||1);
        if(t<0){busy=true;continue}
        while(em.i<em.at.length&&em.at[em.i][0]<=t){for(let n=Math.round(rnd(em.at[em.i][1]));n-->0;)spawn(em);em.i++}
        if(em.e.ro&&t<=em.span){em.acc+=rnd(em.e.ro)*dt;while(em.acc>=1){em.acc--;spawn(em)}}
        if(em.i<em.at.length||em.e.ro&&t<=em.span)busy=true;
      }
      camera.updateMatrixWorld();
      right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);view.setFromMatrixColumn(camera.matrixWorld,2);
      layers[0].n=layers[1].n=0;
      for(let i=parts.length;i--;){
        const p=parts[i],e=p.e,s=dt*(e.ss||1);p.t+=s;
        const u=p.t/p.life;
        if(u>=1){if(p.o){p.o.visible=false;free.push(p.o);meshes--}p.em.live--;parts[i]=parts[parts.length-1];parts.pop();continue}
        if(e.g)p.vel.y-=9.81*e.g*s;
        if(e.cl){const l=p.vel.length();if(l>e.cl[0])p.vel.multiplyScalar(1-(1-e.cl[0]/l)*(1-(1-e.cl[1])**(s*30)))}
        p.pos.addScaledVector(p.vel,s);if(p.ev)p.pos.addScaledVector(p.ev,s);
        p.rx+=p.rv[0]*s;p.ry+=p.rv[1]*s;p.rot+=p.rv[2]*s;
        w.copy(p.base||anchor(e,c)).add(p.pos);
        const k=e.S?curve(e.S,u):1,sx=p.sx*k,sy=p.sy*(e.S2?curve(e.S2,u):k),sz=p.sz*(e.S3?curve(e.S3,u):k);
        let r=p.col[0],g=p.col[1],bl=p.col[2],al=p.col[3];
        if(e.CC){const x=Math.min(7.999,u*8),j=x|0,f=x-j,A=e.CC[j],B=e.CC[j+1];r*=A[0]+(B[0]-A[0])*f;g*=A[1]+(B[1]-A[1])*f;bl*=A[2]+(B[2]-A[2])*f;al*=A[3]+(B[3]-A[3])*f}
        rect(p,u,R);
        if(p.o){
          p.o.position.copy(w);eu.set(p.rx,-p.ry,-p.rot,'YXZ');p.o.quaternion.copy(e.quat).multiply(q1.setFromEuler(eu));
          p.o.scale.set(sx||1e-5,sy||1e-5,sz||1e-5);
          p.o.material.uniforms.rect.value.set(...R);p.o.material.uniforms.tint.value.set(r,g,bl,al);
          continue;
        }
        const L=layers[e.b?1:0],n=L.n++;
        if(e.M==1){
          ax.copy(p.vel);if(p.ev)ax.add(p.ev);const sp=ax.length();
          if(sp<1e-4)ax.set(0,0,1).applyQuaternion(e.quat);else ax.divideScalar(sp);
          const len=sx*e.ls[0]+sp*e.ls[1];
          ay.crossVectors(ax,view);if(ay.lengthSq()<1e-6)ay.copy(up);ay.normalize().multiplyScalar(sy/2);
          ax.multiplyScalar(len/2);w.sub(ax);
        }else{
          const co=Math.cos(p.rot),si=Math.sin(p.rot);
          if(e.M==2){ax.set(co,0,si);ay.set(si,0,-co)}
          else{ax.copy(right).multiplyScalar(co).addScaledVector(up,-si);ay.copy(right).multiplyScalar(si).addScaledVector(up,co)}
          ax.multiplyScalar(sx/2);ay.multiplyScalar(sy/2);
        }
        for(let j=0;j<4;j++){
          const X=j==1||j==2?1:-1,Y=j>1?1:-1,o=(n*4+j);
          L.p[o*3]=w.x+ax.x*X+ay.x*Y;L.p[o*3+1]=w.y+ax.y*X+ay.y*Y;L.p[o*3+2]=w.z+ax.z*X+ay.z*Y;
          L.u[o*2]=X>0?.998:.002;L.u[o*2+1]=Y>0?.998:.002;
          L.r.set(R,o*4);L.t[o*4]=r;L.t[o*4+1]=g;L.t[o*4+2]=bl;L.t[o*4+3]=al;
        }
      }
      for(const L of layers){L.g.setDrawRange(0,L.n*6);for(const k of['position','uv','rect','tint'])L.g.attributes[k].needsUpdate=true}
      if(!busy&&!parts.length)fxo.dispose();
    },
    dispose(){
      if(gone)return;gone=fxo.done=true;scene.remove(group);
      group.traverse(o=>o.material?.dispose());
      for(const L of layers)L.g.dispose();
    }};
  if(!list.length)fxo.dispose();
  return fxo;
}

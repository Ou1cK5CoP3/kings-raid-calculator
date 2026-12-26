import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const REST=.35; // how close a new hero starts, 0 = full body, 1 = face
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loader=new GLTFLoader();
// Load model textures through <img>, because the page's policy may block fetching blob URLs.
loader.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return {name:'img-textures'}});
let fxLib=null;const lib=import('./fx.js'+new URL(import.meta.url).search).then(m=>fxLib=m,()=>{});

export function create(canvas,ready){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});r.autoClear=false;
  r.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.05,200),key=new T.DirectionalLight(0xfff1dc,1.5),spin=new T.Group();
  key.position.set(1.5,2.5,3);scene.add(new T.AmbientLight(0xffffff,2),key,spin);
  let cur=null,ticket=0,yaw=-.2,running=[],foe=null,fight=false,area=null,due=null,near=0,want=0;
  const tall=()=>cur?.h||1.7,gap=()=>tall()*1.9;
  const clock=new T.Clock();
  // The transcend hall, in its own scene so the model clipping leaves its floor alone.
  const place=new T.Scene(),cut=[],none=[];let hall=null,on=true;
  loader.loadAsync('m/_room.glb').then(g=>{place.add(hall=g.scene);ready(true)},e=>{console.warn(e);ready(false)});

  // A soft round shadow, so models stand on the painted floor.
  const spot=document.createElement('canvas');spot.width=spot.height=64;
  {const c=spot.getContext('2d'),g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64)}
  const shade=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(spot),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.01;scene.add(m);return m};
  const under=[shade(),shade()];

  async function enemy(){
    if(foe)return;
    foe={ready:false};
    try{const g=await loader.loadAsync('m/_golem.glb'),root=g.scene,mixer=new T.AnimationMixer(root),act=n=>mixer.clipAction(T.AnimationClip.findByName(g.animations,n));
      const idle=act('Idle'),hurt=act('Damage');hurt.setLoop(T.LoopOnce,1);idle.play();mixer.update(0);root.updateMatrixWorld(true);
      root.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
      const box=new T.Box3().setFromObject(root,true);root.rotation.y=Math.PI;scene.add(root);
      mixer.addEventListener('finished',()=>{hurt.fadeOut(.2);idle.reset().fadeIn(.2).play()});
      Object.assign(foe,{ready:true,root,mixer,h:box.max.y,hit(){idle.fadeOut(.08);hurt.reset().fadeIn(.08).play()}});size()}
    catch(e){foe=null;console.warn(e)}}

  function drop(){
    running.forEach(x=>x.dispose());running=[];
    if(!cur)return;
    spin.remove(cur.root);cur.mixer.stopAllAction();
    cur.root.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();o.skeleton?.dispose();
      for(const m of [o.material].flat()){m.map?.dispose();m.dispose()}});
    cur=null}

  async function show(code){
    const my=++ticket;await lib;
    const g=await loader.loadAsync('m/'+code+'.glb'),fx=await fxLib?.loadFx(code,g.scene.userData);
    if(my!==ticket)return false;
    drop();
    const root=g.scene,mixer=new T.AnimationMixer(root);
    spin.add(root);
    cur={code,root,mixer,fx,clips:g.animations,act:null,weapon:null};
    root.traverse(o=>{if(o.isMesh)o.frustumCulled=false;if(/^point_hand_r/i.test(o.name))cur.weapon=o});
    const head=root.getObjectByName('Bip001_Head'),eyes=[];head?.traverse(o=>{if(/^(point|bone)_eye_[rl]$/i.test(o.name))eyes.push(o)});
    cur.look=eyes.length?eyes:head?[head]:[];cur.face=null;near=want=REST;
    if(!cur.weapon)root.traverse(o=>{if(/^point_hand_l/i.test(o.name))cur.weapon=o});
    loop('Idle',0);mixer.update(0);spin.rotation.y=0;scene.updateMatrixWorld(true);
    const box=new T.Box3(),all=new T.Box3();
    root.traverse(o=>{if(!o.isMesh)return;const b=new T.Box3().setFromObject(o,true);all.union(b);if(!/weapon|sword|staff|shield|bow|gun/i.test(o.name))box.union(b)});
    if(box.isEmpty())box.copy(all);
    cur.h=Math.max(.3,box.max.y-Math.min(0,box.min.y));cur.mid=(box.max.y+Math.min(0,box.min.y))/2;
    mixer.addEventListener('finished',()=>loop('Idle',.25));
    size();return true}

  function go(name,fade,once){
    const c=cur&&T.AnimationClip.findByName(cur.clips,name);if(!c)return null;
    const a=cur.mixer.clipAction(c);
    a.reset().setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=!!once;
    if(cur.act&&cur.act!==a)cur.act.fadeOut(fade);
    a.fadeIn(fade).play();cur.act=a;return c}
  const loop=(n,f)=>go(n,f,false);

  // Bursts have no timing data in the clips, so fire them at the fastest swing in the first half.
  function peak(clip){
    const w=cur.weapon;if(!w)return clip.duration*.35;
    const m=new T.AnimationMixer(cur.root),a=new T.Vector3(),b=new T.Vector3();let best=0,at=clip.duration*.35;
    m.clipAction(clip).play();
    for(let i=0;i<=30;i++){const t=clip.duration*i/30*.5;m.setTime(t);w.getWorldPosition(b);
      if(i>2&&a.distanceTo(b)>best){best=a.distanceTo(b);at=t}a.copy(b)}
    m.stopAllAction();m.uncacheRoot(cur.root);return Math.max(0,at-.1)}

  function play(name,skill,hit){
    if(!cur)return false;
    // Some skills have no motion of their own in the game files.
    if(skill&&!T.AnimationClip.findByName(cur.clips,name))name='Attack';
    const clip=T.AnimationClip.findByName(cur.clips,name);if(!clip)return false;
    const delay=skill?peak(clip):0;
    go(name,.15,true);
    if(skill)due={t:delay+(cur.fx?.skills?.[skill]?.some(e=>e.r=='p')?.35:.1),hit};
    if(skill&&cur.fx&&fxLib){running.forEach(x=>x.dispose());running=[];
      try{const f=fxLib.playFx(cur.fx,skill,{scene:spin,camera:cam,weapon:cur.weapon||cur.root,center:new T.Vector3(),height:cur.h,delay,target:new T.Vector3(0,tall()*.7,gap()-tall()*.35)});if(f)running.push(f)}catch(e){console.warn('effect skipped',e)}}
    return true}

  // The middle of the eyes, eased so the camera does not shake with the idle motion.
  function face(dt){
    if(!cur?.look.length)return;
    const p=new T.Vector3(),q=new T.Vector3();for(const o of cur.look)p.add(o.getWorldPosition(q));
    spin.worldToLocal(p.divideScalar(cur.look.length));
    if(cur.face)cur.face.lerp(p,1-Math.exp(-dt*5));else cur.face=p}
  const zooms=()=>!fight&&on&&!!cur?.look.length;
  function zoom(n){if(!zooms())return;want=Math.min(1,Math.max(0,want+n));if(still)near=want}

  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    r.setSize(w,h,false);cam.aspect=w/h;aim()}
  function aim(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const a=area?.()||{l:0,r:w,t:0,b:h},H=tall(),D=gap(),k=2*Math.tan(cam.fov*Math.PI/360);
    let d=Math.max((fight?H*2:H*(hall?1.24:1.12))/(a.b-a.t),(fight?D+H*2.1:H*.95)/(a.r-a.l))*h/k;
    const look=fight?new T.Vector3(0,H*.8,D*.54):new T.Vector3(0,cur?.mid??H/2,0),dir=(fight?new T.Vector3(-1,.2,.16):new T.Vector3(0,hall?.2:.08,1));
    // Close in on the face only: the view slides there as fast as it narrows.
    if(near&&zooms()&&cur.face){const c=Math.max(H*.42/(a.b-a.t),H*.36/(a.r-a.l))*h/k,to=d*(c/d)**near,m=(d-to)/(d-c);
      look.lerp(spin.localToWorld(cur.face.clone()),m);dir.y*=1-m*.75;d=to}
    dir.normalize();
    cam.position.copy(look).addScaledVector(dir,d);cam.lookAt(look);
    key.position.copy(dir).multiplyScalar(3).add(new T.Vector3(fight?0:1.5,2.5,fight?1.5:0));
    cut[0]=new T.Plane(new T.Vector3(0,1,0),H*.03);
    under[0].scale.setScalar(H*1.1);under[1].scale.setScalar(H*2.1);under[1].position.z=D;under[1].visible=fight;
    if(foe?.ready){foe.root.visible=fight;foe.root.scale.setScalar(H*1.6/foe.h);foe.root.position.z=D}
    cam.setViewOffset(w,h,w/2-(a.l+a.r)/2,h/2-(a.t+a.b)/2,w,h);cam.updateProjectionMatrix()}
  const watch=new ResizeObserver(size);watch.observe(canvas);

  function mode(on,f){fight=on;area=f;running.forEach(x=>x.dispose());running=[];due=null;canvas.style.cursor=on?'default':'';if(on)enemy();size()}
  // Where the damage number belongs, in canvas pixels: over the enemy's chest.
  function mark(){
    scene.updateMatrixWorld();cam.updateMatrixWorld();
    const p=new T.Vector3(0,tall()*1.15,gap()).project(cam);
    return {x:(p.x+1)/2*canvas.clientWidth,y:(1-p.y)/2*canvas.clientHeight}}

  let drag=null,moved=0,turn=0,pinch=0;const hands=new Map();
  const span=()=>{const [a,b]=[...hands.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1};
  // A tap plays the hero's next move; a drag turns the hero.
  const tap=()=>{const l=['Victory','Attack','Astand'].filter(n=>cur?.clips.some(c=>c.name===n));if(!fight&&l.length)play(l[turn++%l.length])};
  canvas.addEventListener('pointerdown',e=>{hands.set(e.pointerId,e);if(hands.size>1){drag=null;pinch=span();return}drag=e.clientX;moved=0;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(hands.has(e.pointerId))hands.set(e.pointerId,e);if(hands.size>1){const s=span();zoom(Math.log(s/pinch)*.9);pinch=s;return}if(drag==null)return;moved+=Math.abs(e.clientX-drag);yaw+=(e.clientX-drag)*.01;drag=e.clientX});
  canvas.addEventListener('pointerup',e=>{hands.delete(e.pointerId);if(drag!=null&&moved<6)tap();drag=null});
  canvas.addEventListener('pointercancel',e=>{hands.delete(e.pointerId);drag=null});
  // Two fingers zoom the hero, not the page.
  for(const n of ['touchstart','touchmove'])canvas.addEventListener(n,e=>{if(e.touches.length>1&&zooms())e.preventDefault()},{passive:false});
  canvas.addEventListener('wheel',e=>{if(!zooms()||!want&&(e.deltaY>0||scrollY>0))return;e.preventDefault();zoom(-Math.max(-100,Math.min(100,e.deltaY*(e.deltaMode?33:e.ctrlKey?8:1)))*.002)},{passive:false});
  canvas.addEventListener('keydown',e=>{const d={ArrowLeft:-.2,ArrowRight:.2}[e.key],n={'+':.2,'=':.2,'-':-.2}[e.key];if(e.ctrlKey||e.metaKey)return;if(d)yaw+=d;else if(n)zoom(n);else if(e.key==='Enter')tap();else return;e.preventDefault()});

  r.setAnimationLoop(()=>{
    const dt=Math.min(clock.getDelta(),.25);
    if(!cur&&!fight&&!hall||!canvas.offsetParent)return;
    if(cur&&(!still||cur.act?.loop===T.LoopOnce))cur.mixer.update(dt);
    if(foe?.ready&&fight&&!still)foe.mixer.update(dt);
    if(due&&(due.t-=dt)<=0){const d=due;due=null;if(d.hit){if(foe?.ready&&!still)foe.hit();d.hit()}}
    under[0].visible=!!cur&&on;spin.visible=on;place.rotation.y=spin.rotation.y=fight?0:yaw;
    face(dt);if(near||want){near=Math.abs(want-near)<.001?want:near+(want-near)*(1-Math.exp(-dt*3.5));aim()}
    running=running.filter(x=>{x.update(dt);if(x.done){x.dispose();return false}return true});
    r.clear();if(hall&&!fight){r.clippingPlanes=none;r.render(place,cam)}
    r.clippingPlanes=cut;r.render(scene,cam)});
  return {hall:()=>!!hall,hero(v){on=v},show,play,mode,mark,size,clear(){ticket++;drop();due=null;size()}}
}

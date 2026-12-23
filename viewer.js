import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loader=new GLTFLoader();
// Load model textures through <img>, because the page's policy may block fetching blob URLs.
loader.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return {name:'img-textures'}});
let fxLib=null;const lib=import('./fx.js').then(m=>fxLib=m,()=>{});

export function create(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  r.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.05,200),key=new T.DirectionalLight(0xfff1dc,1.5),spin=new T.Group();
  key.position.set(1.5,2.5,3);scene.add(new T.AmbientLight(0xffffff,2),key,spin);
  let cur=null,ticket=0,yaw=-.2,running=[];
  const clock=new T.Clock();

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

  function play(name,skill){
    if(!cur)return false;
    // Some skills have no motion of their own in the game files.
    if(skill&&!T.AnimationClip.findByName(cur.clips,name))name='Attack';
    const clip=T.AnimationClip.findByName(cur.clips,name);if(!clip)return false;
    if(name==='Idle'||name==='Astand'){loop(name,.25);return true}
    const delay=skill&&cur.fx?peak(clip):0;
    go(name,.15,true);
    if(skill&&cur.fx&&fxLib){running.forEach(x=>x.dispose());running=[];
      try{const f=fxLib.playFx(cur.fx,skill,{scene:spin,camera:cam,weapon:cur.weapon||cur.root,center:new T.Vector3(),height:cur.h,delay});if(f)running.push(f)}catch(e){console.warn('effect skipped',e)}}
    return true}

  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    r.setSize(w,h,false);cam.aspect=w/h;
    cam.setViewOffset(w*.78,h*.78,-w*.11,-h*.2,w,h); // leaves room above the hero for the numbers
    if(cur){const d=cur.h*1.42/(2*Math.tan(cam.fov*Math.PI/360))/Math.min(1,cam.aspect*1.15);cam.position.set(0,cur.mid+cur.h*.1,d);cam.lookAt(0,cur.mid-cur.h*.02,0)}
    cam.updateProjectionMatrix()}
  const watch=new ResizeObserver(size);watch.observe(canvas);

  let drag=null;
  canvas.addEventListener('pointerdown',e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(drag==null)return;yaw+=(e.clientX-drag)*.01;drag=e.clientX});
  for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,()=>drag=null);
  canvas.addEventListener('keydown',e=>{const d={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(d){yaw+=d;e.preventDefault()}});

  r.setAnimationLoop(()=>{
    const dt=Math.min(clock.getDelta(),.25);
    if(!cur||!canvas.offsetParent)return;
    if(!still||cur.act?.loop===T.LoopOnce)cur.mixer.update(dt);
    spin.rotation.y=yaw;
    running=running.filter(x=>{x.update(dt);if(x.done){x.dispose();return false}return true});
    r.render(scene,cam)});
  return {show,play,has:n=>!!cur&&cur.clips.some(c=>c.name===n),clear(){ticket++;drop();r.clear()}}
}

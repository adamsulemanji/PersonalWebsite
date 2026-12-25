import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {unlock,get,V_,nav as plan} from './gate.js?v=6';
// Units are inches. X runs from the bedroom's outer wall to the sofa wall, Z from the windows to the front door.
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; color=color*(color+.055)/(color+.085)*1.03; float p=max(color.r,max(color.g,color.b)); if(p<.72)return color; float d=1.-.72,n=1.-d*d/(p+d-.72); color*=n/p; float g=1.-1./(.12*(p-n)+1.); return mix(color,vec3(n),g); }');
const $=i=>document.getElementById(i),cv=$('c'),phone=matchMedia('(pointer:coarse)').matches;
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__test});
R.setPixelRatio(Math.min(devicePixelRatio,phone?2.5:2));R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1;R.outputColorSpace=T.SRGBColorSpace;
const S=new T.Scene();S.background=new T.Color('#2e3024');const BG=S.background.clone();
const cam=new T.PerspectiveCamera(50,1,2,6000),ort=new T.OrthographicCamera(-1,1,1,-1,1,2000);let C=cam;
const PAL=[['White','#f3efe8'],['Sand','#d9cdb8'],['Oak','#b98a5f'],['Walnut','#7a4b30'],['Grey','#8b8f94'],['Black','#2b2b2d'],['Red','#b8402f'],['Orange','#e08a3c'],['Yellow','#e6c15a'],['Olive','#6e7a45'],['Forest','#3f6b57'],['Sage','#8fb3a5'],['Blue','#3d6fa5'],['Navy','#22304a'],['Purple','#8a6bb0'],['Pink','#d98fa0']];
const FIN={walls:['Walls',['wall']],floor:['Wood floor',['floor']],carpet:['Carpet',['carpet']],cabinets:['Lower cabinets',['gray']],upper:['Upper cabinets',['upper']],counter:['Counters',['quartz']]};
// the studio look uses the finishes of the first version
const GAME={floor:'#c47a4c',carpet:'#b9ada3',wall:'#faf6ef',trim:'#fffdf5',sofa:'#8f9259',suede:'#64749a',rustic:'#7f4830',walnut:'#744430',walnutd:'#5a3425',deskw:'#79472c',gray:'#6f625a',grayd:'#4d443e',upper:'#fffdf5',quartz:'#fdfaf4',duvet:'#c79ea3',basket:'#cf9c69',jute:'#cf9c69',cognac:'#b8562f',steel:'#c9cbcc',oak:'#bd8a60',honey:'#d59a55',leather:'#d6cbc0',leathert:'#cbbdb1',leatherd:'#b5aaa0',pack:'#956f69',sage:'#dacbb2',tan:'#c19676',mauve:'#a9836f',concretep:'#b39a87',walnut2:'#cf9a60',cap:'#fbfaf6',jewel:'#fff8ec',bblack:'#2b2d31',luggage:'#423b39',shade:'#fff3da',china:'#ffffff',gold:'#cfa35c',linenp:'#b99a80',blanket:'#5f86ad',knit:'#f3e7d0',boucle:'#f7efe2',armg:'#c3c2bf',silver:'#c3c2bf',purif:'#8d949a',caseg:'#43454a'};
const KEEP=new Set(['splash','tile','art','leaf','bows','croton','leopard','cane']),WARM=new Set(['rug']);
const tints={},tintOf=n=>tints[n]??={value:new T.Vector4(0,0,0,0)};
const U={game:{value:0},sky:{value:.86},lamp:{value:.3},edit:{value:0},night:{value:0}},cut=new T.Plane(new T.Vector3(0,-1,0),97.25);
const nodes=[],byId={},mats=new Map(),mirrors=[];let env=null,mode='orbit',sel=null,edited=false,need=2;
const wake=(n=2)=>{need=Math.max(need,n)};
function material(g,hasUV){const k=g.name;if(mats.has(k))return mats.get(k);const e=g.userData;let m;
 if(e.unlit){m=new T.MeshBasicMaterial({color:g.color,map:g.map,side:T.DoubleSide,fog:false});if(k==='outside')m.onBeforeCompile=s=>{s.uniforms.uN=U.night;s.fragmentShader='uniform float uN;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb*1.15,diffuseColor.rgb*vec3(.045,.06,.13)+vec3(.010,.013,.03),uN);')};mats.set(k,m);return m}
 m=new T.MeshStandardMaterial({color:g.color,map:g.map,roughness:g.roughness,metalness:g.metalness,transparent:g.transparent,opacity:g.opacity,side:g.side,depthWrite:!g.transparent});m.userData=e;if(m.map)m.map.anisotropy=8;const gl=(e.e||0),gc=new T.Vector4(0,0,0,0);if(GAME[k]){const c=new T.Color(GAME[k]);gc.set(c.r,c.g,c.b,1)}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSky:U.sky,uLamp:U.lamp,uEd:U.edit,uG:{value:gl},uGame:U.game,uNight:U.night,uTint:m.userData.own||tintOf(k),uGc:{value:gc},uKeep:{value:WARM.has(k)?2:KEEP.has(k)?1:0}});
  s.vertexShader='attribute vec4 _sky,_lamp;\n#ifdef EDIT\nattribute vec4 _skye,_lampe;\n#endif\nuniform float uSky,uLamp,uEd;centroid varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 a_=_sky.rgb*_sky.rgb*4.,b_=_lamp.rgb*_lamp.rgb*2.5;\n#ifdef EDIT\n a_=mix(a_,_skye.rgb*_skye.rgb*4.,uEd);b_=mix(b_,_lampe.rgb*_lampe.rgb*2.5,uEd);\n#endif\n vB=a_*uSky+b_*uLamp;');
  s.fragmentShader='centroid varying vec3 vB;uniform float uG,uLamp,uGame,uKeep,uNight;uniform vec4 uTint,uGc;\nfloat lm_(vec3 c){return dot(c,vec3(.3,.59,.11));}\nvec3 pop_(vec3 c){float l=lm_(c);return max(mix(vec3(l),c,1.18),vec3(0.));}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {vec3 a0=diffuseColor.rgb,b0=diffuse;
#ifdef USE_MAP
   b0*=texture2D(map,vMapUv,5.).rgb;
#endif
   float ra=clamp(lm_(a0)/max(lm_(b0),.004),.45,1.7);bool g_=uGame>.5;
   if(uTint.a>.5)diffuseColor.rgb=uTint.rgb*mix(1.,ra,g_?.45:1.);
   else if(g_)diffuseColor.rgb=uKeep>1.5?mix(vec3(.47,.35,.25),vec3(.83,.75,.64),smoothstep(.12,.60,lm_(a0))):uKeep>.5?pop_(a0):uGc.a>.5?uGc.rgb*mix(1.,ra,.42):pop_(b0*mix(1.,ra,.45));}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 if(uGame>.5)roughnessFactor=metalnessFactor_>.4?.28:clamp(roughnessFactor,.55,.85);`).replace('void main() {','float metalnessFactor_=0.;void main() {metalnessFactor_=metalness;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   vec3 bk=max(vB,vec3(0.));float lb=dot(bk,vec3(.3,.55,.15));reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);reflectedLight.indirectDiffuse=diffuseColor.rgb*(1.-metalnessFactor)*bk;
   reflectedLight.indirectSpecular*=clamp(mix(lb*1.7,sqrt(lb)*1.7,metalnessFactor),0.,1.5);
   totalEmissiveRadiance=diffuseColor.rgb*uG*(.25+uLamp*.75);
   if(uGame>.5){vec3 wn=inverseTransformDirection(normal,viewMatrix);float hemi=mix(.70,.93,wn.y*.5+.5),sun=.27*max(dot(wn,normalize(vec3(-.42,.66,-.62))),0.),ao=mix(.55,1.,pow(clamp(lb/.55,0.,1.),.6));
    vec3 li=mix(vec3(1.),bk/max(lb,.0005),uNight>.5?.55:.05)*ao*(hemi+sun)*(uNight>.5?.74:1.04);
    reflectedLight.indirectDiffuse=diffuseColor.rgb*(1.-metalnessFactor*.6)*li;reflectedLight.indirectSpecular*=.55*ao;}`)};m.customProgramCacheKey=()=>'bake';mats.set(k,m);return m}
const small=['small'];
function setup(g){S.add(g.scene);g.scene.updateMatrixWorld(true);const root=g.scene.children[0];for(const n of[...root.children]){const u=n.userData;const ms=[];n.traverse(o=>{if(o.isMesh)ms.push(o)});const rec={n,u,ms,name:u.name||n.name.replace(/_/g,' '),home:n.position.clone(),hq:n.quaternion.clone(),yaw:0,hid:false,kids:[]};nodes.push(rec);byId[u.id]=rec;
  for(const o of ms){const ed=!!o.geometry.attributes._skye;let m=material(o.material);if(ed){const k=m.name+'|'+o.material.name+'|e';if(!mats.has(k)){const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.defines={...c.defines,EDIT:1};c.customProgramCacheKey=()=>'bakeE';c.userData=m.userData;mats.set(k,c)}m=mats.get(k)}o.userData.mn=o.material.name;o.material=m;o.matrixAutoUpdate=true;o.userData.rec=rec;if(m.transparent)o.renderOrder=2;if(o.userData.mn==='outside')o.frustumCulled=false;
   if(m.userData.mir)mirrors.push(o)}}
 for(const r of nodes){if(r.u.par>=0&&byId[r.u.par])byId[r.u.par].kids.push(r)}}
function probe(){const rt=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true}),cc=new T.CubeCamera(3,4000,rt);const v=mode;for(const r of nodes)r.n.visible=r.u.k!=='cap';cc.position.set(178,58,150);R.toneMapping=T.NoToneMapping;R.clippingPlanes=[];cc.update(R,S);const pm=new T.PMREMGenerator(R);const e=pm.fromCubemap(rt.texture).texture;if(env)env.dispose();env=e;envs();rt.dispose();pm.dispose();R.toneMapping=T.CustomToneMapping}
function refl(){for(const o of mirrors){const g=o.geometry.clone();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);const p=g.attributes.position,q=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){q[i*3]=p.getX(i);q[i*3+1]=p.getY(i);q[i*3+2]=p.getZ(i)}const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(q,3));h.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2));h.setIndex(g.index);h.applyMatrix4(o.matrix);h.computeVertexNormals();const nn=h.attributes.normal,nv=new T.Vector3(nn.getX(0),nn.getY(0),nn.getZ(0)).normalize(),qt=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),nv);h.applyQuaternion(qt.clone().invert());
  h.computeBoundingBox();h.computeBoundingSphere();const z=h.boundingBox.max.z;h.translate(0,0,-z);const N=o.userData.rec.n,sc=N.scale.x,sm=h.boundingSphere.radius*sc<9,px=sm?320:phone?640:1024;const f=new Reflector(h,{textureWidth:px,textureHeight:px,clipBias:0,color:0xdfe3e2});f.position.copy(nv).multiplyScalar(z+.03/sc);f.quaternion.copy(qt);f.visible=false;N.add(f);
  const ob=f.onBeforeRender,wp=new T.Vector3(),fn=new T.Vector3();f.onBeforeRender=(r,sn,cm)=>{wp.setFromMatrixPosition(f.matrixWorld);const d=cm.position.clone().sub(wp);if(d.dot(fn.set(0,0,1).transformDirection(f.matrixWorld))<0)return;if(sm&&f.userData.ok&&d.length()>150)return;ob.call(f,r,sn,cm);f.userData.ok=1};o.userData.f=f}}
// ---------- the two looks
const GL={on:false},draw=c=>R.render(S,c);let envS=null;
const BGG=new T.Color('#f0f1ec'),SKYG=new T.Color('#bfe0ee');
function envs(){if(GL.on&&!envS){const pm=new T.PMREMGenerator(R);envS=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose()}S.environment=GL.on?envS:env}
function look(on){GL.on=!!on;U.game.value=on?1:0;document.documentElement.classList.toggle('real',!on);const c=mats.get('cap');if(c)c.color.set(on?'#fbfaf6':CAP0);try{localStorage.setItem('apartment-look',on?'studio':'real')}catch{}envs();vis();wake(3)}
let CAP0='#4a4541';
// ---------- views
const VIEWS=[['Whole apartment',null],['Living room',[226,62,14],[150,42,190],[178,0,88],210],['Desk',[176,60,112],[236,40,152],[215,0,145],130],['Kitchen',[150,62,186],[212,44,338],[195,0,275],200],['Island',[118,62,318],[182,36,220],[154,0,244],150],['Entry',[108,62,232],[124,46,344],[130,0,300],170],['Bedroom',[100,62,136],[30,34,30],[56,0,72],190],['Dresser wall',[84,60,96],[4,34,112],[14,0,110],130],['Closet',[43,62,128],[30,44,220],[34,0,195],160],['Bathroom',[88,62,306],[26,38,334],[46,0,312],150],['Shower',[52,62,322],[24,46,262],[26,0,275],130],['Balcony',[181,62,-12],[190,48,-600],[181,0,-28],160]];
const WALK0=1;$('rooms').innerHTML=VIEWS.map((v,i)=>`<option value="${i}">${v[0]}</option>`).join('');
const oc=new OrbitControls(cam,cv);oc.enableDamping=true;oc.dampingFactor=.09;oc.maxPolarAngle=1.45;oc.minDistance=30;oc.maxDistance=900;oc.zoomToCursor=true;oc.addEventListener('change',()=>wake());
const po=new OrbitControls(ort,cv);po.enableRotate=false;po.enableDamping=true;po.screenSpacePanning=true;po.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.PAN};po.touches={ONE:T.TOUCH.PAN,TWO:T.TOUCH.DOLLY_PAN};po.enabled=false;po.addEventListener('change',()=>wake());
let W=1,H=1,OY=0;function size(){OY=$('hd').offsetHeight;document.documentElement.style.setProperty('--hd',OY+'px');W=innerWidth;H=innerHeight-OY;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=mode==='walk'?(W<H?74:62):(W<H?46:38);cam.updateProjectionMatrix();const a=W/H,h=Math.max(262/(1-Math.min(.3,170/H)),440/2/a*1.0*1.12/1);const hh=Math.max(262,150/a*1.1);ort.left=-hh*a;ort.right=hh*a;ort.top=hh;ort.bottom=-hh;ort.updateProjectionMatrix();wake()}
const tw={on:false};function fly(p,t,ms=900){tw.on=true;tw.t=0;tw.d=ms;tw.p0=cam.position.clone();tw.p1=new T.Vector3(...p);tw.a0=oc.target.clone();tw.a1=new T.Vector3(...t);if(matchMedia('(prefers-reduced-motion:reduce)').matches)tw.d=1;wake(2)}
const W_={yaw:0,pit:0,p:new T.Vector3(226,62,14),go:null,mx:0,my:0,key:{}};
const lookTo=(p,t)=>{W_.p.set(...p);const d=new T.Vector3(...t).sub(W_.p);W_.yaw=Math.atan2(-d.x,-d.z);W_.pit=Math.atan2(d.y,Math.hypot(d.x,d.z));W_.go=null};
let room=0;function go(i){room=i;$('rooms').value=i;const v=VIEWS[i];if(mode==='orbit'){if(!v[1]){const k=W<H?Math.max(1,.86/(W/H)):1;fly([122+150*k,470*k,178+500*k],[122,0,W<H?186:176])}else{const c=v[3],d=v[4]*(W<H?1.25:1);const ex=c[0]>117?-.35:.45,z=v[0]==='Closet'||v[0]==='Shower'||v[0]==='Bathroom'?-.35:.75;fly([c[0]+d*ex,d*1.05,c[2]+d*z*(c[2]>230&&c[0]>96?-.8:1)],[c[0],20,c[2]])}}else if(mode==='walk'){const w=v[1]?v:VIEWS[WALK0];lookTo(w[1],w[2]);if(!v[1])$('rooms').value=WALK0}else{const c=v[3]||[122,0,168];po.target.set(c[0],0,c[2]);ort.position.set(c[0],900,c[2]+.01);ort.zoom=v[3]?2:1;ort.updateProjectionMatrix();po.update()}wake(3)}
let hintT;function hint(s,ms=3600){const h=$('hint');h.textContent=s;h.classList.remove('off');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.add('off'),ms)}
const show={F:true,S:true};function vis(){const top=mode!=='walk';for(const r of nodes){const k=r.u.k;let v=!r.hid;if(k==='ceiling'||k==='ceilfix')v=!top;else if(k==='cap')v=top;else if(k==='sky')v=!top;else if(k==='item')v=v&&show.F;else if(k==='small')v=v&&show.S&&(show.F||r.u.par<0);r.n.visible=v}for(const o of mirrors)if(o.userData.f){o.userData.f.visible=!top;o.visible=top}R.clippingPlanes=top?[cut]:[];S.background=top?(GL.on?BGG:BG):(GL.on&&!U.night.value?SKYG:skyC);mark.visible=!!(GL.on&&sel&&!sel.fin);for(const b of blobs)b.visible=edited&&b.userData.r.n.visible;wake(3)}
const skyC=new T.Color('#9cc4e6'),blobs=[];
function setMode(m){mode=m;pick(null);for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.m===m);C=m==='plan'?ort:cam;oc.enabled=m==='orbit';po.enabled=m==='plan';$('stick').style.display=m==='walk'?'block':'none';$('zoom').hidden=m==='walk';tw.on=false;size();vis();if(m==='plan')$('lD').checked=true;else if(!userD)$('lD').checked=false;go(m==='walk'?(room||WALK0):m==='plan'?0:room);if(m==='orbit'&&!room){}hint(m==='walk'?(phone?'Drag to look. Use the stick or tap the floor to move.':'Drag to look. WASD or click the floor to move.'):m==='plan'?'Drag to pan, pinch to zoom. Tap furniture for its size.':'Drag to orbit, pinch to zoom. Tap anything for its size.')}
let userD=false;
// ---------- walking
let nav=null;const NS=3;function free(x,z){if(!nav)return true;const i=Math.floor(x/NS),j=Math.floor((z+51)/NS);if(i<0||j<0||i>=nav.w||j>=nav.h)return false;return nav.d[j*nav.w+i]==='.'}
function step(dt){const k=W_.key;let fx=W_.mx+((k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0)),fz=-W_.my+((k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0));const L=Math.hypot(fx,fz);let dx=0,dz=0;if(L>.05){W_.go=null;const s=62*Math.min(1,L)/L*dt,c=Math.cos(W_.yaw),n=Math.sin(W_.yaw);dx=(fx*c-fz*n)*s;dz=(-fx*n-fz*c)*s}else if(W_.go){const a=W_.go.x-W_.p.x,b=W_.go.z-W_.p.z,d=Math.hypot(a,b);if(d<2)W_.go=null;else{const s=Math.min(d,92*dt);dx=a/d*s;dz=b/d*s}}if(dx||dz){const x=W_.p.x,z=W_.p.z,st=!free(x,z);if(st||free(x+dx,z+dz)){W_.p.x+=dx;W_.p.z+=dz}else if(free(x+dx,z))W_.p.x+=dx;else if(free(x,z+dz))W_.p.z+=dz;else W_.go=null;wake()}cam.position.copy(W_.p);cam.rotation.set(W_.pit,W_.yaw,0,'YXZ')}
// ---------- picking, moving, measuring
const ray=new T.Raycaster(),mv=new T.Vector2();const cast=(e,f)=>{mv.set(e.clientX/W*2-1,1-(e.clientY-OY)/H*2);ray.setFromCamera(mv,C);const L=[];for(const r of nodes)if(r.n.visible&&f(r))for(const o of r.ms){if(o.visible||o.userData.f)L.push(o)}const h=ray.intersectObjects(L,false);return h.find(q=>(mode==='walk'||q.point.y<97.3)&&!['glass','shglass','mesh','mesh2','sgedge'].includes(q.object.userData.mn))};
const inch=v=>{v=Math.round(v);const f=Math.floor(v/12),i=v%12;return v<36?v+'″':f+'′'+(i?' '+i+'″':'')};
const box=new T.BoxHelper(new T.Mesh(),0xe0834f);box.material.depthTest=false;box.material.transparent=true;box.visible=false;box.renderOrder=9;S.add(box);
let hop=null;const mark=new T.Mesh(new T.ConeGeometry(2.6,4.6,4).rotateX(Math.PI),new T.MeshBasicMaterial({color:0xf08a3c,depthTest:false,transparent:true}));mark.renderOrder=11;mark.visible=false;S.add(mark);
const paint={};const area=o=>{if(o.userData.ar)return o.userData.ar;const p=o.geometry.attributes.position,I=o.geometry.index,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();let s=0;const N=I?I.count:p.count,st=Math.max(1,Math.floor(N/3/4000));for(let i=0;i<N-2;i+=3*st){const q=k=>I?I.getX(i+k):i+k;a.fromBufferAttribute(p,q(0));b.fromBufferAttribute(p,q(1));c.fromBufferAttribute(p,q(2));s+=b.sub(a).cross(c.sub(a)).length()}return o.userData.ar=s*st};
const main=r=>r.main??=[...r.ms].filter(o=>!o.material.transparent&&!o.material.isMeshBasicMaterial&&!o.material.userData.mir).sort((a,b)=>area(b)-area(a))[0];
function setCol(id,hex){const t=id.startsWith('f:')?null:byId[id.slice(2)];const put=u=>{if(hex){const c=new T.Color(hex);u.value.set(c.r,c.g,c.b,1)}else u.value.w=0};
 if(id[0]==='i'&&!t)return;if(!t){for(const n of FIN[id.slice(2)][1])put(tintOf(n))}else{const o=main(t);if(!o)return;if(!o.userData.own){const m=o.material,c=m.clone(),u={value:new T.Vector4(0,0,0,0)};c.defines={...m.defines};c.onBeforeCompile=s=>{m.onBeforeCompile(s);s.uniforms.uTint=u};c.customProgramCacheKey=m.customProgramCacheKey;c.userData=m.userData;o.userData.base=m;o.material=c;o.userData.own=u}put(o.userData.own)}
 if(hex)paint[id]=hex;else delete paint[id];wake(3)}
const cid=()=>!sel?null:sel.fin?'f:'+sel.fin:'i:'+sel.u.id;
function swatches(on){$('sw').hidden=!on;$('cC').setAttribute('aria-pressed',on);if(!on)return;const cur=paint[cid()];for(const b of $('sw').children)if(b.dataset.c!==undefined)b.setAttribute('aria-pressed',(b.dataset.c||'')===(cur||''));if(cur)$('cI').value=cur}
function pickFin(f){pick(null);sel={fin:f};$('card').classList.add('on');$('cN').textContent=FIN[f][0];$('cD').textContent='Pick a color';for(const i of['cM','cL','cR','cH'])$(i).hidden=true;$('cC').hidden=true;$('cZ').hidden=!(edited||Object.keys(paint).length);$('hint').classList.add('off');swatches(true)}
function pick(r){sel=r;mark.visible=false;$('cC').hidden=!r||!main(r);swatches(false);$('card').classList.toggle('on',!!r);box.visible=!!r;moving(false);if(!r){wake();return}const b=r.u.b;$('cN').textContent=paint['i:'+r.u.id]?r.name.replace(/^(Olive|Black|Grey|Brass|Sage|Steel) (.)/,(m,a,b)=>b.toUpperCase()):r.name;$('cD').textContent=`${inch(b[3]-b[0])} wide, ${inch(b[5]-b[2])} deep, ${inch(b[4]-Math.min(0,b[1]<0?0:b[1]))} high`;const fx=['item','small'].includes(r.u.k);for(const i of['cM','cL','cR','cH'])$(i).hidden=!fx;$('cH').textContent=r.copy!==undefined?'Remove':'Hide';$('cZ').hidden=!(edited||Object.keys(paint).length);if(GL.on&&fx)hop={t:0,L:all(r)};upd();$('hint').classList.add('off')}
const bb=new T.Box3();function upd(){if(sel&&!sel.fin){box.setFromObject(sel.n);bb.setFromObject(sel.n);mark.position.set((bb.min.x+bb.max.x)/2,0,(bb.min.z+bb.max.z)/2);mark.userData.y=bb.max.y+6;mark.position.y=mark.userData.y;mark.visible=GL.on;box.visible=!GL.on;wake()}else mark.visible=false}
let mvOn=false;function moving(v){mvOn=v;$('cM').setAttribute('aria-pressed',v);oc.enabled=mode==='orbit'&&!v;po.enabled=mode==='plan'&&!v;if(v)hint('Drag the piece across the floor.')}
let nid=1000;function copyOf(src,id){const r=byId[src];if(!r)return;const n=new T.Group();n.position.copy(r.home);n.quaternion.copy(r.hq);n.scale.copy(r.n.scale);const ms=r.ms.map(o=>{const m=new T.Mesh(o.geometry,o.userData.base||o.material);if(o!==r.n){m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale)}m.renderOrder=o.renderOrder;n.add(m);return m});r.n.parent.add(n);const c={n,u:{...r.u,id,par:-1},ms,name:r.name,home:r.home.clone(),hq:r.hq.clone(),yaw:0,hid:false,kids:[],copy:src};ms.forEach((m,i)=>m.userData={mn:r.ms[i].userData.mn,rec:c});nodes.push(c);byId[id]=c;nid=Math.max(nid,id+1);mkBlob(c);return c}
function furnish(src){push();const c=copyOf(src,nid);const p=mode==='walk'?new T.Vector3(W_.p.x-Math.sin(W_.yaw)*70,0,W_.p.z-Math.cos(W_.yaw)*70):mode==='plan'?po.target.clone():oc.target.clone();c.n.position.x=Math.max(14,Math.min(232,p.x));c.n.position.z=Math.max(14,Math.min(335,p.z));touch();save();panel(null);pick(c);moving(true);hint('Drag it where you want it.')}
const undo=[];const snap=()=>{const s=nodes.filter(r=>['item','small'].includes(r.u.k)).map(r=>[r.u.id,+r.n.position.x.toFixed(2),+r.n.position.z.toFixed(2),+r.yaw.toFixed(3),r.hid?1:0]);return JSON.stringify({L:s,C:paint,A:nodes.filter(r=>r.copy!==undefined&&!r.hid).map(r=>[r.u.id,r.copy])})};
function push(){undo.push(snap());if(undo.length>60)undo.shift();$('bUndo').hidden=false}
function apply(s,q){const d_=JSON.parse(s),C_=d_.C||{},A_=d_.A||[];for(const[id,src]of A_)if(!byId[id])copyOf(src,id);for(const r of nodes)if(r.copy!==undefined&&!A_.some(a=>a[0]===r.u.id))r.hid=true;for(const k of Object.keys(paint))if(!(k in C_))setCol(k,null);for(const k in C_)if(paint[k]!==C_[k])setCol(k,C_[k]);for(const[id,x,z,y,h]of d_.L||d_){const r=byId[id];if(!r)continue;r.n.position.x=x;r.n.position.z=z;r.yaw=y;r.n.quaternion.setFromAxisAngle(Y,y).multiply(r.hq);r.hid=!!h}edited=nodes.some(r=>r.copy!==undefined?!r.hid:r.hid||r.yaw||r.n.position.distanceTo(r.home)>.2);U.edit.value=edited?1:0;vis();upd();if(!q)save()}
const Y=new T.Vector3(0,1,0),KEY='apartment-layout';function save(){try{edited||Object.keys(paint).length?localStorage.setItem(KEY,snap()):localStorage.removeItem(KEY)}catch{}}
const all=r=>[r,...r.kids.flatMap(all)];
function shift(r,dx,dz){for(const k of all(r)){k.n.position.x+=dx;k.n.position.z+=dz}touch()}
function turn(r,a){const c=Math.cos(a),s=Math.sin(a),p=r.n.position;for(const k of all(r)){const dx=k.n.position.x-p.x,dz=k.n.position.z-p.z;k.n.position.x=p.x+dx*c+dz*s;k.n.position.z=p.z-dx*s+dz*c;k.yaw+=a;k.n.quaternion.setFromAxisAngle(Y,k.yaw).multiply(k.hq)}touch()}
function touch(){edited=true;U.edit.value=1;for(const b of blobs)place(b);vis();upd()}
function place(b){const r=b.userData.r;b.position.set(r.n.position.x,.62,r.n.position.z);b.rotation.y=r.yaw+(r.u.rot||0);}
let mkBlob=null;function mkBlobs(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.filter='blur(6px)';x.fillStyle='#000';x.fillRect(14,14,36,36);const t=new T.CanvasTexture(c);const m=new T.MeshBasicMaterial({map:t,transparent:true,opacity:.55,depthWrite:false});mkBlob=r=>{if(r.u.k==='item'&&!/rug|mat|scale|pull-up/i.test(r.name)){const b=r.u.b,w=b[3]-b[0],d=b[5]-b[2];const q=new T.Mesh(new T.PlaneGeometry(w*1.55+4,d*1.55+4).rotateX(-Math.PI/2),m);q.userData={r};q.visible=false;q.renderOrder=1;S.add(q);blobs.push(q);place(q)}};for(const r of nodes)mkBlob(r)}
let meas=false,pts=[];const mg=new T.Group();S.add(mg);const labs=[];
function addLab(html,p,cls){const d=document.createElement('div');if(cls)d.className=cls;const[a,b]=html;d.textContent=a;if(b){const s=document.createElement('span');s.textContent=b;d.append(s)}$('lab').append(d);const l={d,p,on:()=>true};labs.push(l);return l}
function measure(p){pts.push(p);const s=new T.Mesh(new T.SphereGeometry(1.1,14,10),new T.MeshBasicMaterial({color:0xe0834f,depthTest:false}));s.position.copy(p);s.renderOrder=10;mg.add(s);if(pts.length===2){const g=new T.BufferGeometry().setFromPoints(pts),l=new T.Line(g,new T.LineBasicMaterial({color:0xe0834f,depthTest:false}));l.renderOrder=10;mg.add(l);const m=addLab([inch(pts[0].distanceTo(pts[1]))],pts[0].clone().lerp(pts[1],.5),'m');m.tmp=1;pts=[];hint('Tap two more points, or turn Measure off.')}else hint('Now tap the second point.');wake()}
function clearM(){pts=[];mg.clear();for(let i=labs.length;i--;)if(labs[i].tmp){labs[i].d.remove();labs.splice(i,1)}wake()}

const v3=new T.Vector3();function labels(){for(const l of labs){v3.copy(l.p).project(C);const v=l.on()&&v3.z<1&&Math.abs(v3.x)<1.1&&Math.abs(v3.y)<1.1;l.d.style.display=v?'':'none';if(v)l.d.style.transform=`translate(${(v3.x*.5+.5)*W}px,${(.5-v3.y*.5)*H}px) translate(-50%,-50%)`}}
// ---------- input
const ptr=new Map();let down=null,drag=null;const fl=new T.Plane(new T.Vector3(0,1,0),0);
const floorAt=(e,y=0)=>{mv.set(e.clientX/W*2-1,1-(e.clientY-OY)/H*2);ray.setFromCamera(mv,C);fl.constant=-y;return ray.ray.intersectPlane(fl,new T.Vector3())};
cv.addEventListener('pointerdown',e=>{cv.focus({preventScroll:true});ptr.set(e.pointerId,e);down={x:e.clientX,y:e.clientY,t:e.timeStamp,m:0,id:e.pointerId};if(mvOn&&sel&&ptr.size===1){push();drag=floorAt(e);cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{const l=ptr.get(e.pointerId);if(!l)return;if(down&&e.pointerId===down.id)down.m+=Math.abs(e.clientX-l.clientX)+Math.abs(e.clientY-l.clientY);if(drag&&sel){const p=floorAt(e);if(p&&p.distanceTo(drag)<90){shift(sel,p.x-drag.x,p.z-drag.z);drag=p}}else if(mode==='walk'&&ptr.size===1){const k=.0042*(phone?1.15:1);W_.yaw+=(e.clientX-l.clientX)*k;W_.pit=Math.max(-1.3,Math.min(1.3,W_.pit+(e.clientY-l.clientY)*k));wake()}ptr.set(e.pointerId,e)});
const up=e=>{ptr.delete(e.pointerId);if(drag){drag=null;save();return}if(!down||down.id!==e.pointerId||down.m>9||e.timeStamp-down.t>600||e.type==='pointercancel')return;panel(null);
 const h=cast(e,r=>!['cap','sky'].includes(r.u.k));if(!h){pick(null);return}if(meas){measure(h.point.clone());return}const r=h.object.userData.rec;if(mode==='walk'&&(r.name==='Floors'||/rug|mat/i.test(r.name)&&!sel)){pick(null);W_.go=h.point.clone();wake();return}const mn=h.object.userData.mn,ff=Object.keys(FIN).find(k=>FIN[k][1].includes(mn));if(ff&&(r.u.k==='shell'||['gray','upper','quartz'].includes(mn)&&/cabinet|counter|island|vanity/i.test(r.name))){pickFin(ff);return}if(['shell','ceiling'].includes(r.u.k)){pick(null);return}pick(r)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(mode==='walk'){e.preventDefault();const s=-e.deltaY*.06;const x=W_.p.x-Math.sin(W_.yaw)*s,z=W_.p.z-Math.cos(W_.yaw)*s;if(free(x,z)){W_.p.x=x;W_.p.z=z}wake()}},{passive:false});
addEventListener('keydown',e=>{if(sims.open)return;const k=e.key.toLowerCase();if(k==='escape'){pick(null);return}if(mode==='walk'&&/^(w|a|s|d|arrow.*)$/.test(k)){W_.key[k]=1;wake();if(k.startsWith('arrow'))e.preventDefault()}});addEventListener('keyup',e=>{delete W_.key[e.key.toLowerCase()]});addEventListener('blur',()=>W_.key={});
{const s=$('stick'),n=s.firstElementChild;let id=null;const mvs=e=>{const b=s.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}W_.mx=x;W_.my=y;n.style.transform=`translate(${x*32}px,${y*32}px)`;wake()};s.addEventListener('pointerdown',e=>{id=e.pointerId;s.setPointerCapture(id);mvs(e)});s.addEventListener('pointermove',e=>{if(e.pointerId===id)mvs(e)});const z=()=>{id=null;W_.mx=W_.my=0;n.style.transform=''};s.addEventListener('pointerup',z);s.addEventListener('pointercancel',z)}
$('modes').onclick=e=>{const m=e.target.closest('button')?.dataset.m;if(m)setMode(m)};$('rooms').onchange=e=>{pick(null);go(+e.target.value)};
$('bNight').onclick=()=>{const n=U.night.value?0:1;$('bNight').setAttribute('aria-pressed',!!n);light(n)};
function light(n){U.night.value=n;U.sky.value=n?.035:.86;U.lamp.value=n?1.1:.3;skyC.set(n?'#0c1020':'#9cc4e6');R.toneMappingExposure=n?1.0:1;probe();vis()}
$('bMeas').onclick=()=>{meas=!meas;$('bMeas').setAttribute('aria-pressed',meas);panel(null);pick(null);if(meas)hint('Tap two points to measure between them.');else clearM()};
const PAN={bLay:'layers',bPaint:'paint',bFurn:'furn'};function panel(b){for(const k in PAN){const on=k===b&&!$(PAN[k]).classList.contains('on');$(PAN[k]).classList.toggle('on',on);$(k).setAttribute('aria-pressed',on)}$('bSel').setAttribute('aria-pressed',!meas&&!Object.keys(PAN).some(k=>$(PAN[k]).classList.contains('on')))}
for(const k in PAN)$(k).onclick=()=>{if(sel)pick(null);panel(k)};$('bSel').onclick=()=>{if(meas)$('bMeas').click();panel(null)};
$('zIn').onclick=()=>zoom(.78);$('zOut').onclick=()=>zoom(1.28);$('zFit').onclick=()=>{pick(null);go(room)};function zoom(k){if(mode==='plan'){ort.zoom=Math.max(.6,Math.min(8,ort.zoom/k));ort.updateProjectionMatrix()}else{const d=cam.position.clone().sub(oc.target).multiplyScalar(k);if(d.length()>oc.minDistance&&d.length()<oc.maxDistance){tw.on=false;cam.position.copy(oc.target).add(d)}}wake(3)}
$('lF').onchange=e=>{show.F=e.target.checked;pick(null);vis()};$('lS').onchange=e=>{show.S=e.target.checked;pick(null);vis()};$('lD').onchange=e=>{userD=e.target.checked;wake()};
$('sw').innerHTML=`<button data-c="" aria-label="Original color" title="Original">↺</button>`+PAL.map(([n,c])=>`<button data-c="${c}" aria-label="${n}" title="${n}" style="--c:${c}"></button>`).join('')+'<label title="Any color"><input type="color" id="cI" value="#c65a2a" aria-label="Any color"></label>';
$('sw').onclick=e=>{const c=e.target.dataset?.c;if(c===undefined)return;push();setCol(cid(),c||null);save();swatches(true);$('cZ').hidden=!(edited||Object.keys(paint).length)};let cT=0;$('cI').oninput=e=>{if(!cT)push();cT=1;setCol(cid(),e.target.value)};$('cI').onchange=()=>{cT=0;save();swatches(true)};$('cC').onclick=()=>swatches($('sw').hidden);
// Studio retains its own scene, camera, selection and history behind the modal.
const sims=$('sims'), simsStatus=$('simsStatus'), launch=$('bGame');
const destinations=['all','living','desk','kitchen','kitchen','entry','bedroom','bedroom','closet','bath','bath','balcony'];
let loadingSims=false;
async function openSims(){
 if(sims.open)return;
 W_.key={};W_.go=null;W_.mx=0;W_.my=0;
 sims.showModal();launch.setAttribute('aria-expanded','true');
 if(sims.querySelector('iframe')||loadingSims)return;
 loadingSims=true;
 simsStatus.textContent='Opening the second model…';
 try{
  const {shell}=await import('./sims/shell.js?v=1');
  if(!sims.open)return;
  const frame=document.createElement('iframe');
  frame.title='Lydian Studio apartment planner';
  frame.allow='fullscreen; clipboard-write';
  frame.referrerPolicy='no-referrer';
  frame.srcdoc=shell.replace('<body>', '<body data-room="'+(destinations[room]||'all')+'" data-mode="'+mode+'">');
  sims.append(frame);
  simsStatus.hidden=true;
 }catch(error){
  console.error(error);
  simsStatus.textContent='Sims Mode could not load. Return to Studio and try again.';
 }finally{loadingSims=false}
}
launch.onclick=openSims;
$('backStudio').onclick=()=>sims.close();
sims.addEventListener('close',()=>{
 launch.setAttribute('aria-expanded','false');launch.focus();size();wake(3);
});
$('paint').innerHTML=Object.entries(FIN).map(([k,[n]])=>`<button data-f="${k}">${n}</button>`).join('');$('paint').onclick=e=>{const f=e.target.closest('button')?.dataset.f;if(f){panel(null);pickFin(f)}};
$('cX').onclick=()=>pick(null);$('cM').onclick=()=>moving(!mvOn);$('cL').onclick=()=>{push();turn(sel,Math.PI/12);save()};$('cR').onclick=()=>{push();turn(sel,-Math.PI/12);save()};$('cH').onclick=()=>{push();for(const k of all(sel))k.hid=true;pick(null);touch();save()};
$('cZ').onclick=()=>{push();for(const r of nodes){r.n.position.copy(r.home);r.n.quaternion.copy(r.hq);r.yaw=0;r.hid=r.copy!==undefined}edited=false;U.edit.value=0;for(const k of Object.keys(paint))setCol(k,null);vis();sel?.fin?pick(null):pick(sel);save();hint('Everything is back where it was.')};
$('bUndo').onclick=()=>{const s=undo.pop();if(s)apply(s);for(const b of blobs)place(b);$('bUndo').hidden=!undo.length};
addEventListener('resize',()=>{size();wake(3)});
// ---------- loop
let last=performance.now();function frame(t){if(sims.open){last=t;requestAnimationFrame(frame);return}const raw=t-last,dt=Math.min(.05,raw/1000);last=t;if(tw.on){tw.t+=Math.min(300,raw);let k=Math.min(1,tw.t/tw.d);k=k*k*(3-2*k);cam.position.lerpVectors(tw.p0,tw.p1,k);oc.target.lerpVectors(tw.a0,tw.a1,k);if(k>=1)tw.on=false;wake()}if(mode==='walk')step(dt);else if(mode==='orbit')oc.update();else po.update();if(hop){hop.t+=dt;const k=Math.min(1,hop.t/.42),y=k<1?Math.abs(Math.sin(k*Math.PI*2))*(1-k)*5:0;for(const q of hop.L)q.n.position.y=q.home.y+y;if(k>=1)hop=null;upd()}if(GL.on&&sel&&!sel.fin){mark.position.y=mark.userData.y+Math.sin(t/260)*1.1;mark.rotation.y=t/900;wake(1)}if(need>0){need--;draw(C);labels()}requestAnimationFrame(frame)}
const mgr=new T.LoadingManager();
// textures arrive encrypted too, so they are unlocked here instead of by the stock image loader
const pics={isImageBitmapLoader:true,load(u,ok,_,bad){get(u).then(unlock).then(b=>createImageBitmap(new Blob([b],{type:'image/jpeg'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(ok).catch(bad)}};
mgr.addHandler(/\.jpg$/,pics);
async function load(){nav=plan;const r=await fetch('apartment.glb'+V_);if(!r.ok)throw Error(r.status);const tot=+(r.headers.get('content-length')||0)||9.6e6,rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;$('lb').style.width=Math.min(100,n/Math.max(tot,n)*100*(tot>n?1:1))+'%';$('lt').textContent=`Loading the apartment, ${(n/1e6).toFixed(1)} MB`}const buf=await unlock(await new Blob(ch).arrayBuffer());$('lt').textContent='Building the rooms';await MeshoptDecoder.ready;const g=await new GLTFLoader(mgr).setMeshoptDecoder(MeshoptDecoder).parseAsync(buf,'');for(const[a,b,x,z]of nav.rooms)addLab([a,b],new T.Vector3(x,4,z)).on=()=>$('lD').checked&&mode!=='walk';
 setup(g);size();mkBlobs();probe();refl();setMode('orbit');cam.position.set(420,700,860);oc.target.set(122,0,176);go(0);try{const s=localStorage.getItem(KEY);if(s)apply(s,1)}catch{}for(const b of blobs)place(b);{const seen=new Set();$('furn').innerHTML=nodes.filter(r=>r.u.k==='item'&&r.copy===undefined&&!/mirror|pull-up|scale|step stool/i.test(r.name)&&!seen.has(r.name)&&seen.add(r.name)).sort((a,b)=>a.name.localeCompare(b.name)).map(r=>`<button data-s="${r.u.id}"></button>`).join('');for(const b of $('furn').children)b.textContent=byId[b.dataset.s].name;$('furn').onclick=e=>{const s=e.target.dataset?.s;if(s)furnish(+s)}}look(false);vis();if(location.hash.startsWith('#sims='))openSims();requestAnimationFrame(frame);$('load').classList.add('off')}
load().then(()=>{window.__ok=1}).catch(e=>{console.error(e);$('lt').textContent='The 3D model didn’t load. Check your connection, then reload.'});
if(window.__test)window.V={look,setCol,pickFin,mirrors,byId,T,R,S,cam,U,setMode,go,light,vis,wake,probe,nodes,size,shot:(eye,mtx,f,w,h,mm='walk')=>{if(mode!==mm)setMode(mm);R.setPixelRatio(1);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=f;cam.updateProjectionMatrix();cam.position.set(...eye);if(mtx.length===3)cam.lookAt(...mtx);else{const m=new T.Matrix4().set(...mtx);cam.quaternion.setFromRotationMatrix(m)}cam.updateMatrixWorld();draw(cam);return cv.toDataURL('image/jpeg',.9)}};

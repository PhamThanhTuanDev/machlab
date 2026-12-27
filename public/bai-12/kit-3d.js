'use strict'
// Dựng kit của lớp bằng hình khối. 100 điểm ảnh trên ảnh chụp ứng với 1 đơn vị.
function kitScene(host,K,on){
 const T=window.THREE,L=60,R=3450,TOP=-60,BOT=1720,CX=(L+R)/2,CZ=(TOP+BOT)/2
 const X=x=>(x-CX)/100,Z=z=>(z-CZ)/100,V=(x,y,z)=>new T.Vector3(x,y,z)
 let renderer
 try{renderer=gpu??=new T.WebGLRenderer({antialias:true,alpha:true})}catch{return null}
 const canvas=renderer.domElement
 host.prepend(canvas)
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.5,170)
 const mats=new Map(),mat=(c,m=0,r=.5)=>{if(typeof c==='object')return c;const k=c+'/'+m+'/'+r;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,metalness:m,roughness:r}));return mats.get(k)}
 const steel=mat(0xc9d1d6,.3,.35),dark=mat(0x17191d,.05,.45),tin=mat(0xc0c5c8,.25,.4)
 const mesh=(g,m,x,y,z,to=scene)=>{const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;to.add(o);return o}
 const cube=(x,y,z,w,h,d,m,to)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,to)
 const rod=(a,b,r,m,r2=r,to=scene)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),o=mesh(new T.CylinderGeometry(r2,r,d.length(),24),m,...A.lerp(B,.5).toArray(),to);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}

 /* Mặt bo: màu mạch in, khung khối và chữ trắng được vẽ chung một ảnh nền. */
 function face(){
  const s=Math.min(1.2,renderer.capabilities.maxTextureSize/(R-L)),c=document.createElement('canvas')
  c.width=(R-L)*s;c.height=(BOT-TOP)*s
  const g=c.getContext('2d');g.scale(s,s);g.translate(-L,-TOP)
  g.fillStyle='#0b5a43';g.fillRect(L,TOP,R-L,BOT-TOP)
  g.strokeStyle='#0f7052';g.lineWidth=5
  for(let i=0;i<7;i++){g.beginPath();g.moveTo(1290,800+i*15);g.lineTo(3440,800+i*15);g.stroke()}
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(90,-44+i*9);g.lineTo(3430,-44+i*9);g.stroke()}
  const pad=(x,y,w,h)=>{g.fillStyle='#128263';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,8);g.fill()}
  for(const p of Object.values(K.pins))pad(p.x,p.z,80,78)
  for(const p of K.parts)if(p.a){const a=K.pins[p.a],b=K.pins[p.b],l=Math.hypot(a.x-b.x,a.z-b.z);for(const q of [a,b]){const t=.19,x=q.x+(p.x-q.x)*(.2+t),z=q.z+(p.z-q.z)*(.2+t);p.dir==='h'?pad(x,z,l*.28,66):pad(x,z,66,l*.28)}}
  g.strokeStyle='#e9f3ee';g.lineWidth=5
  const frame=(x,y,w,h,r=16)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()}
  frame(92,-4,1130,356);frame(92,362,1130,394);frame(92,802,1236,360);frame(92,1174,1236,354);frame(1212,4,1896,772);frame(3118,4,300,772)
  g.fillStyle='#e9f3ee';g.textAlign='center';g.textBaseline='middle'
  const say=(t,x,y,size=26,turn=0,color='#e9f3ee')=>{g.save();g.translate(x,y);g.rotate(turn);g.font='600 '+size+'px "Consolas","Courier New",monospace';g.fillStyle=color;g.fillText(t,0,0);g.restore()}
  const badge=(t,x,y)=>{g.lineWidth=4;g.beginPath();g.arc(x,y,24,0,7);g.stroke();say(t,x,y+2,30)}
  badge('3',1180,34);badge('4',1180,394);badge('4',122,832);badge('5',122,1330);badge('6',122,1660);badge('13',2150,44);badge('16',3388,40)
  say('BO THUC HANH DIEN TU CO BAN',620,-34,30);say('Khối 15 và các khối còn lại không dùng trong bài này',2380,1290,44,0,'#7fb8a2')
  for(const p of K.studs){g.lineWidth=5;const up=['AC24','AC18','AC15'].includes(p.id);if(up){frame(p.x-100,p.z-42,146,84);say(p.text,p.x-66,p.z,24)}else{frame(p.x-46,p.z-44,92,128);say(p.text,p.x,p.z+62,p.text.length>4?21:26)}}
  // Hai chốt 12~ của khối 3 trên kit chụp ở lớp chỉ còn lỗ hàn.
  frame(102,14,92,80);for(const a of [-14,14])for(const b of [-14,14]){g.fillStyle='#c9d1cd';g.beginPath();g.arc(148+a,46+b,8,0,7);g.fill();g.fillStyle='#0a2d24';g.beginPath();g.arc(148+a,46+b,4,0,7);g.fill()}
  say('12~',228,50,26)
  const lbl={K:'K',A:'A','+':'+','−':'−'}
  for(const p of K.parts){
   if(p.a){
    const h=p.dir==='h',value=p.kind==='D'?p.text:p.text
    if(h){say(p.name,p.x,p.z-36,21);say(value,p.x,p.z+36,19)}
    else{const big=p.kind==='C'&&p.r>40,o=big?0:36;big?say(p.name+' '+value,p.x+p.r+(p.r>80?22:9),p.z,p.r>80?21:17,-Math.PI/2):(say(p.name,p.x+o,p.z,20,-Math.PI/2),say(value,p.x-o,p.z,19,-Math.PI/2))}
    for(const q of [p.a,p.b]){const e=q.split('.')[1],a=K.pins[q];if(lbl[e])h?say(e,a.x+(p.x>a.x?48:-48),a.z-22,24):say(e,a.x+(p.kind==='C'&&p.r>40?-54:-30),a.z+(p.kind==='C'&&p.r>40?0:p.z>a.z?52:-52),26)}
    if(p.kind==='none'){g.lineWidth=3;g.strokeRect(p.x-24,p.z-52,48,104);for(const z of [-28,28]){g.fillStyle='#b9c2be';g.beginPath();g.arc(p.x,p.z+z,15,0,7);g.fill();g.fillStyle='#e9f3ee'}}
   }else if(p.kind==='bridge'){say('D401  3A',p.x+10,p.z+100,24);for(const [k,t,x,z] of [['D401.~1','~',52,0],['D401.~2','~',52,0],['D401.+','+',-54,0],['D401.−','−',-54,0]]){const a=K.pins[k];say(t,a.x+x,a.z+z,40)}}
   else if(p.kind==='ic'){
    g.lineWidth=4;g.strokeRect(p.x-78,p.z-172,156,118);g.beginPath();g.arc(p.x,p.z-126,24,0,7);g.stroke();say(p.name+'  '+p.text,p.x,p.z-194,22)
    p.labels.forEach(l=>{const a=K.pins[p.name+'.'+l];say(l,a.x,a.z+50,23)})
    p.legs.forEach((x,i)=>{g.strokeStyle='#cfd8d4';g.lineWidth=7;g.beginPath();g.moveTo(x,p.z+26);g.lineTo(K.pins[p.name+'.'+p.order[i]].x,p.z+100);g.stroke();g.strokeStyle='#e9f3ee'})
   }else if(p.kind==='bjt'){say(p.name,p.x+4,p.z-52,20);say(p.text,p.x+4,p.z+56,18);for(const [k,dx,dz] of [['B',0,-50],['E',44,-6],['C',44,6]]){const a=K.pins[p.name+'.'+k];say(k,a.x+dx,a.z+dz,24)}g.lineWidth=3;g.strokeRect(p.x-22,p.z-38,46,76)}
   else if(p.kind==='pot'){say(p.name+'  '+p.text,p.x,p.z+(p.cap==='nut'?92:88),22);p.xs.forEach((x,i)=>say(String(i+1),x,p.pz+48,24));g.lineWidth=3;g.strokeRect(p.x-104,p.z-140,208,58)}
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex
 }
 const W=(R-L)/100,H=(BOT-TOP)/100
 cube(0,-.16,0,W+.02,.18,H+.02,0x0a4a38)
 const top=mesh(new T.PlaneGeometry(W,H),new T.MeshStandardMaterial({map:face(),roughness:.55}),0,-.068,0);top.rotation.x=-Math.PI/2;top.castShadow=false
 const floor=mesh(new T.PlaneGeometry(160,160),new T.ShadowMaterial({opacity:.18}),0,-.7,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false
 for(const x of [-W/2+.35,W/2-.35])for(const z of [-H/2+.3,H/2-.3]){rod([x,-.7,z],[x,-.2,z],.16,steel);rod([x,-.07,z],[x,.03,z],.19,steel)}
 scene.add(new T.HemisphereLight(0xf7fbff,0x9db3ad,1.9))
 const sun=new T.DirectionalLight(0xfff8ec,2.2);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.02;sun.shadow.bias=-.0002

 /* Chốt cắm 2×2 chân. */
 const hue={red:0xb3232c,white:0xe6e4dc,blue:0x2447b8,yellow:0xf0c419,black:0x1c1d20,green:0x1f8a4c}
 const list=Object.values(K.pins),M=new T.Matrix4()
 for(const [name,c] of Object.entries(hue)){
  const own=list.filter(p=>p.color===name),o=new T.InstancedMesh(new T.BoxGeometry(.52,.25,.52),mat(c,0,.55),own.length)
  own.forEach((p,i)=>o.setMatrixAt(i,M.makeTranslation(X(p.x),.06,Z(p.z))));o.castShadow=o.receiveShadow=true;scene.add(o)
 }
 const legs=new T.InstancedMesh(new T.BoxGeometry(.06,.62,.06),mat(0xe4e7e9,.25,.3),list.length*4)
 const spot=(p,i,y=.8)=>[X(p.x)+(i%2?.13:-.13),y,Z(p.z)+(i>1?.13:-.13)]
 list.forEach((p,i)=>{for(let j=0;j<4;j++)legs.setMatrixAt(i*4+j,M.makeTranslation(...spot(p,j,.45)))});legs.castShadow=true;scene.add(legs)

 /* Linh kiện */
 const code=[0x111214,0x6b3a1c,0xc3271f,0xe8761d,0xe8c325,0x2d8a4e,0x2456b5,0x7a3fa0,0x8a8d90,0xf4f4f0],gold=mat(0xc79a3a,.5,.35)
 const knobs={}
 for(const p of K.parts){
  const x=X(p.x),z=Z(p.z),h=p.dir==='h',at=(u,y,s=0)=>h?[x+u,y,z+s]:[x+s,y,z+u],seg=(a,b,r,m,r2)=>rod(at(a,.2),at(b,.2),r,m,r2)
  if(p.kind==='R'){
   const b=p.big?1.35:1
   seg(-.62*b,.62*b,.03,tin);for(const s of [-1,1])rod(at(.62*b*s,.2),at(.62*b*s,-.06),.03,tin)
   const body=mat(p.big?0xb9b2a2:0xe3cfa4,0,.6);seg(-.36*b,.36*b,.115*b,body);for(const s of [-1,1])seg(s*.24*b,s*.38*b,.14*b,body)
   const e=Math.floor(Math.log10(p.value))-1,f=Math.round(p.value/10**e);[code[f/10|0],code[f%10],code[e],gold].forEach((c,i)=>{const u=[-.31,-.14,.02,.29][i]*b,r=(i%3?.12:.145)*b;seg(u-.035,u+.035,r,c)})
  }else if(p.kind==='D'){
   seg(-.6,.6,.035,tin);seg(-.27,.27,.15,dark);const k=p.a.endsWith('.K')?-1:1;seg(k*.15,k*.22,.154,0xdfe3e4)
  }else if(p.kind==='Z'){
   seg(-.55,.55,.028,tin);seg(-.2,.2,.1,new T.MeshStandardMaterial({color:0xd6512c,roughness:.2,transparent:true,opacity:.85}));const k=p.a.endsWith('.K')?-1:1;seg(k*.1,k*.16,.104,0x111111)
  }else if(p.kind==='C'){
   const r=p.r/100,l=p.h/100,lean=(p.lean||0)*1.4,a=[x,0,z],b=[x,l*Math.cos(lean),z+l*Math.sin(lean)],skin=mat(p.value>9e-4?0x0f5d63:0x1583c4,.1,.35)
   rod(a,b,r,skin);const dir=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),e=dir.clone().multiplyScalar(.015);rod(b,[b[0]+e.x,b[1]+e.y,b[2]+e.z],r*.84,0xd5d9da)
   const m=p.a.endsWith('−')?-1:1,o=m*(r+.004);if(r>.4)cube(x,l/2,z+o,r*.6,l*.96,.02,0xdfeaf0)
  }else if(p.kind==='cer')rod([x-.05,.3,z],[x+.05,.3,z],.2,0xb8622a)
  else if(p.kind==='socket'){cube(x,.22,z,.5,.5,.5,0x101113)}
  else if(p.kind==='bridge'){cube(x-.05,.42,z,.52,.9,1.75,0x15171a);for(const i of [-3,-1,1,3])rod([x-.05,0,z+i*.21],[x-.05,-.07,z+i*.21],.05,tin)}
  else if(p.kind==='ic'||p.kind==='bjt'){const q=p.kind==='ic'?p.legs.map(u=>[X(u),z+.12]):[-.24,0,.24].map(d=>[x,z+d]);for(const [u,w] of q){rod([u,-.07,w],[u,.13,w],.13,tin);rod([u,.12,w],[u,.135,w],.06,0x101113)}}
  else if(p.kind==='pot'){
   const g=new T.Group();g.position.set(x,0,z);scene.add(g);knobs[p.name]=g
   if(p.cap==='nut'){rod([0,-.07,0],[0,.16,0],.62,steel,.62,g);const nut=mesh(new T.CylinderGeometry(.5,.5,.28,6),steel,0,.28,0,g);nut.rotation.y=.2;rod([0,.3,0],[0,.95,0],.29,tin,.29,g);cube(0,.955,0,.5,.03,.07,0x24282b,g)}
   else{rod([0,-.07,0],[0,.18,0],.72,dark,.68,g);rod([0,.18,0],[0,1.15,0],.55,dark,.5,g);rod([0,1.15,0],[0,1.18,0],.46,0x4a9be0,.46,g);cube(0,1.185,.26,.05,.02,.44,0x111111,g)}
  }
 }
 /* LM317 cắm được vào đế IC1303. */
 const u=K.byName.IC1303,chip=new T.Group(),home=[X(u.x),0,Z(u.z)+.12],away=[X(u.x),2.1,Z(u.z)+.12]
 cube(0,.75,0,1.02,.9,.42,0x141619,chip);cube(0,1.42,-.16,1.02,.62,.1,steel,chip);rod([0,1.48,-.24],[0,1.48,-.09],.17,0x2a2d30,.17,chip)
 for(const i of [-1,0,1])cube(i*.57*.98,.12,0,.09,.42,.06,tin,chip)
 {const c=document.createElement('canvas');c.width=256;c.height=200;const g=c.getContext('2d');g.fillStyle='#e6e8ea';g.textAlign='center';g.font='600 62px Arial';g.fillText('LM317',128,92);g.font='30px Arial';g.fillText('1    2    3',128,176);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const f=mesh(new T.PlaneGeometry(.94,.74),new T.MeshBasicMaterial({map:t,transparent:true}),0,.75,.215,chip);f.castShadow=false}
 scene.add(chip)

 /* Dây, que đo, vòng đánh dấu */
 const skin={red:0xd8262b,black:0x16181b,yellow:0xf2c21a,blue:0x2a6be0,green:0x1fa35b,white:0xeceff0,orange:0xf07a1c}
 const loose=new T.Group();scene.add(loose);let wires=[],marks=[]
 const drop=o=>o.traverse(m=>{m.geometry?.dispose()})
 function curve(a,b,i){
  const d=Math.hypot(b[0]-a[0],b[2]-a[2]),y=.95+Math.min(2.1,d*.17)+(i%4)*.09,s=(i%5-2)*.07
  return new T.CatmullRomCurve3([V(a[0],.62,a[2]),V(a[0],1.02,a[2]),V(a[0]+(b[0]-a[0])*.25+s,y,a[2]+(b[2]-a[2])*.25+s),V(a[0]+(b[0]-a[0])*.75+s,y,a[2]+(b[2]-a[2])*.75+s),V(b[0],1.02,b[2]),V(b[0],.62,b[2])],false,'centripetal')
 }
 let shown={}
 function update(st){
  shown=st;drop(loose);loose.clear();wires=[];marks=[]
  const used={}
  st.wires.forEach(([a,b,c],i)=>{
   const slot=k=>{const n=used[k]||0;used[k]=n+1;return spot(K.pins[k],n%4)}
   const A=slot(a),B=slot(b),path=curve(A,B,i),hot=st.pick===i
   mesh(new T.TubeGeometry(path,56,hot?.085:.058,8,false),hot?new T.MeshStandardMaterial({color:skin[c]??skin.blue,emissive:0x2bd9b0,emissiveIntensity:.7}):mat(skin[c]??skin.blue,0,.42),0,0,0,loose)
   for(const e of [A,B])cube(e[0],.7,e[2],.13,.42,.13,0x1b1d20,loose)
   wires.push(path.getPoints(26))
  })
  st.tips.forEach((k,i)=>{
   if(!k)return
   const p=K.pins[k],[x,,z]=spot(p,i?3:0),c=i?0x1d2126:0xd2232a,s=i?-1:1
   rod([x,.76,z],[x+.16*s,1.3,z-.1],.03,steel,.05,loose);rod([x+.16*s,1.3,z-.1],[x+.62*s,2.9,z-.4],.13,c,.17,loose);rod([x+.2*s,1.42,z-.13],[x+.24*s,1.55,z-.15],.22,c,.22,loose)
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(x+.62*s,2.9,z-.4),V(x+.8*s,3.5,z-.5),V(x+1.9*s,3.1,z-2),V(x+2.6*s,.6,z-5)]),40,.07,8,false),c,0,0,0,loose)
  })
  const ring=(k,c)=>{const p=K.pins[k],o=mesh(new T.TorusGeometry(.5,.05,8,36),new T.MeshBasicMaterial({color:c}),X(p.x),.2,Z(p.z),loose);o.rotation.x=-Math.PI/2;o.castShadow=false}
  for(const k of st.want)if(k!==st.sel)ring(k,0x5dffd2)
  if(st.sel)ring(st.sel,0xffd034)
  for(const name in knobs)knobs[name].rotation.y=2.4-4.8*st.vr/10000
  chip.position.set(...(st.plug?home:away))
  paint()
 }

 /* Máy quay */
 const cam={x:0,z:0,yaw:0,pitch:1.05,d:30},LIM={d:[5,90],p:[.35,1.55]}
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 let handle=0,move=0,dead=false,size=''
 const tags=[...host.querySelectorAll('.kit-tag')]
 function draw(){
  handle=0
  const w=host.clientWidth,h=host.clientHeight;if(dead||!w||!h)return
  if(size!==w+'x'+h||canvas.width!==Math.floor(w*renderer.getPixelRatio())){size=w+'x'+h;renderer.setSize(w,h)}
  eye.aspect=w/h;eye.position.set(cam.x+cam.d*Math.sin(cam.yaw)*Math.cos(cam.pitch),cam.d*Math.sin(cam.pitch),cam.z+cam.d*Math.cos(cam.yaw)*Math.cos(cam.pitch))
  eye.lookAt(cam.x,.2,cam.z);eye.updateProjectionMatrix();eye.updateMatrixWorld()
  const s=clamp(cam.d*.62,6,24);Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:70});sun.shadow.camera.updateProjectionMatrix()
  sun.target.position.set(cam.x,0,cam.z);sun.position.set(cam.x-9,24,cam.z-9)
  renderer.render(scene,eye)
  const names=[...new Set([...shown.want||[],shown.sel,hover].filter(Boolean))].slice(0,4)
  tags.forEach((t,i)=>{const k=names[i];t.hidden=!k;if(!k)return;const [x,y,ok]=screen(k);t.hidden=!ok||x<0||y<0||x>w||y>h;t.textContent=K.pins[k].label;t.className='kit-tag'+(k===shown.sel?' sel':shown.want?.includes(k)?' want':'');const half=t.offsetWidth/2+4;t.style.transform='translate('+clamp(x,half,Math.max(half,w-half))+'px,'+Math.max(30,y-26)+'px) translate(-50%,-100%)'})
 }
 function paint(){if(!handle&&!dead)handle=requestAnimationFrame(draw)}
 const P=new T.Vector3()
 function project(x,y,z){P.set(x,y,z).project(eye);return [(P.x+1)/2*host.clientWidth,(1-P.y)/2*host.clientHeight,P.z<1]}
 const screen=k=>project(X(K.pins[k].x),.7,Z(K.pins[k].z))
 function fly(to){
  cancelAnimationFrame(move)
  const from={...cam},t0=performance.now(),turn=to.yaw==null?0:Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw)),goal={...from,...to,yaw:from.yaw+turn}
  if(calm||document.hidden){Object.assign(cam,goal);return paint()}
  const go=now=>{const t=clamp((now-t0)/520,0,1),e=t<.5?4*t**3:1-(2-2*t)**3/2;for(const k in cam)cam[k]=from[k]+(goal[k]-from[k])*e;paint();if(t<1&&!dead)move=requestAnimationFrame(go)}
  move=requestAnimationFrame(go)
 }
 // Khung nhìn vừa khít một vùng trên bo, tính bằng điểm ảnh.
 function fit(x0,z0,x1,z1,o={}){
  // Chiếu bốn góc của vùng lên màn hình rồi dời và lùi máy quay tới khi vừa khung.
  const c={x:X((x0+x1)/2),z:Z((z0+z1)/2),d:30,yaw:0,pitch:1.2,...o},e=eye.clone(),p=new T.Vector3()
  e.aspect=(host.clientWidth||2)/(host.clientHeight||1);e.updateProjectionMatrix()
  for(let i=0;i<14;i++){
   e.position.set(c.x,c.d*Math.sin(c.pitch),c.z+c.d*Math.cos(c.pitch));e.lookAt(c.x,.2,c.z);e.updateMatrixWorld()
   const q=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(([x,z])=>p.set(X(x),0,Z(z)).project(e).toArray()),u=q.map(a=>a[0]),v=q.map(a=>a[1])
   const t=c.d*Math.tan(16*Math.PI/180)
   c.x+=(Math.min(...u)+Math.max(...u))/2*t*e.aspect;c.z-=(Math.min(...v)+Math.max(...v))/2*t/Math.sin(c.pitch)
   c.d=clamp(c.d*Math.max(Math.max(...u)-Math.min(...u),Math.max(...v)-Math.min(...v))/2/.94,...LIM.d)
  }
  fly(c)
 }
 const zones={all:[L,TOP-90,R,BOT],in:[60,-40,1290,780],ac:[60,1160,1290,1720],reg:[1230,-60,3120,780],load:[1330,440,3420,780]}
 const view=k=>k==='top'?fit(...zones.all,{pitch:1.55}):fit(...zones[k])
 function near(keys){
  const p=keys.map(k=>K.pins[k]),x=p.map(a=>a.x),z=p.map(a=>a.z)
  fit(Math.min(...x)-190,Math.min(...z)-170,Math.max(...x)+190,Math.max(...z)+190)
 }
 const zoom=f=>{cancelAnimationFrame(move);cam.d=clamp(cam.d*f,...LIM.d);paint()}
 function pan(dx,dy){
  const s=2*cam.d*Math.tan(16*Math.PI/180)/host.clientHeight,u=-dx*s,v=-dy*s/Math.max(.5,Math.sin(cam.pitch)),c=Math.cos(cam.yaw),n=Math.sin(cam.yaw)
  cam.x=clamp(cam.x+u*c+v*n,-W/2,W/2);cam.z=clamp(cam.z-u*n+v*c,-H/2-1,H/2)
 }
 /* Chọn chốt hoặc dây gần con trỏ nhất trên màn hình. */
 function hit(e,reach){
  const b=host.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;let best=reach,key=null
  for(const p of list){const [x,y,ok]=project(X(p.x),.5,Z(p.z)),d=Math.hypot(x-mx,y-my);if(ok&&d<best){best=d;key=p.id}}
  if(key)return {pin:key}
  if(Math.hypot(...(([x,y])=>[x-mx,y-my])(project(chip.position.x,chip.position.y+.8,chip.position.z)))<reach*1.2)return {chip:true}
  best=reach*.55;let w=-1
  wires.forEach((pts,i)=>{for(const q of pts){const [x,y]=project(q.x,q.y,q.z),d=Math.hypot(x-mx,y-my);if(d<best){best=d;w=i}}})
  return w>=0?{wire:w}:null
 }
 const reach=e=>{const unit=host.clientHeight/(2*cam.d*Math.tan(16*Math.PI/180));return clamp(unit*.5,e.pointerType==='mouse'?11:17,46)}
 const touch=new Map();let hover='',went=0,mode='turn'
 host.onpointerdown=e=>{if(e.target.closest('button'))return;cancelAnimationFrame(move);touch.set(e.pointerId,[e.clientX,e.clientY]);if(touch.size===1)went=0;try{host.setPointerCapture(e.pointerId)}catch{}host.focus({preventScroll:true})}
 host.onpointermove=e=>{
  const old=touch.get(e.pointerId)
  if(!old){if(e.pointerType==='mouse'){const h=hit(e,reach(e));host.style.cursor=h?'pointer':'grab';if((h?.pin||'')!==hover){hover=h?.pin||'';paint()}}return}
  const dx=e.clientX-old[0],dy=e.clientY-old[1];went+=Math.abs(dx)+Math.abs(dy)
  if(touch.size>=2){
   const other=[...touch.entries()].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(old[0]-other[0],old[1]-other[1]),b=Math.hypot(e.clientX-other[0],e.clientY-other[1])
   if(a>8&&b>8)cam.d=clamp(cam.d*a/b,...LIM.d)
   pan(dx/2,dy/2)
  }else if(went>5){
   if((mode==='pan')!==(e.shiftKey||(e.buttons&6)>0))pan(dx,dy)
   else{cam.yaw-=dx*.007;cam.pitch=clamp(cam.pitch+dy*.007,...LIM.p)}
  }
  touch.set(e.pointerId,[e.clientX,e.clientY]);if(went>5)paint()
 }
 const up=e=>{if(!touch.delete(e.pointerId))return;if(e.type==='pointerup'&&went<=6&&!touch.size&&e.button===0){const h=hit(e,reach(e));hover='';on(h)}}
 host.onpointerup=up;host.onpointercancel=up;host.onpointerleave=()=>{if(hover){hover='';paint()}}
 host.oncontextmenu=e=>e.preventDefault()
 // Lăn chuột chỉ phóng to khi đã bấm vào bo, để trang vẫn cuộn bình thường.
 const wheel=e=>{if(document.activeElement===host||e.ctrlKey){e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0016))}}
 host.addEventListener('wheel',wheel,{passive:false})
 host.onkeydown=e=>{const k={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(e.target!==host)return;if(k){pan(...k);paint();e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18)}
 const ob=new ResizeObserver(paint);ob.observe(host)
 return {update,near,view,zoom,mode:m=>mode=m,screen,cam,
  destroy(){dead=true;ob.disconnect();cancelAnimationFrame(handle);cancelAnimationFrame(move);host.removeEventListener('wheel',wheel);sun.shadow.dispose();scene.traverse(m=>{m.geometry?.dispose();m.dispose?.();if(m.material){m.material.map?.dispose();m.material.dispose()}});renderer.renderLists.dispose();delete canvas.dataset.ready;canvas.remove()}}
}

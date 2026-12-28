'use strict'
// Dựng toàn bo của lớp bằng hình khối. 100 điểm ảnh trên ảnh chụp ứng với 1 đơn vị.
function kitScene(host,K,on){
 const T=window.THREE,{L,R,TOP,BOT}=K.size,CX=(L+R)/2,CZ=(TOP+BOT)/2
 const X=x=>(x-CX)/100,Z=z=>(z-CZ)/100,V=(x,y,z)=>new T.Vector3(x,y,z)
 let renderer
 try{renderer=gpu??=new T.WebGLRenderer({antialias:true,alpha:true})}catch{return null}
 const canvas=renderer.domElement
 host.prepend(canvas)
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.5,300)
 const mats=new Map(),mat=(c,m=0,r=.5)=>{if(typeof c==='object')return c;const k=c+'/'+m+'/'+r;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,metalness:m,roughness:r}));return mats.get(k)}
 const steel=mat(0xc9d1d6,.3,.35),dark=mat(0x17191d,.05,.45),tin=mat(0xc0c5c8,.25,.4)
 const still=new T.Group();scene.add(still)
 const mesh=(g,m,x,y,z,to=still)=>{const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;to.add(o);return o}
 const cube=(x,y,z,w,h,d,m,to)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,to)
 const rod=(a,b,r,m,r2=r,to=still)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),o=mesh(new T.CylinderGeometry(r2,r,d.length(),r>.3?24:12),m,...A.lerp(B,.5).toArray(),to);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}

 /* Mặt bo: màu mạch in, khung khối và chữ trắng được vẽ chung một ảnh nền. */
 const sharp=matchMedia('(pointer:coarse)').matches?.8:1.2
 function face(x0,z0,x1,z1){
  const c=document.createElement('canvas');c.width=(x1-x0)*sharp;c.height=(z1-z0)*sharp
  const g=c.getContext('2d');g.scale(sharp,sharp);g.translate(-x0,-z0)
  g.fillStyle='#0b5a43';g.fillRect(L,TOP,R-L,BOT-TOP)
  g.strokeStyle='#0f7052';g.lineWidth=5
  for(let i=0;i<7;i++){g.beginPath();g.moveTo(1345,802+i*15);g.lineTo(3105,802+i*15);g.stroke()}
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(90,-44+i*9);g.lineTo(R-20,-44+i*9);g.stroke()}
  const pad=(x,y,w,h)=>{g.fillStyle='#128263';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,8);g.fill()}
  for(const p of Object.values(K.pins))if(p.x<R)p.small?pad(p.x,p.z,72,30):pad(p.x,p.z,80,Math.min(78,p.tall||78))
  for(const p of K.parts)if(p.b){const a=K.pins[p.a],b=K.pins[p.b],l=Math.hypot(a.x-b.x,a.z-b.z);for(const q of [a,b]){const t=.19,x=q.x+(p.x-q.x)*(.2+t),z=q.z+(p.z-q.z)*(.2+t);p.dir==='h'?pad(x,z,l*.28,66):pad(x,z,66,l*.28)}}
  g.strokeStyle='#e9f3ee';g.lineWidth=5
  const frame=(x,y,w,h,r=16)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()}
  for(const f of K.frames)frame(...f)
  g.fillStyle='#e9f3ee';g.textAlign='center';g.textBaseline='middle'
  const say=(t,x,y,size=26,turn=0,color='#e9f3ee')=>{g.save();g.translate(x,y);g.rotate(turn);g.font='600 '+size+'px "Consolas","Courier New",monospace';g.fillStyle=color;g.fillText(t,0,0);g.restore()}
  const badge=(t,x,y)=>{g.lineWidth=4;g.beginPath();g.arc(x,y,24,0,7);g.stroke();say(t,x,y+2,30)}
  for(const b of K.badges)badge(...b)
  say('BO THUC HANH DIEN TU CO BAN',620,-34,30);for(const [t,x,z,n] of K.notes)say(t,x,z,n,0,'#7fb8a2')
  for(const p of K.studs){g.lineWidth=5;const up=['AC24','AC18','AC15'].includes(p.id);if(up){frame(p.x-100,p.z-42,146,84);say(p.text,p.x-66,p.z,24)}else{frame(p.x-46,p.z-44,92,128);say(p.text,p.x,p.z+62,p.text.length>4?21:26)}}
  // Hai chốt 12~ của khối 3 trên kit chụp ở lớp chỉ còn lỗ hàn.
  frame(102,14,92,80);for(const a of [-14,14])for(const b of [-14,14]){g.fillStyle='#c9d1cd';g.beginPath();g.arc(148+a,46+b,8,0,7);g.fill();g.fillStyle='#0a2d24';g.beginPath();g.arc(148+a,46+b,4,0,7);g.fill()}
  say('12~',228,50,26)
  const lbl={K:'K',A:'A','+':'+','−':'−'}
  // Các hàng linh kiện nằm ngang sát nhau thì ghi tên và trị số trên cùng một dòng.
  const flat=K.parts.filter(p=>p.b&&p.dir==='h'),tight=p=>flat.some(o=>o!==p&&Math.abs(o.x-p.x)<60&&Math.abs(o.z-p.z)<96)
  for(const p of K.parts){
   if(p.b){
    const h=p.dir==='h',value=p.text
    if(h&&tight(p))say(p.name+' '+value,p.x,p.z-29,17)
    else if(h){say(p.name,p.x,p.z-36,21);say(value,p.x,p.z+36,19)}
    else{const big=p.kind==='C'&&p.r>40;big?say(p.name+' '+value,p.x+p.r+(p.r>80?22:9),p.z,p.r>80?21:17,-Math.PI/2):say(p.name+' '+value,p.x+(p.kind==='socket'||p.kind==='C'?36:30),p.z,18,-Math.PI/2)}
    for(const q of [p.a,p.b]){const e=q.split('.')[1],a=K.pins[q];if(lbl[e])h?say(e,a.x+(p.x>a.x?48:-48),a.z-22,24):say(e,a.x+(p.kind==='C'&&p.r>40?-54:-30),a.z+(p.kind==='C'&&p.r>40?0:p.z>a.z?52:-52),26)}
    if(p.kind==='none'){g.lineWidth=3;g.strokeRect(p.x-24,p.z-52,48,104);for(const z of [-28,28]){g.fillStyle='#b9c2be';g.beginPath();g.arc(p.x,p.z+z,15,0,7);g.fill();g.fillStyle='#e9f3ee'}}
   }else if(p.kind==='bridge'){say('D401  3A',p.x+10,p.z+100,24);for(const [k,t,x,z] of [['D401.~1','~',52,0],['D401.~2','~',52,0],['D401.+','+',-54,0],['D401.−','−',-54,0]]){const a=K.pins[k];say(t,a.x+x,a.z+z,40)}}
   else if(p.kind==='ic'){
    g.lineWidth=4;g.strokeRect(p.x-78,p.z-172,156,118);g.beginPath();g.arc(p.x,p.z-126,24,0,7);g.stroke();say(p.name+'  '+p.text,p.x,p.z-194,22)
    p.labels.forEach(l=>{const a=K.pins[p.name+'.'+l];say(l,a.x,a.z+50,23)})
    p.legs.forEach((x,i)=>{g.strokeStyle='#cfd8d4';g.lineWidth=7;g.beginPath();g.moveTo(x,p.z+26);g.lineTo(K.pins[p.name+'.'+p.order[i]].x,p.z+100);g.stroke();g.strokeStyle='#e9f3ee'})
   }else if(p.kind==='bjt'||p.kind==='fet'){say(p.name,p.x+4,p.z-52,20);say(p.text,p.x+4,p.z+56,18);const far=Math.sign(K.pins[p.name+'.C'].x-p.x)||1;for(const [k,dx,dz] of [['B',0,-50],['E',44*far,-6],['C',44*far,6]]){const a=K.pins[p.name+'.'+k];say(p.kind==='fet'?{B:'G',C:'D',E:'S'}[k]:k,a.x+dx,a.z+dz,24)}g.lineWidth=3;g.strokeRect(p.x-22,p.z-38,46,76)}
   else if(p.kind==='pot'){say(p.name+'  '+p.text,p.x,p.z+(p.cap==='nut'?92:88),22);if(p.xs){p.xs.forEach((x,i)=>say(String(i+1),x,p.pz+48,24));g.lineWidth=3;g.strokeRect(p.x-104,p.z-140,208,58)}else if(!p.vdc)for(const i of [1,2,3]){const a=K.pins[p.name+'.'+i];say(String(i),a.x-50,a.z,22)}}
   else if(p.kind==='dip'){
    const own=Object.values(K.pins).filter(a=>a.id.startsWith(p.name+'.'));g.lineWidth=3
    if(p.long){g.strokeRect(p.x-44,p.z-96,88,192);say(p.name+' '+p.text,p.x,p.z-112,17);for(const a of own)say(a.id.split('.')[1],a.x+(a.x<p.x?50:-50),a.z,16)}
    else{g.strokeRect(p.x-42,p.z-58,84,116);say(p.name,p.x,p.z-72,17);say(p.text,p.x,p.z+74,17);for(const a of own)say(a.id.split('.')[1],a.x,a.z-46,a.id.length>9?15:18)}
   }else if(p.kind==='btn'){say(p.name.replace('BTN','').replace('OBTN','')||p.text,p.x,p.z+72,17);say(p.text,p.x,p.z-62,16)}
   else if(p.kind==='sw')say(p.name+' = '+(p.name==='SW0'?'A':'B'),p.x,p.z+74,20)
   else if(p.kind==='relay'){say('RL',p.x-172,p.z-60,20);say('J-DEN',p.x+120,p.z+96,17)}
   else if(p.kind==='ld')say(p.name,p.x+34,p.z,15)
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex
 }
 const W=(R-L)/100,H=(BOT-TOP)/100
 cube(0,-.16,0,W+.02,.18,H+.02,0x0a4a38)
 for(const [x0,x1] of [[L,CX],[CX,R]])for(const [z0,z1] of [[TOP,CZ],[CZ,BOT]]){
  const o=mesh(new T.PlaneGeometry((x1-x0)/100,(z1-z0)/100),new T.MeshStandardMaterial({map:face(x0,z0,x1,z1),roughness:.55}),X((x0+x1)/2),-.068,Z((z0+z1)/2),scene);o.rotation.x=-Math.PI/2;o.castShadow=false
 }
 const floor=mesh(new T.PlaneGeometry(220,220),new T.ShadowMaterial({opacity:.18}),0,-.7,0,scene);floor.rotation.x=-Math.PI/2;floor.castShadow=false
 for(const x of [-W/2+.35,W/2-.35])for(const z of [-H/2+.3,H/2-.3]){rod([x,-.7,z],[x,-.2,z],.16,steel);rod([x,-.07,z],[x,.03,z],.19,steel)}
 scene.add(new T.HemisphereLight(0xf7fbff,0x9db3ad,1.9))
 const sun=new T.DirectionalLight(0xfff8ec,2.2);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.normalBias=.02;sun.shadow.bias=-.0002

 /* Chốt cắm 2×2 chân. */
 const hue={red:0xb3232c,white:0xe6e4dc,blue:0x2447b8,yellow:0xf0c419,black:0x1c1d20,green:0x1f8a4c}
 const list=Object.values(K.pins),M=new T.Matrix4()
 for(const small of [false,true])for(const [name,c] of Object.entries(hue)){
  const own=list.filter(p=>p.color===name&&!!p.small===small);if(!own.length)continue
  const o=new T.InstancedMesh(small?new T.BoxGeometry(.56,.25,.3):new T.BoxGeometry(.52,.25,.52),mat(c,0,.55),own.length)
  own.forEach((p,i)=>o.setMatrixAt(i,M.makeTranslation(X(p.x),.06,Z(p.z))));o.castShadow=o.receiveShadow=true;scene.add(o)
 }
 const legs=new T.InstancedMesh(new T.BoxGeometry(.06,.62,.06),mat(0xe4e7e9,.25,.3),list.length*4)
 const spot=(p,i,y=.8)=>[X(p.x)+(i%2?.13:-.13),y,Z(p.z)+(p.small?0:i>1?.13:-.13)]
 list.forEach((p,i)=>{for(let j=0;j<4;j++)legs.setMatrixAt(i*4+j,M.makeTranslation(...spot(p,j,.45)))});legs.castShadow=true;scene.add(legs)

 /* Linh kiện */
 const code=[0x111214,0x6b3a1c,0xc3271f,0xe8761d,0xe8c325,0x2d8a4e,0x2456b5,0x7a3fa0,0x8a8d90,0xf4f4f0],gold=mat(0xc79a3a,.5,.35)
 const knobs={},lamps={},chips={},caps={}
 const glow=(c,to,g,x,y,z)=>{const m=new T.MeshStandardMaterial({color:c,roughness:.25,transparent:true,opacity:.9,emissive:c,emissiveIntensity:0});mesh(g,m,x,y,z,to).castShadow=false;return m}
 const word=(t,w,h,size=60)=>{const c=document.createElement('canvas');c.width=256;c.height=256*h/w;const g=c.getContext('2d');g.fillStyle='#e6e8ea';g.textAlign='center';g.textBaseline='middle';g.font='600 '+size+'px Arial';g.fillText(t,128,c.height/2);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:m,transparent:true}))}
 const own=(p,...v)=>{const g=new T.Group();g.position.set(...v);scene.add(g);return g}
 for(const p of K.parts){
  const x=X(p.x),z=Z(p.z),h=p.dir==='h',at=(u,y,s=0)=>h?[x+u,y,z+s]:[x+s,y,z+u],seg=(a,b,r,m,r2)=>rod(at(a,.2),at(b,.2),r,m,r2)
  if(p.kind==='R'||p.kind==='led72'){
   if(p.kind==='led72')lamps.LED7=glow(0xff4a2a,scene,new T.BoxGeometry(.22,.12,.3),x+.95,.05,z)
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
  else if(p.kind==='socket'){
   cube(x,.22,z,.5,.5,.5,0x101113);const g=chips[p.name]=own(p,x,0,z);lamps[p.name]=glow(0xff2a1f,g,new T.SphereGeometry(.24,18,12,0,7,0,1.6),0,.86,0);const m=lamps[p.name];mesh(new T.CylinderGeometry(.24,.27,.36,18),m,0,.68,0,g).castShadow=false
  }else if(p.kind==='ir'){const m=mat(p.value?0xdfe8ee:0x25202a,.1,.2);mesh(new T.CylinderGeometry(.2,.22,.4,16),m,x,.3,z);mesh(new T.SphereGeometry(.2,16,10,0,7,0,1.6),m,x,.5,z)}
  else if(p.kind==='cds'){rod([x,.1,z],[x,.34,z],.34,0xd9b36a);rod([x,.34,z],[x,.36,z],.3,0xb5472a);for(const i of [-1,0,1])cube(x+i*.15,.365,z,.05,.02,.42,0xe9c98f)}
  else if(p.kind==='relay'){cube(x,.8,z,1.95,1.6,1.5,0x1f62c4);const w=word(p.text,1.6,.5,54);w.position.set(x,1.61,z);w.rotation.x=-Math.PI/2;scene.add(w);lamps.relay=glow(0xffe9a0,scene,new T.SphereGeometry(.34,20,14),x+1.45,.75,z);rod([x+1.45,0,z],[x+1.45,.45,z],.2,steel)}
  else if(p.kind==='btn'){cube(x,.12,z,.62,.4,.62,0x17191d);const g=caps[p.name]=own(p,x,0,z);rod([0,.3,0],[0,.62,0],.2,{red:0xd2302f,green:0x2aa256,yellow:0xf0c419}[p.cap],.2,g)}
  else if(p.kind==='sw'){cube(x,.14,z,.42,.4,.9,0xc3c9cc);const g=caps[p.name]=own(p,x,0,z);cube(0,.5,0,.2,.45,.26,0x17191d,g);lamps[p.name]=glow(p.name==='SW1'?0xff7a1a:0x2ee06a,scene,new T.SphereGeometry(.17,16,10),x,.18,z-.95)}
  else if(p.kind==='ld')lamps[p.name]=glow(0xff2a1f,scene,new T.BoxGeometry(.3,.16,.2),x-.1,.05,z)
  else if(p.kind==='seg'){cube(x,.3,z,1.1,.6,1.7,0x1b1d20)}
  else if(p.kind==='gen'){
   cube(x,.75,z,2.7,1.7,2.4,0x39434a);cube(x,1.61,z,2.5,.03,2.2,0xd9dee0);const w=word('MÁY PHÁT SÓNG',2.3,.36,28);w.position.set(x,1.64,z-.8);w.rotation.x=-Math.PI/2;w.material.color.set(0x22303a);scene.add(w)
   rod([x-.6,1.6,z+.2],[x-.6,1.95,z+.2],.34,dark);rod([x+.6,1.6,z+.2],[x+.6,1.95,z+.2],.34,dark)
  }else if(p.kind==='dip'){
   const l=p.long?(p.n===16?1.95:1.8):1,w=p.long?.66:.62;if(p.bare||p.plug)cube(x,.06,z,w+.12,.26,l+.1,0x23272b)
   if(!p.bare){const g=p.plug?chips[p.name]=own(p,x,0,z):scene,o=p.plug?[0,.36,0]:[x,.2,z];cube(...o,w,.34,l,0x15171a,g);const t=word(p.text,l*.9,.34,p.text.length>5?56:66);t.position.set(o[0],o[1]+.175,o[2]);t.rotation.set(-Math.PI/2,0,Math.PI/2);g.add(t);for(let i=0;i<p.n/2;i++)for(const q of [-1,1])cube(o[0]+q*(w/2+.03),o[1]-.12,o[2]-l/2+(i+.5)*l/(p.n/2),.06,.24,.08,tin,g)}
  }
  else if(p.kind==='bridge'){cube(x-.05,.42,z,.52,.9,1.75,0x15171a);for(const i of [-3,-1,1,3])rod([x-.05,0,z+i*.21],[x-.05,-.07,z+i*.21],.05,tin)}
  else if(p.kind==='ic'||p.kind==='bjt'||p.kind==='fet'){
   const q=p.kind==='ic'?p.legs.map(u=>[X(u),z+.12]):[-.24,0,.24].map(d=>[x,z+d]);for(const [u,w] of q){rod([u,-.07,w],[u,.13,w],.13,tin);rod([u,.12,w],[u,.135,w],.06,0x101113)}
   if(p.kind==='ic'){
    const c=chips[p.name]=own(p,x,0,z+.12);cube(0,.75,0,1.02,.9,.42,0x141619,c);cube(0,1.42,-.16,1.02,.62,.1,steel,c);rod([0,1.48,-.24],[0,1.48,-.09],.17,0x2a2d30,.17,c);for(const i of [-1,0,1])cube(i*.56,.12,0,.09,.42,.06,tin,c)
    const f=word(p.text==='317'?'LM317':p.text,.94,.4,64);f.position.set(0,.8,.215);c.add(f)
   }else{const c=p.plug?chips[p.name]=own(p,x,0,z):own(p,x,0,z);rod([0,.42,0],[0,.92,0],.25,0x17191d,.25,c);cube(.17,.67,0,.18,.51,.46,0x17191d,c);for(const i of [-1,0,1])cube(0,.24,i*.2,.05,.4,.05,tin,c)}
  }
  else if(p.kind==='pot'){
   const g=new T.Group();g.position.set(x,0,z);scene.add(g);knobs[p.name]=g;if(p.vdc)g.scale.setScalar(1.15)
   if(p.cap==='nut'){rod([0,-.07,0],[0,.16,0],.62,steel,.62,g);const nut=mesh(new T.CylinderGeometry(.5,.5,.28,6),steel,0,.28,0,g);nut.rotation.y=.2;rod([0,.3,0],[0,.95,0],.29,tin,.29,g);cube(0,.955,0,.5,.03,.07,0x24282b,g)}
   else{if(p.xs?p.pz>p.z-120:0)g.scale.setScalar(.8);rod([0,-.07,0],[0,.18,0],.72,dark,.68,g);rod([0,.18,0],[0,1.15,0],.55,dark,.5,g);rod([0,1.15,0],[0,1.18,0],.46,({white:0xe9e9e4,red:0xc8312e,yellow:0xe8c325,blue:0x2a62c8,gray:0x8c9296,green:0x2f8f56})[p.cap]??0x4a9be0,.46,g);cube(0,1.185,.26,.05,.02,.44,0x111111,g)}
  }
 }
 /* Gộp các khối đứng yên cùng chất liệu thành một, nhờ vậy điện thoại vẽ kịp cả bo. */
 {
  scene.updateMatrixWorld(true);const sets=new Map()
  still.traverse(o=>{if(o.isMesh){if(!sets.has(o.material))sets.set(o.material,[]);sets.get(o.material).push(o)}})
  for(const [m,own] of sets){
   let v=0,n=0;for(const o of own){v+=o.geometry.attributes.position.count;n+=o.geometry.index.count}
   const P=new Float32Array(v*3),N=new Float32Array(v*3),I=new Uint32Array(n),a=new T.Vector3(),k=new T.Matrix3();let i=0,j=0
   for(const o of own){const g=o.geometry,p=g.attributes.position,q=g.attributes.normal;k.getNormalMatrix(o.matrixWorld)
    for(let e=0;e<g.index.count;e++)I[j++]=g.index.array[e]+i
    for(let e=0;e<p.count;e++,i++){a.fromBufferAttribute(p,e).applyMatrix4(o.matrixWorld).toArray(P,i*3);a.fromBufferAttribute(q,e).applyMatrix3(k).normalize().toArray(N,i*3)}
    g.dispose()}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(I,1));const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
  }
  still.clear();scene.remove(still)
 }

 /* Dây, que đo, vòng đánh dấu */
 const skin={red:0xd8262b,black:0x16181b,yellow:0xf2c21a,blue:0x2a6be0,green:0x1fa35b,white:0xeceff0,orange:0xf07a1c}
 const loose=new T.Group();scene.add(loose);let wires=[],marks=[]
 const drop=o=>o.traverse(m=>{m.geometry?.dispose()})
 function curve(a,b,i){
  const d=Math.hypot(b[0]-a[0],b[2]-a[2]),y=.95+Math.min(2.1,d*.17)+(i%4)*.09,s=(i%5-2)*.07
  return new T.CatmullRomCurve3([V(a[0],a[1]-.18,a[2]),V(a[0],a[1]+.22,a[2]),V(a[0]+(b[0]-a[0])*.25+s,y,a[2]+(b[2]-a[2])*.25+s),V(a[0]+(b[0]-a[0])*.75+s,y,a[2]+(b[2]-a[2])*.75+s),V(b[0],b[1]+.22,b[2]),V(b[0],b[1]-.18,b[2])],false,'centripetal')
 }
 let shown={}
 function update(st){
  shown=st;drop(loose);loose.clear();wires=[];marks=[]
  const used={}
  let gap=null
  st.wires.forEach(([a,b,c],i)=>{
   const slot=k=>{const n=used[k]||0;used[k]=n+1;return spot(K.pins[k],n%4)}
   let A=slot(a),B=slot(b);const hot=st.pick===i
   if(st.open===i){const s=[A,B][st.end===a?0:1],o=st.end===a?B:A,d=Math.hypot(o[0]-s[0],o[2]-s[2])||1,f=[s[0]+(o[0]-s[0])/d*.5+.45,2.1,s[2]+(o[2]-s[2])/d*.5-.75];gap=f;if(st.end===a)A=f;else B=f}
   const path=curve(A,B,i)
   mesh(new T.TubeGeometry(path,56,hot?.085:.058,8,false),hot?new T.MeshStandardMaterial({color:skin[c]??skin.blue,emissive:0x2bd9b0,emissiveIntensity:.7}):mat(skin[c]??skin.blue,0,.42),0,0,0,loose)
   for(const e of [A,B])cube(e[0],e[1]-.1,e[2],.13,.42,.13,0x1b1d20,loose)
   wires.push(path.getPoints(26))
  })
  st.tips.forEach((k,i)=>{
   if(!k)return
   const p=K.pins[k],at=gap&&k===st.far?gap:spot(p,i?3:0),x=at[0],z=at[2],Y=gap&&k===st.far?gap[1]-.6:0,c=i?0x1d2126:0xd2232a,s=i?-1:1
   rod([x,Y+.76,z],[x+.16*s,Y+1.3,z-.1],.03,steel,.05,loose);rod([x+.16*s,Y+1.3,z-.1],[x+.62*s,Y+2.9,z-.4],.13,c,.17,loose);rod([x+.2*s,Y+1.42,z-.13],[x+.24*s,Y+1.55,z-.15],.22,c,.22,loose)
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(x+.62*s,Y+2.9,z-.4),V(x+.8*s,Y+3.5,z-.5),V(x+1.9*s,3.1,z-2),V(x+2.6*s,.6,z-5)]),40,.07,8,false),c,0,0,0,loose)
  })
  // Đầu dò CH1 vàng, CH2 xanh. Kẹp mass là kẹp cá sấu đen có vòng cùng màu kênh.
  ;(st.osc||[]).forEach((k,i)=>{
   if(!k)return
   const p=K.pins[k],[x,,z]=spot(p,i%2?2:1),c=i<2?0xf2b21a:0x25a5dc,s=i<2?-1:1
   if(i%2){rod([x,.72,z],[x+.1*s,1.35,z+.1],.09,steel,.05,loose);rod([x+.1*s,1.35,z+.1],[x+.3*s,2,z+.2],.12,0x17191d,.15,loose);rod([x+.17*s,1.55,z+.13],[x+.2*s,1.66,z+.145],.17,c,.17,loose)}
   else{rod([x,.76,z],[x+.12*s,1.25,z-.1],.03,steel,.06,loose);rod([x+.12*s,1.25,z-.1],[x+.6*s,3.1,z-.5],.1,0x2a2f33,.15,loose);rod([x+.17*s,1.42,z-.14],[x+.21*s,1.58,z-.17],.2,c,.2,loose)}
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(i%2?[V(x+.3*s,2,z+.2),V(x+.5*s,2.5,z),V(x+1.3*s,2.4,z-1.2),V(x+1.8*s,.7,z-3.6)]:[V(x+.6*s,3.1,z-.5),V(x+.8*s,3.7,z-.7),V(x+1.8*s,3.2,z-2.2),V(x+2.4*s,.6,z-5.5)]),40,i%2?.04:.08,8,false),i%2?0x17191d:0x3a4147,0,0,0,loose)
  })
  const ring=(k,c)=>{const p=K.pins[k],o=mesh(new T.TorusGeometry(.5,.05,8,36),new T.MeshBasicMaterial({color:c}),X(p.x),.2,Z(p.z),loose);if(p.small)o.scale.set(.75,.4,1);o.rotation.x=-Math.PI/2;o.castShadow=false}
  for(const k of st.want)if(k!==st.sel)ring(k,0x5dffd2)
  if(st.sel)ring(st.sel,0xffd034)
  for(const name in knobs){const p=K.byName[name];knobs[name].rotation.y=2.4-4.8*(p.vdc?st.vdc/13:(st.knob[name]??p.value/2)/p.value)}
  // Linh kiện cần cắm mà chưa cắm thì treo phía trên đế của nó.
  for(const name in chips){const c=chips[name],on=!!st.plug[name];c.visible=on||st.need.includes(name);c.position.y=on?0:1.9}
  for(const name in caps){const p=K.byName[name];if(p.kind==='sw')caps[name].position.z=Z(p.z)+(st.sw[+name.at(-1)]?-.22:.22);else caps[name].position.y=st.press===name||name==='MONOBTN'&&st.pulse?-.16:0}
  ringed(st.marks||[])
  paint()
 }

 function shine(m){for(const k in lamps)lamps[k].emissiveIntensity=Math.min(2.2,(m[k]||0)*2.2);paint()}

/* Vòng khoanh chỗ đặt que, vẽ đè lên hình nên dây và tụ không che được. */
 let rounds=[]
 function ringed(list){
  const by=new Map();for(const m of list)if(K.pins[m.k])by.set(m.k,[...(by.get(m.k)||[]),m])
  const key=JSON.stringify([...by]);if(key===rounds.key)return
  rounds.forEach(r=>{r.ring.remove();r.tag.remove()})
  rounds=[...by].map(([k,own])=>{
   const wait=own.filter(m=>!m.done),ring=document.createElement('i'),tag=document.createElement('span'),show=wait.length?wait:own
   ring.className='kit-ring'+(wait.length?'':' done')+(own.some(m=>m.now&&!m.done)?' now':'');ring.style.borderColor=show[0].color
   if(show[1]&&show[1].color!==show[0].color){ring.style.borderRightColor=ring.style.borderBottomColor=show[1].color}
   tag.className='kit-spot';ring.style.visibility=tag.style.visibility='hidden';tag.textContent=show.map(m=>m.l).join(' + ');tag.style.borderColor=show[0].color
   host.append(ring,tag);return {k,ring,tag,named:!!wait.length,w:tag.offsetWidth,h:tag.offsetHeight}
  });rounds.key=key
 }
 function circle(w,h){
  const at=rounds.map(r=>{const p=K.pins[r.k],x=X(p.x),z=Z(p.z),c=project(x,.3,z),a=project(x-.62,.3,z),b=project(x+.62,.3,z);return {...r,x:c[0],y:c[1],r:clamp(Math.hypot(b[0]-a[0],b[1]-a[1])/2*(p.small?.8:1),13,60),ok:c[2]&&c[0]>0&&c[1]>0&&c[0]<w&&c[1]<h}})
  const lcd=host.querySelector('#kitLcd'),busy=at.filter(r=>r.ok).map(r=>[r.x-r.r,r.y-r.r,r.x+r.r,r.y+r.r])
  if(lcd&&!lcd.hidden)busy.push([lcd.offsetLeft,lcd.offsetTop,lcd.offsetLeft+lcd.offsetWidth,lcd.offsetTop+lcd.offsetHeight])
  for(const r of at){
   r.ring.style.visibility=r.tag.style.visibility='';r.ring.hidden=!r.ok;r.tag.hidden=!r.ok||!r.named;if(!r.ok)continue
   r.ring.style.width=r.ring.style.height=2*r.r+'px';r.ring.style.transform='translate('+(r.x-r.r)+'px,'+(r.y-r.r)+'px)'
   if(!r.named)continue
   const g=r.r+7,spots=[[-r.w/2,-g-r.h],[-r.w/2,g],[g,-r.h/2],[-g-r.w,-r.h/2],[g*.6,-g-r.h],[-g*.6-r.w,-g-r.h],[g*.6,g],[-g*.6-r.w,g],[-r.w/2,-g-r.h*2-6],[-r.w/2,g+r.h+6]].map(([a,b])=>[clamp(r.x+a,3,Math.max(3,w-r.w-3)),clamp(r.y+b,3,Math.max(3,h-r.h-3))])
   const free=([a,b])=>!busy.some(q=>a<q[2]+3&&a+r.w>q[0]-3&&b<q[3]+3&&b+r.h>q[1]-3),s=spots.find(free)||spots[0]
   busy.push([s[0],s[1],s[0]+r.w,s[1]+r.h]);r.tag.style.transform='translate('+s[0]+'px,'+s[1]+'px)'
  }
 }

 /* Máy quay */
 const cam={x:0,z:0,yaw:0,pitch:1.05,d:30},LIM={d:[4,170],p:[.35,1.55]}
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 let handle=0,move=0,dead=false,size=''
 const tags=[...host.querySelectorAll('.kit-tag')]
 function draw(){
  handle=0
  const w=host.clientWidth,h=host.clientHeight;if(dead||!w||!h)return
  if(size!==w+'x'+h||canvas.width!==Math.floor(w*renderer.getPixelRatio())){size=w+'x'+h;renderer.setSize(w,h)}
  eye.aspect=w/h;eye.position.set(cam.x+cam.d*Math.sin(cam.yaw)*Math.cos(cam.pitch),cam.d*Math.sin(cam.pitch),cam.z+cam.d*Math.cos(cam.yaw)*Math.cos(cam.pitch))
  eye.lookAt(cam.x,.2,cam.z);eye.updateProjectionMatrix();eye.updateMatrixWorld()
  const s=clamp(cam.d*.62,6,34);Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:110});sun.shadow.camera.updateProjectionMatrix()
  sun.target.position.set(cam.x,0,cam.z);sun.position.set(cam.x-12,36,cam.z-12)
  renderer.render(scene,eye);circle(w,h)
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
 const view=k=>fit(L,TOP-90,R,BOT,k==='top'?{pitch:1.55}:{})
 // Que đo cao hơn mặt bo nên khung nhìn cần chừa thêm phía trên.
 function near(keys,o){
  const p=keys.map(k=>K.pins[k]),x=p.map(a=>a.x),z=p.map(a=>a.z)
  const e=o?.tall?130:0;fit(Math.min(...x)-190-e,Math.min(...z)-170-e*2.4,Math.max(...x)+190+e,Math.max(...z)+190+e,o)
 }
 const zoom=f=>{cancelAnimationFrame(move);cam.d=clamp(cam.d*f,...LIM.d);paint()}
 function pan(dx,dy){
  const s=2*cam.d*Math.tan(16*Math.PI/180)/host.clientHeight,u=-dx*s,v=-dy*s/Math.max(.5,Math.sin(cam.pitch)),c=Math.cos(cam.yaw),n=Math.sin(cam.yaw)
  cam.x=clamp(cam.x+u*c+v*n,-W/2,W/2+4);cam.z=clamp(cam.z-u*n+v*c,-H/2-1,H/2)
 }
 /* Chọn chốt hoặc dây gần con trỏ nhất trên màn hình. */
 function hit(e,reach){
  const b=host.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;let best=reach,key=null
  for(const p of list){const [x,y,ok]=project(X(p.x),.5,Z(p.z)),d=Math.hypot(x-mx,y-my);if(ok&&d<best){best=d;key=p.id}}
  if(key)return {pin:key}
  best=reach*1.5;let name=''
  for(const p of tap){const [x,y]=project(X(p.x),chips[p.name]&&!shown.plug[p.name]&&shown.need.includes(p.name)?2.6:.7,Z(p.z)),d=Math.hypot(x-mx,y-my);if(d<best){best=d;name=p.name}}
  if(name)return {part:name}
  best=reach*.55;let w=-1
  wires.forEach((pts,i)=>{for(const q of pts){const [x,y]=project(q.x,q.y,q.z),d=Math.hypot(x-mx,y-my);if(d<best){best=d;w=i}}})
  return w>=0?{wire:w}:null
 }
 const tap=K.parts.filter(p=>p.plug||['pot','btn','sw','cds'].includes(p.kind))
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
 return {update,shine,near,view,zoom,mode:m=>mode=m,screen,cam,inside:k=>{const [x,y,ok]=screen(k);return ok&&x>20&&y>20&&x<host.clientWidth-20&&y<host.clientHeight-20},
  destroy(){dead=true;ob.disconnect();ringed([]);cancelAnimationFrame(handle);cancelAnimationFrame(move);host.removeEventListener('wheel',wheel);sun.shadow.dispose();scene.traverse(m=>{m.geometry?.dispose();m.dispose?.();if(m.material){for(const x of [].concat(m.material)){x.map?.dispose();x.dispose()}}});renderer.renderLists.dispose();delete canvas.dataset.ready;canvas.remove()}}
}

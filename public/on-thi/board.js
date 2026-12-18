'use strict'
const pose={yaw:.12,pitch:1.08,zoom:1}
let gpu=null
function board(){
 const frame=$('#board'),T=window.THREE,net=looks(),coords=net.pins,list=net.wires,meas=page==='do',tour=pinsOf(task()),names={}
 const todo=meas?(state.tips.length<tour.length&&!state.live?[tour[state.tips.length]]:null):list[state.n],want=todo?todo.slice(0,2):[]
 for(const [k,v] of Object.entries(coords))names[k]=v[2]
 const buttons={}
 frame.innerHTML='<div class="surface"></div><div class="pins"></div>'
 for(let [k,l] of Object.entries(names)){
  if(!coords[k])continue
  let b=document.createElement('button')
  b.className='pin'+(want.includes(k)&&!state.live?' target':'')+(state.sel===k?' chosen':'')
  b.dataset.pin=k;b.textContent=l;b.disabled=state.live||!todo;
  b.title=l+' · '+coords[k][3]
  b.setAttribute('aria-label',l)
  if(l.includes('·')||l.includes('.'))b.textContent=l.split(/[·.]/)[1]
  if(want.includes(k)||l.startsWith('AND·'))b.textContent=l
  if(state.tips.includes(k)&&meas){
   b.classList.add('chosen')
   const z=state.tips.indexOf(k)
   b.style.cssText='background:'+(z%2===0?'#172635':task()[4]==='OSC'?z===1?'#945300':'#006e91':'#bd2926')+';color:white;border:2px solid white'
   if(task()[4]!=='OSC')b.textContent=l
  }
  b.onclick=()=>place(k);buttons[k]=b;$('.pins').append(b)
 }
 touchPins(frame)
 const host=$('.surface')
 let renderer
 try{renderer=gpu??=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return flatBoard()}
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-8,8,5,-5,.1,120)
 const V=(...a)=>new T.Vector3(...a)
 host.append(renderer.domElement);renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio||1))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const mats=new Map()
 function mat(c,m=0,r=.47){
  if(typeof c==='object')return c
  const key=c+'/'+m+'/'+r
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:c,metalness:m,roughness:r}))
  return mats.get(key)
 }
 const steel=mat(0xbbcbd4,.65,.24),brass=mat(0xe2b857,.54,.3),dark=0x182634
 function add(geo,c,x,y,z){
  let o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o
 }
 function cube(x,y,z,w,h,d,c){return add(new T.BoxGeometry(w,h,d),c,x,y,z)}
 function bar(a,b,rad,c,r2=rad){
  const A=V(...a),B=V(...b),v=B.clone().sub(A)
  const o=add(new T.CylinderGeometry(r2,rad,v.length(),32),c,...A.clone().lerp(B,.5).toArray())
  o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
 }
 function cyl(x,y,z,r,len,c){return bar([x,y,z],[x,y+len,z],r,c)}
 function tube(points,r,c){
  return add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),48,r,10,false),c,0,0,0)
 }
 function ink(x,z,str,size=.23,color='#d3efeb',height=.025){
  let can=document.createElement('canvas');can.width=768;can.height=96
  let ctx=can.getContext('2d');ctx.font='bold 68px Arial'
  let w=Math.ceil(ctx.measureText(str).width+12);can.width=w;ctx=can.getContext('2d');ctx.font='bold 68px Arial';ctx.fillStyle=color;ctx.fillText(str,5,74)
  let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const pl=add(new T.PlaneGeometry(w/96*size*1.4,size*1.4),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,height,z)
  pl.rotation.x=-Math.PI/2;pl.castShadow=false
 }
 scene.add(new T.HemisphereLight(0xf4fbff,0xb8cdd9,2.06))
 const light=new T.DirectionalLight(0xfffaf0,2.08);light.position.set(-4,12,6);scene.add(light)
 light.castShadow=true;Object.assign(light.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:35});light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.013;light.shadow.bias=-.00015
 const rim=new T.DirectionalLight(0xc8e8ff,1.02);rim.position.set(0,3,-6);scene.add(rim)
 const shadow=add(new T.PlaneGeometry(65,65),new T.ShadowMaterial({opacity:.16}),0,-.52,0);shadow.castShadow=false;shadow.rotation.x=-Math.PI/2
 function slab(w,h,z,d,r,col){
  const s=new T.Shape(),a=w/2,b=h/2
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
  const o=add(new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.036,bevelSize:.036,bevelSegments:3}),col,0,z,0);o.rotation.x=-Math.PI/2
 }
 slab(12.74,6.93,-.47,.27,.32,0xa8b8c7);slab(12.48,6.7,-.21,.158,.25,0x075c50)
 const silk=0xa4c9c2
 for(let z of [-2.76,2.78])cube(0,.002,z,11.24,.014,.024,silk)
 for(let x of [-5.87,5.87]){
  cube(x,.002,0,.024,.014,5.12,silk)
  for(let z of [-2.95,2.95]){cyl(x,0,z,.178,.076,steel);cube(x,.08,z,.21,.014,.039,dark).rotation.y=.75}
 }
 ink(0,-3.03,'BỘ THỰC HÀNH ĐIỆN TỬ CƠ BẢN',.205)
 ink(0,3.07,lesson+'    /    '+part.name.toUpperCase(),.21)
 const pos=(k,y=.52)=>[coords[k][0],y,coords[k][1]]
 const col=k=>({G:0x182634,N:0x125bca,V:part.type==="neg"?0x226bc5:0xe23934,A:0xeaaa17,B:0x4ebada,OUT:0xc872eb,Y:0x348de9,O1:0x3daadc,O2:0xee912e,LG:0x525778}[coords[k][3]]||0x9dc4a9)
 const bulbs=[]
 const power=state.live||(!meas&&ready()),a=valid(part,param(part,state.d))?param(part,state.d):param(part,defaults(part)),v=compute(part,a,state.i)
 for(const [k,[x,z]] of Object.entries(coords)){
  cyl(x,0,z,.21,.09,brass);cyl(x,.09,z,.176,.18,col(k));cyl(x,.27,z,.126,.09,steel);cyl(x,.36,z,.082,.03,dark)
 }
 for(const o of net.parts3){
  const {kind:t,x,name:n}=o,z=o.z-.32
  if(t==='timer'){
   cube(x,.38,z,2.8,.54,.88,0x1f2937)
   for(let j=0;j<4;j++)for(const side of [-1,1]){
    const u=x+(j-1.5)*.75
    bar([u,.24,z+.41*side],[u,.24,z+1.02*side],.05,steel)
   }
   cyl(x-1.19,.66,z+.25,.062,.022,0xe9c45e);ink(x,z,o.desc,.22,'#fff',.68)
   continue
  }
  if(t==='dip14'){
   cube(x,.43,z,7.65,.65,1.53,0x202b3b)
   for(let i=0;i<7;i++)for(const side of [-1,1]){
    const u=x+(i-3)*1.13
    cube(u,.31,side*.87,.15,.36,.32,steel)
    bar([u,.23,side*.94],[u,.21,side*1.65],.051,steel)
    ink(u,side*.5,String(side>0?i+1:14-i),.182,'#f7f7e9',.77)
   }
   cyl(x-3.65,.76,z+.5,.075,.014,0xeac47a)
   ink(x,z,o.desc,.31,'#e9f3f7',.77)
   ink(x,-2.42,'DIP 14   /   NHÌN TỪ TRÊN',.182)
   continue
  }
  ink(x,o.z-1.02,n+' '+o.desc,.183,'#e3f6f3')
  for(let j=0;j<o.ports.length;j++){
   const p=pos(n+o.ports[j],.18)
   bar(p,[x+(p[0]-x)*.51,.2,z],.036,steel)
  }
  if(t==='IC'){
   cube(x,.55,z,1.38,1.02,.43,dark)
   cube(x,1.24,z-.12,1.32,.46,.12,steel)
   cyl(x,1.48,z-.12,.074,.02,dark)
   ink(x,z+.05,o.desc,.18,'#fff',1.075)
  }else if(t==='dip'){
   cube(x,.42,z,1.96,.53,.91,dark)
   for(let j=0;j<4;j++)for(let dir of [-1,1])cube(x-.78+.52*j,.23,z+dir*.49,.12,.36,.16,steel)
   cyl(x-.8,.685,z+.24,.055,.03,0xf6d884)
   ink(x,z,o.desc,.173,'#f1f7ff',.705)
  }else if(t==='cer'){
   cube(x,.52,z,.85,.68,.28,0xd8832f);ink(x,z,o.desc||'104',.145,'#311e0e',.88)
  }else if(t==='bridge'){
   cube(x,.41,z,1.91,.55,.87,dark)
   ink(x,z,'~   ~   +   −',.19,'#fff',.7)
  }else if(t==='Q'){
   const casing=mat(0x1c2530,.15,.4)
   cyl(x,.21,z,.39,.68,casing)
   cube(x,.56,z+.19,.67,.68,.32,casing)
   ink(x,z,'NPN',.14,'#e7eef2',.903)
  }else if(t==='R'||t==='D'){
   const diode=t==='D',piece=(u,v,r,c)=>bar([x+u,.34,z],[x+v,.34,z],r,c)
   piece(-.94,.94,.038,steel);piece(-.69,.69,.208,diode?dark:0xe9ce95)
   if(diode)piece(.39,.55,.22,0xf2f3ee)
   else{
    const res=parseFloat(o.desc.replace(',','.'))*(o.desc.endsWith('k')?1000:1)
    const exp=Math.floor(Math.log10(res))-1,first=Math.round(res/10**exp)
    const bands=[0x121821,0x753d1e,0xc63529,0xf08024,0xe9c844,0x399763,0x265bba,0x8243a3,0x999999,0xffffff]
    if(Number.isFinite(first)&&bands[exp]!=null&&Math.abs(first*10**exp-res)<.001)
     [bands[Math.floor(first/10)],bands[first%10],bands[exp],brass].forEach((c,j)=>piece([-.55,-.3,-.06,.41][j],[-.46,-.21,.03,.5][j],.217,c))
   }
  }else if(t==='C'){
   cyl(x,.12,z,.41,.94,0x187eaa);cyl(x,1.06,z,.35,.05,steel)
   cube(x+.36,.59,z,.1,.96,.18,0xd6ecfb);ink(x+.41,z,'−',.18,'#243448',1.13)
  }else if(t==='pot'){
   cube(x,.22,z,1.42,.38,.77,0x267dbf);cyl(x,.4,z,.35,.27,steel)
   cube(x,.69,z,.59,.05,.065,dark).rotation.y=.35+(v.turn||0)*2.53
  }else if(t==='ldr'){
   cyl(x,.19,z,.42,.19,0xdca250)
   for(let i=-2;i<=2;i++)cube(x+i*.12,.393,z,.047,.02,.49,0x71391d)
  }else if(['LED','ind','lamp'].includes(t)){
   const alternating=t==='ind'&&part.type==='osc'
   const on=power&&(alternating||v.led)
   const c=new T.MeshStandardMaterial({color:on?0xffac35:0x67182a,emissive:on?0xff7220:0x190607,emissiveIntensity:on?1.8:.25})
   cyl(x,.14,z,.34,.37,c);add(new T.SphereGeometry(.31,24,14),c,x,.52,z)
   if(on){const l=new T.PointLight(0xffaf31,2.8,1.8);l.position.set(x,.9,z);scene.add(l)
    if(alternating)bulbs.push([c,l])
   }
  }else{
   cube(x,.42,z,1.69,.74,.86,t==='coil'?0x156ecd:0x263b4e)
   ink(x,z,t==='coil'?'RELAY':o.desc||'12 V',.2,'#fff',.81)
  }
 }
 function jumper(a,b,i){
  const A=pos(a,.4),B=pos(b,.4),height=.82+.104*(i%5)
  tube([A,[A[0],.61,A[2]],[(A[0]+B[0])/2,height,(A[2]+B[2])/2+.19*(i%3-1)],[B[0],.61,B[2]],B],.047,col(a))
 }
 function probe(which,k){
  let [x,,z]=pos(k),black=which==='black'||which==='aux',dm=task()[4]!=='OSC',col=black?0x1b2534:dm?0xe63533:which==='blue'?0x48ceff:0xffbb20
  const [ux,uz]=which==='aux'?[-.38,.95]:x<-4?[-.95,z<0?-.42:z>0?.42:0]:[.32,z<0?-.95:.95]
  const A=(a,h)=>[x+a*ux,h-.14,z+a*uz]
  if(black&&!dm){
   for(let i of [-1,1])bar(A(.04,.53+i*.094),A(.65,.73+i*.137),.047,steel,.087)
   bar(A(.55,.72),A(1.35,1.05),.2,col,.14)
   bar(A(.91,.86),A(1,.9),.207,which==='aux'?0x4cbdfd:0xffba28)
  }else{
   bar(A(.04,.52),A(.61,.84),.035,steel,.069)
   bar(A(.56,.82),A(1,1.08),.094,dark,.18)
   bar(A(.95,1.06),A(1.05,1.12),.256,col)
   bar(A(1.05,1.12),A(1.98,1.47),.179,dm?col:dark,.135)
   bar(A(1.65,1.345),A(1.78,1.403),.161,col)
  }
  let l=black&&!dm?1.32:1.95,h=black&&!dm?1.04:1.46
  tube([A(l,h),A(l+.5,h+.11),A(l+1.3,.98),A(l+2,.25),A(l+6,.06)],.063,col)
 }
 const cut=meas&&state.split
 for(let i=0;i<state.n;i++){
  let [a,b]=list[i]
  if(cut&&(tour.includes(a)&&tour.includes(b)))continue
  jumper(a,b,i)
 }
 if(meas)state.tips.forEach((k,j)=>probe(j===3?'blue':j===2?'aux':j%2?'red':'black',k))
 let focusLamp
 if(want.length&&!state.live)for(let k of want){
  focusLamp=add(new T.TorusGeometry(.415,.036,8,36),new T.MeshBasicMaterial({color:state.sel===k?0xffcc29:0x68ffdc}),...pos(k,.29))
  focusLamp.rotation.x=-Math.PI/2
 }
 let down
 function paint(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
  let size=Math.max(7.86,4.65*w/h)/pose.zoom
  if(Math.abs(Math.sin(pose.yaw))>.47)size=Math.max(size,7*w/h/pose.zoom)
  eye.left=-size;eye.right=size;eye.top=size*h/w;eye.bottom=-eye.top
  let {yaw,pitch}=pose
  eye.position.set(22*Math.sin(yaw)*Math.cos(pitch),22*Math.sin(pitch),22*Math.cos(yaw)*Math.cos(pitch))
  eye.lookAt(0,.35,0);eye.updateProjectionMatrix()
  if(renderer.domElement.clientWidth!==w||renderer.domElement.clientHeight!==h||!renderer.domElement.dataset.ready){
   renderer.setSize(w,h);renderer.domElement.dataset.ready='1'
  }
  renderer.render(scene,eye)
  for(let [k,b] of Object.entries(buttons)){
   let [x,y]=V(...pos(k,.56)).project(eye).toArray()
   b.style.left=(x+1)*50+'%';b.style.top=(1-y)*50+'%'
  }
 }
 let handle=0
 function queuePaint(){if(!handle)handle=requestAnimationFrame(()=>{handle=0;paint()})}
 const ob=new ResizeObserver(()=>{if(host.clientWidth!==renderer.domElement.clientWidth||host.clientHeight!==renderer.domElement.clientHeight)queuePaint()});ob.observe(host)
 host.onpointerdown=e=>{down=[e.clientX,e.clientY,pose.yaw,pose.pitch];host.setPointerCapture(e.pointerId)}
 host.onpointermove=e=>{if(!down)return;pose.yaw=down[2]-(e.clientX-down[0])*.009;pose.pitch=Math.max(.35,Math.min(1.56,down[3]+(e.clientY-down[1])*.009));queuePaint()}
 host.onlostpointercapture=()=>down=null
 function control(k){
  if(k==='top')Object.assign(pose,{yaw:0,pitch:1.56,zoom:1})
  if(k==='home')Object.assign(pose,{yaw:.12,pitch:1.08,zoom:1})
  if(k==='in'||k==='out')pose.zoom=Math.min(1.65,Math.max(.77,pose.zoom+(k==='in'?.14:-.14)))
  paint()
 }
 let timer
 if(bulbs.length===2&&v.T>=.4&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let phase=0
  const blink=()=>{
   bulbs.forEach(([mat,light],i)=>{
    const on=phase===i
    mat.color.setHex(on?0xffac35:0x67182a)
    mat.emissiveIntensity=on?1.8:.03
    light.visible=on
   })
   phase=1-phase
   queuePaint()
  }
  blink();timer=setInterval(blink,v.T*500)
 }
 bindCam(control);paint()
 return ()=>{clearInterval(timer);ob.disconnect();cancelAnimationFrame(handle);light.shadow.dispose();scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});renderer.renderLists.dispose()}
 function bindCam(fn){all('[data-cam]').forEach(b=>b.onclick=()=>fn(b.dataset.cam))}
 function flatBoard(){
  let g='<rect x="10" y="10" width="630" height="343" rx="17" fill="#095b50"/>'
  const xy=k=>[325+coords[k][0]*48,184+coords[k][1]*45]
  function line(a,b,c,w){let [x,y]=xy(a),[u,v]=xy(b);g+='<path stroke="'+c+'" stroke-width="'+w+'" d="M'+x+' '+y+'L'+u+' '+v+'"/>'}
  for(const o of net.parts3)g+='<text x="'+(325+o.x*48)+'" y="'+(175+o.z*45)+'" fill="white" font-size="15" text-anchor="middle">'+o.name+' '+o.desc+'</text>'
  list.slice(0,state.n).forEach(([a,b])=>{if(!(meas&&state.split&&(tour.includes(a)&&tour.includes(b))))line(a,b,'#ffa641',4)})
  if(meas)state.tips.forEach((k,j)=>{let [x,y]=xy(k);g+='<text x="'+x+'" y="'+(y-26)+'" text-anchor="middle" fill="white">'+(j%2?'Đầu đo':'Mốc')+'</text>'})

  for(let [k,b] of Object.entries(buttons)){let [x,y]=xy(k);b.style.left=x/6.5+'%';b.style.top=y/3.62+'%';g+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="#eab553"/>'}
  host.innerHTML=svg(650,362,g,'Bảng chân 2D');all('[data-cam]').forEach(b=>b.disabled=true)
  $('#cameraInfo').textContent='Chế độ sơ đồ 2D · Trình duyệt chưa hỗ trợ WebGL 2.'
  return ()=>{}
 }
}

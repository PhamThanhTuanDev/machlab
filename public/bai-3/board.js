'use strict'
const pose={yaw:.12,pitch:1.08,zoom:1}
let gpu=null
function board(){
 const frame=$('#board'),T=window.THREE,coords=locations(part),names=labels(),list=tasks(),meas=page==='do',q=contacts(part,state.sig)
 const todo=meas?(state.tips.length<2&&!state.live?[q[state.tips.length]]:null):list[state.n],want=todo?todo.slice(0,2):[]
 const buttons={}
 frame.innerHTML='<div class="surface"></div><div class="pins"></div>'
 for(let [k,l] of Object.entries(names)){
  if(!coords[k])continue
  let b=document.createElement('button')
  b.className='pin'+(want.includes(k)&&!state.live?' target':'')+(state.sel===k?' chosen':'')
  b.dataset.pin=k;b.textContent=l;b.disabled=state.live||!todo;
  if(['k','a','r','r2','cp','dp'].includes(k))b.classList.add('topPin')
  if(state.tips.includes(k)&&meas)b.classList.add('chosen')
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
 ink(0,3.07,'03   /   MẠCH CHỈNH LƯU    •    '+part.code.toUpperCase(),.2)
 ink(-5.24,-.94,'AC',.2)
 const pos=(k,y=.52)=>[coords[k][0],y,coords[k][1]]
 for(let [k,[x,z]] of Object.entries(coords)){
  const c=wireColor(k)
  cyl(x,0,z,.344,.048,brass);cyl(x,.042,z,.31,.225,c)
  cyl(x,.267,z,.246,.078,steel);cyl(x,.343,z,.175,.105,brass);cyl(x,.441,z,.145,.015,dark)
  for(let dx of [-.095,.095])for(let dz of [-.095,.095])cube(x+dx,.485,z+dz,.072,.31,.072,steel)
 }
 function axis(a,b,c,length,rad,paint){
  const [x,y,z]=pos(a),[x1,,z1]=pos(b),l=Math.hypot(x1-x,z1-z),u=(x1-x)/l,v=(z1-z)/l,point=i=>[(x+x1)/2+i*u,.48,(z+z1)/2+i*v]
  bar(point(-l/2+.1),point(l/2-.1),.044,steel)
  const segment=(m,n,r,clr,r2=r)=>bar(point(m),point(n),r,clr,r2)
  let h=length/2
  segment(-h,h,rad,c)
  for(let sign of [-1,1]){segment(sign*h,sign*(h+.12),rad,c,.15);segment(sign*(h+.12),sign*(h+.17),.14,steel)}
  paint(segment,point,h)
 }
 function diode(a,b,reverse,glass=false){
  axis(a,b,glass?0xcf672f:0x18202c,glass?1.12:1.19,.235,(piece,pt,h)=>{
   let s=reverse?-1:1;piece(s*(h-.24),s*(h-.055),.245,glass?0x232635:0xebedea)
   if(glass)piece(-.11,.12,.237,0xe99056)
  })
 }
 function resistor(a,b,d,tag){
  const ohms=value(state.d,d),x=coords[a][0]
  axis(a,b,0xe4c492,1.69,.223,(stripe)=>{
   for(let i of [-1,1])stripe(.52*i,.76*i,.262,0xe7c99b)
   if(ohms>0){
    const color=[0x14181e,0x692f14,0xd11a14,0xf76522,0xffdc16,0x23a14d,0x1444b7,0x811ba1,0x818a97,0xffffff]
    const exponent=Math.floor(Math.log10(ohms))-1,n=ohms/(10**exponent)
    if(exponent<0||exponent>9||Math.abs(n-Math.round(n))>=.0001)return
    ;[color[Math.floor(n/10)],color[Math.round(n)%10],color[exponent],brass].forEach((col,i)=>{let a=[-.66,-.34,-.04,.58][i];stripe(a,a+.105,i===0||i===3?.27:.233,col)})
   }
  })
  ink(x-.52,0,tag,.16);ink(x,-2.48,fmt(ohms?ohms/1000:null)+' kΩ',.18)
 }
 function capacitor(a,b,d){
  let x=coords[a][0],h=1.43,r=.6
  for(let key of [a,b])bar(pos(key,.4),[x,.32,coords[key][1]>0?.21:-.21],.05,steel)
  cyl(x,.12,0,r,.15,0x1e2c35);cyl(x,.23,0,r,h,mat(0x096da5,.22,.28))
  cyl(x,.2+h,0,r-.03,.05,0x184463);cyl(x,.25+h,0,r-.09,.035,steel)
  for(let n of [-1,1])cube(x,.29+h,0,.76,.015,.022,0x5e6c7e).rotation.y=n*.78
  const dir=state.rev?-1:1
  cube(x,.9,dir*(r-.015),.24,h,.047,0xd3ecf5)
  for(let i=0;i<3;i++)cube(x,.51+.39*i,dir*r,.144,.036,.04,0x153d61)
  ink(x,-2.48,fmt((value(state.d,d)??NaN)*1e6,3)+' µF',.165)
 }
 resistor('r','s','r',part.dual?'R1':part.load)
 if(part.dual)resistor('r2','s2','r2','R2')
 if(part.c)capacitor('cp','cm','c')
 if(part.dual)capacitor('dp','dm','c2')
 if(part.bridge){
  cube(-2.416,.41,0,2.56,.78,1.85,0x1a252e)
  for(const k of ['a','b','k','l']){
   const [x,z]=coords[k];bar([x,.41,z],[x,.41,z*.4],.058,steel)
   ink(x+(x<-2.5?.26:-.26),z*.36,k==='a'||k==='b'?'~':k==='k'?'+':'−',.22,'#fff',.808)
  }
  ink(-2.42,-.04,'BRIDGE',.22,'#fafafa',.81)
  ink(-2.42,.32,'B2',.16,'#bbcdd2',.81)
 }else{
  diode('a','k',state.flip);ink(-2.22,-1.14,'D1  1N4004',.215)
  if(part.ct){diode('b','l',false);ink(-2.22,1.15,'D2  1N4004',.215)}
 }
 function contact(k,col){
  let [x,,z]=pos(k)
  cyl(x,.53,z,.158,.29,mat(col));cyl(x,.79,z,.113,.09,col)
 }
 function jumper(a,b,i){
  let A=pos(a,.84),B=pos(b,.84),col=a==='l'&&part.g===1?0xe84236:wireColor(a)
  contact(a,col);contact(b,col)
  let z=({t:.4,o:.24,l:1.28,s:-.1,s2:.32})[a]??-.2
  if(a==='s'&&b==='r2')z=-.65
  const h=(a==='t'||(a==='l'&&part.g===1)||a==='s'&&part.dual)?1.75:1.16
  tube([A,[A[0],1.04,A[2]],[(A[0]+B[0])/2,h,(A[2]+B[2])/2+z],[B[0],1.04,B[2]],B],.062,mat(col,.1,.35))
 }
 function probe(which,k){
  let [x,,z]=pos(k),black=which==='black',dm=state.mode==='dm',col=black?0x1b2534:dm?0xe63533:state.chan==='CH2'?0x48ceff:0xffbb20
  const [ux,uz]=x<-4?[-.95,z<0?-.42:z>0?.42:0]:[.32,z<0?-.95:.95]
  const A=(a,h)=>[x+a*ux,h,z+a*uz]
  if(black&&!dm){
   for(let i of [-1,1])bar(A(.04,.53+i*.094),A(.65,.73+i*.137),.047,steel,.087)
   bar(A(.55,.72),A(1.35,1.05),.2,col,.14)
   bar(A(.91,.86),A(1,.9),.207,state.chan==='CH1'?0xffba28:0x4cbdfd)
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
 for(let i=0;i<state.n;i++)jumper(...list[i].slice(0,2),i)
 if(meas)state.tips.forEach((k,j)=>probe(j?'red':'black',k))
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
 bindCam(control);paint()
 return ()=>{ob.disconnect();cancelAnimationFrame(handle);light.shadow.dispose();scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});renderer.renderLists.dispose()}
 function bindCam(fn){all('[data-cam]').forEach(b=>b.onclick=()=>fn(b.dataset.cam))}
 function flatBoard(){
  let g='<rect x="10" y="10" width="630" height="343" rx="17" fill="#095b50"/>'
  const xy=k=>[325+coords[k][0]*48,184+coords[k][1]*45]
  function line(a,b,c,w){let [x,y]=xy(a),[u,v]=xy(b);g+='<path stroke="'+c+'" stroke-width="'+w+'" d="M'+x+' '+y+'L'+u+' '+v+'"/>'}
  for(const [a,b] of [['a','k'],['r','s'],...(part.g===1?[['b','l']]:[]),...(part.c?[['cp','cm']]:[]),...(part.dual?[['dp','dm'],['r2','s2']]:[])])line(a,b,'#cdd5de',6)
  if(part.bridge)g+='<rect x="126" y="133" width="157" height="91" rx="5" fill="#152635"/><text x="162" y="181" fill="white">Cầu diode</text>'
  list.slice(0,state.n).forEach(([a,b])=>line(a,b,'#ffa641',5))
  if(meas)state.tips.forEach((k,j)=>{let [x,y]=xy(k);g+='<text x="'+x+'" y="'+(y-26)+'" text-anchor="middle" fill="white">'+(j?'Đầu đo':'Mốc')+'</text>'})

  for(let [k,b] of Object.entries(buttons)){let [x,y]=xy(k);b.style.left=x/6.5+'%';b.style.top=y/3.62+'%';g+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="#eab553"/>'}
  host.innerHTML=svg(650,362,g,'Bảng chân 2D');all('[data-cam]').forEach(b=>b.disabled=true)
  $('#cameraInfo').textContent='Chế độ sơ đồ 2D · Trình duyệt chưa hỗ trợ WebGL 2.'
  return ()=>{}
 }
}


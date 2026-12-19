'use strict';
let releaseCap,capLoad
function meshes(){
 if(!capLoad)capLoad=new Promise((resolve,reject)=>{
  const el=document.createElement('script')
  el.src='bai-1/capmodel.js';el.onload=()=>resolve(window.capMeshes);el.onerror=reject;document.head.appendChild(el)
 })
 return capLoad
}
async function capView(canvas){
 const model=await meshes()
 if(!canvas.isConnected)return
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true})
 if(!gl)throw Error('Không có WebGL')
 const prog=gl.createProgram()
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(prog,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pt,nrm,rgb;attribute vec2 uv,ids;
 uniform vec2 ang,pull; uniform float lift,flip;
 varying vec3 normal,color; varying vec2 tex;varying float mat;
 void main(){
  vec3 v=pt/3000.0,n=nrm/30000.0;
  if(ids.y<1.5){
   float side=ids.y<.5?1.:-1.;
   float r=side>0.?pull.x:pull.y;
   v+=vec3(side*r,.47*r,.32*r);
   if(flip>0.){v.x=-v.x;n.x=-n.x;}
  }else if(ids.y<2.5)v.y+=lift;
  v.y-=2.2;
  mat3 rot=mat3(ang.x,0.,ang.y,0.,1.,0.,-ang.y,0.,ang.x);
  v=rot*v;n=rot*n;
  gl_Position=vec4(v.x/5.34,(v.y*.978-v.z*.208)/3.53,-(v.y*.208+v.z*.978)/30.,1.-v.z*.019);
  normal=n;color=rgb/30000.;tex=uv/30000.;mat=ids.x;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 normal,color;varying vec2 tex;varying float mat;
 uniform sampler2D can,cer,smallC;
 void main(){
  vec3 b=color;
  if(mat>-.5)b=mat<.5?texture2D(can,tex).rgb:mat<1.5?texture2D(cer,tex).rgb:texture2D(smallC,tex).rgb;
  vec3 n=normalize(normal);
  float dif=max(0.,dot(n,normalize(vec3(-.46,1.,.45))));
  float rim=pow(1.-abs(dot(n,normalize(vec3(.0,.2,1.)))),3.);
  float glint=pow(max(0.,dot(n,normalize(vec3(-.5,.03,1.)))),49.);
  gl_FragColor=vec4(b*(.8+.29*dif+.12*n.y)+.16*glint+.14*rim,1.);
 }`)
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
 const uniform=name=>gl.getUniformLocation(prog,name)
 const buffers={},textures=[]
 const imgs=await Promise.all(model.textures.map(async src=>{const i=new Image();i.src=src;await i.decode();return i}))
 if(!canvas.isConnected)return
 imgs.forEach((image,i)=>{
  gl.activeTexture(gl.TEXTURE0+i)
  const tex=gl.createTexture();textures.push(tex);gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.uniform1i(uniform(['can','cer','smallC'][i]),i)
 })
 const fields=[['pt',3,0],['nrm',3,6],['uv',2,12],['rgb',3,16],['ids',2,22]].map(([n,size,offset])=>[gl.getAttribLocation(prog,n),size,offset])
 function draw(name){
  if(!buffers[name]){
   const data=Uint8Array.from(atob(model[name]),c=>c.charCodeAt(0)),buf=gl.createBuffer()
   buffers[name]={buf,count:data.byteLength/26}
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  }
  const {buf,count}=buffers[name];gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  for(const [loc,size,offset] of fields){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.SHORT,false,26,offset)}
  gl.drawArrays(gl.TRIANGLES,0,count)
 }
 return {
  render(name,mode,angle,b,r,flip){
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   const a=angle*Math.PI/180
   gl.uniform2f(uniform('ang'),Math.cos(a),Math.sin(a))
   gl.uniform2f(uniform('pull'),b,r)
   gl.uniform1f(uniform('lift'),mode==='slot'?b*.104:0)
   gl.uniform1f(uniform('flip'),flip?1:0)
   draw(name);draw(mode==='slot'?'socket':'probes')
  },
  destroy(){
   Object.values(buffers).forEach(({buf})=>gl.deleteBuffer(buf))
   textures.forEach(t=>gl.deleteTexture(t));gl.deleteProgram(prog)
  }
 }
}
function capLab(){
 const cases={can:['Tụ hóa nhôm','100 µF',100,96.8,20],disc:['Tụ gốm 104K','104K',.1,.0986,10],'102':['Tụ gốm 102K','102K',.001,.00103,10]}
 $('#work').innerHTML='<div class="bench">'+panel('Quan sát và đặt que','<div class="capopts"><label class="field"><span>Chọn mẫu</span><select id="specimen">'+opt(Object.keys(cases).map(k=>[k,cases[k][0]]),'can')+'</select></label><label class="field"><span>Loại đồng hồ</span><select id="connector">'+opt([['wire','Hai dây đo'],['slot','Ổ Cx riêng']],'wire')+'</select></label></div>'+
 '<div class="cvstage"><img id="backupCap" alt="Mẫu tụ mô phỏng" hidden><canvas id="cap3d" width="1056" height="696" aria-label="Tụ điện 3D, kéo ngang để xoay"></canvas><span id="viewBadge">Mẫu 3D</span><div id="signs" hidden><b>+</b><b>−</b></div></div>'+
 '<div class="rotateCap"><button class="tool" id="front" title="Nhìn chính diện" aria-label="Nhìn chính diện">'+ic('repeat')+'</button><input type="range" aria-label="Góc nhìn" id="angle" value="8" min="-180" max="180"><output id="angLabel">8°</output></div>'+
 '<p class="hint" id="pole"></p><div class="actions">'+jump(3,3,'Xem cách tìm cực')+jump(3,15,'Xem ổ Cx')+jump(3,19,'Xem đặt que')+'</div>','cap')+
 panel('Đồng hồ đo điện dung','<div class="capLCD"><div><span>DMM</span><span id="ch"></span></div><output id="capLCD">—</output><p aria-live="polite" id="capTip"></p></div>'+
 '<div class="capSafes"><label><input id="disconnect" type="checkbox">1. Đã ngắt nguồn, xác nhận mất điện và cách ly tụ</label><label><input id="emptyCap" type="checkbox" disabled>2. Đã xả an toàn và kiểm tra lại điện áp gần 0 V</label></div>'+
 '<div class="capopts"><label class="field"><span>Thang điện dung</span><select id="capRange">'+opt([['off','Chưa chọn'],['.02','20 nF'],['.2','200 nF'],['20','20 µF'],['200','200 µF']],'off')+'</select></label><label class="field" id="portField"><span>Cổng đen / đỏ</span><select id="capPort">'+opt([['','Chọn cổng'],['a','COM / 10 A'],['v','COM / V chỉ đo áp'],['c','COM / C (đo tụ)']],'')+'</select></label></div>'+
 '<div id="contacts" class="capopts"></div><div class="actions capactions"><button class="btn" id="unplug">Nhấc que</button><button class="btn pale" id="capReset">Làm lại</button></div>','meter')+'</div>'+
 '<div id="capCalc"></div>'+warn('Chỉ tập trên tụ nhỏ thuộc bộ thí nghiệm áp thấp. Nhờ giảng viên hướng dẫn xả bằng điện trở phù hợp, sau đó xác nhận lại điện áp. Không chập hai chân, không thao tác trên nguồn điện lưới. Số mô phỏng không điền vào bảng.')
 const canvas=$('#cap3d'),dial=$('#angle'),backup=$('#backupCap'),sel=$('#specimen'),connect=$('#connector'),off=$('#disconnect'),safe=$('#emptyCap'),scale=$('#capRange'),ports=$('#capPort')
 let viewer,af,anim=[6,6],flip=false,closed=false,pid
 releaseCap=()=>{closed=true;cancelAnimationFrame(af);viewer?.destroy();releaseCap=null}
 const name=()=>sel.value,slot=()=>connect.value==='slot'
 const paint=()=>{if($('#signs'))$('#signs').style.opacity=Math.abs(+dial.value)<14?1:0;viewer?.render(name(),connect.value,+dial.value,...anim,flip);$('#angLabel').textContent=dial.value+'°'}
 function move(b,r,rev){
  flip=rev;cancelAnimationFrame(af)
  const from=anim.slice(),start=performance.now(),to=[b?0:6,r?0:6]
  const pic='cap-'+(slot()?name()+'slot':name()+(rev&&name()!=='can'?'rev':''))+to.join('')+'.webp'
  backup.src=media+pic
  const step=now=>{
   if(closed)return
   const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-start)/470))
   anim=to.map((x,i)=>from[i]+(x-from[i])*(1-(1-t)**3));paint()
   if(t<1)af=requestAnimationFrame(step)
  }
  step(start)
 }
 function initContacts(){
  const options=[['','Đang nhấc'],['L','Chân trái'],['R','Chân phải']]
  $('#contacts').innerHTML=slot()?'<label class="field"><span>Khớp hai chân vào ổ</span><select id="insert">'+opt([['','Chưa cắm'],['ok','Trái vào +, phải vào −'],['wrong','Trái vào −, phải vào +']],'')+'</select></label>':['Đen · COM','Đỏ · C'].map((text,i)=>'<label class="field"><span>'+text+'</span><select id="'+(i?'redLead':'blackLead')+'">'+opt(options,'')+'</select></label>').join('')
  $('#portField').hidden=slot();$('#unplug').textContent=slot()?'Rút tụ':'Nhấc cả hai que'
  $$('#contacts select').forEach(el=>el.onchange=update)
 }
 function reset(){
  off.checked=safe.checked=false;ports.value='';scale.value='off';dial.value=8;initContacts();update()
 }
 function update(){
  const can=name()==='can',item=cases[name()],cx=slot()
  if(!off.checked)safe.checked=false
  safe.disabled=!off.checked
  const ready=off.checked&&safe.checked
  const inserted=cx&&$('#insert').value,b=cx?inserted&&'R':$('#blackLead').value,r=cx?inserted&&'L':$('#redLead').value
  const occupied=!!(b||r),allowed=ready&&scale.value!=='off'&&(cx||ports.value==='c')
  scale.disabled=ports.disabled=occupied
  $$('#contacts select').forEach(el=>el.disabled=!allowed)
  $('#ch').textContent=cx?'Ổ Cx   /   +   −':'C   /   COM'
  $('#pole').textContent=(can?'Tụ nhôm phân cực. Xoay tìm sọc dấu trừ. Ở góc chính diện, chân phải âm và chân trái dương.':'Tụ gốm không phân cực. Có thể đổi chỗ hai que.')+' Tên trái và phải luôn tính từ góc chính diện.'
  let msg='',reading='—',success=false,showB=false,showR=false
  if(!off.checked)msg='Bắt đầu bằng cách ngắt nguồn và cách ly tụ.'
  else if(!safe.checked)msg='Xả theo hướng dẫn của thầy và kiểm tra bằng thang V DC.'
  else if(scale.value==='off')msg='Chọn thang cao hơn điện dung ghi trên tụ.'
  else if(!allowed)msg=!ports.value?'Chọn cổng cho cả hai dây.':'Cổng này không đo được tụ trên máy mẫu. Chọn COM và C.'
  else if(!occupied)msg=cx?'Đối chiếu hai dấu trên ổ Cx rồi cắm tụ.':'Đặt mỗi que vào một chân riêng.'
  else if(can&&(inserted==='wrong'||b==='L'||r==='R'))msg='Ngược cực. Mô phỏng đã chặn. Rút ra và đặt đen vào âm, đỏ vào dương.'
  else if(b&&b===r)msg='Hai que đang cùng một chân. Hãy đặt vào hai chân khác nhau.'
  else{
   showB=!!b;showR=!!r
   if(!b||!r)msg='Đã chạm một chân. Đặt que còn lại vào chân kia.'
   else if(item[3]>=Number(scale.value)){reading='OL';msg='Quá thang. Nhấc que hoặc rút tụ rồi chọn thang lớn hơn.'}
   else{
    reading=scale.value<1?fmt(item[3]*1000,3)+' nF':fmt(item[3],6)+' µF'
    msg='Số đo mô phỏng. Rút tụ hoặc nhấc hai que trước khi đổi thang.'
    success=true
   }
  }
  if(occupied||cx)dial.value=0
  $('#signs').hidden=!cx
  $('#signs').style.opacity=1
  if(cx && !can && !inserted)msg=allowed?'Tụ gốm không phân cực, có thể cắm theo cả hai chiều.':msg
  move(showB,showR,b==='L'||r==='R')
  $('#capTip').textContent=msg;$('#capLCD').textContent=reading
  const calc=can?eq('Trị số đọc trên vỏ','C₀ = 100 µF · U<sub>định mức</sub> = 16 V'):codeForm(10,Number(item[1][2]),item[2]*1e6)
  $('#capCalc').innerHTML=panel('Đọc và đối chiếu',calc+(success?deviation('Hai số cùng đơn vị µF','C',item[3],item[2])+tolerancesEq('C',item[2],item[4],'µF')+'<p class="hint">'+(can?'Dung sai ±20% chỉ là giả thiết của ví dụ. ':'Chữ K cho biết dung sai ±10%. ')+'Đo được điện dung trong khoảng chưa đủ kết luận tụ tốt.</p>':'')+jump(3,25,'Xem cách điền Bảng 1-3'),'graph')
  if(success)offer1($('#capCalc'),3,s=>({[s+'n']:fmt(item[2],8),[s+'nU']:'µF',[s+'m']:fmt(item[3],8),[s+'mU']:'µF',[s+'mark']:item[1]}))
 }
 off.onchange=safe.onchange=ports.onchange=scale.onchange=update
 sel.onchange=connect.onchange=reset
 $('#unplug').onclick=()=>{initContacts();update()};$('#capReset').onclick=reset
 dial.oninput=paint;$('#front').onclick=()=>{dial.value=0;paint()}
 canvas.onpointerdown=e=>{pid=[e.clientX,+dial.value];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(pid){dial.value=Math.round(pid[1]+(pid[0]-e.clientX)*285/canvas.clientWidth);paint()}}
 canvas.onlostpointercapture=canvas.onpointerup=()=>{pid=null}
 reset()
 capView(canvas).then(v=>{if(closed){v?.destroy();return}viewer=v;paint()}).catch(()=>{
  if(closed)return
  canvas.hidden=true;backup.hidden=false;$('.rotateCap').hidden=true;$('#viewBadge').textContent='Ảnh dựng 3D';$('#pole').insertAdjacentText('afterend','Máy đang hiển thị góc nhìn cố định.')
 })
}
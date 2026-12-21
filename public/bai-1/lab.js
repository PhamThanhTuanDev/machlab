'use strict';
const media='bai-1/media/'
const benches=[
 ['kit','Đo R301','meter',0,13],['mau','Vòng màu','resistor',1,3],['vr','Biến trở','pot',2,11],['tu','Tụ điện','cap',3,13],['osc','Máy hiện sóng','wave',0,28],['chia','Cầu phân áp','bolt',0,0]]
const palette=['#12151b','#8b4425','#d93336','#ff7714','#f9cb10','#289363','#2869be','#8434ac','#8f9ba1','#fff','#c09539','#b7c3d3']
const colorWords=['Đen','Nâu','Đỏ','Cam','Vàng','Xanh lá','Xanh dương','Tím','Xám','Trắng','Nhũ vàng','Nhũ bạc']
const tolerances={1:1,2:2,5:.5,6:.25,7:.1,8:.05,10:5,11:10}
function bandsUI(n,p,db){
 return '<div class="bands">'+Array.from({length:n},(_,i)=>{
 const words=colorWords.map((v,j)=>[j,v]).filter(([k])=>i===n-1?k in tolerances:i===n-2?true:k<10&&(i!==0||k!==0))
 return '<div class="band" style="--band:'+palette[db[p+i]]+'">'+selectField(db,p+i,(i+1)+' · '+(i===n-1?'Dung sai':i===n-2?'Nhân':'Chữ số'),words)+'</div>'
 }).join('')+'</div>'
}
function decodeBand(n,p,d){
 const ids=Array.from({length:n},(_,i)=>+d[p+i]),exp=ids[n-2],v=+ids.slice(0,n-2).join(''),k=exp===10?.1:exp===11?.01:10**exp
 return {ids,v,k,n:v*k,t:tolerances[ids[n-1]]}
}
function displayBand(a){
 const n=a.ids.length,xpos=n===4?[154,217,280,409]:[148,204,260,316,418]
 return svg(560,155,'<defs><linearGradient id="resbody" x2="0" y2="1"><stop stop-color="#9b7d59"/><stop offset=".25" stop-color="#fff0c5"/><stop offset=".65" stop-color="#efcd92"/><stop offset="1" stop-color="#ae895f"/></linearGradient><linearGradient id="shine" x2="0" y2="1"><stop stop-color="#080e16" stop-opacity=".28"/><stop offset=".22" stop-color="white" stop-opacity=".24"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#080e16" stop-opacity=".3"/></linearGradient><clipPath id="bodymask"><path d="M98 67 Q98 20 130 20H165 Q194 29 217 29H330 Q363 29 393 20 H430 Q462 20 462 67T430 114 H393 Q364 105 330 105 H217 Q194 105 165 114 H130 Q98 114 98 67Z"/></clipPath></defs>'+line(20,67,540,67,'#91a1ab',8)+'<g clip-path="url(#bodymask)"><rect x="98" y="20" width="364" height="94" fill="url(#resbody)"/>'+a.ids.map((k,j)=>'<rect x="'+(xpos[j]-10)+'" y="19" width="20" height="96" fill="'+palette[k]+'"/>').join('')+'<rect x="98" y="20" width="364" height="94" fill="url(#shine)"/></g>'+a.ids.map((k,j)=>textSVG(xpos[j],143,j===n-1?'±'+fmt(a.t)+'%':j===n-2?'×'+fmt(a.k):k)).join(''),a.ids.map(v=>colorWords[v]).join(' · '))
}
Object.assign(sim,{kitA:'0',kitB:'0',kitRange:'2',mauA:'0',mauB:'0',mauRange:'200',bn:'4',b0:'1',b1:'0',b2:'4',b3:'10',b4:'1',vrA:'1',vrB:'3',vrRange:'20',vrR:'9,8',pos:'25',wy:'',wv:'1',wx:'',wt:'0,2',wave:'square',divU:'12',divr:'100',divs:'100',divd:'10',diva:'200'})
function setBands(d,p,n){
 const values=n===4?[1,0,4,10]:[2,2,0,1,1]
 d[p+'n']=String(n);values.forEach((v,i)=>d[p+i]=String(v))
}
let simID='kit'
function labPage(id){
 simID=benches.some(b=>b[0]===id)?id:'kit'
 const [k,title,ico,i,j]=benches.find(b=>b[0]===simID)
 const main=$('#main'),st=stationRows.find(row=>row[0]===k)
 main.innerHTML=heading('Phòng mô phỏng','<a class="btn primary" id="labReport" href="#baocao/'+(st?.[5]||{vr:2,tu:3,osc:'osc',chia:'chia'}[k]||1)+'">'+ic('edit')+'Mở báo cáo</a>')+
 labMenu(k)+
 '<div class="lab-head"><div>'+src('Mô phỏng','calc')+'<span>Bấm Ghi kết quả để đưa số mô phỏng vào phiếu.</span></div>'+(st?'<a class="link" target="_blank" href="index.html#tai-lieu/'+pdfPage(pg[st[5]]||extras[st[5]]?.[1]||6)+'">Đối chiếu giáo trình ↗</a>':k==='chia'?'':jump(i,j,'Xem hướng dẫn'))+'</div><section id="work"></section>'
 drawLab()
}
function panel(title,body,icon='lab'){return box('<h2>'+ic(icon,21)+title+'</h2>',body,'panel')}
const modeText={
 kit:['Đặt que lên bo thực hành','R301 ghi 1 kΩ. Đen vào COM, đỏ vào VΩ. Chọn thang Ω. Mỗi cụm 2 × 2 là một điểm điện, hãy thử cả trường hợp đặt hai que cùng cụm.'],
 mau:['Đọc các vòng từ trái sang phải','Ghép hai hoặc ba chữ số đầu. Vòng áp cuối là hệ số nhân, vòng cuối là dung sai. Khi khó xác định chiều, đo lại để đối chiếu.'],
 vr:['Biến trở ba chân','Giữ thân cố định. Đo hai biên trước, rồi thử hai cặp có chân 2. Kéo núm chậm và quan sát số thay đổi.'],
 osc:['Sóng trên lưới 10 × 8 ô','Đầu dò CH1 vào CAL, kẹp mốc vào GND dành cho CAL trên cùng máy. GND để lấy đường 0, sau đó chuyển chế độ theo bài. Đếm số ô dọc đỉnh–đỉnh và số ô ngang mỗi chu kỳ.'],
 chia:['Ảnh hưởng của đồng hồ','Mạch minh họa cho mục 11. Mắc vôn kế song song R₂ làm thay đổi điện trở tương đương. Giá trị thử có thể thay đổi, hãy theo mạch được giao tại lớp.']
}
function pairButtons(k){
 const vals=k==='vr'?[[1,3,'1–3'],[1,2,'1–2'],[3,2,'2–3']]:[[2,1,'Đặt đúng hai đầu']]
 return '<div class="actions">'+vals.map(([a,b,v])=>'<button class="btn pale" data-pair="'+a+b+'">'+v+'</button>').join('')+'<button class="btn" data-pair="00">Nhấc que</button></div>'
}
function leads(k){
 const pr=k==='kit'?['Nhấc','Cụm trên','Cụm dưới']:k==='mau'?['Nhấc','Chân trái','Chân phải']:['Nhấc','Chân 1','Chân 2','Chân 3']
 const ar=pr.map((x,j)=>[j,x])
 return '<div class="fields probes">'+selectField(sim,k+'A','Que đen · COM',ar)+selectField(sim,k+'B','Que đỏ · VΩ',ar)+'</div>'+pairButtons(k)
}
function dial(k){
 return '<section class="device"><div class="row"><strong>Đồng hồ số</strong><label>Thang <select aria-label="Thang đo" data-k="'+k+'Range">'+opt([['2','2 kΩ'],['20','20 kΩ'],['200','200 kΩ'],['2000','2 MΩ'],['auto','Tự động']],sim[k+'Range'])+'</select></label></div><div class="lcd" aria-live="polite" id="lcd"></div><p id="tip"></p></section>'
}
function dialUpdate(k,ohm){
 const a=+sim[k+'A'],b=+sim[k+'B'],open=!a||!b,range=sim[k+'Range'],v=a===b?0:ohm
 const scale=range==='auto'?([2,20,200,2000].find(r=>v<r*1000)??Infinity):+range
 const div=scale>=2000?1e6:1000,prec=scale===20?2:scale===200?1:3
 const over=scale!==Infinity&&+(v/div).toFixed(prec)>=scale*1000/div
 const value=open||over?'OL':scale===Infinity?fmt(v/1e6): (v/div).toFixed(prec)
 $('#lcd').innerHTML=value+'<span>'+(div===1000?'kΩ':'MΩ')+'</span>'
 $('#tip').textContent=open?'Hở que. Đặt mỗi que vào một điểm.':over?'Quá thang. Nhấc que và chọn thang lớn hơn.':a===b?'Hai que cùng một điểm điện. Hãy đổi một que.':k==='vr'?('Cặp '+Math.min(a,b)+'–'+Math.max(a,b)+(a+b===4?' · Toàn dải gần như không đổi.':' · Thử xoay núm.')):'Đã tiếp xúc cả hai chân. Đọc số kèm đơn vị.'
}
function drawLab(){
 if(stationRows.some(row=>row[0]===simID))return stationLab(simID)
 if(simID==='tu')return capLab()
 const k=simID,[name,hint]=modeText[k]
 let left='',right='',after=''
 const sub='<p class="hint">'+hint+'</p>'
 if(k==='kit'){
  left='<div class="kit"><img id="board" alt="Hai đầu đo của R301 trên bộ thực hành"><button aria-label="Đặt que vào cụm trên" data-terminal="1"></button><button aria-label="Đặt que vào cụm dưới" data-terminal="2"></button></div>'+sub+leads(k)
  right=dial(k)+'<div id="result"></div>'
 }else if(k==='mau'){
  left='<div class="actions">'+[4,5].map(n=>'<button data-count="'+n+'" class="btn '+(sim.bn==n?'primary':'')+'">'+n+' vòng</button>').join('')+'</div><div id="bandDrawing"></div>'+bandsUI(+sim.bn,'b',sim)+sub+'<div id="bandValue"></div>'
  right=dial(k)+leads(k)+'<div id="result"></div>'
 }else if(k==='vr'){
  left='<div class="pot"><img id="knob" alt="Núm biến trở"><img id="pins" alt="Các đầu que trên chân 1, 2, 3"></div><label class="knoblabel">Vị trí con chạy <b id="percent"></b><input type="range" aria-label="Góc xoay" data-k="pos" min="0" max="100" value="'+sim.pos+'"></label>'+sub+leads(k)
  right=dial(k)+ctrl(sim,'vrR','Điện trở toàn dải R₁₃','kΩ','R')+'<div id="result"></div>'
  after=panel('Quan hệ giữa ba cặp chân','<div class="grid2" id="vgraph"></div><p class="hint">Mẫu tuyến tính. x là vị trí con chạy, Rₑ là phần dư ở mỗi đầu. Với toàn dải 9,80 kΩ, hai đầu có phần dư minh họa 0,02 kΩ như tập 03. Mẫu khác dùng mô hình lý tưởng.</p>','graph')
 }else if(k==='osc'){
  left='<div class="stationSwitch"><button type="button" class="btn '+(sim.wave==='square'?'primary':'pale')+'" data-signal="cal">CAL 2 Vpp</button><button type="button" class="btn '+(sim.wave==='sin'?'primary':'pale')+'" data-signal="sin">Hình 1-30</button><a href="#lab/phat" class="link">Nối máy phát →</a></div><p class="hint" id="oscHelp"></p><div id="oscDrawing"></div>'
  right='<div id="oscForm">'+scopeForm(sim,'w')+'</div><div id="oscCheck"></div><div class="stationSwitch"><button type="button" class="btn pale" id="oscCount">Đếm ô giúp tôi</button></div><div id="result"></div>'
 }else{
  left='<div id="divDrawing"></div>'+sub+divInputs(sim,'div')
  right='<div id="result"></div>'
 }
 $('#work').innerHTML=(k==='osc'?'<div id="oscHost"></div>':'')+'<div class="bench">'+panel(k==='osc'?'Nối đầu dò CH1 vào':name,left)+panel(k==='osc'?'Đọc và tính':k==='chia'?'Điện áp trên R₂':'Kết quả đo thử',right,'meter')+'</div>'+after+(k==='kit'||k==='vr'||k==='mau'?warn('Chỉ đo Ω khi đã tách nguồn, xác nhận hết điện và loại bỏ các nhánh song song. Giữ phần nhựa của que, nhấc hai que trước khi đổi thang trên máy thật.'):'')
 labUpdate()
}
// Tín hiệu đang nối vào CH1 và cách chép vị trí núm sang phần tính.
const oscSource=()=>sim.wave==='square'?{V:2,T:.001,fn:t=>t*1000%1<.5?2:0}:{V:8,T:.001,fn:t=>4*Math.sin(2000*Math.PI*t)}
function oscForm(){
 const r=MLOsc.reading()
 Object.assign(sim,{wv:String(r.scale).replace('.',','),wvU:'V',wt:String(r.time).replace('.',','),wtU:'ms',wgain:String(r.gain)})
 $('#oscForm').innerHTML=scopeForm(sim,'w')
}
function oscBench(){
 const src=oscSource(),r=()=>MLOsc.reading(),first=!$('#oscHost .osc')
 const step=()=>{
  const bad=MLOsc.problem([0],{lock:true})||(r().a==='GND'?(r().zeros[0]?'Đường 0 đã ở giữa. Gạt CH1 sang '+(sim.wave==='square'?'AC hoặc DC':'DC')+' để xem tín hiệu.':'Vặn POSITION CH1 cho đường sáng nằm đúng vạch giữa.'):'')
  MLOsc.guide(bad||'Hình đứng yên. Đếm số ô dọc từ đáy tới đỉnh và số ô ngang của một chu kỳ.')
 }
 MLOsc.mount($('#oscHost'),{vert:0,src:0,oncal:()=>$('[data-signal=cal]').click(),onchange:k=>{
  if(['v1','time','probe','fit','preset'].includes(k)&&(parseN(sim.wv)!==r().scale||parseN(sim.wt)!==r().time||+sim.wgain!==r().gain)){sim.wy=sim.wx='';oscForm();labUpdate()}
  step()
 }}).feed([src,null])
 if(first)oscForm()
 step()
 $('#oscCount').onclick=()=>{oscForm();sim.wy=fmt(src.V/(r().scale*r().gain),4);sim.wx=fmt(src.T*1000/r().time,4);$('#oscForm').innerHTML=scopeForm(sim,'w');labUpdate()}
}
function labUpdate(){
 const k=simID,el=$('#result')
 el.querySelector('.saveReading')?.remove()
 if(k==='kit'){
  $('#board').src=media+'kit'+sim.kitA+sim.kitB+'.webp'
  dialUpdate(k,987)
  el.innerHTML=(+sim.kitA&&+sim.kitB&&sim.kitA!==sim.kitB)?compareR({n:1000,m:987,err:1.3,tol:5,lo:950,hi:1050}):warn('Chọn cụm trên rồi cụm dưới ngay trên ảnh, hoặc đặt từng que bằng danh sách.')
 }else if(k==='mau'){
  const v=decodeBand(+sim.bn,'b',sim)
  $('#bandDrawing').innerHTML=displayBand(v)
  $('#bandValue').innerHTML=bandForm(v)
  const comp=v.n===100000?98700:v.n===2200?2210:v.n*(1-v.t/250)
  dialUpdate(k,comp)
  el.innerHTML=(sim.mauA!==sim.mauB&&+sim.mauA&&+sim.mauB&&$('#lcd').textContent.indexOf('OL')<0)?compareR({n:v.n,m:comp,tol:v.t,err:errorPct(comp,v.n),lo:v.n*(1-v.t/100),hi:v.n*(1+v.t/100)}):warn('Giá trị đo thử được tạo để luyện tính sai số. Điện trở thật có thể cho số khác.')
 }else if(k==='vr'){
  const x=+sim.pos,r=qty(sim,'vrR'),min=r===9800?20:0,a=min+(r-2*min)*x/100,b=r-a,ls=+sim.vrA+ +sim.vrB
  $('#knob').src=media+'shots/k'+x+'.webp';$('#pins').src=media+'shots/p'+sim.vrA+sim.vrB+'.webp';$('#percent').textContent=x+'%'
  if(!r){$('#lcd').textContent='—';$('#tip').textContent='Nhập R₁₃ lớn hơn 0.';el.innerHTML='';$('#vgraph').innerHTML='';return}
  dialUpdate(k,ls===4?r:ls===3?a:b)
  el.innerHTML=potDiagram(a,b)+eq('Tổng hai phần · Ω','R₁₂ + R₂₃ = '+fmt(a)+' + '+fmt(b)+' = <b>'+fmt(r)+' Ω</b>')
  $('#vgraph').innerHTML=potGraph(r,x,a,b)+'<div>'+eq('Đầu 1 đến con chạy','R₁₂ = '+(min?'Rₑ + (R₁₃ − 2Rₑ) × x':'R₁₃ × x')+' = '+(min?'20 + ':'')+fmt(r-2*min)+' × '+x+'% = '+fmt(a)+' Ω')+eq('Phần còn lại','R₂₃ = R₁₃ − R₁₂ = '+fmt(r)+' − '+fmt(a)+' = '+fmt(b)+' Ω')+'</div>'
 }else if(k==='osc'){
  $('#labReport').href=sim.wave==='square'?'#baocao/cal':'#baocao/osc'
  $('#oscHelp').textContent=sim.wave==='square'?'Tín hiệu mẫu của Pintek trong giáo trình là sóng vuông 2 Vpp, 1 kHz. Ở chế độ DC, sóng nằm trọn phía trên vạch 0 V, từ 0 lên 2 V. Ở AC, sóng chia đều hai bên vạch giữa. Kiểm tra nhãn CAL và GND trên máy trước khi nối CH1.':'Hình 1-30 dùng máy phát sin 1 kHz, 8 Vpp và offset 0 V. Xác nhận chung mốc, trở tải và giới hạn đầu vào. Chỉnh thang để thấy trọn sóng.'
  oscBench()
  const o=scopeCalc(sim,'w'),t=oscSource(),near=(a,b)=>Math.abs(a/b-1)<.06
  $('#oscDrawing').innerHTML=o.V&&o.T?'<p class="hint">Hình dựng lại từ số ô bạn đếm</p>'+drawScope(o,sim.wave,true):'';el.innerHTML=scopeEq(o)
  $('#oscCheck').innerHTML=!o.V||!o.T?'<p class="hint">Thang và hệ số đầu dò lấy theo núm trên máy. Đếm ô trên màn hình rồi nhập vào đây.</p>':near(o.V,t.V)&&near(o.T,t.T)?'<p class="hint">Đúng. Số đếm khớp tín hiệu '+fmt(t.V)+' Vpp, '+fmt(1/t.T)+' Hz.</p>':warn((near(o.V,t.V)?'':'Chiều cao chưa khớp, đếm lại từ đáy tới đỉnh. ')+(near(o.T,t.T)?'':'Độ rộng chưa khớp, đếm lại một chu kỳ trọn vẹn. ')+'Kiểm tra cả VAR, PULL và hệ số đầu dò.')
 }else{
  const o=divider(sim,'div');$('#divDrawing').innerHTML=divFig(o)
  el.innerHTML=divEq(o)+deviation('Sai số dự kiến · DMM','U',o.dmm,o.theory)+deviation('Sai số dự kiến · VOM','U',o.ana,o.theory)
 }
 if(['kit','mau','vr'].includes(k)&&+sim[k+'A']&&+sim[k+'B']&&sim[k+'A']!==sim[k+'B']&&!$('#lcd').textContent.includes('OL')){
  const value=$('#lcd').firstChild.textContent.trim().replace('.',','),u=$('#lcd span').textContent
  if(k==='vr'){
   const pair=+sim.vrA+ +sim.vrB,x=+sim.pos
   if(pair!==4&&x%25)return el.insertAdjacentHTML('beforeend',warn('Đặt núm ở 0, 25, 50, 75 hoặc 100% để ghi đúng hàng.'))
   const field=pair===4?'m':(pair===3?'a':'b')+(x/25)
   offer1(el,2,s=>({[s+field]:value,[s+field+'U']:u}))
  }else{
   const b=k==='kit'?{n:1000,t:5}:decodeBand(+sim.bn,'b',sim)
   offer1(el,1,s=>({[s+'n']:fmt(b.n/1000,9),[s+'nU']:'kΩ',[s+'tol']:String(b.t),[s+'m']:value,[s+'mU']:u}))
  }
 }else if(k==='osc'){
  const o=scopeCalc(sim,'w')
  if(o.V&&o.T)copyWave1(el,o,sim.wave==='square'?'cal':'osc')
 }else if(k==='chia'){
  const o=divider(sim,'div')
  if(Number.isFinite(o.dmm)&&Number.isFinite(o.ana))offer1(el,'chia',()=>({...Object.fromEntries(Object.entries(sim).filter(([k])=>k.startsWith('div')).map(([k,v])=>['dv'+k.slice(3),String(v)])),dvm1:fmt(o.dmm,6),dvm1U:'V',dvm2:fmt(o.ana,6),dvm2U:'V'}))
 }
}
function simEdit(el){
 const k=el.dataset.k;writeInput(el,sim)
 if(simID==='vr'&&sim.vrA===sim.vrB&&+sim.vrA){sim[k==='vrA'?'vrB':'vrA']='0';drawLab();return}
 if(/^b\d$/.test(k))el.closest('.band').style.setProperty('--band',palette[el.value])
 labUpdate()
}
function simClick(el){
 const k=simID,a=el.dataset
 if(a.signal){
 Object.assign(sim,{wave:a.signal==='cal'?'square':'sin',wy:'',wx:''})
 drawLab();return
 }
 if(a.count){setBands(sim,'b',+a.count);sim.mauA=sim.mauB='0';sim.mauRange=+a.count===4?'200':'20'}
 else if(a.pair){sim[k+'A']=a.pair[0];sim[k+'B']=a.pair[1]}
 else if(a.terminal){if(sim.kitA==='0'||sim.kitB!=='0'){sim.kitA=a.terminal;sim.kitB='0'}else sim.kitB=a.terminal}
 else return
 drawLab()
}
function offer1(host,n,make,locked=null,label){
 const wrap=recordControl(host,()=>{
  const j=menu?+menu.value:locked??0,fields=make(typeof n==='number'?prefix(n,j):'')
  if(!acceptTrial(rec,fields))return
  if(typeof n==='number')pick[n]=j
  rec['comment_'+n]=trialNote(rec['comment_'+n]||'')
  if(n==='xy')rec.comment_pha=trialNote(rec.comment_pha||'')
  persist()
  return '#baocao/'+n
 },label)
 let menu
 if(typeof n==='number'){
  menu=document.createElement('select');menu.setAttribute('aria-label','Cột báo cáo')
  menu.innerHTML=opt(codeLists[n].map((v,i)=>[i,'Bảng 1-'+n+' · '+pairTitle(n,i)]),locked??pick[n])
  menu.disabled=locked!==null;menu.style.width='auto';menu.onchange=()=>pick[n]=+menu.value;wrap.prepend(menu)
 }
}
function copyWave1(el,o,k){
 offer1(el,k,()=>({[k+'x']:fmt(o.x,8),[k+'y']:fmt(o.y,8),[k+'gain']:String(o.probe),[k+'t']:fmt(o.st*1000,8),[k+'tU']:'ms',[k+'v']:fmt(o.sv,8),[k+'vU']:'V'}))
}
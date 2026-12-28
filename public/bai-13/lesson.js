'use strict'
const lesson=13,titleLesson='Khuếch đại thuật toán và ứng dụng'
const groups=['Offset 741','Đặc tuyến','Schmitt đảo','Cảm biến sáng']
const descriptions={vo:['Vo chân 6','V'],vp:['V+ chân 3','V'],vn:['V− chân 2','V'],hi:['Bão hòa dương','V'],lo:['Bão hòa âm','V'],x1:['Vi điểm 1','mV'],x2:['Vi điểm 2','mV'],y1:['Vo điểm 1','V'],y2:['Vo điểm 2','V'],up:['UTP · cạnh Vo xuống','V'],down:['LTP · cạnh Vo lên','V'],peak:['Đỉnh Vi','V']}
const supply=['Độ lớn mỗi nguồn','V',12,8,15],gain=['Av vòng hở','',200000,1000,1e6],osc={u:supply,hi:['Bão hòa dương mẫu','V',10,1,15],lo:['Bão hòa âm mẫu','V',-10,-15,-1],f:['Tần số sin','Hz',60,10,1000]}
const parts=[
 {type:'offset',g:0,pdf:51,pg:117,fig:'Hình 13-2',name:'Điện áp lệch',rows:['Nối mass hai đầu vào'],
 def:{u:supply,gain,os:['Lệch vào mẫu','mV',.5,-.01,.01],limit:['Biên ra tối đa mẫu','V',10,1,15]},
 note:'Nguồn đôi có +12 V, 0 V và −12 V. Nối chân 7 tới dương, 4 tới âm. Nối 2 và 3 về 0 V. Chân 6 để hở cho đến khi đo. Chân 1 và 5 để chỉnh offset, 8 không nối.'},
 {type:'open',g:1,pdf:52,pg:118,fig:'Hình 13-3 · 13-4',name:'Đặc tuyến vòng hở',rows:['X–Y · 741'],
 def:{...osc,amp:['Vi hiệu dụng','V',6,.01,8],gain,r5:['R5','kΩ',10,100,1e6]},
 note:'Đưa sin 6 Vrms, 60 Hz qua R5 đến chân 3, chân 2 về mass. CH1 ở chân 3, CH2 ở 6. Đo mức bão hòa bằng DC. Dùng X–Y để xem ngõ ra theo ngõ vào. Giả định ngõ vào trở kháng rất lớn, bỏ qua sụt áp trên R5.'},
 {type:'schmitt',g:2,pdf:53,pg:133,fig:'Hình 13-39 · 13-40',name:'Hai ngưỡng đảo',rows:['Sin vào chân 2'],
 def:{...osc,amp:['Vi hiệu dụng','V',3,.01,8],rg:['R3 về GND','kΩ',10,100,1e6],rf:['R4 hồi tiếp','kΩ',100,100,1e6]},
 note:'R4 nối ngõ ra về chân 3 tạo hồi tiếp dương. Sin 3 Vrms, 60 Hz vào chân 2. Đặt hai kênh DC cùng trục thời gian. Tại cạnh Vo đi xuống, đọc Vi được UTP. Tại cạnh đi lên, đọc Vi được LTP.'},
 {type:'sensor',g:3,pdf:54,pg:134,fig:'Hình 13-41',name:'Tự bật đèn khi tối',rows:['Có sáng','Che tối'],
 def:{u:['Nguồn đơn','V',12,12,12],r1:['R1 nhánh QT','kΩ',4.7,100,1e6],r2:['R2','kΩ',4.7,100,1e6],r3:['R3','kΩ',1.2,100,1e6],pot:['VR hữu hiệu','kΩ',3,0,1e4],bright:['QT sáng mẫu','kΩ',.25,10,1e6],dark:['QT tối mẫu','kΩ',10,10,1e6]},
 note:'TL082 dùng nửa A. Chân 8 nguồn dương, 4 mass. Đường từ QT sang chân 3 cắt đường về chân 2 nhưng không có chấm nối. Hai R1 cùng 4,7 kΩ được gọi R1 và RB. D2 chống xung ngược, K về +12 V. Chỉ dùng đèn 12 V cách ly.'}
].map((p,idx)=>({...p,idx}))
function constraints(p,a){return (a.limit??0)<=a.u&&(a.hi??0)<=a.u&&-(a.lo??0)<=a.u}
function metrics(p,i){return {offset:['vo'],sensor:['vp','vn'],open:['peak','lo','hi','x1','y1','x2','y2'],schmitt:['peak','up','down','hi','lo']}[p.type]}
const explain={
 offset:'Tín hiệu lý tưởng bằng nhau thì Vo bằng 0. Sai lệch rất nhỏ trong hai nhánh đầu vào có thể đẩy một op-amp vòng hở tới bão hòa.',
 open:'Khi chân 3 cao hơn chân 2, ngõ ra đi về phía dương. Khi thấp hơn, ngõ ra đi về phía âm. Khoảng tuyến tính nằm rất sát gốc.',
 schmitt:'Khi Vo đang cao, Vi phải vượt ngưỡng trên để Vo xuống thấp. Muốn Vo trở lại cao, Vi phải giảm qua ngưỡng dưới. Khoảng giữa hai ngưỡng giúp chống rung khi có nhiễu nhỏ.',
 sensor:'Tối làm điện trở QT tăng nên V+ tăng. Khi V+ lớn hơn V−, tầng ra kích T1, relay đóng COM–NO để đèn sáng. Đây là so sánh lý tưởng. Cần đối chiếu miền điện áp đầu vào và biên ra của đúng TL082 trên kit.'
}
function compute(p,a,i){
 const t=p.type,{u,hi,lo,gain}=a
 if(t==='offset'){const ideal=gain*a.os;return {vo:Math.max(-a.limit,Math.min(a.limit,ideal)),clipped:Math.abs(ideal)>=a.limit}}
 if(t==='sensor'){
  const qt=i?a.dark:a.bright,vp=u*qt/(a.r1+qt),vn=u*a.r3/(a.r2+a.pot+a.r3)
  return {vp,vn,led:vp>vn,turn:a.pot/1e4}
 }
 const peak=a.amp*Math.SQRT2,b=a.rg/(a.rg+a.rf),up=hi*b,down=lo*b
 if(t==='open')return {peak,lo,hi,x1:lo/gain*.6,x2:hi/gain*.6,y1:lo*.6,y2:hi*.6}
 return {peak,lo,hi,up,down,b,switches:peak>Math.max(up,-down)}
}
function assemble({p,d:a,i,v,put,cell,r,q}){
 put('G','GND','G',-5.65,2.65);put('V','+'+fmt(a.u)+'V','V',-5.65,-2.65)
 if(p.type==='sensor'){
  r('R1',a.r1,'V','P');cell('QT','ldr',['1','2'],['P','G'],i?'Tối':'Sáng')
  r('R2',a.r2,'V','W');cell('VR','pot',['1','2','3'],['W','X','X'],fmt(a.pot/1000)+'k')
  r('R3',a.r3,'X','G');cell('U','dip',['1','2','3','4','8'],['Y','X','P','G','V'],'TL082')
  r('RB',4700,'Y','D');cell('D1','D',['A','K'],['D','B'])
  q('T1','B','K');cell('D2','D',['A','K'],['K','V'])
  cell('K','coil',['A1','A2','COM','NO'],['V','K','LG','L'])
  cell('Đ','lamp',['1','2'],['LV','L'])
  put('L1','12~','LV',-5.65,-.85);put('L0','0~','LG',-5.65,.85)
 }else{
  put('N','−'+fmt(a.u)+'V','N',-5.65,-1.13)
  const st=p.type==='schmitt',open=p.type==='open'
  if(st||open)put('S','SIN','S',-5.65,.75)
  if(open)r('R5',a.r5,'S','P')
  if(st)r('R3',a.rg,'G','P')
  cell('U','dip',['2','3','4','6','7'],[st?'S':'G',st||open?'P':'G','N','OUT','V'],'LM741')
  if(st)r('R4',a.rf,'P','OUT')
 }
}
function plan(p,s){
 if(p.type==='offset')return [['vo','Vo offset','G','U6']]
 if(p.type==='sensor')return [['vp','V+','G','U3'],['vn','V−','G','U2']]
 return [['scope','Vi và Vo','G',p.type==='open'?'U3':'U2','OSC','G','U6']]
}
function banner(p,a,i){return p.type==='sensor'?'TL082 · nguồn đơn 12 V':'LM741 · ±'+fmt(a.u)+' V'+(a.f?' · '+fmt(a.f)+' Hz':'')}
function summary(p,a,i){
 const w=compute(p,a,i)
 if(p.type==='offset')return 'Vo mẫu '+fmtU(w.vo)+(w.clipped?' · đang bão hòa.':' · chưa bão hòa.')
 if(p.type==='sensor')return 'V+ ≈ '+fmtU(w.vp)+' · V− ≈ '+fmtU(w.vn)+' · đèn '+(w.led?'sáng':'tắt')+' theo so sánh lý tưởng.'
 if(p.type==='open')return 'Đỉnh Vi ≈ '+fmtU(w.peak)+' · Vo từ '+fmtU(w.lo)+' đến '+fmtU(w.hi)+'.'
 return 'UTP ≈ '+fmtU(w.up)+' · LTP ≈ '+fmtU(w.down)+(w.switches?' · chuyển được cả hai cạnh.':' · biên độ chưa qua đủ hai ngưỡng.')
}
function measureHint(p,i){return p.type==='sensor'?'V− ở chân 2 là tín hiệu so sánh. Đen vẫn kẹp GND, đỏ lần lượt chạm chân 3 và chân 2.':p.type==='offset'?'Đen về 0 V giữa hai nguồn. Chân 4 là −12 V, không phải GND.':'Hai kẹp mass cùng về 0 V giữa nguồn đôi. Chọn DUAL, lấy gốc GND rồi về DC. Để VAR ở CAL. Kiểm tra máy phát đang hiển thị RMS hay Vpp.'}
function extraGuide(p,a,i){
 return p.type==='sensor'?hint('Mẫu chỉ xét V+ và V−. Kiểm tra TL082 ở nguồn đơn 12 V với thầy nếu điện áp sát mass hoặc relay không đóng.'):p.type==='offset'?hint('Chân số chỉ cọc đưa ra. Xem sơ đồ nhìn từ trên ở Lý thuyết trước khi cắm IC.'):eq('Máy phát sin, offset bằng 0','V<sub>pp</sub>','2√2 V<sub>rms</sub>','2√2 × '+fmt(a.amp),fmtU(2*Math.SQRT2*a.amp))
}
function waveforms(p,a,w){
 const phase=t=>(t*a.f%1)*Math.PI*2,vi=t=>w.peak*Math.sin(phase(t))
 if(p.type==='open')return [vi,t=>Math.max(w.lo,Math.min(w.hi,a.gain*vi(t)))]
 const rising=Math.asin(Math.min(1,w.up/w.peak)),falling=Math.PI+Math.asin(Math.min(1,-w.down/w.peak))
 return [vi,t=>w.switches?(phase(t)>=rising&&phase(t)<falling?w.lo:w.hi):w.peak>w.up?w.lo:w.hi]
}
function xyPlot(p,a,w,real=[]){
 const st=p.type==='schmitt',lim=w.peak
 let pts=st?w.switches?[[-lim,w.hi],[w.up,w.hi],[w.up,w.lo],[lim,w.lo],[w.down,w.lo],[w.down,w.hi],[-lim,w.hi]]:[]:[[-lim,w.lo],[w.lo/a.gain,w.lo],[w.hi/a.gain,w.hi],[lim,w.hi]]
 return chart([[teal,pts,false],...real],st?'Vòng trễ X–Y':'Đặc tuyến X–Y','Vi (V)','Vo (V)')
}
function scopeMeter(el,p,s,a,w){
 const fns=waveforms(p,a,w),scale=s.scale*s.gain
 MLOsc.feed(fns.map(fn=>({fn,T:1/a.f})),s.live)
 const visible=j=>s.live?fns[j]:s.couple==='GND'?()=>0:null
 const st=p.type==='schmitt',blocked=st&&!w.switches
 el.innerHTML='<div class="box scopeGraph">'+graph(visible(0),scale,s.time,0,'CH1 · Vi · '+s.couple,'#ffcd5f')+graph(visible(1),s.ch2*s.gain,s.time,0,'CH2 · Vo · '+s.couple,'#72e5ec')+
 (s.live?eq('Chu kỳ sin vào','T',frac('1','f'),frac('1',fmt(a.f)),fmtU(1/a.f,'ms'))+hint(summary(p,a,0))+btn('xy','Xem X–Y','pale')+'<div id="xyView" hidden>'+xyPlot(p,a,w)+'</div>'+
 hint(st?'Đặt vạch thời gian tại chỗ Vo đổi mức, đọc độ cao của Vi tính từ 0 V. Đầu dò chưa bù ×10 cần nhân thêm 10 khi quy đổi.':'X–Y dùng CH1 ngang, CH2 dọc. Hai điểm tuyến tính ghi từ mô hình phóng đại, khó đọc trực tiếp trên thang V/ô này.'):'')+'</div>'
 if(!s.live)return
 $('#xy').onclick=()=>{const v=$('#xyView');v.hidden=!v.hidden;$('#xy').textContent=v.hidden?'Xem X–Y':'Ẩn X–Y'}
 const wave=el.querySelector('.scopeGraph')
 wave.insertAdjacentHTML('beforeend','<div class="cursorBox"><label>Đọc hai kênh tại cùng một thời điểm<input type="range" id="readX" min="0" max="10000" value="900"></label><output id="readLabel"></output></div>')
 const move=()=>{
  const f=+$('#readX').value/10000,time=f*s.time*.01
  for(const graph of wave.querySelectorAll(':scope > svg')){
   let mark=graph.querySelector('.marker')
   if(!mark){
    mark=document.createElementNS('http://www.w3.org/2000/svg','path')
    mark.setAttribute('class','marker');mark.setAttribute('stroke','#fff');mark.setAttribute('stroke-dasharray','4 3');graph.append(mark)
   }
   mark.setAttribute('d','M'+(40+500*f)+' 36v320')
  }
  $('#readLabel').textContent='t = '+fmtU(time,'ms')+' · CH1 = '+fmtU(fns[0](time))+' · CH2 = '+fmtU(fns[1](time))
 }
 $('#readX').oninput=move;move()
 if(blocked){el.insertAdjacentHTML('beforeend',hint('Chưa đủ hai lần chuyển mức. Tăng biên độ trong mô hình hoặc giảm hệ số hồi tiếp trước khi ghi.','warn'));return}
 recordControl(el,()=>{
  const fields={}
  for(const k of metrics(p,s.i)){
   const key=mark(k,s.i),u=unitOf(k)
   fields[key]=fmt(w[k]/units[u],9);fields[key+'U']=u
  }
  return transfer(fields)
 })
}
function theoryText(){
 return '<h3>LM741 · nhìn từ mặt có ký hiệu chân 1</h3><figure class="scheme"><img src="bai-13/pin.png" alt="Hình 13-1 · chân 741"><figcaption>Hình 13-1 · trang 117</figcaption></figure>'+
 list('Với vỏ DIP 8, đặt rãnh lên trên và đếm từ chân 1 bên trái theo chiều ngược kim đồng hồ. 2 là đầu vào đảo, 3 không đảo, 6 ngõ ra, 7 nguồn dương, 4 nguồn âm, 1 và 5 chỉnh offset, 8 để hở.',
 'Offset vào là điện áp vi sai nhỏ cần bù để đưa ngõ ra về 0. Offset ra là điện áp còn lại khi hai đầu vào cùng mốc. Nguyên nhân có thể do sai lệch linh kiện, dòng phân cực và nhiệt độ.',
 'Vòng hở nghĩa là chưa đưa một phần ngõ ra về để điều chỉnh sai lệch. Trong vùng tuyến tính, hệ số Av là độ biến thiên Vo chia cho độ biến thiên (V+ − V−). Ngoài vùng này có bão hòa âm và bão hòa dương.',
 'Hệ số mẫu 200 000 theo giáo trình. Mô phỏng bỏ qua tốc độ biến thiên, tải, giới hạn dòng và dải đồng pha. Mức bão hòa ±10 V khi cấp ±12 V chỉ là ví dụ. Bo đưa riêng những chân cần dùng, không mô tả vị trí chân của vỏ thật.')+
 '<p>Tra bảng chân và đặc tính ở phụ lục PDF trang 72–74 hoặc '+ti('lm741','LM741')+' · '+ti('tl082','TL082')+'. Tệp của thầy nhảy từ trang in 118 đến 133.</p>'
}
function grid(p,r,blank=false){
 const t=p.type,a=param(p,r.d),val=k=>read(r,k,0),out=(k,i=0)=>display(r,[mark(k,i),'',unitOf(k)],blank)
 const empty=blank?'':'—',calc=(x,ks,pr=5)=>Number.isFinite(x)?fmt(x,pr)+(ks.some(k=>r.origin[mark(k,0)])?' *':''):empty
 if(t==='offset')return [['Thông số','Số ghi'],['Vo offset (V)',out('vo')],['Lệch vào quy đổi (µV)',val('vo')==null||!valid(p,a)?empty:calc(val('vo')*1e6/a.gain,['vo'])]]
 if(t==='sensor')return [['Điện áp','Có sáng','Che tối'],['V+ (V)',out('vp'),out('vp',1)],['V− (V)',out('vn'),out('vn',1)],['Đèn dự kiến',...[0,1].map(i=>{let x=read(r,'vp',i),y=read(r,'vn',i);return x==null||y==null?empty:(x===y?'Sát ngưỡng':x>y?'Sáng':'Tắt')+(['vp','vn'].some(k=>r.origin[mark(k,i)])?' *':'')})]]
 if(t==='schmitt'){
  const m=valid(p,a)?a.u*a.rg/(a.rf+a.rg):null
  return [['Ngưỡng','UTP','LTP'],['Đã ghi (V)',out('up'),out('down')],['Lý thuyết (V)',fmt(m),m===null?empty:fmt(-m)],['Sai số (%)',...['up','down'].map((k,j)=>val(k)==null||!m?empty:calc(100*Math.abs(val(k)-(j?-m:m))/m,[k]))],['Vo cao / thấp (V)',out('hi'),out('lo')],['Đỉnh Vi (V)',out('peak'),'']]
 }
 const av=['x1','x2','y1','y2'].map(val)
 return [['Vùng','Âm','Khuếch đại','Dương'],['Vi (V)',val('lo')==null||!a.gain?empty:'≤ '+calc(val('lo')/a.gain,['lo'],8),'gần 0',val('hi')==null||!a.gain?empty:'≥ '+calc(val('hi')/a.gain,['hi'],8)],['Vo (V)',out('lo'),'Av × Vi',out('hi')],['Nguồn (V)',a.u==null?empty:fmt(-a.u),'0',fmt(a.u)],['% nguồn',...['lo','', 'hi'].map(k=>k&&val(k)!=null&&a.u?calc(Math.abs(val(k))*100/a.u,[k]):empty)],['Đỉnh Vi (V)',out('peak'),'',''],['Điểm','Vi (mV)','Vo (V)','Av'],['1',out('x1'),out('y1'),av.every(Number.isFinite)&&av[0]!==av[1]?calc((av[3]-av[2])/(av[1]-av[0]),['x1','x2','y1','y2']):empty],['2',out('x2'),out('y2'),'']]
}
function equations(p,r,i,a){
 const w=compute(p,a,i),n=fmt,m=k=>read(r,k,i),t=p.type
 const from=metrics(p,i).some(k=>r.origin[mark(k,i)])?hint('Phép tính ở lượt này có số tập đo *.'):''
 if(t==='offset'){
  const x=m('vo')
  return from+eq('Theo trang 117','U<sub>offset,vào</sub>',frac('<span class="ml-do">U<sub>offset,ra</sub></span>','A<sub>v</sub>'),frac(mlDo(n(x)),n(a.gain)),x==null?'Chờ Vo':n(1e6*x/a.gain,7)+' µV')+(x!==null&&Math.abs(x)>=a.limit*.98?hint('Ngõ ra gần bão hòa mẫu. Số quy đổi chỉ minh họa công thức, không xác định đáng tin cậy offset vào.','warn'):'')
 }
 if(t==='sensor'){
  const qt=i?a.dark:a.bright,bright=read(r,'vp',0),dark=read(r,'vp',1)
  let h=eq('Phân áp quang trở','V<sub>+</sub>',frac('U · <span class="ml-do">R<sub>QT</sub></span>','R₁ + <span class="ml-do">R<sub>QT</sub></span>'),frac(n(a.u)+' × '+mlDo(n(qt)),n(a.r1)+' + '+mlDo(n(qt))),fmtU(w.vp))+
   eq('Ngưỡng so sánh','V<sub>−</sub>',frac('U · R₃','R₂ + VR + R₃'),frac(n(a.u)+' × '+n(a.r3),n(a.r2)+' + '+n(a.pot)+' + '+n(a.r3)),fmtU(w.vn))
  if(m('vp')!=null&&m('vn')!=null)h+=eq('Chênh lệch đã ghi','ΔV','<span class="ml-do">V<sub>+</sub></span> − <span class="ml-do">V<sub>−</sub></span>',mlDo(n(m('vp')))+' − '+mlDo(n(m('vn'))),fmtU(m('vp')-m('vn')))
  if(bright!=null&&dark!=null){
   const mid=(bright+dark)/2
   h+=eq('Mốc thử giữa hai lần đo','V<sub>−,đặt</sub>',frac('<span class="ml-do">V<sub>+,sáng</sub></span> + <span class="ml-do">V<sub>+,tối</sub></span>','2'),frac(mlDo(n(bright))+' + '+mlDo(n(dark)),'2'),fmtU(mid))
   const low=a.u*a.r3/(a.r2+a.r3+10000),high=a.u*a.r3/(a.r2+a.r3)
   h+=hint('Núm 0–10 kΩ cho V− từ '+fmtU(low)+' đến '+fmtU(high)+'. '+(bright>=dark?'Kiểm tra lại hai lượt sáng và tối.':Math.max(low,bright)>=Math.min(high,dark)?'Không tìm được mốc trong khoảng. Kiểm tra mạch với thầy.':'Chỉnh để V+ sáng < V− < V+ tối. '+(mid>high||mid<low?'Trung điểm nằm ngoài dải núm. Chọn mốc khác trong phần giao.':'')))
  }
  return from+h
 }
 let h=from
 if(t==='schmitt'){
  const goal=w.b*a.u
  h+=eq('Theo công thức tr. 133 · R3 chia với R4','|UTP| = |LTP|',frac('R₃','R₃ + R₄')+' V<sub>CC</sub>',frac(n(a.rg),n(a.rg)+' + '+n(a.rf))+' × '+n(a.u),fmtU(goal))
  for(let k of ['up','down']){
   const ref=k==='up'?goal:-goal
   if(m(k)!=null)h+=eq('Sai số '+(k==='up'?'UTP':'LTP'),'ε',frac('|<span class="ml-do">V<sub>đo</sub></span> − V<sub>LT</sub>|','|V<sub>LT</sub>|')+' × 100%',frac('|'+mlDo(n(m(k)))+' − ('+n(ref)+')|',n(goal))+' × 100%',n(Math.abs(m(k)-ref)*100/goal)+' %')
  }
  if(m('up')!=null&&m('down')!=null)h+=eq('Bề rộng cửa trễ','ΔV','<span class="ml-do">UTP</span> − <span class="ml-do">LTP</span>',mlDo(n(m('up')))+' − ('+mlDo(n(m('down')))+')',fmtU(m('up')-m('down')))
  return h+hint('Mẫu dùng mức bão hòa thay VCC nên hai ngưỡng có thể khác giá trị lý thuyết.')
 }
 for(const k of ['lo','hi'])if(m(k)!=null)h+=eq(k==='hi'?'Bão hòa dương':'Bão hòa âm','p',frac('|<span class="ml-do">V<sub>sat</sub></span>|','|V<sub>CC</sub>|')+' × 100%',frac(mlDo(n(Math.abs(m(k)))),n(a.u))+' × 100%',n(Math.abs(m(k))*100/a.u)+' %')
 const [x,y,z,b]=['x1','x2','y1','y2'].map(m)
 if([x,y,z,b].every(Number.isFinite))h+=x===y?hint('Hai Vi trùng nhau, không thể chia cho 0.','warn'):eq('Hai điểm trong vùng khuếch đại · đổi mV sang V','A<sub>v</sub>',frac('<span class="ml-do">V<sub>o2</sub></span> − <span class="ml-do">V<sub>o1</sub></span>','<span class="ml-do">V<sub>i2</sub></span> − <span class="ml-do">V<sub>i1</sub></span>'),frac(mlDo(n(b))+' − ('+mlDo(n(z))+')',mlDo(n(y,9))+' − ('+mlDo(n(x,9))+')'),n((b-z)/(y-x)))
 else h+=hint('Ghi hai cặp (Vi, Vo) trong đoạn dốc, tránh vùng bão hòa. Trục X của bảng vùng dùng Av mẫu để ước tính biên.')
 return h
}
function plots(p,r,a){
 const w=compute(p,a,0),t=p.type,m=(k,i=0)=>read(r,k,i)
 if(t==='sensor'||t==='offset'){
  const graphs=metrics(p,0).map(k=>{
   const values=p.rows.map((row,i)=>[i+1,compute(p,a,i)[k]])
   const actual=s=>p.rows.map((row,i)=>[i+1,!!r.origin[mark(k,i)]===s?m(k,i):null])
   return chart([[teal,values],[blue,actual(false)],[amber,actual(true)]],descriptions[k][0],t==='sensor'?'1 sáng · 2 tối':'Lượt đo','V')
  })
  return chartLegend+'<div class="wave11">'+graphs.join('')+'</div>'
 }
 const st=p.type==='schmitt',full=metrics(p,0).every(k=>m(k)!=null)
 const recorded=Object.fromEntries(metrics(p,0).map(k=>[k,m(k)]))
 const sim=Object.keys(r.origin).length>0
 const validTrace=full&&recorded.peak>0&&recorded.hi>0&&recorded.lo<0&&(st?recorded.up>0&&recorded.down<0&&recorded.peak>Math.max(recorded.up,-recorded.down):recorded.x2!==recorded.x1)
 let pts=[]
 if(validTrace)pts=st?[[-m('peak'),m('hi')],[m('up'),m('hi')],[m('up'),m('lo')],[m('peak'),m('lo')],[m('down'),m('lo')],[m('down'),m('hi')],[-m('peak'),m('hi')]]:[[-m('peak'),m('lo')],[m('x1'),m('y1')],[m('x2'),m('y2')],[m('peak'),m('hi')]]
 const traces=validTrace&&st?{...recorded,switches:true}:w,fn=waveforms(p,a,traces)
 const scale=Math.max(traces.peak,traces.hi,-traces.lo)/3.5
 const h='<div class="wave11">'+graph(fn[0],scale,200/a.f,0,'Vi · sin','#ffb',true)+graph(fn[1],scale,200/a.f,0,'Vo · '+(st?'đảo có trễ':'vòng hở'),'#9bd',true)+'</div>'
 const narrow=t==='open'?chart([[teal,[[w.lo/a.gain*1e6,w.lo],[w.hi/a.gain*1e6,w.hi]]],[sim?amber:blue,[1,2].map(j=>[m('x'+j)==null?null:m('x'+j)*1e6,m('y'+j)])]],'Phóng to vùng tuyến tính','Vi (µV)','Vo (V)'):''
 return chartLegend+'<div class="wave11">'+xyPlot(p,a,w,[[sim?amber:blue,pts]])+narrow+'</div>'+h+
 '<small>'+(full&&!validTrace?'Kiểm tra dấu, hai điểm và biên độ. ':'')+(validTrace&&st?'Dạng sóng dựng lại từ ngưỡng và mức đã ghi.':'Dạng sóng minh họa theo thông số mẫu.')+' '+(sim?'Đường ghi có sử dụng số tập đo *.':'')+' Đồ thị X–Y dùng các điểm đã ghi khi đủ dữ liệu.</small>'
}
function answers(p,r){
 if(p.type==='offset')return '<p>Muốn chỉnh Vo về gần 0, kiểm tra hai ngõ vào cùng mốc rồi dùng mạch chỉnh offset theo đúng datasheet và bo của lớp. Đo lại Vo sau khi cân chỉnh.</p>'
 if(p.type==='open')return '<p>Vùng dốc thể hiện khuếch đại. Khi Vi tăng thêm mà Vo nằm ngang, đầu ra đã bão hòa. Biên ra thường chưa chạm đúng hai rail. Đọc tỉ lệ phần trăm riêng cho mỗi cực.</p>'
 if(p.type==='schmitt')return '<p>R4 kéo ngưỡng theo mức Vo hiện tại nên mạch nhớ trạng thái giữa LTP và UTP. Bão hòa không đến rail, dung sai điện trở và sai số đọc ô làm ngưỡng đo lệch so với dự báo.</p>'
 const A=read(r,'vp',0),B=read(r,'vp',1),C=read(r,'vn',0),D=read(r,'vn',1)
 return '<p>Giữ cùng vị trí núm, đo lại khi sáng và tối. Đo V+ của mỗi trường hợp, rồi kiểm tra V− có nằm giữa chúng không. Nếu đổi núm hãy đo lại cả hai lượt.</p>'+([A,B,C,D].every(Number.isFinite)?hint(A<C&&B>D?'So sánh lý tưởng cho đèn tắt lúc sáng, bật lúc tối.':'Chưa đạt điều kiện tắt khi sáng và bật khi tối. Kiểm tra ngưỡng, chân 2 và chân 3.'):'')
}

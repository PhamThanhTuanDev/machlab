'use strict'
const scales=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20]
const probeOptions=[[1,'×1 / đã bù'],[10,'×10 chưa bù']]
const select=(k,label,list,v)=>'<label>'+label+'<select id="'+k+'">'+opt(list,v)+'</select></label>'
function graph(fn,max,tdiv,offset,title,color='#65f3c9',paper=false){
 const ink=paper?'#344f63':'#d7e6ed',grid=paper?'#d5e0e7':'#294b5f',axis=paper?'#849eac':'#7099ad',c=paper?'#007865':color
 const line=(x,y,x1,y1,col)=>'<path d="M'+x+' '+y+' L'+x1+' '+y1+'" stroke="'+col+'" stroke-width="1"/>'
 const text=(x,y,str,align='start')=>'<text x="'+x+'" y="'+y+'" fill="'+ink+'" font-size="15" text-anchor="'+align+'">'+esc(str)+'</text>'
 let g='<defs><clipPath id="w'+(++graphSeq)+'"><rect x="40" y="36" width="500" height="320"/></clipPath></defs><rect width="580" height="395" fill="'+(paper?'#fafcfd':'#0b2534')+'" rx="14"/>'
 for(let i=-5;i<=5;i++)g+=line(290+50*i,36,290+50*i,356,i?grid:axis)
 for(let j=-4;j<=4;j++)g+=line(40,196+j*40,540,196+j*40,j?grid:axis)
 g+=divisions(290,196,50,40,10,8,paper?'#728b9c':'#b9d5df')
 g+=text(40,24,title)+text(540,24,'t →','end')+text(40,382,fmt(max,6)+' V/ô')+text(540,382,fmt(tdiv,5)+' ms/ô','end')
 let clipped=false
 if(fn&&max>0&&tdiv>0){
  const points=[]
  for(let j=0;j<=1000;j++){
   const u=fn(j/1000*tdiv*.01),z=offset+u/max
   if(Math.abs(z)>4.00001)clipped=true
   points.push((40+500*j/1000).toFixed(2)+','+(196-40*Math.min(28,Math.max(-28,z))).toFixed(2))
  }
  g+='<polyline clip-path="url(#w'+graphSeq+')" points="'+points.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.6" stroke-linejoin="round"/>'
  g+='<path d="M22 '+(190-40*offset)+' l14 6 -14 6z" fill="'+c+'"/>'
 }else g+=text(290,164,paper?'Chờ số thực đo':'Nguồn thử đang tắt','middle')
 return svg(580,395,g,title)+(clipped?'<p class="clip">Vượt lưới · tăng V/div hoặc dịch mốc 0.</p>':'')
}
let graphSeq=0
function scopeGuide(){
 const hints=[
 ['X–Y',64.4,29,'Để X–Y ở chế độ tắt, quan sát hai tín hiệu theo thời gian.'],
 ['CH1',9.1,64,'Đặt CH1 ở GND lấy gốc rồi chuyển DC. CH1 đo A hoặc B.'],
 ['CH2',56,63,'Đặt CH2 ở GND lấy gốc rồi chuyển DC. CH2 đo ngõ ra.'],
 ['TIME/DIV',66,61,'Chỉnh để thấy một đến ba chu kỳ. Đếm giữa hai cạnh lên liên tiếp.'],
 ['POS',40,46,'Canh hai mốc 0 ở giữa lưới. Chọn DUAL và chỉnh trigger để hình đứng yên.'],
 ['CH1 V/div',20,66,'Vặn VAR về CAL. Giảm V/div để phóng to.'],
 ['CH2 V/div',45.7,66,'Tăng V/div nếu đỉnh sóng bị cắt.'],
 ['BNC CH1',10,84,'Cáp kênh 1. Kẹp mass về GND chung.'],
 ['BNC CH2',54,84,'Cả hai kẹp mass phải về cùng GND của mạch thử.']
 ]
 const dlg=$('#popup')
 dlg.classList.add('photoDlg')
 dlg.innerHTML='<div class="spread"><h2>Nút trên máy Pintek của lớp</h2>'+btn('close','Đóng')+'</div><div class="photo"><img alt="Mặt máy hiện sóng Pintek trong ảnh phòng thực hành" src="bai-2/pintek.jpg">'+hints.map(([l,x,y],i)=>'<button aria-label="'+l+'" title="'+l+'" data-knob="'+i+'" style="left:'+x+'%;top:'+y+'%">'+(i+1)+'</button>').join('')+'</div><div id="knobHint"></div><div class="spread">'+btn('prevK','Trước')+btn('nextK','Tiếp theo','main')+'</div>'
 let index=0
 function show(i){
  index=i;const [l,x,y,tip]=hints[i]
  $('#knobHint').innerHTML='<h3>'+(i+1)+' · '+l+'</h3><p>'+tip+'</p>'
  all('[data-knob]').forEach(b=>b.classList.toggle('pick',+b.dataset.knob===i))
  $('#prevK').disabled=i===0;$('#nextK').disabled=i===hints.length-1
 }
 $('#close').onclick=()=>dlg.close();dlg.onclose=()=>dlg.classList.remove('photoDlg')
 all('[data-knob]').forEach(b=>b.onclick=()=>show(+b.dataset.knob))
 $('#prevK').onclick=()=>show(index-1);$('#nextK').onclick=()=>show(index+1)
 show(0);dlg.showModal()
}
function names11(p=part,s=state){return Object.fromEntries(Object.entries(network(p,s).pins).map(([k,v])=>[k,v[2]]))}
function samples11(p,a,which,manual){
 if(p.type==='ttl'){
  const f=a.f,hi=manual?.voh??3.55,lo=manual?.vol??.2,vi=t=>a.amp/2*(1+Math.sin(t*f*2*Math.PI))
  // Đặc tuyến TTL: Q2 dẫn trước nên Vo giảm thoải, tới khi Q4 dẫn thì Vo rơi nhanh.
  const vil=manual?.vil??1.1,gap=Math.max(.01,(manual?.vih??1.6)-vil),x0=Math.max(0,vil-gap),x1=vil+.4*gap,x2=vil+.7*gap,mid=hi-.34*(hi-lo)
  const line=(x,a,b,p,q)=>p+(q-p)*(x-a)/(b-a)
  return [vi,t=>{const x=vi(t);return x<=x0?hi:x<x1?line(x,x0,x1,hi,mid):x<x2?line(x,x1,x2,mid,lo):lo}]
 }
 const T=manual?.T??1.4*a.rt*a.c
 const shift=t=>(t/T+(which?.5:0))%1
 const hi=manual?.hi??a.u,lo=manual?.lo??.2,top=manual?.top??.7,bot=manual?.bot??.7-(a.u-.2)
 return [t=>{const x=shift(t);return x>=.5?top:bot+(top-bot)*(1-Math.exp(-x*1.4))/(1-Math.exp(-.7))},t=>{
  // Khi transistor ngắt, tụ ghép còn phải nạp qua điện trở collector nên cạnh lên bị bo tròn.
  const x=shift(t);return x<.5?lo:hi-(hi-lo)*Math.exp(-(x-.5)*1.4*a.rt/a.rl)}]
}
function setup(){
 const s=state,t=part.type,q=task(),osc=q[4]==='OSC',current=['ib','ic'].includes(q[0]),ohm=t==='lamp',l=names11()
 const mode=osc?'Máy hiện sóng · hai kênh':current?'DMM · đo dòng':ohm?'DMM · điện trở':'DMM · đo áp'
 const meter=osc?hint('Vặn núm và gạt công tắc ngay trên máy hiện sóng bên dưới. Đường 0 phải nằm ở vạch giữa trước khi bật nguồn.')+'<div class="actions">'+btn('photoGuide','Ảnh máy lớp','pale')+'</div>':'<div class="form">'+select('port','Đen COM · đỏ ở',[['','Chọn cổng'],'VΩ','mA'],s.port)+select('range','Chức năng',[['','Chọn thang'],'V DC','mA DC','Ω'],s.range)+'</div>'
 const prep=current?'Ngắt nguồn và mở đúng một dây. Cắm DMM nối tiếp qua khe hở. Đỏ phía cấp dòng, đen phía transistor. Dùng đầu vào có cầu chì, chọn thang đủ lớn theo máy. Tắt nguồn, phục hồi dây và trả que đỏ về VΩ sau khi đo.':ohm?'Tắt nguồn, chờ tụ xả, tách quang trở khỏi các nhánh khác. Đo Ω khi chiếu sáng rồi che tối.':''
 const wire=pinsOf(q).map((k,j)=>'<p class="probe '+(j<s.tips.length?'done':'')+'">'+(osc?['Mass CH1','Mũi CH1','Mass CH2','Mũi CH2'][j]:['Đen COM',current?'Đỏ mA':'Đỏ VΩ'][j])+'<b>'+l[k]+'</b></p>').join('')
 return box(mode,select('mode','Lượt đo',plan(part,s).map(v=>[v[0],v[1]]),q[0])+(prep?hint(prep,'warn')+btn('gap',s.split?'Khôi phục dây':ohm?'Tách QT để đo Ω':'Mở dây '+l[q[3]]+' → '+l[q[2]],'wide pale'):hint(osc?'Dùng DUAL, lấy gốc GND rồi chuyển DC. Hai kẹp mass cùng GND.':'Đo song song. Đọc cả dấu. VBE và VCE lấy chân E của chính transistor đó làm mốc.'))+wire+meter+
 '<label class="check confirm"><input type="checkbox" id="safe" '+(s.safe?'checked':'')+'>Đã kiểm tra cổng, thang và mốc đo.</label>'+btn('power',s.live?'Kết thúc lượt đo':ohm?'Đọc điện trở':'Bật nguồn thử','main wide')+'<div id="need" aria-live="polite"></div>')
}
function bindMeter(){
 const s=state
 for(const el of all('#mode,#port,#range,#couple,#scale,#time,#gain,#safe')){
  const key=el.id
  if(!['scale','time','gain'].includes(key))el.disabled=s.live
  el.onchange=()=>{
   if(key==='mode'){detach();s.mode=el.value;return render()}
   s[key]=key==='safe'?el.checked:['scale','time','gain'].includes(key)?+el.value:el.value
   s.msg='';monitor()
  }
 }
 if($('#gap')){$('#gap').disabled=s.live;$('#gap').onclick=()=>{s.split=!s.split;s.tips=[];s.safe=false;render()}}
 if($('#photoGuide'))$('#photoGuide').onclick=scopeGuide
 $('#power').onclick=()=>{
  if(s.live){detach();return render()}
  s.live=true;s.msg='';render();if(task()[4]==='OSC')MLOsc.show();else $('#meterView').scrollIntoView({block:'nearest'})
 }
 monitor()
}
function monitor(){
 const s=state,q=task(),t=part.type,osc=q[4]==='OSC',curr=['ib','ic'].includes(q[0]),ohm=t==='lamp',a=param(part,s.d),w=compute(part,a,s.i),l=names11(),tips=pinsOf(q)
 if(osc){MLOsc.bench($('#meterView'),{vert:2,onchange:monitor});MLOsc.read(s)}
 const next=!ready()?'Cần nối đủ dây và kiểm tra thông số.':(curr||ohm)&&!s.split?'Tách nhánh đo trước khi đặt que.':s.tips.length<tips.length?'Chọn cọc '+l[tips[s.tips.length]]+' trên bo.':osc?MLOsc.problem([0,1])||(!s.live&&!s.zero?'Gạt CH1, CH2 về GND rồi chỉnh POSITION cho hai vệt nằm ở vạch giữa.':s.couple!=='DC'?'Gạt CH1 và CH2 sang DC.':''):s.port!==(curr?'mA':'VΩ')?'Chọn cổng '+(curr?'mA':'VΩ')+'.':s.range!==(curr?'mA DC':ohm?'Ω':'V DC')?'Chọn '+(curr?'mA DC':ohm?'Ω':'V DC')+'.':''
 $('#need').innerHTML=hint(s.live?'Đang đọc số mô phỏng.':next||(!s.safe?'Xác nhận trước khi đo.':'Sẵn sàng đo.'))
 $('#power').disabled=!s.live&&(!!next||!s.safe)
 const el=$('#meterView'),z=q[0],k='r'+s.i+'_'+z,u=q[4]||'V'
 if(osc){
  const ttl=t==='ttl',fn=samples11(part,a,s.i)
  const period=ttl?1/a.f:w.T,v=s.scale*s.gain
  MLOsc.feed(fn.map(fn=>({fn,T:period})),s.live)
  el.innerHTML='<div class="box scopeGraph">'+graph(s.live?fn[0]:s.couple==='GND'?()=>0:null,v,s.time,0,'CH1 · '+(s.i?'B':'A')+' · '+s.couple,'#ffcd5f')+graph(s.live?fn[1]:s.couple==='GND'?()=>0:null,s.ch2*s.gain,s.time,0,'CH2 · '+(ttl?'OUT':s.i?'Vo₁':'Vo₂')+' · '+s.couple,'#72e5ec')+
  (s.live?eq('Một chu kỳ từ cạnh lên đến cạnh lên','T','N × Time/div',fmt(period*1000/s.time,5)+' × '+fmt(s.time),fmt(period*1000,5)+' ms')+
   hint(ttl?'Khi Vi tăng, Vo giảm thoải trước rồi mới rơi nhanh. Mẫu chuyển mức giả định. VOH = 3,55 V, VOL = 0,2 V, VIH = 1,6 V, VIL = 1,1 V. Đối chiếu bằng máy thật.':'Mỗi nhánh đảo trạng thái sau khoảng '+fmt(w.T*500,5)+' ms. Đếm N ô theo chiều ngang. Cạnh xuống của CH2 dựng đứng, cạnh lên bo tròn vì tụ nạp qua điện trở collector. Nếu còn cắm LED, mức cao đo được sẽ thấp hơn nguồn. '+(w.T*1000>s.time*10?'Tăng Time/div để đủ chu kỳ.':'')):'')+'</div>'
  if(s.live)recordControl(el,()=>{
   const prefix=s.i?'b':'a'
   const vals=ttl?{voh:'3,55',vol:'0,2',vih:'1,6',vil:'1,1'}:{[prefix+'t']:fmt(s.time,6),[prefix+'tU']:'ms',[prefix+'n']:fmt(period*1000/s.time,8),[prefix+'hi']:fmt(a.u),[prefix+'lo']:'0,2',[prefix+'top']:'0,7',[prefix+'bot']:fmt(.9-a.u)}
   if(ttl)for(const k of ['voh','vol','vih','vil'])vals[k+'U']='V'
   else for(const k of ['top','bot','hi','lo'])vals[prefix+k+'U']='V'
   return transfer(vals)
  })
  MLOsc.finish(el,s,next)
 }else{
  const unit=u,reading=w[z]/units[unit]
  el.innerHTML='<div class="display"><small>'+q[1]+' · '+(s.live?'Mô phỏng':'Chờ đo')+'</small><output>'+(s.live?fmt(reading,5)+' '+unit:'—')+'</output>'+
  (s.live?(w.q?'Q1 · '+w.q+(w.led==null?'':' · '):'')+(w.led==null?'':ohm?'Trạng thái dự kiến khi cấp lại nguồn · '+(w.led?'đèn sáng':'đèn tắt'):'LED '+(w.led?'sáng':'tắt')):'')+'</div>'
  if(s.live){
   if(gates.includes(t))el.insertAdjacentHTML('beforeend',hint('Mô hình khóa lý tưởng. Các điện áp chỉ để luyện đọc. Vị trí giữa hai khóa nối tiếp có thể trôi mức khi hở.'))
   recordControl(el,()=>{
    let fields={[k]:fmt(reading,5),[k+'U']:unit}
    if(ohm){fields['r'+s.i+'_vr']=fmt(a.pot/1000);fields['r'+s.i+'_vrU']='kΩ'}
    if(w.q)fields['r'+s.i+'_q']=w.q
    if(w.led!=null&&!ohm)fields['r'+s.i+'_led']=w.led?'Sáng':'Tắt'
    if(w.q1){fields['r'+s.i+'_q1']=w.q1;fields['r'+s.i+'_q2']=w.q2}
    return transfer(fields)
   })
  }
 }
}
function transfer(fields){
 const r=doc.items[id],d=state.d
 if(keys(part).some(k=>Math.abs(val(d,k)-val(r.d,k))>1e-12)){
  if(!confirm('Thông số mạch thử khác phiếu. Đồng bộ thông số và tính lại cả bảng?'))return
 }
 if(!acceptTrial(r.m,fields))return
 r.d={...d}
 for(const k of Object.keys(fields))if(!k.endsWith('U'))r.origin[k]='sim'
 save();return '#so/'+id
}
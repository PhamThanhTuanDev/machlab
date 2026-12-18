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
 ['CH1',9.1,64,'Đặt CH1 ở GND lấy gốc rồi chuyển DC. CH1 đo tín hiệu vào.'],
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
function setup(){
 const s=state,t=part.type,q=task(),osc=q[4]==='OSC',current=q[4]==='mA',l=names11()
 const mode=osc?'Máy hiện sóng · hai kênh':current?'DMM · đo dòng':'DMM · đo áp'
 const meter=osc?'<div class="form">'+select('couple','CH1 và CH2',['GND','DC','AC'],s.couple)+select('scale','Volt / div · V',[.1,.2,.5,1,2,5,10],s.scale)+select('time','Time / div · ms',[.05,.1,.2,.5,1,2,5,10,20,50,100,200,500],s.time)+select('gain','Hai đầu dò',probeOptions,s.gain)+'</div><div class="actions">'+btn('zero','Lấy gốc 0 V')+btn('photoGuide','Ảnh máy lớp','pale')+'</div>':'<div class="form">'+select('port','Đen COM · đỏ ở',[['','Chọn cổng'],'VΩ','mA'],s.port)+select('range','Chức năng',[['','Chọn thang'],'V DC','mA DC','Ω'],s.range)+'</div>'
 const prep=current?'Ngắt nguồn và mở đúng một dây. Cắm DMM nối tiếp qua khe hở. Dòng quy ước vào đỏ, ra đen. Không đặt thang dòng song song hai đầu nguồn. Dùng đầu vào có cầu chì, chọn thang đủ lớn theo máy. Tắt nguồn, phục hồi dây và trả que đỏ về VΩ sau khi đo.':''
 const wire=pinsOf(q).map((k,j)=>'<p class="probe '+(j<s.tips.length?'done':'')+'">'+(osc?['Mass CH1','Mũi CH1','Mass CH2','Mũi CH2'][j]:['Đen COM',current?'Đỏ mA':'Đỏ VΩ'][j])+'<b>'+l[k]+'</b></p>').join('')
 return box(mode,select('mode','Lượt đo',plan(part,s).map(v=>[v[0],v[1]]),q[0])+(prep?hint(prep,'warn')+btn('gap',s.split?'Khôi phục dây':'Mở dây '+l[q[3]]+' → '+l[q[2]],'wide pale'):hint(osc?'Dùng DUAL, lấy gốc GND rồi chuyển DC. Hai kẹp mass cùng GND.':'Đo song song. Đen ở COM, đỏ ở VΩ. Chọn V DC với giới hạn cao hơn áp dự kiến. Giữ nguyên dấu khi ghi.'))+wire+meter+
 '<label class="check confirm"><input type="checkbox" id="safe" '+(s.safe?'checked':'')+'>Đã kiểm tra cổng, thang và mốc đo.</label>'+btn('power',s.live?'Kết thúc lượt đo':'Bật nguồn thử','main wide')+'<div id="need" aria-live="polite"></div>')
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
 if($('#zero')){$('#zero').onclick=()=>{s.zero=true;monitor()};$('#photoGuide').onclick=scopeGuide}
 $('#power').onclick=()=>{
  if(s.live){detach();return render()}
  if($('#power').disabled)return
  s.live=true;s.msg='';render();$('#meterView').scrollIntoView({block:'nearest'})
 }
 monitor()
}
function monitor(){
 const s=state,q=task(),t=part.type,osc=q[4]==='OSC',curr=q[4]==='mA',a=valid(part,param(part,s.d))?param(part,s.d):param(part,defaults(part)),w=compute(part,a,s.i),l=names11(),tips=pinsOf(q)
 const next=!ready()?'Cần nối đủ dây và kiểm tra thông số.':curr&&!s.split?'Tách nhánh đo trước khi đặt que.':s.tips.length<tips.length?'Chọn cọc '+l[tips[s.tips.length]]+' trên bo.':osc?(!s.zero?'Chọn GND và lấy gốc.':s.couple!=='DC'?'Chuyển cả hai kênh sang DC.':''):s.port!==(curr?'mA':'VΩ')?'Chọn cổng '+(curr?'mA':'VΩ')+'.':s.range!==(curr?'mA DC':'V DC')?'Chọn '+(curr?'mA DC':'V DC')+'.':''
 $('#need').innerHTML=hint(s.live?'Đang đọc số mô phỏng.':next||(!s.safe?'Xác nhận trước khi đo.':'Sẵn sàng đo.'))
 $('#power').disabled=!s.live&&(!!next||!s.safe)
 const el=$('#meterView'),z=q[0],k='r'+s.i+'_'+z,u=q[4]||'V'
 if(osc){
  $('#zero').disabled=s.live||s.couple!=='GND'
  scopeMeter(el,part,s,a,w)
 }else{
  const value=fmt(w[z]/units[u],6)
  el.innerHTML='<div class="display"><small>'+q[1]+' · '+(s.live?'Mô phỏng':'Chờ đo')+'</small><output>'+(s.live?value+' '+u:'—')+'</output></div>'
  if(s.live){
   el.insertAdjacentHTML('beforeend',hint(summary(part,a,s.i))+extraGuide(part,a,s.i,true))
   recordControl(el,()=>transfer({[k]:value,[k+'U']:u}))
  }
 }
}
function transfer(fields){
 const r=doc.items[id],d=state.d
 if(!valid(part,param(part,r.d))||keys(part).some(k=>Math.abs(val(d,k)-val(r.d,k))>1e-12)){
  if(!confirm('Thông số mạch thử khác phiếu. Đồng bộ thông số và tính lại cả bảng?'))return
 }
 if(Object.keys(fields).some(k=>!k.endsWith('U')&&!r.origin[k]&&r.m[k]&&r.m[k]===fields[k]&&r.m[k+'U']===fields[k+'U'])&&!confirm('Ô này có số tự nhập trùng kết quả. Chuyển thành số mô phỏng?'))return
 if(!acceptTrial(r.m,fields))return
 r.d={...d}
 for(const k of Object.keys(fields))if(!k.endsWith('U'))r.origin[k]='sim'
 save();return '#so/'+id
}

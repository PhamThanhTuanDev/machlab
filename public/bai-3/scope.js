'use strict'
const scales=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20]
const chFor=(p,k)=>(p.dual?k==='vi2':!inputSig(k))?'CH2':'CH1'
const reqMode=k=>k.startsWith('dc')?'DC':'AC'
const probeOptions=[[1,'×1 / đã bù'],[10,'×10 chưa bù']]
const select=(k,label,list,v)=>'<label>'+label+'<select id="'+k+'">'+opt(list,v)+'</select></label>'
const waveIndex=(k)=>inputSig(k)?'vi':k.startsWith('dc')?'dc':'ac'
function graph(fn,max,tdiv,offset,title,color='#65f3c9',paper=false){
 const ink=paper?'#344f63':'#d7e6ed',grid=paper?'#d5e0e7':'#294b5f',axis=paper?'#849eac':'#7099ad',c=paper?'#007865':color
 const line=(x,y,x1,y1,col)=>'<path d="M'+x+' '+y+' L'+x1+' '+y1+'" stroke="'+col+'" stroke-width="1"/>'
 const text=(x,y,str,align='start')=>'<text x="'+x+'" y="'+y+'" fill="'+ink+'" font-size="15" text-anchor="'+align+'">'+esc(str)+'</text>'
 let g='<defs><clipPath id="w'+(++graphSeq)+'"><rect x="40" y="36" width="500" height="320"/></clipPath></defs><rect width="580" height="395" fill="'+(paper?'#fafcfd':'#0b2534')+'" rx="14"/>'
 for(let i=-5;i<=5;i++)g+=line(290+50*i,36,290+50*i,356,i?grid:axis)
 for(let j=-4;j<=4;j++)g+=line(40,196+j*40,540,196+j*40,j?grid:axis)
 g+=divisions(290,196,50,40,10,8,paper?'#798f9e':'#aac6d4')
 g+=text(40,24,title)+text(540,24,'t →','end')+text(40,382,fmt(max,6)+' V/ô')+text(540,382,fmt(tdiv,5)+' ms/ô','end')
 let clipped=false
 if(fn&&max>0&&tdiv>0){
  const points=[]
  for(let j=0;j<=1600;j++){
   const u=fn(j/1600*tdiv*.01),z=offset+u/max
   if(Math.abs(z)>4.00001)clipped=true
   points.push((40+500*j/1600).toFixed(2)+','+(196-40*Math.min(28,Math.max(-28,z))).toFixed(2))
  }
  g+='<polyline clip-path="url(#w'+graphSeq+')" points="'+points.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.6" stroke-linejoin="round"/>'
  g+='<path d="M22 '+(190-40*offset)+' l14 6 -14 6z" fill="'+c+'"/>'
 }else g+=text(290,164,paper?'Chờ số thực đo':'Nguồn thử đang tắt','middle')
 return svg(580,395,g,title)+(clipped?'<p class="clip">Vượt lưới · tăng V/div hoặc dịch mốc 0.</p>':'')
}
let graphSeq=0
function instruments(){
 const s=state,p=part,k=s.sig,dm=s.mode==='dm'
 s.msg=''
 const l=labels(),q=contacts(p,k)
 $('#work').innerHTML='<div class="layout"><div>'+boardUI()+'<div id="meterView"></div></div><div>'+
 box('Lượt đo '+(dm?'DMM':chFor(p,k))+'<span class="counter">Mô phỏng</span>','<div class="actions two">'+btn('dm','Đồng hồ DMM',dm?'pale':'')+btn('osc','Máy hiện sóng',dm?'':'pale')+'</div>'+
 select('sig','Đại lượng',signalList(p).map(b=>[b,(dm?'':chFor(p,b)+' · ')+desc[b]]),k)+
 '<div id="rounds"></div><div id="probeHint"></div><div id="settings">'+(dm?'<div class="form">'+select('jack','Đen COM · đỏ vào',[['','Chọn cổng'],['v','VΩ'],['a','mA'] ],s.jack)+select('range','Chức năng',[['','Chọn thang'],['AC','V~ · AC'],['DC','V⎓ · DC'],['A','mA DC']],s.range)+'</div>':
 '<div class="form">'+select('chan','Đầu cáp BNC',['','CH1','CH2'],s.chan)+select('coupling','Ghép kênh',['GND','DC','AC'],s.coupling)+select('y','Volt / div',scales.map(v=>[v,v<1?fmt(v*1000)+' mV':fmt(v)+' V']),s.y)+select('x','Time / div · ms',[.1,.2,.5,1,2,5,10,20],s.x)+select('gain','Hệ số đầu dò',probeOptions,s.gain)+'<label>Vị trí đường 0<input id="pos" type="range" min="-3" max="3" step=".1" value="'+s.pos+'"></label></div><div class="actions">'+btn('zero','Lấy gốc 0 V')+btn('fit','Vừa lưới')+btn('photoGuide','Ảnh máy lớp','text')+'</div>')+'</div><label class="check confirm"><input type="checkbox" id="iso" '+(s.iso?'checked':'')+'>Tôi hiểu mốc đo và điều kiện cách ly của nguồn thử.</label>'+btn('power','Bật nguồn thử','main wide'))+
 box('Điểm cần nhớ',guideMeasure(p)+hint(caution(p),'warn')+'<p>'+(dm?'Mắc DMM song song. Giữ dây đỏ ở VΩ cho cả hai lượt đo áp. Chỉ dùng số AC đầu ra để tính độ gợn khi máy hỗ trợ True RMS đo riêng thành phần AC và đủ dải tần.':'Dùng quét theo thời gian, tắt X–Y. Đưa kênh về GND, lấy gốc rồi chọn đúng chế độ. DC cho toàn bộ tín hiệu, AC bỏ mức trung bình. Chọn VAR ở CAL và điều chỉnh trigger để vệt ổn định.')+'</p>')+'</div></div>'+hint(safe,'warn')
 function detach(){s.live=false;s.tips=[];s.iso=false;s.msg='';s.zero=false}
 $('#restart').onclick=()=>{detach();instruments()}
 for(const m of ['dm','osc'])$('#'+m).onclick=()=>{detach();s.mode=m;s.coupling='GND';instruments()}
 $('#sig').onchange=e=>{detach();s.sig=e.target.value;s.coupling='GND';s.range='';s.chan='';instruments()}
 for(const el of all('#settings select,#settings input,#iso'))el.oninput=()=>{s[el.id]=el.type==='checkbox'?el.checked:['x','y','gain','pos'].includes(el.id)?+el.value:el.value;s.msg='';showMeter(el.id==='chan')}
 if(!dm){
  $('#photoGuide').onclick=scopeGuide
  $('#zero').onclick=()=>{s.zero=true;s.pos=0;$('#pos').value=0;showMeter(false)}
  $('#fit').onclick=()=>{
   const a=params(s.d,p,k.endsWith('2')?1:0),w=simulate(a),mode=waveIndex(k),peak=Math.max(...w[mode].map(Math.abs))
   s.y=scales.find(v=>v*s.gain*3.7>=peak)||20;s.x=[.1,.2,.5,1,2,5,10,20].find(v=>v>=200/a.f)||20
   $('#x').value=s.x;$('#y').value=s.y;s.pos=0;$('#pos').value=0;showMeter(false)
  }
 }
 $('#power').onclick=()=>{s.live=!s.live;s.msg='';showMeter(true);if(s.live)$('#meterView').scrollIntoView({block:'nearest'})}
 showMeter(true)
}
function attach(key){
 const s=state
 if(!ready()||s.live)return
 const q=contacts(part,s.sig)
 if(s.tips.length>=2)return
 if(key!==q[s.tips.length])s.msg='Chưa đúng điểm. '+(s.tips.length?'Hãy đặt đầu đo vào ':'Mốc của lượt này là ')+labels()[q[s.tips.length]]+'.'
 else{s.tips.push(key);s.msg=''}
 showMeter(!s.msg)
}
function showMeter(rebuild){
 const s=state,p=part,dm=s.mode==='dm',k=s.sig,mode=reqMode(k),ch=chFor(p,k),[b,r]=contacts(p,k).map(e=>labels()[e])
 const first=dm?'Que đen COM':'Kẹp mass '+ch,second=dm?'Que đỏ VΩ':'Mũi '+ch
 const next=!ready()?'Chưa lắp xong mạch.':s.tips.length<2?(s.tips.length?second+' → '+r:first+' → '+b):dm?(s.jack!=='v'?'Chọn cổng VΩ. Không đo áp bằng cổng dòng.':s.range!==mode?'Chọn V '+mode+'.':''):s.chan!==ch?'Cắm đầu dò vào '+ch+'.':!s.zero?'Chọn GND rồi bấm Lấy gốc 0 V.':s.coupling!==mode?'Chuyển '+ch+' về '+mode+'.':''
 const h=ready()?'<b>'+(s.msg||next||(!s.live?'Đã nối đúng. Xác nhận mốc đo rồi bật nguồn thử.':'Tắt nguồn thử và tháo que trước khi đổi lượt đo.'))+'</b>':'<a href="#lap/'+id+'">Lắp mạch trước →</a> hoặc '+btn('sample','Nối mẫu','text')
 $('#instructions').innerHTML='<div class="bottomboard">'+h+'</div>'
 if($('#sample'))$('#sample').onclick=()=>{s.n=tasks().length;s.rev=s.flip=false;if(!rangeOK(s.d,p))s.d=presets(p);instruments()}
 $('#probeHint').innerHTML='<p class="probe'+(s.tips.length>0?' done':'')+'">'+first+'<b>'+b+'</b></p><p class="probe'+(s.tips.length>1?' done':'')+'">'+second+'<b>'+r+'</b></p>'+hint((dm?'Chọn V '+mode:ch+' · '+mode+' · '+p.wave+' '+trace(p,k))+(k==='dc2'?' · Giữ dấu âm khi đo so với điểm giữa.':''))
 for(const el of all('#dm,#osc,#restart,#sig,#jack,#range,#iso,#chan'))el.disabled=s.live
 if(!dm){$('#zero').disabled=s.coupling!=='GND';$('#fit').disabled=!ready()}
 $('#power').disabled=!s.live&&(!!next||!s.iso);$('#power').textContent=s.live?'Tắt nguồn thử':'Bật nguồn thử'
 const a=params(s.d,p,k.endsWith('2')?1:0),w=good(a)?simulate(a):null,z=sign(k)
 if(dm){
  const v=s.live?fmt(inputSig(k)?a.v:mode==='DC'?z*w.mean:w.rms,5)+' V':'—'
  $('#meterView').innerHTML='<div class="display"><span>DMM · '+esc(s.range)+' &nbsp; '+(s.live?'ON':'OFF')+'</span><output>'+v+'</output><small>'+ (mode==='DC'?'Giá trị trung bình có dấu':inputSig(k)?'Điện áp hiệu dụng nguồn sin':'RMS phần xoay chiều, đã loại DC')+'</small></div>'
 }else{
  const values=w&&(inputSig(k)?w.vi:s.coupling==='AC'?w.ac:w.dc)
  const fn=s.coupling==='GND'?()=>0:s.live&&values?t=>z*values[Math.floor((t*a.f%1)*values.length)]:null
  const info=!s.live?'Chỉnh GND để lấy đường 0. Mũi tên chỉ mốc 0 V.':s.coupling!==mode?'Đang xem chế độ khác. Để chép hình cần '+mode+'.':inputSig(k)?'Chọn thang vừa đủ để thấy cả đỉnh trên và đỉnh dưới.':mode==='AC'?'Đọc khoảng dọc lớn nhất đến nhỏ nhất. Mô phỏng lý tưởng đã loại DC.':'Với máy có MEAN, đọc trung bình cả chu kỳ. Không lấy đỉnh làm mức DC.'
  $('#meterView').innerHTML='<div class="box scopeGraph">'+graph(fn,s.y*s.gain,s.x,s.pos,ch+' · '+s.coupling+' / '+p.wave+' '+trace(p,k),ch==='CH1'?'#ffce66':'#72e1fb')+'<p>'+info+'</p>'+(s.live&&s.coupling===mode?'<p class="meter">'+(inputSig(k)?'Vpp = '+fmt(a.v*2*Math.SQRT2)+' V · T = '+fmt(1000/a.f)+' ms':mode==='AC'?'Vpp = '+fmt(w.pp,5)+' V · RMS = '+fmt(w.rms,5)+' V':'MEAN = '+fmt(z*w.mean)+' V')+'</p>':'')+'</div>'
 }
 const readOK=s.live&&(dm||s.coupling===mode)
 if(readOK&&!s.done.includes(s.mode+k))s.done.push(s.mode+k)
 const checklist=signalList(p).filter(a=>!dm||!a.startsWith('ac'))
 $('#rounds').innerHTML='<div class="practice">'+checklist.map(a=>'<button data-round="'+a+'" class="'+(s.done.includes(s.mode+a)?'done ':'')+(a===k?'now':'')+'" '+(s.live?'disabled':'')+'>'+(s.done.includes(s.mode+a)?'✓ ':'')+(a.startsWith('vi')?'Vi':a.startsWith('dc')?'Vo DC':'Gợn')+(p.dual?(a.endsWith('2')?'₂':'₁'):'')+'</button>').join('')+'</div><small>Lượt đã tập · '+checklist.filter(a=>s.done.includes(s.mode+a)).length+'/'+checklist.length+' · tắt nguồn để đổi lượt</small>'
 for(const el of all('[data-round]'))el.onclick=()=>{$('#sig').value=el.dataset.round;$('#sig').dispatchEvent(new Event('change'))}
 if(readOK){
  const volt=inputSig(k)?2*Math.SQRT2*a.v:mode==='AC'?w.pp:z*w.mean,y=s.y*s.gain,n=volt/y
  const note=inputSig(k)?'Một chu kỳ chiếm '+fmt(1000/a.f/s.x,3)+' ô ngang. Đọc hai đỉnh đối diện rồi tính RMS.':mode==='AC'?'AC bỏ mức DC. Đọc từ đáy thấp nhất tới đỉnh cao nhất. '+(p.c?'Chỉ coi gợn gần tam giác khi tụ xả ít giữa hai lần nạp.':'Sóng chỉnh lưu không tụ không có dạng tam giác.'):'Vệt DC giữ cả phần gợn. Mốc 0 là mũi tên bên trái. '+(p.c?'Với gợn nhỏ gần tuyến tính, trung bình xấp xỉ nửa tổng mức cao nhất và thấp nhất.':'Mức trung bình là diện tích có dấu trong một chu kỳ chia thời gian chu kỳ. Không lấy nửa đỉnh.')
  if(dm)$('#meterView .display').insertAdjacentHTML('beforeend','<small> · Chỉ dùng để luyện. Ghi số trên máy thật vào Báo cáo.</small>')
  else $('#meterView .scopeGraph').insertAdjacentHTML('beforeend',eq('Đọc vệt mô phỏng · '+(mode==='DC'?'từ mốc 0 tới trung bình':'từ đáy tới đỉnh'),mode==='DC'?'V<sub>DC</sub>':'V<sub>pp</sub>','N × S × k',fmt(n,5)+' × '+fmt(s.y,5)+' × '+s.gain,fmt(volt,6)+' V')+(inputSig(k)?eq('Điện áp hiệu dụng của sóng sin','V<sub>i(rms)</sub>',frac('V<sub>pp</sub>','2√2'),frac(fmt(volt,6),'2√2'),fmt(a.v,5)+' V'):'')+hint(note))
 }
 if(readOK)recordControl($('#meterView'),()=>{
  const d=rec.rows[id],data={}
  const aVal=inputSig(k)?a.v:mode==='DC'?z*w.mean:w.rms
  if(dm){data[k+'M']=fmt(aVal,5);data[k+'MU']='V'}
  else{
   const raw=inputSig(k)?2*Math.SQRT2*a.v:mode==='AC'?w.pp:aVal
   Object.assign(data,{[k+'N']:fmt(raw/(s.y*s.gain),8),[k+'S']:fmt(s.y,6),[k+'SU']:'V',[k+'T']:fmt(s.x,5),[k+'TU']:'ms',[k+'K']:String(s.gain),[k+'R']:fmt(aVal,8),[k+'RU']:'V'})
   if(d[k+'P'].length){if(!confirm('Vệt này đã có điểm tự vẽ. Xóa các điểm đó để hiện vệt mới?'))return;data[k+'P']=[]}
  }
  const mismatch=Object.keys(s.d).some(k=>!k.endsWith('U')&&value(s.d,k)!==value(d,k))
  if(mismatch&&!confirm('Thông số nguồn hoặc linh kiện khác phiếu. Cập nhật thông số chuẩn theo mạch vừa đo và tính lại?'))return
  if(!acceptTrial(d,data))return
  if(mismatch)Object.assign(d,s.d)
  d.note=trialNote(d.note);save();return '#so/'+id
 })
 const act=$('#action a')
 if(act){
  act.innerHTML=readOK?'Ghi và xem báo cáo '+ic('next'):'Mở báo cáo '+ic('next')
  act.onclick=e=>{
   if(!readOK)return
   e.preventDefault()
   const status=$('#meterView .saveReading span')
   status.textContent=''
   $('#recordTrial').click()
   if(status.querySelector('a'))location.hash='so/'+id
  }
 }
 if(rebuild)redraw()
}
function scopeGuide(){
 const hints=[
 ['X–Y',64.4,29,'Để X–Y ở trạng thái tắt. Bài này quan sát điện áp theo thời gian.'],
 ['CH1',9.1,64,'Dùng GND lấy gốc rồi chuyển AC hoặc DC theo lượt đo.'],
 ['CH2',56,63,'Với nguồn đôi, CH2 đo Vi₂. Các mạch khác đo Vo trên CH2. Chọn DC để thấy cả mức nền. Chuyển AC để phóng to phần gợn.'],
 ['TIME/DIV',66,61,'Với 50 Hz có thể bắt đầu ở 5 ms/ô. Một chu kỳ vào dài 4 ô.'],
 ['POS',40,46,'Chỉnh đường 0 ở chế độ GND. Ghi nhớ mốc trước khi chuyển thang.'],
 ['V/div CH1',20,66,'Chọn thang dọc CH1. Dùng đúng hệ số đầu dò. Để VAR ở nấc CAL.'],
 ['V/div CH2',45.7,66,'Giảm số V/ô ở chế độ AC để nhìn rõ độ gợn nhỏ.'],
 ['BNC CH1',10,84,'Cắm cáp CH1 tại đây. Mũi và kẹp mass đặt theo từng mạch trên bo.'],
 ['BNC CH2',54,84,'Khi đo cầu, không dùng chung hai mass ở hai mốc khác nhau. Tắt nguồn, tháo cả đầu đo và kẹp mass lượt trước khi đổi mốc.'],
 ['VERT MODE',34.6,64,'Chọn kênh tương ứng. Thực hành từng lượt để tránh nối hai mốc khác nhau.']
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
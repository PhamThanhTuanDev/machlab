'use strict'
const vs=[.05,.1,.2,.5,1,2,5,10],pairOpts=[[1,'×1 / đã bù'],[10,'×10 chưa bù']]
function scope(){
 const s=state
 const select=(k,t,l)=>'<label>'+t+'<select id="'+k+'">'+opt(l,s[k])+'</select></label>'
 const ck=(k,t)=>'<label class="check"><input type="checkbox" id="'+k+'" '+(s[k]?'checked':'')+'>'+t+'</label>'
 const axis=(j,k,l)=>'<div class="chan"><h3><i class="swatch '+k+'"></i>'+l+'</h3><div class="form">'+select(j,'Ghép kênh',['AC','GND','DC'])+select(k,'V / div',vs)+select('k'+k,'Đầu dò',pairOpts)+
 '<label>POS <output id="out'+k+'"></output><input id="d'+k+'" type="range" min="-3" max="3" step="0.1" value="'+s['d'+k]+'"></label></div>'+ck('i'+k,'Đảo dấu '+k.toUpperCase()+' trên mô phỏng')+'</div>'
 $('#work').innerHTML='<div class="layout scope"><div class="leftcol">'+box('Dao động ký <span class="counter" id="scopeStatus"></span>','<div id="screen"></div><div id="scopeTip"></div><div id="snap"></div><div class="actions">'+btn('center','Đặt tâm')+btn('tune','Chọn thang vừa lưới','pale')+'<a href="#lap/'+id+'" class="btn">Kiểm tra dây</a></div>')+
 box('Cách đọc Hình 2-'+(part.fig+1),'<p>Trục ngang X nhận CH1, trục dọc Y nhận CH2. Đếm ô từ gốc đã chỉnh, sang trái hoặc xuống dưới mang dấu âm. '+(id===2?'Đầu K ở VA. Nhánh ngược nằm bên trái, nhánh thuận nằm bên phải khi chưa đảo dấu.':'Đầu A ở VA. Khi chưa đảo dấu, đoạn dẫn thuận đi lên ở bên trái.')+'</p><div id="example"></div>')+
 '</div><div>'+box('Điều khiển máy '+btn('photoGuide',ic('eye')+'Ảnh máy lớp','text'),'<div class="setup">'+(ready()?'':hint('Chưa lắp đúng hoặc thông số ngoài dải. <a href="#lap/'+id+'">Về lắp mạch →</a>','warn'))+
 ck('iso','Tôi hiểu VA là mass chung. Mô phỏng dùng nguồn AC cách ly.')+btn('power','Bật nguồn thử','wide main')+'<div class="form">'+select('mode','Chế độ',[['yt','DUAL · t'],['xy','X–Y']])+select('time','Time / div · ms',[1,2,5,10])+'</div></div>'+axis('a','x','CHA · CH1 / X')+axis('b','y','CHB · CH2 / Y')+btn('preset','Đặt hai kênh về GND','wide'))+'</div></div>'+
 hint('Theo trang 23, chọn X–Y, đưa hai kênh về GND để chỉnh gốc bằng POS, rồi chuyển cả hai sang DC. Giữ VAR ở nấc CAL. Ở X–Y, Time/div không thay đổi đặc tuyến. '+(id===2?'Trang 26 yêu cầu kéo POSITION của CHA. Trên ảnh máy lớp, CH1 ghi ALT TRIG. Chỉ đảo khi đúng máy có chức năng INV. Ghi lại dấu hiển thị. ':'')+'Các nút đảo X/Y ở đây dùng để học cách quy đổi dấu.')+hint(safeText,'warn')
 $('#photoGuide').onclick=scopeGuide
 let cursor=.25
 $('#power').onclick=()=>{if(ready()&&s.iso)s.live=!s.live;draw()}
 $('#center').onclick=()=>{s.dx=s.dy=0;$('#dx').value=$('#dy').value=0;draw()}
 $('#preset').onclick=()=>{s.a=s.b='GND';$('#a').value=$('#b').value='GND';draw()}
 $('#tune').onclick=()=>{
  for(const k of ['x','y']){
   const range=Math.max(...sweep(part,s).map(p=>Math.abs(p[k.toUpperCase()])))
   s[k]=vs.find(v=>v*s['k'+k]*(k==='x'?4.8:3.8)>=range)||10;$('#'+k).value=s[k]
  }draw()
 }
 for(let e of all('#work input,#work select'))e.oninput=()=>{
  s[e.id]=e.type==='checkbox'?e.checked:['mode','a','b'].includes(e.id)?e.value:+e.value
  if(e.id==='iso'&&!s.iso)s.live=false
  if(e.id==='dx'||e.id==='dy')s.zero=false
  draw()
 }
 function draw(){
  const xy=s.mode==='xy',gnd=s.a==='GND'&&s.b==='GND',dc=s.a==='DC'&&s.b==='DC',up=ready()&&s.live
  if(xy&&gnd&&s.dx===0&&s.dy===0)s.zero=true
  const good=xy&&dc&&s.zero&&up
  $('#outx').textContent='X · '+fmt(s.dx)+' ô';$('#outy').textContent='Y · '+fmt(s.dy)+' ô'
  $('#time').disabled=xy;$('#power').disabled=!ready()||!s.iso;$('#iso').disabled=up
  $('#power').textContent=up?'Tắt nguồn thử':'Bật nguồn thử'
  $('#center').disabled=!xy||!gnd;$('#tune').disabled=!good
  $('#scopeStatus').textContent=(xy?'X–Y':'DUAL')+' · '+(up?'ON':'OFF')
  let help=!ready()?'Nối đủ dây và kiểm tra cực linh kiện trước.':!xy?'Bước 1 · Chọn X–Y để hiển thị hai điện áp theo nhau.':!s.zero&&!gnd?'Bước 2 · Đưa CHA và CHB về GND.':gnd&&!s.zero?'Bước 3 · Dùng POS X và Y đưa chấm sáng về giao điểm giữa lưới, hoặc bấm Đặt tâm.':!dc?'Bước 4 · Chuyển cả hai cần gạt từ GND về DC.':!up?'Bước 5 · Xác nhận mốc VA rồi bật nguồn thử.':'Đã thấy đặc tuyến. Đổi V/div để quan sát đoạn gối và dùng thanh trượt bên dưới để đọc từng điểm.'
  const points=sweep(part,s)
  const vals=points.map(p=>[p.X,p.Y])
  const means=[0,1].map(j=>vals.reduce((a,v)=>a+v[j],0)/(vals.length||1))
  function div(i,j){
   const k=j?'y':'x',m=j?s.b:s.a
   return (!up||m==='GND'||!vals.length?0:(vals[i][j]-(m==='AC'?means[j]:0))*(s['i'+k]?-1:1)/s[k]/s['k'+k])
  }
  let g='<defs><clipPath id="clip"><rect x="48" y="33" width="520" height="416"/></clipPath></defs><rect width="616" height="488" fill="#0c2432" rx="18"/>'
  for(let j=-5;j<=5;j++)g+='<path d="M'+(308+j*52)+' 33v416" stroke="'+(j?'#28495a':'#74909b')+'"/>'
  for(let j=-4;j<=4;j++)g+='<path d="M48 '+(241+j*52)+'h520" stroke="'+(j?'#28495a':'#74909b')+'"/>'
  g+=divisions(308,241,52,52)
  const txt=(x,y,v,c='#c6dbdf',align='start')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="15" text-anchor="'+align+'">'+v+'</text>'
  g+=txt(48,23,'CH1   '+fmt(s.x*s.kx)+' V/ô','#ffce65')+txt(568,23,'CH2   '+fmt(s.y*s.ky)+' V/ô','#78dafe','end')+txt(48,474,xy?'X → CH1     Y ↑ CH2':'t → '+s.time+' ms/ô')+txt(568,474,'MÔ PHỎNG','', 'end').replace('fill=""','fill="#9fb9c8"')
  const xyAt=i=>[308+52*(s.dx+div(i,0)),241-52*(s.dy+div(i,1))]
  const dot=([x,y],r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const path=(ps,c)=>'<polyline points="'+ps.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.7" stroke-linejoin="round" />'
  let plot='',clipped=false
  if(xy){
   if(!up||gnd)plot=dot(xyAt(0),5,'#8bfdd2')
   else{
    const ps=points.map((p,i)=>xyAt(i))
    clipped=ps.some(([x,y])=>x<48||x>568||y<33||y>449)
    plot=path(ps,'#62f9cd')+(good?dot(xyAt(Math.round(cursor*960)),6,'#ffbd55'):'')
   }
  }else for(let j=0;j<2;j++)plot+=path(Array.from({length:1201},(_,i)=>[48+i*520/1200,241-52*(div(Math.round(i/1200*10*s.time/20*960)%960,j)+(j?s.dy:0))]),j?'#7ddaff':'#ffcd61')
  g+='<g clip-path="url(#clip)">'+plot+'</g>'
  $('#screen').innerHTML=svg(616,488,g,'Lưới 10 × 8 ô · '+help)
  $('#scopeTip').innerHTML=hint(help+(clipped?' Vệt vượt lưới. Hãy tăng V/div.':''),clipped?'warn':'')
  $('#snap').innerHTML=good?'<label>Quét một chu kỳ nguồn · xem vị trí chấm vàng<input type="range" id="cursor" min="0" max="960" value="'+Math.round(cursor*960)+'"></label><div id="pointRead"></div>':''
  function read(){
   if(!good){$('#example').innerHTML=hint('Hoàn thành các bước để xem phép tính theo chấm vàng.');return}
   const p=points[Math.round(cursor*960)]
   $('#pointRead').innerHTML='<p class="meter">X  '+fmt(div(Math.round(cursor*960),0),3)+' ô &nbsp; · &nbsp; Y  '+fmt(div(Math.round(cursor*960),1),3)+' ô</p>'
   const ix=Math.round(cursor*960),x=div(ix,0),y=div(ix,1),dest=section()
   const wrap=recordControl($('#pointRead'),()=>{
    const j=Number(menu.value)
    const props={sx:fmt(s.x),sy:fmt(s.y),ux:'V',uy:'V',kx:String(s.kx),ky:String(s.ky),ix:s.ix,iy:s.iy,r:s.r,rUnit:s.rUnit}
    const other=dest.points.some((q,i)=>i!==j&&(q.x||q.y))
    if(other&&Object.keys(props).some(k=>props[k]!==dest[k])){
     const old=k=>num(dest['s'+k])*(dest['u'+k]==='mV'?.001:1)*Number(dest['k'+k])
     if(!(old('x')>0&&old('y')>0)||res(dest)!==res(s))return msg('Điện trở hoặc thang của phiếu khác mạch. Kiểm tra phiếu trước khi thêm điểm.')
     if(!confirm('Các điểm trước dùng thang hoặc chiều khác. Quy đổi điểm vừa đo về thang của phiếu?'))return
     for(const k of ['x','y'])props['s'+k]=dest['s'+k]
     Object.keys(props).forEach(k=>delete props[k])
    }
    const row=dest.points[j]||emptyPoint(),axes=Object.keys(props).length?props:dest
    const val=k=>fmt(p[k.toUpperCase()]*(axes['i'+k]?-1:1)/(num(axes['s'+k])*(axes['u'+k]==='mV'?.001:1)*+axes['k'+k]),7)
    if(j>=80)return msg('Đã đủ 80 điểm.')
    if(!acceptTrial(row,{x:val('x'),y:val('y')}))return
    if(!dest.points[j])dest.points.push(row)
    Object.assign(dest,props);dest.note=trialNote(dest.note);save()
    if(row.type==='p')menu.value=String(dest.points.findIndex(t=>t.type==='p'&&!t.x&&!t.y)>=0?dest.points.findIndex(t=>t.type==='p'&&!t.x&&!t.y):dest.points.length)
    if(!menu.value)menu.add(new Option('Thêm điểm',String(dest.points.length),true,true))
    return '#so/'+id
   },'Ghi điểm vào báo cáo')
   const menu=document.createElement('select')
   menu.setAttribute('aria-label','Hàng đích trên báo cáo')
   menu.innerHTML=opt([...dest.points.map((t,j)=>[j,t.type==='p'?'Điểm '+(j+1):pointName(t.type)]),[dest.points.length,'Thêm điểm']],dest.points.findIndex(t=>t.type==='p'&&!t.x&&!t.y)<0?dest.points.length:dest.points.findIndex(t=>t.type==='p'&&!t.x&&!t.y))
   wrap.prepend(menu)
   wrap.querySelector('button').disabled=Math.abs(x)>5||Math.abs(y)>4
   $('#example').innerHTML=eq('Điện áp diode','V<sub>D</sub>',(sig(part)<0?'−':'')+'U<sub>CH1</sub>',(sig(part)<0?'−':'')+'('+fmt(p.X)+')',fmt(p.vd)+' V')+eq('Dòng anode → cathode','I<sub>D</sub>',frac((sig(part)>0?'−':'')+'U<sub>CH2</sub>','R'),frac((sig(part)>0?'−':'')+'('+fmt(p.Y)+')',fmt(res(s)/1000)+' kΩ'),fmt(p.i)+' mA')+'<p class="muted">Số luyện tập theo mô hình gần đúng. Cực tính đã quy về tín hiệu trước khi đảo. Số này không được ghi vào báo cáo.</p>'
  }
  if(good)$('#cursor').oninput=e=>{
   cursor=+e.target.value/960
   let dot=$('#screen circle');if(dot){let [x,y]=xyAt(+e.target.value);dot.setAttribute('cx',x);dot.setAttribute('cy',y)}read()
  }
  read()
 }
 draw()
}
function scopeGuide(){
 const hints=[
 ['X–Y',64.4,29,'Bấm X–Y để lấy CH1 làm trục ngang và CH2 làm trục dọc. Ở chế độ này không đọc thời gian trên trục X.'],
 ['CH1 · GND / DC',9.1,64,'Gạt cần kênh 1 về GND khi lấy gốc, sau đó chuyển DC để đo. Đây là công tắc chọn tín hiệu, không phải chỗ kẹp dây mass.'],
 ['CH2 · GND / DC',56,63,'Thao tác giống CH1. Còn một kênh ở GND thì chỉ thấy đường ngang, đường dọc hoặc điểm.'],
 ['POS ngang',75,29,'Đưa chấm về giữa theo chiều ngang khi đang ở X–Y. Không kéo x10 MAG. Kiểm tra ký hiệu trên đúng máy.'],
 ['POS dọc',40,46,'Chỉnh vị trí theo chiều dọc trong X–Y. Nếu điểm thay đổi khác dự kiến, kiểm tra nút POSITION của kênh đang dùng.'],
 ['CH1 · V/div',20,66,'Xoay vòng thang V/div của CH1. Đặt VAR ở nấc CAL, không kéo khuếch đại ×5. Nhập đúng V hay mV vào báo cáo.'],
 ['CH2 · V/div',45.7,66,'Thang kênh 2 cho điện áp trên R. Vệt quá cao thì tăng V/div. Từ số vôn đo được mới tính dòng.'],
 ['Cổng CH1',10,84,'Đầu cáp BNC của que đo X vào CH1. Mũi chạm 0~, kẹp mass vào VA nếu nguồn đã được xác nhận cách ly.'],
 ['Cổng CH2',54,84,'Cáp BNC của que đo Y vào CH2. Mũi chạm đầu trước R, kẹp mass cũng ở VA. Với LED, đầu trước R nằm sau D1.'],
 ['POSITION CH1',27.5,46,'Trang 26 có ghi kéo POSITION của CHA. Máy trong ảnh ghi PULL ALT TRIG ở CH1. Không coi đây là nút đảo X. Ghi hướng thật của vệt và kiểm tra với giảng viên.']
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
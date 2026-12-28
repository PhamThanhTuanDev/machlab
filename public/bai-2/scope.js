'use strict'
const vs=[.05,.1,.2,.5,1,2,5,10],pairOpts=[[1,'×1 / đã bù'],[10,'×10 chưa bù']]
function scope(){
 const s=state
 const ck=(k,t)=>'<label class="check"><input type="checkbox" id="'+k+'" '+(s[k]?'checked':'')+'>'+t+'</label>'
 $('#work').innerHTML='<div id="oscHost"></div><div class="layout scope"><div class="leftcol">'+box('Đọc từng điểm <span class="counter" id="scopeStatus"></span>','<div id="scopeTip"></div><div id="snap"></div><div class="actions"><a href="#lap/'+id+'" class="btn">Kiểm tra dây</a></div>')+
 box('Cách đọc Hình 2-'+(part.fig+1),'<p>Trục ngang X nhận CH1, trục dọc Y nhận CH2. Đếm ô từ gốc đã chỉnh, sang trái hoặc xuống dưới mang dấu âm. '+(id===2?'Đầu K ở VA. Nhánh ngược nằm bên trái, nhánh thuận nằm bên phải khi chưa đảo dấu.':'Đầu A ở VA. Khi chưa đảo dấu, đoạn dẫn thuận đi lên ở bên trái.')+'</p><div id="example"></div>')+
 '</div><div>'+box('Nguồn thử của mạch '+btn('photoGuide',ic('eye')+'Ảnh máy lớp','text'),'<div class="setup">'+(ready()?'':hint('Chưa lắp đúng hoặc thông số ngoài dải. <a href="#lap/'+id+'">Về lắp mạch →</a>','warn'))+
 ck('iso','Tôi hiểu VA là mass chung. Mô phỏng dùng nguồn AC cách ly.')+btn('power','Bật nguồn thử','wide main')+'</div>')+'</div></div>'+
 hint('Theo trang 23, chọn X–Y, đưa hai kênh về GND để chỉnh gốc bằng POSITION, rồi chuyển cả hai sang DC. Giữ VAR ở nấc CAL. Ở X–Y, Time/div không thay đổi đặc tuyến. '+(id===2?'Trang 26 yêu cầu kéo POSITION của CHA. Trên ảnh máy lớp, CH1 ghi ALT TRIG. Chỉ đảo khi đúng máy có chức năng INV. Ghi lại dấu hiển thị. ':'')+'Trên máy này, kéo núm POSITION CH2 để đảo dấu trục Y.')+hint(safeText,'warn')
 $('#photoGuide').onclick=scopeGuide
 let cursor=.25
 $('#power').onclick=()=>{if(ready()&&s.iso){s.live=!s.live;if(s.live)MLOsc.show()}draw()}
 $('#iso').onchange=e=>{s.iso=e.target.checked;if(!s.iso)s.live=false;draw()}
 MLOsc.mount($('#oscHost'),{xy:true,vert:1,src:0,onchange:draw})
 function draw(){
  const r=MLOsc.reading(),xy=r.xy
  Object.assign(s,{mode:xy?'xy':'yt',a:r.a,b:r.b,x:r.scale,y:r.ch2,kx:r.gain,ky:r.gain,dx:xy?r.hpos:r.pos[0],dy:r.pos[1],ix:false,iy:r.inv,time:r.time,zero:xy&&r.zero})
  const gnd=s.a==='GND'&&s.b==='GND',dc=s.a==='DC'&&s.b==='DC',up=ready()&&s.live
  const bad=MLOsc.problem([0,1],{xy:true,inv:true}),good=!bad&&dc&&s.zero&&up
  $('#power').disabled=!ready()||!s.iso;$('#iso').disabled=up
  $('#power').textContent=up?'Tắt nguồn thử':'Bật nguồn thử'
  $('#scopeStatus').textContent=(xy?'X–Y':'Quét theo t')+' · nguồn mạch '+(up?'ON':'OFF')
  const help=!ready()?'Nối đủ dây và kiểm tra cực linh kiện trước.':bad||(!s.zero&&!gnd?'Gạt CH1 và CH2 về GND để lấy gốc.':!s.zero?'Vặn POSITION ◄► và POSITION CH2 đưa chấm sáng về giao điểm giữa lưới.':!dc?'Gạt cả CH1 và CH2 từ GND sang DC.':!up?'Xác nhận mốc VA ở khung nguồn thử rồi bật nguồn.':'Đã thấy đặc tuyến. Đổi VOLT/DIV để quan sát đoạn gối, dùng thanh trượt bên dưới để đọc từng điểm.')
  const points=sweep(part,s)
  const probe=k=>points.length?{fn:t=>points[Math.round(t/.02*960)%960][k],T:.02}:null
  MLOsc.feed([probe('X'),probe('Y')],up)
  MLOsc.mark(good?cursor*.02:null)
  const div=(i,j)=>(j?points[i].Y:points[i].X)*(j&&s.iy?-1:1)/(j?s.y*s.ky:s.x*s.kx)
  const clipped=good&&points.some((_,i)=>Math.abs(div(i,0))>5||Math.abs(div(i,1))>4)
  const tip=help+(clipped?' Vệt vượt lưới. Hãy tăng VOLT/DIV.':'')
  MLOsc.guide(tip,{label:$('#power').textContent,disabled:$('#power').disabled,run:()=>$('#power').click()})
  $('#scopeTip').innerHTML=hint(tip,clipped?'warn':'')
  $('#snap').innerHTML=good?'<label>Quét một chu kỳ nguồn · chấm vàng chạy trên màn hình máy<input type="range" id="cursor" min="0" max="960" value="'+Math.round(cursor*960)+'"></label><div id="pointRead"></div>':''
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
   $('#example').innerHTML=eq('Điện áp diode','V<sub>D</sub>',(sig(part)<0?'−':'')+mlDo('U<sub>CH1</sub>'),(sig(part)<0?'−':'')+'('+mlDo(fmt(p.X))+')',fmt(p.vd)+' V')+eq('Dòng anode → cathode','I<sub>D</sub>',frac((sig(part)>0?'−':'')+mlDo('U<sub>CH2</sub>'),'R'),frac((sig(part)>0?'−':'')+'('+mlDo(fmt(p.Y))+')',fmt(res(s)/1000)+' kΩ'),fmt(p.i)+' mA')+'<p class="muted">Số luyện tập theo mô hình gần đúng. Cực tính đã quy về tín hiệu trước khi đảo. Số này không được ghi vào báo cáo.</p>'
  }
  if(good)$('#cursor').oninput=e=>{
   cursor=+e.target.value/960
   MLOsc.mark(cursor*.02);read()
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
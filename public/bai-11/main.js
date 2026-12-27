'use strict'
function detach(){Object.assign(state,{live:false,tips:[],sel:'',msg:'',port:'',range:'',split:false,zero:false,couple:'GND',safe:false})}
const kit=typeof KitLab==='undefined'?null:KitLab
function route(){
 detach()
 const [t,i]=location.hash.slice(1).split('/')
 page=['lap','do','so','lt'].includes(t)||t==='kit'&&kit?t:'lap'
 id=parts[+i]?+i:0;part=parts[id];state=labs[id];detach()
 $('#nav').innerHTML=[['lap','Lắp mạch 3D'],...(kit?[['kit','Nối dây trên kit']]:[]),['do','Tập đo'],['so','Báo cáo'],['lt','Lý thuyết']].map(([k,v])=>'<a href="#'+k+'/'+id+'" class="'+(k===page?'active':'')+'">'+ic(k==='lt'?'file':k)+v+'</a>').join('')
 $('#tabs').innerHTML=groups.map((v,j)=>'<a class="'+(j===part.g?'selected':'')+'" href="#'+page+'/'+(j===part.g?id:parts.findIndex(p=>p.g===j))+'"><span>0'+(j+1)+'</span>'+v+'</a>').join('')
 $('#cases').innerHTML=parts.filter(p=>p.g===part.g).map(p=>'<a href="#'+page+'/'+p.idx+'" class="'+(p===part?'active':'')+'">'+p.name+'<small>Hình '+p.fig+' · tr. '+p.pg+'</small></a>').join('')
 $('#action').innerHTML=page==='so'?btn('print','In / PDF','main'):'<a class="btn main" href="#'+(page==='lap'||page==='kit'?'do':page==='lt'?'lap':'so')+'/'+id+'">'+(page==='lap'||page==='kit'?'Tập đo':page==='lt'?'Lắp mạch':'Báo cáo')+ic('next')+'</a>'
 if($('#print'))$('#print').onclick=()=>print11(false)
 $('#source').innerHTML='<a target="_blank" href="index.html#tai-lieu/'+part.pdf+'">Trang '+part.pg+' · Tra giáo trình ↗</a> '+safetyLinks+' <a href="index.html#bai-hoc">Lộ trình</a>'
 render();window.scrollTo(0,0)
}
function figure(p){return '<figure class="scheme"><img alt="Hình '+p.fig+(p.type==='rb'?' thay bằng một điện trở RB':'')+'" src="bai-11/'+p.type+(p.type==='rb'?'.svg?v=3':'.png')+'"><figcaption>Hình '+p.fig+(p.type==='rb'?' · bản sửa, chỉ còn RB':'')+' · trang '+(p.idx===1?98:p.pg)+'</figcaption></figure>'}
function special(p){
 return (p.type==='rb'?hint('<b>Cột đầu là RB = 50 kΩ, không phải 50 Ω.</b> Nối 50 Ω thẳng từ 5 V vào chân B cho IB khoảng 86 mA, vượt mức tối đa 50 mA của 2SC1815 nên có thể hỏng. Không có sẵn 50 kΩ thì chỉnh biến trở 200 kΩ rồi đo lại bằng DMM trước khi lắp.','warn')+hint('Mạch giữ R3 = 330 Ω. β = 300 là giá trị giả định theo lớp. β của 2SC1815 khác nhau theo từng con, nên hãy tính lại từ IB và IC đo được.'):
 p.type==='sat'?hint('Hình 11-1 ghi 3,3 kΩ. Phần thực hành yêu cầu đổi điện trở nối tiếp VR thành 470 Ω rồi 1 kΩ. Hàng VR3 + R2 được hiểu là tổng điện trở vào base. Đối chiếu giá trị bo lớp.'):
 p.type==='ttl'?hint('Đề ghi sin 1 kHz, biên độ 5 V. Mô phỏng dùng 5 Vpp, lệch DC +2,5 V để minh họa 0–5 V. Trước khi nối máy phát thật, hỏi thầy về biên độ, offset và giới hạn của mạch. Hai kiểu tải đều giữ A ở 0 V.','warn'):
 p.type==='osc'?hint('Giáo trình không ghi VCC tại Hình 11-14. Mẫu dùng 5 V. Tụ 100 µF để nhìn LED đổi trạng thái, 1 µF để đo máy. Hai LED trên bo là đèn chỉ thị có mạch đệm.'):
 p.type==='lamp'?hint('Mô phỏng nguồn thấp áp 12 V. Phần đèn cách ly với mạch cảm biến, dùng tiếp điểm COM–NO. Không đấu điện lưới. Phân biệt hai số đo sáng và tối với R1, R2 cố định trên sơ đồ.','warn'):
 gates.includes(p.type)?hint('Dùng A, B ở 0 V hoặc VCC. Số hình trong PDF bị trùng, đối chiếu thêm số trang. Trạng thái LED biểu diễn logic ngõ ra cho mạch mẫu.'):hint('Ở Hình 11-2, LED và Q1 song song. Dòng qua R2 có thể chia sang LED.')) 
}
function boardUI(){
 return '<article class="boardbox box"><div class="spread toolbar"><strong id="lamp"></strong><div class="actions">'+[['top','Nhìn từ trên'],['home','3D'],['out','−'],['in','+']].map(([v,l])=>'<button data-cam="'+v+'">'+l+'</button>').join('')+'</div></div><div id="board"></div><div class="spread caption"><span id="cameraInfo">Kéo xoay · Bấm cọc hoặc nút tên chân bên dưới</span>'+btn('restart',ic('reset')+(page==='lap'?'Làm lại':'Tháo que'),'text')+'</div><div id="instructions" aria-live="polite"></div></article>'
}

function render(){
 destroyBoard?.();destroyBoard=null
 if(page==='kit'){destroyBoard=kit.render(11,id,kitHosts.rows({bare:true}));return}
 if(page==='so')return report()
 if(page==='lt'){$('#work').innerHTML=box('I–II · Chuẩn bị trước khi thực hành',theoryText())+box(part.name,figure(part)+special(part)+'<p>'+explain[part.type]+'</p>'+answers(part,doc.items[id]))+hint(warning,'warn');return}
 const s=state,p=part,meas=page==='do',net=looks(),tasks=net.wires,l=names11(),q=meas?task():tasks[s.n],to=meas?pinsOf(q)[s.tips.length]:q&&q[0],ok=ready()
 const a=param(p,s.d),good=valid(p,a)
 const guide=meas?!ok?'Cần lắp đủ dây. Có thể bấm Nối mẫu để tập đo nhanh.':s.live?'Kết thúc lượt đo trước khi đổi mạch.':to?'Chọn '+l[to]+' trên bo.':'Đã đặt đủ đầu đo.':q?(s.sel?'Tiếp tục bấm '+l[q[s.sel===q[0]?1:0]]:'Nối '+l[q[0]]+' → '+l[q[1]]):'Đã nối đủ '+tasks.length+' dây.'
 const focus=meas?[to]:q?.slice(0,2)||[]
 const side=meas?setup():box('Nối dây theo thứ tự <span class="counter">'+s.n+'/'+tasks.length+'</span>','<div class="track"><i style="width:'+s.n*100/tasks.length+'%"></i></div><ol class="steps">'+tasks.map(([a,b,desc],j)=>'<li class="'+(j<s.n?'done':j===s.n?'current':'')+'"><span>'+(j<s.n?ic('ok'):j+1)+'</span><div><b>'+l[a]+' → '+l[b]+'</b><small>'+desc+'</small></div></li>').join('')+'</ol>'+(ok?'<a class="btn main wide" href="#do/'+id+'">Đặt que đo →</a>':''))
 $('#work').innerHTML='<div class="spread turn">'+select('case11',p.type==='sat'?'Núm VR':p.type==='rb'?'Điện trở RB':p.type==='osc'?'Cặp kênh':'Trạng thái thử',rows(p).map((v,j)=>[j,v]),s.i)+'<span>'+p.name+' · '+(p.type==='ttl'&&s.i?'A = 0 V':p.type==='lamp'?'12 V · mô phỏng':fmt(a.u)+' V')+'</span></div>'+
 '<div class="layout"><div>'+boardUI()+(meas?'<div id="meterView"></div>':box('Thông số mô phỏng '+btn('resetVals','Mặc định','text'),paramsForm(p,s.d)+(!good?hint('Kiểm tra thông số. Nguồn logic 4–5 V, β 1–600, RC ≥ 330 Ω. Dùng giá trị mẫu nếu cần.','warn'):preview(p,a,s.i))))+'</div><div>'+side+box('Đối chiếu giáo trình',figure(p)+special(p)+'<p>'+explain[p.type]+'</p>')+'</div></div>'+hint(warning,'warn')
 $('#lamp').innerHTML='<i class="lamp '+(s.live?'on':'')+'"></i>'+(s.live?p.type==='lamp'?'Đo Ω · không nguồn':'Đang đo thử':'Nguồn đã tắt')
 $('#instructions').innerHTML='<div class="bottomboard"><div><b id="liveGuide">'+(s.msg||guide)+'</b><div class="actions">'+focus.filter(Boolean).map(k=>'<button data-wire="'+k+'" class="pale">'+l[k]+'</button>').join('')+'</div></div><div class="actions">'+(meas?'':btn('undo','Lùi'))+(!meas||!ok?btn('demo','Nối mẫu','pale'):'')+'</div></div>'
 for(const b of all('[data-wire]'))b.onclick=()=>place(b.dataset.wire)
 $('#case11').disabled=s.live
 $('#case11').onchange=e=>{
  detach();s.i=+e.target.value;s.mode=''
  if(p.type==='ttl')s.n=0
  render()
 }
 $('#restart').disabled=s.live
 $('#restart').onclick=()=>{detach();if(!meas)s.n=0;render()}
 if($('#demo'))$('#demo').onclick=()=>{detach();s.n=tasks.length;if(!good)s.d=defaults(p);render()}
 if($('#undo'))$('#undo').onclick=()=>{if(!s.sel&&s.n)s.n--;s.sel=s.msg='';render()}
 if($('#resetVals'))$('#resetVals').onclick=()=>{s.d=defaults(p);render()}
 destroyBoard=board()
 const step=$('.steps .current');if(step){const ol=step.parentElement;ol.scrollTop=Math.max(0,step.getBoundingClientRect().top-ol.getBoundingClientRect().top-65)}
 if(meas){bindMeter();const act=$('#action a');act.onclick=null;act.innerHTML='Mở báo cáo '+ic('next');if(s.live){act.innerHTML='Ghi và xem báo cáo '+ic('next');act.onclick=e=>{e.preventDefault();const out=$('#meterView .saveReading span');out.textContent='';$('#recordTrial').click();if(out.querySelector('a'))location.hash='so/'+id}}}
 else bindData(s.d,'params',()=>render())
}
function place(k){
 const s=state,q=looks().wires[s.n]
 if(s.live)return
 s.msg=''
 if(page==='do'){
  const next=pinsOf(task())[s.tips.length]
  if(!ready())s.msg='Nối đủ mạch trước khi đo.'
  else if(['ib','ic','qt'].includes(task()[0])&&!s.split)s.msg='Mở nhánh hoặc tách QT trước.'
  else if(k!==next)s.msg='Đặt sai cọc. Hãy thử '+names11()[next]+'.'
  else s.tips.push(k)
 }else if(q){
  if(!q.slice(0,2).includes(k))s.msg='Chưa đúng cọc. Hãy chọn hai nhãn viền xanh.'
  else if(!s.sel||s.sel===k)s.sel=s.sel?'':k
  else{s.n++;s.sel=''}
 }
 render()
}
function preview(p,a,i){
 const v=compute(p,a,i),t=p.type
 return hint('Dự kiến khi mắc đúng · '+(t==='sat'||t==='rb'?'IB '+fmt(v.ib*1e6,2)+' µA · IC '+fmt(v.ic*1e3,2)+' mA · VCE '+fmt(v.vce,3)+' V · '+v.q:t==='osc'?'T = '+fmt(v.T*1000)+' ms · f = '+fmt(v.f)+' Hz':t==='ttl'?(i?'VOUT ≈ '+fmt(v.out)+' V':'Khảo sát chuyển mức'):(t==='lamp'?'Đèn ':'LED ')+(v.led?'sáng':'tắt')))+
 (t==='osc'?'<div id="flash" class="'+(v.T<.16?'fast':'')+'"><b>LED2</b> <b>LED1</b></div><small>Đèn thay phiên theo chu kỳ mẫu. Tần số cao hiển thị sáng liên tục.</small><style>#flash{--period:'+v.T+'s}</style>':'')
}
$('#files').innerHTML=ic('file')+'Dữ liệu'
$('#files').onclick=dataDialog
window.addEventListener('hashchange',route)
window.addEventListener('beforeprint',printPage)
window.addEventListener('afterprint',()=>printAll=false)
route()
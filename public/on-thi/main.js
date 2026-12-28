'use strict'
function detach(){Object.assign(state,{live:false,tips:[],sel:'',msg:'',port:'',range:'',split:false,zero:false,couple:'GND',safe:false})}
// Trang nối dây và đo trên kit 3D của lớp.
const kit=typeof KitLab==='undefined'?null:KitLab
function route(){
 detach()
 const [t,i]=location.hash.slice(1).split('/')
 page=['lap','do','so','lt'].includes(t)||t==='kit'&&kit?t:'lap'
 id=parts[+i]?+i:0;part=parts[id];state=labs[id];detach()
 $('#nav').innerHTML=[['lap','Lắp mạch 3D'],...(kit?[['kit','Nối dây trên kit']]:[]),['do','Tập đo'],['so','Báo cáo'],['lt','Ôn đề']].map(([k,v])=>'<a href="#'+k+'/'+id+'" class="'+(k===page?'active':'')+'">'+ic(k==='lt'?'file':k)+v+'</a>').join('')
 $('h1').innerHTML='<span>Đề '+(id+1)+'</span>'+part.title
 document.title=part.name+' | MạchLab'
 $('#tabs').innerHTML=parts.map((v,j)=>'<a title="'+v.goal+'" class="'+(j===id?'selected':'')+'" href="#'+page+'/'+j+'">'+(j+1)+'</a>').join('')
 $('#cases').innerHTML='<div><strong>'+part.goal+'</strong><small>Vấn đáp 3đ · '+part.oral+'　　 '+part.points+'</small></div><div class="actions"><a class="btn" href="#lt/'+id+'">Luyện vấn đáp</a>'+(id<9?'<a class="btn" href="#'+(page==='kit'?'kit':'lap')+'/'+(id+1)+'">Đề tiếp '+ic('next')+'</a>':'')+'</div>'
 $('#action').innerHTML=page==='so'?btn('print','In / PDF','main'):'<a class="btn main" href="#'+(page==='lap'?'do':page==='lt'?'lap':'so')+'/'+id+'">'+(page==='lap'?'Tập đo':page==='lt'?'Lắp mạch':'Báo cáo')+ic('next')+'</a>'
 if($('#print'))$('#print').onclick=()=>print11(false)
 $('#source').innerHTML='<a href="BAI-'+part.related+'.html">Ôn bài nền</a> '+safetyLinks+' <a href="ON-THI.pdf">Phiếu in</a> <a href="index.html#bai-hoc">Lộ trình</a>'
 render();window.scrollTo(0,0)
}
function special(p){
 const a=param(p, page==='lap'||page==='do'?labs[p.idx].d:doc.items[p.idx].d)
 return hint(notes[p.type])+(p.type==='cnt'&&valid(p,a)?hint(resetText(a.digit+1)):'')
}
function preview(p,a,i){return hint(summary(p,a,i))+extraGuide(p,a,i)}
function rangeHelp(p){
 return 'Kiểm tra khoảng cho phép của mô hình. '+keys(p).map(k=>{let [l,u,,lo,hi]=p.def[k];return l+' '+fmtU(lo,u)+' đến '+fmtU(hi,u)}).join(' · ')
}
function boardUI(){
 return '<article class="boardbox box"><div class="spread toolbar"><strong id="lamp"></strong><div class="actions">'+[['top','Nhìn từ trên'],['home','3D'],['out','−'],['in','+']].map(([v,l])=>'<button data-cam="'+v+'">'+l+'</button>').join('')+'</div></div><div id="board"></div><div class="spread caption"><span id="cameraInfo">Kéo xoay · Bấm cọc hoặc nút tên chân bên dưới</span>'+btn('restart',ic('reset')+(page==='lap'?'Làm lại':'Tháo que'),'text')+'</div><div id="instructions" aria-live="polite"></div></article>'
}

function render(){
 destroyBoard?.();destroyBoard=null
 if(page==='kit'){destroyBoard=kit.render('thi',id,kitHosts.rows({exam:1}));return}
 if(page==='so')return report()
 if(page==='lt'){$('#work').innerHTML=box('Đọc đề và chuẩn bị',theoryText())+box(part.name,figure(part)+special(part)+'<p>'+explain[part.type]+'</p>'+answers(part,doc.items[id]))+hint(warning,'warn')+resources(part);return}
 const s=state,p=part,meas=page==='do',net=looks(),tasks=net.wires,l=names11(),q=meas?task():tasks[s.n],to=meas?pinsOf(q)[s.tips.length]:q&&q[0],ok=ready()
 const a=param(p,s.d),good=valid(p,a)
 const guide=meas?!ok?'Cần lắp đủ dây. Có thể bấm Nối mẫu để tập đo nhanh.':s.live?'Kết thúc lượt đo trước khi đổi mạch.':to?'Chọn '+l[to]+' trên bo.':'Đã đặt đủ đầu đo.':q?(s.sel?'Tiếp tục bấm '+l[q[s.sel===q[0]?1:0]]:'Nối '+l[q[0]]+' → '+l[q[1]]):'Đã nối đủ '+tasks.length+' dây.'
 const focus=meas?[to]:q?.slice(0,2)||[]
 const side=meas?setup()+hint(measureHint(p,s.i)):box('Nối dây theo thứ tự <span class="counter">'+s.n+'/'+tasks.length+'</span>','<div class="track"><i style="width:'+s.n*100/tasks.length+'%"></i></div><ol class="steps">'+tasks.map(([a,b,desc],j)=>'<li class="'+(j<s.n?'done':j===s.n?'current':'')+'"><span>'+(j<s.n?ic('ok'):j+1)+'</span><div><b>'+l[a]+' → '+l[b]+'</b><small>'+desc+'</small></div></li>').join('')+'</ol>'+(ok?'<a class="btn main wide" href="#do/'+id+'">Đặt que đo →</a>':''))
 $('#work').innerHTML='<div class="spread turn">'+select('case11','Lượt thử',rows(p).map((v,j)=>[j,v]),s.i)+'<span>'+p.name+' · '+(good?banner(p,a,s.i):'Sửa thông số')+'</span></div>'+
 '<div class="layout"><div>'+boardUI()+(meas?'<div id="meterView"></div>':box('Thông số mô phỏng '+btn('resetVals','Mặc định','text'),paramsForm(p,s.d)+(!good?hint(rangeHelp(p),'warn'):preview(p,a,s.i))))+'</div><div>'+side+box('Sơ đồ để tập vẽ',figure(p)+special(p)+'<p>'+explain[p.type]+'</p>')+'</div></div>'+hint(warning,'warn')
 $('#lamp').innerHTML='<i class="lamp '+(s.live?'on':'')+'"></i>'+(s.live?'Đang đo thử':ok&&!meas?'Đã nối đủ · xem trước mô phỏng':'Nguồn đã tắt')
 $('#instructions').innerHTML='<div class="bottomboard"><div><b id="liveGuide">'+(s.msg||guide)+'</b><div class="actions">'+focus.filter(Boolean).map(k=>'<button data-wire="'+k+'" class="pale">'+l[k]+'</button>').join('')+'</div></div><div class="actions">'+(meas?'':btn('undo','Lùi'))+(!meas||!ok?btn('demo','Nối mẫu','pale'):'')+'</div></div>'
 for(const b of all('[data-wire]'))b.onclick=()=>place(b.dataset.wire)
 $('#case11').disabled=s.live
 
 $('#case11').onchange=e=>{
  detach();chooseRow(p,s,+e.target.value)
  render()
 }
 $('#restart').disabled=s.live
 $('#restart').onclick=()=>{detach();if(!meas)s.n=0;render()}
 if($('#demo'))$('#demo').onclick=()=>{detach();if(!good)s.d=defaults(p);s.n=looks().wires.length;setupRanges(p,s);render()}
 if($('#undo'))$('#undo').onclick=()=>{if(!s.sel&&s.n)s.n--;s.sel=s.msg='';render()}
 if($('#resetVals'))$('#resetVals').onclick=()=>{s.d=defaults(p);if(p.type==='cnt')s.n=0;setupRanges(p,s);render()}
 destroyBoard=board()
 const step=$('.steps .current');if(step){const ol=step.parentElement;ol.scrollTop=Math.max(0,step.getBoundingClientRect().top-ol.getBoundingClientRect().top-65)}
 if(meas){bindMeter();const act=$('#action a');act.onclick=null;act.innerHTML='Mở báo cáo '+ic('next');if(s.live&&$('#recordTrial')){act.innerHTML='Ghi và xem báo cáo '+ic('next');act.onclick=e=>{e.preventDefault();const out=$('#meterView .saveReading span');out.textContent='';$('#recordTrial').click();if(out.querySelector('a'))location.hash='so/'+id}}}
 else {
  bindData(s.d,'params',k=>{s.sel='';if(k==='digit')s.n=0;setupRanges(p,s);render()})
  if(good&&typeof trialPlot==='function')trialPlot(p,a,s)
 }
}
function place(k){
 const s=state,q=looks().wires[s.n]
 if(s.live)return
 s.msg=''
 if(page==='do'){
  const next=pinsOf(task())[s.tips.length]
  if(!ready())s.msg='Nối đủ mạch trước khi đo.'
  else if(task()[4]==='mA'&&!s.split)s.msg='Ngắt nguồn và chọn Mở dây trước.'
  else if(!next)return
  else if(k!==next)s.msg='Đặt sai cọc. Hãy thử '+names11()[next]+'.'
  else s.tips.push(k)
 }else if(q){
  if(!q.slice(0,2).includes(k))s.msg='Chưa đúng cọc. Hãy chọn hai nhãn viền xanh.'
  else if(!s.sel||s.sel===k)s.sel=s.sel?'':k
  else{s.n++;s.sel=''}
 }
 render()
}

function trialPlot(p,a,s){
 const w=compute(p,a,s.i)
 const host=$('.layout>div:first-child')
 const special=p.type==='cnt'
 const r=doc.items[id]
 let extra='',high=1e7
 if(p.type==='half'){
  let low=1
  for(let j=0;j<32;j++){
   const mid=(low+high)/2
   if(halfWave({...a,r:mid}).rip>.2)low=mid;else high=mid
  }
  if(high>=100&&high<1e6)extra=btn('suggest','Thử RL = '+fmt(high,1)+' Ω','pale')+hint('Tải đề xuất từ mô hình nạp xả để r gần 20%. Đây là số thử trên máy. Kiểm tra công suất điện trở và dòng nguồn trước khi chọn linh kiện thật.')
 }
 if(special)extra='<div class="bits">'+[3,2,1,0].map(j=>'<span class="'+(w.count&(1<<j)?'bright':'')+'">'+bits[j].toUpperCase()+'</span>').join('')+'</div><div class="actions">'+btn('rst','Về 0')+btn('step','Thêm một xung','pale')+'</div>'
 if(p.type==='osc')extra='<div id="flash" class="'+(w.T<.4?'fast':'')+'"><b>L1</b><b>L2</b></div><style>#flash{--period:'+w.T+'s}</style><p>Chỉ thị minh họa. Ở tần số cao mắt thấy hai đèn gần như sáng liên tục.</p>'
 host.insertAdjacentHTML('beforeend',box('Kiểm tra trước khi đo',extra+hint(correction(p))+btn('useConfig','Dùng thông số này trong phiếu','pale')))
 if($('#suggest'))$('#suggest').onclick=()=>{s.d.r=fmt(high,1);s.d.rU='Ω';render()}
 $('#useConfig').onclick=()=>{
  if(Object.keys(r.m).some(k=>/^r[0-9]+_/.test(k))&&!confirm('Giữ số đã ghi và tính lại với thông số này?'))return
  r.d={...s.d};remember(p,r,s.i);save();msg('Đã chuyển thông số. Các ô đo được giữ riêng.')
 }
 if(special){
  const go=i=>{$('#case11').value=i;$('#case11').dispatchEvent(new Event('change'))}
  $('#rst').onclick=()=>go(0);$('#step').onclick=()=>go(s.i===10?0:s.i+1)
 }
}
for(const p of parts){
 const r=doc.items[p.idx],s=labs[p.idx]
 if(pairRows(p)){r.d=rowConfig(p,r,0);s.d={...r.d}}
 setupRanges(p,s)
}
$('#files').innerHTML=ic('file')+'Dữ liệu'
$('#files').onclick=dataDialog
window.addEventListener('hashchange',route)
window.addEventListener('beforeprint',printPage)
window.addEventListener('afterprint',()=>printAll=false)
route()

function resources(p){
 const options=[['https://www.bcebhagalpur.ac.in/wp-content/uploads/2020/03/Analog-Electronic-Circuits-Lab.pdf#page=17','Chỉnh lưu và lọc'],['https://www.ti.com/lit/ds/symlink/lm317.pdf','TI LM317'],['https://www.ti.com/lit/ds/symlink/lm741.pdf','TI LM741'],['https://www.ti.com/lit/ds/symlink/sn74ls90.pdf','TI 74LS90'],['https://www.ti.com/lit/ds/symlink/tl082.pdf','TI TL082']]
 return box('Tra cứu',hint('Sơ đồ, giá trị linh kiện, điều kiện đo và câu hỏi ôn là phương án luyện tập. Đề gốc nêu mục tiêu và điểm số. Xác nhận chân, mốc nối đất và định mức với giảng viên trước khi thử.')+'<div class="actions">'+options.map(([url,label])=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+' ↗</a>').join(' ')+'</div>')
}


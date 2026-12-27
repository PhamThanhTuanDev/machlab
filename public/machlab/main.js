'use strict'
function detach(){Object.assign(state,{live:false,tips:[],sel:'',msg:'',port:'',range:'',split:false,zero:false,couple:'GND',safe:false})}
// Trang nối dây và đo trên kit 3D của lớp.
const kit=typeof KitLab==='undefined'?null:KitLab
const pageFor=p=>page==='kit'&&!kit.fits(lesson,p.idx)?'lap':page
function route(){
 detach()
 const [t,i]=location.hash.slice(1).split('/')
 page=['lap','do','so','lt'].includes(t)||t==='kit'&&kit?t:'lap'
 id=parts[+i]?+i:0;if(page==='kit')id=+kit.home(lesson,id);part=parts[id];state=labs[id];detach()
 $('#nav').innerHTML=[['lap','Lắp mạch 3D'],...(kit?[['kit','Nối dây trên kit']]:[]),['do','Tập đo'],['so','Báo cáo'],['lt','Lý thuyết']].map(([k,v])=>'<a href="#'+k+'/'+(k==='kit'?kit.home(lesson,id):id)+'" class="'+(k===page?'active':'')+'">'+ic(k==='lt'?'file':k)+v+'</a>').join('')
 $('#tabs').innerHTML=groups.map((v,j)=>'<a class="'+(j===part.g?'selected':'')+'" href="#'+pageFor(j===part.g?part:parts.find(p=>p.g===j))+'/'+(j===part.g?id:parts.findIndex(p=>p.g===j))+'"><span>0'+(j+1)+'</span>'+v+'</a>').join('')
 $('#cases').innerHTML=parts.filter(p=>p.g===part.g).map(p=>'<a href="#'+pageFor(p)+'/'+p.idx+'" class="'+(p===part?'active':'')+'">'+p.name+'<small>'+p.fig+' · tr. '+p.pg+'</small></a>').join('')
 $('#action').innerHTML=page==='so'?btn('print','In / PDF','main'):'<a class="btn main" href="#'+(page==='lap'||page==='kit'?'do':page==='lt'?'lap':'so')+'/'+id+'">'+(page==='lap'||page==='kit'?'Tập đo':page==='lt'?'Lắp mạch':'Báo cáo')+ic('next')+'</a>'
 if($('#print'))$('#print').onclick=()=>print11(false)
 $('#source').innerHTML='<a target="_blank" href="index.html#tai-lieu/'+part.pdf+'">Trang '+part.pg+' · Tra giáo trình ↗</a> '+safetyLinks+' <a href="index.html#bai-hoc">Lộ trình</a>'
 render();window.scrollTo(0,0)
}
function figure(p){return '<figure class="scheme"><a href="bai-'+lesson+'/'+p.type+'.png" target="_blank" rel="noopener"><img alt="Sơ đồ '+p.fig+'" src="bai-'+lesson+'/'+p.type+'.png"></a><figcaption>'+p.fig+' · chạm để phóng to</figcaption></figure>'}
function special(p){return hint(p.note)}
function preview(p,a,i){return hint(summary(p,a,i))+extraGuide(p,a,i)}
function rangeHelp(p){
 return 'Kiểm tra khoảng cho phép của mô hình. '+keys(p).map(k=>{let [l,u,,lo,hi]=p.def[k];return l+' '+fmtU(lo,u)+' đến '+fmtU(hi,u)}).join(' · ')
}
function boardUI(){
 return '<article class="boardbox box"><div class="spread toolbar"><strong id="lamp"></strong><div class="actions">'+[['top','Nhìn từ trên'],['home','3D'],['out','−'],['in','+']].map(([v,l])=>'<button data-cam="'+v+'">'+l+'</button>').join('')+'</div></div><div id="board"></div><div class="spread caption"><span id="cameraInfo">Kéo xoay · Bấm cọc hoặc nút tên chân bên dưới</span>'+btn('restart',ic('reset')+(page==='lap'?'Làm lại':'Tháo que'),'text')+'</div><div id="instructions" aria-live="polite"></div></article>'
}

function render(){
 destroyBoard?.();destroyBoard=null
 if(page==='kit'){destroyBoard=kit.render(lesson,id,kitHosts.rows());return}
 if(page==='so')return report()
 if(page==='lt'){$('#work').innerHTML=box('I–II · Chuẩn bị trước khi thực hành',theoryText())+box(part.name,figure(part)+special(part)+'<p>'+explain[part.type]+'</p>'+answers(part,doc.items[id]))+hint(warning,'warn');return}
 const s=state,p=part,meas=page==='do',net=looks(),tasks=net.wires,l=names11(),q=meas?task():tasks[s.n],to=meas?pinsOf(q)[s.tips.length]:q&&q[0],ok=ready()
 const a=param(p,s.d),good=valid(p,a)
 const guide=meas?!ok?'Cần lắp đủ dây. Có thể bấm Nối mẫu để tập đo nhanh.':s.live?'Kết thúc lượt đo trước khi đổi mạch.':to?'Chọn '+l[to]+' trên bo.':'Đã đặt đủ đầu đo.':q?(s.sel?'Tiếp tục bấm '+l[q[s.sel===q[0]?1:0]]:'Nối '+l[q[0]]+' → '+l[q[1]]):'Đã nối đủ '+tasks.length+' dây.'
 const focus=meas?[to]:q?.slice(0,2)||[]
 const side=meas?setup()+hint(measureHint(p,s.i)):box('Nối dây theo thứ tự <span class="counter">'+s.n+'/'+tasks.length+'</span>','<div class="track"><i style="width:'+s.n*100/tasks.length+'%"></i></div><ol class="steps">'+tasks.map(([a,b,desc],j)=>'<li class="'+(j<s.n?'done':j===s.n?'current':'')+'"><span>'+(j<s.n?ic('ok'):j+1)+'</span><div><b>'+l[a]+' → '+l[b]+'</b><small>'+desc+'</small></div></li>').join('')+'</ol>'+(ok?'<a class="btn main wide" href="#do/'+id+'">Đặt que đo →</a>':''))
 $('#work').innerHTML='<div class="spread turn">'+select('case11','Lượt thử',rows(p).map((v,j)=>[j,v]),s.i)+'<span>'+p.name+' · '+(good?banner(p,a,s.i):'Sửa thông số')+'</span></div>'+
 '<div class="layout"><div>'+boardUI()+(meas?'<div id="meterView"></div>':box('Thông số mô phỏng '+btn('resetVals','Mặc định','text'),paramsForm(p,s.d)+(!good?hint(rangeHelp(p),'warn'):preview(p,a,s.i))))+'</div><div>'+side+box('Đối chiếu giáo trình',figure(p)+special(p)+'<p>'+explain[p.type]+'</p>')+'</div></div>'+hint(warning,'warn')
 $('#lamp').innerHTML='<i class="lamp '+(s.live?'on':'')+'"></i>'+(s.live?'Đang đo thử':'Nguồn đã tắt')
 $('#instructions').innerHTML='<div class="bottomboard"><div><b id="liveGuide">'+(s.msg||guide)+'</b><div class="actions">'+focus.filter(Boolean).map(k=>'<button data-wire="'+k+'" class="pale">'+l[k]+'</button>').join('')+'</div></div><div class="actions">'+(meas?'':btn('undo','Lùi'))+(!meas||!ok?btn('demo','Nối mẫu','pale'):'')+'</div></div>'
 for(const b of all('[data-wire]'))b.onclick=()=>place(b.dataset.wire)
 $('#case11').disabled=s.live
 if(!meas && $('#sync'))$('#sync').onclick=()=>{const d=onset(p);if(d!=null){s.d.onset=fmt(d);s.d.onsetU='V';render()}}
 $('#case11').onchange=e=>{
  detach();s.i=+e.target.value;s.mode=''
  if(changeBoard(p))s.n=0
  render()
 }
 $('#restart').disabled=s.live
 $('#restart').onclick=()=>{detach();if(!meas)s.n=0;render()}
 if($('#demo'))$('#demo').onclick=()=>{detach();s.n=tasks.length;if(!good)s.d=defaults(p);render()}
 if($('#undo'))$('#undo').onclick=()=>{if(!s.sel&&s.n)s.n--;s.sel=s.msg='';render()}
 if($('#resetVals'))$('#resetVals').onclick=()=>{s.d=defaults(p);render()}
 destroyBoard=board()
 const step=$('.steps .current');if(step){const ol=step.parentElement;ol.scrollTop=Math.max(0,step.getBoundingClientRect().top-ol.getBoundingClientRect().top-65)}
 if(meas){bindMeter();const act=$('#action a');act.onclick=null;act.innerHTML='Mở báo cáo '+ic('next');if(s.live&&$('#recordTrial')){act.innerHTML='Ghi và xem báo cáo '+ic('next');act.onclick=e=>{e.preventDefault();const out=$('#meterView .saveReading span');out.textContent='';$('#recordTrial').click();if(out.querySelector('a'))location.hash='so/'+id}}}
 else {
  bindData(s.d,'params',()=>{s.sel='';render()})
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
$('#files').innerHTML=ic('file')+'Dữ liệu'
$('#files').onclick=dataDialog
window.addEventListener('hashchange',route)
window.addEventListener('beforeprint',printPage)
window.addEventListener('afterprint',()=>printAll=false)
route()

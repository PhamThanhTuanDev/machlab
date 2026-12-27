'use strict'
const kit=typeof KitLab==='undefined'?null:KitLab
function route(){
 destroyBoard?.();destroyBoard=null
 const [t,k]=location.hash.slice(1).split('/')
 const old=state
 page=t==='osc'?'do':['lap','do','so','tk','lt'].includes(t)||t==='kit'&&kit?t:'lap'
 id=parts[+k]?+k:0;part=parts[id];state=sims[id]
 if(t==='osc'){state.mode='osc';state.zero=false;state.coupling='GND'}
 if(old!==state||page!=='do'||t==='osc'){old.live=false;old.tips=[];old.iso=false}
 $('#nav').innerHTML=[['lap','Lắp mạch 3D'],...(kit?[['kit','Nối dây trên kit']]:[]),['do','Tập đo'],['so','Báo cáo'],['tk','Thiết kế'],['lt','Lý thuyết']].map(([s,l])=>'<a href="#'+s+'/'+id+'" class="'+(page===s?'active':'')+'">'+ic(s==='tk'||s==='lt'?'file':s)+l+'</a>').join('')
 $('#tabs').hidden=$('#cases').hidden=page==='tk'
 $('#tabs').innerHTML=groups.map((v,g)=>'<a class="'+(part.g===g?'selected':'')+'" href="#'+page+'/'+(g===part.g?id:parts.findIndex(p=>p.g===g))+'"><span>0'+(g+1)+'</span>'+v+'</a>').join('')
 $('#cases').innerHTML=parts.filter(p=>p.g===part.g).map(p=>'<a class="'+(part===p?'active':'')+'" href="#'+page+'/'+p.index+'">'+p.code+'<small>'+p.short+'</small></a>').join('')
 $('#source').innerHTML='<a target="_blank" rel="noopener" href="index.html#tai-lieu/'+(page==='tk'?35:part.pdf)+'">Giáo trình · '+(page==='tk'?'trang 40':part.code)+' ↗</a> <a href="index.html#bao-cao">Các báo cáo</a>'+refSafe
 $('#action').innerHTML=page==='lap'||page==='kit'?'<a class="btn main" href="#do/'+id+'">Tập đo '+ic('next')+'</a>':page==='do'?'<a class="btn main" href="#so/'+id+'">Ghi kết quả '+ic('next')+'</a>':btn('print',page==='tk'?'In thiết kế':'In / PDF','main')
 if(page==='lt'){
  $('#action').innerHTML='<a class="btn main" href="#lap/'+id+'">Lắp mạch '+ic('next')+'</a>'
  MLBasics.third($('#work'),id,part,state.d)
 }
 if(page==='kit')destroyBoard=kit.render(3,id,kitHosts.third())
 if(page==='lap')assembly()
 if(page==='do')instruments()
 if(page==='so')report()
 if(page==='tk')design()
 if($('#print'))$('#print').onclick=()=>printReport(false)
 window.scrollTo(0,0)
}
function schematic(p=part){
 const extra=!p.fig
 return '<figure><img alt="Sơ đồ '+esc(p.code)+'" src="bai-3/h'+(p.fig||1)+'.png"><figcaption>'+(extra?'Dùng sơ đồ 3-1, thay tải bằng R50 1 kΩ. Đây là trường hợp bổ sung.':p.code+' · Giáo trình của thầy')+'</figcaption></figure>'
}
function boardUI(){
 return '<article class="boardbox box"><div class="spread toolbar"><strong id="lamp"></strong><div class="actions">'+[['top','Nhìn từ trên'],['home','3D'],['out','−'],['in','+']].map(([v,l])=>'<button data-cam="'+v+'">'+l+'</button>').join('')+'</div></div><div id="board"></div><div class="spread caption"><span id="cameraInfo">Kéo xoay bo · Bấm nhãn cọc để nối</span>'+btn('restart',ic('reset')+(page==='lap'?'Làm lại':'Tháo que'),'text')+'</div><div id="instructions" aria-live="polite"></div></article>'
}
function redraw(){
 destroyBoard?.();destroyBoard=board()
 $('#lamp').innerHTML='<i class="lamp '+(state.live?'on':'')+'"></i> '+(state.live?'Đang đo thử':'Nguồn đã tắt')
}
function assembly(){
 const p=part,s=state
 $('#work').innerHTML='<div class="layout"><div>'+boardUI()+box('Thông số trên bo '+btn('default','Đặt lại','text'),form(s.d,p)+'<div id="estimate"></div><div class="actions">'+(!p.bridge?btn('reverse','Đảo D1'):'')+(p.c?btn('flip','Đảo cực tụ'):'')+'</div>')+'</div><div><div id="flow"></div>'+box('Đối chiếu sơ đồ',schematic()+'<p>'+teach(p)+'</p>')+'<div class="mt" id="phaseCard"></div></div></div>'+hint(caution(p),'warn')+hint(safe)
 $('#default').onclick=()=>{s.d=presets(p);s.done=[];assembly()}
 $('#restart').onclick=()=>{Object.assign(s,defaultState(p));assembly()}
 if($('#reverse'))$('#reverse').onclick=()=>{s.flip=!s.flip;s.done=[];s.msg='';s.sel='';refresh()}
 if($('#flip'))$('#flip').onclick=()=>{s.rev=!s.rev;s.done=[];s.msg='';s.sel='';refresh()}
 bindFields('data-param',s.d,(k)=>{s.done=[];refresh(false)})
 all('[data-param]').forEach(e=>e.addEventListener('change',()=>redraw()))
 refresh()
}
function place(k){
 const s=state
 if(s.live)return
 if(page==='do')return attach(k)
 let l=tasks(),q=l[s.n]
 if(!q||s.flip||s.rev)return
 const [a,b]=q,prev=s.n
 s.msg=''
 if(k===s.sel)s.sel=''
 else if(![a,b].includes(k))s.msg='Chưa đúng cọc. Hãy thử lại theo hai nhãn viền xanh.'
 else if(!s.sel)s.sel=k
 else{s.n++;s.sel=''}
 for(const b of all('[data-pin]'))b.classList.toggle('chosen',b.dataset.pin===s.sel)
 refresh(prev!==s.n)
}
function refresh(update=true){
 const s=state,p=part,l=tasks(),n=s.n,item=l[n],pin=labels(),err=s.rev||s.flip
 const line=([a,b])=>pin[a]+' → '+pin[b]
 const ok=rangeOK(s.d,p)
 let detail=item?(s.sel?'Đã chọn '+pin[s.sel]+'. Bấm '+pin[s.sel===item[0]?item[1]:item[0]]+' để nối dây.':'Bấm hai cọc '+line(item)+' trên bo.'):'Đã nối đủ dây. Chuyển sang Tập đo để kẹp que.'
 if(s.msg)detail=s.msg
 if(!ok)detail='Kiểm tra điện áp, tần số, điện trở, tụ và sụt áp. Số phải dương, sụt áp có thể bằng 0.'
 if(err)detail=s.flip?'D1 đang ngược. Quay đầu có vạch K về phía tải.':'Tụ đang ngược cực. Dải sọc trên tụ chỉ cực âm. Phải sửa trước khi đo.'
 $('#instructions').innerHTML='<div class="bottomboard"><div id="liveGuide"><small>'+(item?'Bước '+(n+1)+' / '+l.length:'Kiểm tra trước khi đo')+'</small><b>'+detail+'</b></div><div class="actions">'+btn('undo','Lùi 1 bước')+btn('demo','Nối mẫu','pale')+'</div></div>'
 $('#flow').innerHTML=box(p.code+' · '+p.short+'<span class="counter">'+n+'/'+l.length+'</span>','<div class="track"><i style="width:'+n/l.length*100+'%"></i></div><ol class="steps">'+l.map((a,i)=>'<li class="'+(i<n?'done':i===n?'current':'')+'"><span>'+(i<n?ic('ok'):i+1)+'</span><div><b>'+line(a)+'</b><small>'+a[2]+'</small></div></li>').join('')+'</ol>'+hint((p.bridge?'B+ và B− là hai đầu DC của cầu. ':'Vạch trên 1N4004 là K. ')+(p.c?'Dải sọc trên tụ là cực âm. ':'')+(p.dual?'Cực dương của C2 ở điểm giữa 6~. Dây đỏ ở nhánh dương, xanh dương ở nhánh âm và đen ở mốc giữa.':'R+ và R− chỉ vị trí trên sơ đồ, điện trở không phân cực.'))+(err?btn('fix','Sửa chiều linh kiện','wide pale'):ready()?'<a class="btn main wide" href="#do/'+id+'">Đặt que đo '+ic('next')+'</a>':''))
 $('#undo').disabled=!n&&!s.sel;$('#undo').onclick=()=>{if(!s.sel){s.n--;s.done=[]}s.sel=s.msg='';refresh()}
 $('#demo').onclick=()=>{s.n=l.length;s.sel=s.msg='';s.flip=s.rev=false;refresh()}
 if($('#fix'))$('#fix').onclick=()=>{s.rev=s.flip=false;refresh()}
 $('#estimate').innerHTML=ok?'<div class="metrics">'+[0,...p.dual?[1]:[]].map(j=>{let a=params(s.d,p,j),t=theory(a);return '<p><small>Vo'+(p.dual?j+1:'')+' · DC theo đề</small><b>'+fmt((j?-1:1)*t.dc,3)+' V</b></p><p><small>Độ gợn r</small><b>'+fmt(t.rip,3)+'%</b></p>'}).join('')+'</div><p class="muted">Mô hình dùng thông số tự chọn. Số luyện tách riêng với phiếu thực đo.</p>':hint('Phạm vi luyện 0–12 V (lớn hơn sụt áp sau quy đổi đỉnh), 1–10.000 Hz, 100 Ω–1 MΩ, 0 ≤ VD ≤ 3 V và 0 < C < 1 F nếu có tụ.','warn')
 phaseCard(ok)
 if(update)redraw()
}
$('#files').innerHTML=ic('file')+'Dữ liệu'
$('#files').onclick=openData
window.addEventListener('hashchange',route)
window.addEventListener('beforeprint',preparePrint)
window.addEventListener('afterprint',()=>printAll=false)
route()
function phaseCard(ok){
 const host=$('#phaseCard')
 if(!ok){host.innerHTML='';return}
 const s=state,p=part
 const a=params(s.d,p),wave=simulate(a),neg=p.dual?simulate(params(s.d,p,1)):null
 const top=a.v*Math.SQRT2,N=wave.vi.length
 const X=i=>26+i/N*458,Y=u=>137-u/top*103
 const line=(d,col,z=1)=>'<polyline fill="none" stroke="'+col+'" stroke-width="2.8" points="'+Array.from({length:N/2+1},(_,i)=>X(i*2).toFixed(1)+','+Y(z*d[2*i%N]).toFixed(2)).join(' ')+'"/>'
 let base='<rect width="510" height="276" rx="13" fill="#f1f6fa"/>'
 for(let i=0;i<=4;i++)base+='<path stroke="#cfdee7" d="M'+(26+114.5*i)+' 19v226"/><text text-anchor="middle" font-size="14" y="264" x="'+(26+114.5*i)+'">'+90*i+'°</text>'
 base+='<path stroke="#93a7b5" d="M26 137h458"/>'+line(wave.vi,'#5079bb')+line(wave.dc,'#007764')+(neg?line(neg.dc,'#bd5326',-1):'')
 host.innerHTML=box('Theo dõi một chu kỳ','<p class="muted">Dự đoán khi nối đúng mạch · kéo để xem từng thời điểm</p><div class="phaseKey"><b>Vi'+(p.ct?'₁':'')+'</b><b>Vo'+(neg?'₁':'')+'</b>'+(neg?'<b>Vo₂</b>':'')+'</div>'+svg(510,276,base+'<g id="phaseMarker"></g>','Sóng vào và ra theo pha')+'<input id="phaseSlider" type="range" min="0" max="360" value="'+(s.phase??60)+'" aria-label="Góc pha nguồn"><div id="phaseInfo"></div>','phaseView')
 const slider=$('#phaseSlider')
 slider.oninput=()=>{
  s.phase=+slider.value
  const j=Math.round(s.phase/360*N),i=j%N,x=X(j),v=wave.vi[i]
  const dot=(u,c)=>'<circle r="5" fill="'+c+'" cx="'+x+'" cy="'+Y(u)+'" stroke="white" stroke-width="1.5"/>'
  $('#phaseMarker').innerHTML='<path stroke="#53687e" stroke-dasharray="4 4" d="M'+x+' 16v230"/>'+dot(v,'#5079bb')+dot(wave.dc[i],'#007764')+(neg?dot(-neg.dc[i],'#bd5326'):'')
  const explain=(w,bottom=false)=>{
   const now=w.dc[i],before=w.dc[(i+N-1)%N],rectified=(p.g?Math.abs(v):v)-a.n*a.drop
   const on=rectified>0&&rectified>=now-1e-10
   const path=['D1',v>0?'D1':'D2','Một cặp diode của cầu',bottom?'Diode về nhánh âm':'Diode ra nhánh dương'][p.g]
   const title=bottom?'Vo₂':neg?'Vo₁':'Vo'
   const idea=on?path+' dẫn qua tải.'+(p.c?(now>before?' Tụ đang nạp.':' Tụ ở gần đỉnh.'):''):p.c?'Diode nhánh này ngắt. Tụ đang xả qua tải.':'Diode ngắt, điện áp trên tải bằng 0.'
   return '<p><b>'+title+' = '+fmt((bottom?-1:1)*now,3)+' V</b> · '+idea+'</p>'
  }
  $('#phaseInfo').innerHTML='<small>'+s.phase+'° · '+fmt(1000*s.phase/360/a.f,3)+' ms · Vi'+(p.ct?'₁':'')+' = '+fmt(v,3)+' V'+(p.ct?' · Vi₂ = '+fmt(-v,3)+' V':'')+'</small>'+explain(wave)+(neg?explain(neg,true):'')+'<small>'+p.m+' đỉnh mỗi chu kỳ · tần số gợn '+fmt(p.m*a.f)+' Hz</small>'
 }
 slider.oninput()
}


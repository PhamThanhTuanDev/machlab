'use strict'
const kit=typeof KitLab==='undefined'?null:KitLab
function route(){
 destroyBoard?.();destroyBoard=null
 let [p,k]=location.hash.slice(1).split('/')
 page=['lap','do','so','lt'].includes(p)||p==='kit'&&kit?p:'lap'
 id=['0','1','2'].includes(k)?+k:0;part=parts[id];state=labs[id]
 $('#nav').innerHTML=[['lap','Lắp mạch 3D'],...(kit?[['kit','Nối dây trên kit']]:[]),['do','Máy hiện sóng'],['so','Báo cáo'],['lt','Lý thuyết']].map(([t,l])=>'<a class="'+(page===t?'active':'')+'" href="#'+t+'/'+id+'">'+ic(t==='lt'?'file':t)+l+'</a>').join('')
 $('#tabs').innerHTML=parts.map((v,j)=>'<a href="#'+page+'/'+j+'" class="'+(j===id?'selected':'')+'"><span>0'+(j+1)+'</span>'+v.name+'</a>').join('')
 $('#action').innerHTML=page==='so'?btn('print','In / PDF','main'):page==='do'?'<a class="btn main" href="#so/'+id+'">Ghi số thực đo '+ic('next')+'</a>':'<a class="btn main" href="#do/'+id+'">Chỉnh máy '+ic('next')+'</a>'
 $('#source').innerHTML='<a target="_blank" rel="noopener" href="index.html#tai-lieu/'+part.page+'">Giáo trình · Hình 2-'+part.fig+' ↗</a> <span>Trang 25–27 · Bài 2</span> '+refSafe
 if(page==='lt'){
  $('#action').innerHTML='<a class="btn main" href="#lap/'+id+'">Lắp mạch '+ic('next')+'</a>'
  MLBasics.second($('#work'),id,part)
 }
 if(page==='kit')destroyBoard=kit.render(2,id,kitHosts.second())
 if(page==='lap')assembly()
 if(page==='do')scope()
 if(page==='so')report()
 window.scrollTo(0,0)
}
function assembly(){
 const s=state,l=tasks(),n=s.n
 $('#work').innerHTML='<div class="layout"><div class="boardbox box"><div class="spread toolbar"><strong><i class="lamp '+(s.live?'on':'')+'"></i> '+(s.live?'Đã cấp nguồn thử':'Nguồn đã tắt')+'</strong><div class="actions">'+[['top','Nhìn từ trên'],['home','3D'],['out','−'],['in','+']].map(([v,t])=>'<button data-cam="'+v+'">'+t+'</button>').join('')+'</div></div><div id="board"></div><div class="spread caption"><span id="cameraInfo">Kéo để xoay · Chọn nhãn trên cọc để nối dây</span>'+btn('restart',ic('reset')+'Làm lại','text')+'</div><div class="bottomboard"><div id="liveGuide" aria-live="polite"></div><div class="actions">'+btn('undo','Lùi 1 bước')+btn('demo','Nối mẫu','pale')+'</div></div></div><div id="flow"></div></div>'+
 '<div class="below">'+box('Hình 2-'+part.fig+' · Sơ đồ chuẩn',diagram(part)+'<p class="muted">X là mũi CH1, Y là mũi CH2. Cả hai mass ở VA. R₁ và R₂ là hai đầu của cùng một điện trở.</p>')+
 box('Thông số luyện tập','<div class="form">'+
 '<label>Nguồn AC · 50 Hz<span class="field"><input id="srcV" inputmode="decimal" value="'+esc(s.v)+'"><i>V rms</i></span></label><label>Điện trở R<span class="field"><input id="srcR" inputmode="decimal" value="'+esc(s.r)+'"><select aria-label="Đơn vị R" id="rUnit">'+opt(['Ω','kΩ'],s.rUnit)+'</select></span></label></div><div id="summary"></div><div class="actions">'+btn('flip','Đảo '+part.short)+(id===1?btn('flipD','Đảo D1'):'')+btn('defaults','Theo đề')+'</div>')+'</div>'+hint(safeText,'warn')
 function benchVal(){s.v=$('#srcV').value;s.r=$('#srcR').value;refresh(false)}
 $('#srcV').oninput=$('#srcR').oninput=benchVal
 $('#srcR').onchange=()=>refresh()
 $('#rUnit').onchange=e=>{const val=res(s);s.rUnit=e.target.value;if(val!=null)s.r=$('#srcR').value=fmt(val/(s.rUnit==='Ω'?1:1000),8);refresh()}
 $('#defaults').onclick=()=>{s.r=$('#srcR').value='1';s.rUnit=$('#rUnit').value='kΩ';s.v=$('#srcV').value=part.v;refresh()}
 for(const k of ['flip','flipD'])if($('#'+k))$('#'+k).onclick=()=>{s[k]=!s[k];s.sel=null;s.msg='';refresh()}
 $('#undo').onclick=()=>{if(!s.sel)s.n=Math.max(0,s.n-1);s.sel=null;s.msg='';refresh()}
 $('#demo').onclick=()=>{s.flip=s.flipD=false;s.n=l.length;s.sel=null;s.msg='';refresh()}
 $('#restart').onclick=()=>{Object.assign(s,defaultState(part));assembly()}
 refresh()
}
function place(k){
 const s=state,[a,b]=tasks()[s.n]||[]
 if(!a||s.live)return
 const before=s.n,pair=a in labels()
 s.msg=''
 if(s.flip||s.flipD)s.msg='Sửa chiều linh kiện trước. Xem vạch K trên hình.'
 else if(!pair){
  const same=(a==='ma'||a==='mb')&&(k==='a'||k==='rb')
  if(k===b){s.n++;s.sel=null}
  else if(same||(a==='x'&&k==='b')||(a==='y'&&id!==1&&k==='u'))s.msg='Đúng nút điện. Trong bài này chọn cọc '+labels()[b]+' đang sáng để kẹp đúng vị trí minh họa.'
  else s.msg=a[0]==='m'?'Dừng. Hai mass phải cùng nút VA. Không nối mass sang 0~.':'Sai điểm lấy tín hiệu. '+tasks()[s.n][3]
 }else if(k===s.sel)s.sel=null
 else if(![a,b].includes(k))s.msg='Chưa đúng cọc. Chọn hai nhãn viền xanh của bước này.'
 else if(!s.sel)s.sel=k
 else{s.sel=null;s.n++}
 if(before===s.n){
  for(const b of all('[data-pin]'))b.classList.toggle('chosen',b.dataset.pin===s.sel)
 }
 refresh(before!==s.n)
}
function refresh(redraw=true){
 const s=state,l=tasks(),item=l[s.n],rev=s.flip||s.flipD
 let help=item?item[3]:'Đã nối xong. Đối chiếu sơ đồ và xác nhận nguồn trước khi đo.'
 if(s.sel)help='Đã chọn '+labels()[s.sel]+'. Chọn '+labels()[item[0]===s.sel?item[1]:item[0]]+' để nối dây.'
 if(rev)help='Đang ngược chiều '+(s.flip?part.short:'D1')+'. Bấm Đảo tương ứng dưới sơ đồ để sửa.'
 $('#liveGuide').innerHTML='<small>'+(item?'Bước '+(s.n+1)+' / '+l.length:'Hoàn tất lắp mạch')+'</small><b>'+(s.msg||help)+'</b>'
 $('#flow').innerHTML=box('Trình tự thực hành <span class="counter">'+s.n+'/'+l.length+'</span>','<div class="track"><i style="width:'+s.n/l.length*100+'%"></i></div><ol class="steps">'+l.map(([a,b,t,h],i)=>'<li class="'+(i<s.n?'done':i===s.n?'current':'')+'"><span>'+(i<s.n?ic('ok'):i+1)+'</span><div><b>'+t+'</b>'+(i===s.n?'<p>'+h+'</p>':'')+'</div></li>').join('')+'</ol>'+hint(part.orient)+
 (s.live?btn('off','Tắt nguồn để đổi dây','wide'):ready()?'<a class="btn main wide" href="#do/'+id+'">Tiếp theo · Máy hiện sóng '+ic('next')+'</a>':rev?btn('restore','Sửa chiều linh kiện','wide pale'):''))
 if($('#restore'))$('#restore').onclick=()=>{s.flip=s.flipD=false;s.msg='';refresh()}
 if($('#off'))$('#off').onclick=()=>{s.live=false;assembly()}
 for(let b of all('#undo,#restart,#demo,#srcV,#srcR,#rUnit,#defaults,#flip,#flipD'))b.disabled=s.live
 $('#undo').disabled=s.live||(!s.sel&&s.n===0)
 $('#demo').disabled=s.live||s.n===l.length&&!rev
 const peak=num(s.v)*Math.SQRT2
 $('#summary').innerHTML=validParts()?eq('Biên độ đỉnh nguồn sin mẫu','Uₘ','√2 × Uᵣₘₛ','√2 × '+fmt(num(s.v)),fmt(peak,3)+' V')+eq('Ước lượng cận trên dòng đỉnh','Iₘₐₓ ≤ '+frac('Uₘ','R'),frac(fmt(peak,3),fmt(res(s)))+' A',fmt(peak/res(s)*1000,3)+' mA'):hint('Chọn 1–'+part.v+' V và R trong khoảng 1–10 kΩ.','warn')
 if(redraw){destroyBoard?.();destroyBoard=board()}
}
$('#files').innerHTML=ic('file')+'Dữ liệu'
$('#files').onclick=openData
window.addEventListener('hashchange',route)
window.addEventListener('beforeprint',preparePrint)
route()

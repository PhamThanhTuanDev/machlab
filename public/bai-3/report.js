'use strict'
const dbkey='machlab.bai3.v1'
function newRow(p){
 const d={...presets(p),note:''}
 for(const k of signalList(p)){
  Object.assign(d,{[k+'M']:'',[k+'MU']:'V',[k+'N']:'',[k+'S']:'',[k+'SU']:'V',[k+'K']:'1',[k+'T']:'',[k+'TU']:'ms',[k+'R']:'',[k+'RU']:'V',[k+'P']:[]})
 }
 return d
}
const blank=()=>({version:'machlab3',bank:'7',series:'72.5',vsec:'15',name:'',group:'',student:'',date:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),general:'',rows:parts.map(newRow)})
function validate(data){
 if(data?.version!=='machlab3'||!Array.isArray(data.rows)||data.rows.length!==parts.length)throw Error()
 const d=blank()
 function clean(dst,src){
  for(const [k,v] of Object.entries(dst)){
   const a=src[k]
   if(k==='rows')continue
   if(Array.isArray(v)){
    if(!Array.isArray(a)||a.length>256||!a.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite)&&pt[0]>=0&&pt[0]<=10&&Math.abs(pt[1])<=4))throw Error()
   }else if(typeof a!=='string'||a.length>2500||k.endsWith('K')&&!['1','10'].includes(a)||k.endsWith('U')&&(!Object.hasOwn(unit,a)||!({V:['mV','V'],kΩ:['Ω','kΩ'],'µF':['µF','mF','nF'],ms:['ms','µs'],Hz:['Hz','kHz']})[v]?.includes(a)))throw Error()
   dst[k]=a
  }
 }
 const cfg={bank:[2,3,4,5,6,7,8,9],series:[40,72.5,100,150,200,350],vsec:[14,15,16]}
 for(const k of Object.keys(cfg))if(data[k]===undefined)data[k]=d[k];else if(!cfg[k].map(String).includes(data[k]))throw Error()
 clean(d,data);d.rows.forEach((q,i)=>clean(q,data.rows[i]));return d
}
let rec=blank(),blocked=false,printAll=false
try{let v=localStorage.getItem(dbkey);if(v)rec=validate(JSON.parse(v))}catch{blocked=true}
function save(){
 try{if(blocked)throw Error();localStorage.setItem(dbkey,JSON.stringify(rec));if($('#saved'))$('#saved').textContent='Đã lưu trên máy'}
 catch{if($('#saved'))$('#saved').textContent='Cần tải JSON';msg('Hãy tải JSON trước khi đóng. Trình duyệt chưa lưu được số liệu.')}
}
const labels3=['Lý thuyết','VOM · DMM','OSC']
const vUnits=['V','mV']
const perr=(t,x)=>Number.isFinite(t)&&Number.isFinite(x)&&t!==0?100*Math.abs(x-t)/Math.abs(t):null
const avg2=(a,b)=>a!=null&&b!=null?a/b:null
const present=(x,n=5)=>Number.isFinite(x)?fmt(x,n):'—'
function measured(d,k){
 const ac=k.startsWith('ac'),dc=k.startsWith('dc'),m=value(d,k+'M',dc),units=value(d,k+'S'),n=num(d[k+'N'],dc),gain=Number(d[k+'K'])
 const u=n!==null&&units>0?n*units*gain:null,r=value(d,k+'R',dc)
 let osc=dc?u:ac?null:avg2(u,2*Math.SQRT2)
 if(r!==null)osc=r
 return {m,osc,u,r,n,units,gain,t:value(d,k+'T')}
}
function results(p,d,j=0){
 const a=params(d,p,j),ok=good(a)&&(!p.c||a.c>0),th=ok?theory(a):null,z=j?-1:1,suf=j?'2':''
 const xs=['vi','dc','ac'].map(k=>measured(d,k+suf)),[vi,dc,ac]=xs
 const lines=[{vi:a.v,dc:th&&th.dc*z,i:th?.i,load:th?.load,rip:th?.rip}]
 for(let met of ['m','osc']){
  const v=dc[met],abs=v==null?null:Math.abs(v),load=abs!=null&&a.r>0?1000*abs/a.r:null
  const approx=met==='osc'&&ac.r==null&&p.c&&ac.u!=null
  const ripple=approx?ac.u/(2*Math.sqrt(3)):ac[met]
  lines.push({vi:vi[met],dc:v,i:load==null?null:load/p.m,load,rip:ripple!=null&&abs>0?100*ripple/abs:null,ripple,approx})
 }
 return {a,th,j,z,vi,dc,ac,lines}
}
function theorySteps(a,t,z){
 if(!t)return hint('Kiểm tra R, C, tần số, điện áp và sụt áp. Cần điện áp đỉnh lớn hơn tổng sụt áp.','warn')
 const {v,f,r,c,n,m,drop}=a,h=2*m,x=h+' × '+fmt(f)+' × '+fmt(r)+' × '+mlFarad(c),top='√2 × '+fmt(v)+' − '+n+' × '+fmt(drop),sign=z<0?'−':''
 let s=eq('Biên độ đầu vào mỗi nhánh','V<sub>i(p)</sub>','√2 V<sub>i(rms)</sub>','√2 × '+fmt(v),fmt(t.peak,6)+' V')+
 eq('Đỉnh đầu ra · độ lớn','V<sub>o(p)</sub>','V<sub>i(p)</sub> − n V<sub>F</sub>',top,fmt(t.top,6)+' V')
 if(c){
  s+=eq('Trung bình có tụ · R tính bằng Ω, C bằng F, f bằng Hz','V<sub>o(DC)</sub>',sign+frac(h+'fRC','1 + '+h+'fRC')+' · V<sub>o(p)</sub>',sign+frac(x,'1 + '+x)+' × ('+top+')',fmt(z*t.dc,6)+' V')+
  eq('Hệ số gợn · gần đúng','r',frac('1',h+'√3 fRC')+' × 100%',frac('1',h+'√3 × '+fmt(f)+' × '+fmt(r)+' × '+mlFarad(c))+' × 100%',fmt(t.rip,5)+'%')
  if(f*r*c<1)s+=hint('RC nhỏ so với chu kỳ. Xấp xỉ lọc tụ của giáo trình có thể sai nhiều.','warn')
 }else{
  const ratio=m===1?'0,318':'0,636'
  s+=eq('Không có tụ','V<sub>o(DC)</sub>',ratio+' V<sub>o(p)</sub>',ratio+' × ('+top+')',fmt(t.dc,6)+' V')+eq('Hệ số theo giáo trình','r',fmt(t.rip)+'%')
 }
 return s+currentMath(a,linesOf(t,z))
}
const linesOf=(t,z)=>({...t,dc:t.dc*z})
function currentMath(a,L,c=x=>x){
 if(L.load==null)return ''
 return eq('Dòng qua tải · lấy độ lớn','I<sub>L</sub>',frac('|'+c('V<sub>o(DC)</sub>')+'|','R'),frac('|'+c(fmt(L.dc,6))+'| V',fmt(a.r/1000,6)+' kΩ'),fmt(L.load,6)+' mA')+
 eq('Trung bình qua một diode khi các nhánh cân bằng','I<sub>D(DC)</sub>',frac(c('I<sub>L</sub>'),'m'),frac(c(fmt(L.load,6)),a.m),fmt(L.i,6)+' mA')
}
function errorsEq(label,s,x,t){
 return eq(label,'δ<sub>'+s+'</sub>',frac('|'+mlDo(s+'<sub>đo</sub>')+' − '+s+'<sub>LT</sub>|','|'+s+'<sub>LT</sub>|')+' × 100%',frac('|'+mlDo(fmt(x,6))+' − ('+fmt(t,6)+')|',fmt(Math.abs(t),6))+' × 100%',fmt(perr(t,x),5)+'%')
}
function measuredMath(r,i){
 const {a,th,vi,dc,ac,lines}=r,L=lines[i]
 let s=''
 if(i===2){
 for(const [j,b] of [vi,dc,ac].entries()){
  if(b.u==null)continue
  const sym=['V<sub>i(pp)</sub>','V<sub>o(DC)</sub>','V<sub>g(pp)</sub>'][j]
  s+=eq(['CH vào · đỉnh đến đỉnh','CH ra · mức trung bình so với 0','Gợn đỉnh đến đỉnh'][j],sym,mlDo('N')+' × S × k',mlDo(fmt(b.n))+' × '+fmt(b.units,7)+' × '+b.gain,fmt(b.u,7)+' V')
  if(!j&&b.r===null)s+=eq('Nguồn sin','V<sub>i(rms)</sub>',frac(mlDo('V<sub>i(pp)</sub>'),'2√2'),frac(mlDo(fmt(b.u,7)),'2√2'),fmt(L.vi,6)+' V')
 }
 if(L.approx)s+=eq('Gợn gần tam giác · xấp xỉ','V<sub>g(rms)</sub>',frac(mlDo('V<sub>g(pp)</sub>'),'2√3'),frac(mlDo(fmt(ac.u,7)),'2√3'),fmt(L.ripple,7)+' V')
 }
 s+=currentMath(a,L,mlDo)
 if(L.rip!=null)s+=eq('Hệ số gợn','r',frac(mlDo('V<sub>g(rms)</sub>'),'|'+mlDo('V<sub>o(DC)</sub>')+'|')+' × 100%',frac(mlDo(fmt(L.ripple,8)),mlDo(fmt(Math.abs(L.dc),6)))+' × 100%',fmt(L.rip,6)+'%')
 if(th&&L.dc!==null)s+=errorsEq('Sai số điện áp','V',L.dc,lines[0].dc)
 if(th&&L.rip!=null)s+=errorsEq('Sai số hệ số gợn','r',L.rip,th.rip)
 return s||hint('Chưa có số để thay. Để trống nếu chưa đo.')
}
function table(rows){
 return '<div class="scroll"><table><tbody>'+rows.map((row,j)=>'<tr>'+row.map((v,i)=>{let tag=i&&j?'td':'th';return '<'+tag+'>'+esc(v)+'</'+tag+'>'}).join('')+'</tr>').join('')+'</tbody></table></div>'
}
function rowsTable(p,d){
 const one=results(p,d),a=one.lines,b=p.dual?results(p,d,1).lines:null
 const rows=[[ 'TT',p.dual?'Vi₁ / Vi₂ (V)':'Vi RMS (V)',...(b?['Vo₁ DC (V)','Vo₂ DC (V)','r₁ / r₂ (%)']:['Vo DC (V)','ID DC (mA)',...(p.c?['r (%)']:[])])]]
 const err=[['Sai số (%)',...(b?['Vo₁','Vo₂','r₁','r₂']:['Vo DC',...(p.c?['r']:[])])]]
 for(let i=0;i<3;i++){
  const t=a[i],u=b?.[i]
  rows.push([labels3[i],present(t.vi)+(u?' / '+present(u.vi):''),present(t.dc),...(u?[present(u.dc),present(t.rip)+' / '+present(u.rip)]:[present(t.i),...(p.c?[present(t.rip)]:[])])])
  if(i)err.push([labels3[i],present(perr(a[0].dc,t.dc)),...(u?[present(perr(b[0].dc,u.dc))]:[]),...(p.c?[present(perr(a[0].rip,t.rip))]:[]),...(u?[present(perr(b[0].rip,u.rip))]:[])])
 }
 return {rows,err}
}
function analysis3(p,d,print=false){
 const {rows,err}=rowsTable(p,d)
 let s=print?'<div class="tablepair">'+table(rows)+table(err)+'</div>':table(rows)+'<h3>Sai số so với lý thuyết</h3>'+table(err)
 for(const j of p.dual?[0,1]:[0]){
  const r=results(p,d,j),L=r.lines
  if(r.th&&p.c&&r.a.f*r.a.c*r.a.r<1)s+=hint('Kiểm tra dạng gợn trước khi quy đổi đỉnh–đỉnh sang RMS.','warn')
  if(p.dual)s+='<h3>Nhánh '+(j+1)+' · so với 6~</h3>'
  if(L.slice(1).some(t=>t.dc!=null&&t.dc*r.z<0))s+=hint('Điện áp ngược dấu dự kiến. Kiểm tra điểm mốc và chiều que.','warn')
  if(L[2].approx)s+=hint('r của OSC dùng xấp xỉ gợn tam giác từ Vpp. Ưu tiên RMS phần AC khi có.')
  let explain=theorySteps(r.a,r.th,r.z)
  for(let i=1;i<=2;i++)if(!print||L[i].dc!=null||L[i].vi!=null||r.ac.u!=null&&i===2)explain+='<div class="printMath"><h3>'+labels3[i]+' · thay số</h3>'+measuredMath(r,i)+'</div>'
  s+=print?explain:'<details class="measure" id="calc'+j+'" open><summary>Công thức và phép thay số</summary>'+explain+'</details>'
 }
 return s
}
function waveReal(p,d,k,print=false){
 const q=measured(d,k),a=params(d,p,k.endsWith('2')?1:0),mode=waveIndex(k),scale=q.units*q.gain,t=q.t*1000,points=d[k+'P'].slice().sort((a,b)=>a[0]-b[0])
 let fn=null,how='Cần thang V/div, Time/div và số đọc của máy.'
 if(points.length&&scale>0&&t>0){
  how='Đường nối các điểm bạn đánh dấu trên lưới.'
 }else if(good(a)&&(!p.c||a.c>0)&&scale>0&&t>0&&(mode==='ac'?q.r!=null||q.u!=null:q.osc!=null)){
  const w=simulate(a),z=sign(k)
  if(mode==='vi')fn=x=>z*q.osc*Math.SQRT2*Math.sin(x*a.f*Math.PI*2)
  else{
   const ripple=mode==='dc'?measured(d,k.replace('dc','ac')):q
   const amp=ripple.r!=null?z*ripple.r/w.rms:ripple.u!=null?z*ripple.u/w.pp:q.osc/w.mean
   if(Number.isFinite(amp))fn=x=>(mode==='dc'?q.osc:0)+amp*w.ac[Math.floor(x*a.f%1*w.ac.length)]
  }
  how='Dựng gần đúng từ số đọc và mô hình mạch. Có thể chấm lại theo vệt thật.'
 }
 let chart=graph(fn,scale||null,t||null,0,p.wave+' '+trace(p,k),'',true)
 if(points.length&&t>0&&scale>0){
  const xy=points.map(([x,y])=>[40+x*50,196-y*40])
  chart=graph(null,scale,t,0,p.wave+' '+trace(p,k),'',true).replace('Chờ số thực đo','').replace('</svg>','<polyline points="'+xy.map(v=>v.join(',')).join(' ')+'" fill="none" stroke="#007865" stroke-width="2.7"/>'+xy.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.5" fill="#0f8068"/>').join('')+'</svg>')
 }
 if(print&&!points.length&&!fn){
  chart=chart.replace('Chờ số thực đo','').replaceAll('— ','......... ')
  how='Số ô dọc .....................  × đầu dò ...........'
 }
 return '<div class="waveWrap"><h3>'+trackName(p,k)+'</h3><div data-plot="'+k+'">'+chart+'</div><small>'+how+'</small>'+(print?'':'<button class="text" data-undo="'+k+'">Bỏ điểm cuối ('+d[k+'P'].length+')</button>')+'</div>'
}
function measuringPlan(p){
 const nodes=locations(p)
 const rows=signalList(p).map(k=>{
  const [ground,tip]=contacts(p,k).map(v=>nodes[v][2])
  const ac=k.startsWith('ac'),dc=k.startsWith('dc')
  return [p.wave+' '+trace(p,k),ground,tip,ac?'AC RMS*':dc?'V DC':'V AC',chFor(p,k)+' · '+reqMode(k),dc?'Trung bình có dấu':ac?'Vpp hoặc RMS AC':'Vpp của sin']
 })
 return table([['Vệt','Đen / mass','Đỏ / mũi','DMM','OSC','Đọc OSC'],...rows])
}
function guideMeasure(p){
 return '<details class="measure"><summary>Tra nhanh từng điểm đặt que</summary>'+measuringPlan(p)+
 '<p>* Gợn AC trên DMM là phép đo thêm nếu máy hỗ trợ RMS riêng của thành phần AC. Ghi Vi ở thang AC và Vo ở thang DC. Đổi dây khi nguồn đã tắt và tụ đã xả an toàn.</p>'+hint(caution(p),'warn')+'</details>'
}
function report(){
 const p=part,d=rec.rows[id],signals=signalList(p)
 const meta=(k,l)=>'<label>'+l+'<input data-meta="'+k+'" type="'+(k==='date'?'date':'text')+'" maxlength="80" value="'+esc(rec[k])+'"></label>'
 const real=(k,l,u)=>field(d,k,l,u,'data-real','Chưa đo')
 const block=k=>{
  const ac=k.startsWith('ac'),dc=k.startsWith('dc')
  return '<details class="measure" '+(k==='vi'?'open':'')+'><summary>'+trackName(p,k)+'</summary>'+
  hint(chFor(p,k)+' · '+reqMode(k)+' · '+(dc?'Lấy MEAN trong trọn chu kỳ hoặc số ô đến mức trung bình từ mốc 0. Giữ dấu âm cho Vo₂. Không dùng đỉnh.':ac?'Đếm từ đáy đến đỉnh vệt gợn khi đã chuyển AC. Chỉ quy đổi Vpp sang RMS gần đúng khi có tụ.':'Đếm số ô dọc từ cực tiểu đến cực đại của sóng sin. Có thể nhập RMS trực tiếp nếu máy đã đo sẵn.'))+
  '<div class="form">'+real(k+'S','Volt / div',vUnits)+real(k+'T','Time / div',['ms','µs'])+real(k+'N',dc?'Từ 0 đến trung bình':'Đỉnh–đỉnh','ô')+'<label>Hệ số đầu dò<select data-real="'+k+'K">'+opt(probeOptions,d[k+'K'])+'</select></label>'+real(k+'R',dc?'MEAN trực tiếp':'RMS trực tiếp'+(ac?' · chỉ AC':''),vUnits)+'</div><small>Ô trực tiếp được ưu tiên nếu có số. Chọn ×1 khi máy đã bù đầu dò. Giá trị nhập trực tiếp phải là số đã bù.</small></details>'
 }
 $('#work').innerHTML=box('Phiếu Bài 3 <span id="saved" class="counter">'+(blocked?'Lưu JSON':'Phiếu đo')+'</span>','<div class="form student">'+meta('name','Họ tên')+meta('student','MSSV')+meta('group','Nhóm')+meta('date','Ngày đo')+'</div><div class="spread"><small id="progress3"></small><div class="actions">'+btn('csv','CSV')+btn('allPrint','In cả bài')+'</div></div>')+
 '<div class="reportGrid"><div>'+box('1. '+p.code+' · Thông số tính',form(d,p)+'<p class="muted">Giá trị mặc định theo sơ đồ. Giả định nguồn sin 50 Hz, mỗi diode sụt 0,7 V. Chỉnh lại theo yêu cầu lớp. Thay Vi chuẩn nếu cần tính lại theo nguồn của nhóm. Số đo được lưu riêng.</p>'+btn('applyInput',p.dual?'Dùng Vi₁ DMM làm chuẩn chung':'Dùng Vi DMM làm chuẩn','pale')+'<small>Chỉ khi bạn muốn tính lý thuyết theo nguồn đo được.</small>')+
 box('2. Số đọc VOM / DMM',guideMeasure(p)+'<div class="form">'+signals.map(k=>real(k+'M',desc[k]+(k.startsWith('ac')?' · RMS tùy chọn':''),vUnits)).join('')+'</div>'+hint('Đo Vi ở V~ và Vo ở V⎓. Không dùng thang dòng để điền cột ID. Web tính dòng từ điện áp và tải. Chỉ nhập gợn khi có RMS riêng của phần AC. '+(p.dual?'Vi₁ và Vi₂ đều so với 6~. Ghi Vo₂ âm khi que đen ở 6~.':'')))+
 box('3. Số đọc máy hiện sóng',signals.map(block).join(''))+'</div><div>'+box('Kết quả và sai số · '+(p.fig?'Hình '+p.wave:'bổ sung'),'<div id="tables"></div>')+'<div class="mt">'+box('Quy ước của bảng',hint('ID là dòng trung bình qua từng diode, suy ra từ tải thuần trở. m = 1 cho bán kỳ, m = 2 khi mỗi diode dẫn xen kẽ trong mạch toàn kỳ cân bằng. Dòng tải IL được tính riêng. Ô trống hiển thị —.')+'<p>'+teach(p)+'</p>')+'</div></div></div>'+
 box('4. Dạng sóng theo số đo','<p class="muted">Nhập thang dọc, thang thời gian và số đọc OSC để dựng hình gần đúng. Vệt DC dùng mức trung bình và biên độ gợn đã đo. Khi thiếu biên độ gợn, web ước lượng từ R và C. Để chép đúng vệt, đặt mốc 0 ở giữa rồi bấm từng điểm từ trái sang phải trên lưới. Các điểm tự chấm thay đường ước lượng, không đổi số đo.</p><div id="plots" class="realWaves"></div>')+
 box('5. Nhận xét','<div id="trend"></div><label>Quan sát riêng · '+p.code+'<textarea data-real="note" maxlength="1700">'+esc(d.note)+'</textarea></label><label>Kết luận chung · phần III.3<textarea data-meta="general" maxlength="2200">'+esc(rec.general)+'</textarea></label><div class="actions foot">'+btn('copy','Sao chép bảng')+btn('single','In mạch này','main')+'<a class="btn" href="#tk/'+id+'">Bài thiết kế 18 V →</a></div>')+
 '<div id="allRows"></div>'
 for(const el of all('[data-meta]'))el.oninput=()=>{rec[el.dataset.meta]=el.value;save()}
 const change=(k,el)=>{
  save()
  if(k!=='note'){
   let bad=el.tagName==='INPUT'&&el.value!==''&&num(el.value,k.startsWith('dc')&&!k.endsWith('S')&&!k.endsWith('T'))===null
   el.setAttribute('aria-invalid',String(bad))
   updateReport()
  }
 }
 bindFields('data-real',d,change);bindFields('data-param',d,change)
 $('#plots').onclick=e=>{
  const undo=e.target.closest('[data-undo]')
  if(undo){d[undo.dataset.undo+'P'].pop();save();updateReport();return}
  const target=e.target.closest('[data-plot] svg')
  if(!target)return
  const k=target.parentNode.dataset.plot,pts=d[k+'P'],q=measured(d,k)
  if(!(q.units>0&&q.t>0))return msg('Nhập V/div và Time/div của hình này trước.')
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(target.getScreenCTM().inverse())
  const x=(pt.x-40)/50,y=(196-pt.y)/40
  if(x<0||x>10||Math.abs(y)>4)return
  if(pts.length>=256)return msg('Tối đa 256 điểm mỗi vệt.')
  pts.push([+x.toFixed(3),+y.toFixed(3)]);save();updateReport()
 }
 $('#applyInput').onclick=()=>{
  const m=measured(d,'vi').m
  if(!(m>0&&m<=50))return msg('Cần số đo Vi DMM hợp lệ theo V hoặc mV.')
  const el=$('[data-param="vi"]')
  el.value=fmt(m/unit[d.viU],9);el.dispatchEvent(new Event('input'))
  msg('Đã cập nhật Vi chuẩn theo số DMM. Các ô thực đo được giữ nguyên.')
 }
 $('#single').onclick=()=>printReport(false)
 $('#allPrint').onclick=()=>printReport(true)
 $('#csv').onclick=toCsv
 $('#copy').onclick=async()=>{
  const text=p.code+' · '+p.short+'\n'+all('#tables table').map(t=>t.innerText).join('\n')+'\n'+$('#trend').innerText+'\n'+d.note
  try{await navigator.clipboard.writeText(text);msg('Đã sao chép bảng và nhận xét')}catch{
   $('#popup').innerHTML='<textarea rows="10">'+esc(text)+'</textarea>'+btn('close','Đóng')
   $('#close').onclick=()=>$('#popup').close();$('#popup').showModal();$('#popup textarea').select()
  }
 }
 updateReport()
}
function compareLine(p,d){
 return (p.dual?[0,1]:[0]).map(j=>{
  const L=results(p,d,j).lines,delta=L.slice(1).map(v=>perr(L[0].dc,v.dc))
  return '<p>'+(p.dual?'Nhánh '+(j+1)+' · ':'')+(delta.includes(null)?'Cần cả Vo DC từ DMM và OSC để so sánh sai số.':'Sai số điện áp của DMM là '+fmt(delta[0],3)+'%, của OSC là '+fmt(delta[1],3)+'%. '+(Math.abs(delta[0]-delta[1])<1e-5?'Hai sai số bằng nhau.':(delta[0]<delta[1]?'DMM':'OSC')+' gần kết quả lý thuyết hơn trong lần đo này.'))+'</p>'
 }).join('')
}
function overview(){
 let list=[['Mạch','Tải và tụ','Vo LT (V)','r LT (%)','Δ VOM (%)','Δ OSC (%)']]
 let errs=[[],[]],rip=[[],[]]
 for(const p of parts){
  const d=rec.rows[p.index]
  for(const j of p.dual?[0,1]:[0]){
   const L=results(p,d,j).lines
   for(let i=0;i<2;i++){
    const v=perr(L[0].dc,L[i+1].dc),r=perr(L[0].rip,L[i+1].rip)
    if(v!=null)errs[i].push(v)
    if(r!=null)rip[i].push(r)
   }
   list.push([p.code+(p.dual?' · '+(j+1):''),fmt(value(d,j?'r2':'r'))+' Ω · '+(p.c?fmt((value(d,j?'c2':'c')??NaN)*1e6)+' µF':'—'),present(L[0].dc),present(L[0].rip),present(perr(L[0].dc,L[1].dc)),present(perr(L[0].dc,L[2].dc))])
  }
 }
 const half=parts.slice(0,6).map(p=>results(p,rec.rows[p.index]).lines)
 const halfErr=(i,k)=>half.map(L=>perr(L[0][k],L[i][k])).filter(v=>v!=null)
 const range=ar=>ar.length?fmt(Math.min(...ar),3)+'–'+fmt(Math.max(...ar),3)+'% ('+ar.length+' kết quả)':'chưa đủ số'
 return '<h3>So sánh sáu trường hợp bán kỳ và các mạch toàn kỳ</h3>'+table(list)+'<p>Bản PDF không có Hình 3-7 và 3-8. Hàng bổ sung dùng 1 kΩ không tụ để đối chiếu sáu trường hợp, không gán số hình của thầy.</p>'+
 '<h3>Nhận xét bán kỳ · trang 33</h3><p>Không tụ, điện áp trở về 0 mỗi chu kỳ. Có tụ, vệt ra gồm đoạn nạp ngắn rồi xả qua R. Ở cùng tần số, r xấp xỉ tỉ lệ nghịch với tích RC. So sánh 3-3 và 3-9 khi giữ đúng linh kiện đề bài. Tích RC bằng nhau dù tải và tụ khác nhau.</p>'+[1,2].map(i=>'<p>'+labels3[i]+' · Riêng bán kỳ, sai số Vo '+range(halfErr(i,'dc'))+'. Sai số r '+range(halfErr(i,'rip'))+'.</p>').join('')+'<h3>Toàn bài · các cặp có số đo</h3>'+[0,1].map(i=>'<p>'+labels3[i+1]+' · Khoảng sai số điện áp '+range(errs[i])+'. Khoảng sai số độ gợn '+range(rip[i])+'.</p>').join('')+
 '<h3>Chuẩn bị và câu hỏi trang 40</h3><p><b>Thông số cần kiểm tra.</b> Nguồn AC hiệu dụng và tần số, điện áp DC, dòng tải, độ gợn, dòng thuận và dòng xung diode, điện áp ngược chịu được, công suất tải, điện áp làm việc và dòng gợn của tụ.</p>'+
 '<p><b>Ảnh hưởng của R và C.</b> Khi R giảm, dòng tải tăng và tụ xả nhanh hơn. Khi C tăng, điện áp giảm chậm hơn giữa hai đỉnh. Với cùng R và C, toàn kỳ nạp hai lần mỗi chu kỳ. Sai lệch thực tế còn do sụt áp diode thay đổi theo dòng, dung sai, điện trở nguồn và dải đo máy.</p>'+
 '<p><b>Điểm giữa hay cầu.</b> Điểm giữa cần hai nửa cuộn cân bằng và hai diode. Mỗi lượt qua một diode. Cầu dùng bốn diode, mỗi lượt qua hai diode và chỉ cần một cuộn AC. Cùng tần số nguồn, cả hai cho gợn ở 2f.</p>'+
 '<p><b>Chọn tụ.</b> Tính C tối thiểu theo tải lớn nhất và giới hạn gợn. Chừa dung sai, kiểm tra điện áp khi không tải, dòng gợn cho phép, nhiệt độ, cực tính và dòng nạp ban đầu. Tăng C quá mức có thể làm dòng đỉnh lớn hơn.</p><p><b>Điều rút ra.</b> Phân biệt điện áp hiệu dụng đầu vào, mức DC đầu ra và gợn AC. Kiểm tra chiều diode, tụ và điểm mốc trước mỗi lượt đo. Bổ sung kết luận từ số liệu của chính nhóm vào ô Kết luận chung.</p>'
}
function updateReport(){
 const p=part,d=rec.rows[id],signals=signalList(p)
 const closed=all('#tables details:not([open])').map(e=>e.id)
 $('#tables').innerHTML=(d.note.includes('Có số mô phỏng')?trialTag:'')+analysis3(p,d)
 for(const k of closed)if($('#'+k))$('#'+k).open=false
 $('#plots').innerHTML=signals.map(k=>waveReal(p,d,k)).join('')
 $('#trend').innerHTML=compareLine(p,d)
 $('#allRows').innerHTML=box('Tổng hợp Bài 3',overview())
 const count=parts.filter(v=>signalList(v).filter(k=>!k.startsWith('ac')).every(k=>{const q=measured(rec.rows[v.index],k);return q.m!=null&&q.osc!=null})).length
 $('#progress3').textContent=count+'/12 mạch đủ áp vào và DC trên hai máy'
}
function printReport(allCases){printAll=allCases;preparePrint();window.print()}
function blankMeasure(p,d){
 return !d.note&&signalList(p).every(k=>!d[k+'P'].length&&['M','R','N','T','S'].every(j=>!d[k+j]))
}
function labNotes(p){
 return '<div class="labNotes"><h3>Lượt đo · chỉ dùng thứ cấp thấp áp cách ly đã được giảng viên xác nhận</h3>'+
 measuringPlan(p)+'<p>* RMS gợn AC trên DMM là tùy chọn. Tắt nguồn và kiểm tra tụ đã xả an toàn trước khi đổi dây.</p>'+
 '<p>'+caution(p)+'</p><p>Nhận xét ....................................................................................................................................................................</p></div>'
}
function preparePrint(){
 const header='<h1>Bài 3 · Mạch chỉnh lưu</h1><p>'+['Họ tên','MSSV','Nhóm','Ngày'].map((k,j)=>k+' &nbsp; '+esc(rec[['name','student','group','date'][j]]||'..................')).join(' &nbsp; ')+'</p>'
 let s=header
 if(page==='tk')s+=designBody(true)
 else{
  if(printAll)s+=overview()+'<p class="notes">'+esc(rec.general)+'</p>'
  for(const p of printAll?parts:[part]){
   const d=rec.rows[p.index],empty=blankMeasure(p,d)
   s+='<section class="'+(printAll?'sheet':'')+(empty?' worksheet':'')+'"><h2>'+p.code+' · '+p.name+'</h2><div class="schem">'+schematic(p)+'<p>'+teach(p)+'</p></div>'+ 
   '<p>'+['vi','f','r',...(p.c?['c']:[]),...(p.dual?['r2','c2']:[]),'vd'].map(k=>k.toUpperCase()+' = '+esc(d[k]||'—')+' '+esc(d[k+'U'])).join(' &nbsp; · &nbsp; ')+'</p>'+
   '<div class="realWaves">'+signalList(p).map(k=>waveReal(p,d,k,true)).join('')+'</div><h3>Kết quả và sai số</h3>'+analysis3(p,d,true)+(empty?labNotes(p):'<div class="printCompare">'+compareLine(p,d)+'<p class="notes">'+esc(d.note)+'</p></div>')+'</section>'
  }
  if(printAll)s+='<section class="sheet">'+designBody(true)+'</section>'
  else s+='<p class="notes">'+esc(rec.general)+'</p>'
 }
 $('#paper').innerHTML=s
 all('#paper .worksheet .tablepair td').forEach(td=>{if(td.textContent.includes('—'))td.textContent=td.textContent.replaceAll('—','         ')})
}
function download3(data,name,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function toCsv(){
 const out=[]
 for(const p of parts){
  const d=rec.rows[p.index],q=rowsTable(p,d)
  out.push([p.code,p.name,p.short],['Vi (V)','f (Hz)','R (Ω)','C (F)','R2 (Ω)','C2 (F)','VF (V)'],['vi','f','r','c','r2','c2','vd'].map(k=>!p.dual&&k.endsWith('2')?'':present(value(d,k),10)),...q.rows,...q.err,['Đại lượng','DMM (V)','Số ô','V/ô','Đầu dò','s/ô','Đọc trực tiếp (V)'])
  signalList(p).forEach(k=>{let q=measured(d,k);out.push([desc[k],...[q.m,q.n,q.units,q.gain,q.t,q.r].map(v=>present(v,9))])})
  out.push(['Nhận xét',d.note],[])
 }
 out.push(['Kết luận',rec.general])
 const cell=v=>{const s=String(v??'');return '"'+(/^\s*[=+@-]/.test(s)&&num(s,true)===null?"'":'')+s.replaceAll('"','""')+'"'}
 download3('\uFEFF'+out.map(r=>r.map(cell).join(';')).join('\r\n'),'Bai-3-chinh-luu.csv','text/csv;charset=utf-8')
}
function openData(){
 const dlg=$('#popup')
 dlg.innerHTML='<div class="spread"><h2>Dữ liệu Bài 3</h2>'+btn('close','Đóng','text')+'</div><p>Số liệu báo cáo và điểm đã chấm được lưu riêng trên trình duyệt này. Tải JSON để mang sang máy khác. Chỉ nút Ghi kết quả vào báo cáo mới chuyển số mô phỏng vào phiếu.</p><div class="actions foot">'+btn('backup','Tải JSON','main')+btn('restoreData','Mở JSON')+btn('exportCSV','Xuất CSV')+'</div><input type="file" accept=".json" id="upload" hidden><p id="valid"></p>'
 $('#close').onclick=()=>dlg.close()
 $('#backup').onclick=()=>download3(JSON.stringify(rec,null,2),'MachLab-Bai-3.json','application/json')
 $('#exportCSV').onclick=toCsv
 $('#restoreData').onclick=()=>$('#upload').click()
 $('#upload').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f)return
   if(f.size>1400000)throw Error()
   const data=validate(JSON.parse(await f.text()))
   if(!confirm('Thay phiếu Bài 3 hiện tại bằng kết quả đã chọn?'))return
   rec=data;blocked=false;save();dlg.close();route()
  }catch{$('#valid').textContent='Tệp không hợp lệ. Chọn JSON xuất từ Bài 3.'}
 }
 dlg.showModal()
}
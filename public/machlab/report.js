'use strict'
const BJT=['','Ngắt','Dẫn','Bão hòa','Tích cực','Chưa xác định'],LED=['','Sáng','Tắt']
const ff=(x,n=5)=>fmt(x,n)
const getV=(d,k,u='V')=>{const a=num(d[k],true);return a===null?null:a*(units[d[k+'U']||u]||1)}
const field11=(d,k,label,u,attr='entry')=>{
 const choice=Array.isArray(u),data=' data-'+attr+'="'+k+'"',v=d[k]||'',entry=attr==='entry'
 let inner=choice?'<select'+data+'>'+opt(u,v)+'</select>':'<span class="field"><input'+data+' type="text" maxlength="16" value="'+esc(v)+'" placeholder="'+(entry?'Chưa đo':'')+'">'+(opts[u]?'<select data-'+attr+'="'+k+'U" aria-label="Đơn vị '+esc(label)+'">'+opt(opts[u],d[k+'U']||u)+'</select>':u?'<i>'+esc(u)+'</i>':'')+'</span>'
 return '<label>'+esc(label)+(entry?'<small class="simlabel" data-marker="'+k+'"></small>':'')+inner+'</label>'
}
function paramsForm(p,d){return '<div class="readingGrid">'+keys(p).map(k=>field11(d,k,p.def[k][0],p.def[k][1],'params')).join('')+'</div>'}
function bindData(d,attr,change){
 for(const el of all('[data-'+attr+']')){
  const k=el.dataset[attr]
  el[el.tagName==='SELECT'||page==='lap'?'onchange':'oninput']=()=>{
   if(k.endsWith('U')){
    const b=k.slice(0,-1),a=num(d[b],true),src=d[k]||el.options[0].value
    if(a!==null)d[b]=$('[data-'+attr+'="'+b+'"]').value=fmt(a*units[src]/units[el.value],12)
   }
   d[k]=el.value
   if(el.tagName==='INPUT')el.setAttribute('aria-invalid',String(el.value!==''&&num(el.value,true)===null))
   change(k)
  }
 }
}
function table11(rows){
 return '<div class="scroll"><table class="t11"><tbody>'+rows.map((row,j)=>'<tr>'+row.map((v,i)=>{const tag=i&&j?'td':'th';return '<'+tag+'>'+esc(v)+'</'+tag+'>'}).join('')+'</tr>').join('')+'</tbody></table></div>'
}
function display(r,field,blank=false){
 const [k,,u]=field,v=Array.isArray(u)?r.m[k]:getV(r.m,k,u)
 const a=Array.isArray(u)?v:v==null?null:fmt(v/(units[u]||1),6)
 return !a?blank?'':'—':a+(r.origin[k]?' *':'')
}

function chart(sets,title,xlab,ylab){
 const data=sets.flatMap(s=>s[1]).filter(pt=>pt.every(Number.isFinite)),xs=data.map(z=>z[0]),ys=data.map(z=>z[1])
 let x0=Math.min(...xs,0),x1=Math.max(...xs,0),y0=Math.min(...ys,0),y1=Math.max(...ys,0)
 if(x0===x1)x1++
 if(y0===y1)y1++
 let g='<rect width="520" height="286" rx="12" fill="#f2f8fb"/>'
 const X=x=>78+412*(x-x0)/(x1-x0),Y=y=>230-182*(y-y0)/(y1-y0)
 const txt=(x,y,t,a='middle')=>'<text fill="#294b5f" x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="14">'+esc(t)+'</text>'
 const tick=n=>Math.abs(n)>99999||Math.abs(n)<.001&&n!==0?n.toExponential(1):fmt(n,3)
 for(let i=0;i<=4;i++){
  let x=x0+i*(x1-x0)/4,y=y0+i*(y1-y0)/4
  g+='<path d="M'+X(x)+' 48v182M78 '+Y(y)+'h412" stroke="#c8dae3"/>'+txt(X(x),252,tick(x))+txt(71,Y(y)+5,tick(y),'end')
 }
 g+='<path d="M'+X(0)+' 48v182M78 '+Y(0)+'h412" stroke="#708ea1"/>'+txt(17,24,ylab,'start')+txt(497,24,title,'end')+txt(490,276,xlab,'end')
 for(const [col,points,dots=true] of sets){
  let prev=false,path='',marks=''
  for(const [x,y] of points){
   if(!Number.isFinite(x)||!Number.isFinite(y)){prev=false;continue}
   path+=(prev?'L':'M')+X(x).toFixed(2)+' '+Y(y).toFixed(2);prev=true
   if(dots)marks+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4.1" stroke="white" fill="'+col+'"><title>('+fmt(x,6)+' | '+fmt(y,6)+')</title></circle>'
  }
  g+='<path d="'+path+'" fill="none" stroke="'+col+'" stroke-width="2.5"/>'+marks
 }
 return svg(520,286,g,title)
}
const teal='#008674',amber='#bd5c13',blue='#2358bb'
const chartLegend='<p class="legend"><b>Mô hình</b> <b>Số tự nhập</b> <b>Số tập đo *</b></p>'
function math11(p,r,i,print=false){
 const a=param(p,r.d)
 if(!valid(p,a))return hint(rangeHelp(p),'warn')
 return equations(p,r,i,a,print)
}
function charts(p,r){const a=param(p,r.d);return valid(p,a)?plots(p,r,a):''}
const changeBoard=p=>p.type==='rail'
function completion(p,r){
 const items=p.rows.flatMap((_,i)=>fields11(p,i))
 const ok=items.filter(f=>display(r,f)!=='—')
 return '<p class="progressLine">'+ok.length+' / '+items.length+' ô số đo · '+ok.filter(([k])=>r.origin[k]).length+' ô mô phỏng.'+(p.rows.length>1?' Bấm tiêu đề cột để nhập.':'')+'</p>'
}
function inventory(){
 return parts.map(p=>{
  const r=doc.items[p.idx],points=p.rows.flatMap((_,i)=>fields11(p,i).map(f=>({i,key:f[0],sim:!!r.origin[f[0]],ok:display(r,f)!=='—'})))
  return {p,points,manual:points.filter(x=>x.ok&&!x.sim).length,sim:points.filter(x=>x.ok&&x.sim).length}
 })
}
function coverage(){
 const list=inventory(),total=list.reduce((s,v)=>s+v.points.length,0),manual=list.reduce((s,v)=>s+v.manual,0),sim=list.reduce((s,v)=>s+v.sim,0)
 $('#coverage').innerHTML='<div class="actionRow">'+btn('review','Rà soát cả bài','pale')+'<span>'+manual+' ô tự nhập · '+sim+' ô tập đo · '+(total-manual-sim)+' ô trống</span></div><div class="meterBar"><b class="measured" style="width:'+100*manual/total+'%"></b><b class="practice" style="width:'+100*sim/total+'%"></b></div>'
 $('#review').onclick=()=>{
  const dlg=$('#popup')
  dlg.innerHTML='<div id="completionMap"><div class="spread"><h2>Rà soát số đã ghi</h2>'+btn('close','Đóng')+'</div><div class="tally">Chọn mạch để đến lượt đầu còn ô trống hoặc số mô phỏng. Bộ đếm gồm các ô luyện thêm. Kiểm tra yêu cầu từng bảng trong giáo trình khi nộp.</div>'+list.map(v=>'<a href="#so/'+v.p.idx+'" class="'+(v.p===part?'current':'')+'" data-item="'+v.p.idx+'">'+v.p.name+'<small>'+v.manual+'/'+v.points.length+' tự nhập · '+v.sim+' *</small></a>').join('')+'</div>'
  $('#close').onclick=()=>dlg.close()
  for(const el of all('#completionMap a'))el.onclick=e=>{
   e.preventDefault()
   const index=+el.dataset.item,s=labs[index],first=list[index].points.find(a=>!a.ok||a.sim)
   if(first){
    s.i=first.i;s.mode='';if(changeBoard(parts[index]))s.n=0
   }
   dlg.close()
   history.pushState(null,'','#so/'+index);route()
   if(first)$('[data-entry="'+first.key+'"]')?.focus()
  }
  dlg.showModal()
 }
}
function report(){
 const p=part,r=doc.items[id],s=state
 const meta=[['name','Họ tên'],['student','MSSV'],['group','Nhóm'],['date','Ngày đo']].map(([k,l])=>'<label>'+l+'<input maxlength="80" data-person="'+k+'" value="'+esc(doc[k])+'"></label>').join('')
 $('#work').innerHTML='<div class="report11">'+box('Phiếu thực hành · '+p.name+'<span class="counter" id="saved">'+(lesson==='IC'?'Phụ lục IC':'Bài '+lesson)+'</span>','<div class="readingGrid">'+meta+'</div><div class="actions foot">'+btn('full','In cả bài','main')+btn('csv','Xuất CSV')+btn('copy','Chép bảng')+'</div><div id="coverage" class="coverage"></div>')+
 '<div class="reportGrid"><div>'+box('1. Thông số để tính',paramsForm(p,r.d)+special(p))+box('2. Nhập số đọc '+('tại lớp'),select('row','Chọn cột hoặc lượt',rows(p).map((v,i)=>[i,v]),s.i)+'<div class="readingGrid">'+fields11(p,s.i).map(([k,l,u])=>field11(r.m,k,l,u)).join('')+'</div><div id="status11"></div><div class="actions foot"><a class="btn" href="#do/'+id+'">Tập đo</a>'+btn('next','Lượt tiếp →','pale')+btn('clearSim','Bỏ số tập đo','text')+'</div>')+'</div><div>'+box('3. Kết quả · trang '+p.pg,'<div id="table11"></div>')+box('4. Công thức và thay số','<div id="math11"></div>')+'</div></div>'+
 '<div id="plots11"></div>'+box('5. Giải thích và nhận xét','<div id="explain11"></div><label>Nhận xét mạch này<textarea id="note" maxlength="2200">'+esc(r.notes)+'</textarea></label><label>Kết luận '+(lesson==='IC'?'Phụ lục IC':'Bài '+lesson)+'<textarea id="general" maxlength="2600">'+esc(doc.general)+'</textarea></label>')+'</div>'
 const move=i=>{s.i=i;s.mode='';s.tips=[];if(changeBoard(p))s.n=0;report()}
 if(p.rows.length===1)$('#next').hidden=true
 $('#row').onchange=e=>move(+e.target.value)
 if(p.def.onset&&typeof onset==='function'){
  const v=onset(p)
  if(v!==null){
   const e=$('[data-params="onset"]').closest('.readingGrid')
   e.insertAdjacentHTML('afterend',btn('takeOnset','Lấy Viôđ ≈ '+fmtU(v)+' từ bảng trước','pale')+hint('Ước tính theo ngưỡng 0,1 V. '+(Object.keys(doc.items[p.idx-1].origin).length?'Bảng trước có số tập đo *.':'Dùng số tự nhập của bạn.')))
   $('#takeOnset').onclick=()=>{r.d.onset=fmt(v,8);r.d.onsetU='V';s.d={...r.d};save();report()}
  }
 }
 $('#next').onclick=()=>move((s.i+1)%rows(p).length)
 for(let el of all('[data-person]'))el.oninput=()=>{doc[el.dataset.person]=el.value;save()}
 $('#note').oninput=e=>{r.notes=e.target.value;save()};$('#general').oninput=e=>{doc.general=e.target.value;save()}
 $('a[href="#do/'+id+'"].btn').onclick=()=>{if(valid(p,param(p,r.d)))s.d={...r.d}}
 $('#clearSim').onclick=()=>{
  if(!confirm('Chỉ xóa các số mô phỏng có dấu * trong bảng này? Số tự nhập vẫn được giữ.'))return
  for(const k of Object.keys(r.origin)){delete r.m[k];delete r.m[k+'U']}
  r.origin={};save();report()
 }
 $('#full').onclick=()=>print11(true);$('#csv').onclick=csv11
 $('#copy').onclick=async()=>{const txt=grid(p,r).map(row=>row.join('\t')).join('\n')
 try{await navigator.clipboard.writeText(txt);msg('Đã chép bảng.')}catch{$('#popup').innerHTML='<textarea>'+esc(txt)+'</textarea>'+btn('close','Đóng');$('#popup').showModal();$('#popup textarea').select();$('#close').onclick=()=>$('#popup').close()}}
 function update(){
  coverage()
  const sim=Object.keys(r.origin).length
  $('#clearSim').hidden=!sim
  $('#status11').innerHTML=sim?hint('Dấu * là số mô phỏng. Gõ số máy thật để thay từng ô.'):hint('Để trống số chưa đo. Có thể nhập dấu phẩy hoặc dấu chấm.')
  for(let e of all('[data-marker]'))e.textContent=r.origin[e.dataset.marker]?' · mô phỏng':''
  $('#table11').innerHTML=(sim?trialTag:'')+table11(grid(p,r))+completion(p,r)
  for(let [i,e] of all('#table11 tr:first-child th').entries())if(i>0&&i<=p.rows.length&&p.rows.length>1){
   e.innerHTML='<button class="colPick '+(i-1===s.i?'here':'')+'">'+esc(e.textContent)+'</button>'
   e.firstChild.onclick=()=>move(i-1)
  }
  const wrap=$('#table11 .scroll'),current=$('#table11 .here')
  if(current&&wrap)wrap.scrollLeft=Math.max(0,current.getBoundingClientRect().x-wrap.getBoundingClientRect().x-wrap.clientWidth/2)
  
  $('#math11').innerHTML=math11(p,r,s.i)
  $('#explain11').innerHTML=answers(p,r)
  const graph=charts(p,r);$('#plots11').innerHTML=graph?box('Đồ thị và dạng sóng',graph):''
 }
 bindData(r.d,'params',()=>{if(valid(p,param(p,r.d)))s.d={...r.d}; save();update()})
 bindData(r.m,'entry',k=>{if(!k.endsWith('U'))delete r.origin[k];save();update()})
 update()
}
function print11(full){printAll=full;printPage();window.print()}
function printPage(){
 let html='<h1>'+(lesson==='IC'?'Phụ lục IC':'Bài '+lesson)+' · '+titleLesson+'</h1><p>'+['Họ tên','MSSV','Nhóm','Ngày'].map((k,j)=>k+' '+esc(doc[['name','student','group','date'][j]]||'................')).join(' · ')+'</p>'
 if(printAll)html+=theoryText()+'<p class="notes">'+esc(doc.general)+'</p>'
 for(let p of printAll?parts:[part]){
  const r=doc.items[p.idx],sim=Object.keys(r.origin).length
  html+='<section class="'+(printAll?'sheet':'')+'"><h2>'+p.name+' · trang '+p.pg+'</h2><div class="schem">'+figure(p)+'<div>'+special(p)+'</div></div>'+
   '<p>'+keys(p).map(k=>p.def[k][0]+' '+esc(r.d[k]||'—')+' '+esc(r.d[k+'U'])).join(' · ')+'</p>'+
   (sim?'<p>* Số mô phỏng dùng để luyện</p>':'')+table11(grid(p,r,true))+charts(p,r)
  for(let i=0;i<rows(p).length;i++)if(i===0||fields11(p,i).some(([k])=>r.m[k]!==undefined&&r.m[k]!==''))html+='<h3>'+rows(p)[i]+'</h3>'+math11(p,r,i,true)
  html+=answers(p,r)+'<p class="notes">'+esc(r.notes||'Nhận xét ..........................................................................................................')+'</p></section>'
 }
 $('#paper').innerHTML=html.replaceAll('Chờ số thực đo','').replaceAll('— ms/ô','........ ms/ô')
}
function download(data,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('.csv')?'text/csv;charset=utf-8':'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
}
function csv11(){
 const data=[['* Số mô phỏng'],...parts.flatMap(p=>{const r=doc.items[p.idx];return [[p.name,'trang '+p.pg],...keys(p).map(k=>[p.def[k][0],r.d[k],r.d[k+'U']]),...grid(p,r),['Nhận xét',r.notes],[]]}),['Kết luận',doc.general]]
 download('\uFEFF'+data.map(row=>row.map(a=>{const v=String(a);return '"'+(/^\s*[=+@-]/.test(v)&&num(v,true)===null?"'":'')+v.replaceAll('"','""')+'"'}).join(';')).join('\r\n'),'Bai-'+lesson+'.csv')
}
function dataDialog(){
 const dlg=$('#popup')
 dlg.innerHTML='<div class="spread"><h2>Dữ liệu '+(lesson==='IC'?'Phụ lục IC':'Bài '+lesson)+'</h2>'+btn('close','Đóng')+'</div><p>Số đo được lưu trên trình duyệt. Bản JSON chứa tất cả phiếu, thông số và dấu mô phỏng.</p><div class="actions">'+btn('backup','Tải JSON','main')+btn('load','Mở JSON')+btn('csv11','Xuất CSV')+'</div><input id="restore" type="file" hidden accept=".json"><p id="err"></p>'
 $('#close').onclick=()=>dlg.close();$('#backup').onclick=()=>download(JSON.stringify(doc),'Bai-'+lesson+'.json');$('#csv11').onclick=csv11;$('#load').onclick=()=>$('#restore').click()
 $('#restore').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>1200000)throw Error();const data=validate(JSON.parse(await f.text()))
  if(!confirm('Thay các phiếu '+(lesson==='IC'?'Phụ lục IC':'Bài '+lesson)+' bằng bản lưu đã chọn?'))return
  doc=data;labs.forEach((s,i)=>{s.d={...data.items[i].d};s.n=0;Object.assign(s,{live:false,sel:'',msg:'',tips:[],safe:false,split:false})});blocked=false;save();dlg.close();render()
 }catch{$('#err').textContent='Tệp không hợp lệ.'}}
 dlg.showModal()
}

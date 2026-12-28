'use strict'
const BJT=['','Ngắt','Dẫn','Bão hòa','Tích cực','Chưa xác định'],LED=['','Sáng','Tắt']
const ff=(x,n=5)=>fmt(x,n)
const getV=(d,k,u='V')=>{const a=num(d[k],true);return a===null?null:a*(units[d[k+'U']||u]||1)}
const columns=p=>{
 const g=[['va','VA','V'],['vb','VB','V'],['be1','VBE1','V'],['be2','VBE2','V'],['ce1','VCE1','V'],['ce2','VCE2','V'],['q1','TT Q1',BJT],['q2','TT Q2',BJT],['led','LED',LED]]
 const sat=[['vbe','VBE','V'],['vce','VCE','V'],['ib','IB','µA'],['ic','IC','mA'],['q','TT BJT',BJT]]
 if(p.type==='rb')return [...sat.slice(1,4),['q','TT BJT',['','Ngắt','Khuếch đại','Bão hòa']]]
 return p.type==='sat'?sat:p.type==='not'?[g[0],...sat,g[8]]:g
}
const field11=(d,k,label,u,attr='entry')=>{
 const choice=Array.isArray(u),data=' data-'+attr+'="'+k+'"',v=d[k]||'',entry=attr==='entry'
 let inner=choice?'<select'+data+'>'+opt(u,v)+'</select>':'<span class="field"><input'+data+' type="text" maxlength="16" value="'+esc(v)+'" placeholder="'+(entry?'Chưa đo':'')+'">'+(opts[u]?'<select data-'+attr+'="'+k+'U" aria-label="Đơn vị '+esc(label)+'">'+opt(opts[u],d[k+'U']||u)+'</select>':u?'<i>'+esc(u)+'</i>':'')+'</span>'
 return '<label>'+esc(label)+(entry?'<small class="simlabel" data-marker="'+k+'"></small>':'')+inner+'</label>'
}
function paramsForm(p,d){return '<div class="readingGrid">'+keys(p).map(k=>field11(d,k,defs[k][0],defs[k][1],'params')).join('')+'</div>'}
function bindData(d,attr,change){
 for(const el of all('[data-'+attr+']')){
  const k=el.dataset[attr]
  el[el.tagName==='SELECT'||page==='lap'?'onchange':'oninput']=()=>{
   if(k.endsWith('U')){
    const b=k.slice(0,-1),a=num(d[b],true),src=d[k]||el.options[0].value
    if(a!==null)d[b]=$('[data-'+attr+'="'+b+'"]').value=fmt(a*units[src]/units[el.value],10)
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
const ttlCols=['voh','vol','vih','vil']
const times=[['n','N ngang','ô'],['t','Time/div','ms'],['top','Đỉnh base','V'],['bot','Đáy base','V'],['hi','Mức cao Vo','V'],['lo','Mức thấp Vo','V']]
function fields11(p,i){
 if(p.type==='ttl')return i?[['r'+i+'_out','VOUT','V']]:ttlCols.map(k=>[k,k.toUpperCase(),'V'])
 if(p.type==='osc')return times.map(([k,l,u])=>[(i?'b':'a')+k,l,u])
 if(p.type==='lamp')return [['r'+i+'_qt',i?'R2 · che tối':'R1 · sáng','kΩ'],['r'+i+'_led','Đèn sau khi lắp lại',LED],['r'+i+'_vr','VR khi thử','kΩ']]
 return columns(p).map(([k,l,u])=>['r'+i+'_'+k,l,u])
}
function display(r,field,blank=false){
 const [k,,u]=field,v=Array.isArray(u)?r.m[k]:getV(r.m,k,u)
 const a=Array.isArray(u)?v:v==null?null:fmt(v/(units[u]||1),6)
 return !a?blank?'':'—':a+(r.origin[k]?' *':'')
}
function grid(p,r,print=false){
 const row=rows(p),a=param(p,r.d)
 const head=(i=0)=>fields11(p,i).map(([k,l,u])=>l+(typeof u==='string'?' ('+u+')':''))
 const values=i=>fields11(p,i).map(f=>display(r,f,print))
 if(p.type==='ttl')return [['Mức (V)',...ttlCols.map(k=>k.toUpperCase())],['Tham khảo TTL','≥ 2,4','≤ 0,4','≥ 2','≤ 0,8'],['Thực hành',...values(0)],['RL (Ω)','2000','1000','500',''],['RL xuống GND',...([1,2,3].map(i=>values(i)[0])),'V'],['RL lên VCC',...([4,5,6].map(i=>values(i)[0])),'V']]
 if(p.type==='sat')return [['VR3',...row],['VR3 + R2 (kΩ)',...vr.map(u=>a.r==null?'—':fmt(a.r/1000+u))],...head().map((l,j)=>[l,...row.map((_,i)=>values(i)[j])])]
 if(p.type==='rb')return [['RB',...row],...head().map((l,j)=>[l,...row.map((_,i)=>values(i)[j])]),['IC / IB',...row.map((_,i)=>{
  const ib=getV(r.m,'r'+i+'_ib','µA'),ic=getV(r.m,'r'+i+'_ic','mA')
  return ib>0&&ic!==null?fmt(ic/ib,3)+(r.origin['r'+i+'_ib']||r.origin['r'+i+'_ic']?' *':''):print?'':'—'
 })]]
 if(p.type==='lamp')return [['Trạng thái','R quang (kΩ)','Đèn','VR (kΩ)'],...row.map((v,i)=>[v,...values(i)])]
 return [[p.type==='osc'?'Kênh':p.type==='not'?'Đặt A':'A B',...head()],...row.map((v,i)=>[gates.includes(p.type)?['00','01','10','11'][i]:v,...values(i)])]
}
function theoryText(){
 return '<p><b>Cách đọc tên chân.</b> B là cực nền nhận điều khiển, C là cực góp và E là cực phát. VBE là điện áp chân B so với E. VCE là điện áp chân C so với E. Đặt đen ở E của đúng transistor, đỏ lần lượt ở B và C.</p><p><b>1 · Ngắt.</b> Với NPN, hai tiếp giáp B–E và B–C không được phân cực thuận đủ để dẫn. Mô hình lý tưởng xem chúng bị phân cực ngược. IB và IC gần 0. Trong bài này nối B về 0 V cũng có thể làm Q ngắt.</p>'+
 '<p><b>2 · Bão hòa.</b> Cả B–E và B–C phân cực thuận. Q như khóa đóng, VCE còn một điện áp nhỏ. Dòng IC do nguồn và tải giới hạn.</p>'+
 '<p><b>3 · Điều kiện.</b> '+mlMathSymbols('IC ≤ βIB')+'. Nếu βIB nhỏ hơn dòng mà tải cần, transistor ở vùng tích cực khi B–E dẫn và B–C phân cực ngược.</p>'+
 eq('4 · Ràng buộc ở mạch emitter nối mass với tải RC','I<sub>B</sub>',frac('V<sub>in</sub> − V<sub>BE</sub>','R<sub>B</sub>'))+
 eq('Dòng collector khi bão hòa','I<sub>C,sat</sub>',frac('V<sub>CC</sub> − V<sub>CE,sat</sub>','R<sub>C</sub>'))+
 eq('Cần RB ≤ giới hạn sau','R<sub>B,max</sub>','β R<sub>C</sub> · '+frac('V<sub>in</sub> − V<sub>BE</sub>','V<sub>CC</sub> − V<sub>CE,sat</sub>'))+
 '<p>β thay đổi theo linh kiện và dòng. Giá trị β = 150, VBE = 0,7 V và VCE,sat = 0,2 V chỉ là ví dụ. Một phép đo VCE riêng lẻ chưa đủ để kết luận Q bão hòa.</p>'
}
function chart11(sets,title,xlab,ylab,lo=0,hi=200){
 const max=Math.max(.001,...sets.flatMap(s=>s[1].map(a=>a[1])).filter(Number.isFinite))*1.12
 let g='<rect width="510" height="285" fill="#f3f8fa" rx="10"/>'
 const txt=(x,y,t,anchor='middle')=>'<text fill="#365366" font-size="14" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'
 const X=x=>59+422*(x-lo)/(hi-lo),Y=y=>235-186*y/max
 for(let i=0;i<=5;i++){
  const x=X(lo+i*(hi-lo)/5),y=Y(max*i/5)
  g+='<path d="M'+x+' 49v186M59 '+y+'h422" stroke="#ccdbe5"/>'+txt(x,255,fmt(lo+i*(hi-lo)/5,2))+txt(52,y+5,fmt(max*i/5,3),'end')
 }
 g+=txt(14,21,ylab,'start')+txt(479,278,xlab,'end')+txt(483,21,title,'end')
 for(const [color,pts] of sets){
  const a=pts.filter(v=>Number.isFinite(v[1])&&v[1]>=0)
  g+='<polyline points="'+a.map(v=>X(v[0])+','+Y(v[1])).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.5"/>'+a.map(([x,y])=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4" fill="'+color+'"/>').join('')
 }
 return svg(510,285,g,title)
}
function math11(p,r,i,print=false){
 const a=param(p,r.d),d=r.m,t=p.type
 if(!valid(p,a))return hint('Thông số ngoài dải. Hãy kiểm tra giá trị và đơn vị.','warn')
 const v=compute(p,a,i),read=(k,u='V')=>getV(d,'r'+i+'_'+k,u),m=read('vce'),ib=read('ib','µA'),ic=read('ic','mA')
 const {u,be,beta,sat,rc}=a
 if(['sat','rb','not'].includes(t)){
  let str=t==='rb'?eq('RB lớn nhất còn bão hòa','R<sub>B,max</sub>','βR<sub>C</sub> '+frac('VCC − VBE','VCC − VCE,sat'),fmt(beta)+' × '+fmt(rc)+' × '+frac(fmt(u)+' − '+fmt(be),fmt(u)+' − '+fmt(sat)),fmt(beta*rc*(u-be)/(u-sat)/1000,4)+' kΩ')+(v.ib>.05?hint('IB tính được là '+fmt(v.ib*1e3,1)+' mA, vượt mức tối đa 50 mA của 2SC1815. Không lắp giá trị này trên bộ thật.','warn'):''):t==='sat'?eq('Tổng trở base · '+rows(p)[i],'R<sub>B</sub>','R<sub>cố định</sub> + VR',fmt(a.r)+' + '+vr[i]*1000,fmt(v.rb)+' Ω')+
   eq('Điều kiện RB ≤ RB,max','R<sub>B,max</sub>','βR<sub>C</sub> '+frac('VCC − VBE','VCC − VCE,sat'),fmt(beta)+' × '+fmt(rc)+' × '+frac(fmt(u)+' − '+fmt(be),fmt(u)+' − '+fmt(sat)),fmt(beta*rc*(u-be)/(u-sat)/1000,4)+' kΩ'):''
  str+=eq('Dòng base dự kiến','I<sub>B</sub>',frac('max(0, Vin − VBE)','RB'),frac('max(0, '+fmt(v.va)+' − '+fmt(be)+')',fmt(v.rb)),fmt(v.ib*1e6,4)+' µA')+
   eq('Giới hạn bởi tải','I<sub>C,sat</sub>',frac('VCC − VCE,sat','R<sub>C</sub>'),frac(fmt(u)+' − '+fmt(sat),fmt(rc)),fmt((u-sat)/rc*1e3,5)+' mA')+
   eq('Mô hình gần đúng','I<sub>C</sub>','min(βIB, IC,sat)','min('+fmt(beta)+' × '+fmt(v.ib*1000,5)+' mA, '+fmt((u-sat)/rc*1e3,4)+' mA)',fmt(v.ic*1e3,4)+' mA')
  if(t!=='not')str+=eq('Điện áp dự kiến','V<sub>CE</sub>','VCC − IC R<sub>C</sub>',fmt(u)+' − '+fmt(v.ic,8)+' × '+fmt(rc),fmt(v.vce,5)+' V')
  const vbe=read('vbe'),va=t==='not'?read('va'):u
  if(vbe!==null&&va!==null)str+=eq('Dòng base suy từ điện áp đo','I<sub>B</sub>',frac((t==='not'?mlDo('Vin'):'Vin')+' − <span class="ml-do">VBE,đo</span>','RB'),frac((t==='not'?mlDo(fmt(va)):fmt(va))+' − ('+mlDo(fmt(vbe))+')',fmt(v.rb)),fmt((va-vbe)/v.rb*1e6,4)+' µA')
  if(m!==null)str+=eq('Từ số đo · '+(t==='not'?'tổng dòng qua R2, có nhánh LED':'dòng collector suy ra'),'I<sub>R</sub>',frac('VCC − <span class="ml-do">VCE,đo</span>','R<sub>C</sub>'),frac(fmt(u)+' − ('+mlDo(fmt(m))+')',fmt(rc)),fmt((u-m)/rc*1000,5)+' mA')
  if(ib!==null&&ic!==null)str+=hint('Kiểm tra IC ≤ βIB · '+fmt(ic*1000,5)+' mA '+(ic<=beta*ib*1.000001?'≤':'>')+' '+fmt(beta)+' × '+fmt(ib*1000,6)+' mA. Đối chiếu thêm VCE và phân cực B–C, nhất là khi IB gần 0.')
  if(ib>0&&ic!==null)str+=eq(t==='rb'&&m>.3?'Hệ số khuếch đại từ số đo':'Tỉ số dòng đo được',t==='rb'&&m>.3?'β':'β<sub>ép</sub>',frac('<span class="ml-do">IC</span>','<span class="ml-do">IB</span>'),frac(mlDo(fmt(ic*1000,6))+' mA',mlDo(fmt(ib*1000,7))+' mA'),fmt(ic/ib,4))
  if(m!=null&&v.vce>0)str+=eq('Sai số VCE','δ',frac('|<span class="ml-do">V<sub>CE,đo</sub></span> − V<sub>CE,LT</sub>|','|V<sub>CE,LT</sub>|')+' × 100%',frac('|'+mlDo(fmt(m))+' − '+fmt(v.vce)+'|',fmt(v.vce))+' × 100%',fmt(Math.abs(m-v.vce)/v.vce*100,3)+'%')
  return str+hint('Trạng thái dự kiến ở '+rows(p)[i]+' · '+v.q+(t==='not'?' · LED '+(v.led?'sáng':'tắt'):'')+'. Ghi TT BJT theo quan sát và phép đo.')
 }
 if(t==='osc'){
  const prefix=i?'b':'a',n=getV(d,prefix+'n',''),sec=getV(d,prefix+'t','ms'),T=n*sec
  let str=eq('Chu kỳ dự kiến với hai nhánh bằng nhau','T<sub>LT</sub>','1,4RC','1,4 × '+fmt(a.rt)+' × '+mlFarad(a.c),fmt(v.T*1000,6)+' ms')+
  eq('Tần số lý thuyết','f<sub>LT</sub>',frac('1','1,4RC'),frac('1','1,4 × '+fmt(a.rt)+' × '+mlFarad(a.c)),fmt(v.f,5)+' Hz')
  if(n>0&&sec>0)str+=eq('Chu kỳ từ lưới','T','<span class="ml-do">N</span> × Time/div',mlDo(fmt(n))+' × '+fmt(sec*1000,6),fmt(T*1000,6)+' ms')+
   eq('Tần số đo','f',frac('1','<span class="ml-do">T</span>'),frac('1',mlDo(mlSecond(T))),fmt(1/T,6)+' Hz')+
   eq('Sai số','δ',frac('|<span class="ml-do">f<sub>đo</sub></span> − f<sub>LT</sub>|','f<sub>LT</sub>')+' × 100%',frac('|'+mlDo(fmt(1/T))+' − '+fmt(v.f)+'|',fmt(v.f))+' × 100%',fmt(Math.abs(v.T/T-1)*100,4)+'%')
  else str+=hint('Nhập số ô ngang N của một chu kỳ và thời gian mỗi ô.')
  return str
 }
 if(t==='lamp'){
  const qt=read('qt','kΩ'),pot=read('vr','kΩ')??a.pot
  let str=eq('Ngưỡng ước lượng hai tiếp giáp','V<sub>ng</sub>','2VBE','2 × '+fmt(be),fmt(2*be)+' V')
  if(qt>0)str+=eq('Phân áp chưa tính dòng vào base','V<sub>B1,hở</sub>',frac('12 <span class="ml-do">RQT</span>','R1 + '+(read('vr','kΩ')==null?'VR':mlDo('VR'))+' + <span class="ml-do">RQT</span>'),frac('12 × '+mlDo(fmt(qt)),fmt(a.rs)+' + '+(read('vr','kΩ')==null?fmt(pot):mlDo(fmt(pot)))+' + '+mlDo(fmt(qt))),fmt(12*qt/(a.rs+pot+qt))+' V')
  const q1=getV(d,'r0_qt','kΩ'),q2=getV(d,'r1_qt','kΩ')
  if(q1>0&&q2>0)str+=eq('Tỉ lệ tối / sáng','k',frac('<span class="ml-do">R<sub>tối</sub></span>','<span class="ml-do">R<sub>sáng</sub></span>'),frac(mlDo(fmt(q2)),mlDo(fmt(q1))),fmt(q2/q1,3))+hint(q2>q1?'Phù hợp với quang trở tăng khi bị che.':'Kiểm tra nhãn sáng, tối và điều kiện đo.')
  return str
 }
 if(t==='ttl'){
  const vo=read('out'),rl=loads[(i-1)%3]*1000
  if(i&&vo!=null)return eq('Dòng tải có dấu · dương từ OUT sang tải','I<sub>L</sub>',frac('<span class="ml-do">VOUT</span> − Vmốc','RL'),frac(mlDo(fmt(vo))+' − '+(i>3?5:0),fmt(rl)),fmt((vo-(i>3?5:0))/rl*1000,4)+' mA')
  const V=ttlCols.map(k=>getV(d,k))
  return (V[0]!=null&&V[2]!=null?eq('Biên chống nhiễu cao','NM<sub>H</sub>','<span class="ml-do">VOH</span> − <span class="ml-do">VIH</span>',mlDo(fmt(V[0]))+' − '+mlDo(fmt(V[2])),fmt(V[0]-V[2])+' V'):'')+
  (V[1]!=null&&V[3]!=null?eq('Biên chống nhiễu thấp','NM<sub>L</sub>','<span class="ml-do">VIL</span> − <span class="ml-do">VOL</span>',mlDo(fmt(V[3]))+' − '+mlDo(fmt(V[1])),fmt(V[3]-V[1])+' V'):'')+hint('Đọc VOH và VOL tại hai vùng bằng phẳng. Ghi VIH, VIL theo tiêu chí chuyển mức thầy quy định. Giá trị mô phỏng minh họa đặc tuyến, các giới hạn bảo đảm của IC cần xem datasheet.')
 }
 let str=eq('Dòng từ nguồn qua R3 · collector Q1','I<sub>R3</sub>',frac('VCC − VC1','R3'))
 const series=['and','nand'].includes(t),v1=read('ce1'),v2=read('ce2')
 if(v1!==null&&(!series||v2!==null)){
  const vc=v1+(series?v2:0)
  str=(series?eq('Điện áp nút ra tầng đầu','V<sub>C1</sub>','<span class="ml-do">VCE1</span> + <span class="ml-do">VCE2</span>',mlDo(fmt(v1))+' + '+mlDo(fmt(v2)),fmt(vc)+' V'):'')+eq('Dòng qua R3','I<sub>R3</sub>',frac('VCC − <span class="ml-do">VC1</span>','R3'),frac(fmt(u)+' − '+mlDo(fmt(vc)),fmt(rc)),fmt((u-vc)/rc*1e3)+' mA')
 }
 return str+hint('Dự kiến '+rows(p)[i]+' · LED '+(v.led?'sáng':'tắt')+'. Dùng cả VBE lẫn VCE để nhận xét. Với hai transistor nối tiếp, nút giữa có thể trôi mức khi nhánh hở.')
}

function charts(p,r){
 const a=param(p,r.d),d=r.m,t=p.type
 if(!valid(p,a))return ''
 let s=''
 if(t==='sat'){
  for(const [f,lab,m,u] of [['vce','VCE (V)',1,'V'],['ic','IC (mA)',1000,'mA']]){
   s+=chart11([['#496acd',vr.map((x,j)=>[x,m*compute(p,a,j)[f]])],['#d87824',vr.map((x,j)=>{const y=getV(d,'r'+j+'_'+f,u);return [x,y==null?null:y*m]})]],'Xanh · LT     Cam · phiếu','VR (kΩ)',lab)
  }
 }
 if(t==='osc'){
  let views=[]
  for(const i of [0,1]){
   const k=i?'b':'a',n=getV(d,k+'n',''),sec=getV(d,k+'t','ms'),T=n*sec
   const u={T};for(let f of ['hi','lo','top','bot'])u[f]=getV(d,k+f)
   const scope=samples11(p,a,i,u)
   views.push([0,1].map(j=>graph(T>0&&n>0?scope[j]:null,2,sec>0?sec*1e3:null,0,(j?i?'Vo₁':'Vo₂':i?'VB':'VA')+' · DC',undefined,true)))
  }
  s=views[0][0]+views[1][0]+views[0][1]+views[1][1]
 }
 if(t==='ttl'){
  for(const i of [1,4])s+=chart11([['#007764',loads.map((x,j)=>[x*1000,getV(d,'r'+(i+j)+'_out')])]],'11-4 · RL đến '+(i===1?'GND':'VCC'),'RL (Ω)','Vo (V)',0,2000)
  let v=Object.fromEntries(ttlCols.map(k=>[k,getV(d,k)])),f=samples11(p,a,0,v)
  const ok=ttlCols.every(k=>v[k]!=null)&&v.vih>v.vil
  s+=graph(f[0],2,200/a.f,0,'A · nguồn mẫu',undefined,true)+graph(ok?f[1]:null,2,200/a.f,0,'Vo · gần đúng',undefined,true)
 }
 return s?'<div class="wave11">'+s+'</div>'+(t==='osc'?'<small>Hình 11-15 · Cùng mốc đầu chu kỳ. Dạng gần đúng theo N, Time/div và các mức bạn nhập. Để trống biên độ sẽ dùng mức mẫu. Mỗi vạch phụ bằng 0,2 ô.</small>':''):''
}
function answers(p,r){
 const t=p.type
 let s='<p>'+explain[t]+'</p>'
 if(gates.includes(t)||t==='not')s+=table11([['Đầu vào','Logic dự kiến','LED dự kiến','Ghi trên phiếu'],...rows(p).map((v,i)=>{const on=compute(p,param(p,r.d),i).led;return [v,on?'1':'0',on?'Sáng':'Tắt',r.m['r'+i+'_led']||'—']})])+'<p>Cổng '+t.toUpperCase()+' · '+({nand:'Y = ¬(A · B)',nor:'Y = ¬(A + B)',and:'Y = A · B',or:'Y = A + B',not:'Y = ¬A'})[t]+'. Mức 1 và 0 ở đây quy theo trạng thái sáng và tắt của LED.</p>'
 if(t==='sat')s+='<p>Thử so RB tại cột cuối còn bão hòa với RB,max. Nếu VR tăng qua giới hạn, IC giảm và VCE tăng. Sai khác có thể do β, nhiệt độ, sai số điện trở hoặc sụt áp của đồng hồ khi mắc nối tiếp.</p>'
 if(t==='rb'){
  const a=param(p,r.d)
  if(valid(p,a)){
   const v=rbs.map((_,i)=>compute(p,a,i)),edge=(a.u-a.sat)/a.rc*rbs[1]/(a.u-a.be)
   s+='<h3>Kết quả tính với β = '+fmt(a.beta)+'</h3>'+table11([['RB',...rows(p)],['IB',...v.map(x=>x.ib>=.001?fmt(x.ib*1e3,2)+' mA':fmt(x.ib*1e6,2)+' µA')],['IC (mA)',...v.map(x=>fmt(x.ic*1e3,3))],['VCE (V)',...v.map(x=>fmt(x.vce,2))],['TT BJT',...v.map(x=>x.q)]])+
   '<p><b>Kiểm tra cột RB = 100 kΩ.</b> Với R3 = '+fmt(a.rc)+' Ω, transistor ở vùng khuếch đại khi β dưới khoảng '+fmt(edge,0)+'. Hãy nhìn VCE đo được. VCE khoảng 0,2 V là bão hòa, VCE lớn hơn rõ rệt là khuếch đại.</p>'
  }
  s+='<p><b>Tính β = IC / IB ở vùng khuếch đại.</b> Dùng các cột 100 kΩ, 1 MΩ và 1,5 MΩ nếu VCE cho thấy transistor chưa bão hòa. Ở vùng bão hòa, IC bị R3 giới hạn nên tỉ số IC / IB nhỏ hơn β thật.</p>'
 }
 if(t==='ttl')s+='<p>Trong mô hình thử, mức cao tương đương nguồn 3,55 V nối tiếp 130 Ω khi cấp dòng. Khi tải kéo lên VCC, nhánh diode ra ngắt và mức cao tiến về 5 V. Đây là ví dụ định tính.</p><p>Khi A thấp, OUT đang cao. RL xuống GND hút dòng từ đầu ra nên giảm RL thường làm VOH giảm. RL lên VCC kéo lên cùng chiều mức cao. Muốn đánh giá khả năng hút dòng ở mức thấp phải khảo sát riêng khi OUT thấp.</p><p>Hàng tham khảo lấy giới hạn của <a href="https://www.ti.com/lit/ds/symlink/sn7404.pdf" target="_blank" rel="noopener">TI SN7404</a> tại điều kiện thử của hãng. Không dùng làm số đo mạch rời.</p>'
 if(t==='osc')s+='<p>Giữ R = 10 kΩ, giảm C từ 100 µF xuống 1 µF thì thời gian nạp giảm khoảng 100 lần và tần số tăng khoảng 100 lần. Gợn thực tế phụ thuộc linh kiện và tải.</p>'
 if(t==='lamp')s+='<p>Đo QT sáng và tối khi đã tách riêng. Lắp lại đúng chiều C10 và diode. Chỉnh VR sao cho đèn tắt khi sáng, bật khi che. T1 đệm và cấp dòng điều khiển, T2 làm khóa. Khi sáng đủ mạnh cả hai có thể ngắt. Khi tối T1 dẫn, T2 cần đủ dòng base để bão hòa. Kiểm chứng bằng VBE, VCE và trạng thái tiếp điểm. Giá trị phân áp chỉ là ước lượng do thiếu thông số cuộn relay và độ nhạy thực tế.</p>'
 return s
}
function report(){
 const p=part,r=doc.items[id],s=state
 const meta=[['name','Họ tên'],['student','MSSV'],['group','Nhóm'],['date','Ngày đo']].map(([k,l])=>'<label>'+l+'<input maxlength="80" data-person="'+k+'" value="'+esc(doc[k])+'"></label>').join('')
 $('#work').innerHTML='<div class="report11">'+box('Phiếu thực hành · '+p.name+'<span class="counter" id="saved">Bài 11</span>','<div class="readingGrid">'+meta+'</div><div class="actions foot">'+btn('full','In cả bài','main')+btn('csv','Xuất CSV')+btn('copy','Chép bảng')+'</div>')+
 '<div class="reportGrid"><div>'+box('1. Thông số để tính',paramsForm(p,r.d)+special(p))+box('2. Nhập số đọc '+(p.type==='osc'?'OSC':'tại lớp'),select('row','Chọn cột hoặc lượt',rows(p).map((v,i)=>[i,v]),s.i)+'<div class="readingGrid">'+fields11(p,s.i).map(([k,l,u])=>field11(r.m,k,l,u)).join('')+'</div><div id="status11"></div><div class="actions foot"><a class="btn" href="#do/'+id+'">Tập đo</a>'+btn('next','Lượt tiếp →','pale')+'</div>')+'</div><div>'+box('3. Kết quả · trang '+p.pg,'<div id="table11"></div>')+box('4. Công thức và thay số','<div id="math11"></div>')+'</div></div>'+
 '<div id="plots11"></div>'+box('5. Giải thích và nhận xét','<div id="explain11"></div><label>Nhận xét mạch này<textarea id="note" maxlength="2200">'+esc(r.notes)+'</textarea></label><label>Kết luận Bài 11<textarea id="general" maxlength="2600">'+esc(doc.general)+'</textarea></label>')+'</div>'
 const move=i=>{s.i=i;s.mode='';s.tips=[];if(p.type==='ttl')s.n=0;report()}
 $('#row').onchange=e=>move(+e.target.value)
 $('#next').onclick=()=>move((s.i+1)%rows(p).length)
 for(let el of all('[data-person]'))el.oninput=()=>{doc[el.dataset.person]=el.value;save()}
 $('#note').oninput=e=>{r.notes=e.target.value;save()};$('#general').oninput=e=>{doc.general=e.target.value;save()}
 $('#full').onclick=()=>print11(true);$('#csv').onclick=csv11
 $('#copy').onclick=async()=>{const txt=grid(p,r).map(row=>row.join('\t')).join('\n')
 try{await navigator.clipboard.writeText(txt);msg('Đã chép bảng.')}catch{$('#popup').innerHTML='<textarea>'+esc(txt)+'</textarea>'+btn('close','Đóng');$('#popup').showModal();$('#popup textarea').select();$('#close').onclick=()=>$('#popup').close()}}
 function update(){
  const sim=Object.keys(r.origin).length
  $('#status11').innerHTML=sim?hint('Dấu * là số mô phỏng. Gõ số máy thật để thay từng ô.'):hint('Để trống số chưa đo. Có thể nhập dấu phẩy hoặc dấu chấm.')
  for(let e of all('[data-marker]'))e.textContent=r.origin[e.dataset.marker]?' · mô phỏng':''
  $('#table11').innerHTML=(sim?trialTag:'')+table11(grid(p,r))
  $('#math11').innerHTML=math11(p,r,s.i)
  $('#explain11').innerHTML=answers(p,r)
  const graph=charts(p,r);$('#plots11').innerHTML=graph?box('Đồ thị và dạng sóng',graph):''
 }
 bindData(r.d,'params',()=>{save();update()})
 bindData(r.m,'entry',k=>{if(!k.endsWith('U'))delete r.origin[k];save();update()})
 update()
}
function print11(full){printAll=full;printPage();window.print()}
function printPage(){
 let html='<h1>Bài 11 · Ứng dụng transistor ngắt dẫn</h1><p>'+['Họ tên','MSSV','Nhóm','Ngày'].map((k,j)=>k+' '+esc(doc[['name','student','group','date'][j]]||'................')).join(' · ')+'</p>'
 if(printAll)html+=theoryText()+'<p class="notes">'+esc(doc.general)+'</p>'
 for(let p of printAll?parts:[part]){
  const r=doc.items[p.idx],sim=Object.keys(r.origin).length
  html+='<section class="'+(printAll?'sheet':'')+'"><h2>'+p.name+' · trang '+p.pg+'</h2><div class="schem">'+figure(p)+'<div>'+special(p)+'</div></div>'+
   '<p>'+keys(p).map(k=>defs[k][0]+' '+esc(r.d[k]||'—')+' '+esc(r.d[k+'U'])).join(' · ')+'</p>'+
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
 const data=[['* Số mô phỏng'],...parts.flatMap(p=>{const r=doc.items[p.idx];return [[p.name,'trang '+p.pg],...keys(p).map(k=>[defs[k][0],r.d[k],r.d[k+'U']]),...grid(p,r),['Nhận xét',r.notes],[]]}),['Kết luận',doc.general]]
 download('\uFEFF'+data.map(row=>row.map(a=>{const v=String(a);return '"'+(/^\s*[=+@-]/.test(v)&&num(v,true)===null?"'":'')+v.replaceAll('"','""')+'"'}).join(';')).join('\r\n'),'Bai-11.csv')
}
function dataDialog(){
 const dlg=$('#popup')
 dlg.innerHTML='<div class="spread"><h2>Dữ liệu Bài 11</h2>'+btn('close','Đóng')+'</div><p>Số đo được lưu trên trình duyệt. Bản JSON chứa tất cả phiếu, thông số và dấu mô phỏng.</p><div class="actions">'+btn('backup','Tải JSON','main')+btn('load','Mở JSON')+btn('csv11','Xuất CSV')+'</div><input id="restore" type="file" hidden accept=".json"><p id="err"></p>'
 $('#close').onclick=()=>dlg.close();$('#backup').onclick=()=>download(JSON.stringify(doc),'Bai-11.json');$('#csv11').onclick=csv11;$('#load').onclick=()=>$('#restore').click()
 $('#restore').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>1200000)throw Error();const data=validate(JSON.parse(await f.text()))
  if(!confirm('Thay các phiếu Bài 11 bằng bản lưu đã chọn?'))return
  doc=data;blocked=false;save();dlg.close();render()
 }catch{$('#err').textContent='Tệp không hợp lệ.'}}
 dlg.showModal()
}
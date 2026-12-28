'use strict'
const lesson='IC',titleLesson='Cổng logic, tạo xung và bộ đếm'
const groups=['39 · Cổng logic','40 · Xung NE555','41 · Đếm xung']
const descriptions={va:['VA','V'],vb:['VB','V'],vy:['VY','V'],th:['Thời gian cao','ms'],tl:['Thời gian thấp','ms'],hi:['Đỉnh OUT','V'],lo:['Đáy OUT','V'],top:['Đỉnh tụ','V'],bot:['Đáy tụ','V'],qa:['QA · chân 12','V'],qb:['QB · chân 9','V'],qc:['QC · chân 8','V'],qd:['QD · chân 11','V']}
const bits=['qa','qb','qc','qd'],pins=[12,9,8,11]
const parts=[
 ['rev',63,'74LS14','Đảo Schmitt','Ngõ vào 1, ngõ ra 2. Chọn hai mức tĩnh ở chân 1 để kiểm tra phép đảo. Chưa đo hai ngưỡng trễ trong bài này.'],
 ['or',64,'74LS32','OR','Dùng cổng đầu. 1 và 2 là hai đầu vào, 3 là đầu ra. Chỉ cần A hoặc B cao là Y cao.'],
 ['and',65,'7408','AND','Cổng đầu có hai đầu vào 1 và 2. Đầu ra 3 chỉ cao khi cả hai đầu vào cao.'],
 ['nand',66,'74HC00','NAND','Bảng trang 66 là họ HC. Dùng hai mức sát 0 và 5 V từ công tắc mẫu. Không dùng ngưỡng TTL để kết luận mọi ngõ vào HC.'],
 ['pulse',68,'NE555','Đa hài phi ổn','Hình 12 và 13 trang PDF 68, công thức ở 69. Nối 2 với 6, chân 7 ở giữa RA và RB. Tụ C từ 2 và 6 về GND. RL từ VCC tới 3. C5 ở chân 5 là 10 nF.'],
 ['mod10',61,'74LS90','Đếm 10','VCC ở 5, GND ở 10. Nối QA chân 12 tới B chân 1. Giữ 6 và 7 thấp. Đưa 2 và 3 cùng lên cao để xóa, sau đó về thấp. Đếm theo cạnh xuống ở chân 14.'],
 ['mod6',62,'74LS90','Đếm 6','Bài luyện mở rộng từ bảng đếm. Đưa QB chân 9 tới 2 và QC chân 8 tới 3. Lúc đạt 0110, hai đầu xóa cùng cao, IC lập tức về 0000. Chỉ xét trạng thái ổn định, giả định bắt đầu ở 0.']
].map(([type,pdf,chip,label,note],idx)=>{
 const g=idx<4?0:idx===4?1:2,mod=idx===5?10:6
 const def=g===1?{u:['VCC','V',5,5,12],ra:['RA','kΩ',5,1000,1e6],rb:['RB','kΩ',3,1000,1e6],c:['Tụ định thời','µF',.15,1e-9,.001],rl:['RL','kΩ',1,1000,1e6]}:
 {low:['Mức thấp mẫu','V',.2,0,1],high:['Mức cao mẫu','V',idx===3?4.9:3.5,3,5]}
 return {type,pdf,pg:'PDF '+pdf,fig:'Phụ lục',g,idx,chip,mod,name:chip+' · '+label,note,def,
 rows:g===1?['CH1 và CH2']:g===2?Array.from({length:mod+1},(_,i)=>'Xung '+i):idx===0?['A = 0','A = 1']:['00','01','10','11'].map(z=>'A'+z[0]+' B'+z[1])}
})
const constraints=(p,a)=>true
function metrics(p){return p.g===2?bits:p.g===1?['th','tl','hi','lo','top','bot']:p.idx===0?['va','vy']:['va','vb','vy']}
function compute(p,a,i){
 if(p.g===1){
  const th=Math.LN2*(a.ra+a.rb)*a.c,tl=Math.LN2*a.rb*a.c
  return {th,tl,T:th+tl,f:1/(th+tl),hi:a.u,lo:0,top:a.u*2/3,bot:a.u/3}
 }
 const high=k=>k?a.high:a.low
 if(p.g===2){
  const count=i%p.mod
  return {count,...Object.fromEntries(bits.map((k,j)=>[k,high(count&(1<<j))]))}
 }
 const A=p.idx===0?i:i>>1,B=i%2,Y=[1-A,A|B,A&B,1-(A&B)][p.idx]
 return {A,B,Y,va:A*5,vb:B*5,vy:high(Y)}
}
function assemble({p,d:a,i,v,put,cell,r}){
 put('G','GND','G',-5.65,2.64);put('V',(a.u||5)+'V','V',-5.65,-2.64)
 if(p.g===1){
  r('RA',a.ra,'V','DIS');r('RB',a.rb,'DIS','CAP');r('RL',a.rl,'V','OUT')
  cell('C','C',['+','−'],['CAP','G'],fmt(a.c*1e6,5)+'µF')
  cell('U','timer',['1','2','3','4','5','6','7','8'],['G','CAP','OUT','V','CON','CAP','DIS','V'],'NE555')
  cell('C5','cer',['1','2'],['CON','G'],'103')
  return
 }
 let nets
 if(p.g===2){
  put('CLK','CLK','CLK',-5.65,-.91)
  if(p.mod===10)put('RST','RST 0','RST',-5.65,.92)
  nets=['QA',p.mod===10?'RST':'QB',p.mod===10?'RST':'QC','NC4','V','G','G','QC','QB','G','QD','QA','NC13','CLK']
 }else{
  put('A','A '+v.A,'A',-5.65,-.85)
  if(p.idx)put('BI','B '+v.B,'INB',-5.65,.85)
  nets=p.idx===0?['A','OUT','G','Y2','G','Y3','G','Y4','G','Y5','G','Y6','G','V']:['A','INB','OUT','G','G','Y2','G','Y3','G','G','Y4','G','G','V']
 }
 cell('U','dip14',Array.from({length:14},(_,i)=>String(i+1)),nets,p.chip)
}
function plan(p,s){
 if(p.g===2)return bits.map((k,j)=>[k,descriptions[k][0],'G','U'+pins[j]])
 if(p.g===1)return [['pulse','Tụ và ngõ ra','G','U2','OSC','G','U3']]
 return [['va','VA','G','U1'],...(p.idx?[['vb','VB','G','U2']]:[]),['vy','VY','G',p.idx?'U3':'U2']]
}
const explain=Object.fromEntries(parts.map(p=>[p.type,p.g===2?'Đọc QD QC QB QA từ trái qua phải. QA có trọng số 1, QB là 2, QC là 4, QD là 8. Tạm dừng xung trước khi dùng DMM.':p.g===0?'Chân 14 cấp +5 V, chân 7 về GND. Các đầu vào cổng không dùng nối mức xác định, ngõ ra không dùng để hở.':'Tụ nạp qua RA và RB, xả qua RB. Khi điện áp tụ chạm khoảng 2/3 VCC thì ngõ ra xuống thấp, giảm tới khoảng 1/3 VCC thì lên cao.']))
function banner(p,a,i){return p.chip+' · '+fmt(a.u||5)+' V'}
function summary(p,a,i){
 const v=compute(p,a,i)
 if(p.g===2)return 'Sau '+i+' xung · QD QC QB QA = '+v.count.toString(2).padStart(4,'0')+' · giá trị '+v.count
 if(p.g===1)return 'Mẫu · T ≈ '+fmtU(v.T,'ms')+' · f ≈ '+fmtU(v.f,'Hz')
 return 'Mẫu · '+p.rows[i]+' → Y = '+v.Y+' · '+fmtU(v.vy)
}
function measureHint(p){return p.g===1?'Lấy gốc GND, chuyển DC. Với bộ số mẫu, thử 2 V/ô và 0,2 ms/ô. Đo hai phần cao, thấp trên cùng chu kỳ.':p.g===2?'Chỉ chạm chân ra để đo, không cấp nguồn vào chúng. Tăng từng xung ở bộ phát, dừng lại và đọc bốn mức ổn định bằng V DC.':'Giữ đúng tổ hợp A, B cho cả lượt đo. Đo từng chân so với GND rồi đổi công tắc.'}
function extraGuide(p,a,i){
 if(p.g!==2)return hint(measureHint(p))
 return '<div class="bits">'+[3,2,1,0].map(j=>'<span class="'+((i%p.mod>>j)&1?'bright':'')+'">'+bits[j].toUpperCase()+' · '+pins[j]+'</span>').join('')+'</div>'
}
function trialPlot(p,a,s){
 if(p.g!==2)return
 $('.layout>div:first-child .bits').insertAdjacentHTML('afterend','<div class="actions">'+btn('rst','Về 0')+btn('step','Thêm một xung','main')+'</div>')
 const advance=j=>{$('#case11').value=j;$('#case11').dispatchEvent(new Event('change'))}
 $('#rst').onclick=()=>advance(0)
 $('#step').onclick=()=>advance(s.i===p.mod?1:s.i+1)
}
function scopeMeter(el,p,s,a,w){
 const trace=(fn,l,c,k)=>graph(s.live?fn:s.couple==='GND'?()=>0:null,k,s.time,0,l,c)
 const phase=t=>t%w.T
 const vf=t=>phase(t)<w.th?a.u-(a.u-w.bot)*Math.exp(-phase(t)/((a.ra+a.rb)*a.c)):w.top*Math.exp(-(phase(t)-w.th)/(a.rb*a.c))
 const out=t=>phase(t)<w.th?w.hi:w.lo
 MLOsc.feed([vf,out].map(fn=>({fn,T:w.T})),s.live)
 el.innerHTML='<div class="box scopeGraph">'+trace(vf,'CH1 · C','#ffcd5f',s.scale*s.gain)+trace(out,'CH2 · OUT','#6aece0',s.ch2*s.gain)+
 (s.live?hint(summary(p,a,s.i))+eq('Đếm phần cao','t<sub>H</sub>','N<sub>H</sub> × Time/div',fmt(w.th*1000/s.time)+' × '+fmt(s.time),fmtU(w.th,'ms'))+
 eq('Đếm phần thấp','t<sub>L</sub>','N<sub>L</sub> × Time/div',fmt(w.tl*1000/s.time)+' × '+fmt(s.time),fmtU(w.tl,'ms')):'')+'</div>'
 if(!s.live)return
 if(s.time*.01<w.T||s.time*.01>w.T*12)el.insertAdjacentHTML('beforeend',hint('Cửa sổ chưa phù hợp. Chỉnh Time/div để nhìn được 1–3 chu kỳ. Số mẫu lấy trực tiếp từ công thức.','warn'))
 recordControl(el,()=>{const values={}
 for(let k of metrics(p)){const u=unitOf(k);values[mark(k,0)]=fmt(w[k]/units[u],10);values[mark(k,0)+'U']=u}
 return transfer(values)})
}
function theoryText(){
 return '<h3>Phiếu tự luyện · mục 39–41 của lộ trình</h3>'+
 list('Dùng bảng chân và bảng trạng thái ở trang PDF 61–66, mạch NE555 ở trang 68–69. Đây là bài luyện thêm từ tài liệu IC của thầy. Phiếu và các mức mô phỏng do MạchLab xây dựng.',
 'Nhìn từ trên, chân 1 bên trái phía dưới khi rãnh quay sang trái. Đếm ngược chiều kim đồng hồ. Chú ý 74LS90 dùng chân nguồn khác các cổng logic. Không cấp điện cho ngõ ra, không để đầu vào logic trôi. NC nghĩa là để hở.',
 'Ngõ vào công tắc lý tưởng là 0 hoặc 5 V. Để luyện đọc, web quy ước điện áp dưới hoặc bằng 1 V là 0, từ 3 V là 1, khoảng giữa đánh dấu ?. Đây là quy ước luyện tập, cần tra đúng ngưỡng và tải cho từng mã thực.',
 'Đếm xung theo cạnh xuống. Đầu ra QD có trọng số lớn nhất. Chọn xung theo thứ tự hoặc bấm Thêm một xung. Sơ đồ đếm 6 là bài mở rộng. Mô phỏng bỏ qua nảy phím và trễ lan truyền.',
 'Với NE555, lấy mốc từ một cạnh đi lên của OUT. Đếm số ô mức cao và mức thấp trên cùng chu kỳ rồi nhân với Time/div. Dạng tái dựng từ số đo chỉ xấp xỉ, bỏ qua sụt áp ngõ ra và ảnh hưởng của tải.')+
 '<p>'+ti('sn74hc00','74HC00')+' · <a target="_blank" rel="noopener" href="https://www.applelogic.org/files/74LS90.pdf">Motorola · 74LS90 ↗</a></p>'
}
const logic=v=>v===null?null:v>=0&&v<=1?0:v>=3&&v<=5.25?1:null
function codeAt(r,i){
 const arr=bits.map(k=>logic(read(r,k,i)))
 return arr.includes(null)?null:arr.reduce((sum,x,j)=>sum+x*2**j,0)
}
function grid(p,r,blank=false){
 const a=param(p,r.d),empty=blank?'':'—',R=p.rows.map((_,i)=>i)
 const body=[['Lượt',...p.rows]]
 const add=(title,fn)=>body.push([title,...R.map(fn)])
 const marker=(i,keys)=>keys.some(k=>r.origin[mark(k,i)])?' *':''
 for(let k of metrics(p))add(descriptions[k][0]+' ('+unitOf(k)+')',i=>display(r,[mark(k,i),'',unitOf(k)],blank))
 if(p.g===2){
  add('Số đọc',i=>{let v=codeAt(r,i);return v==null?empty:v+marker(i,bits)})
  add('BCD dự kiến',i=>(i%p.mod).toString(2).padStart(4,'0'))
 }else if(p.g===0){
  add('Y đọc',i=>{const x=read(r,'vy',i);return x===null?empty:(logic(x)??'?')+marker(i,['vy'])})
  add('Y lý thuyết',i=>compute(p,a,i).Y)
 }else{
  const h=read(r,'th',0),l=read(r,'tl',0)
  const sum=h>0&&l>0?h+l:null
  add('T tính (ms)',()=>sum?fmt(sum*1e3,7)+marker(0,['th','tl']):empty)
  add('f tính (Hz)',()=>sum?fmt(1/sum,6)+marker(0,['th','tl']):empty)
  add('D cao (%)',()=>sum?fmt(100*h/sum,5)+marker(0,['th','tl']):empty)
 }
 return body
}
function equations(p,r,i,a){
 const w=compute(p,a,i),n=fmt
 let h=metrics(p).some(k=>r.origin[mark(k,i)])?hint('Lượt có số tập đo *.'):''
 if(p.g===0){
  const A=logic(read(r,'va',i)),B=logic(read(r,'vb',i)),Y=logic(read(r,'vy',i)),can=A!=null&&(!p.idx||B!=null)
  const x=can?A:w.A,y=can?B:w.B,z=[1-x,x|y,x&y,1-(x&y)][p.idx]
  return h+eq(can?'Từ mức đầu vào đã ghi':'Theo công tắc mẫu','Y',['¬A','A ∨ B','A ∧ B','¬(A ∧ B)'][p.idx],((x,y)=>['¬'+x,x+' ∨ '+y,x+' ∧ '+y,'¬('+x+' ∧ '+y+')'])(...[x,y].map(q=>can?mlDo(q):q))[p.idx],z)+
  (Y==null?hint('Ghi VY. Nếu bảng có dấu ?, hãy kiểm tra thang, chân và mức áp.'):hint(Y===z?'Đầu ra khớp phép logic.':'Kiểm tra lại đầu vào, nguồn và chân Y.'))
 }
 if(p.g===2){
  h+=eq('Sau khi xóa về 0','N','Số xung mod M',i+' mod '+p.mod,w.count)
  const x=codeAt(r,i)
  return h+(x===null?hint('Cần bốn điện áp ngõ ra cùng xung ở mức rõ ràng.'):eq('Giá trị từ bốn số ghi','N','8<span class="ml-do">QD</span> + 4<span class="ml-do">QC</span> + 2<span class="ml-do">QB</span> + <span class="ml-do">QA</span>',[3,2,1,0].map(j=>(1<<j)+' × '+mlDo(logic(read(r,bits[j],i)))).join(' + '),x)+hint(x===w.count?'Khớp trạng thái dự kiến.':'Kiểm tra thứ tự QA đến QD và chân xóa.'))
 }
 const high=read(r,'th',i),low=read(r,'tl',i),T=high+low,ok=high>0&&low>0
 h+=eq('Nạp tụ · Ω và F','t<sub>H</sub>','ln 2 (R<sub>A</sub> + R<sub>B</sub>) C','ln 2 × ('+n(a.ra)+' + '+n(a.rb)+') × '+mlFarad(a.c),fmtU(w.th,'ms',7))+
 eq('Xả tụ','t<sub>L</sub>','ln 2 R<sub>B</sub> C','ln 2 × '+n(a.rb)+' × '+mlFarad(a.c),fmtU(w.tl,'ms',7))+
 eq('Tần số dự báo · ln 2 ≈ 0,693','f',frac('1','ln 2 (R<sub>A</sub> + 2R<sub>B</sub>) C'),frac('1','ln 2 × ('+n(a.ra)+' + 2 × '+n(a.rb)+') × '+mlFarad(a.c)),fmtU(w.f,'Hz'))
 if(!ok)return h+hint('Nhập hai khoảng thời gian lớn hơn 0 để tính từ số đo.')
 return h+eq('Chu kỳ đã ghi','T','<span class="ml-do">t<sub>H</sub></span> + <span class="ml-do">t<sub>L</sub></span>',mlDo(n(high*1000,8))+' + '+mlDo(n(low*1000,8)),fmtU(T,'ms',7))+
 eq('Tần số từ chu kỳ','f',frac('1','<span class="ml-do">T</span>'),frac('1',mlDo(mlSecond(T))),fmtU(1/T,'Hz'))+
 eq('Phần trăm thời gian mức cao','D',frac('<span class="ml-do">t<sub>H</sub></span>','<span class="ml-do">T</span>')+' × 100%',frac(mlDo(n(high*1000,7)),mlDo(n(T*1000,7)))+' × 100%',n(100*high/T)+' %')+
 eq('Sai lệch tần số','ε',frac('|<span class="ml-do">f<sub>đo</sub></span> − f<sub>LT</sub>|','f<sub>LT</sub>')+' × 100%',frac('|'+mlDo(n(1/T))+' − '+n(w.f)+'|',n(w.f))+' × 100%',n(100*Math.abs(1/T-w.f)/w.f)+' %')
}
function plots(p,r,a){
 if(p.g===1){
  const m=k=>read(r,k,0),w=compute(p,a,0),measured=m('th')>0&&m('tl')>0
  const H=measured?m('th'):w.th,L=measured?m('tl'):w.tl,T=H+L
  const top=m('top')??w.top,bot=m('bot')??w.bot,hi=m('hi')??w.hi,lo=m('lo')??w.lo
  const scale=Math.max(a.u,...[top,bot,hi,lo].map(Math.abs))/3.4
  const curve=t=>t%T<H?bot+(top-bot)*2*(1-2**(-(t%T)/H)):bot+(top-bot)*(2*2**(-(t%T-H)/L)-1)
  return '<div class="wave11">'+graph(curve,scale,200*T,0,'Tụ · CH1',teal,true)+graph(t=>t%T<H?hi:lo,scale,200*T,0,'OUT · CH2',teal,true)+'</div>'+hint((measured?'Thời gian lấy từ phiếu.':'Thời gian theo mô hình.')+' Các mức điện áp trống dùng mẫu. '+(Object.keys(r.origin).length?'Có số tập đo *.':''))
 }
 const steps=p.rows.map((_,i)=>i),counter=p.g===2
 const one=(label,fn,actual,keys)=>{
  const high=steps.flatMap(i=>i?[[i,fn(i-1)],[i,fn(i)]]:[[0,fn(i)]])
  const get=sim=>steps.map(i=>[i,keys.some(k=>r.origin[mark(k,i)])===sim?actual(i):null])
  return chart([[teal,high,false],[blue,get(false)],[amber,get(true)]],label,counter?'Số xung':'Tổ hợp từ 0','Mức')
 }
 return chartLegend+'<div class="wave11">'+(counter?bits.map((k,j)=>one(descriptions[k][0],i=>(i%p.mod>>j)&1,i=>logic(read(r,k,i)),[k])).join(''):one(p.chip+' · Y',i=>compute(p,a,i).Y,i=>logic(read(r,'vy',i)),['vy']))+'</div>'
}
function answers(p,r){
 return '<p>'+explain[p.type]+'</p>'+hint(p.g===1?'Tăng C làm thời gian nạp và xả cùng tăng. Tăng RA chỉ làm tăng thời gian cao. So sánh duty mức cao với duty mức thấp trong bảng tra.':p.g===2?(p.mod===10?'Xung thứ mười quay về 0. QA nối về đầu B để ghép bộ chia 2 với bộ chia 5.':'Xung thứ sáu kích xóa. Không kỳ vọng thấy số 6 đứng yên trên đồng hồ.'):'Đối chiếu từng hàng. Điện áp đọc không nhất thiết đúng 0 hoặc 5 V. Mức lưng chừng cần kiểm tra lại với datasheet.')
}

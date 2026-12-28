'use strict'
const lesson=12,titleLesson='Mạch ổn áp'
const groups=['Zener','Nối tiếp','Song song','IC cố định','LM317','Nguồn đối xứng']
const ranges=[10000,4700,1000,100],namesR=['R30 · 10 kΩ','R38 · 4,7 kΩ','R51 · 1 kΩ','R73 · 100 Ω']
const rails=['7805','7812','7905','7912','LM317']
const descriptions={vi:['Điện áp vào Vi','V'],vo:['Điện áp ra Vo','V'],iz:['Dòng Zener IZ','mA'],il:['Dòng tải |IL|','mA'],vvr:['Áp VR1','V']}
const parts=[]
const res=(name,x)=>[name,'Ω',x,10,1000000],volts=(name,x,lo=0,hi=25)=>[name,'V',x,lo,hi],gain=['β giả định','',120,5,600],be=volts('VBE khi dẫn',.7,.45,.95)
const ld=['Tải RL','kΩ',10,100,1e6],drop=volts('Dự trữ áp mẫu',2,1,4)
const fb={r38:res('R38 cấp B',4700),r25:res('R25',10000),r42:res('R42',2200),pot:['VR1 hữu hiệu','kΩ',5,100,10000],vz:volts('DZ3',3,1,8),be,beta:gain}
const rect={ac:volts('Thứ cấp RMS',12,4,18),vd:volts('Sụt mỗi diode',.7,.4,1),r67:res('R67',220),r68:res('R68',220),vr:['Biên VR1','kΩ',2,100,2000],drop:volts('Dự trữ áp mẫu',3,1,4)}
const specs=[
 ['z','Zener',0,43,44,'12-1','12-1',[3,4,5,6,7,8,9,10,11,12,13],{rs:res('R nối tiếp',1000),vz:volts('DZ3',4.7,1,8)},6,
 'RL là vị trí tải. Vạch trên DZ3 là K, nối về phía điện trở 1 kΩ. A về GND. Đầu trên tải là Vo. Tăng từ 3 đến 13 V, quan sát lúc Vo gần như đứng yên.'],
 ['pass','Một BJT',1,44,45,'12-2','12-3',[2,4,6,8,10,12],{rs:res('R cấp base',1000),vz:volts('DZ3',4.7,1,8),be,beta:gain},6,
 'C của T11 nhận Vi. B chạm K của DZ3, E cấp cho tải. Đo Vo ở E. Các số 1, 2, 3 trên hình ký hiệu B, C, E. Kiểm tra vỏ linh kiện trước khi cắm.'],
 ['duo','Hai BJT',1,46,46,'12-4','12-5',[5,6,7,8,9,10,11,12],fb,7,
 'Hình 12-4 ở trang 110, bảng ở trang 111. T14 là D468, T12 là C1815. Giữ VR1 cố định trong cả lượt quét. Chân 1 và con chạy 2 nối chung. R38 cấp base vẫn ở trên mạch khi đổi tải.'],
 ['shunt','Một BJT',2,47,47,'12-6','12-7',[5,6,7,8,9,10,11,12],{rs:res('R68',220),r25:res('R25',10000),vz:volts('DZ1',3,1,8),be,beta:gain},5,
 'T11 mắc ngang tải. K của DZ1 về Vo, A về B của T11. Hình 12-6 ở trang 111 không có VR1. Ô VR1 in trong bảng ghi KAD (không áp dụng). PDF thiếu trang 113 nên không có sơ đồ song song hai transistor.'],
 ['pos','7805',3,48,48,'12-10','12-10',[2,3,4,5,6,7,8,9],{drop},7,
 '7805 theo hình có 1 IN, 2 GND, 3 OUT. C19 và C20 ghi 104, tương ứng 100 nF. Dùng 317_V+ trên kit, bắt đầu từ mức thấp.'],
 ['neg','7905',3,49,49,'12-11','12-11',[-2,-3,-4,-5,-6,-7,-8,-9],{drop},-7,
 '7905 theo hình trang 114 có 1 GND, 2 IN, 3 OUT. Dùng 337_V−. Đen ở GND, đỏ trên IN hoặc OUT, đọc cả dấu âm. Bảng trang 115 có hàng VR1 và IZ nhưng hình không có các nhánh này. Ghi KAD.'],
 ['adj','LM317',4,49,49,'12-12','12-12',[0,1],rect,0,
 'Hai đầu 12~ và 0~ chỉ đến cầu B2. GND là cực âm DC của cầu. Đo Vi DC ở cực dương C601. IC5 có 1 ADJ, 2 OUT, 3 IN. Hình có cả R68 nối tiếp VR1. Kiểm tra bo để chọn biểu thức đúng.']
]
for(const [type,short,g,pgA,pgB,figA,figB,values,params,base,note] of specs){
 for(const load of [false,true]){
  const adj=type==='adj',neg=type==='neg',pdf=load?pgB:pgA,idx=parts.length
  const def=load?adj?{...params,set:['VR1 đặt 5 V','Ω',440,0,2000]}:{onset:volts('Viôđ từ lượt trước',base,neg?-15:1,neg?-1:15),...params}:{...params,rl:adj?['R54','kΩ',1,100,1e6]:ld}
  const rows=load?namesR:adj?['VR nhỏ nhất','VR lớn nhất']:values.map(v=>v+' V')
  parts.push({type,idx,short,g,pdf,pg:pdf+(pdf<48?65:66),name:short+' · '+(load?'đổi tải':adj?'xoay VR1':'đổi Vi'),fig:'Hình '+(load?figB:figA),def,load,values,rows,
   note:note+(load?adj?' Chỉnh Vo đến 5 V với tải nhẹ rồi giữ nguyên núm khi thay bốn tải.':' Giữ Vi = Viôđ '+(neg?'− 1':type==='z'?'+ 3':'+ 1')+' V. Thay giá trị Viôđ mẫu bằng số bạn tìm được ở lượt trước.':'')})
 }
}
parts.push({type:'rail',idx:14,short:'Bộ nguồn',g:5,pdf:50,pg:116,name:'Tính từng nhánh DC',fig:'Mục IV',rows:rails,def:{
 ac:volts('Mỗi nửa thứ cấp RMS',15,5,18),vd:volts('Mỗi diode',.7,.4,1),f:['Tần số lưới mẫu','Hz',50,40,65],cap:['Tụ mỗi nhánh','µF',2200,100e-6,.01],draw:['Tổng dòng mỗi rail','mA',150,.001,1],ref:res('R hồi tiếp LM317',240),pot:['VR đặt ra','kΩ',1,0,5000],drop,rl:ld},
 note:'Trang 116. Bo ảo tách từng nhánh sau chỉnh lưu. Chọn IC để đổi nhánh. Tải RL dùng thử thêm. Chỉ tính phần thứ cấp cách ly, không đấu 220 V. Cực dương tụ lọc nhánh âm ở GND. Mô hình dùng dòng tổng giả định và không kiểm tra nhiệt.'})
function constraints(p,a){return p.type!=='adj'||!p.load||a.set<=a.vr}
const discrete=p=>['z','pass','duo','shunt'].includes(p.type)
function metrics(p,i){
 return ['vi','vo',...(!p.load&&p.type==='duo'?['vvr']:[]),...(discrete(p)?['iz']:[]),...(p.type==='pos'&&!p.load||p.type==='adj'&&!p.load?[]:['il'])]
}
const clamp=(x,hi)=>Math.max(0,Math.min(x,hi))
function compute(p,a,i){
 const t=p.type,rl=p.load?ranges[i]:a.rl,neg=t==='neg'||t==='rail'&&[2,3].includes(i),sign=neg?-1:1
 let vi=p.load?a.onset+(t==='z'?3:sign):p.values?.[i],vo=0,iz=0,vvr=0,goal=0,turn=0,peak=0,ripple=0,rv=0,head=0
 const {rs,r25,r38,r42,vz,be,beta,pot}=a
 if(t==='z'){
  goal=vz;vo=Math.min(vz,vi*rl/(rs+rl));iz=Math.max(0,(vi-vo)/rs-vo/rl)
 }else if(t==='pass'){
  goal=Math.max(0,vz-be);vo=clamp((vi-be)/(1+rs/((beta+1)*rl)),goal)
  iz=Math.max(0,(vi-vz)/rs-vo/(rl*(beta+1)))
 }else if(t==='duo'){
  goal=(vz+be)*(1+r42/pot)
  vo=clamp((vi-be)/(1+r38*(1/rl+1/(r42+pot))/(beta+1)),goal)
  vvr=vo*pot/(r42+pot);turn=pot/1e4
  const ic12=Math.max(0,(vi-vo-be)/r38-(vo/rl+vo/(r42+pot))/(beta+1))
  iz=Math.max(0,(vi-vz)/r25)+ic12*(1+1/beta)
 }else if(t==='shunt'){
  goal=vz+be
  const raw=vi*rl/(rl+rs)
  vo=raw<=vz?raw:Math.min(goal,(vi/rs+vz/r25)/(1/rs+1/rl+1/r25))
  const base=Math.max(0,(vo-vz)/r25)
  iz=base+Math.max(0,(vi-vo)/rs-vo/rl-base)/(beta+1)
 }else if(t==='adj'||t==='rail'){
  const whole=t==='adj'
  peak=Math.SQRT2*a.ac-(whole?2:1)*a.vd
  ripple=whole?0:a.draw/(2*a.f*a.cap)
  vi=sign*Math.max(0,peak-ripple/2)
  rv=whole?(p.load?a.set:a.vr*i):pot;turn=rv/(whole?a.vr:5000)
  goal=whole?1.25*(1+(a.r68+rv)/a.r67):[5,12,-5,-12,1.25*(1+rv/a.ref)][i]
  head=Math.max(0,peak-ripple-a.drop);vo=sign*clamp(Math.abs(goal),head)
 }else{
  goal=sign*5;vo=sign*clamp(Math.abs(vi)-a.drop,5)
 }
 const il=Math.abs(vo)/rl
 return {vi,vo,iz,il,vvr,turn,goal,rl,rv,peak,ripple,head,neg,pl:vo*vo/rl,ok:Math.abs(vo-goal)<.00001}
}
function assemble({p,d:a,i,v,put,cell,r,q}){
 const t=p.type,adj=t==='adj',rail=t==='rail',reg=rail?rails[i]:adj?'LM317':t==='neg'?'7905':'7805'
 const z=(A,K)=>cell('DZ','D',['A','K'],[A,K],fmt(a.vz)+'V')
 const vr=(R)=>cell('VR1','pot',['1','2','3'],['X','X','G'],fmt(R/1000,3)+'k')
 const polar=(name,u,w,uf)=>cell(name,'C',['+','−'],[u,w],uf+'µF')
 const cer=(name,u)=>cell(name,'cer',['1','2'],[u,'G'],'104')
 put('G','GND','G',-5.65,2.7)
 if(adj){
  put('AC','12~','AC',-5.65,-2.65);put('AC0','0~','AC0',-5.65,-.81)
  cell('B2','bridge',['~1','~2','+','−'],['AC','AC0','V','G'],'')
  polar('C601','V','G',1000)
 }else put('V',fmt(v.vi,2)+'V','V',-5.65,-2.65)
 if(t==='z'){r('R',a.rs,'V','OUT');z('G','OUT')}
 else if(t==='pass'){r('R',a.rs,'V','B');q('T11','B','V','OUT');z('G','B')}
 else if(t==='duo'){
  r('R38',a.r38,'V','B');q('T14','B','V','OUT','D468');r('R42',a.r42,'OUT','X')
  r('R25',a.r25,'V','Z');q('T12','X','B','Z');z('G','Z');vr(a.pot)
 }else if(t==='shunt'){
  r('R68',a.rs,'V','OUT');z('B','OUT');q('T11','B','OUT');r('R25',a.r25,'B','G')
 }else{
  const lm=reg==='LM317'
  if(rail)polar('CF',v.neg?'G':'V',v.neg?'V':'G',fmt(a.cap*1e6))
  if(!rail||lm)cer('C19','V')
  else polar('Ci',v.neg?'G':'V',v.neg?'V':'G',10)
  cell('IC','IC',['1','2','3'],lm?[adj?'ADJ':'X','OUT','V']:v.neg?['G','V','OUT']:['V','G','OUT'],reg)
  if(lm){
   r(adj?'R67':'Rf',adj?a.r67:a.ref,'OUT',adj?'ADJ':'X')
   if(adj)r('R68',a.r68,'ADJ','X')
   else{
    // Trên trang 116 ADJ là điểm chung Rf, diode bảo vệ, tụ và VR.
    cell('D','D',['A','K'],['X','OUT']);polar('Ca','X','G',10)
   }
   vr(v.rv)
  }
  if(rail)polar('Co',v.neg?'G':'OUT',v.neg?'OUT':'G',lm?1:100)
  else cer('C20','OUT')
 }
 r('RL',v.rl,'OUT','G')
}
function plan(p,s){
 const v=compute(p,valid(p,param(p,s.d))?param(p,s.d):param(p,defaults(p)),s.i),net=network(p,s)
 const gap=k=>net.wires.find(w=>w[1]===k)[0]
 const pairs={vi:['G',p.type==='adj'?'C601+':'V'],vo:['G','RL1'],vvr:['G','VR12']}
 if(discrete(p))pairs.iz=['DZK',gap('DZK'),'mA']
 pairs.il=[...(v.neg?['RL2',gap('RL2')]:[gap('RL2'),'RL2']),'mA']
 return metrics(p,s.i).map(k=>[k,descriptions[k][0],...pairs[k]])
}
const explain={
 z:'R nối tiếp hạn dòng. Khi DZ chưa đánh thủng, R và tải chia áp. Khi DZ dẫn ngược, phần dòng tăng thêm chủ yếu đi qua DZ nên Vo gần VZ.',
 pass:'T11 như van nối tiếp. DZ giữ điện áp B. E thấp hơn B một VBE. Tải nhận dòng chính từ C sang E nên mạch đỡ phụ thuộc tải hơn Zener đơn.',
 duo:'Nếu Vo tăng, VR1 đưa điện áp cao hơn tới B của T12. T12 hút thêm dòng qua R38, kéo B của T14 xuống để Vo giảm trở lại. Đây là hồi tiếp âm.',
 shunt:'Dòng từ R68 chia cho tải, DZ1 và cực C. Vo tăng làm T11 dẫn mạnh hơn, tăng sụt áp trên R68 và kéo Vo lại.',
 pos:'IC so sánh một phần Vo với chuẩn nội. Nếu Vi quá thấp, IC không còn đủ điện áp dự trữ để giữ 5 V.',
 neg:'IC giữ Vo quanh −5 V khi đầu vào đủ âm. Từ −2 đến −9 V là tăng độ lớn của điện áp âm. Dòng qua tải đi từ GND về OUT.',
 adj:'LM317 giữ khoảng 1,25 V từ OUT đến ADJ khi còn ổn áp. Tăng điện trở từ ADJ về mass làm tăng điện áp ra tới giới hạn nguồn.',
 rail:'Hai đầu thứ cấp đi vào cầu. Điểm giữa là GND. Hai tụ lọc nạp theo đỉnh hai cực tính. Các IC dương dùng rail dương, các IC âm dùng rail âm. Đèn báo dùng điện trở 2,2 kΩ.'
}
function banner(p,a,i){const v=compute(p,a,i);return 'Vi ≈ '+fmt(v.vi,3)+' V · RL '+fmt(v.rl)+' Ω'+(p.type==='adj'?' · VR1 '+fmt(v.rv)+' Ω':'')}
function summary(p,a,i){
 const v=compute(p,a,i)
 return 'Mẫu · Vo ≈ '+fmt(v.vo)+' V · |IL| ≈ '+fmt(v.il*1000)+' mA'+(discrete(p)?' · IZ ≈ '+fmt(v.iz*1000)+' mA':'')+' · '+(v.ok?'Đạt mức đặt lý tưởng':'Chưa giữ được mức đặt')+'.'
}
function measureHint(p,i){return (p.type==='adj'?'Đen ở GND của cầu. Đỏ ở cực + C601 để đọc Vi DC, rồi ở RL·1 để đọc Vo. Không kẹp GND vào cọc 0~. ':p.type==='neg'?'Đen ở GND khi đo áp âm. ':'')+'Vo đo trên hai đầu RL. '+(discrete(p)?'Để đo IZ, mở dây phía vạch K của DZ. ':'')+'Để suy ra dòng tải mà không mở nhánh, nhập Vo vào báo cáo và đọc |IL| tính. Tắt nguồn, phục hồi dây trước khi đổi lượt.'}
function onset(p){
 const prev=parts[p.idx-1],r=doc.items[prev.idx],points=prev.rows.map((_,i)=>[read(r,'vi',i),read(r,'vo',i)])
 if(points.some(([x,y])=>x===null||y===null||x*(p.type==='neg'?-1:1)<=0||y*(p.type==='neg'?-1:1)<0)||Math.abs(points.at(-1)[1])<.1)return null
 const pos=points.findIndex(([x,y],i)=>i<points.length-1&&points.slice(i+1).every(([m,n])=>Math.abs(n-y)<=.1&&Math.abs(m)>Math.abs(x)))
 return pos<0?null:points[pos][0]
}
function extraGuide(p,a,i,live=false){
 const v=compute(p,a,i)
 let h=v.pl>=.24?hint('Tải tiêu tán khoảng '+fmt(v.pl,3)+' W. Kiểm tra công suất cho phép của điện trở trên kit và giới hạn nguồn với giảng viên trước khi thử.','warn'):''
 if(p.load&&p.type!=='adj'&&!live){
  const w=onset(p)
  h+=w===null?hint('Chưa tìm được đoạn ổn định từ bảng trước. Nhập Viôđ bạn quan sát, hoặc giữ số mẫu để tập.'):btn('sync','Dùng Viôđ ≈ '+fmt(w)+' V từ bảng trước','pale')+hint('Gợi ý khi các Vo còn lại lệch không quá 0,1 V so với điểm này. Có thể gồm số mô phỏng. Đối chiếu trước khi chọn.')
 }
 return h
}
function trialPlot(p,a,s){
 const host=$('.layout>div:first-child')
 const asR=p.load,asVR=p.type==='adj'&&!asR,rail=p.type==='rail'
 const pts=p.rows.map((_,i)=>{
  const v=compute(p,a,i)
  return [rail?i+1:asVR?v.rv:asR?v.rl/1000:v.vi,v.vo]
 })
 const lab=rail?'Thứ tự IC':asVR?'VR1 (Ω)':asR?'RL (kΩ)':'Vi (V)'
 const curve=chart([[teal,pts],[amber,[pts[s.i]]]],'Chấm cam · lượt đang chọn',lab,'Vo (V)')
 host.insertAdjacentHTML('beforeend',box('Thử từng điểm trên đồ thị','<div class="sweep">'+curve+'<div class="sweepPick">'+
 '<output>'+p.rows[s.i]+' → '+fmtU(pts[s.i][1])+'</output>'+
 '<input type="range" aria-label="Lượt thử trên đồ thị" id="sweep" min="0" max="'+(pts.length-1)+'" value="'+s.i+'"><p>Chọn điểm để đổi '+(rail?'nhánh nguồn':asVR?'vị trí núm':asR?'tải':'điện áp vào')+' trên bo. Dùng Tập đo để ghi vào phiếu.</p></div></div>'))
 const slider=$('#sweep')
 slider.oninput=()=>{$('.sweep output').textContent=p.rows[+slider.value]+' → '+fmtU(pts[+slider.value][1])}
 slider.onchange=()=>{$('#case11').value=slider.value;$('#case11').dispatchEvent(new Event('change'));$('#sweep')?.focus({preventScroll:true})}
}

function theoryText(){
 return '<h3>Đọc sơ đồ từ nguồn đến tải</h3>'+list('Vi là điện áp cấp cho mạch. Vo là điện áp trên tải RL. Thử giữ nguyên tải và tăng Vi. Khi Vi thay đổi mà Vo gần như đứng yên, ta gọi đó là vùng ổn áp. Ghi Vi đầu vùng này vào Viôđ.',
 'Ổn áp nối tiếp đặt phần tử điều chỉnh trên đường từ nguồn tới tải. Ổn áp song song đặt phần tử điều chỉnh ngang tải và cần điện trở hạn dòng phía trước.',
 'Phân loại theo ngõ ra có IC cố định và điều chỉnh được. Xét theo dấu có IC dương và âm. 78xx và 79xx là hai họ cố định, LM317 là ví dụ điều chỉnh dương.',
 'Tính công suất trên mỗi điện trở bằng bình phương điện áp hai đầu chia điện trở, hoặc bình phương dòng qua nó nhân điện trở. Đổi kΩ sang Ω trước khi tính W. Kiểm tra giới hạn của linh kiện với thầy.',
 'Luyện trước ở Lắp mạch 3D. Mở Tập đo, chọn lượt và đại lượng, đặt que theo tên cọc. Sau khi đọc, ghi từng số sang phiếu. Trong lớp, thay bằng số thật và ghi điều kiện đo.')+
 '<p>Các đường dự kiến dùng mô hình tuyến tính từng đoạn. Bỏ qua dòng tĩnh IC, điện trở động, sai số linh kiện, nhiệt và giới hạn dòng. Dự trữ áp chỉ là giả định để minh họa đoạn mất ổn áp. Tụ 104 theo hình của thầy. Đối chiếu yêu cầu tụ, tải tối thiểu và chân theo đúng hãng và vỏ trước khi thực hành.</p><p>'+ti('lm340','78xx')+' · '+ti('lm79','79xx')+' · '+ti('lm317','LM317')+'</p>'
}
function grid(p,r,blank=false){
 const a=param(p,r.d),t=p.type,inds=p.rows.map((_,i)=>i),ms=metrics(p,0)
 const values=(label,fn)=>[label,...inds.map(i=>fn(i))]
 const body=[[p.load?'Tải':t==='rail'?'IC':t==='adj'?'VR1':'Vi đặt',...p.rows]]
 for(const k of ms){
  body.push(values(descriptions[k][0]+' ('+unitOf(k)+')',i=>display(r,[mark(k,i),'',unitOf(k)],blank)))
  if(k==='vi'&&!p.load&&['shunt','neg'].includes(t))body.push(values('VR1',()=> 'KAD'))
 }
 if(t==='neg'&&!p.load)body.push(values('IZ',()=> 'KAD'))
 if(!valid(p,a))return body
 const calc=(i,n)=>fmt(n,5)+(r.origin[mark('vo',i)]?' *':'')
 if(t==='adj'&&!p.load){
  body.push(values('Vo LT · mẫu trang 115 (V)',i=>fmt(1.25*(1+i*a.vr/a.r67))))
  body.push(values('Vo đặt · có R68 (V)',i=>fmt(compute(p,a,i).goal)))
 }else body.push(values('Vo mô hình (V)',i=>fmt(compute(p,a,i).vo)))
 body.push(values('|IL| tính (mA)',i=>{const x=read(r,'vo',i);return x==null?blank?'':'—':calc(i,1000*Math.abs(x)/compute(p,a,i).rl)}))
 body.push(values('PL tính (mW)',i=>{const x=read(r,'vo',i);return x==null?blank?'':'—':calc(i,1000*x*x/compute(p,a,i).rl)}))
 return body
}
function equations(p,r,i,a,print){
 const t=p.type,v=compute(p,a,i),n=fmt,L=val=>n(val,5),rl=v.rl,vi=read(r,'vi',i),vo=read(r,'vo',i),iz=read(r,'iz',i),il=read(r,'il',i),{rs,vz,be,pot}=a
 const out='V<sub>o</sub>',vin='V<sub>i</sub>',rt='R<sub>L</sub>',mul=' × ',vGoal='V<sub>o,đặt</sub>'
 let h=''
 if(p.load&&t!=='adj'){
  const sign=t==='neg'?' − 1':t==='z'?' + 3':' + 1'
  h+=eq('Nguồn giữ cố định',vin,mlDo('V<sub>iôđ</sub>')+sign,mlDo(n(a.onset))+sign,fmtU(v.vi))
 }
 if(t==='z'){
  const x=vi??v.vi
  h+=eq(vi===null?'Zener · dùng Vi đặt':'Zener · dùng Vi đã ghi',out,'min(V<sub>Z</sub>, '+frac((vi===null?vin:mlDo(vin))+' · '+rt,'R + '+rt)+')','min('+n(vz)+', '+frac((vi===null?n(x):mlDo(n(x)))+mul+n(rl),n(rs)+' + '+n(rl))+')',fmtU(Math.min(vz,x*rl/(rs+rl))))
 }else if(t==='pass'||t==='shunt'){
  let op=t==='pass'?' − ':' + '
  h+=eq('Trong vùng ổn áp',out,'V<sub>Z</sub>'+op+'V<sub>BE</sub>',n(vz)+op+n(be),fmtU(v.goal))
 }else if(t==='duo'){
  h+=eq('Điện áp lấy mẫu lý tưởng','V<sub>VR1</sub>','V<sub>Z</sub> + V<sub>BE12</sub>',n(vz)+' + '+n(be),fmtU(vz+be))
  h+=eq('Hồi tiếp · bỏ qua dòng B của T12',out,(read(r,'vvr',i)===null?'V<sub>VR1</sub>':mlDo('V<sub>VR1</sub>'))+' (1 + '+frac('R<sub>42</sub>','VR<sub>1</sub>')+')',(read(r,'vvr',i)===null?n(vz+be):mlDo(n(read(r,'vvr',i))))+' (1 + '+frac(n(a.r42),n(pot))+')',fmtU((read(r,'vvr',i)??vz+be)*(1+a.r42/pot)))
 }else if(t==='pos'||t==='neg'){
  h+=eq('Độ lớn tối thiểu ước lượng','|V<sub>i,min</sub>|','|V<sub>o,đm</sub>| + V<sub>dự trữ</sub>','5 + '+n(a.drop),fmtU(5+a.drop))
 }else if(t==='adj'){
  h+=eq('Cầu và tụ · xấp xỉ đỉnh không tải','V<sub>i,đỉnh</sub>','√2 V<sub>AC</sub> − 2V<sub>D</sub>','√2 × '+n(a.ac)+' − 2 × '+n(a.vd),fmtU(v.peak))
  h+=eq('Công thức rút gọn tr. 115 nếu chỉ tính VR1',out,'1,25 (1 + '+frac('VR','R')+')','1,25 (1 + '+frac(n(v.rv),n(a.r67))+')',fmtU(1.25*(1+v.rv/a.r67)))
  h+=eq('Theo Hình 12-12, bỏ qua dòng ADJ',vGoal,'1,25 (1 + '+frac('R<sub>68</sub> + VR<sub>1</sub>','R<sub>67</sub>')+')','1,25 (1 + '+frac(n(a.r68)+' + '+n(v.rv),n(a.r67))+')',fmtU(v.goal))
  if(p.load)h+=eq('VR1 để đặt 5 V','VR<sub>1</sub>','R<sub>67</sub> ('+frac('5','1,25')+' − 1) − R<sub>68</sub>',n(a.r67)+' × ('+frac('5','1,25')+' − 1) − '+n(a.r68),fmtU(3*a.r67-a.r68,'Ω'))
 }else{
  h+=eq('Mỗi nửa cuộn · một diode trên mỗi rail','|V<sub>p</sub>|','√2 V<sub>AC</sub> − V<sub>D</sub>','√2 × '+n(a.ac)+' − '+n(a.vd),fmtU(v.peak))
  h+=eq('Gợn đỉnh–đỉnh xấp xỉ','ΔV',frac('I<sub>tổng</sub>','2fC'),frac(L(a.draw),'2 × '+n(a.f)+' × '+mlFarad(a.cap)),fmtU(v.ripple))
  h+=eq('Đáy sau lọc','|V<sub>min</sub>|','|V<sub>p</sub>| − ΔV',n(v.peak)+' − '+n(v.ripple),fmtU(v.peak-v.ripple))
  if(i===4)h+=eq('Điện áp đặt LM317',vGoal,'1,25 (1 + '+frac('VR','R')+')','1,25 (1 + '+frac(n(a.pot),n(a.ref))+')',fmtU(v.goal))
  h+=hint('Cần |Vmin| ≥ '+fmtU(Math.abs(v.goal)+a.drop)+'. '+(v.ok?'Đủ dự trữ theo mẫu.':'Có thể mất ổn áp. Kiểm tra bằng máy.'))
 }
 if(!discrete(p)&&!v.ok)h+=hint('Giá trị đặt vượt khả năng nguồn giả định. Mô hình cho Vo ≈ '+fmtU(v.vo)+'.','warn')
 if(!print||vo!=null||vi!=null)h+=hint('Từ phiếu · '+p.rows[i]+(metrics(p,i).some(k=>r.origin[mark(k,i)])?' · có số mô phỏng *':''))
 if(vo!==null){
  h+=eq('Dòng tải từ áp ghi trên tải','|I<sub>L</sub>|',frac('|<span class="ml-do">'+out+'</span>|',rt),frac(mlDo(n(Math.abs(vo))),n(rl)),fmtU(Math.abs(vo)/rl,'mA'))
  h+=eq('Công suất tải','P<sub>L</sub>',frac(mlDo(out)+'²',rt),frac('('+mlDo(n(vo))+')²',n(rl)),fmtU(vo*vo/rl,'mW',5))
  if(il!==null)h+=eq('Độ lệch dòng đo và dòng suy ra','ΔI','||<span class="ml-do">I<sub>đo</sub></span>| − |<span class="ml-do">I<sub>tính</sub></span>||','|'+mlDo(n(Math.abs(il)*1000))+' − '+mlDo(n(Math.abs(vo)*1000/rl))+'|',fmtU(Math.abs(Math.abs(il)-Math.abs(vo)/rl),'mA'))
  if(vi!==null){
   if(['z','shunt'].includes(t)){
    const ir=(vi-vo)/rs
    h+=eq('Dòng qua điện trở nối tiếp','I<sub>R</sub>',frac(mlDo(vin)+' − '+mlDo(out),'R'),frac(mlDo(n(vi))+' − '+mlDo(n(vo)),n(rs)),fmtU(ir,'mA'))
    h+=eq('Công suất điện trở nối tiếp','P<sub>R</sub>',frac('(<span class="ml-do">'+vin+'</span> − <span class="ml-do">'+out+'</span>)²','R'),frac('('+mlDo(n(vi))+' − '+mlDo(n(vo))+')²',n(rs)),fmtU(ir*ir*rs,'mW'))
    if(t==='z')h+=eq('Định luật nút · giá trị âm báo cần kiểm tra','I<sub>Z</sub>','<span class="ml-do">I<sub>R</sub></span> − <span class="ml-do">I<sub>L</sub></span>',mlDo(n(ir*1000))+' − '+mlDo(n(vo/rl*1000)),fmtU(ir-vo/rl,'mA'))
    else if(iz!=null)h+=eq('Nhánh transistor','I<sub>C</sub>','<span class="ml-do">I<sub>R</sub></span> − <span class="ml-do">I<sub>L</sub></span> − <span class="ml-do">I<sub>Z</sub></span>',mlDo(n(ir*1000))+' − '+mlDo(n(vo/rl*1000))+' − '+mlDo(n(iz*1000)),fmtU(ir-vo/rl-iz,'mA'))
   }else if(t==='pass'){
    h+=eq('Ước tính khi Zener đã dẫn','I<sub>Z</sub>',frac(mlDo(vin)+' − V<sub>Z</sub>','R')+' − '+frac(mlDo(out),rt+'(β + 1)'),frac(mlDo(n(vi))+' − '+n(vz),n(rs))+' − '+frac(mlDo(n(vo)),n(rl)+' × ('+n(a.beta)+' + 1)'),fmtU(Math.max(0,(vi-vz)/rs-vo/rl/(a.beta+1)),'mA'))
    h+=eq('Khi DZ dẫn','P<sub>R</sub>',frac('('+mlDo('Vᵢ')+' − VZ)²','R'),frac('('+mlDo(n(vi))+' − '+n(vz)+')²',n(rs)),fmtU((vi-vz)**2/rs,'mW'))
   }else if(t==='duo'){
    const vr=read(r,'vvr',i)??vo*pot/(a.r42+pot)
    for(const [name,hi,lo,R,label,low] of [['38',vi,vo+be,a.r38,mlDo('Vᵢ')+' − ('+mlDo('Vₒ')+' + VBE)','('+mlDo(n(vo))+' + '+n(be)+')'],['25',vi,vz,a.r25,mlDo('Vᵢ')+' − VZ',n(vz)],['42',vo,vr,a.r42,mlDo('Vₒ')+' − '+mlDo('VVR'),mlDo(n(vr))]])
     h+=eq('Ước tính trong vùng ổn áp','P<sub>'+name+'</sub>',frac('('+label+')²','R<sub>'+name+'</sub>'),frac('('+mlDo(n(hi))+' − '+low+')²',n(R)),fmtU((hi-lo)**2/R,'mW'))
   }else h+=eq('Bỏ qua dòng phụ','P<sub>IC</sub>','(|<span class="ml-do">Vᵢ</span>| − |<span class="ml-do">Vₒ</span>|) |<span class="ml-do">I<sub>L</sub></span>|','('+mlDo(n(Math.abs(vi)))+' − '+mlDo(n(Math.abs(vo)))+') × '+mlDo(n(Math.abs(vo)/rl*1000)),fmtU((Math.abs(vi)-Math.abs(vo))*Math.abs(vo)/rl,'mW'))
  }
 }else if(!print)h+=hint('Nhập Vo để tính dòng và công suất tải. Nhập thêm Vi để tính sụt áp trên mạch.')
 if((vo!=null&&vo*(v.neg?-1:1)<0)||(vi!=null&&vi*(v.neg?-1:1)<0)||il<0||iz<0)h+=hint('Dấu khác quy ước. Kiểm tra cọc và chiều đo trước khi kết luận.','warn')
 return h
}

function plots(p,r,a){
 const data=p.rows.map((_,i)=>compute(p,a,i)),rail=p.type==='rail',adj=p.type==='adj'&&!p.load
 const xlabel=rail?'Thứ tự IC (1–5)':p.load?'RL (kΩ)':adj?'VR1 (Ω)':'Vi (V)'
 const X=(v,i,m=false)=>rail?i+1:p.load?v.rl/1000:adj?v.rv:m?read(r,'vi',i)??v.vi:v.vi
 function graphFor(k,ylab,title,scale){
  const recorded=sim=>data.map((v,i)=>{
   const x=X(v,i,true),raw=read(r,k,i),derived=k==='il'&&!metrics(p,i).includes('il')&&read(r,'vo',i)!=null,y=derived?Math.abs(read(r,'vo',i))/v.rl:raw,isSim=!!(r.origin[mark(derived?'vo':k,i)]||!rail&&!p.load&&!adj&&r.origin[mark('vi',i)])
   return [x,isSim===sim&&y!=null?y*scale:null]
  })
  return chart([[teal,data.map((v,i)=>[X(v,i),v[k]*scale])],[blue,recorded(false)],[amber,recorded(true)]],title,xlabel,ylab)
 }
 return chartLegend+'<div class="wave11">'+graphFor('vo','Vo (V)','Điện áp ra',1)+(discrete(p)?graphFor('iz','IZ (mA)','Dòng qua Zener',1000):graphFor('il','|IL| (mA)','Dòng tải',1000))+'</div>'+(!p.load&&!rail&&!adj?'<small>Chưa ghi Vi thì dùng mốc đặt trên trục ngang. Nếu bảng không yêu cầu đo IL, đồ thị dòng dùng |Vo|/RL.</small>':'')
}
function answers(p,r){
 const t=p.type,load=p.load
 const faq={
  z:'Khi chưa đủ áp, điện áp tải tăng theo nguồn. Trong vùng ổn áp, Vo xấp xỉ VZ. Với tải cố định, IL gần không đổi còn IZ tăng.',
  pass:'Muốn đổi mức Vo, đổi điện áp chuẩn của DZ3. Khi tải nặng, dòng B tăng và IZ giảm. Giảm RL để tìm giới hạn cấp dòng. Tăng RL lại làm việc giữ áp dễ hơn. Kiểm tra dòng phân cực và khả năng cấp dòng của tầng nối tiếp.',
  duo:'VR1 và R42 quyết định phần điện áp hồi tiếp. Mức thấp nhất của RL còn giữ được Vo chỉ được kết luận trong các tải đã thử. Đối chiếu cả Vi và giới hạn dòng của T14.',
  shunt:'Tăng Vi khiến T11 hút bớt dòng. Giảm RL làm dòng tải tăng và dòng T11 giảm. Nếu T11 đã ngắt mà tải còn đòi thêm dòng thì Vo giảm. Đổi DZ1 để đổi mức áp.',
  pos:'Khi tăng Vi, tìm điểm đầu Vo gần 5 V rồi xét các điểm sau. IC duy trì áp nếu đủ dự trữ và không quá dòng hoặc quá nhiệt.',
  neg:'Tìm độ lớn Vi nhỏ nhất mà Vo gần −5 V và ổn định. Giữ dấu âm khi ghi. Hãy kiểm tra tải tối thiểu của đúng IC nếu Vo khác dự kiến.',
  adj:'Giữ nguyên VR1 khi đổi tải. Sụt áp trên cầu, gợn sau tụ, dòng ADJ và giới hạn điện áp dự trữ làm Vo thực khác Vo đặt.',
  rail:'Đối chiếu lần lượt +5 V, +12 V, −5 V, −12 V và nhánh chỉnh được. So sánh đáy điện áp sau lọc với mức cần cho IC. Kiểm tra cực tụ, công suất tỏa nhiệt và điều kiện tải.'
 }
 let result=''
 if(load)result='Giảm RL làm dòng yêu cầu tăng. Khi không đủ dòng, Vo có thể sụt. '
 const vs=p.rows.map((_,i)=>read(r,'vo',i))
 if(vs.every(Number.isFinite)&&t!=='rail'){
  const span=Math.max(...vs)-Math.min(...vs)
  result+='Biên độ thay đổi Vo trên bảng'+(Object.keys(r.origin).length?' (có số tập đo)':'')+' là '+fmtU(span)+'. '
  if(load){
   const j=vs.findLastIndex((x,i)=>vs.slice(0,i+1).every(y=>Math.abs(y-vs[0])<=.1))
   result+='Nếu chấp nhận lệch tối đa 0,1 V so với tải đầu thì tải nhỏ nhất trong dãy liên tục đạt tiêu chí là '+p.rows[j]+'. '
  }else if(t!=='adj'){
   const x=onset(parts[p.idx+1])
   result+=x===null?'Cần đủ Vi và đoạn Vo ổn định để gợi ý Viôđ. ':'Gợi ý Viôđ ≈ '+fmtU(x)+' nếu các Vo sau đó lệch không quá 0,1 V. '
  }
 }
 return '<p>'+faq[t]+'</p>'+(result?hint(result):'')
}

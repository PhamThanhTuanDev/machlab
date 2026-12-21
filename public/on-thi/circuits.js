'use strict'
const lesson='Thi',titleLesson='Ôn thực hành cuối kỳ'
const spec=[
 ['half','Chỉnh lưu bán kỳ','Điện trở','Thiết kế chỉnh lưu bán kỳ có độ gợn r = 20%.','Tính linh kiện. Vẽ dạng sóng và ghi thông số hiệu chỉnh.', 'Bán kỳ có lọc',3],
 ['reg','Ổn áp 6 V','Linh kiện ổn áp','Thiết kế mạch ổn áp 6 V.','Tính linh kiện. Đo điện áp và ghi hiệu chỉnh.', 'LM317',12],
 ['reg','Ổn áp 12 V','Tụ điện','Thiết kế mạch ổn áp 12 V.','Tính linh kiện. Đo điện áp và ghi hiệu chỉnh.', 'LM317',12],
 ['nand','NAND dùng BJT','BJT','Thiết kế cổng NAND dùng BJT.','Tính thông số, lập bảng trạng thái, đo VCE, Vo, IC và ghi hiệu chỉnh.', 'Hai BJT nối tiếp',11],
 ['nor','NOR dùng BJT','BJT','Thiết kế cổng NOR dùng BJT.','Tính thông số, lập bảng trạng thái, đo VCE, Vo, IC và ghi hiệu chỉnh.', 'Hai BJT song song',11],
 ['light','Đèn tự động','Điện trở','Dùng cảm biến ánh sáng và relay để bật, tắt đèn.','Đo VA, thử sáng và tối, kiểm tra relay và đèn.', 'Quang trở và relay',13],
 ['osc','Đa hài 1 kHz','Tụ điện','Lắp mạch đa hài, thử LED và thiết kế tần số 1 kHz.','Thử tốc độ chậm trước khi đổi RC và đo tần số.', 'Đa hài hai BJT',11],
 ['inv','Op-amp đảo −7','Op-amp','Thiết kế khuếch đại đảo có hệ số −7.','Tính linh kiện. Vẽ hai sóng sin và kiểm tra dấu hệ số.', 'LM741',13],
 ['non','Op-amp không đảo +9','Linh kiện ổn áp','Thiết kế khuếch đại không đảo có hệ số +9.','Tính linh kiện. Vẽ hai sóng sin và kiểm tra pha.', 'LM741',13],
 ['cnt','Đếm Mod X','Op-amp','Thiết kế mạch đếm Mod X, X bằng chữ số cuối MSSV cộng 1.','Tính X, đấu chân xóa, ghi bảng trạng thái và kiểm tra vòng đếm.', '74LS90', 'IC']
]
const R=(l,x,m=100,M=1e6)=>[l,'Ω',x,m,M],C=(l,x)=>[l,'µF',x,1e-9,.01],U=(l,x,m=0,M=16)=>[l,'V',x,m,M]
const freq=(v,m,M)=>['Tần số','Hz',v,m,M],u5=U('VCC',5,4.75,5.25)
function definition(t,j){
 if(t==='half')return {ac:U('Vi hiệu dụng',6,1,12),f:freq(50,40,65),vd:U('Sụt diode',.7,.3,1),r:R('Tải RL',620),c:C('Tụ lọc C',47)}
 if(t==='reg')return {ac:U('Thứ cấp AC',12,6,18),f:freq(50,40,65),vd:U('Mỗi diode',.7,.3,1),cap:C('C lọc',2200),r:R('R1 OUT–ADJ',220,120,330),rs:R('R2 nối tiếp VR',220,0),vr:R('VR hiệu dụng',j===1?616:1672,0,2000),rl:R('Tải RL',1000,470),drop:U('Dự trữ áp mẫu',3,1,4)}
 if(t==='nand'||t==='nor')return {u:u5,rb:R('RA và RB',4700,1000),rc:R('RC',1000,330),be:U('VBE mẫu',.7,.5,.85),sat:U('VCE bão hòa',.2,.05,.35)}
 if(t==='light')return {u:U('Nguồn cuộn dây',12,12,12),r1:R('R1',4700),r2:R('R2',4700),r3:R('R3',1200),pot:R('VR',3000,0,10000),bright:R('QT sáng',250,10),dark:R('QT tối',10000,10)}
 if(t==='osc')return {u:u5,r:R('RB1, RB2 tốc độ nhanh',7200,1000),c:C('C1, C2 tốc độ nhanh',.1),slow:R('RB1, RB2 chậm',10000,1000),cs:C('C1, C2 chậm',100),rc:R('RC1, RC2',1000,470)}
 if(t==='cnt')return {digit:['Số cuối MSSV','',5,0,9],u:u5,f:freq(1,.1,5000)}
 return {u:U('Mỗi nhánh ±V',12,8,15),amp:U('Sin Vi đỉnh–đỉnh',1,.01,4),f:freq(1000,10,5000),r:R(t==='inv'?'Rin':'Rg',10000,1000),rf:R('Rf',t==='inv'?70000:80000,1000),sat:U('Biên ra tối đa mẫu',10,1,15)}
}
const parts=spec.map(([type,title,oral,goal,req,fig,related],idx)=>{
 const rows=type==='nand'||type==='nor'?['00','01','10','11'].map(x=>'A'+x[0]+' B'+x[1]):type==='cnt'?Array.from({length:11},(_,i)=>'Xung '+i):type==='light'?['Có sáng','Che tối']:type==='osc'?['LED chậm','Đo 1 kHz']:['Lần đầu','Sau chỉnh']
 const points=idx===5?'Sơ đồ 1đ · Đo áp 1đ · Hoạt động 5đ':idx===6?'Sơ đồ 1đ · LED 2đ · Hoạt động 3đ · Thiết kế 1đ':'Sơ đồ 1đ · Tính 1đ · Đo, vẽ và hiệu chỉnh 5đ'
 return {idx,type,title,oral,goal,req,fig,related,rows,points,pg:idx+1,name:'Đề '+(idx+1)+' · '+title,def:definition(type,idx),target:[.2,6,12,null,null,null,1000,-7,9,null][idx]}
})
function constraints(p,a){return p.type==='cnt'?Number.isInteger(a.digit):!isAmp(p)||a.sat<=a.u}
function isAmp(p){return p.type==='inv'||p.type==='non'}
const descriptions={vi:['Vi · V DC','V'],dc:['Vo · V DC','V'],vadj:['ADJ · V DC','V'],ac:['Gợn RMS · nếu có','V'],pp:['Gợn đỉnh–đỉnh','V'],ip:['Vi đỉnh–đỉnh','V'],op:['Vo đỉnh–đỉnh','V'],T:['Chu kỳ T','ms'],dt:['Lệch hai đỉnh Δt','ms'],va:['Điện áp A','V'],vb:['Điện áp B','V'],vo:['Vo · ngõ ra Y','V'],ce1:['VCE1 · Q1','V'],ce2:['VCE2 · Q2','V'],ic1:['IC1 · Q1','mA'],ic2:['IC2 · Q2','mA'],vp:['VA · V+ chân 3','V'],vn:['V− chân 2','V'],coil:['Áp cuộn dây','V'],hi:['Mức cao','V'],lo:['Mức thấp','V'],qa:['QA · chân 12','V'],qb:['QB · chân 9','V'],qc:['QC · chân 8','V'],qd:['QD · chân 11','V']}
const bits=['qa','qb','qc','qd'],bitPins=[12,9,8,11]
function metrics(p,i){
 switch(p.type){
 case 'half':return ['dc','pp','T','ip','ac']
 case 'reg':return ['vi','vadj','dc','pp','T']
 case 'nand':case 'nor':return ['va','vb','vo','ce1','ce2','ic1','ic2']
 case 'light':return ['vp','vn','coil']
 case 'osc':return ['hi','lo','T','dt']
 case 'cnt':return bits
 default:return ['ip','op','T','dt']
 }
}
// Diode à seuil fixe et décharge exponentielle sur R. Bỏ chu kỳ đầu, lấy mẫu trọn chu kỳ tiếp theo.
function halfWave(a){
 const N=1440,P=Math.SQRT2*a.ac,d=Math.exp(-1/(N*a.f*a.r*a.c)),u=[],sin=t=>P*Math.sin(2*Math.PI*t*a.f)
 let x=0,total=0,sq=0
 for(let j=0;j<2*N;j++){
  x=Math.max(x*d,sin(j/(N*a.f))-a.vd,0)
  if(j>=N){u.push(x);total+=x;sq+=x*x}
 }
 const dc=total/N,ac=Math.sqrt(Math.max(0,sq/N-dc*dc)),pp=Math.max(...u)-Math.min(...u)
 return {ip:2*P,dc,ac,pp,T:1/a.f,rip:ac/dc,fn:[sin,t=>u[Math.floor((t*a.f%1)*N)%N]]}
}
function compute(p,a,i){
 const {type:t}=p,u=a.u
 if(t==='half')return halfWave(a)
 if(t==='reg'){
  const peak=Math.SQRT2*a.ac-2*a.vd,T=.5/a.f,goal=1.25*(1+(a.rs+a.vr)/a.r)
  const ripple=Math.min(peak,(goal/a.rl+1.25/a.r)*T/a.cap)
  // Tụ xả gần thẳng rồi nạp lại theo đỉnh của nửa hình sin sau cầu.
  const ramp=t=>{const x=(t/T)%1;return Math.max(peak-ripple*x,(peak+2*a.vd)*Math.abs(Math.cos(Math.PI*x))-2*a.vd)},out=t=>Math.max(0,Math.min(goal,ramp(t)-a.drop))
  let mean=0,vi=0,low=Infinity
  for(let j=0;j<500;j++){const x=T*(j+.5)/500,y=out(x);mean+=y/500;vi+=ramp(x)/500;low=Math.min(low,y)}
  return {peak,ripple,vi,goal,dc:mean,vadj:Math.max(0,mean-1.25),pp:out(0)-low,T,turn:a.vr/2000,fn:[ramp,out]}
 }
 if(t==='nand'||t==='nor'){
  const A=+(i>=2),B=i%2,low=t==='nand'?A&&B:A||B,vo=low?(t==='nand'?2:1)*a.sat:u
  // Mô hình khóa gần đúng, bỏ qua tải của máy đo. NOR đối xứng khi cùng dẫn.
  const series=t==='nand',ic=(u-vo)/a.rc,ib=(u-a.be-(series?a.sat:0))/a.rb
  const mid=series?(B?a.sat:A?Math.min(vo,u-a.be):0):0
  const ic1=series?ic:A?ic/(A+B):0,ic2=series?ic+(low?ib:0):B?ic/(A+B):0
  return {A,B,Y:+!low,va:A*u,vb:B*u,vo,ic,ib,ce1:vo-mid,ce2:series?mid:vo,ic1,ic2}
 }
 if(t==='light'){
  const qt=i?a.dark:a.bright,vp=u*qt/(a.r1+qt),vn=u*a.r3/(a.r2+a.pot+a.r3),led=vp>vn
  return {qt,vp,vn,led,coil:led?u-.2:0,turn:a.pot/10000}
 }
 if(t==='osc'){
  const r=i?a.r:a.slow,c=i?a.c:a.cs,T=2*Math.LN2*r*c,hi=u,lo=.2
  return {r,c,T,dt:T/2,hi,lo,led:!i,tau:a.rc*c,fn:[0,T/2].map(d=>x=>{const y=(x+d)%T;return y<T/2?hi-(hi-lo)*Math.exp(-y/(a.rc*c)):lo})}
 }
 if(isAmp(p)){
  const gain=(t==='inv'?0:1)+(t==='inv'?-1:1)*a.rf/a.r,T=1/a.f,sin=x=>a.amp/2*Math.sin(2*Math.PI*x/T)
  return {gain,ip:a.amp,op:Math.min(a.amp*Math.abs(gain),2*a.sat),clip:a.amp*Math.abs(gain)>2*a.sat,T,dt:t==='inv'?T/2:0,fn:[sin,x=>Math.min(a.sat,Math.max(-a.sat,sin(x)*gain))]}
 }
 const mod=1+a.digit,count=i%mod
 return {mod,count,T:1/a.f,...Object.fromEntries(bits.map((k,j)=>[k,(count>>j)&1?3.5:.2]))}
}
const resetLines=m=>m===10?['RST','RST']:bits.filter((k,j)=>m&(1<<j)).map(k=>k.toUpperCase())
function assemble({p,d:a,i,v,put,cell,r,q}){
 const t=p.type
 const grounded=t==='half'?'0~':'GND'
 put('G',grounded,'G',-5.65,2.6)
 if(t==='half'){
  put('AC',fmt(a.ac)+'~','AC',-5.65,-2.6)
  cell('D','D',['A','K'],['AC','OUT'],'1N4007')
  cell('C','C',['+','−'],['OUT','G'],fmt(a.c*1e6)+'µF')
  r('RL',a.r,'OUT','G');return
 }
 if(t==='reg'){
  put('AC',fmt(a.ac)+'~','AC',-5.65,-2.6);put('AC0','0~','AC0',-5.65,-.8)
  cell('B2','bridge',['~1','~2','+','−'],['AC','AC0','V','G'])
  cell('C','C',['+','−'],['V','G'],fmt(a.cap*1e6)+'µF')
  cell('Ci','cer',['1','2'],['V','G'],'104')
  cell('U','IC',['1','2','3'],['ADJ','OUT','V'],'317T')
  r('R1',a.r,'OUT','ADJ');r('R2',a.rs,'ADJ','X')
  cell('VR','pot',['1','2','3'],['X','X','G'],fmt(a.vr)+'Ω')
  cell('Co','cer',['1','2'],['OUT','G'],'104')
  r('RL',a.rl,'OUT','G');return
 }
 put('V','+'+fmt(a.u)+'V','V',-5.65,-2.6)
 if(t==='nand'||t==='nor'){
  put('A','A '+v.A,'A',-5.65,-.85);put('B','B '+v.B,'B',-5.65,.85)
  r('RA',a.rb,'A','BA');q('Q1','BA','OUT',t==='nand'?'M':'G');r('RC',a.rc,'V','OUT')
  r('RB',a.rb,'B','BB');q('Q2','BB',t==='nand'?'M':'OUT')
 }else if(t==='light'){
  r('R1',a.r1,'V','P');cell('QT','ldr',['1','2'],['P','G'],i?'Tối':'Sáng')
  r('R2',a.r2,'V','W');cell('VR','pot',['1','2','3'],['W','X','X'],fmt(a.pot)+'Ω')
  r('R3',a.r3,'X','G');cell('U','dip',['1','2','3','4','8'],['Y','X','P','G','V'],'TL082')
  r('RB',4700,'Y','D');cell('D1','D',['A','K'],['D','BB']);q('T1','BB','K')
  cell('D2','D',['A','K'],['K','V']);cell('K','coil',['A1','A2','COM','NO'],['V','K','LG','L'])
  cell('Đ','lamp',['1','2'],['LV','L']);put('L1','12~','LV',-5.65,-.85);put('L0','0~','LG',-5.65,.85)
 }else if(t==='osc'){
  for(let j=1;j<=2;j++){
   r('RC'+j,a.rc,'V','O'+j);r('RB'+j,v.r,'V','B'+j);q('Q'+j,'B'+j,'O'+j)
   cell('C'+j,'C',['+','−'],['O'+j,'B'+(3-j)],fmt(v.c*1e6)+'µF')
   cell('L'+j,'ind',['IN'],['O'+j],'LED')
  }
 }else if(isAmp(p)){
  put('N','−'+fmt(a.u)+'V','N',-5.65,-1.1);put('S','SIN','S',-5.65,.7);put('SG','COM','G',-5.65,1.58)
  r(t==='inv'?'Rin':'Rg',a.r,t==='inv'?'S':'G','X')
  cell('U','dip',['2','3','4','6','7'],['X',t==='inv'?'G':'S','N','OUT','V'],'LM741')
  r('Rf',a.rf,'OUT','X')
 }else{
  put('CLK','CLK','CLK',-5.65,-.85)
  const lines=resetLines(v.mod)
  if(v.mod===10)put('RST','RST 0','RST',-5.65,.85)
  if(lines.length===3){
   put('D1','AND·1',lines[0],-4.9,-.42);put('D2','AND·2',lines[1],-4.9,.64)
   put('D3','AND·3','AND',4.96,.02);put('D7','AND·7','G',4.96,1.14);put('D14','AND·14','V',4.96,-1.12)
  }
  const n0=lines.length===3?'AND':lines[0],n1=lines.at(-1)
  cell('U','dip14',Array.from({length:14},(_,j)=>String(j+1)),['QA',n0,n1,'NC4','V','G','G','QC','QB','G','QD','QA','NC13','CLK'],'74LS90')
 }
}


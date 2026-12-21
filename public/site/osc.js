'use strict'
// Máy hiện sóng tương tác, bố cục theo mặt máy Pintek trong phòng thực hành. Mỗi trang dùng chung một máy.
window.MLOsc=(()=>{
const NS='http://www.w3.org/2000/svg'
const VOLT=[5,2,1,.5,.2,.1,.05,.02,.01,.005]
const TIME=[2,1,.5,.2,.1,.05,.02,.01,.005,.002,.001,5e-4,2e-4,1e-4,5e-5,2e-5,1e-5,5e-6,2e-6,1e-6,5e-7,2e-7,1e-7]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const f=(n,d=4)=>Number(n.toPrecision(d)).toLocaleString('vi-VN',{maximumFractionDigits:9})
const vText=v=>v<.0999?f(v*1000)+' mV':f(v)+' V'
const tText=t=>t>=.0999?f(t)+' s':t>=9.99e-5?f(t*1e3)+' ms':f(t*1e6)+' µs'
const knob=(x,y,n,h,o={})=>({k:'knob',x,y,r:27,n,h,min:-1,max:1,a0:-135,a1:135,def:0,...o})
const slide=(x,ys,opts,n,h,def)=>({k:'slide',x,ys,opts,n,h,def})
const varKnob=(x,y,n,h,o)=>knob(x,y,n,h,{min:0,max:1,a0:-150,a1:150,def:1,cal:true,...o})
const C={
 power:{k:'push',x:118,y:256,n:'POWER',h:'Nhấn để bật hoặc tắt máy. Đèn ON sáng, chờ một lát để vệt hiện lên.',on:'Bật',off:'Tắt',def:false},
 int:knob(56,102,'INTENSITY','Độ sáng của vệt. Vặn vừa đủ thấy, nhất là khi trên màn chỉ còn một chấm.',{def:.3}),
 foc:knob(171,102,'FOCUS','Độ nét của vệt. Chỉnh tới khi vệt mảnh nhất.'),
 rot:knob(119,138,'TRACE ROTATION','Vít xoay vệt. Đưa kênh về GND rồi chỉnh cho đường sáng song song với lưới.',{r:11,screw:true}),
 lev:knob(275,106,'TRIG LEVEL','Mức kích. Mức nằm ngoài tín hiệu thì hình trôi. Kéo núm để bắt cạnh xuống.',{pull:'SLOPE (−)'}),
 coup:slide(369,[62,89,116,143],['AUTO','NORM','TV-V','TV-H'],'COUPLING','AUTO luôn có vệt. NORM chỉ hiện vệt khi bắt được tín hiệu. TV-V và TV-H dành cho tín hiệu hình, không dùng trong các bài này.',0),
 src:slide(443,[62,89,116,143],['CH1','CH2','LINE','EXT'],'SOURCE','Nguồn kích. Chọn đúng kênh đang có tín hiệu thì hình đứng yên. LINE lấy theo điện lưới 50 Hz. EXT cần tín hiệu ở EXT TRIG, mô phỏng này không cấp.',0),
 hold:knob(535,102,'HOLD OFF','Thời gian chờ giữa hai lần quét. Bình thường để ở MIN. Kéo núm chọn CHOP để vẽ hai kênh cùng lúc khi quét chậm.',{min:0,max:1,a0:-120,a1:120,pull:'CHOP'}),
 xy:{k:'push',x:636,y:104,n:'X-Y',h:'Nhấn vào để CH1 làm trục ngang, CH2 làm trục dọc. Theo nhãn trên máy, để SOURCE ở CH1 và VERT MODE ở CH2. Nhấn lần nữa để quay về quét theo thời gian.',on:'X-Y',off:'Quét theo thời gian',def:false},
 hpos:knob(753,102,'POSITION ◄►','Dời vệt sang trái hoặc phải. Kéo núm để phóng ngang 10 lần.',{pull:'X10 MAG',div:5}),
 pos1:knob(241,262,'POSITION CH1','Dời vệt CH1 lên hoặc xuống. Gạt GND rồi đưa vệt về vạch giữa để lấy mốc 0 V. Kéo núm chọn ALT TRIG, mỗi kênh tự kích.',{pull:'ALT TRIG',div:5}),
 pos2:knob(370,262,'POSITION CH2','Dời vệt CH2 lên hoặc xuống. Kéo núm để đảo dấu CH2 (INV).',{pull:'INV',div:5}),
 vswp:varKnob(514,262,'VAR SWEEP','Tinh chỉnh thời gian quét. Để ở CAL’D thì TIME/DIV mới đúng số ghi trên mặt máy.'),
 time:{k:'dial',x:687,y:398,r:45,n:'TIME/DIV',h:'Thời gian ứng với một ô ngang. Chu kỳ T = số ô ngang × TIME/DIV.',vals:TIME,a0:-172.17,step:15.652,def:12,txt:tText},
 v1:{k:'dial',x:176,y:438,r:39,n:'VOLT/DIV CH1',h:'Số vôn ứng với một ô dọc của CH1. Điện áp = số ô dọc × VOLT/DIV × hệ số đầu dò.',vals:VOLT,a0:-133,step:29.55,def:2,txt:vText},
 v2:{k:'dial',x:431,y:438,r:39,n:'VOLT/DIV CH2',h:'Số vôn ứng với một ô dọc của CH2. Điện áp = số ô dọc × VOLT/DIV × hệ số đầu dò.',vals:VOLT,a0:-133,step:29.55,def:2,txt:vText},
 var1:varKnob(176,438,'VAR CH1','Tinh chỉnh độ cao CH1. Vặn hết về CAL’D trước khi đọc vôn. Kéo núm thì hình cao gấp 5.',{r:21,red:true,pull:'X5 MAG'}),
 var2:varKnob(431,438,'VAR CH2','Tinh chỉnh độ cao CH2. Vặn hết về CAL’D trước khi đọc vôn. Kéo núm thì hình cao gấp 5.',{r:21,red:true,pull:'X5 MAG'}),
 in1:slide(31,[408,436,464],['AC','GND','DC'],'Ngõ vào CH1','GND cho đường 0 V để lấy mốc. DC hiện toàn bộ tín hiệu. AC bỏ phần một chiều.',1),
 in2:slide(570,[408,436,464],['AC','GND','DC'],'Ngõ vào CH2','GND cho đường 0 V để lấy mốc. DC hiện toàn bộ tín hiệu. AC bỏ phần một chiều.',1),
 vert:slide(308,[400,427,454,481],['CH1','CH2','DUAL','ADD'],'VERT MODE','Chọn kênh hiện trên màn. DUAL hiện cả hai kênh. ADD cộng hai kênh, kéo INV ở CH2 thì thành trừ.',0),
 bnc1:{k:'bnc',x:66,y:566,n:'Cổng CH1',h:'Nhấn để cắm hoặc rút cáp đầu dò CH1.',on:'Đã cắm cáp',off:'Chưa cắm',def:true},
 bnc2:{k:'bnc',x:543,y:566,n:'Cổng CH2',h:'Nhấn để cắm hoặc rút cáp đầu dò CH2.',on:'Đã cắm cáp',off:'Chưa cắm',def:true}
}
// Nghĩa tiếng Việt in trong ngoặc cạnh chữ tiếng Anh trên mặt máy.
const VI={power:'nguồn',int:'độ sáng',foc:'độ nét',rot:'xoay vệt',lev:'mức kích',coup:'kiểu kích',src:'nguồn kích',hold:'thời gian chờ',xy:'vẽ Y theo X',hpos:'vị trí ngang',pos1:'vị trí dọc kênh 1',pos2:'vị trí dọc kênh 2',vswp:'tinh chỉnh quét',time:'thời gian mỗi ô',v1:'vôn mỗi ô kênh 1',v2:'vôn mỗi ô kênh 2',var1:'tinh chỉnh kênh 1',var2:'tinh chỉnh kênh 2',vert:'chế độ dọc',bnc1:'ngõ vào kênh 1',bnc2:'ngõ vào kênh 2'}
const INPUT=['xoay chiều','mốc 0 V','một chiều']
const VO={coup:['tự động','thường','ảnh dọc','ảnh ngang'],src:['kênh 1','kênh 2','lưới','ngoài'],in1:INPUT,in2:INPUT,vert:['kênh 1','kênh 2','cả hai','cộng']}
const PULLVI={lev:'kích cạnh xuống',hold:'vẽ xen kẽ',hpos:'phóng ngang ×10',pos1:'kích từng kênh',pos2:'đảo dấu',var1:'phóng cao ×5',var2:'phóng cao ×5'}
const full=k=>C[k].n+(VI[k]?' ('+VI[k]+')':'')
const S={probe:1,color:false,pull:{}}
for(const k in C)S[k]=C[k].def
let cfg={},el=null,cv,ctx,sel='power',sig=[null,null],live=false,seen=[false,false],warm=0,raf=0,last=0,clock=0,slip=0,mark=null,due=0,flatOpen=false,act=null
const ch=i=>i?'2':'1'
// Tín hiệu được lưu thành bảng mẫu của đúng một chu kỳ.
function table(fn,T){
 const N=2048,tab=new Float64Array(N)
 let lo=Infinity,hi=-Infinity,sum=0
 for(let i=0;i<N;i++){const v=fn((i+.5)/N*T)||0;tab[i]=v;sum+=v;if(v<lo)lo=v;if(v>hi)hi=v}
 return {tab,T,lo,hi,mean:sum/N}
}
const at=(s,t)=>s.tab[Math.floor(((t/s.T%1)+1)%1*s.tab.length)%s.tab.length]
const gain=i=>(S.pull['var'+ch(i)]?5:1)/(1+1.5*(1-S['var'+ch(i)]))/(VOLT[S['v'+ch(i)]]*S.probe)
const input=i=>live&&S['bnc'+ch(i)]&&S['in'+ch(i)]!==1?sig[i]:null
const inv=i=>i&&S.pull.pos2?-1:1
// Độ lệch tính theo ô, chưa cộng POSITION.
const div=(i,t)=>{const s=input(i);return s?(at(s,t)-(S['in'+ch(i)]===0?s.mean:0))*gain(i)*inv(i):0}
const tdiv=()=>TIME[S.time]*(1+1.5*(1-S.vswp))
const shown=()=>S.vert===2?[0,1]:S.vert===3?[2]:[S.vert]
const same=(a,b)=>{const r=a/b;return r>.999&&Math.abs(r-Math.round(r))<1e-6}
function crossing(i){
 const s=input(i)
 if(!s)return null
 const g=gain(i)*inv(i),level=S.lev*4,N=s.tab.length
 if((s.hi-s.lo)*Math.abs(g)<.3)return null
 const y=n=>(s.tab[(n+N)%N]-s.mean)*g-level
 for(let n=0;n<N;n++)if(S.pull.lev?y(n)<0&&y(n-1)>=0:y(n)>=0&&y(n-1)<0)return n/N*s.T
 return null
}
// Thời điểm bắt đầu quét của một kênh. null nghĩa là không bắt được.
function lock(i){
 const s=i===2?input(0)||input(1):input(i)
 if(S.coup>1)return null
 if(S.src<2){
  const from=S.pull.pos1&&S.vert===2?i:S.src,t=crossing(from),o=input(from)
  return t==null?null:!s||s===o||same(o.T,s.T)?t:null
 }
 return S.src===2&&s&&same(.02,s.T)?0:null
}
const flat=i=>{const s=input(i);return !s||(s.hi-s.lo)*Math.abs(gain(i))<.02}
const quiet=i=>i===2?flat(0)&&flat(1):flat(i)
const steady=i=>quiet(i)||lock(i)!=null
function status(){
 if(!S.power)return ['Máy đang tắt','']
 if(S.xy)return ['X-Y','ok']
 const list=shown(),norm=S.coup===1
 if(list.every(quiet))return [norm?'NORM · chờ tín hiệu':'Đường nền',norm?'bad':'ok']
 return list.every(steady)?['Hình đứng yên','ok']:norm?['NORM · chưa bắt được, không có vệt','bad']:['Hình trôi · xem SOURCE và TRIG LEVEL','bad']
}
// Lý do chưa nên đọc số trên màn. Chuỗi rỗng nghĩa là đọc được.
function problem(list,o={}){
 if(!S.power)return 'Bật POWER trên máy hiện sóng.'
 if(S.int<-.75)return 'Vặn INTENSITY để thấy vệt.'
 if(!!S.xy!==!!o.xy)return o.xy?'Nhấn nút X-Y.':'Nhấn nút X-Y để trở về quét theo thời gian.'
 if(o.xy){
  if(S.src!==0)return 'Gạt SOURCE về CH1 (X-Y).'
  if(S.vert!==1)return 'Gạt VERT MODE về CH2 (X-Y).'
 }else if(S.vert!==2&&(list.length>1||S.vert!==list[0]))return 'Gạt VERT MODE về '+(list.length>1?'DUAL':'CH'+(list[0]+1))+'.'
 for(const i of list){
  if(!S['bnc'+ch(i)])return 'Cắm cáp vào cổng CH'+(i+1)+'.'
  if(S['var'+ch(i)]<.995)return 'Vặn VAR CH'+(i+1)+' hết về CAL’D.'
  if(S.pull['var'+ch(i)])return 'Ấn VAR CH'+(i+1)+' vào để tắt X5 MAG.'
 }
 if(list.includes(1)&&S.pull.pos2&&!o.inv)return 'Ấn POSITION CH2 vào để tắt INV.'
 if(S.pull.hpos)return 'Ấn POSITION ◄► vào để tắt X10 MAG.'
 if(!o.xy&&S.vswp<.995)return 'Vặn VAR SWEEP hết về CAL’D (chuẩn).'
 if(o.lock&&!list.every(steady))return 'Hình chưa đứng yên. Chọn SOURCE theo kênh có tín hiệu, để COUPLING ở AUTO và chỉnh TRIG LEVEL.'
 return ''
}
const zeroOK=i=>seen[i]&&Math.abs(i===0&&S.xy?S.hpos*5:S['pos'+ch(i)]*5)<=.1
function note(){
 if(S.power)for(const i of [0,1])if(S['in'+ch(i)]===1&&(S.xy||shown().includes(i)))seen[i]=true
}
function reading(){
 const a=C.in1.opts[S.in1],b=C.in2.opts[S.in2],zeros=[zeroOK(0),zeroOK(1)]
 return {scale:VOLT[S.v1],ch2:VOLT[S.v2],time:Number((TIME[S.time]*1000).toPrecision(6)),gain:S.probe,a,b,
  couple:a===b?a:a==='DC'&&b==='AC'?'DC / AC':a+' + '+b,zero:zeros[0]&&zeros[1],zeros,
  pos:[S.pos1*5,S.pos2*5],hpos:S.hpos*5,xy:S.xy,inv:!!S.pull.pos2,plug:[S.bnc1,S.bnc2],src:C.src.opts[S.src]}
}

/* Mặt máy */
const T=(x,y,s,o='')=>'<text x="'+x+'" y="'+y+'" '+o+'>'+s+'</text>'
const E='text-anchor="end"',ST='text-anchor="start"'
const badge=(x,y,w,h,...ls)=>'<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" fill="#20272c"/>'+ls.map((s,i)=>T(x,y+3.6+(i-(ls.length-1)/2)*11.5,s,'class="inv"')).join('')
const polar=(x,y,r,a)=>[+(x+r*Math.sin(a*Math.PI/180)).toFixed(2),+(y-r*Math.cos(a*Math.PI/180)).toFixed(2)]
const arc=(x,y,r,a,b)=>'M'+polar(x,y,r,a)+'A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+polar(x,y,r,b)
const short=v=>String(Number((v>=.0999?v:v>=9.99e-5?v*1e3:v*1e6).toPrecision(3))).replace(/^0\./,'.')
const numbers=(c,r,label)=>c.vals.map((v,i)=>{
 const [x,y]=polar(c.x,c.y,r,c.a0+c.step*i)
 return '<text class="num" data-go="'+i+'" x="'+x+'" y="'+(y+3.8)+'">'+label(v)+'</text>'
}).join('')
const socket=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="21" fill="url(#oscMetal)" stroke="#6d6f6c"/><circle cx="'+x+'" cy="'+y+'" r="13" fill="#24282a"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="#d8d3c2"/><circle cx="'+x+'" cy="'+y+'" r="2.4" fill="#3b3426"/>'
function face(){
 const frame=d=>'<path class="fr" d="'+d+'"/>'
 // Hai dòng: chữ trên máy thật và nghĩa trong ngoặc.
 const two=(x,y,en,vi,o='',gap=11)=>T(x,y,en,o)+T(x,y+gap,'('+vi+')','class="vi"')
 const mix=(en,vi)=>en+' <tspan class="vi">('+vi+')</tspan>'
 const head=(x,y,w,t,vi,tw)=>'<path fill="#20272c" d="M'+x+' '+y+'h'+((w-tw)/2)+'v13h-'+((w-tw)/2)+'zM'+(x+(w+tw)/2)+' '+y+'h'+((w-tw)/2)+'v13h-'+((w-tw)/2)+'z"/>'+T(x+w/2,y+12,mix(t,vi),'class="t"')
 const slot=c=>'<rect x="'+(c.x-5)+'" y="'+(c.ys[0]-7)+'" width="10" height="'+(c.ys.at(-1)-c.ys[0]+14)+'" rx="5" fill="#101417"/>'
 const labs=(k,x,o)=>C[k].opts.map((s,i)=>T(x,C[k].ys[i]+1,s+'<tspan class="vi" x="'+x+'" dy="10.5">('+VO[k][i]+')</tspan>','class="num" data-at="'+i+'" '+o)).join('')
 const g=(id,s)=>'<g class="scale" data-for="'+id+'">'+s+'</g>'
 const tick=(c,a,r0,r1)=>'M'+polar(c.x,c.y,r0,a)+'L'+polar(c.x,c.y,r1,a)
 const volt=(c,id)=>'<circle cx="'+c.x+'" cy="'+c.y+'" r="65" class="ring"/>'+g(id,numbers(c,54,v=>short(v<.0999?v*1000:v)))+T(c.x-61,c.y-49,'V')+T(c.x+62,c.y-49,'mV')+'<path class="ring" d="'+tick(c,29.5,42,65)+'"/>'+
  '<path d="'+arc(c.x,c.y,70,104,142)+'" stroke="#c8203c" fill="none" stroke-width="1.6"/>'+'<g transform="translate('+(c.x+49)+' '+(c.y+68)+') rotate(-45)">'+T(0,0,'CAL’D','class="red"')+T(0,10,'(chuẩn)','class="vi"')+'</g>'+two(c.x-10,c.y+78,'PULL X5MAG','kéo: cao ×5','class="red"',10.5)+T(c.x,360,mix('VOLT/DIV','vôn mỗi ô'),'class="b"')
 const td=C.time
 return '<rect x="1" y="1" width="829" height="623" rx="12" fill="url(#oscPlate)" stroke="#bdbcb0" stroke-width="2"/>'+
 frame('M13 18H215V180H13Z')+head(13,18,202,'CRT','màn hình',106)+two(58,52,'INTENSITY','độ sáng','class="b"')+two(171,52,'FOCUS','độ nét','class="b"')+two(119,162,'TRACE ROTATION','xoay vệt')+
 frame('M223 18H806V180H223Z')+two(275,46,'TRIG LEVEL','mức kích','class="b"')+two(272,166,'PULL (−) SLOPE','kéo: cạnh xuống','',10.5)+
 '<path class="ring" d="'+arc(275,106,33,60,135)+arc(275,106,33,225,315)+'"/>'+T(299,82,'+','class="t"')+T(234,111,'−','class="t"')+
 two(365,33,'COUPLING','kiểu kích','class="b"')+slot(C.coup)+g('coup',labs('coup',351,E))+two(443,33,'SOURCE','nguồn kích','class="b"')+slot(C.src)+g('src',labs('src',425,E))+badge(478,65,27,25,'X-Y','ALT')+
 two(538,46,'HOLD OFF','thời gian chờ','class="b"')+two(484,137,'MIN','ít nhất')+two(543,150,'PULL CHOP','kéo: vẽ xen kẽ')+badge(636,64,30,15,'X-Y')+T(636,138,'(vẽ Y theo X)','class="vi"')+two(753,46,'◄ ► POSITION','vị trí ngang','class="b"')+two(753,150,'PULL X 10MAG','kéo: ngang ×10')+
 frame('M13 186H178V316H13Z')+head(13,186,165,'POWER','nguồn',112)+two(46,222,'ON','bật','class="b"')+'<circle cx="46" cy="256" r="11" fill="#7b7469"/><circle id="oscLed" cx="46" cy="256" r="9"/><path d="M74 253h16M78 253v-5h8v5M148 253h16M152 253v-12h8v12" stroke="#20272c" stroke-width="1.6" fill="none"/>'+two(82,267,'1','bật')+two(156,267,'0','tắt')+
 frame('M182 186H434V316H182Z')+head(182,186,252,'VERTICAL','chiều dọc',152)+two(241,216,'POSITION','vị trí dọc','class="b"')+two(370,216,'POSITION','vị trí dọc','class="b"')+T(201,256,'▲')+T(201,278,'▼')+T(330,256,'▲')+T(330,278,'▼')+badge(241,298,86,13,'PULL ALT TRIG')+T(241,313,'(kéo: kích từng kênh)','class="vi"')+'<path d="M305 206V310" stroke="#20272c" stroke-width="5"/>'+two(370,303,'PULL INV','kéo: đảo dấu','',10)+
 frame('M440 186H806V610H590V322H440Z')+'<rect x="541" y="177" width="168" height="16" fill="#20272c"/>'+T(625,189,'HORIZONTAL (chiều ngang)','class="inv"')+two(514,216,'VAR SWEEP','tinh chỉnh quét','class="b"')+two(565,297,'CAL’D','chuẩn')+two(700,226,'TIME BASE','gốc thời gian','class="t"',12)+T(687,294,mix('TIME/DIV','thời gian mỗi ô'),'class="t"')+
 '<circle cx="687" cy="398" r="77" class="ring"/><path class="ring" d="'+tick(td,38.5,50,77)+tick(td,-101.7,50,77)+tick(td,180,50,77)+'"/>'+g('time',numbers(td,63,short))+two(619,324,'mS','mili giây')+two(771,328,'µS','micro giây')+two(615,467,'S','giây')+
 frame('M13 322H586V610H13Z')+T(128,341,mix('CH1','kênh 1'),'class="t"')+badge(182,336,17,17,'X')+T(383,341,mix('CH2','kênh 2'),'class="t"')+badge(437,336,17,17,'Y')+
 two(44,360,'VAR','tinh chỉnh','class="red"')+'<path class="ring" d="M61 356H84M92 356h18M498 356h18M524 356h15"/><circle cx="88" cy="356" r="4" class="ring"/><circle cx="520" cy="356" r="4" class="ring"/>'+two(556,360,'VAR','tinh chỉnh','class="red"')+
 volt(C.v1,'v1')+volt(C.v2,'v2')+
 slot(C.in1)+g('in1',labs('in1',48,ST))+slot(C.in2)+g('in2',labs('in2',554,E))+
 '<rect x="248" y="361" width="101" height="139" class="ring"/><rect x="248" y="361" width="101" height="26" fill="#20272c"/>'+T(298.5,372,'VERT MODE','class="inv"')+T(298.5,383,'(chế độ dọc)','class="inv"')+slot(C.vert)+g('vert',labs('vert',292,E))+badge(335,428,23,13,'X-Y')+
 '<rect x="205" y="534" width="215" height="72" class="fr"/><path fill="#20272c" d="M205 534h215v5H205z"/>'+T(250,551,mix('GND','nối mát'),'class="b"')+'<circle cx="250" cy="572" r="16" fill="url(#oscDark)"/><circle cx="250" cy="572" r="7" fill="#c9b690"/><circle cx="250" cy="572" r="4" fill="#111"/><path d="M250 589v5M243 594h14M246 597.5h8M248 601h4" stroke="#20272c" stroke-width="1.5"/>'+
 '<g id="oscCal"><circle cx="365" cy="570" r="24" fill="transparent"/>'+T(365,551,mix('CAL','sóng chuẩn'),'class="b"')+'<circle cx="365" cy="569" r="12" fill="#15191c"/><path d="M365 559v20" stroke="#d5d3c7" stroke-width="4"/>'+two(365,592,'2V p-p','đỉnh–đỉnh','',10)+'</g>'+
 T(66,538,'1MΩ 25PF')+two(135,592,'⚠ 400V MAX','tối đa 400 V','',10.5)+T(535,538,'1MΩ 25PF')+two(478,592,'⚠ 400V MAX','tối đa 400 V','',10.5)+
 '<path class="fr" d="M637 610V494H743V610"/>'+two(690,509,'EXT TRIG','kích ngoài','class="b"')+socket(690,552)+two(690,590,'⚠ 300V MAX','tối đa 300 V')+T(774,600,'CE','class="t"')
}
function ribs(r,n,w,c){let d='';for(let i=0;i<n;i++)d+='M'+polar(0,0,r*.8,i*360/n)+'L'+polar(0,0,r,i*360/n);return '<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
function body(id,c){
 if(c.screw)return '<circle r="16" fill="transparent"/><g class="turn"><circle r="10" fill="#17212c"/><path d="M-6 0H6M0 -6V6" stroke="#4f7fae" stroke-width="2.6"/></g>'
 if(c.k==='knob'){
  const r=c.r,red=c.red
  return '<circle r="'+(r+(red?0:5))+'" fill="transparent"/><circle class="shade" cx="3" cy="5" r="'+(r+1)+'" fill="#0004"/><g class="turn"><circle r="'+r+'" fill="url(#'+(red?'oscRed':'oscCream')+')" stroke="'+(red?'#5d0717':'#a5a08b')+'"/>'+ribs(r,red?26:24,1.6,red?'#5d0717':'#8f8b78')+'<circle r="'+r*.76+'" fill="'+(red?'#a3142e':'#e4e0cd')+'" stroke="'+(red?'#74091d':'#bfbaa5')+'"/><path d="M0 '+(-r*.88)+'V'+(-r*(red?.42:.1))+'" stroke="'+(red?'#f7e8df':'#5e5b4d')+'" stroke-width="3" stroke-linecap="round"/></g>'+(red?'<text y="4" class="vr">VAR</text>':'')
 }
 if(c.k==='dial'){
  let d='';for(let i=0;i<8;i++){const a=i*45;d+=(i?'L':'M')+polar(0,0,c.r,a-14)+'A'+c.r+' '+c.r+' 0 0 1 '+polar(0,0,c.r,a+14)+'L'+polar(0,0,c.r*.88,a+22.5)}
  return '<circle r="'+(c.r+3)+'" fill="transparent"/><circle class="shade" cx="3" cy="6" r="'+c.r+'" fill="#0004"/><g class="turn"><path d="'+d+'Z" fill="url(#oscCream)" stroke="#a5a08b"/>'+ribs(c.r*.93,40,1.3,'#a09c89')+'<path d="M-5 '+(-c.r*.72)+'L0 '+(-c.r*.99)+'L5 '+(-c.r*.72)+'Z" fill="#20272c"/><circle r="'+c.r*.56+'" fill="#dcd8c5" stroke="#aaa590"/></g>'
 }
 if(c.k==='slide')return '<rect x="-17" y="'+(c.ys[0]-16)+'" width="34" height="'+(c.ys.at(-1)-c.ys[0]+32)+'" fill="transparent"/><g class="cap"><rect x="-12" y="-8" width="27" height="20" rx="3" fill="#0004"/><rect x="-14" y="-10" width="28" height="20" rx="3" fill="url(#oscCream)" stroke="#a5a08b"/><path d="M-11 -4H11" stroke="#7d7966" stroke-width="2"/></g>'
 if(c.k==='push'){
  const red=id==='power'
  return '<rect x="-27" y="-22" width="54" height="44" fill="transparent"/><rect x="-19" y="-13" width="38" height="28" rx="2" fill="#15191c"/><g class="cap"><path d="M-17 -13H17V13H-17Z" fill="'+(red?'#b01830':'#d8d4c0')+'"/><path d="M-17 -13H17L14 -9H-14Z" fill="'+(red?'#e2526a':'#f2efdf')+'"/><path d="M-17 13H17L14 9H-14Z" fill="'+(red?'#74091d':'#a5a08b')+'"/></g>'
 }
 return socket(0,0)+'<g class="plug"><path d="M0 8C-2 40 -8 52 -14 72" stroke="#111518" stroke-width="15" fill="none"/><circle r="20" fill="url(#oscMetal)" stroke="#5b5d5b"/>'+ribs(20,22,1.6,'#70736f')+'<circle r="13" fill="#1a1e20"/><path d="M0 4C-1 22 -4 34 -8 46" stroke="#1a1e20" stroke-width="19" fill="none" stroke-linecap="round"/></g>'
}
const isOn=k=>typeof S[k]==='boolean'
function valueText(k){
 const c=C[k]
 if(c.k==='dial')return c.txt(c.vals[S[k]])+'/ô'
 if(c.k==='slide')return c.opts[S[k]]+' ('+VO[k][S[k]]+')'
 if(isOn(k))return S[k]?c.on:c.off
 const s=c.cal?S[k]>.995?'CAL’D':'Lệch CAL’D':k==='hold'&&S[k]<.01?'MIN':c.div?f(Math.round(S[k]*50)/10,3)+' ô':k==='lev'?f(Math.round(S[k]*40)/10,3)+' ô so với giữa sóng':f(Math.round(S[k]*100),3)+'%'
 return s+(S.pull[k]?' · đang kéo '+c.pull+' ('+PULLVI[k]+')':'')
}
function paint(){
 for(const g of el.querySelectorAll('.ctl')){
  const k=g.dataset.ctl,c=C[k],v=S[k],turn=g.querySelector('.turn'),cap=g.querySelector('.cap')
  if(turn)turn.setAttribute('transform','rotate('+(c.k==='dial'?c.a0+c.step*v:c.a0+(c.a1-c.a0)*(v-c.min)/(c.max-c.min)).toFixed(2)+')')
  if(c.k==='slide')cap.setAttribute('transform','translate(0 '+c.ys[v]+')')
  if(c.k==='push')cap.setAttribute('transform',v?'scale(.88)':'translate(-1 -3)')
  if(c.k==='bnc')g.querySelector('.plug').style.display=v?'':'none'
  g.classList.toggle('out',!!S.pull[k]);g.classList.toggle('pick',k===sel)
  if(isOn(k))g.setAttribute('aria-pressed',String(v))
  else{g.setAttribute('aria-valuetext',valueText(k));g.setAttribute('aria-valuenow',c.k==='knob'?Math.round(v*100):v)}
 }
 for(const g of el.querySelectorAll('.scale'))g.querySelectorAll('.num').forEach((t,i)=>t.classList.toggle('now',i===S[g.dataset.for]))
 el.querySelector('#oscLed').setAttribute('class',S.power?'lit':'')
 const c=C[sel],q=s=>el.querySelector(s),b=s=>q('[data-do='+s+']'),up=c.k==='slide'
 q('.osc-val').textContent=valueText(sel);q('.osc-help').textContent=c.h;q('.osc-pick').value=sel
 b('less').hidden=b('more').hidden=isOn(sel)
 b('less').textContent=up?'▼ Xuống':'↺ Trái';b('more').textContent=up?'▲ Lên':'Phải ↻'
 b('toggle').hidden=!isOn(sel)&&!c.pull
 b('toggle').textContent=isOn(sel)?c.k==='bnc'?(S[sel]?'Rút cáp':'Cắm cáp'):'Nhấn nút':S.pull[sel]?'Ấn núm vào':'Kéo núm ra'
 b('home').hidden=c.k!=='knob';b('home').textContent=c.cal?'Về CAL’D':sel==='hold'?'Về MIN':sel==='int'?'Mức vừa':'Về giữa'
 b('probe').textContent='Đầu dò ×'+S.probe
 b('color').setAttribute('aria-pressed',String(S.color))
 const [st,cls]=status()
 q('.osc-state').innerHTML='<b class="'+cls+'">'+st+'</b><span>CH1 '+vText(VOLT[S.v1])+'/ô · '+C.in1.opts[S.in1]+'</span><span>CH2 '+vText(VOLT[S.v2])+'/ô · '+C.in2.opts[S.in2]+'</span><span>'+(S.xy?'X-Y':tText(TIME[S.time])+'/ô')+'</span>'+(S.var1<.995||S.var2<.995||S.vswp<.995?'<b class="bad">VAR lệch CAL’D</b>':'')+(S.pull.var1||S.pull.var2||S.pull.hpos?'<b class="bad">Đang phóng to</b>':'')
}

/* Màn hình */
function draw(now=performance.now()){
 raf=0
 if(!el?.isConnected)return
 const dt=clamp((now-last)/1000||0,0,.1);last=now
 clock+=dt;slip=(slip+dt*.37)%1000
 warm=clamp(warm+(S.power?dt/.9:-dt/.25),0,1)
 const W=cv.width,H=cv.height,u=W/10.8
 if(!W)return
 const X=x=>W/2+(x-5)*u,Y=y=>H/2-y*u
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1
 const bg=ctx.createRadialGradient(W/2,H/2,u,W/2,H/2,W*.62);bg.addColorStop(0,S.power?'#17423f':'#1b3230');bg.addColorStop(1,'#0b1d1d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
 ctx.strokeStyle='#9ed0c54d';ctx.lineWidth=Math.max(1,u*.018);ctx.beginPath()
 for(let i=0;i<=10;i++){ctx.moveTo(X(i),Y(-4));ctx.lineTo(X(i),Y(4))}
 for(let j=-4;j<=4;j++){ctx.moveTo(X(0),Y(j));ctx.lineTo(X(10),Y(j))}
 ctx.stroke();ctx.strokeStyle='#b9e2d8a0';ctx.beginPath()
 ctx.moveTo(X(5),Y(-4));ctx.lineTo(X(5),Y(4));ctx.moveTo(X(0),Y(0));ctx.lineTo(X(10),Y(0))
 for(let i=0;i<=50;i++){ctx.moveTo(X(i/5),Y(-.09));ctx.lineTo(X(i/5),Y(.09))}
 for(let j=-20;j<=20;j++){ctx.moveTo(X(4.91),Y(j/5));ctx.lineTo(X(5.09),Y(j/5))}
 ctx.stroke()
 const bright=warm*warm*clamp((S.int+1)/1.25,0,1.4)
 let move=S.power?warm<1:warm>0
 if(bright>.01){
  ctx.save();ctx.beginPath();ctx.rect(X(-.35),Y(4.35),u*10.7,u*8.7);ctx.clip()
  ctx.translate(W/2,H/2);ctx.rotate(S.rot*6*Math.PI/180);ctx.translate(-W/2,-H/2)
  ctx.lineJoin=ctx.lineCap='round'
  const blur=Math.abs(S.foc)*u*.16
  const stroke=(path,a,c)=>{
   ctx.strokeStyle=c;ctx.globalAlpha=clamp(a*bright*.2,0,.5);ctx.lineWidth=u*.13+blur*2;ctx.stroke(path)
   ctx.globalAlpha=clamp(a*bright*(blur>u*.02?.45:1),0,1);ctx.lineWidth=u*(.036+.02*bright)+blur;ctx.stroke(path)
  }
  const spot=(x,y,c)=>{
   const r=u*(.05+.05*bright)+blur
   for(const [k,a] of [[2.2,.3],[1,1.2]]){ctx.fillStyle=c;ctx.globalAlpha=clamp(bright*a,0,1);ctx.beginPath();ctx.arc(x,y,r*k,0,7);ctx.fill()}
  }
  const cap=y=>clamp(y,-9,9),green='#8dffb9'
  if(S.xy){
   const sx=S.src<2?S.src:-1,mag=S.pull.hpos?10:1,yi=S.vert===0?[0]:S.vert===3?[0,1]:[1],yp=S.vert===0?S.pos1:S.pos2
   const ts=[sx<0?null:input(sx),...yi.map(input)].filter(Boolean).map(s=>s.T),Tm=ts.length?Math.max(...ts):1
   const run=ts.some(t=>!same(Tm,t));move=move||run
   const p=new Path2D(),N=2400,span=run?Tm*6:Tm
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9
   for(let n=0;n<=N;n++){
    const t=n/N*span+(run?slip*Tm:0),x=X(5+S.hpos*5+cap((sx<0?0:div(sx,t))*mag)),y=Y(cap(yp*5+yi.reduce((s,i)=>s+div(i,t),0)))
    n?p.lineTo(x,y):p.moveTo(x,y);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
   }
   if(x1-x0<2&&y1-y0<2)spot(x0,y0,green)
   else{
    stroke(p,1,green)
    if(mark!=null&&!run)spot(X(5+S.hpos*5+cap((sx<0?0:div(sx,mark))*mag)),Y(cap(yp*5+yi.reduce((s,i)=>s+div(i,mark),0))),'#ffbd55')
   }
  }else{
   const td=tdiv()/(S.pull.hpos?10:1),sweep=tdiv()*10,slow=TIME[S.time]>=.05,list=shown()
   const cycle=sweep*(1+S.hold)+.04,count=Math.floor(clock/cycle),beam=(clock-count*cycle)/sweep*10
   list.forEach((i,j)=>{
    const t0=lock(i),still=quiet(i)
    if(S.coup===1&&t0==null)return
    const free=!still&&t0==null,s=i===2?input(0)||input(1):input(i),period=s?s.T:1
    if(free||slow)move=true
    const start=(t0??0)+(free?(slow?count*.37:slip)*period:0)
    const val=i===2?t=>div(0,t)+div(1,t)+(S.pos1+S.pos2)*5:t=>div(i,t)+S['pos'+ch(i)]*5
    const time=x=>start+(S.pull.hpos?(x-5)*td+5*tdiv():x*td),off=S.hpos*5
    const col=S.color?i===1?'#79d8ff':i===2?'#e5b6ff':'#ffd569':green
    const trace=(a,b,al)=>{
     if(b<=a)return
     const p=new Path2D(),fast=new Path2D(),N=Math.max(2,Math.ceil((b-a)*160))
     let px,py,pen=null
     for(let n=0;n<=N;n++){
      const x=a+(b-a)*n/N,qx=X(x+off),qy=Y(cap(val(time(x))))
      if(n){
       const q=Math.abs(qy-py)>u*.55?fast:p
       if(q!==pen){q.moveTo(px,py);pen=q}
       q.lineTo(qx,qy)
      }
      px=qx;py=qy
     }
     stroke(p,al,col);stroke(fast,al*.28,col)
    }
    if(s&&td*10/period>110){
     // Quá nhiều chu kỳ trên màn: mắt chỉ thấy một dải sáng.
     let lo=1e9,hi=-1e9;for(let n=0;n<256;n++){const y=val(n/256*period);lo=Math.min(lo,y);hi=Math.max(hi,y)}
     ctx.fillStyle=col;ctx.globalAlpha=clamp(bright*.4,0,.6);ctx.fillRect(X(off),Y(cap(hi)),10*u,Math.max(2,Y(cap(lo))-Y(cap(hi))))
    }else if(slow){
     if(list.length>1&&!S.pull.hold&&count%2!==j)return
     const tail=clamp(4.5/sweep,.6,10)
     for(let k=0;k<12;k++)trace(clamp(beam-tail*(k+1)/12,0,10),clamp(beam-tail*k/12,0,10),.9*(1-k/12)**1.6)
     if(beam<=10)spot(X(beam+off),Y(cap(val(time(beam)))),col)
    }else trace(0,10,1)
   })
  }
  ctx.restore()
 }
 ctx.globalAlpha=1
 const shine=ctx.createLinearGradient(0,0,W*.5,H);shine.addColorStop(0,'#ffffff16');shine.addColorStop(.35,'#ffffff04');shine.addColorStop(1,'#ffffff00');ctx.fillStyle=shine;ctx.fillRect(0,0,W,H)
 if(move)raf=requestAnimationFrame(draw)
}
function refresh(){if(!raf){last=performance.now();raf=requestAnimationFrame(draw)}}
function update(){if(el){paint();refresh()}}
// Gộp các lần vặn trong cùng một khung hình trước khi báo cho trang bài học.
function change(k){
 note();update()
 if(!due&&cfg.onchange)due=requestAnimationFrame(()=>{due=0;if(el.isConnected)cfg.onchange?.(k)})
}
function set(k,v){
 const c=C[k]
 if(!isOn(k))v=c.k==='knob'?clamp(v,c.min,c.max):clamp(Math.round(v),0,(c.vals||c.opts).length-1)
 // Núm vị trí và VAR có điểm dừng nhẹ ở giữa và ở CAL’D.
 if(c.k==='knob'&&Math.abs(v-c.def)<.012&&k!=='int')v=c.def
 if(c.k==='bnc'&&cfg.single&&v)S[k==='bnc1'?'bnc2':'bnc1']=false
 if(v===S[k])return
 S[k]=v;change(k)
}
function step(k,d){
 const c=C[k]
 set(k,isOn(k)?!S[k]:c.k==='slide'?S[k]-d:c.k==='dial'?S[k]+d:S[k]+d*(c.max-c.min)/(c.div?100:40))
}
function press(k){
 if(isOn(k))set(k,!S[k])
 else if(C[k].pull){S.pull[k]=!S.pull[k];change(k)}
}
function preset(){
 for(const k in C)if(C[k].k!=='bnc'&&C[k].k!=='dial')S[k]=C[k].def
 S.pull={};S.power=true;S.vert=cfg.vert??2;S.src=cfg.src??0
 if(cfg.xy){S.xy=true;S.vert=1;S.src=0}
 change('preset')
}
// Chọn thang theo tín hiệu đang nối, giữ nguyên các núm khác.
function fit(){
 S.probe=sig.some((s,i)=>s&&S['bnc'+ch(i)]&&Math.max(Math.abs(s.hi),Math.abs(s.lo))>(cfg.xy&&!i?24:19))?10:1
 sig.forEach((s,i)=>{
  if(!s)return
  const top=(S['in'+ch(i)]===0?Math.max(s.hi-s.mean,s.mean-s.lo):Math.max(Math.abs(s.hi),Math.abs(s.lo)))/S.probe
  S['v'+ch(i)]=Math.max(0,VOLT.findLastIndex(v=>v*(cfg.xy&&!i?4.8:3.8)>=top))
 })
 const T=Math.max(0,...sig.filter(s=>s&&s.hi>s.lo).map(s=>s.T))
 if(T)S.time=Math.max(0,TIME.findLastIndex(v=>v*10>=T*1.9))
 change('fit')
}
function build(){
 el=document.createElement('section')
 el.className='osc';el.setAttribute('aria-label','Máy hiện sóng tương tác')
 const grad=(id,a,b,c)=>'<radialGradient id="'+id+'" cx=".36" cy=".3" r=".85"><stop stop-color="'+a+'"/><stop offset=".6" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>'
 const button=(d,t='')=>'<button type="button" data-do="'+d+'">'+t+'</button>'
 const role=c=>typeof c.def==='boolean'?'button"':'slider" aria-valuemin="'+(c.k==='knob'?c.min*100:0)+'" aria-valuemax="'+(c.k==='knob'?c.max*100:(c.vals||c.opts).length-1)+'"'
 el.innerHTML='<div class="osc-tools"><strong>Máy hiện sóng</strong><div class="osc-state"></div></div><div class="osc-guide" aria-live="polite" hidden><span></span>'+button('act')+'</div>'+
 '<div class="osc-case"><div class="osc-crt"><div class="osc-brand">PINTEK</div><canvas role="img" aria-label="Màn hình 10 × 8 ô"></canvas></div><div class="osc-pan"><svg class="osc-face" viewBox="0 0 831 625" xmlns="'+NS+'"><defs>'+grad('oscCream','#faf8ea','#dcd8c5','#a9a590')+grad('oscRed','#d2324e','#98132b','#5d0717')+grad('oscMetal','#f3f2ec','#aeb0ac','#646764')+grad('oscDark','#4b5054','#1a1d20','#060708')+'<linearGradient id="oscPlate" x2=".3" y2="1"><stop stop-color="#f6f6f0"/><stop offset="1" stop-color="#e3e4df"/></linearGradient></defs>'+face()+
 Object.entries(C).map(([k,c])=>'<g class="ctl '+c.k+'" data-ctl="'+k+'" tabindex="0" role="'+role(c)+' aria-label="'+full(k)+'" transform="translate('+c.x+' '+(c.k==='slide'?0:c.y)+')"><g class="lift">'+body(k,c)+'</g></g>').join('')+'</svg></div></div>'+
 '<div class="osc-bar"><div class="osc-now"><select class="osc-pick" aria-label="Chọn núm hoặc công tắc">'+Object.entries(C).map(([k,c])=>'<option value="'+k+'">'+full(k)+'</option>').join('')+'</select><output class="osc-val"></output>'+button('less')+button('more')+button('toggle')+button('home')+'</div><p class="osc-help"></p></div>'+
 '<div class="osc-actions">'+button('preset','Đặt máy về chuẩn')+button('fit','Chọn thang giúp')+button('probe')+button('color','Tô màu hai kênh')+'</div>'+
 '<p class="osc-tip">Kéo vòng quanh núm để vặn, bấm vào số để tới nấc đó. Kéo cần gạt lên xuống. Bấm một cái vào núm có chữ PULL để kéo ra hoặc ấn vào.<span class="osc-swipe"> Vuốt ngang phần nền để xem hết mặt máy.</span></p>'
 cv=el.querySelector('canvas');ctx=cv.getContext('2d')
 new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth;if(w){cv.width=Math.round(w*d);cv.height=Math.round(cv.clientHeight*d);refresh()}}).observe(cv)
 const svg=el.querySelector('svg'),pick=k=>{sel=k;paint()}
 let drag=null
 const place=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [p.x,p.y]}
 const nearest=(c,y)=>c.ys.reduce((b,v,i)=>Math.abs(v-y)<Math.abs(c.ys[b]-y)?i:b,0)
 svg.addEventListener('click',e=>{
  const num=e.target.closest('.num')
  if(num){const k=num.closest('.scale').dataset.for;pick(k);set(k,+(num.dataset.go??num.dataset.at))}
  else if(e.target.closest('#oscCal'))cfg.oncal?.()
 })
 svg.addEventListener('pointerdown',e=>{
  const g=e.target.closest('.ctl')
  if(!g||e.button||drag)return
  const k=g.dataset.ctl,c=C[k],[x,y]=place(e)
  pick(k);g.focus({preventScroll:true})
  drag={k,c,id:e.pointerId,a:Math.atan2(y-c.y,x-c.x),sum:0,v:S[k],x:e.clientX,y:e.clientY,moved:false}
  g.setPointerCapture(e.pointerId);e.preventDefault()
 })
 svg.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  const {k,c}=drag,[x,y]=place(e)
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true
  if(!drag.moved||isOn(k))return
  if(c.k==='slide')return set(k,nearest(c,y))
  if(Math.hypot(x-c.x,y-c.y)<5)return
  const a=Math.atan2(y-c.y,x-c.x);let d=a-drag.a
  if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI
  drag.a=a;drag.sum+=d*180/Math.PI
  set(k,drag.v+(c.k==='dial'?drag.sum/c.step:drag.sum/(c.a1-c.a0)*(c.max-c.min)))
 })
 const end=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const {k,c,moved}=drag;drag=null
  if(e.type==='pointercancel'||moved&&!isOn(k))return
  if(c.k==='slide')set(k,nearest(c,place(e)[1]))
  else press(k)
 }
 svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)
 svg.addEventListener('focusin',e=>{const g=e.target.closest('.ctl');if(g&&g.dataset.ctl!==sel)pick(g.dataset.ctl)})
 svg.addEventListener('keydown',e=>{
  const g=e.target.closest('.ctl');if(!g)return
  const k=g.dataset.ctl,d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
  if(d&&!isOn(k)){step(k,d);e.preventDefault()}
  else if(e.key==='Enter'||e.key===' '){press(k);e.preventDefault()}
 })
 // Con lăn chỉ vặn núm đang chọn, các chỗ khác vẫn cuộn trang.
 svg.addEventListener('wheel',e=>{
  const g=e.target.closest('.ctl')
  if(!g||g!==document.activeElement||isOn(g.dataset.ctl))return
  e.preventDefault();step(g.dataset.ctl,e.deltaY<0?1:-1)
 },{passive:false})
 el.querySelector('.osc-pick').onchange=e=>{
  pick(e.target.value)
  const pan=el.querySelector('.osc-pan');pan.scrollLeft=C[sel].x/831*svg.clientWidth-pan.clientWidth/2
 }
 el.addEventListener('click',e=>{
  const d=e.target.closest('[data-do]')?.dataset.do
  if(d==='less')step(sel,-1)
  if(d==='more')step(sel,1)
  if(d==='toggle')press(sel)
  if(d==='home')set(sel,C[sel].def)
  if(d==='preset')preset()
  if(d==='fit')fit()
  if(d==='act')act?.()
  if(d==='probe'){S.probe=S.probe===1?10:1;change('probe')}
  if(d==='color'){S.color=!S.color;update()}
 })
}
// Máy mới vào trang: đo một kênh thì chỉ có một cáp, người học tự cắm.
function use(o){cfg=o;if(o.single&&S.bnc1&&S.bnc2)S.bnc1=S.bnc2=false;}
function guide(text,button){
 const g=el.querySelector('.osc-guide'),b=g.querySelector('button'),t=g.querySelector('span')
 g.hidden=!text
 if(t.innerHTML!==text)t.innerHTML=text
 b.hidden=!button
 if(button){b.textContent=button.label;b.disabled=!!button.disabled;act=button.run}
}
const api={
 // Đưa vị trí các núm vào trạng thái của bài đo hai kênh.
 read(s){
  const r=reading()
  Object.assign(s,{scale:r.scale,ch2:r.ch2,time:r.time,gain:r.gain,couple:r.couple,zero:r.zero})
  if('src' in s&&['CH1','CH2'].includes(r.src))s.src=r.src
 },
 // Gập đồ thị phẳng, khóa nút ghi khi máy chưa đọc được và báo bước kế tiếp.
 finish(meter,s,next,list=[0,1],safe=s.safe){
  const bad=s.live?next||problem(list,{lock:true}):'',power=document.getElementById('power'),flat=meter.querySelector('.scopeGraph')
  if(!s.live)meter.innerHTML=''
  else if(flat){
   const b=document.createElement('button'),show=()=>{flat.classList.toggle('flat',!flatOpen);b.textContent=flatOpen?'Ẩn đồ thị phẳng':'Xem đồ thị phẳng'}
   b.type='button';b.className='btn pale';b.onclick=()=>{flatOpen=!flatOpen;show()}
   show();flat.prepend(b)
  }
  const save=meter.querySelector('#recordTrial')
  if(save&&bad)save.disabled=true
  guide(s.live?bad||'Hình đọc được. Đếm ô trên màn, đối chiếu phép tính bên dưới rồi ghi kết quả.':next||(safe?'Sẵn sàng đo. Bật nguồn thử của mạch.':'Đánh dấu ô xác nhận ở khung lượt đo rồi bật nguồn thử.'),{label:power.textContent,disabled:power.disabled,run:()=>document.getElementById('power').click()})
 },
 guide,
 // Chấm vàng trên hình X-Y tại thời điểm t (giây). null để ẩn.
 mark(t){if(t!==mark){mark=t;if(el)refresh()}},
 // Đặt máy vào trang. Gọi lại nhiều lần không làm mất vị trí các núm.
 mount(host,o={}){
  if(!el)build()
  use(o)
  if(el.parentNode!==host||!el.isConnected){host.append(el);update()}
  return api
 },
 // Đặt máy dưới phần bo mạch của tập đo, phần đọc số nằm ngay sau máy.
 bench(meter,o={}){
  if(!el)build()
  use(o)
  if(meter.previousElementSibling!==el){
   (meter.closest('.layout')||meter).after(el);el.after(meter);update()
  }
  return api
 },
 // list = [{fn,T}, {fn,T}], fn nhận thời gian tính bằng giây, T là chu kỳ.
 feed(list,on=true){sig=list.map(s=>s?table(s.fn,s.T):null);live=!!on;update();return api},
 plug(a,b=a){S.bnc1=a;S.bnc2=b;update()},
 // Đổi lượt đo thì phải lấy lại mốc 0 V.
 rezero(){seen=[false,false];S.in1=S.in2=1;note();update()},
 set(o){for(const k in o)k==='pull'?Object.assign(S.pull,o[k]):S[k]=o[k];note();update()},
 show(){el?.scrollIntoView({block:'start'})},
 get state(){return S},get element(){return el},
 reading,problem,status,VOLT,TIME,vText,tText
}
return api
})()

'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const fmt=(x,p=4)=>Number.isFinite(x)?Number(x.toFixed(p)).toLocaleString('vi-VN',{useGrouping:false,maximumFractionDigits:p}):'—'
function num(v,signed=false){
 const s=String(v??'').trim().replace(',','.').replace('−','-')
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s))return null
 let x=Number(s);return (signed||x>=0)&&Math.abs(x)<=1e9?x:null
}
const opt=(pairs,v)=>pairs.map(p=>{let [k,l]=Array.isArray(p)?p:[p,p];return '<option value="'+esc(k)+'" '+(String(v)===String(k)?'selected':'')+'>'+esc(l)+'</option>'}).join('')
const box=(title,html,cl='')=>'<article class="box '+cl+'"><h2>'+title+'</h2>'+html+'</article>'
const hint=(s,cl='')=>'<div class="hint '+cl+'">'+s+'</div>'
const btn=(id,l,cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+l+'</button>'
const eq=mlEquation
const svg=(w,h,b,t)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(t)+'">'+b+'</svg>'
function msg(s){let e=$('#toast');e.textContent=s;e.hidden=false;clearTimeout(msg.t);msg.t=setTimeout(()=>e.hidden=true,3400)}
const icons={kit:'M9 7V3M15 7V3M6 7h12v5a6 6 0 0 1-12 0zM12 18v4',
 lap:'M12 2 2 7l10 5 10-5z M2 7v10l10 5 10-5V7M12 12v10',
 do:'M3 4h18v14H3zM8 21h8M5 11h3l2-4 4 8 2-4h3',
 so:'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
 file:'M2 5h7l2 2h11v13H2z',next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',ok:'M4 13l5 5L21 6',
 eye:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
const ic=n=>'<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'
const refSafe='<a target="_blank" rel="noopener" href="https://www.tek.com/en/documents/technical-brief/floating-oscilloscope-measurements-and-operator-protection">An toàn đầu dò · Tektronix ↗</a> <a target="_blank" rel="noopener" href="https://www.fluke.com/en/learn/blog/digital-multimeters/how-to-measure-dc-voltage-with-a-digital-multimeter">Đo áp · Fluke ↗</a>'

const spec=[
 ['sat',36,'11-1','Bão hòa · 470 Ω'],['sat',37,'11-1','Bão hòa · 1 kΩ'],['not',37,'11-2','NOT · một transistor'],
 ['ttl',38,'11-3','NOT · TTL'],['nand',38,'11-5','Nối tiếp · NAND'],['nor',39,'11-4','Song song · NOR'],
 ['or',40,'11-5','Thêm tầng đảo · OR'],['and',40,'11-6','Thêm tầng đảo · AND'],
 ['osc',41,'11-14','Đa hài · 100 µF'],['osc',41,'11-14','Đa hài · 1 µF'],['lamp',42,'11-16','Đèn tự bật khi tối'],
 ['rb',36,'11-1','Một điện trở RB'] // Thêm ở cuối để giữ chỉ số các phiếu đã lưu.
]
const groups=['Bão hòa BJT','Cổng logic','Đa hài','Đèn tự động']
const parts=spec.map(([type,pdf,fig,name],idx)=>({type,pdf,fig,name,idx,g:idx<2||type==='rb'?0:idx<8?1:idx<10?2:3,pg:pdf+(pdf<41?62:65)}))
const gates=['nand','nor','or','and']
const vr=[0,20,40,80,160,200],rbs=[5e4,1e5,1e6,1.5e6],loads=[2,1,.5]
function rows(p){
 switch(p.type){
 case 'sat':return vr.map(v=>v+' kΩ')
 case 'rb':return rbs.map(ohms)
 case 'not':return ['A = 0 V','A = 5 V']
 case 'ttl':return ['Sin 1 kHz',...['GND','VCC'].flatMap(a=>loads.map(r=>'Tải → '+a+' · '+fmt(r)+' kΩ'))]
 case 'osc':return ['A và Vo₂','B và Vo₁']
 case 'lamp':return ['Chiếu sáng','Che tối']
 default:return ['00','01','10','11'].map(v=>'A = '+v[0]+' · B = '+v[1])
 }
}
const ohms=v=>v>=1e6?fmt(v/1e6)+' MΩ':v>=1e3?fmt(v/1e3)+' kΩ':fmt(v)+' Ω'
const units={Ω:1,'kΩ':1e3,'MΩ':1e6,'µF':1e-6,nF:1e-9,V:1,mV:1e-3,ms:1e-3,'µs':1e-6,Hz:1,kHz:1e3,'µA':1e-6,mA:1e-3}
const opts={Ω:['Ω','kΩ'],kΩ:['kΩ','Ω','MΩ'],'µF':['µF','nF'],ms:['ms','µs'],V:['V','mV'],Hz:['Hz','kHz'],'µA':['µA','mA'],mA:['mA','µA']}
const defs={u:['Nguồn DC','V',5],beta:['Hệ số β','',150],be:['VBE khi dẫn','V',.7],sat:['VCE bão hòa','V',.2],r:['R cố định vào B','Ω',470],rc:['Điện trở collector','Ω',330],rb:['R1 · vào A','kΩ',10],rb2:['R2 · vào B','kΩ',10],rf:['R4 · tầng đảo','kΩ',10],r5:['R5 · tầng ra','Ω',330],led:['VF LED','V',1.9],rt:['R26 và R27','kΩ',10],c:['C41 và C42','µF',100],rl:['R50 và R51','kΩ',1],rs:['R1 · phân áp','kΩ',4.7],pot:['VR đang dùng','kΩ',5],bright:['QT sáng mẫu','kΩ',.7],dark:['QT tối mẫu','kΩ',33],delay:['C10','µF',10],f:['Tần số sin','Hz',1000],amp:['Điện áp sin Vpp','V',5]}
const keys=p=>({
 sat:'u beta be sat r rc',rb:'u beta be sat rc',not:'u beta be sat rb rc led',ttl:'f amp',osc:'u rt c rl',lamp:'rs pot bright dark delay be',
 nand:'u beta be sat rb rb2 rc led',nor:'u beta be sat rb rb2 rc led',or:'u beta be sat rb rb2 rc rf r5 led',and:'u beta be sat rb rb2 rc rf r5 led'
})[p.type].split(' ')
function defaults(p){
 const d={}
 for(const k of keys(p)){d[k]=String(k==='beta'&&p.type==='rb'?300:k==='r'&&p.idx===1?1000:k==='c'&&p.idx===9?1:defs[k][2]);d[k+'U']=defs[k][1]}
 return d
}
const val=(d,k)=>{const v=num(d[k],true);return v===null?null:v*(units[d[k+'U']]||1)}
function param(p,d){
 let a={u:p.type==='lamp'?12:5}
 for(let k of keys(p))a[k]=val(d,k)
 return a
}
function valid(p,a){
 return keys(p).every(k=>Number.isFinite(a[k])&&(a[k]>0||k==='pot'&&a[k]===0)&&a[k]<=({u:5,beta:600,be:1,sat:.45,led:3.6,pot:10000,f:1e5,amp:5,c:.001,delay:.001}[k]??1e7)&&
 a[k]>=({u:4,r:470,rc:330,rb:1000,rb2:1000,rf:1000,r5:330,rt:1000,rl:1000,c:1e-8,delay:1e-8,be:.45,led:1,rs:1000}[k]||0))
}
const repKey='machlab.bai11.v1'
function blank(){
 return {version:1,name:'',student:'',date:new Date().toLocaleDateString('vi-VN'),group:'',general:'',items:parts.map(p=>({d:defaults(p),m:{},notes:'',origin:{}}))}
}
function validate(raw){
 const out=blank()
 if(raw?.version!==1||!(raw.items?.length>=11&&raw.items.length<=parts.length))throw Error()
 const str=v=>{if(typeof v!=='string'||v.length>3500)throw Error();return v}
 for(const k of ['name','student','date','group','general'])out[k]=str(raw[k])
 for(const [i,v] of out.items.entries()){
  const o=raw.items[i];if(!o)continue // Bản lưu cũ có 11 phiếu.
  v.notes=str(o.notes)
  for(const k of Object.keys(v.d)){
   let a=str(o.d[k])
   if(k.endsWith('U')&&!(opts[v.d[k]]||[v.d[k]]).includes(a))throw Error()
   v.d[k]=a
  }
  for(const target of ['m','origin'])for(const [k,a] of Object.entries(o[target])){
   if(!/^[a-z0-9_]{1,35}$/i.test(k)||['constructor','prototype','__proto__'].includes(k)||k.endsWith('U')&&!Object.hasOwn(units,a))throw Error()
   v[target][k]=str(a)
  }
 }
 return out
}
let doc=blank(),blocked=false,printAll=false
try{let s=localStorage.getItem(repKey);if(s)doc=validate(JSON.parse(s))}catch{blocked=true}
function save(){
 try{if(blocked)throw Error();localStorage.setItem(repKey,JSON.stringify(doc));if($('#saved'))$('#saved').textContent='Đã lưu trên máy'}
 catch{msg('Chưa lưu được trên máy. Hãy tải JSON trong Dữ liệu.')}
}
const labs=parts.map(p=>({d:defaults(p),i:0,n:0,live:false,sel:'',tips:[],msg:'',mode:'',port:'',range:'',safe:false,split:false,zero:false,couple:'GND',scale:2,time:p.idx===8?500:p.idx===9?5:.2,gain:1}))
let id=0,part=parts[0],state=labs[0],page='lap',destroyBoard=null
const warning='Thực hành với nguồn DC thấp áp của bộ thí nghiệm. Ngắt nguồn trước khi lắp hoặc đổi dây, kiểm tra tụ đã xả. Xác minh chân E, C, B theo đúng mã và hướng nhìn của linh kiện. Trên bo ảo, các cọc đã được đưa ra riêng.'
const explain={
 rb:'Thay cả biến trở và điện trở nối tiếp bằng một điện trở RB từ nguồn 5 V vào chân B. RB nhỏ thì IB lớn, transistor bão hòa. RB lớn thì IB nhỏ, transistor ở vùng khuếch đại và IC gần bằng βIB.',
 sat:'Vặn VR tăng làm dòng vào B giảm. Khi dòng base không còn đủ để kéo VCE xuống gần mức bão hòa, transistor chuyển sang vùng tích cực.',
 not:'A thấp thì Q1 ngắt, dòng đi từ nguồn qua R2 và LED xuống mass. A cao thì Q1 kéo collector xuống thấp, LED tắt.',
 nand:'Hai transistor nối tiếp. Chỉ khi cả hai cùng dẫn mới có đường kéo ngõ ra xuống thấp. LED chỉ tắt ở 11.',
 nor:'Hai transistor song song. Chỉ cần một nhánh dẫn, đầu ra bị kéo xuống thấp. LED chỉ sáng ở 00.',
 or:'Q1 và Q2 mắc song song tạo NOR. R4 đưa mức đó vào Q3 để đảo thêm một lần. LED sáng khi A hoặc B cao.',
 and:'Hai transistor đầu nối tiếp tạo NAND. Q3 đảo lại nên LED chỉ sáng ở 11.',
 ttl:'Q1 nhận đầu vào, Q2 điều khiển hai nhánh kéo lên và kéo xuống. Đo mức cao và thấp ở OUT. Giữ A = 0 V khi so sánh hai kiểu mắc tải theo đề.',
 osc:'Hai tụ nối chéo. T11 dẫn kéo Vo₁ xuống, C42 kéo B xuống làm T12 ngắt. B tăng dần qua R27 đến khi T12 dẫn. Lúc đó Vo₂ giảm và C41 kéo A xuống. Hai phía đổi vai liên tục.',
 lamp:'Khi tối, điện trở quang tăng, điện áp tại chân B của T1 tăng. T1 cấp dòng cho B của T2. Nếu dòng đủ, T2 kéo cuộn relay và tiếp điểm thường hở đóng. C10 làm chậm đáp ứng. D mắc ngược song song cuộn để hạn chế xung khi ngắt.'
}
function compute(p,a,i){
 const {u,beta,be,sat,rc}=a,t=p.type
 if(['sat','rb','not'].includes(t)){
  const rb=t==='sat'?a.r+1000*vr[i]:t==='rb'?rbs[i]:a.rb,va=t!=='not'||i?u:0,ib=Math.max(0,(va-be)/rb),limit=(u-sat)/rc,ic=Math.min(limit,beta*ib)
  const vce=Math.min(t==='not'?a.led:u,u-rc*ic)
  return {va,rb,ib,ic,vbe:ib?be:0,vce,led:t!=='not'?null:vce===a.led&&beta*ib<(u-a.led)/rc,q:ib===0?'Ngắt':ic>=limit?'Bão hòa':t==='rb'?'Khuếch đại':'Tích cực'}
 }
 if(gates.includes(t)){
  const series=['nand','and'].includes(t),inv=['or','and'].includes(t),A=i>=2,B=!!(i%2),pulled=series?A&&B:A||B
  const high=inv?u-(u-be)*rc/(rc+a.rf):a.led,vo=pulled?(series?2:1)*sat:high
  const floating=series&&A&&!B,mid=series?B?sat:floating?Math.min(high,u-be):0:0
  return {va:A?u:0,vb:B?u:0,led:inv?pulled:!pulled,q1:!A?'Ngắt':floating?'Chưa xác định':'Dẫn',q2:B?'Dẫn':'Ngắt',
   be1:A?be:0,be2:B?be:0,ce1:vo-mid,ce2:series?mid:vo,vo:inv?pulled?a.led:sat:vo,floating}
 }
 if(t==='osc')return {T:1.4*a.rt*a.c,f:1/(1.4*a.rt*a.c)}
 if(t==='lamp'){
  let qt=i?a.dark:a.bright,open=u*qt/(a.rs+a.pot+qt)
  return {qt,open,led:open>=2*be}
 }
 return {out:i<1?null:i<4?3.55*loads[i-1]*1000/(130+loads[i-1]*1000):5,voh:3.55,vol:.2,vih:1.6,vil:1.1}
}

// DANH SÁCH NÚT. Các chân có cùng tên nút được đấu thành một đường liên tục.
function network(p,s){
 const t=p.type,i=s.i,d=param(p,s.d),pins={},parts3=[],nodes={},wires=[]
 function put(k,l,n,x,z){
  pins[k]=[x,z,l,n];(nodes[n]??=[]).push(k)
 }
 const cell=(name,kind,ports,nets,desc='')=>parts3.push({name,kind,ports,nets,desc})
 const r=(name,v,a,b)=>cell(name,'R',['1','2'],[a,b],v>=1e6?fmt(v/1e6,2)+'M':v>=1000?fmt(v/1000,2)+'k':fmt(v,1)+'Ω')
 const q=(num,b,c,e='G')=>cell(num,'Q',['E','C','B'],[e,c,b])
 const cap=(n,u,v,c)=>cell(n,'C',['+','−'],[u,v],fmt(c*1e6,3)+'µF')
 const led=(n='OUT')=>cell('LED','LED',['A','K'],[n,'G'])
 const pot=(a,b,v)=>cell('VR','pot',['1','W','3'],[a,b,b],fmt(v/1000,2)+'k')
 const input=(k)=>put(k,k,k,-5.65,k==='A'?-.87:1)
 put('V',fmt(d.u)+'V','V',-5.65,-2.65);put('G','GND','G',-5.65,2.7)
 if(t==='sat'){
  pot('V','W',1000*vr[i]);r('RB',d.r,'W','B');r('RC',d.rc,'V','Y');q('Q1','B','Y')
 }else if(t==='rb'){
  r('RB',rbs[i],'V','B');r('RC',d.rc,'V','Y');q('Q1','B','Y')
 }else if(t==='not'){
  input('A');r('R1',d.rb,'A','B');q('Q1','B','Y');r('R2',d.rc,'V','Y');led('Y')
 }else if(gates.includes(t)){
  const series=t==='nand'||t==='and',inv=t==='or'||t==='and'
  input('A');input('B')
  r('R1',d.rb,'A','X1');q('Q1','X1','Y',series?'M':'G');r('R3',d.rc,'V','Y')
  r('R2',d.rb2,'B','X2');q('Q2','X2',series?'M':'Y')
  if(inv){r('R4',d.rf,'Y','X3');q('Q3','X3','OUT');r('R5',d.r5,'V','OUT')}
  led(inv?'OUT':'Y')
 }else if(t==='ttl'){
  input('A');r('R1',4000,'V','X');q('Q1','X','Z','A');q('Q2','Z','H','L');r('R2',1600,'V','H')
  r('R3',1000,'L','G');q('Q3','H','P','D');r('R4',130,'V','P');cell('D1','D',['A','K'],['D','OUT'])
  q('Q4','L','OUT')
  if(i)r('RL',loads[(i-1)%3]*1000,'OUT',i<=3?'G':'V')
 }else if(t==='osc'){
  r('R50',d.rl,'V','O2');r('R26',d.rt,'V','A');r('R27',d.rt,'V','B');r('R51',d.rl,'V','O1')
  cap('C41','O2','A',d.c);q('T12','B','O2');q('T11','A','O1');cap('C42','O1','B',d.c)
  cell('LED2','ind',['IN'],['O2']);cell('LED1','ind',['IN'],['O1'])
 }else{
  r('R1',d.rs,'V','W');pot('W','X',d.pot);cell('QT','ldr',['1','2'],['X','G']);cap('C10','X','G',d.delay)
  r('R2',2200,'V','Y');q('T1','X','Y','P');r('R3',1200,'P','G');q('T2','P','N')
  cell('D','D',['A','K'],['N','V']);cell('K','coil',['A1','A2','COM','NO'],['V','N','LG','L'])
  cell('Đ','lamp',['1','2'],['LV','L']);cell('AC','supply',['1','2'],['LV','LG'],'12V')
 }
 const cols=parts3.length<=4?2:parts3.length<=6?3:4,ny=Math.ceil(parts3.length/cols)
 parts3.forEach((o,i)=>{
  const x=-4.9+(i%cols+.5)*10.85/cols,z=(Math.floor(i/cols)-(ny-1)/2)*(ny===3?2.25:3.25)
  Object.assign(o,{x,z})
  o.ports.forEach((v,j)=>{
   const key=o.name+v,l=o.name+(o.kind==='Q'?'.':'·')+v
   put(key,l,o.nets[j],x+(j-(o.ports.length-1)/2)*(o.ports.length>3?.59:o.ports.length===3?.84:1.6),z+.51)
  })
 })
 const name={V:'Nguồn dương',G:'Mass chung',A:'A',B:'B',X:'Nút phân áp',OUT:'Đầu ra',O1:'Vo₁',O2:'Vo₂',M:'Giữa hai BJT',N:'Cuộn relay',LG:'Mạch đèn riêng',LV:'Nguồn đèn',L:'Tiếp điểm'}
 for(const [key,arr] of Object.entries(nodes)){
  // Không mắc LED vào phía sau khe đo dòng collector.
  if(key==='Y'&&['not','sat','rb'].includes(t))arr.sort((a,b)=>(a==='Q1C')-(b==='Q1C'))
  for(let j=1;j<arr.length;j++)wires.push([arr[j-1],arr[j],(t==='ttl'?'Nút '+key:name[key])||'Nút '+key,key])
 }
 wires.sort((a,b)=>Number(['V','G'].includes(b[3]))-Number(['V','G'].includes(a[3])))
 return {pins,parts3,wires}
}
function plan(p,s){
 const t=p.type,i=s.i
 if(t==='rb')return [['vce','VCE','Q1E','Q1C'],['ib','IB','Q1B','RB2',i?'µA':'mA'],['ic','IC','Q1C','RC2','mA']]
 if(t==='sat'||t==='not')return [...(t==='not'?[['va','VA','G','A']]:[]),['vbe','VBE','Q1E','Q1B'],['vce','VCE','Q1E','Q1C'],['ib','IB','Q1B',t==='sat'?'RB2':'R12','µA'],['ic','IC','Q1C',t==='not'?'LEDA':'RC2','mA']]
 if(gates.includes(t))return [['va','VA','G','A'],['vb','VB','G','B'],...['1','2'].flatMap(j=>[['be'+j,'VBE'+j,'Q'+j+'E','Q'+j+'B'],['ce'+j,'VCE'+j,'Q'+j+'E','Q'+j+'C']])]
 if(t==='lamp')return [['qt','R quang trở','QT1','QT2','kΩ']]
 if(t==='ttl')return i?[['out','VOUT','G','Q4C']]:[['ttl','A và VOUT','G','A','OSC','G','Q4C']]
 return [i?['osc','VB và Vo₁','G','T12B','OSC','G','T11C']:['osc','VA và Vo₂','G','T11B','OSC','G','T12C']]
}
const task=()=>plan(part,state).find(q=>q[0]===state.mode)||plan(part,state)[0]
const pinsOf=q=>q[4]==='OSC'?[q[2],q[3],q[5],q[6]]:[q[2],q[3]]
const looks=()=>network(part,state)
const ready=()=>state.n===looks().wires.length&&valid(part,param(part,state.d))
const safetyLinks='<a target="_blank" rel="noopener" href="https://media.fluke.com/f8ca9de4-481a-4125-8a46-b2d9006f431f_original%20file.pdf#page=10">Đo dòng · Fluke ↗</a> <a target="_blank" rel="noopener" href="https://download.tek.com/document/51W_10640_1.pdf">Mass đầu dò · Tektronix ↗</a>'

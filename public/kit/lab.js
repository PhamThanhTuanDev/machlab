'use strict'
// Trang nối dây và đo ngay trên kit của lớp, dùng chung cho mọi bài.
const KitLab=(()=>{
const K=KitMach,B=KitBoard,KEY='machlab.kit.v2',OLD='machlab.kit317.v1'
const COLORS={auto:'Tự chọn',red:'Đỏ',black:'Đen',yellow:'Vàng',blue:'Xanh dương',green:'Xanh lá',white:'Trắng',orange:'Cam'}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=(x,p=4)=>Number.isFinite(x)?Number(x.toFixed(p)).toLocaleString('vi-VN',{useGrouping:false,maximumFractionDigits:p}).replace('-','−'):'—'
const ohms=v=>v<1000?fmt(v,0)+' Ω':v<1e6?fmt(v/1000,2)+' kΩ':fmt(v/1e6,2)+' MΩ'
const btn=(id,l,c='')=>'<button type="button" id="'+id+'" class="'+c+'">'+l+'</button>'
const hint=(s,c='')=>'<div class="kit-hint '+c+'">'+s+'</div>'
const box=(t,h,c='',id='')=>'<article class="box '+c+'"'+(id?' id="'+id+'"':'')+'><h2>'+t+'</h2>'+h+'</article>'
const tick='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M4 13l5 5L21 6"/></svg>'
const say=k=>B.pins[k]?.label.replace(/ · khối \d+(, .+)?$|, khối .+$| · phần nguồn$/,'')||''
const KIND={vdc:'V⎓',vac:'V~',adc:'mA⎓',ohm:'Ω',diode:'Đi-ốt',cap:'C'}

/* Mỗi mạch giữ dây, núm và linh kiện đã cắm riêng trên máy của người dùng. */
let store={}
try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
if(typeof store!=='object'||Array.isArray(store))store={}
try{
 const o=JSON.parse(localStorage.getItem(OLD))
 if(o&&!store['12/12']&&!store['12/13']){
  const v={wires:o.wires,plug:o.plug?{IC1303:1}:{},knob:{VR1301:o.vr}}
  store['12/13']={...v,ci:Math.max(0,['R1308','R1306','R1305','R1601'].indexOf(o.load))};if(o.load==='R1305')store['12/12']={...v,ci:o.vr>=1000?1:0}
 }
}catch{}
let st=null,D=null,H=null,name='',view=null,sim=null,last=null,cmp=null,past=[],blink=0,seen='',saved='',cursor=.25,shownTab='dmm',rings=true
const lim=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d
const cases=()=>D.cases||[{name:''}]
const kase=()=>({...cases()[st.ci],i:st.ci,...(D.opt?{opt:st.opt}:{})})
const plugs=()=>(typeof D.plug==='function'?D.plug(kase()):D.plug)||[]
const steps=()=>typeof D.steps==='function'?D.steps(kase()):D.steps||[]
const meas=()=>{const c=kase();return c.meas||(typeof D.meas==='function'?D.meas(c):D.meas)||[]}
const scope=()=>{
 const c=kase(),s=D.scope;if(!s||s.when&&!s.when(c))return null
 const f=x=>typeof x==='function'?x(c):x,a=f(s.ch1),b=f(s.ch2)
 return {...s,a,b,pins:[a?.[1]||'',a?.[2]||'',b?.[1]||'',b?.[2]||''],list:[...(a?[0]:[]),...(b?[1]:[])]}
}
function open(lesson,id){
 name=lesson+'/'+id;D=KitBook[lesson][id]
 const o=store[name]||{},c=lim(o.ci,0,cases().length-1,0)|0
 st={wires:[],plug:{},knob:{...D.knobs},vdc:D.vdc??5,sw:[0,0],dark:0,ci:c,on:false,sel:'',pick:-1,tips:['',''],osc:['','','',''],tool:'wire',color:'auto',follow:true,msg:'',bad:'',want:[],need:[],open:-1,end:'',far:'',mem:{},pulse:0,press:'',m:0,aim:-1,marks:[],def:D,gen:D.gen,amm:false,own:{}}
 if(D.opt){const v=o.opt??H.opt?.(D.opt.key);st.opt=D.opt.list.includes(+v)&&v!==''&&v!=null?+v:D.opt.def}
 set(cases()[c])
 if(Array.isArray(o.wires))st.wires=o.wires.filter(w=>Array.isArray(w)&&B.pins[w[0]]&&B.pins[w[1]]&&w[0]!==w[1]).slice(0,90).map(w=>[w[0],w[1],COLORS[w[2]]?w[2]:'green'])
 for(const k in o.plug||{})if(B.byName[k]?.plug&&o.plug[k])st.plug[k]=1
 for(const k in o.knob||{})if(B.byName[k]?.kind==='pot')st.knob[k]=lim(o.knob[k],0,B.byName[k].value,B.byName[k].value/2)
 if(o.vdc!=null)st.vdc=lim(o.vdc,0,13,5)
 if(D.power)for(const k of plugs())st.plug[k]=1
 past=[];sim=last=null;seen=saved='';cursor=.25;shownTab=scope()&&!meas().length?'osc':'dmm'
}
// Đưa núm, nguồn và công tắc về đúng hàng của phiếu.
function set(c){
 if(c.start)Object.assign(st.knob,c.start)
 if(c.knob)Object.assign(st.knob,c.knob)
 if(c.vdc!=null)st.vdc=c.vdc
 if(c.sw)st.sw=[...c.sw]
 if(c.dark!=null)st.dark=c.dark
 st.gen=c.genOff?null:D.gen
}
const keep=()=>{store[name]={wires:st.wires,plug:st.plug,knob:st.knob,vdc:st.vdc,ci:st.ci,...(D.opt?{opt:st.opt}:{})};try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
const snap=()=>{past.push(JSON.stringify([st.wires,st.plug]));if(past.length>60)past.shift()}
const closed=()=>({...st,open:-1,osc:[]})
function judge(){
 if(!steps().length)return {ok:true,list:[],real:k=>k}
 if(D.check==='317'){const c=K.check317({...closed(),plug:st.plug,load:kase().load||'R1305'});const nick=t=>(D.alias||[]).reduce((x,[a,b])=>x.replaceAll(a,b),t);return {...c,list:c.list.map(x=>({...x,text:nick(x.text),why:nick(x.why)})),real:k=>k}}
 return K.compare(steps(),closed(),plugs())
}
/* Nối dây */
function paint(a,b){
 if(st.color!=='auto')return st.color
 const r=K.nets(closed()),n=[r(a),r(b)],is=k=>n.includes(r(k))
 if(is('@GND')||is('D401.−')||is('@GENG'))return 'black'
 if(['@12~','@6~','@0~','@15~','@18~','@24~'].some(is))return 'yellow'
 if(['@5V','@+12V','@VP','D401.+'].some(is))return 'red'
 if(['@VN','@−12V','@−5V'].some(is))return 'blue'
 if(D.check==='317'){if(is('IC1303.VI'))return 'red';if(is('IC1303.VO'))return 'orange';if(is('IC1303.ADJ'))return 'blue'}
 return ['green','orange','white','blue'][st.wires.filter(w=>!['black','red','yellow'].includes(w[2])).length%4]
}
const full=k=>st.wires.filter(w=>w[0]===k||w[1]===k).length>=(B.pins[k].small?2:4)
function add(a,b){
 if(a===b)return
 if(st.wires.some(w=>w.includes(a)&&w.includes(b)))return st.msg='Hai chốt này đã có dây nối với nhau.'
 for(const k of [a,b])if(full(k))return st.msg='Chốt '+say(k)+' đã cắm kín. Lấy một chốt khác cùng đường mạch.'
 snap();st.wires.push([a,b,paint(a,b)]);st.msg='Đã nối '+say(a)+' với '+say(b)+'.'
}
const live=()=>{if(!st.on)return false;st.msg='Tắt nguồn trước khi đổi dây hoặc linh kiện.';return true}
const shut=()=>{st.open=-1;st.end=st.far=''}
const TOOL={red:['tips',0,'que đỏ'],black:['tips',1,'que đen'],t1:['osc',0,'mũi CH1'],g1:['osc',1,'kẹp mass CH1'],t2:['osc',2,'mũi CH2'],g2:['osc',3,'kẹp mass CH2']}
// Các chỗ phiếu yêu cầu đặt que, để khoanh tròn ngay trên bo.
const HUE={red:'#d2232a',black:'#16181b',t1:'#f2b21a',g1:'#f2b21a',t2:'#25a5dc',g2:'#25a5dc',cut:'#e0701a'}
const HUES={red:'đỏ',black:'đen',t1:'vàng',g1:'vàng',t2:'xanh dương',g2:'xanh dương',cut:'cam'}
const aimed=()=>{const m=meas();if(m[st.aim])return st.aim;let i=m.findIndex(x=>!got[name]?.[st.ci+x[0]]);if(i<0)i=m.findIndex(x=>match(x));return i<0?0:i}
function targets(){
 const tool=st.tool,probing=tool!=='wire',real=k=>k&&cmp.real(k),put=(t,k,l)=>({t,k,l,color:HUE[t],now:tool===t,done:!!TOOL[t]&&same(st[TOOL[t][0]][TOOL[t][1]],k)})
 if(probing?!TOOL[tool][0].startsWith('tips'):shownTab==='osc'){
  const s=scope();if(!s)return []
  return ['t1','g1','t2','g2'].map((t,i)=>s.pins[i]&&put(t,real(s.pins[i]),(i%2?'Mass CH':'Mũi CH')+(i<2?1:2))).filter(Boolean)
 }
 const m=meas()[aimed()];if(!m)return []
 const [,,kind,a,b,,op]=m,pin=real(kind==='adc'?a:op),open=st.open>=0&&!!pin&&st.wires[st.open]?.includes(pin)
 if(kind==='adc'){
  if(!open)return [put('cut',pin,'Mở dây ở đây')]
  const own=put(b==='vào'?'black':'red',pin,b==='vào'?'Que đen':'Que đỏ');return [own]
 }
 return [put('red',real(a),'Que đỏ'),put('black',real(b),'Que đen'),...(op&&!open?[put('cut',pin,'Mở dây ở đây')]:[])]
}
const NEXT={red:'black',black:'red',t1:'g1',g1:'t1',t2:'g2',g2:'t2'}
function click(h){
 st.msg=''
 if(!h){st.sel='';st.pick=-1;return refresh()}
 if(h.pin){
  st.pick=-1
  const t=TOOL[st.tool]
  if(t){
   st[t[0]][t[1]]=h.pin;shownTab=t[0]==='tips'?'dmm':'osc'
   const goal=targets().find(x=>x.t===st.tool);st.msg='Đã đặt '+t[2]+' ở '+say(h.pin)+'.'+(goal&&!goal.done?' Phiếu cần đặt ở '+say(goal.k)+'.':'')
   const n=TOOL[NEXT[st.tool]];if(!st[n[0]][n[1]])st.tool=NEXT[st.tool]
  }else if(!live()){if(!st.sel)st.sel=h.pin;else{if(st.sel!==h.pin){shut();add(st.sel,h.pin)}st.sel=''}}
 }else if(h.part)touch(h.part)
 else{st.sel='';st.pick=st.pick===h.wire?-1:h.wire}
 refresh()
}
function touch(k){
 const p=B.byName[k]
 if(p.plug)return plug(k)
 if(p.kind==='sw'){const i=+k.at(-1);st.sw[i]^=1;st.msg=(i?'B':'A')+' = '+st.sw[i]+'.';return follow()}
 if(k==='MONOBTN')return tap()
 if(p.kind==='btn'){st.press=st.press===k?'':k;st.msg=st.press?'Đang giữ '+k+'. Bấm lần nữa để nhả.':'Đã nhả '+k+'.';return}
 if(p.kind==='cds'){st.dark^=1;st.msg=st.dark?'Đang che tối quang trở.':'Đang chiếu sáng quang trở.';return follow()}
 if(p.kind==='pot'){extra=p.vdc?'vdc':k;st.msg='Vặn '+(p.vdc?'nguồn chỉnh được':k)+' ở khung Điều khiển.';knobs(true)}
}
let extra=''
// Công tắc trên bo vừa đổi thì chọn luôn hàng tương ứng của phiếu.
function follow(){const i=cases().findIndex(c=>(!c.sw||c.sw.every((v,j)=>v===st.sw[j]))&&(c.dark==null||c.dark===st.dark)&&(c.sw||c.dark!=null));if(i>=0&&st.ci!==i){st.ci=i;saved=''}}
function plug(k){
 if(live())return
 snap();if(st.plug[k])delete st.plug[k];else st.plug[k]=1
 const p=B.byName[k],t=p.kind==='socket'?'LED':p.text
 st.msg=!st.plug[k]?'Đã rút '+t+' khỏi '+k+'.':'Đã cắm '+t+' vào '+k+'. '+(p.kind==='ic'?'Mặt in chữ hướng về phía người ngồi, thứ tự chân từ trái sang là '+p.order.join(', ')+'.':p.kind==='bjt'?'Trên máy thật hãy tra chân E, C, B trước khi cắm.':p.kind==='socket'?'Chân dài là A.':'Khuyết trên vỏ IC quay đúng chiều in trên bo.')
}
function tap(){
 if(!st.on)return st.msg='Bật nguồn rồi mới bấm MONO.'
 st.pulse=1;K.simulate(st);st.pulse=0;st.msg='Đã cấp một xung vào MONO.'
 if(D.mod&&st.sw[0]===0){if(st.ci>=cases().length-1)choose(1);else st.ci++;saved=''}
}
function cut(i){if(live())return;snap();shut();const [a,b]=st.wires.splice(i,1)[0];st.pick=-1;st.msg='Đã tháo dây '+say(a)+' và '+say(b)+'.'}
function sample(){
 if(live())return
 if(st.wires.length&&!confirm('Thay các dây đang có bằng bản nối mẫu?'))return
 snap();shut();st.wires=[];for(const k of plugs())st.plug[k]=1
 for(const [a,b] of steps())st.wires.push([a,b,paint(a,b)])
 st.sel='';st.pick=-1;st.msg='Đã nối mẫu '+st.wires.length+' dây. Bật nguồn rồi đặt que đo.'
}
function choose(i){
 const old=kase(),c=cases()[i];if(D.pair)st.own[old.i]={...st.knob};st.ci=i;saved='';set(c);if(D.pair&&st.own[i])Object.assign(st.knob,st.own[i])
 // Đổi điện trở tải hoặc điện trở base: dời các dây sang điện trở mới.
 for(const k of ['load','rb'])if(c[k]&&old[k]&&c[k]!==old[k]){
  if(st.on){st.on=false;st.mem={}}
  if(!st.wires.some(w=>w[0].startsWith(c[k]+'.')||w[1].startsWith(c[k]+'.'))){snap();shut();st.wires=st.wires.map(([a,b,x])=>[...[a,b].map(p=>p.startsWith(old[k]+'.')?c[k]+p.slice(old[k].length):p),x]);st.msg='Đã tắt nguồn và dời dây sang '+c[k]+'.'}
  st.tips=['','']
 }
 if('rl' in c||'rl' in old){if(st.on)st.on=false;shut();st.tips=['',''];st.msg='Hàng này nối khác hàng trước. Sửa dây theo các bước hoặc bấm Nối mẫu.'}
 st.aim=-1
 if(c.meas){st.tips=['',''];shut();st.m=0}
 if(c.pulses!=null&&st.on){st.mem={};K.simulate(st);for(let n=0;n<c.pulses;n++){st.pulse=1;K.simulate(st);st.pulse=0;K.simulate(st)}}
}
/* Đặt que đúng chỗ của một phép đo trong phiếu. */
function place(i){
 const m=meas()[i],[,n,kind,a,b,,op]=m;st.m=st.aim=i;shut();shownTab='dmm';st.tool='wire';saved=''
 if(kind==='adc'||op){
  const pin=cmp.real(kind==='adc'?a:op),own=st.wires.map((w,j)=>w.includes(pin)?j:-1).filter(j=>j>=0)
  if(!own.length)return st.msg='Chốt '+say(pin)+' chưa có dây. Nối xong mạch rồi đo.'
  if(kind==='adc'&&own.length>1)return st.msg='Chốt '+say(pin)+' đang cắm '+own.length+' dây nên mở một dây chỉ đo được một phần dòng. Dồn các dây kia sang chốt khác.'
  if(kind==='adc'||own.length){if(st.on)st.on=false;split(own[0],pin)}
  if(kind==='adc'){st.tips=b==='vào'?[st.far,pin]:[pin,st.far];return st.msg='Đã tắt nguồn, nhấc đầu dây khỏi '+say(pin)+' và cho dòng '+(b==='vào'?'đi vào':'đi ra khỏi')+' chốt chạy qua đồng hồ. Cắm que đỏ vào lỗ µA·mA, vặn núm về mA rồi bật nguồn.'}
 }
 st.tips=[cmp.real(a),cmp.real(b)]
 if(['ohm','diode','cap'].includes(kind)&&st.on)st.on=false
 st.msg='Đã đặt que đo '+n+'.'
}
function split(i,end){st.open=i;st.end=end;st.far=st.wires[i].find((k,j)=>j<2&&k!==end)}
function probe(){const s=scope();st.osc=s.pins.map(k=>k&&cmp.real(k));shownTab='osc';st.tool='wire';st.msg='Đã đặt đầu dò. Cắm cáp và chỉnh máy hiện sóng.'}
const same=(a,b)=>{const r=K.nets({...st,osc:[]});return !!a&&!!b&&r(a)===r(b)}
// 1 là đúng chỗ, −1 là ngược que, 0 là chỗ khác.
function match(m){
 const [r,b]=st.tips,[,,kind,x,y,,op]=m;if(!r||!b)return 0
 if(kind==='adc'){
  const pin=cmp.real(x);if(st.open<0||st.end!==pin&&st.far!==pin||st.wires.filter(w=>w.includes(pin)).length!==1)return 0
  const other=st.wires[st.open].find((k,j)=>j<2&&k!==pin),[p,q]=y==='vào'?[other,pin]:[pin,other]
  return same(r,p)&&same(b,q)?1:same(r,q)&&same(b,p)?-1:0
 }
 const p=cmp.real(x),q=cmp.real(y)
 if(op){const pin=cmp.real(op);if(st.open<0||!st.wires[st.open].includes(pin))return 0}
 else if(st.open>=0)return 0
 return same(r,p)&&same(b,q)?1:same(r,q)&&same(b,p)?['vac','ohm','cap'].includes(kind)?1:-1:0
}
/* Chạy mô phỏng và cắt nguồn khi có lỗi nguy hiểm. */
function run(){
 sim=null;const s=MLDmm.state
 st.amm=s.black&&['ma','a'].includes(s.red)&&!!st.tips[0]&&!!st.tips[1]
 if(!st.on){st.mem={};return}
 if(!st.amm)st.blown=false
 if(st.blown)st.amm=false
 sim=K.simulate(st,last);last=sim
 const cap=s.red==='a'?10:.4,amp=sim.amps&&Math.max(...sim.amps.map(Math.abs))
 if(amp>cap){st.on=false;st.bad='Dòng qua đồng hồ tới '+fmt(amp,1)+' A. Trên máy thật cầu chì '+(s.red==='a'?'10 A':'400 mA')+' đã đứt. '+(st.open<0?'Đồng hồ ở lỗ đo dòng gần như một sợi dây, phải mở mạch rồi mắc nối tiếp, không đặt song song.':'Mạch đang chập, dò lại dây.');sim=null;return}
 const hot=sim.coil.find(c=>c.i>(c.sig?.09:1.5)),rev=sim.caps.find(c=>c.v<-1.5),led=Object.entries(sim.leds).find(([,w])=>w.reduce((a,b)=>a+b,0)/w.length>.045)
 if(hot)st.bad=(hot.sig?hot.n+' đang bị kéo tới '+fmt(hot.i*1000,0)+' mA':'Nguồn '+hot.n+' phải cấp khoảng '+fmt(hot.i,1)+' A')+' nên mô phỏng đã cắt điện. '+(st.osc[1]&&st.osc[3]&&!same(st.osc[1],st.osc[3])?'Hai kẹp mass của máy hiện sóng nối chung bên trong, đang chập hai điểm khác nhau. Đặt chung một mốc.':'Mạch đang chập. '+(cmp.list.find(x=>!x.ok)?.why||'Dò lại các dây nguồn và GND.'))
 else if(rev)st.bad='Tụ '+rev.n+' đang chịu áp ngược khoảng '+fmt(-rev.v,1)+' V nên mô phỏng đã cắt điện. Tụ hóa ngược cực có thể phồng hoặc nổ. Đảo hai dây ở tụ.'
 else if(led)st.bad='LED '+led[0]+' đang chịu dòng quá 45 mA nên mô phỏng đã cắt điện. LED cần điện trở hạn dòng.'
 if(st.bad){st.on=false;sim=null}
}
const state=n=>{if(!sim)return '';const v=(a,b)=>K.read(K.simulate({...st,tips:[n+'.'+a,n+'.'+b],amm:false,osc:[],open:-1,mem:{...st.mem}}).between(n+'.'+a,n+'.'+b))?.v||0,be=v('B','E'),ce=v('C','E');return be<.5?'Ngắt':ce<.35?'Bão hòa':'Tích cực'}
const mean=w=>w?w.reduce((a,b)=>a+b,0)/w.length:0
const P=()=>({knob:k=>st.knob[k],state,T:sim?.T,mode:sim?.mode,read:(a,b)=>K.read(K.simulate({...st,tips:[a,b],amm:false,osc:[],open:-1,mem:{...st.mem}},last).between(a,b))||{},led:n=>{const s=K.simulate({...st,tips:['',''],amm:false,osc:[],open:-1,mem:{...st.mem}});return mean(s.leds[n])>.001?'Sáng':'Tắt'}})
/* Hai máy đo */
function ready(m){
 const c=kase(),off=plugs().find(k=>!st.plug[k])
 if(off)return 'Đế '+off+' còn trống. Cắm '+(B.byName[off].kind==='socket'?'LED':B.byName[off].text)+' rồi đo.'
 if(!cmp.ok)return 'Mạch chưa đúng sơ đồ nên chưa ghi vào báo cáo được. '+(cmp.list.find(x=>!x.ok)?.why||'')
 for(const k in c.knob||{})if(Math.abs(st.knob[k]-c.knob[k])>B.byName[k].value*.004)return 'Vặn '+k+' về '+ohms(c.knob[k])+' cho đúng hàng '+c.name+'.'
 if(c.vdc!=null&&Math.abs(st.vdc-c.vdc)>.02)return 'Chỉnh nguồn về '+fmt(c.vdc,1)+' V cho đúng hàng '+c.name+'.'
 if(c.sw&&c.sw.some((v,i)=>v!==st.sw[i]))return 'Gạt SW0, SW1 cho đúng hàng '+c.name+'.'
 if(c.dark!=null&&c.dark!==st.dark)return st.dark?'Bỏ che quang trở cho đúng hàng.':'Che quang trở cho đúng hàng.'
 return ''
}
const power=()=>({label:st.on?'Tắt nguồn':'Bật nguồn',run:toggle})
function meter(){
 const [r,b]=st.tips,list=meas();let i=list.findIndex((m,j)=>j===st.m&&match(m));if(i<0)i=list.findIndex(m=>match(m))
 const m=list[i],side=m?match(m):0,root=K.nets({...st,osc:[]}),ac=k=>k&&['@12~','@6~','@15~','@18~','@24~','@0~'].some(n=>root(n)===root(k)),jack=MLDmm.state.red
 const need=m?m[2]:st.open>=0&&(!st.on||st.amm)?'adc':!st.on?['ohm','diode','beep','cap'].includes(MLDmm.reading().func)?{beep:'beep'}[MLDmm.reading().func]||MLDmm.reading().func:'ohm':ac(r)&&ac(b)?'vac':'vdc'
 let s=null
 if(r&&b){
  if(st.on){
   const w=sim&&K.read(st.amm?sim.amps:sim.between(r,b)),f=w&&w.ac>.02*(st.amm?.01:1)?w.ups/sim.T:0
   s=!w?{}:st.amm?{i:w.v,ia:w.ac,f}:{v:w.v,ac:w.ac,f}
  }else{const o=K.ohm({...st,osc:[],amm:false},r,b);s={};if(o.r!=null)s.r=o.r;if(o.vf!=null)s.vf=o.vf;if(o.c)s.c=o.c}
 }
 const host=$('#kitDmm');if(!host)return
 MLDmm.mount(host,{need,onchange:()=>{const s=MLDmm.state,now=s.black&&['ma','a'].includes(s.red)&&!!st.tips[0]&&!!st.tips[1];if(now!==(st.amm||!!st.blown)){st.msg='';refresh()}else meter()}}).feed(s||{},!!(r&&b))
 const cold=['ohm','diode','cap','beep'].includes(need),bad=MLDmm.problem(need),read=MLDmm.reading()
 let tip,go
 if(!r||!b)tip='Bấm Đặt que ở một dòng trong bảng bên trên, hoặc chọn '+(!r?'Que đỏ':'Que đen')+' rồi bấm vào chốt trên bo.'
 else if(bad)tip=bad
 else if(m&&cold&&st.on){tip='Tắt nguồn trước khi đo '+m[1]+'.';go=power()}
 else if(m&&!cold&&!st.on){tip='Đồng hồ đã đặt đúng. Bật nguồn để đọc '+m[1]+'.';go=power()}
 else if(m&&side<0)tip='Hai que đang ngược nhau so với phiếu nên số '+(m[2]==='diode'?'đo được là chiều kia':'ra dấu ngược')+'. Bấm Đảo hai que.'
 else tip=(m?m[1]+'. ':'')+'Đỏ ở '+say(r)+', đen ở '+say(b)+'. '+(st.on||cold?'Đọc số, dấu và đơn vị trên màn.':'Nguồn đang tắt.')
 MLDmm.guide(tip,go)
 lcd(read,m)
 const box=$('#kitSave')
 if(shownTab!=='dmm')return
 if(!m||side<=0||bad||st.on===cold||read.off){if(saved!=='x'+i){saved='x'+i;box.innerHTML=''}return}
 const c=kase(),u=typeof m[5]==='function'?m[5](c):m[5],value=MLDmm.as(u),why=ready(m),key=[name,st.ci,m[0],value,why].join('|')
 if(key===saved)return
 saved=key;box.innerHTML='<p><b>'+m[1]+' = '+value.replace('-','−')+(value==='OL'?'':' '+u)+'</b>'+(c.name&&!c.name.startsWith(m[1])?' · '+c.name:'')+'</p>'+(why?hint(why,'warn'):H.slot?.(c)||'')
 if(!why&&H.save)recordControl(box,()=>{const x=D.extra&&st.on?D.extra(null,P()):{};return H.save({D,c,i:st.ci,m,k:m[0],kind:m[2],value,unit:u,extra:x,more:D.recExtra?D.recExtra(P()):{},d:D.d?.(P(),c),st})&&done(m)},'Ghi số này vào báo cáo')
}
const got={}
function done(m){(got[name]??={})[st.ci+m[0]]=1;st.aim=-1;list();ringing();return H.report()}
function ringing(){st.marks=rings?targets():[];view?.update(st)}
function lcd(r,m){const e=$('#kitLcd');e.hidden=shownTab!=='dmm'||!st.tips[0]&&!st.tips[1];e.innerHTML='<b>'+esc(r.text)+'</b><span>'+(m?m[1]:r.off?'Đồng hồ đang tắt':'DE-241')+'</span>'}
function osc(){
 const host=$('#kitOsc');if(!host||shownTab!=='osc')return
 const s=scope(),o=st.osc,ref=o[1]||o[3],pairs=[[o[0],o[1]||ref],[o[2],o[3]||ref]],xy=!!s?.xy
 MLOsc.mount(host,{xy,vert:s?.list.length===1?s.list[0]:xy?1:2,src:s?.list[0]??0,onchange:osc})
 const waves=pairs.map(([a,b])=>st.on&&a&&b&&sim?sim.between(a,b):null),T=sim?.T||.02
 MLOsc.feed(waves.map(w=>w?{fn:t=>w[Math.floor(((t/T%1)+1)%1*w.length)%w.length],T}:null),st.on)
 const list=s?.list||[0,1],bad=MLOsc.problem(list,{xy,inv:!!s?.inv}),r=MLOsc.reading(),mode=[r.a,r.b]
 const right=s&&s.list.every(i=>same(o[i*2],cmp.real(s.pins[i*2]))&&(o[i*2+1]||ref)&&same(o[i*2+1]||ref,cmp.real(s.pins[i*2+1])))
 let tip,go
 if(!o.some(Boolean))tip=s?'Bấm Đặt đầu dò giúp tôi, hoặc chọn từng mũi, từng kẹp mass rồi bấm vào chốt trên bo.':'Chọn mũi CH1, kẹp mass CH1 rồi bấm vào chốt trên bo.'
 else if(!ref)tip='Chưa có kẹp mass. Màn hình cần một mốc 0 V.'
 else if(bad)tip=bad
 else if(!st.on){tip='Máy đã chỉnh xong. Bật nguồn để xem sóng.';go=power()}
 else if(list.some(i=>mode[i]==='GND')){const z=xy?r.zero:list.every(i=>r.zeros[i]);tip=z?'Đã lấy mốc 0. Gạt '+list.filter(i=>mode[i]==='GND').map(i=>'CH'+(i+1)).join(', ')+' sang '+(s?.modes?'chế độ cần đo':'DC')+'.':'Kênh đang ở GND. Vặn POSITION đưa vệt về vạch giữa rồi chuyển sang DC.'}
 else tip=!s||right?(MLOsc.problem(list,{xy,inv:!!s?.inv,lock:!xy})&&(s?.tip||MLOsc.problem(list,{xy,inv:!!s?.inv,lock:!xy})))||'Đếm ô trên màn, nhân với thang rồi ghi kết quả.':'Đang xem sóng ở vị trí khác với phiếu.'
 MLOsc.guide(tip,go||{...power(),disabled:false})
 $('#kitLcd').hidden=true
 const box=$('#kitSave'),fine=right&&st.on&&!bad&&!list.some(i=>mode[i]==='GND')&&!MLOsc.problem(list,{xy,inv:!!s?.inv,lock:!xy})&&(!xy||r.zero&&mode.every(x=>x==='DC')),why=fine?ready():''
 MLOsc.mark(fine&&xy?cursor*T:null)
 const key=['o',name,st.ci,fine,why,JSON.stringify(r),st.vdc,JSON.stringify(st.knob)].join('|');if(key===saved)return;saved=key
 if(!fine){box.innerHTML='';return}
 if(why){box.innerHTML=hint(why,'warn');return}
 const c=kase(),job={D,c,i:st.ci,waves,T,scale:r,d:D.d?.(P(),c),st}
 box.innerHTML=''
 if(xy)return point(box,job)
 if(H.scope)return H.scope(box,job)
 const model=H.model?.(st.ci)||{},rows=s.rec({a:waves[0],b:waves[1],T,i:st.ci,scale:r,model})
 box.innerHTML='<table class="kit-map"><tr><th>Đọc trên màn</th><th>Giá trị</th></tr>'+rows.map(([k,l,v,u])=>'<tr><td>'+l+'</td><td><b>'+(u===null?H.show?.(k,v)??fmt(v):fmt(v,3)+(u?' '+u:''))+'</b></td></tr>').join('')+'</table>'
 recordControl(box,()=>H.wave(job,rows)&&(got[name]??={})&&H.report())
}
// Bài 2: chấm chạy trên đặc tuyến, ghi từng điểm.
function point(box,job){
 box.innerHTML='<label class="kit-vr"><span>Quét một chu kỳ, chấm vàng chạy trên màn hình <b id="kitXY"></b></span><input type="range" id="kitCursor" min="0" max="100" value="'+Math.round(cursor*100)+'"></label><div id="kitPoint"></div>'
 const show=()=>{const n=job.waves[0].length,j=Math.min(n-1,Math.round(cursor*n));job.x=job.waves[0][j];job.y=job.waves[1][j];$('#kitXY').textContent='X '+fmt(job.x,3)+' V · Y '+fmt(job.y,3)+' V';MLOsc.mark(cursor*job.T);H.point($('#kitPoint'),job)}
 $('#kitCursor').oninput=e=>{cursor=e.target.value/100;show()};show()
}
function wave(){
 if(!sim?.wave.length||!D.plot)return ''
 const own=K.simulate({...st,tips:['',''],amm:false,osc:[]},last),lines=D.plot.map(([n,k],i)=>[own.between(k,'G13'),['#c5343a','#b86400'][i],n]).filter(a=>a[0]?.length>5);if(!lines.length)return ''
 const top=Math.max(5,...lines.flatMap(a=>a[0]))*1.12,y=v=>132-Math.max(-2,v)/top*116
 return '<svg class="kit-wave" viewBox="0 0 360 150" role="img" aria-label="Dạng sóng trong một chu kỳ 20 ms"><path d="M34 132H350M34 12V132" stroke="#9aabb6" fill="none"/>'+[0,.5,1].map(t=>'<text x="30" y="'+(y(top/1.12*t)+4)+'" text-anchor="end">'+fmt(top/1.12*t,0)+'</text>').join('')+lines.map(([w,c,n])=>'<path fill="none" stroke="'+c+'" stroke-width="2.2" d="M'+w.map((v,i)=>(34+i/(w.length-1)*290).toFixed(1)+' '+y(v).toFixed(1)).join('L')+'"/><text x="329" y="'+(y(w.at(-1))+4)+'" fill="'+c+'" class="n">'+n+'</text>').join('')+'<text x="34" y="147">0</text><text x="324" y="147" text-anchor="end">20 ms</text></svg>'
}
function result(){
 if(!st.on)return hint(st.bad||(!steps().length?D.bare:cmp.ok?'Mạch đúng sơ đồ. Bật nguồn để đo.':'Nguồn đang tắt. Bật nguồn để xem mạch hiện tại chạy thế nào, kể cả khi nối chưa đủ.'),st.bad?'warn':'')
 const lit=Object.entries(sim.leds).map(([k,w])=>[k,mean(w)>.0008]).filter(([k])=>!/^LD\d/.test(k)),bits=[3,2,1,0].filter(i=>sim.leds['LD'+i]),out=[]
 if(D.goal&&cmp.ok){const goal=D.goal(P()),own=K.simulate({...st,tips:['IC1303.VO','G13'],amm:false,osc:[],open:-1},last),vo=K.read(own.between('IC1303.VO','G13'));out.push('<p class="kit-eq">Công thức: 1,25 × (1 + (220 + '+fmt(st.knob.VR1301,0)+') / 220) = <b>'+fmt(goal,2)+' V</b></p>');if(vo.v<goal*.97)out.push(hint('VO thấp hơn công thức vì VI không còn đủ cao. LM317 cần VI lớn hơn VO chừng 2 đến 3 V. Giảm biến trở để ổn áp trở lại.','warn'))}
 if(D.tell&&cmp.ok&&st.open<0)out.push(...D.tell(P(),kase()).map(x=>'<p class="kit-eq">'+x+'</p>'))
 if(bits.length)out.push('<p class="kit-bits">'+bits.map(i=>'<span class="'+(mean(sim.leds['LD'+i])>.0008?'on':'')+'">LD'+i+'</span>').join('')+(bits.length===4?'<b>= '+bits.reduce((a,i)=>a+(mean(sim.leds['LD'+i])>.0008?1<<i:0),0)+'</b>':'')+'</p>')
 if(lit.length)out.push('<p class="kit-bits">'+lit.map(([k,v])=>'<span class="'+(v?'on':'')+'">'+k+(v?' sáng':' tắt')+'</span>').join('')+'</p>')
 if(sim.q.coil)out.push('<p class="kit-bits"><span class="'+(sim.relay?'on':'')+'">Relay '+(sim.relay?'đã hút, đèn sáng':'chưa hút, đèn tắt')+'</span></p>')
 if(sim.mode==='free')out.push('<p>Mạch đang tự dao động, chu kỳ khoảng <b>'+(sim.T<1?fmt(sim.T*1000,2)+' ms':fmt(sim.T,2)+' s')+'</b>.</p>')
 return wave()+out.join('')+sim.watts.filter(w=>w.p>w.max*1.02).map(w=>hint(w.n+' đang tỏa '+fmt(w.p,2)+' W, vượt mức '+fmt(w.max,2)+' W giả định cho điện trở nhỏ. Trên kit thật nó sẽ nóng, chỉ bật nguồn ngắn.','warn')).join('')+(sim.q.bad?hint('Phép tính chưa hội tụ hoàn toàn với cách nối này, số chỉ để tham khảo.','warn'):'')+'<p class="kit-small">Số mô phỏng. Khi vào lớp hãy ghi số đo trên máy của bạn.</p>'
}
/* Khung trang */
function shell(){
 const s=scope()||(typeof D.scope?.when==='function'?D.scope:null)
 H.work.innerHTML='<div class="kit-page"><div class="kit-left"><article class="boardbox box kit-board"><div class="kit-bar"><strong id="kitLamp"></strong><div class="kit-tools" role="group" aria-label="Thao tác khi bấm chốt">'+[['wire','Nối dây'],['red','Que đỏ'],['black','Que đen']].map(([k,l])=>'<button type="button" data-tool="'+k+'"><i class="dot-'+k+'"></i>'+l+'</button>').join('')+'</div>'+btn('kitPower','','main')+'</div>'+
 '<div class="kit-bar kit-views">'+[['all','Toàn bo'],['mine','Phần của mạch này'],['next','Chỗ đang làm'],['top','Nhìn thẳng']].map(([k,l])=>'<button type="button" data-view="'+k+'">'+l+'</button>').join('')+'<button type="button" id="kitRing" aria-pressed="'+rings+'">Khoanh chỗ đo</button><button type="button" id="kitPan" aria-pressed="false">Kéo để dời bo</button><button type="button" id="kitOut" aria-label="Thu nhỏ">−</button><button type="button" id="kitIn" aria-label="Phóng to">+</button></div>'+
 '<div id="kit3d" tabindex="0" role="application" aria-label="Kit 3D. Kéo để xoay, bấm hai chốt để nối dây."><div id="kitLcd" hidden></div>'+'<span class="kit-tag" hidden></span>'.repeat(4)+'</div>'+
 '<div class="kit-next" id="kitNext" aria-live="polite"></div></article><div class="kit-more">'+
 (steps().length?box('Đối chiếu sơ đồ <span class="counter" id="kitScore"></span>','<ul class="kit-check" id="kitCheck"></ul>','kit-match'):'')+
 '<div class="kit-foot">'+(H.figure?box(H.figureTitle||'Sơ đồ trong giáo trình',H.figure()+(D.map?'<table class="kit-map"><tr><th>Trên sơ đồ</th><th>Trên kit</th></tr>'+D.map.map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</table>':'')):'')+
 box('Điều cần biết','<ul class="kit-notes">'+[...(D.note||[]),'Vị trí và nhãn dựng theo ảnh chụp kit ở lớp. Vài nhãn bị chốt che nên hãy đọc lại chữ in trên bo trước khi cắm.','Các chốt GND trên bo được xem là nối chung.'].map(x=>'<li>'+x+'</li>').join('')+'</ul>')+'</div></div></div>'+
 '<div class="kit-right"><div class="kit-side"><article class="box" id="kitSim"></article>'+(steps().length?'<article class="box" id="kitSteps"></article>':'')+'</div>'+
 '<article class="box kit-measure" id="kitMeas"><h2>Đo trên mạch này <span class="counter">Mô phỏng</span></h2><div class="kit-tabs" role="group" aria-label="Chọn máy đo"><button type="button" data-tab="dmm">Đồng hồ DE-241</button><button type="button" data-tab="osc">Máy hiện sóng</button></div><div id="kitList"></div><div id="kitSave"></div></article><div id="kitDmm"></div><div id="kitOsc"></div></div></div>'+(H.warn||'')
}
function toggle(){if(st.on)st.on=false;else{st.on=true;st.sel='';last=null;st.mem={};if(D.mod&&st.ci){st.ci=0;saved=''}}st.bad=st.msg='';refresh()}
function render(lesson,id,host){
 H=host;extra='';open(lesson,id);cmp=judge();shell()
 view=window.THREE&&kitScene($('#kit3d'),B,click)
 if(!view)$('#kit3d').insertAdjacentHTML('beforeend','<p class="kit-nogl">Trình duyệt chưa bật WebGL nên không vẽ được bo 3D. Bạn vẫn nối được bằng các nút gợi ý bên dưới.</p>')
 const act=(q,f)=>all(q).forEach(b=>b.onclick=()=>f(b))
 act('[data-tool]',b=>pickTool(b.dataset.tool))
 act('[data-view]',b=>look(b.dataset.view));act('#kitIn',()=>view?.zoom(.8));act('#kitOut',()=>view?.zoom(1.25))
 act('#kitPan',b=>{const p=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',p);view?.mode(p?'pan':'turn')})
 act('#kitRing',b=>{rings=!rings;b.setAttribute('aria-pressed',rings);refresh()})
 act('#kitPower',toggle);act('[data-tab]',b=>{shownTab=b.dataset.tab;saved='';refresh()})
 knobs();refresh(true)
 return ()=>{view?.destroy();view=null;cancelAnimationFrame(blink);st.on=false;sim=last=null}
}
function pickTool(k){st.tool=k;st.sel='';st.msg=''
 if(k!=='wire'){
  shownTab=TOOL[k][0]==='tips'?'dmm':'osc'
  const g=targets(),x=g.find(q=>q.t===k),cut=g.find(q=>q.t==='cut')
  st.msg=!rings?'Bấm một chốt để đặt '+TOOL[k][2]+'.':cut?'Phép đo này phải mở dây ở '+say(cut.k)+' trước. Bấm Đặt que ở khung đo để làm từng bước.':x?'Đặt '+TOOL[k][2]+' vào '+say(x.k)+', chỗ khoanh màu '+HUES[k]+'.':'Bấm một chốt để đặt '+TOOL[k][2]+'.'
 }
 refresh();if(k!=='wire'&&rings)seek()
}
// Chỉ dời khung nhìn khi có vòng khoanh nằm ngoài màn hình.
function seek(force){const g=st.marks.map(x=>x.k);if(view&&g.length&&(force||g.some(k=>!view.inside(k))))view.near(g,{tall:1})}
function look(k){
 const own=[...new Set([...steps().flatMap(s=>s.slice(0,2)),...(steps().length?[]:meas().flatMap(m=>[m[3],m[4]]))])].filter(k=>B.pins[k]).map(k=>cmp.real(k))
 if(k==='mine'&&own.length)view?.near(own)
 else if(k==='next'){const g=[...st.want,...st.tips,...st.osc,...(st.want.length?[]:st.marks.map(x=>x.k))].filter(Boolean);view&&(g.length?view.near(g,{tall:!st.want.length}):own.length?view.near(own):view.view('all'))}
 else view?.view(k)
}
/* Khung điều khiển dựng một lần để thanh trượt không mất tay khi đang kéo. */
function knobs(keepScroll){
 const show=[...new Set([...((typeof D.show==='function'?D.show(kase()):D.show)||[]),...(extra?[extra]:[])])],c=cases(),rows=[]
 if(D.opt)rows.push('<label class="kit-case"><span>'+D.opt.label+'</span><select id="kitOpt">'+D.opt.list.map(v=>'<option value="'+v+'">'+v+' · '+D.opt.say(v)+'</option>').join('')+'</select></label>')
 if(c.length>1||c[0].name)rows.push('<label class="kit-case"><span>Hàng trong phiếu</span><select id="kitCase">'+c.map((x,i)=>'<option value="'+i+'">'+esc(x.name)+'</option>').join('')+'</select></label>')
 for(const k of show)if(B.byName[k]?.kind==='pot'){const v=B.byName[k].value;rows.push('<label class="kit-vr"><span>'+k+', từ chân 2 đến chân 3 <b data-val="'+k+'"></b></span><input type="range" data-knob3="'+k+'" min="0" max="'+v+'" step="'+v/1000+'"></label>')}
 if(show.includes('vdc'))rows.push('<label class="kit-vr"><span>Núm chỉnh nguồn ±Vdc <b data-val="vdc"></b></span><input type="range" id="kitVdc" min="0" max="13" step="0.1"></label>')
 const flip=[]
 if(show.includes('sw'))flip.push('<button type="button" data-sw="0"></button>','<button type="button" data-sw="1"></button>')
 if(show.includes('light'))flip.push('<button type="button" id="kitDark"></button>')
 if(show.includes('pulse'))flip.push(btn('kitPulse','Bấm MONO, cấp một xung','main'))
 if(flip.length)rows.push('<div class="kit-flip">'+flip.join('')+'</div>')
 if(kase().tuned||kase().start)rows.push('<div class="kit-flip">'+btn('kitTune','Đặt núm theo mẫu của lượt này')+'</div>')
 if(show.includes('gen')&&D.gen)rows.push('<p class="kit-small">Máy phát: sin '+fmt(D.gen.f)+' Hz, đỉnh '+fmt(D.gen.vp,2)+' V'+(D.gen.dc?', lệch DC +'+fmt(D.gen.dc,1)+' V':'')+'.</p>')
 $('#kitSim').innerHTML='<h2>Điều khiển và kết quả</h2>'+rows.join('')+'<div id="kitOut2"></div>'
 const go=f=>e=>{st.msg='';st.bad='';f(e);refresh()}
 if($('#kitCase'))$('#kitCase').onchange=go(e=>{choose(+e.target.value);if(typeof D.show==='function'||c.some(x=>x.tuned))knobs()})
 if($('#kitTune'))$('#kitTune').onclick=go(()=>Object.assign(st.knob,kase().tuned||kase().start))
 if($('#kitOpt'))$('#kitOpt').onchange=go(e=>{st.opt=+e.target.value;st.on=false;st.ci=0;saved='';shut();st.tips=['',''];got[name]={};st.msg='Đã chọn '+D.opt.label+' '+st.opt+', '+D.opt.say(st.opt)+'. Sửa các dây về chân xóa hoặc bấm Nối mẫu.';knobs()})
 all('[data-knob3]').forEach(e=>e.oninput=go(()=>st.knob[e.dataset.knob3]=+e.value))
 if($('#kitVdc'))$('#kitVdc').oninput=go(e=>{st.vdc=+e.target.value;const i=c.findIndex(x=>x.vdc!=null&&!x.load&&Math.abs(x.vdc-st.vdc)<.02);if(i>=0&&!c[0].load&&!c[0].meas)st.ci=i})
 all('[data-sw]').forEach(e=>e.onclick=go(()=>touch('SW'+e.dataset.sw)))
 if($('#kitDark'))$('#kitDark').onclick=go(()=>touch('CDS1201'))
 if($('#kitPulse'))$('#kitPulse').onclick=go(tap)
 if(!keepScroll)return
}
function values(){
 if($('#kitCase'))$('#kitCase').value=st.ci
 if($('#kitOpt'))$('#kitOpt').value=st.opt
 all('[data-knob3]').forEach(e=>{const k=e.dataset.knob3;e.value=st.knob[k]??B.byName[k].value/2;$('[data-val="'+k+'"]').textContent=ohms(+e.value)})
 if($('#kitVdc')){$('#kitVdc').value=st.vdc;$('[data-val=vdc]').textContent='±'+fmt(st.vdc,1)+' V'}
 all('[data-sw]').forEach(e=>{const i=+e.dataset.sw;e.textContent='SW'+i+' · '+'AB'[i]+' = '+st.sw[i];e.setAttribute('aria-pressed',!!st.sw[i])})
 if($('#kitDark')){$('#kitDark').textContent=st.dark?'Đang che tối, bấm để mở sáng':'Đang có sáng, bấm để che tối';$('#kitDark').setAttribute('aria-pressed',!!st.dark)}
}
/* Danh sách phép đo của phiếu */
function list(){
 const s=scope(),o=shownTab==='osc',m=meas(),fin=got[name]||{}
 all('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===shownTab))
 $('#kitDmm').hidden=o;$('#kitOsc').hidden=!o
 // Máy hiện sóng rộng nên nằm riêng một hàng dưới bo, đồng hồ thì đứng cạnh bo.
 const more=$('.kit-more'),home=$(o?'.kit-page':'.kit-left');if(more.parentNode!==home){if(o)home.append($('#kitOsc'),more);else{home.append(more);$('.kit-right').append($('#kitOsc'))}}
 $('#kitList').innerHTML=o?(s?'<div class="kit-chs">'+[s.a,s.b].map((c,i)=>c?'<p><i class="ch'+(i+1)+'"></i><b>'+c[0]+'</b> mũi ở '+say(cmp.real(c[1]))+', mass ở '+say(cmp.real(c[2]))+'</p>':'').join('')+(s.tip?'<p>'+s.tip+'</p>':'')+'</div>':'<p class="kit-small">Phiếu của mạch này không yêu cầu máy hiện sóng. Bạn vẫn có thể đặt đầu dò để xem.</p>')+
 '<div class="kit-quick">'+(s?btn('kitProbe','Đặt đầu dò giúp tôi','main'):'')+[['t1','Mũi CH1'],['g1','Mass CH1'],['t2','Mũi CH2'],['g2','Mass CH2']].map(([k,l])=>'<button type="button" data-tool2="'+k+'" aria-pressed="'+(st.tool===k)+'">'+l+'</button>').join('')+(st.osc.some(Boolean)?btn('kitUnclip','Gỡ đầu dò'):'')+'</div>'
 :(m.length?'<ul class="kit-meas">'+m.map((x,i)=>{const on=match(x),aim=rings&&i===aimed();return '<li class="'+(on?'on':'')+(aim?' aim':'')+'"><div><b>'+x[1]+'</b><small>'+KIND[x[2]]+' · '+(x[2]==='adc'?'mở dây ở '+say(cmp.real(x[3]))+', dòng đi '+x[4]:'đỏ '+say(cmp.real(x[3]))+', đen '+say(cmp.real(x[4])))+'</small></div>'+(fin[st.ci+x[0]]?'<span class="kit-got" title="Đã ghi">'+tick+'</span>':'')+'<button type="button" data-aim="'+i+'" aria-label="Khoanh chỗ đo '+esc(x[1])+' trên bo">Chỉ chỗ</button><button type="button" data-q="'+i+'" aria-pressed="'+!!on+'">Đặt que</button></li>'}).join('')+'</ul>':'<p class="kit-small">Phiếu của mạch này đọc trên máy hiện sóng. Bạn vẫn có thể đặt que để thử.</p>')+
 (st.tips[0]||st.tips[1]?'<div class="kit-quick">'+btn('kitSwap','Đảo hai que')+btn('kitLift',st.open>=0?'Nhấc que, nối lại dây':'Nhấc que')+'<span>Đỏ: '+(say(st.tips[0])||'chưa đặt')+' · Đen: '+(say(st.tips[1])||'chưa đặt')+'</span></div>':'')
 const go=(q,f)=>all(q).forEach(b=>b.onclick=()=>{st.msg='';f(b);refresh()})
 go('[data-q]',b=>{st.bad='';place(+b.dataset.q);const g=st.tips.filter(Boolean);if(g.length)view?.near(g,{tall:1})})
 go('[data-aim]',b=>{st.aim=+b.dataset.aim;rings=true;$('#kitRing').setAttribute('aria-pressed',true);if(st.tool!=='wire'&&TOOL[st.tool][0]!=='tips')st.tool='wire';setTimeout(()=>seek(true))})
 go('#kitProbe',()=>{probe();view?.near(st.osc.filter(Boolean),{tall:1})});go('#kitUnclip',()=>{st.osc=['','','',''];saved=''})
 go('#kitSwap',()=>{st.tips.reverse();saved=''});go('#kitLift',()=>{if(st.open>=0)st.on=false;shut();st.tips=['',''];saved=''})
 all('[data-tool2]').forEach(b=>b.onclick=()=>pickTool(b.dataset.tool2))
}
function glow(){
 cancelAnimationFrame(blink);if(!view)return
 const m={SW0:st.sw[0]?1:0,SW1:st.sw[1]?1:0}
 if(!sim)return view.shine(m)
 m.relay=sim.relay?1:0;const L=Object.entries(sim.leds),lit=x=>x<2e-4?0:Math.min(1,.25+x/.008)
 if(sim.mode==='free'&&sim.T>.15&&L.length){const go=t=>{if(!view||!sim)return;for(const [k,w] of L)m[k]=lit(w[Math.floor(t/1000/sim.T%1*w.length)]);view.shine(m);blink=requestAnimationFrame(go)};blink=requestAnimationFrame(go)}
 else{for(const [k,w] of L)m[k]=lit(mean(w));view.shine(m)}
}
function refresh(first){
 cmp=judge();run();keep()
 const s=steps().map(([a,b,why])=>({a:cmp.real(a),b:cmp.real(b),why})),net=K.nets(closed());for(const x of s)x.done=net(x.a)===net(x.b)
 const next=s.findIndex(x=>!x.done),q=s[next],fin=cmp.ok&&s.length>0
 st.need=plugs().filter(k=>!st.plug[k])
 st.want=st.on||fin||st.tool!=='wire'||st.need.length?[]:q?[q.a,q.b]:[]
 st.marks=rings&&(st.tool!=='wire'||!s.length||fin)&&!st.need.length?targets():[]
 view?.update(st);glow()
 $('#kitLamp').innerHTML='<i class="lamp '+(st.on?'on':'')+'"></i>'+(st.on?'Nguồn đang bật':'Nguồn đã tắt')
 $('#kitPower').textContent=st.on?'Tắt nguồn':'Bật nguồn'
 all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===st.tool))
 const w=st.wires[st.pick],miss=st.need[0],part=miss&&(B.byName[miss].kind==='socket'?'LED':B.byName[miss].text)
 const head=st.tool!=='wire'?'Đang cầm '+TOOL[st.tool][2]+'. Bấm chốt cần đo.':w?'Đang chọn dây '+say(w[0])+' → '+say(w[1]):st.sel?'Đang giữ một đầu dây ở '+say(st.sel)+'. Bấm chốt thứ hai.':st.open>=0?'Đang mở dây ở '+say(st.end)+' để đo.':miss?'Bắt đầu: cắm '+part+' vào '+miss+'.':fin?'Mạch đã đúng sơ đồ.':!s.length?D.title:q?'Bước '+(next+1)+': nối '+say(q.a)+' → '+say(q.b):'Đủ dây theo trình tự nhưng còn điểm sai. Xem phần đối chiếu.'
 $('#kitNext').innerHTML='<div><b>'+head+'</b><p>'+(st.bad||st.msg||(w?'':st.tool!=='wire'?'Đo xong thì chọn lại Nối dây để nối tiếp.':fin?''+(st.marks.length?'Vòng khoanh trên bo là chỗ đặt que. ':'')+'Bấm Đặt que ở khung đo để đo từng dòng của phiếu.':miss?'Đế đang trống như trong ảnh chụp kit.':q?q.why:D.bare||''))+'</p></div><div class="actions">'+
 (w?btn('kitCut','Tháo dây này','main')+btn('kitSplit','Mở dây để đo dòng'):'')+(!st.on&&!w&&miss?btn('kitPlug','Cắm '+part,'main'):'')+(!st.on&&!w&&st.need.length>1?btn('kitPlugAll','Cắm hết '+st.need.length+' linh kiện'):'')+
 (!st.on&&!w&&!miss&&q&&!fin?[q.a,q.b].map(k=>'<button type="button" class="pale" data-pin-go="'+k+'">'+say(k)+'</button>').join(''):'')+
 (s.length?btn('kitUndo','Hoàn tác')+btn('kitSample','Nối mẫu','pale')+btn('kitClear','Tháo hết'):past.length?btn('kitUndo','Hoàn tác'):'')+
 '<label class="kit-color">Màu dây <select id="kitColor">'+Object.entries(COLORS).map(([k,l])=>'<option value="'+k+'"'+(k===st.color?' selected':'')+'>'+l+'</option>').join('')+'</select></label></div>'
 const off=(k,v)=>{if($(k))$(k).disabled=v},bind=(k,f)=>{const b=$(k);if(b)b.onclick=()=>{st.msg='';st.bad='';f();refresh()}}
 off('#kitUndo',!past.length||st.on);off('#kitClear',st.on||!st.wires.length&&!Object.keys(st.plug).length);off('#kitSample',st.on)
 bind('#kitCut',()=>cut(st.pick));bind('#kitPlug',()=>plug(miss));bind('#kitPlugAll',()=>{snap();for(const k of st.need)st.plug[k]=1;st.msg='Đã cắm đủ linh kiện vào đế.'});bind('#kitSample',sample)
 bind('#kitSplit',()=>{const i=st.pick,[a,b]=st.wires[i];st.on=false;split(i,b);st.tips=[a,b];st.pick=-1;shownTab='dmm';st.msg='Đã tắt nguồn và mở dây. Đồng hồ đang nối tiếp giữa đầu dây và '+say(b)+'. Cắm que đỏ vào lỗ µA·mA.'})
 bind('#kitUndo',()=>{const o=past.pop();if(o){shut();[st.wires,st.plug]=JSON.parse(o);st.sel='';st.pick=-1;st.msg='Đã hoàn tác.'}})
 bind('#kitClear',()=>{snap();shut();st.wires=[];st.plug={};st.tips=['',''];st.osc=['','','',''];st.sel='';st.pick=-1;st.msg='Đã tháo hết dây. Bấm Hoàn tác nếu muốn lấy lại.'})
 all('[data-pin-go]').forEach(b=>b.onclick=()=>{const k=b.dataset.pinGo;click({pin:k});document.querySelector('[data-pin-go="'+(k===q.a?q.b:q.a)+'"]')?.focus({preventScroll:true})})
 $('#kitColor').onchange=e=>{st.color=e.target.value}
 values();$('#kitOut2').innerHTML=result()
 if(s.length){
  const n=s.filter(x=>x.done).length
  $('#kitSteps').innerHTML='<h2>Nối theo thứ tự <span class="counter">'+n+'/'+s.length+'</span></h2><div class="track"><i style="width:'+n*100/s.length+'%"></i></div><ol class="steps">'+s.map((x,j)=>'<li class="'+(x.done?'done':j===next?'current':'')+'"><span>'+(x.done?tick:j+1)+'</span><div><b>'+say(x.a)+' → '+say(x.b)+'</b><small>'+x.why+'</small></div></li>').join('')+'</ol><label class="kit-follow"><input type="checkbox" id="kitFollow" '+(st.follow?'checked':'')+'> Tự đưa khung nhìn tới bước kế tiếp</label>'
  $('#kitFollow').onchange=e=>{st.follow=e.target.checked;seen='';refresh()}
  const cur=$('#kitSteps .current');if(cur){const ol=cur.parentElement;ol.scrollTop=Math.max(0,cur.offsetTop-ol.offsetTop-50)}
  $('#kitScore').textContent=cmp.list.filter(x=>x.ok).length+'/'+cmp.list.length
  $('#kitCheck').innerHTML=cmp.list.map(x=>'<li class="'+(x.ok?'ok':'')+'"><span>'+(x.ok?tick:'!')+'</span><div>'+x.text+(x.why?'<small>'+x.why+'</small>':'')+'</div></li>').join('')
 }
 list();meter();osc()
 const goal=st.want.join()+miss
 if(view&&first&&!st.want.length&&!miss)look('mine')
 else if(st.follow&&view&&!st.sel&&goal!==seen&&!st.on&&st.tool==='wire'&&!st.tips[0]){if(st.want.length)view.near(st.want);else if(miss)view.near(Object.keys(B.pins).filter(k=>k.startsWith(miss+'.')));else if(fin)look('mine')}
 seen=goal
}
return {fits:(lesson,id)=>!!KitBook[lesson]?.[id],home:(lesson,id)=>KitBook[lesson]?.[id]?id:Object.keys(KitBook[lesson])[0],render,refresh,click,place,get st(){return st},get view(){return view},get sim(){return sim},get cmp(){return cmp},get D(){return D}}
})()

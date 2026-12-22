'use strict'
// Đồng hồ số tương tác, bố cục theo mặt máy DER EE DE-241 của lớp. Mỗi trang dùng chung một máy.
window.MLDmm=(()=>{
const NS='http://www.w3.org/2000/svg',CX=602,CY=687
// Mỗi thang: [số lớn nhất, đơn vị, hệ số đơn vị, số chữ sau dấu phẩy]. Màn hình đếm tới 4000.
const VAC=[[4,'V',1,3],[40,'V',1,2],[400,'V',1,1],[1000,'V',1,0]]
const VDC=[[.4,'mV',1e-3,1],...VAC]
const OHM=[[400,'Ω',1,1],[4e3,'kΩ',1e3,3],[4e4,'kΩ',1e3,2],[4e5,'kΩ',1e3,1],[4e6,'MΩ',1e6,3],[4e7,'MΩ',1e6,2]]
const CAP=[[4e-8,'nF',1e-9,2],[4e-7,'nF',1e-9,1],[4e-6,'µF',1e-6,3],[4e-5,'µF',1e-6,2],[4e-4,'µF',1e-6,1]]
const FRQ=[[40,'Hz',1,2],[400,'Hz',1,1],[4e3,'kHz',1e3,3],[4e4,'kHz',1e3,2],[4e5,'kHz',1e3,1],[4e6,'MHz',1e6,3]]
const UA=[[4e-4,'µA',1e-6,1],[4e-3,'µA',1e-6,0]],MA=[[.04,'mA',1e-3,2],[.4,'mA',1e-3,1]],AMP=[[4,'A',1,3],[10,'A',1,2]]
const F={
 vac:{n:'Điện áp xoay chiều',lad:VAC,get:s=>Math.abs(s.ac||0),sym:'ac'},
 vdc:{n:'Điện áp một chiều',lad:VDC,get:s=>s.v||0,sym:'dc'},
 ohm:{n:'Điện trở',lad:OHM,get:s=>s.r??null,open:true},
 diode:{n:'Thử đi-ốt',lad:[[4,'V',1,3]],get:s=>s.vf??(s.r!=null&&s.r*4e-4<3?s.r*4e-4:null),sym:'diode',open:true},
 beep:{n:'Thử thông mạch',lad:[OHM[0]],get:s=>s.r??null,sym:'beep',open:true},
 cap:{n:'Điện dung',lad:CAP,get:s=>s.c||0,sym:'cap'},
 hz:{n:'Tần số',lad:FRQ,get:s=>s.f||0},
 duty:{n:'Tỉ lệ thời gian ở mức cao',lad:[[100,'%',1,1]],get:s=>s.f?s.duty??50:0},
 uadc:{n:'Dòng một chiều cỡ µA',lad:UA,get:s=>s.i||0,sym:'dc'},uaac:{n:'Dòng xoay chiều cỡ µA',lad:UA,get:s=>Math.abs(s.ia||0),sym:'ac'},
 madc:{n:'Dòng một chiều cỡ mA',lad:MA,get:s=>s.i||0,sym:'dc'},maac:{n:'Dòng xoay chiều cỡ mA',lad:MA,get:s=>Math.abs(s.ia||0),sym:'ac'},
 adc:{n:'Dòng một chiều cỡ A',lad:AMP,get:s=>s.i||0,sym:'dc'},aac:{n:'Dòng xoay chiều cỡ A',lad:AMP,get:s=>Math.abs(s.ia||0),sym:'ac'}
}
const DIAL=[
 {t:'OFF',n:'OFF (tắt)',subs:[]},{t:'V~',n:'V~ (áp xoay chiều)',subs:['vac'],jack:'v'},{t:'V⎓',n:'V⎓ (áp một chiều)',subs:['vdc'],jack:'v'},
 {t:'Ω',n:'Ω (điện trở, đi-ốt, thông mạch)',subs:['ohm','diode','beep'],jack:'v'},{t:'C',n:'C (tụ điện)',subs:['cap'],jack:'v'},{t:'Hz',n:'Hz (tần số)',subs:['hz'],jack:'v'},
 {t:'µA',n:'µA (dòng rất nhỏ)',subs:['uadc','uaac'],jack:'ma'},{t:'mA',n:'mA (dòng nhỏ)',subs:['madc','maac'],jack:'ma'},{t:'A',n:'A (dòng lớn)',subs:['adc','aac'],jack:'a'}]
const angle=i=>189.5+18*i
const JACK={a:'A',ma:'µA·mA',v:'VΩ'}
const C={
 dial:{k:'dial',x:CX,y:CY,n:'Núm xoay',h:'Chọn đại lượng cần đo. Kéo vòng quanh núm, hoặc bấm thẳng vào ký hiệu. Nhấc que khỏi mạch rồi mới vặn.'},
 sel:{k:'btn',x:447,y:391,c:'#f2d731',n:'SELECT (chọn)',h:'Đổi chức năng màu vàng ở cùng một nấc. Ở Ω lần lượt là điện trở, đi-ốt, thông mạch. Ở µA, mA, A đổi giữa một chiều và xoay chiều.'},
 range:{k:'btn',x:551,y:391,c:'#8d9094',n:'RANGE (thang đo)',h:'Bấm để tự khóa thang, bấm tiếp để đổi thang. Giữ một giây để máy tự chọn thang trở lại.'},
 rel:{k:'btn',x:654,y:391,c:'#8d9094',n:'REL∆ (trừ số đầu)',h:'Lấy số đang hiện làm mốc 0, các lần sau chỉ hiện phần chênh lệch. Dùng để trừ điện trở dây đo. Bấm lần nữa để tắt.'},
 hold:{k:'btn',x:757,y:391,c:'#2f7fc4',n:'HOLD (giữ số)',h:'Giữ nguyên số trên màn để chép. Nhớ bấm lại để tắt trước lần đo sau.'},
 light:{k:'round',x:446,y:478,c:'#8d9094',n:'Đèn nền',h:'Bật hoặc tắt đèn nền của màn hình.'},
 hz:{k:'btn',x:757,y:478,c:'#8d9094',n:'Hz % (tần số, tỉ lệ mức cao)',h:'Khi đo xoay chiều, bấm để xem tần số, bấm tiếp để xem tỉ lệ phần trăm thời gian ở mức cao.'},
 a:{k:'jack',x:431,y:1040,n:'Lỗ A (dòng lớn)',h:'Chỉ cắm que đỏ vào đây khi đo dòng cỡ ampe, tối đa 10 A. Các bài này không dùng.'},
 ma:{k:'jack',x:523,y:1040,n:'Lỗ µA·mA (dòng nhỏ)',h:'Que đỏ khi đo dòng tới 400 mA, máy mắc nối tiếp với mạch. Đo xong phải trả que đỏ về lỗ VΩ.'},
 com:{k:'jack',x:648,y:1040,n:'Lỗ COM (chung)',h:'Que đen luôn cắm ở đây.'},
 v:{k:'jack',x:773,y:1040,n:'Lỗ VΩ (áp, trở, đi-ốt, tụ)',h:'Que đỏ khi đo điện áp, điện trở, đi-ốt, thông mạch và tụ điện.'}
}
const NEED={vdc:{d:[2],s:0},vac:{d:[1],s:0},ohm:{d:[3],s:0},diode:{d:[3],s:1},beep:{d:[3],s:2},cap:{d:[4],s:0},hz:{d:[5],s:0},adc:{d:[6,7],s:0}}
const U={V:1,mV:1e-3,Ω:1,'kΩ':1e3,'MΩ':1e6,'µA':1e-6,mA:1e-3,A:1,'µF':1e-6,nF:1e-9,Hz:1,kHz:1e3,MHz:1e6,'%':1}
const S={dial:0,sub:0,man:null,ref:null,hold:null,light:true,hz:0,red:'',black:false}
let cfg={},el=null,sel='dial',src={},live=false,due=0,act=null,rung=false,audio=null
const vi=s=>String(s).replace('.',',').replace('-','−')
const num=x=>String(Number(x.toPrecision(6))).replace('.',',')
function func(){
 const base=DIAL[S.dial].subs[S.sub]||''
 if(!base)return ''
 return S.hz&&/ac$/.test(base)?['','hz','duty'][S.hz]:base==='hz'&&S.hz?'duty':base
}
const count=(x,[,,k,dp])=>Math.round(Math.abs(x)/k*10**dp+1e-9)
const fits=(x,g)=>count(x,g)<=(g[0]===1000||g[0]===10?1000:g[0]===100?1000:4000)
const joined=()=>live&&S.black&&S.red===DIAL[S.dial].jack
function sense(){
 const f=func()
 if(!f)return null
 const def=F[f],open=!joined(),raw=open?def.open?null:0:def.get(src)
 let x=raw
 if(x!=null&&S.ref!=null)x-=S.ref
 const auto=S.man==null,best=x==null?def.lad.length-1:def.lad.findIndex(g=>fits(x,g))
 const i=auto?best<0?def.lad.length-1:best:Math.min(S.man,def.lad.length-1),g=def.lad[i],ol=x==null||!fits(x,g)
 const s=ol?'OL':(count(x,g)/10**g[3]).toFixed(g[3]),neg=!ol&&x<0&&count(x,g)>0
 return {f,ol,neg,digits:s,unit:g[1],value:ol?null:(neg?-1:1)*count(x,g)/10**g[3]*g[2],raw,i,auto,best,g}
}
const shown=()=>S.hold||sense()
function reading(){
 const r=shown()
 if(!r)return {off:true,ol:false,value:null,unit:'',text:'—',func:''}
 return {ol:r.ol,value:r.value,unit:r.unit,func:r.f,text:r.ol?'OL':(r.neg?'−':'')+vi(r.digits)+' '+r.unit}
}
// Số trên màn đổi sang đơn vị của ô báo cáo, chỉ giữ đúng những chữ số máy hiện.
function as(unit){const r=reading();return r.ol||r.value==null?'OL':num(r.value/U[unit])}
const symbol={vdc:'V⎓ (áp một chiều)',vac:'V~ (áp xoay chiều)',ohm:'Ω',diode:'Ω',beep:'Ω',cap:'ký hiệu tụ điện',hz:'Hz',adc:'mA'}
function problem(need){
 const w=NEED[need],jack=DIAL[w.d[0]].jack,d=DIAL[S.dial]
 if(!S.black)return 'Cắm dây đen vào lỗ COM.'
 if(S.red!==jack)return (live&&(src.v||src.ac)&&S.red&&S.red!=='v'?'Que đỏ đang ở lỗ đo dòng. Trên máy thật thao tác này làm đứt cầu chì. ':'')+(S.red?'Chuyển':'Cắm')+' dây đỏ '+(S.red?'sang':'vào')+' lỗ '+JACK[jack]+'.'
 if(!w.d.includes(S.dial))return (S.dial?'Vặn núm xoay sang ':'Máy đang tắt. Vặn núm xoay từ OFF sang ')+(need==='adc'&&src.i!=null&&Math.abs(src.i)<3.9e-3?'µA':symbol[need])+'.'
 if(S.sub!==w.s)return need==='adc'?'Nhấn SELECT để về dòng một chiều.':'Nhấn SELECT tới khi màn hình hiện '+{ohm:'Ω',diode:'ký hiệu đi-ốt',beep:'ký hiệu loa'}[need]+'.'
 if(S.hz&&need!=='hz')return 'Nhấn Hz % để quay về '+(d.jack==='v'?'vôn':'dòng')+'.'
 if(S.hold)return 'Máy đang giữ số cũ. Nhấn HOLD để đo tiếp.'
 if(S.ref!=null)return 'Máy đang trừ số đầu. Nhấn REL∆ để tắt.'
 if(!live)return ''
 const r=sense()
 if(r.ol&&r.raw!=null){
  if(!r.auto&&r.best>=0)return 'Quá thang. Giữ nút RANGE một giây để máy tự chọn thang.'
  if(need==='adc'&&S.dial===6)return 'Quá thang µA. Vặn núm sang mA.'
 }
 if(need==='adc'&&S.dial===7&&r.raw&&Math.abs(r.raw)<4e-4)return 'Dòng quá nhỏ so với thang mA. Vặn núm sang µA để đọc đủ chữ số.'
 return ''
}
// Đặt sẵn lỗ cắm, nấc và chức năng cho phép đo đang chọn.
function preset(need=cfg.need){
 if(!need)return
 const w=NEED[need]
 Object.assign(S,{dial:need==='adc'&&!(src.i!=null&&Math.abs(src.i)<3.9e-3)?7:w.d[0],sub:w.s,man:null,ref:null,hold:null,hz:0,black:true})
 S.red=DIAL[S.dial].jack
 change('preset')
}
// Hình vẽ
const text=(x,y,s,c='',o='')=>'<text x="'+x+'" y="'+y+'" class="'+c+'"'+o+'>'+s+'</text>'
const start=' text-anchor="start"',end=' text-anchor="end"'
const mark={
 ac:(x,y,s,c)=>'<path d="M'+(x-10*s)+' '+(y+2*s)+'q'+5*s+' '+-10*s+' '+10*s+' '+-2*s+'t'+10*s+' '+-2*s+'" fill="none" stroke="'+c+'" stroke-width="'+2.6*s+'" stroke-linecap="round"/>',
 dc:(x,y,s,c)=>'<path d="M'+(x-10*s)+' '+(y-3*s)+'h'+20*s+'M'+(x-10*s)+' '+(y+3*s)+'h'+5*s+'m'+2.5*s+' 0h'+5*s+'m'+2.5*s+' 0h'+5*s+'" fill="none" stroke="'+c+'" stroke-width="'+2.4*s+'"/>',
 diode:(x,y,s,c)=>'<path d="M'+(x-13*s)+' '+y+'h'+26*s+'M'+(x+7*s)+' '+(y-8*s)+'v'+16*s+'" stroke="'+c+'" stroke-width="'+2.4*s+'"/><path d="M'+(x-7*s)+' '+(y-8*s)+'l'+14*s+' '+8*s+' '+-14*s+' '+8*s+'z" fill="'+c+'"/>',
 beep:(x,y,s,c)=>'<circle cx="'+(x-7*s)+'" cy="'+y+'" r="'+2.4*s+'" fill="'+c+'"/><path d="M'+(x-2*s)+' '+(y-5*s)+'q'+4*s+' '+5*s+' 0 '+10*s+'M'+(x+3*s)+' '+(y-8*s)+'q'+6*s+' '+8*s+' 0 '+16*s+'M'+(x+8*s)+' '+(y-10*s)+'q'+8*s+' '+10*s+' 0 '+20*s+'" fill="none" stroke="'+c+'" stroke-width="'+2.2*s+'"/>',
 cap:(x,y,s,c)=>'<path d="M'+(x-13*s)+' '+y+'h'+10*s+'M'+(x+3*s)+' '+y+'h'+10*s+'M'+(x-3*s)+' '+(y-9*s)+'v'+18*s+'M'+(x+3*s)+' '+(y-9*s)+'v'+18*s+'" stroke="'+c+'" stroke-width="'+2.6*s+'"/>'
}
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg',O:'abcdef',L:'def',' ':''}
// Bảy thanh của một chữ số, rộng 54, cao 134.
const W=54,H=134,T=13,q=2.5,mid=H/2
const bar={
 a:[[q,0],[W-q,0],[W-q-T,T],[q+T,T]],d:[[q+T,H-T],[W-q-T,H-T],[W-q,H],[q,H]],
 f:[[0,q],[T,q+T],[T,mid-T/2-q],[0,mid-q]],b:[[W,q],[W,mid-q],[W-T,mid-T/2-q],[W-T,q+T]],
 e:[[0,mid+q],[T,mid+T/2+q],[T,H-T-q],[0,H-q]],c:[[W,mid+q],[W,H-q],[W-T,H-T-q],[W-T,mid+T/2+q]],
 g:[[q+3,mid],[q+T-2,mid-T/2],[W-q-T+2,mid-T/2],[W-q-3,mid],[W-q-T+2,mid+T/2],[q+T-2,mid+T/2]]
}
function lcd(){
 const r=shown(),ink='#14232b',lit=S.light&&r
 let g='<rect x="405" y="117" width="392" height="195" rx="7" fill="'+(lit?'url(#dmmGlow)':'url(#dmmDull)')+'"/>'
 if(!r)return g
 const s=r.ol?' OL ':r.digits,cells=s.replace('.','').padStart(4).split(''),dot=r.ol?-1:s.includes('.')?3-(s.length-1-s.indexOf('.')):-1
 g+='<g transform="translate(457 161) skewX(-4)">'+cells.map((ch,i)=>'<g transform="translate('+(i*69+8)+' 0)">'+Object.entries(bar).map(([k,p])=>'<path d="M'+p.map(a=>a.join(' ')).join('L')+'Z" fill="'+ink+'"'+(SEG[ch].includes(k)?'':' opacity=".045"')+'/>').join('')+(i===dot?'<circle cx="'+(W+7.5)+'" cy="'+(H-5)+'" r="6.5" fill="'+ink+'"/>':'')+'</g>').join('')+'</g>'
 if(r.neg)g+='<rect x="417" y="221" width="27" height="11" fill="'+ink+'"/>'
 if(r.auto&&F[r.f].lad.length>1)g+=text(417,140,'AUTO RANGE','lcd',start)
 else if(!r.auto)g+=text(417,140,'RANGE','lcd',start)
 const z=F[r.f].sym
 if(z==='ac'||z==='dc')g+=mark[z](432,164,1.25,ink)
 else if(z==='cap')g+=mark.cap(433,168,1,ink)
 else if(z==='diode')g+=mark.diode(690,136,1.05,ink)
 if(z==='beep')g+=mark.beep(728,136,1.05,ink)
 if(S.ref!=null)g+='<path d="M601 144l9-17 9 17z" fill="none" stroke="'+ink+'" stroke-width="2.6"/>'
 if(S.hold)g+='<rect x="565" y="125" width="22" height="20" rx="3" fill="'+ink+'"/>'+text(576,141,'H','lcd inv')
 return g+text(787,242,r.unit,'unit',end)
}
function ring(){
 const now=i=>'pos'+(S.dial===i?' now':''),go=(i,x,y,r=25)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="transparent"/>'
 const w='#fff',y='#f4dc3c'
 const parts=[
  text(422,667,'OFF','big')+text(422,686,'(tắt)','vi')+go(0,426,668,30),
  text(451,609,'V','big')+mark.ac(450,620,.8,w)+text(434,600,'(áp xoay','vi',end)+text(434,617,'chiều)','vi',end)+go(1,456,612),
  text(482,558,'V','big')+mark.dc(480,569,.9,w)+text(463,549,'(áp một','vi',end)+text(463,566,'chiều)','vi',end)+go(2,486,562),
  mark.diode(511,509,.95,y)+mark.beep(541,509,.8,y)+text(528,541,'Ω','big')+text(489,462,'(điện trở, đi-ốt,','vi',start)+text(489,480,'thông mạch)','vi',start)+go(3,527,526,27),
  mark.cap(581,521,1.05,w)+text(582,500,'(tụ điện)','vi')+go(4,581,517),
  text(632,527,'Hz','big')+text(641,503,'(tần số)','vi')+go(5,632,519),
  text(686,524,'µA','big')+mark.dc(688,534,.85,w)+mark.ac(688,543,.75,y)+text(710,520,'(dòng','vi',start)+text(710,537,'rất nhỏ)','vi',start)+go(6,683,533),
  text(732,563,'mA','big')+mark.dc(735,573,.85,w)+mark.ac(735,582,.75,y)+text(757,564,'(dòng','vi',start)+text(757,581,'nhỏ)','vi',start)+go(7,730,570),
  text(759,609,'A','big')+mark.dc(760,620,.85,w)+mark.ac(760,629,.75,y)+text(778,608,'(dòng','vi',start)+text(778,625,'lớn)','vi',start)+go(8,757,614)]
 return parts.map((p,i)=>{
  const a=angle(i)*Math.PI/180,at=r=>(CX+r*Math.cos(a)).toFixed(1)+' '+(CY+r*Math.sin(a)).toFixed(1)
  return '<g class="'+now(i)+'" data-go="'+i+'"><path d="M'+at(136)+'L'+at(150)+'" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'+p+'</g>'
 }).join('')
}
function plug(k){
 const on=k==='com'?S.black:S.red===k,{x,y}=C[k],red=k!=='com',c=red?['#ef4b4b','#c01722','#7d0a12']:['#565c61','#22272a','#0a0c0d']
 return '<circle cx="'+x+'" cy="'+y+'" r="37" fill="transparent"/><circle cx="'+x+'" cy="'+y+'" r="33" fill="#0c0f11"/><circle cx="'+x+'" cy="'+y+'" r="31" fill="none" stroke="#3b4246" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="22" fill="'+(red?'#c2262c':'#23292c')+'"/><circle cx="'+x+'" cy="'+y+'" r="15" fill="'+(red?'#7e1117':'#0e1214')+'"/><circle cx="'+x+'" cy="'+y+'" r="8.5" fill="#050607"/>'+
 (on?'<g class="lift"><path d="M'+x+' 1130V1215" stroke="'+c[1]+'" stroke-width="15"/><path d="M'+(x-4)+' 1130V1215" stroke="'+c[0]+'" stroke-width="3" opacity=".7"/><rect x="'+(x-24)+'" y="1012" width="48" height="88" rx="17" fill="'+c[1]+'" stroke="'+c[2]+'" stroke-width="2"/><rect x="'+(x-17)+'" y="1019" width="9" height="72" rx="4.5" fill="'+c[0]+'" opacity=".75"/><path d="M'+(x-15)+' 1098h30l-5 40h-20z" fill="'+c[1]+'" stroke="'+c[2]+'" stroke-width="2"/><path d="M'+(x-12)+' 1108h24m-23 9h22m-21 9h20" stroke="'+c[2]+'" stroke-width="3"/></g>':'')
}
const key=c=>c.k==='round'?'<circle r="33" fill="transparent"/><circle r="29" fill="#14181a"/><circle r="28" fill="none" stroke="#50575b" stroke-width="1.6"/><g class="cap"><circle r="22.5" fill="'+c.c+'"/><path d="M-15 -11A19 19 0 0 1 15 -11" fill="none" stroke="#fff" stroke-width="2.4" opacity=".5"/></g>':
 '<rect x="-50" y="-25" width="100" height="50" fill="transparent"/><rect x="-45" y="-24" width="90" height="48" rx="11" fill="#14181a"/><rect x="-44" y="-23" width="88" height="46" rx="10" fill="none" stroke="#50575b" stroke-width="1.6"/><g class="cap"><rect x="-39" y="-18.5" width="78" height="37" rx="7" fill="'+c.c+'"/><path d="M-33 -14.5H33" stroke="#fff" stroke-width="2.4" opacity=".5" stroke-linecap="round"/></g>'
const knob='<circle r="131" fill="#0d1113"/><circle r="127" fill="url(#dmmKnob)"/><circle r="127" fill="none" stroke="#070a0b" stroke-width="3"/><g class="turn"><path d="M-109 -23Q-121 0 -109 23Q0 47 104 27Q122 0 104 -27Q0 -47 -109 -23Z" fill="url(#dmmBar)" stroke="#0c1012" stroke-width="2.5"/><path d="M-100 -20Q0 -41 98 -23" fill="none" stroke="#7b8388" stroke-width="2" opacity=".65"/><path d="M-121 0H-103" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="-85" r="8" fill="#6d7479" stroke="#1b2023" stroke-width="2"/></g>'
const face=()=>'<defs><linearGradient id="dmmGlow" x2="0" y2="1"><stop stop-color="#5aa5b9"/><stop offset=".5" stop-color="#6db4c6"/><stop offset="1" stop-color="#4d9db3"/></linearGradient><linearGradient id="dmmDull" x2="0" y2="1"><stop stop-color="#a9b5a8"/><stop offset="1" stop-color="#98a598"/></linearGradient><linearGradient id="dmmRub" x2="1" y2="0"><stop stop-color="#7d8184"/><stop offset=".07" stop-color="#a2a5a7"/><stop offset=".93" stop-color="#96999b"/><stop offset="1" stop-color="#6e7275"/></linearGradient><linearGradient id="dmmBody" x2="0" y2="1"><stop stop-color="#2d3438"/><stop offset=".72" stop-color="#3a4348"/><stop offset=".76" stop-color="#2a3135"/><stop offset="1" stop-color="#1f2528"/></linearGradient><radialGradient id="dmmKnob" cx=".4" cy=".3" r=".9"><stop stop-color="#454c50"/><stop offset=".7" stop-color="#2a3033"/><stop offset="1" stop-color="#1a1f21"/></radialGradient><linearGradient id="dmmBar" x2="0" y2="1"><stop stop-color="#596165"/><stop offset=".5" stop-color="#3f464a"/><stop offset="1" stop-color="#282e31"/></linearGradient></defs>'+
 '<path d="M372 15H828Q886 17 888 76L880 380Q868 610 868 760L862 1098Q858 1149 806 1151H394Q342 1149 338 1098L332 760Q332 610 320 380L312 76Q314 17 372 15Z" fill="url(#dmmRub)" stroke="#5c6063" stroke-width="2"/>'+
 '<path d="M404 42H796Q838 44 840 88L835 380Q826 600 828 760L833 1062Q831 1109 790 1111H410Q369 1109 367 1062L372 760Q374 600 365 380L360 88Q362 44 404 42Z" fill="url(#dmmBody)" stroke="#12171a" stroke-width="3"/>'+
 '<path d="M394 62H806Q820 62 820 78V311Q820 327 806 327H394Q380 327 380 311V78Q380 62 394 62Z" fill="#171c1f"/><path d="M388 104H812" stroke="#4b555a" stroke-width="1.5"/>'+
 text(425,94,'DER EE','logo',start)+text(773,94,'DE-241','model',end)+'<g id="dmmLcd"></g>'+
 [['SELECT','(chọn)',447],['RANGE','(thang đo)',551],['REL∆','(trừ số đầu)',654],['HOLD','(giữ số)',757]].map(([a,b,x])=>text(x,345,a,'cap')+text(x,362,b,'vi')).join('')+
 '<g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="446" cy="434" r="5.5" fill="#fff"/>'+[0,1,2,3,4,5,6,7].map(i=>'<path d="M'+(446+9*Math.cos(i*Math.PI/4)).toFixed(1)+' '+(434+9*Math.sin(i*Math.PI/4)).toFixed(1)+'L'+(446+12.5*Math.cos(i*Math.PI/4)).toFixed(1)+' '+(434+12.5*Math.sin(i*Math.PI/4)).toFixed(1)+'"/>').join('')+'</g>'+
 text(414,524,'(đèn nền)','vi')+text(757,430,'Hz %','cap')+text(757,447,'(tần số, tỉ lệ)','vi')+'<g id="dmmRing"></g>'+
 text(822,808,'MULTIMETER','multi',end)+text(822,826,'(đồng hồ đo điện)','vi',end)+
 '<g fill="none" stroke="#fff" stroke-width="2.4"><path d="M431 948V862Q431 852 441 852H444M566 852H638Q648 852 648 862V948"/><path d="M523 948V916Q523 906 533 906H531M633 906H630Q640 906 640 916V948"/><path d="M656 948V862Q656 852 666 852H699M729 852H763Q773 852 773 862V948"/><path d="M714 842V852M702 852H726M706 857H722M710 862H718"/></g>'+
 text(505,857,'FUSED (cầu chì)','tiny')+text(441,875,'10A MAX (tối đa 10 A)','tiny',start)+text(441,891,'11~20A 30sec (tối đa 30 giây)','mini',start)+
 text(582,911,'FUSED (cầu chì)','mini')+text(582,928,'400mA MAX','tiny')+text(582,944,'(tối đa 400 mA)','mini')+
 text(700,880,'MAX (tối đa)','tiny')+mark.dc(757,872,.75,'#fff')+mark.ac(757,880,.6,'#fff')+text(714,899,'CAT III 600V','tiny')+text(714,917,'CAT II 1000V','tiny')+text(714,935,'(cấp an toàn)','vi')+
 text(431,974,'A','big')+text(523,974,'µA·mA','big')+text(648,974,'COM','big')+text(716,974,'VΩ','big',start)+mark.diode(762,968,.8,'#fff')+mark.beep(786,968,.6,'#fff')+mark.cap(811,968,.75,'#fff')+
 text(431,993,'(dòng lớn)','vi')+text(523,993,'(dòng nhỏ)','vi')+text(648,993,'(chung)','vi')+text(773,993,'(áp, trở, tụ)','vi')+
 [477,585,711].map(x=>'<path d="M'+x+' 1064l17 30h-34z" fill="#f5d521" stroke="#f5d521" stroke-width="3" stroke-linejoin="round"/><path d="M'+x+' 1072v11" stroke="#1b1f21" stroke-width="3.4" stroke-linecap="round"/><circle cx="'+x+'" cy="1089" r="2" fill="#1b1f21"/>').join('')
function paint(){
 const $=s=>el.querySelector(s),r=shown(),f=r&&F[r.f],c=C[sel]
 $('#dmmLcd').innerHTML=lcd();$('#dmmRing').innerHTML=ring()
 $('.turn').setAttribute('transform','rotate('+(angle(S.dial)-180)+')')
 for(const k of ['a','ma','com','v']){
  const g=$('[data-ctl='+k+'] .art'),on=k==='com'?S.black:S.red===k
  if(g.dataset.on!==String(on)){g.dataset.on=on;g.innerHTML=plug(k)}
  g.parentNode.setAttribute('aria-pressed',on)
 }
 for(const g of el.querySelectorAll('[data-ctl]')){
  const k=g.dataset.ctl
  g.classList.toggle('pick',k===sel)
  g.classList.toggle('on',k==='hold'&&!!S.hold||k==='rel'&&S.ref!=null||k==='range'&&S.man!=null)
 }
 const d=$('[data-ctl=dial]');d.setAttribute('aria-valuenow',S.dial);d.setAttribute('aria-valuetext',DIAL[S.dial].n)
 $('.dmm-num').textContent=reading().text
 $('.dmm-what').textContent=!r?'Máy đang tắt':f.n+(r.f==='beep'&&r.raw!=null&&r.raw<40?' · BÍP, có thông mạch':r.ol?r.raw==null?' · OL là hở mạch hoặc chưa chạm que':' · OL là quá thang':f.lad.length>1?' · thang '+vi(r.g[0]/r.g[2])+' '+r.g[1]+(r.auto?', máy tự chọn':', khóa tay'):'')+(S.ref!=null?' · đã trừ số đầu':'')+(S.hold?' · đang giữ số':'')
 $('.dmm-chips').innerHTML='<span class="'+(S.black?'ok':'')+'">Đen · '+(S.black?'COM':'chưa cắm')+'</span><span class="'+(S.red?'ok':'')+'">Đỏ · '+(S.red?JACK[S.red]:'chưa cắm')+'</span><span class="'+(S.dial?'ok':'')+'">Núm · '+DIAL[S.dial].n+'</span>'
 $('.dmm-help').innerHTML='<b>'+c.n+'</b> · '+c.h
 $('[data-do=auto]').hidden=S.man==null
 $('[data-do=preset]').hidden=!cfg.need
 // Còi kêu một tiếng khi vừa chạm vào chỗ thông mạch.
 const ringing=!!r&&!S.hold&&r.f==='beep'&&r.raw!=null&&r.raw<40
 if(ringing&&!rung)beep()
 rung=ringing
}
function beep(){
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')return
  const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=2300;g.gain.value=.04;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.22)
 }catch{}
}
function update(){if(el)paint()}
// Gộp các thao tác trong cùng một khung hình trước khi báo cho trang bài học.
function change(k){
 update()
 if(!due&&cfg.onchange)due=requestAnimationFrame(()=>{
  due=0
  if(!el.isConnected)return
  // Lời nhắc phía trên dài ngắn khác nhau, giữ máy đứng yên dưới ngón tay.
  const top=()=>el.querySelector('svg').getBoundingClientRect().top,old=top()
  cfg.onchange?.(k)
  const d=el.isConnected?top()-old:0
  if(Math.abs(d)>.5)scrollBy({top:d,behavior:'instant'})
 })
}
function turn(i){
 i=Math.max(0,Math.min(DIAL.length-1,i))
 if(i===S.dial)return
 Object.assign(S,{dial:i,sub:0,man:null,ref:null,hold:null,hz:0});change('dial')
}
function press(k,long){
 if(C[k].k==='jack'){
  if(k==='com')S.black=!S.black;else S.red=S.red===k?'':k
  return change(k)
 }
 if(!S.dial||k==='dial')return
 const r=sense(),d=DIAL[S.dial]
 if(k==='light')S.light=!S.light
 else if(k==='hold')S.hold=S.hold?null:r
 else if(S.hold)return
 else if(k==='sel'&&d.subs.length>1)Object.assign(S,{sub:(S.sub+1)%d.subs.length,man:null,ref:null,hz:0})
 else if(k==='range'){
  const n=F[r.f].lad.length
  if(long)S.man=null
  else if(n>1)S.man=S.man==null?r.i:(S.man+1)%n
 }else if(k==='rel'&&!['hz','duty'].includes(r.f)){
  if(S.ref!=null)S.ref=null
  else if(!r.ol){S.ref=r.value;S.man=r.i}
 }else if(k==='hz'){
  const b=d.subs[S.sub]
  if(b==='hz')S.hz=S.hz?0:1
  else if(/ac$/.test(b))S.hz=(S.hz+1)%3
  S.man=S.ref=null
 }
 change(k)
}
function build(){
 el=document.createElement('section')
 el.className='dmm';el.setAttribute('aria-label','Đồng hồ số tương tác')
 const button=(d,t)=>'<button type="button" data-do="'+d+'">'+t+'</button>'
 const role=(k,c)=>c.k==='dial'?'role="slider" aria-valuemin="0" aria-valuemax="8"':'role="button"'
 el.innerHTML='<div class="dmm-guide" aria-live="polite" hidden><span></span>'+button('act','')+'</div><div class="dmm-body"><svg class="dmm-face" viewBox="306 8 588 1206" xmlns="'+NS+'">'+face()+
 Object.entries(C).map(([k,c])=>'<g class="ctl k-'+c.k+'" data-ctl="'+k+'" tabindex="0" '+role(k,c)+' aria-label="'+c.n+'"'+(c.k==='jack'?'':' transform="translate('+c.x+' '+c.y+')"')+'><g class="art">'+(c.k==='jack'?'':c.k==='dial'?knob:key(c))+'</g></g>').join('')+'</svg></div>'+
 '<div class="dmm-side"><div class="dmm-head"><strong>Đồng hồ DER EE DE-241</strong><div class="dmm-chips"></div></div>'+
 '<div class="dmm-out"><output class="dmm-num"></output><span class="dmm-what"></span></div><div class="dmm-slot"></div><p class="dmm-help"></p>'+
 '<div class="dmm-actions">'+button('preset','Đặt máy giúp tôi')+button('auto','Về tự chọn thang')+'</div>'+
 '<p class="dmm-tip">Kéo núm để vặn hoặc bấm thẳng vào ký hiệu. Bấm lỗ cắm để cắm hoặc rút dây. Giữ nút RANGE một giây để về tự chọn thang.</p></div>'
 const svg=el.querySelector('svg'),pick=k=>{sel=k;paint()}
 let drag=null
 const place=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [p.x,p.y]}
 svg.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){sel='dial';turn(+g.dataset.go);paint()}})
 svg.addEventListener('pointerdown',e=>{
  const g=e.target.closest('.ctl')
  if(!g||e.button||drag)return
  const k=g.dataset.ctl,[x,y]=place(e)
  pick(k);g.focus({preventScroll:true})
  drag={k,g,id:e.pointerId,a:Math.atan2(y-CY,x-CX),sum:0,v:S.dial,x:e.clientX,y:e.clientY,moved:false,t:performance.now()}
  g.classList.add('down');g.setPointerCapture(e.pointerId);e.preventDefault()
 })
 const move=e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true
  if(drag.k!=='dial'||!drag.moved)return
  const [x,y]=place(e)
  if(Math.hypot(x-CX,y-CY)<16)return
  const a=Math.atan2(y-CY,x-CX);let d=a-drag.a
  if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI
  drag.a=a;drag.sum+=d*180/Math.PI
  turn(Math.round(drag.v+drag.sum/18))
 }
 svg.addEventListener('pointermove',move)
 const finish=e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(e.type==='pointerup')move(e)
  const {k,g,moved,t}=drag,[x,y]=place(e);drag=null;g.classList.remove('down')
  if(e.type==='pointercancel')return
  if(k==='dial'){
   // Bấm vào rìa núm thì núm quay tới nấc gần chỗ bấm nhất.
   if(!moved&&Math.hypot(x-CX,y-CY)>70){
    const a=(Math.atan2(y-CY,x-CX)*180/Math.PI+360)%360,i=Math.round(((a<90?a+360:a)-189.5)/18)
    if(i>=0&&i<9)turn(i)
   }
   return
  }
  if(C[k].k==='jack'){
   // Kéo dây đỏ sang lỗ khác thì chuyển thẳng.
   const to=['a','ma','v'].find(j=>Math.abs(x-C[j].x)<48&&Math.abs(y-C[j].y)<170)
   if(moved&&k!=='com'&&S.red===k){if(to&&to!==k){S.red=to;change(to)}return}
   return press(k)
  }
  press(k,performance.now()-t>700)
 }
 // Một số trình duyệt vẫn cuộn trang khi ngón tay đang vặn núm trong SVG nên chặn thẳng ở sự kiện chạm.
 svg.addEventListener('touchstart',e=>{const g=e.target.closest('.ctl');if(g&&e.cancelable&&(g.dataset.ctl==='dial'||C[g.dataset.ctl].k==='jack'&&S.red===g.dataset.ctl))e.preventDefault()},{passive:false})
 svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish)
 svg.addEventListener('focusin',e=>{const g=e.target.closest('.ctl');if(g&&g.dataset.ctl!==sel)pick(g.dataset.ctl)})
 svg.addEventListener('keydown',e=>{
  const g=e.target.closest('.ctl');if(!g)return
  const k=g.dataset.ctl,d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
  if(k==='dial'&&d){turn(S.dial+d);e.preventDefault()}
  else if(e.key==='Enter'||e.key===' '){press(k,e.shiftKey);e.preventDefault()}
 })
 svg.addEventListener('wheel',e=>{
  const g=e.target.closest('.ctl')
  if(!g||g.dataset.ctl!=='dial'||g!==document.activeElement)return
  e.preventDefault();turn(S.dial+(e.deltaY<0?-1:1))
 },{passive:false})
 el.addEventListener('click',e=>{
  const d=e.target.closest('[data-do]')?.dataset.do
  if(d==='act')act?.()
  if(d==='preset')preset()
  if(d==='auto'){S.man=S.ref=null;change('range')}
 })
}
function guide(html,button){
 const g=el.querySelector('.dmm-guide'),b=g.querySelector('button'),t=g.querySelector('span')
 g.hidden=!html
 if(t.innerHTML!==html)t.innerHTML=html
 b.hidden=!button
 if(button){b.textContent=button.label;b.disabled=!!button.disabled;act=button.run}
}
const api={
 // Đặt máy vào một ô của trang. Gọi lại nhiều lần không làm mất vị trí núm và dây.
 mount(host,o={}){
  if(!el)build()
  cfg=o
  if(el.parentNode!==host||!el.isConnected)host.append(el)
  update();return api
 },
 // Đặt máy dưới phần bo mạch của tập đo, phần ghi kết quả nằm cạnh máy.
 bench(meter,o={}){
  if(!el)build()
  cfg=o
  const slot=el.querySelector('.dmm-slot')
  if(meter.parentNode!==slot||!el.isConnected){(meter.closest('.layout')||meter).after(el);slot.replaceChildren(meter)}
  update();return api
 },
 // s mô tả chỗ hai que đang chạm: v, ac (V), i, ia (A), r (Ω), vf (V thuận của tiếp giáp), c (F), f (Hz).
 // Dòng và áp có dấu tính từ que đỏ sang que đen. Không có r hay vf nghĩa là hở mạch.
 feed(s,on=true){src=s||{};live=!!on&&!!s;update();return api},
 // Khóa nút ghi khi máy chưa đọc được và báo bước kế tiếp.
 finish(meter,s,next,safe=s.safe,done='Đọc số, dấu và đơn vị trên màn rồi ghi kết quả.'){
  const power=document.getElementById('power'),save=meter.querySelector('#recordTrial')
  if(save&&next)save.disabled=true
  guide(s.live?next||done:next||(safe?'Sẵn sàng đo. Bật nguồn thử của mạch.':'Đánh dấu ô xác nhận ở khung lượt đo rồi bật nguồn thử.'),{label:power.textContent,disabled:power.disabled,run:()=>document.getElementById('power').click()})
 },
 guide,problem,reading,as,preset,
 set(o){Object.assign(S,o);update()},
 show(){el?.scrollIntoView({block:'start'})},
 get state(){return S},get element(){return el},DIAL
}
return api
})()

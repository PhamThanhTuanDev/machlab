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
const frac=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>'
const eq=(l,...a)=>'<div class="eq"><small>'+l+'</small><div>'+a.map((x,i)=>'<span class="term">'+(i?'= ':'')+mlMathSymbols(x)+'</span>').join(' ')+'</div></div>'
const svg=(w,h,b,t)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(t)+'">'+b+'</svg>'
function msg(s){let e=$('#toast');e.textContent=s;e.hidden=false;clearTimeout(msg.t);msg.t=setTimeout(()=>e.hidden=true,3400)}
const icons={
 lap:'M12 2 2 7l10 5 10-5z M2 7v10l10 5 10-5V7M12 12v10',
 do:'M3 4h18v14H3zM8 21h8M5 11h3l2-4 4 8 2-4h3',
 so:'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
 file:'M2 5h7l2 2h11v13H2z',next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',ok:'M4 13l5 5L21 6',
 eye:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
const ic=n=>'<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'
const refSafe='<a target="_blank" rel="noopener" href="https://www.tek.com/en/documents/technical-brief/floating-oscilloscope-measurements-and-operator-protection">An toàn đầu dò · Tektronix ↗</a> <a target="_blank" rel="noopener" href="https://www.fluke.com/en/learn/blog/digital-multimeters/how-to-measure-dc-voltage-with-a-digital-multimeter">Đo áp · Fluke ↗</a>'
const data3=[
 [0,1,10,0,22],[0,3,10,10,23],[0,5,10,100,25],[0,0,1,0,28],[0,9,1,100,26],[0,11,1,1000,27],
 [1,13,10,0,28],[1,15,10,100,29],[1,17,10,1000,31],
 [2,19,10,0,32],[2,21,10,1000,33],[3,23,10,1000,34]]
const groups=['Bán kỳ','Toàn kỳ · Điểm giữa','Cầu diode','Nguồn đôi']
const parts=data3.map(([g,fig,r,c,pdf],index)=>({g,fig,r,c,pdf,index,dual:g===3,bridge:g>=2,ct:g===1||g===3,paths:g===2?2:1,m:g?2:1,
 name:groups[g],code:fig?'Hình 3-'+fig:'Bổ sung',wave:fig?'3-'+(fig+1):'bổ sung',
 short:r+' kΩ · '+(c?c+' µF':'không tụ'),cap:c===1000?'C601':c===100?'C41':'C32',load:r===10?'R25':'R50'}))
const presets=p=>({vi:'6',viU:'V',f:'50',fU:'Hz',r:String(p.r),rU:'kΩ',c:String(p.c),cU:'µF',r2:'10',r2U:'kΩ',c2:'1000',c2U:'µF',vd:'0,7',vdU:'V'})
const unit={V:1,mV:.001,Ω:1,kΩ:1000,'µF':1e-6,nF:1e-9,mF:.001,Hz:1,kHz:1e3,ms:.001,'µs':1e-6}
function value(d,k,sign=false){
 const a=num(d[k],sign),u=unit[d[k+'U']]||1
 return a===null?null:a*u
}
const signalList=p=>p.dual?['vi','vi2','dc','ac','dc2','ac2']:['vi','dc','ac']
const desc={vi:'Vi · AC vào',vi2:'Vi₂ · AC vào',dc:'Vo · DC ra',ac:'Vo · gợn AC',dc2:'Vo₂ · DC ra',ac2:'Vo₂ · gợn AC'}
const sign=k=>k.endsWith('2')?-1:1
const inputSig=k=>k.startsWith('vi')
const trace=(p,k)=>p.dual?({vi:'a',vi2:'b',dc:'c · DC',ac:'c · AC',dc2:'d · DC',ac2:'d · AC'})[k]:({vi:'a',dc:'b',ac:'c'})[k]
const trackName=(p,k)=>(p.fig?'Hình '+p.wave:'Bổ sung')+' '+trace(p,k)+' · '+desc[k]
const safe='Chỉ dùng thứ cấp AC thấp áp cách ly đã được giảng viên xác nhận. Tắt nguồn trước khi đổi dây, kiểm tra tụ đã xả an toàn theo hướng dẫn của phòng lab. Không nối điện lưới. Không bỏ nối đất bảo vệ của máy hiện sóng.'
const caution=p=>p.g===2?'Cầu diode có hai mốc khác nhau. 0~ không phải cực − của B2. Máy bàn thường nối chung mass các kênh. Đo từng lượt, tắt nguồn và tháo cả hai dây của lượt trước khi đổi mốc. Nếu mạch đã có mốc đất, dừng và nhờ giảng viên kiểm tra hoặc dùng đầu dò vi sai phù hợp.':p.ct?'Cọc 6~ là điểm giữa. Lấy cọc này làm mốc chung khi nguồn đã được kiểm tra cách ly. Mỗi nửa cuộn có 6 V hiệu dụng theo đề.':'0~ là dây về của nguồn và tải trong mạch bán kỳ. Đầu có vạch trên diode là K, quay về tải.'
const defaultState=p=>({d:presets(p),n:0,sel:'',msg:'',live:false,iso:false,mode:'dm',sig:'vi',done:[],tips:[],jack:'',range:'',flip:false,rev:false,chan:'',coupling:'GND',zero:false,x:5,y:5,gain:1,pos:0})
const sims=parts.map(defaultState)
let page='lap',id=0,part=parts[0],state=sims[0],destroyBoard=null
function params(d,p,j=0){
 const k=j?'2':''
 return {v:value(d,'vi'),f:value(d,'f'),r:value(d,'r'+k),c:p.c?value(d,'c'+k):0,drop:value(d,'vd'),n:p.paths,m:p.m}
}
function good(a){return a.v>0&&a.v<=50&&a.f>=1&&a.f<=10000&&a.r>=.1&&a.r<=1e8&&a.c!==null&&a.c>=0&&a.c<1&&a.drop!==null&&a.drop<=3&&a.v*Math.SQRT2>a.n*a.drop}
function rangeOK(d,p){return [0,...(p.dual?[1]:[])].every(j=>{
 const a=params(d,p,j);return good(a)&&a.v<=12&&a.r>=100&&a.r<=1000000&&(!p.c||a.c>0)
})}
const formatV=(v,n=4)=>fmt(v,n)+' V'
function theory(a){
 const {v,f,r,c,drop,n,m}=a,peak=Math.SQRT2*v,top=peak-n*drop,b=2*m*f*r*c
 const dc=top*(c?b/(1+b):m===1?.318:.636)
 return {peak,top,b,dc,i:dc/r*1000/m,load:dc/r*1000,rip:c?100/(Math.sqrt(3)*b):m===1?121:48}
}
// Steady state over one source period. Start at the preceding peak for the recurrence.
function simulate(a){
 const N=1200,{v,f,r,c,drop,n,m}=a,peak=v*Math.SQRT2,top=peak-n*drop
 const vi=[],dc=[],decay=c?Math.exp(-1/(N*f*r*c)):0
 let u=top
 for(let i=-3*N/4;i<N;i++){
  const y=peak*Math.sin(2*Math.PI*i/N)
  u=Math.max(0,(m===1?y:Math.abs(y))-n*drop,u*decay)
  if(i>=0){vi.push(y);dc.push(u)}
 }
 const mean=dc.reduce((x,y)=>x+y,0)/N,ac=dc.map(x=>x-mean),rms=Math.sqrt(ac.reduce((x,y)=>x+y*y,0)/N)
 return {vi,dc,ac,mean,rms,pp:Math.max(...dc)-Math.min(...dc)}
}
function locations(p){
 const pts={u:[-5.26,-1.97,p.ct?'12~':'6~'],o:[-5.26,1.97,'0~']}
 if(p.ct)pts.t=[-5.26,0,'6~']
 if(p.bridge)Object.assign(pts,{a:[-3.58,-1.78,'~1'],b:[-3.58,1.78,'~2'],k:[-1.25,-1.78,'B+'],l:[-1.25,1.78,'B−']})
 else{
  pts.a=[-3.57,-1.85,'A1'];pts.k=[-.96,-1.85,'K1']
  if(p.ct){pts.b=[-3.57,1.85,'A2'];pts.l=[-.96,1.85,'K2']}
 }
 if(!p.dual){
  pts.r=[p.c?1.14:3,-1.86,'R+'];pts.s=[p.c?1.14:3,1.86,'R−']
  if(p.c){pts.cp=[4.6,-1.86,'C+'];pts.cm=[4.6,1.86,'C−']}
 }else{
  Object.assign(pts,{r:[.15,-1.92,'R1+'],s:[.15,1.92,'R1−'],r2:[1.74,-1.92,'R2+'],s2:[1.74,1.92,'R2−'],cp:[3.36,-1.92,'C1+'],cm:[3.36,1.92,'C1−'],dp:[5,-1.92,'C2+'],dm:[5,1.92,'C2−']})
 }
 return pts
}
const labels=()=>Object.fromEntries(Object.entries(locations(part)).map(([k,v])=>[k,v[2]]))
function tasks(p=part){
 let a=[['u','a',p.bridge?'Cấp AC vào cầu':'Vào anode D1'],['k','r',p.bridge?'Cực + ra tải':'Cathode D1 ra tải']]
 if(p.g===0)a.push(['o','s','Đường về 0~'])
 if(p.g===1)a.push(['o','b','Vào anode D2'],['l','r','Nối chung hai K'],['t','s','Dùng điểm giữa'])
 if(p.bridge)a.splice(1,0,['o','b','Ngõ AC còn lại'])
 if(p.g===2)a.push(['l','s','Cực − về tải'])
 if(p.dual)a.push(['l','s2','Nhánh âm'],['t','s','Mốc giữa 6~'],['s','r2','Ghép giữa hai tải'])
 if(p.c)a.push(['r','cp','Cực dương tụ'],['s','cm','Cực âm tụ'])
 if(p.dual)a.push(['r2','dp','C2 dương ở mốc giữa'],['s2','dm','C2 âm ở nhánh dưới'])
 return a
}
function contacts(p,k){
 if(inputSig(k))return [p.ct?'t':'o',k==='vi'?'u':'o']
 return [p.ct?'t':'s',k.endsWith('2')?'s2':'r']
}
function ready(){return state.n===tasks().length&&!state.flip&&!state.rev&&rangeOK(state.d,part)}
function wireColor(k){
 if(['u','a'].includes(k))return 0xe98f2d
 if((part.ct||part.bridge)&&['o','b'].includes(k))return 0xf2bf4b
 if(part.g===1&&k==='l')return 0xe84236
 if(part.dual&&['l','s2','dm'].includes(k))return 0x2580d5
 if(part.dual&&['r2','dp'].includes(k))return 0x233753
 return ['t','s','o','l','cm'].includes(k)?0x233753:0xe84236
}
function teach(p){
 return ['Chỉ nửa chu kỳ dương vượt sụt áp diode đi qua tải. Nửa âm bị chặn.','Hai đầu 12~ và 0~ ngược pha so với 6~. Mỗi nửa chu kỳ có một diode dẫn. Đo Vi trên một nửa cuộn.','Hai cặp diode thay phiên dẫn. Mỗi đường qua hai diode nối tiếp. Đo Vo giữa + và − của cầu.','Nguồn đôi dùng 12~ và 0~ vào cầu. Cọc 6~ nối điểm giữa hai tải và hai tụ. So với 6~, Vo₁ dương và Vo₂ âm. Mỗi nhánh chịu một sụt áp diode.'][p.g]+(p.c?' Tụ mắc song song với tải. Khi nguồn giảm, tụ phóng qua tải nên điện áp giảm chậm.':' Không có tụ, dạng ra trở về 0 giữa hai đỉnh.')
}
function field(d,k,l,units,attr='data-param',ph=''){
 const list=typeof units==='string'?[units]:units
 return '<label>'+l+'<span class="field"><input '+attr+'="'+k+'" maxlength="16" value="'+esc(d[k])+'" placeholder="'+esc(ph)+'" autocomplete="off" '+(attr==='data-real'?'type="text"':'inputmode="decimal"')+'>'+(list.length===1?'<i>'+list[0]+'</i>':'<select '+attr+'="'+k+'U" aria-label="Đơn vị '+l+'">'+opt(list,d[k+'U'])+'</select>')+'</span></label>'
}
function form(d,p){
 const f=(k,l,s)=>field(d,k,l,s)
 return '<div class="form params">'+f('vi',p.ct?'Vi mỗi nửa · RMS':'Vi · RMS',['V','mV'])+f('f','Tần số nguồn',['Hz','kHz'])+f('r',p.dual?'R1 · tải trên':'Điện trở tải',['Ω','kΩ'])+(p.c?f('c',p.dual?'C1 · tụ trên':'Tụ lọc',['µF','mF','nF']):'')+(p.dual?f('r2','R2 · tải dưới',['Ω','kΩ'])+f('c2','C2 · tụ dưới',['µF','mF','nF']):'')+f('vd','Sụt áp mỗi diode',['V','mV'])+'</div>'
}
function bindFields(attr,d,change){
 for(const el of all('['+attr+']')){
  const k=el.getAttribute(attr)
  el[el.tagName==='SELECT'?'onchange':'oninput']=()=>{
   if(k.endsWith('U')){
    const v=k.slice(0,-1),x=value(d,v,true)
    if(x!=null)d[v]=$('['+attr+'="'+v+'"]').value=fmt(x/unit[el.value],9)
   }
   d[k]=el.value;change(k,el)
  }
 }
}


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

const units={W:1,mW:1e-3,Ω:1,'kΩ':1e3,'MΩ':1e6,'µF':1e-6,nF:1e-9,V:1,mV:1e-3,ms:1e-3,'µs':1e-6,Hz:1,kHz:1e3,'µA':1e-6,mA:1e-3}
const opts={Ω:['Ω','kΩ'],kΩ:['kΩ','Ω','MΩ'],'µF':['µF','nF'],ms:['ms','µs'],V:['V','mV'],Hz:['Hz','kHz'],'µA':['µA','mA'],mA:['mA','µA']}

const rows=p=>p.rows,keys=p=>Object.keys(p.def)
function defaults(p){
 const d={}
 for(const k of keys(p)){d[k]=String(p.def[k][2]);d[k+'U']=p.def[k][1]}
 return d
}
const val=(d,k)=>{const v=num(d[k],true);return v===null?null:v*(units[d[k+'U']]||1)}
function param(p,d){return Object.fromEntries(keys(p).map(k=>[k,val(d,k)]))}
function valid(p,a){return keys(p).every(k=>{
 const [,,,lo,hi]=p.def[k]
 return Number.isFinite(a[k])&&a[k]>=lo&&a[k]<=hi
})&&constraints(p,a)}
const repKey='machlab.bai'+lesson+'.v1'
function blank(){
 return {version:1,lesson,name:'',student:'',date:new Date().toLocaleDateString('vi-VN'),group:'',general:'',items:parts.map(p=>({d:defaults(p),m:{},notes:'',origin:{}}))}
}
function validate(raw){
 const out=blank()
 if(raw?.lesson!==lesson||raw.version!==1||raw.items?.length!==parts.length)throw Error()
 const str=v=>{if(typeof v!=='string'||v.length>3500)throw Error();return v}
 for(const k of ['name','student','date','group','general'])out[k]=str(raw[k])
 for(const [i,v] of out.items.entries()){
  const o=raw.items[i];v.notes=str(o.notes)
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
const labs=parts.map(p=>({d:{...doc.items[p.idx].d},i:0,n:0,live:false,sel:'',tips:[],msg:'',mode:'',port:'',range:'',safe:false,split:false,zero:false,couple:'GND',scale:p.type==='pulse'?2:5,time:p.type==='pulse'?.2:5,gain:1}))
let id=0,part=parts[0],state=labs[0],page='lap',destroyBoard=null

const warning='Chỉ thực hành với bộ nguồn thấp áp cách ly của lớp. Tắt nguồn trước khi đổi linh kiện, dây hoặc cổng đo và kiểm tra tụ đã xả. Đối chiếu mã, chân và hướng nhìn trên kit. Bo 3D đưa các chân ra cọc riêng. Không thao tác điện lưới.'
const mark=(k,i)=>'r'+i+'_'+k
const read=(r,k,i)=>getV(r.m,mark(k,i),unitOf(k))
const unitOf=k=>descriptions[k][1]
function fields11(p,i){return metrics(p,i).map(k=>[mark(k,i),...descriptions[k]])}
const ti=(url,label)=>'<a href="https://www.ti.com/lit/ds/symlink/'+url+'.pdf" target="_blank" rel="noopener">TI · '+label+' ↗</a>'
const fmtU=(n,u='V',prec=5)=>fmt(n/(units[u]||1),prec)+' '+u
const list=(...lines)=>'<ol class="guide">'+lines.map(l=>'<li>'+l+'</li>').join('')+'</ol>'
// DANH SÁCH NÚT. Các chân có cùng tên nút được đấu thành một đường liên tục.
function network(p,s){
 const t=p.type,i=s.i,d=valid(p,param(p,s.d))?param(p,s.d):param(p,defaults(p)),pins={},parts3=[],nodes={},wires=[]
 function put(k,l,n,x,z){
  pins[k]=[x,z,l,n];(nodes[n]??=[]).push(k)
 }
 const cell=(name,kind,ports,nets,desc='')=>parts3.push({name,kind,ports,nets,desc})
 const r=(name,v,a,b)=>cell(name,'R',['1','2'],[a,b],v>=1000?fmt(v/1000,2)+'k':fmt(v,1)+'Ω')
 const q=(num,b,c,e='G',model='C1815')=>cell(num,'Q',['E','C','B'],[e,c,b],model)
 const v=compute(p,d,i)
 assemble({p,d,i,v,put,cell,r,q})
 const cols=parts3.length<=4?2:parts3.length<=6?3:4,ny=Math.ceil(parts3.length/cols)
 parts3.forEach((o,i)=>{
  if(o.kind==='dip14'){
   Object.assign(o,{x:0,z:.32})
   o.ports.forEach((pin,j)=>put(o.name+pin,o.name+'·'+pin,o.nets[j],(j<=6?j-3:10-j)*1.13,j<=6?1.65:-1.65))
   return
  }
  if(o.kind==='timer'){
   Object.assign(o,{x:.52,z:1.78})
   o.ports.forEach((pin,j)=>put(o.name+pin,o.name+'·'+pin,o.nets[j],.52+(j<4?j-1.5:5.5-j)*.75,j<4?2.48:.44))
   return
  }
  const x=-4.9+(i%cols+.5)*10.85/cols,z=(Math.floor(i/cols)-(ny-1)/2)*(ny===3?2.25:3.25)
  Object.assign(o,{x,z})
  o.ports.forEach((v,j)=>{
   const key=o.name+v,l=o.name+(o.kind==='Q'?'.':'·')+v
   put(key,l,o.nets[j],x+(j-(o.ports.length-1)/2)*(o.ports.length>3?.59:o.ports.length===3?.84:1.6),z+.51)
  })
 })

 const name={CLK:'Xung vào',QA:'Bit thấp nhất',QB:'Bit thứ hai',QC:'Bit thứ ba',QD:'Bit cao nhất',RST:'Xóa bộ đếm',DIS:'Chân xả',CAP:'Đầu tụ định thời',G:'Mass chung',OUT:'Đầu ra',X:'Hồi tiếp',N:'Nguồn âm',Z:'Mốc Zener',B:'Cực B',S:'Tín hiệu vào',AC:'Thứ cấp cách ly',AC0:'Đầu 0~ cách ly'}
 name.V=v.neg?'Nguồn âm':'Đầu cấp DC'
 for(const [key,arr] of Object.entries(nodes)){
  // Giữ chân cần đo dòng ở cuối nhánh để chỉ mở đúng một jumper.
  const terminal=k=>Number(['DZK','RL2'].includes(k))
  arr.sort((a,b)=>terminal(a)-terminal(b))
  for(let j=1;j<arr.length;j++)wires.push([arr[j-1],arr[j],name[key]||'Nút '+key,key])
 }
 wires.sort((a,b)=>Number(['V','G','N'].includes(b[3]))-Number(['V','G','N'].includes(a[3])))
 return {pins,parts3,wires}
}
const task=()=>plan(part,state).find(q=>q[0]===state.mode)||plan(part,state)[0]
const pinsOf=q=>q[4]==='OSC'?[q[2],q[3],q[5],q[6]]:[q[2],q[3]]
const looks=()=>network(part,state)
const ready=()=>state.n===looks().wires.length&&valid(part,param(part,state.d))
const safetyLinks='<a target="_blank" rel="noopener" href="https://media.fluke.com/f8ca9de4-481a-4125-8a46-b2d9006f431f_original%20file.pdf#page=10">Đo dòng · Fluke ↗</a> <a target="_blank" rel="noopener" href="https://download.tek.com/document/51W_10640_1.pdf">Mass đầu dò · Tektronix ↗</a>'


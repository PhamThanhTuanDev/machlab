'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const fmt=(x,p=4)=>Number.isFinite(x)?Number(x.toFixed(p)).toLocaleString('vi-VN',{useGrouping:false,maximumFractionDigits:p}):'—'
function num(v,signed=false){
 const s=String(v??'').trim().replace(',','.').replace('−','-')
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s))return null
 let x=Number(s);return (signed||x>=0)&&Math.abs(x)<1e6?x:null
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
const parts=[
 {name:'Diode 1N4007',short:'1N4007',fig:1,v:6,kind:'si',page:19,x:2,y:5,tag:'Chỉnh lưu',orient:'Đầu có vạch bạc là K. Đặt K phía 0~, A phía điện trở.'},
 {name:'LED đỏ',short:'LED',fig:3,v:12,kind:'led',page:20,x:.5,y:5,tag:'Phát sáng',orient:'Chân dài A ở phía điện trở, cạnh phẳng K về 0~. D1 đi trước R, vạch bạc K của D1 hướng về R.'},
 {name:'Zener 4V7',short:'4V7',fig:5,v:12,kind:'z',page:20,x:1,y:5,tag:'Ổn áp',orient:'Đảo chiều so với Hình 2-1. Đầu có vạch đen là K, quay về điện trở. A về 0~.'}
]
const sig=part=>part.kind==='z'?1:-1
const defaultState=p=>({n:0,flip:false,flipD:false,sel:null,live:false,iso:false,msg:'',r:'1',rUnit:'kΩ',v:String(p.v),mode:'yt',a:'AC',b:'AC',x:p.x,y:p.y,kx:1,ky:1,dx:1,dy:-.5,ix:false,iy:false,zero:false,time:5})
const labs=parts.map(defaultState)
let page='lap',id=0,part=parts[0],state=labs[0],destroyBoard=null
const res=s=>{let x=num(s.r);return x==null?null:x*(s.rUnit==='Ω'?1:1000)}
function labels(){
 const k=(part.kind==='z')!==state.flip
 return {u:part.v+'~',o:'0~',ra:'R₁',rb:'R₂',a:k?'K':'A',b:k?'A':'K',da:state.flipD?'D1 · K':'D1 · A',dk:state.flipD?'D1 · A':'D1 · K'}
}
function tasks(){
 const led=part.kind==='led',last=part.kind==='z'?'A':'K',first=last==='K'?'A':'K'
 return [
 ...(led?[['u','da','Nguồn 12~ đến D1','Nối 12~ vào A của diode bảo vệ 1N4007.'],['dk','ra','D1 đến điện trở','Nối K của D1 đến R₁. Điểm này nằm sau D1.']]:[['u','ra','Nối nguồn đến R','Nối '+part.v+'~ đến đầu R₁ của điện trở 1 kΩ.']]),
 ['rb','a','Tạo nút VA','Nối R₂ đến '+first+' của '+part.short+'. Hai cọc này trở thành một nút chung gọi là VA.'],
 ['b','o','Khép vòng về 0~','Nối '+last+' của '+part.short+' đến 0~. Đây là đường về nguồn AC.'],
 ['ma','rb','Kẹp mass CH1','Kẹp mass dây CH1 vào R₂ tại VA. Phân biệt VA với cọc 0~.'],
 ['mb','a','Kẹp mass CH2','Kẹp mass CH2 vào cùng nút VA, tại đầu '+first+' vừa nối R₂. Hai mass chung điện thế.'],
 ['x','o','Đặt mũi CH1 · X','Đặt mũi vàng của CH1 vào 0~. Kênh A đo điện áp 0~ so với VA.'],
 ['y','ra','Đặt mũi CH2 · Y','Đặt mũi xanh của CH2 vào R₁'+(led?', sau D1. Không kẹp trực tiếp vào 12~.':', phía '+part.v+'~.')+' Kênh B đo áp trên R.']
 ]
}
function validParts(s=state){
 const r=res(s),v=num(s.v)
 return r>=1000&&r<=10000&&v>=1&&v<=part.v
}
function ready(){return state.n===tasks().length&&!state.flip&&!state.flipD&&validParts()}
const safeText='Chỉ dùng ngõ AC thấp áp cách ly, thả nổi đã được giảng viên xác nhận cho phép nối đất tại VA. Tắt nguồn trước khi đổi dây. Hai mass máy bàn thường nối chung và nối đất. Nếu 0~ đã nối đất hoặc chưa rõ, dừng và hỏi giảng viên. Không tháo tiếp địa máy, không nối điện lưới.'
const refSafe='<a target="_blank" rel="noopener" href="https://www.tek.com/en/documents/technical-brief/floating-oscilloscope-measurements-and-operator-protection">An toàn đầu dò · Tektronix ↗</a>'
// Mô hình tĩnh gần đúng. U, Vd và X,Y tính bằng V. I tính bằng mA.
// Mô phỏng nhiệt độ cố định, bỏ qua điện dung tiếp giáp, dòng rò và phục hồi ngược.
function solve(p,u,r){
 const z=p.kind==='z',led=p.kind==='led',sgn=sig(p)
 const vf=(kind,i)=>kind==='led'?.105*Math.log1p(i/2e-7)+.004*i:.051*Math.log1p(i/1e-5)+.002*i
 let lo=0,hi=Math.abs(u)*1000/r
 if(u<0&&!z)return {X:led?0:-u,Y:0,vd:led?0:u,i:0,u}
 const drop=i=>z&&u>=0?4.65*(1-Math.exp(-i/.09))+.01*i:vf(p.kind,i)+(led?vf('si',i):0)
 for(let j=0;j<44;j++){let m=(lo+hi)/2;if(drop(m)+m*r/1000>Math.abs(u))hi=m;else lo=m}
 const amps=Math.sign(u)*(lo+hi)/2,Y=amps*r/1000,X=-(u-Y-(led?vf('si',amps):0))
 return {X,Y,vd:sgn*X,i:-sgn*amps,u}
}
function sweep(p,s){
 if(!validParts(s))return []
 const peak=Math.SQRT2*num(s.v),r=res(s)
 return Array.from({length:961},(_,k)=>solve(p,peak*Math.sin(2*Math.PI*k/960),r))
}
function diagram(p){
 const z=p.kind==='z',led=p.kind==='led'
 let path='<path fill="none" stroke="#486079" stroke-width="2.3" d="M41 59V32H'+(led?'86':'184')+(led?' M109 32H184':'')+' l5 -8 10 16 10 -16 10 16 10 -16 10 16 5 -8H326V66 M326 90V125H41V94"/>'
 function diode(at,k){
  return '<g transform="'+at+'" fill="#16435d" stroke="#16435d" stroke-width="2.3"><path d="M0 -11L21 0 0 11Z"/><path fill="none" d="'+(k?'M26 -12H21V12H16':'M21 -13V13')+'"/></g>'
 }
 const t=(a,b,m,c='#214157')=>'<text x="'+a+'" y="'+b+'" fill="'+c+'" text-anchor="middle" font-size="14" font-weight="600">'+esc(m)+'</text>'
 path+='<circle cx="41" cy="77" r="18" stroke="#486079" fill="none" stroke-width="2"/><path d="M29 77q6 -16 12 0t12 0" stroke="#00816d" stroke-width="2" fill="none"/>'
 path+=diode(z?'translate(326 89)rotate(-90)':'translate(326 67)rotate(90)',z)
 if(led)path+=diode('translate(87 32)')+t(97,16,'D1')+'<path d="M341 73l14 -9m-7 0h7v6m-12 13l14 -9m-7 0h7v6" fill="none" stroke="#d34845" stroke-width="2"/>'
 for(const [x,y,l,c] of [[152,32,'Y','#1170ad'],[283,32,'VA','#213246'],[151,125,'X','#a46000']])path+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'"/>'+t(x,y===32?55:116,l,c)
 return svg(395,150,path+t(52,17,p.v+'~')+t(40,145,'0~')+t(215,15,'1 kΩ')+t(276,80,p.short)+t(311,62,z?'K':'A')+t(311,104,z?'A':'K'),'Mạch chuẩn Hình 2-'+p.fig)
}


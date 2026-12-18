'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const paths={
 play:'M8 5l12 7-12 7z',video:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2z M10 8l6 4-6 4z',
 lab:'M9 3h6M10 3v6L4 19q-1 2 1.5 2h13Q21 21 20 19L14 9V3M7 14h10',
 file:'M5 5q0-2 2-2h8l5 5v11q0 2-2 2H7q-2 0-2-2zM14 3v6h6M9 13h6M9 17h4',
 save:'M8 18H6a4 4 0 010-8 6 6 0 0112-1 4.5 4.5 0 010 9h-1M9 15l2 2 4-5',
 folder:'M3 5h7l2 3h9v11H3z',next:'M9 6l6 6-6 6',arrow:'M4 12h16m-7-7 7 7-7 7',down:'M6 9l6 6 6-6',
 clock:'M21 12a9 9 0 11-18 0 9 9 0 1118 0M12 7v6l3 1',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 check:'M4 12l5 5L20 6',x:'M6 6l12 12M6 18L18 6',info:'M21 12a9 9 0 11-18 0 9 9 0 1118 0M12 11v5M12 7v.5',
 export:'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4',import:'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 graph:'M3 20V4m0 16h18M5 15l5-7 4 5 6-9',wave:'M2 12h4V5h6v14h6v-7h4',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 resistor:'M2 12h4V8h12v8H6v-4m12 0h4M9 8v8m5-8v8',pot:'M4 12a8 8 0 1016 0 8 8 0 10-16 0M12 12l5-5M12 2V1M3 5l-1-1M21 5l1-1',
 meter:'M5 3h14v18H5zM8 7h8M15 13a3 3 0 11-6 0 3 3 0 116 0M9 18h.1m5 0h.1',copy:'M9 9h11v12H9zM5 16H3V3h11v2',step:'M5 6l9 6-9 6zM18 5v14',
 repeat:'M4 10a8 8 0 118 10M4 4v6h6',grid:'M3 4h18v16H3zM3 10h18M10 4v16',plus:'M12 4v16M4 12h16',edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
 bolt:'M14 2L4 14h7l-1 8 10-12h-7z',qr:'M5 5h14v14H5zM2 8h3M2 16h3M19 8h3M19 16h3M8 2v3M16 2v3M8 19v3M16 19v3M9 9h6v6H9z'
};
const ic=(n,s=19)=>'<svg class="icon" aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" fill="'+(n==='play'?'currentColor':'none')+'"><path d="'+paths[n]+'"/></svg>';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const seq=(name,n,m)=>Array.from({length:m-n+1},(_,i)=>name+(i+n));
const codeLists=[[], 'R1 R6 R11 R13 R18 R27 R31 R41 R50 R55 R60'.split(' '),'VR11 VR12 VR1 VR16 VR19 VR20 VR21 VR22 VR23 VR24 VR25'.split(' '),[...seq('C',21,44),...seq('C',601,606)],['L1','L2'],seq('D',1,8),['1','2','3','4'],['LK1A','LK2A','LK3A'],seq('DZ',1,6),[...seq('T',11,18),...seq('T',1,8)],['+5 V','−5 V','+12 V','−12 V','Chỉnh +','Chỉnh −','3 V~','6 V~','9 V~','12 V~','18 V~','24 V~']];
const unitSets={R:{'Ω':1,'kΩ':1e3,'MΩ':1e6},V:{mV:.001,V:1},T:{ns:1e-9,'µs':1e-6,ms:.001,s:1},F:{pF:1e-12,nF:1e-9,'µF':1e-6,mF:.001},L:{'µH':1e-6,mH:.001,H:1}};
const pad=v=>String(v).padStart(2,'0'),time=v=>pad(Math.floor(v/60))+':'+pad(Math.floor(v%60));
const fmt=(v,p=5)=>v==null||!Number.isFinite(v)?'—':(Math.abs(v)>0&&Math.abs(v)<Math.pow(10,-p)?v.toExponential(3).replace('.',','):v.toLocaleString('vi-VN',{useGrouping:false,maximumFractionDigits:p}));
function parseN(x,signed=false){
 const a=String(x??'').trim().replace('−','-').replace(',','.');
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(a))return null;
 const n=Number(a);return Number.isFinite(n)&&Math.abs(n)<=1e12&&(signed||n>=0)?n:null
}
function opt(list,val){return list.map(o=>{const [k,v]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(k)+'"'+(String(k)===String(val)?' selected':'')+'>'+esc(v)+'</option>'}).join('')}
const box=(a,b='',cl='')=>'<article class="card '+cl+'"><div class="cap">'+a+'</div>'+b+'</article>';
const src=(s,n='')=>'<span class="src '+n+'">'+s+'</span>';
const frac=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>';
const eq=(label,html)=>'<div class="equ"><small>'+label+'</small><div>'+mlMathSymbols(html)+'</div></div>';
const warn=s=>'<div class="callout">'+ic('info',17)+'<span>'+s+'</span></div>';
function toast(s){$('#notice').textContent=s;$('#notice').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('#notice').hidden=true,3200)}
function download(data,name,type='application/json'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const dbkey='machlab.v1.01',blank=()=>({date:today()})
function safeKV(obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).length>5000)throw Error('Sai cấu trúc')
 let d=Object.create(null)
 for(const [key,value] of Object.entries(obj)){
 if(!/^[a-zA-Z0-9_]{1,72}$/.test(key)||['__proto__','constructor','prototype'].includes(key)||typeof value!=='string'||value.length>5000)throw Error('Sai trường')
 d[key]=value
 }return d
}
function readLocal(k,fallback){try{return safeKV(JSON.parse(localStorage.getItem(k)))}catch{return fallback}}
let rec=readLocal(dbkey,blank()), sim=Object.create(null), prefs=readLocal(dbkey+'.video',{}),canSave=true;
function persist(){
 try{localStorage.setItem(dbkey,JSON.stringify(rec));localStorage.setItem(dbkey+'.video',JSON.stringify(prefs));canSave=true}catch{canSave=false}
 $('#state').innerHTML=ic(canSave?'save':'info',18)+(canSave?'Đã lưu trên máy':'Cần tải bản lưu')
}
const byId=(key,x=rec)=>x[key]??''
const unit=(key,def,x=rec)=>Object.hasOwn(unitSets.R,x[key+'U'])?x[key+'U']:def
function qty(db,key,def='kΩ',group='R',signed=false){
 const v=parseN(db[key],signed),factor=unitSets[group][db[key+'U']]??unitSets[group][def];return v==null?null:v*factor
}
function ctrl(db,k,label,def='',group='',tips='',type='num'){
 const v=byId(k,db),u=db[k+'U']??def
 return '<label class="field"><span>'+label+'</span><span class="feed"><input aria-label="'+esc(label.replace(/<[^>]+>/g,''))+'" autocomplete="off" '+(type==='num'?'inputmode="decimal" maxlength="20"':'maxlength="85" type="'+type+'"')+' data-k="'+k+'" value="'+esc(v)+'" placeholder="'+esc(tips)+'">'+(group?'<select aria-label="Đơn vị '+esc(label.replace(/<[^>]+>/g,''))+'" data-group="'+group+'" data-def="'+def+'" data-k="'+k+'U">'+opt(Object.keys(unitSets[group]),u)+'</select>':def?'<i>'+def+'</i>':'')+'</span></label>'
}
function selectField(db,key,label,list,def=''){return '<label class="field"><span>'+label+'</span><select data-k="'+key+'">'+opt(list,db[key]??def)+'</select></label>'}
function writeInput(el,db){
 const k=el.dataset.k;if(!k)return
 if(el.dataset.group){
 const set=unitSets[el.dataset.group],key=k.slice(0,-1),prev=set[db[k]]??set[el.dataset.def],n=parseN(db[key],true)
 if(n!==null){
 db[key]=Number((n*prev/set[el.value]).toPrecision(13)).toLocaleString('vi-VN',{maximumFractionDigits:18,useGrouping:false})
 const f=$('input[data-k="'+key+'"]');if(f)f.value=db[key]
 }
 }
 db[k]=el.value
 if(db===rec)persist()
}
function reading(db,k,def='kΩ',group='R',signed=false){
 const n=parseN(db[k],signed)
 if(n===null)return /^OL$/i.test((db[k]||'').trim())?'OL':'—'
 const u=Object.hasOwn(unitSets[group],db[k+'U'])?db[k+'U']:def
 return fmt(n,7)+' '+u
}
function ohmLabel(n){return n==null?'—':n>=1e6?fmt(n/1e6)+' MΩ':n>=1000?fmt(n/1000)+' kΩ':fmt(n)+' Ω'}
function errorPct(m,r){return r===null||r===0||m===null?null:100*Math.abs(m-r)/Math.abs(r)}
function pct(n){return n==null?'—':fmt(n,3)+'%'}
function resCalc(d,s){
 const n=qty(d,s+'n'),m=qty(d,s+'m'),tol=parseN(d[s+'tol'])
 return {n,m,tol,err:errorPct(m,n),lo:n&&tol!=null?n*(1-tol/100):null,hi:n&&tol!=null?n*(1+tol/100):null}
}
function scopeCalc(db,p){
 const x=parseN(db[p+'x']),y=parseN(db[p+'y']),sv=qty(db,p+'v','V','V'),st=qty(db,p+'t','ms','T')
 const probe=db[p+'gain']==='10'?10:1,T=x&&st?x*st:null,V=y&&sv?y*sv*probe:null
 return {x,y,sv,st,probe,T,V,f:T?1/T:null}
}
function scopeForm(db,p){
 return '<div class="fields">'+ctrl(db,p+'y','Chiều cao đỉnh–đỉnh','ô')+ctrl(db,p+'v','Volt / div','V','V')+ctrl(db,p+'x','Độ rộng một chu kỳ','ô')+ctrl(db,p+'t','Time / div','ms','T')+selectField(db,p+'gain','Hệ số cần nhân',[['1','×1 hoặc máy đã bù'],['10','×10 chưa bù']],'1')+'</div>'
}
paths.cap='M2 12h7M9 4v16M15 4v16M15 12h7M17 5h5M19.5 2.5v5'

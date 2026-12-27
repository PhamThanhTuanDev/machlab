'use strict'
// Kit DTCB của lớp, phần dùng cho mạch LM317: khối 3, 4, 5, 13 và đầu khối 16.
// Vị trí lấy theo ảnh chụp kit, đơn vị là điểm ảnh. x đi sang phải, z đi xuống khi chữ BO THUC HANH ở phía trên.
const KitMach=(()=>{
const parts=[],pins={},studs=[]
const pin=(id,label,x,z,color,net='')=>{pins[id]={id,label,x,z,color,net};return id}
const stud=(id,label,x,z,color,net,text,box)=>{pin(id,label,x,z,color,net);studs.push({id,x,z,text,box})}
function part(o){parts.push(o);return o}
// Linh kiện nằm giữa hai cụm chốt: u là cụm trên hoặc trái, l là cụm dưới hoặc phải.
function two(name,kind,value,text,at,[pu,pl],color,o={}){
 const [xu,zu,xl,zl]=at,say=p=>p==='1'?(zu===zl?'đầu trái':'đầu trên'):p==='2'?(zu===zl?'đầu phải':'đầu dưới'):'cực '+p
 pin(name+'.'+pu,name+' · '+say(pu),xu,zu,color);pin(name+'.'+pl,name+' · '+say(pl),xl,zl,color)
 return part({name,kind,value,text,a:name+'.'+pu,b:name+'.'+pl,x:(xu+xl)/2,z:(zu+zl)/2,dir:zu===zl?'h':'v',...o})
}
const RED='red',WHITE='white',BLUE='blue',YEL='yellow',BLACK='black',GREEN='green'
/* Khối 3 */
stud('AC24','24~',947,64,WHITE,'24~','24~');stud('AC18','18~',947,161,WHITE,'18~','18~');stud('AC15','15~',947,255,WHITE,'15~','15~')
stud('AC6','6~ · khối 3',148,170,WHITE,'6~','6~');stud('AC0','0~ · khối 3',148,299,WHITE,'0~','0~')
const v3=(x)=>[x,46,x,305]
two('D301','D',0,'1N4007',v3(294),['A','K'],RED)
two('DZ301','Z',4.7,'4V7',v3(441),['K','A'],RED)
two('R301','R',1000,'1K',v3(572),['1','2'],RED)
two('LED301','socket',0,'LED',v3(697),['K','A'],RED)
two('LED302','socket',0,'LED',v3(794),['A','K'],RED)
/* Khối 4 */
pin('D401.~1','D401 · chân ~ trên',150,499,WHITE);pin('D401.~2','D401 · chân ~ dưới',154,608,WHITE)
pin('D401.+','D401 · cực +',344,414,WHITE);pin('D401.−','D401 · cực −',357,702,WHITE)
part({name:'D401',kind:'bridge',text:'3A',x:245,z:545})
const v4=x=>[x,402,x,714]
two('C106','C',220e-6,'220 50V',v4(504),['+','−'],WHITE,{r:60,h:125})
two('C105','C',220e-6,'220 50V',v4(666),['+','−'],WHITE,{r:60,h:125})
two('C401','C',1000e-6,'1000 35V',v4(854),['+','−'],WHITE,{r:84,h:170})
two('C402','C',1000e-6,'1000 35V',v4(1072),['+','−'],WHITE,{r:84,h:170})
/* Khối 4, hàng dưới */
const h4=z=>[165,z,428,z]
two('R401','R',1000,'1K',h4(904),['1','2'],BLUE)
two('D102','D',0,'1N4007',h4(1004),['A','K'],BLUE)
two('D101','D',0,'1N4007',h4(1094),['A','K'],BLUE)
const w4=x=>[x,855,x,1098]
two('R402','R',1000,'1K',w4(538),['1','2'],BLUE)
two('R403','R',10000,'10K',w4(631),['1','2'],BLUE)
two('R404','R',10000,'10K',w4(729),['1','2'],BLUE)
two('C403','C',47e-6,'47',w4(816),['+','−'],BLUE,{r:29,h:80})
two('C404','C',470e-6,'470 35V',w4(940),['+','−'],BLUE,{r:58,h:120})
two('C405','C',470e-6,'470 35V',w4(1072),['+','−'],BLUE,{r:58,h:120})
stud('VP4','+Vdc · khối 4',1256,854,GREEN,'VP','+Vdc');stud('G4','GND · khối 4',1256,971,BLACK,'GND','GND');stud('VN4','−Vdc · khối 4',1256,1083,BLUE,'VN','-Vdc')
/* Khối 5 và chốt nguồn xoay chiều bên trái */
stud('AC6b','6~ · khối 4',191,1242,WHITE,'6~','6~');stud('SW0','SW0 · A',312,1242,RED,'SW0','SW0')
stud('AC0b','0~ · khối 5',191,1494,WHITE,'0~','0~');stud('SW1','SW1 · B',322,1494,RED,'SW1','SW1')
stud('AC12','12~ · khối 6',196,1606,WHITE,'12~','12~')
const w5=x=>[x,1234,x,1465]
two('D501','D',0,'1N4007',w5(466),['A','K'],YEL)
two('D502','D',0,'1N4007',w5(564),['K','A'],YEL)
two('DZ501','none',0,'4V7',w5(660),['K','A'],YEL)
two('DZ502','none',0,'4V7',w5(787),['A','K'],YEL)
two('R501','R',470,'470',w5(900),['1','2'],YEL)
two('LED501','none',0,'LED',w5(990),['A','K'],YEL)
two('C501','cer',10e-9,'103',w5(1082),['+','−'],YEL)
two('C502','C',10e-6,'10',w5(1167),['+','−'],YEL,{r:29,h:72})
stud('V5','+5V',1256,1234,RED,'5V','+5V');stud('G5','GND · khối 5',1256,1450,BLACK,'GND','GND')
/* Khối 13 */
stud('VP13','+Vdc · khối 13',1255,86,GREEN,'VP','+Vdc');stud('G13','GND · khối 13, bên trái',1252,466,BLACK,'GND','GND');stud('VN13','−Vdc · khối 13',1258,704,BLUE,'VN','-Vdc')
const hi=x=>[x,170,x,383],lo=x=>[x,472,x,704]
two('R1301','R',220,'220/1W',[1358,86,1358,383],['1','2'],YEL,{big:1,w:1})
two('R1303','none',0,'220/0.5W',lo(1358),['1','2'],YEL)
two('R1304','none',0,'220/0.5W',lo(1486),['1','2'],YEL)
two('R1305','R',1000,'1K',lo(1617),['1','2'],YEL)
two('DZ1301','Z',4.7,'4V7',lo(1717),['K','A'],YEL)
two('DZ1302','none',0,'4V7',lo(1855),['K','A'],YEL)
two('C1301','C',1e-7,'.1',hi(1450),['+','−'],YEL,{r:29,h:80,lean:.3})
two('C1302','C',1e-7,'.1',hi(1792),['+','−'],YEL,{r:29,h:80,lean:.3})
two('C1303','C',1e-7,'.1',hi(1874),['−','+'],YEL,{r:29,h:80,lean:.3})
two('C1304','C',1e-7,'.1',hi(2291),['−','+'],YEL,{r:29,h:80,lean:-.25})
two('C1305','C',1e-7,'.1',hi(2811),['+','−'],YEL,{r:29,h:80,lean:.1})
two('C1306','C',10e-6,'10',lo(2814),['+','−'],YEL,{r:29,h:80})
two('R1306','R',4700,'4K7',lo(2477),['1','2'],YEL)
two('R1307','R',2200,'2K2',lo(2558),['1','2'],YEL)
two('R1308','R',10000,'10K',lo(2643),['1','2'],YEL)
two('R1309','R',220,'220',lo(2730),['1','2'],YEL)
two('R1302','R',220,'220',hi(2640),['1','2'],YEL)
two('D1301','D',0,'1N4007',hi(2727),['K','A'],YEL)
const color={VI:BLUE,VO:WHITE,GND:BLACK,ADJ:RED}
function ic(name,model,xs,labels,legs,order){
 labels.forEach((l,i)=>pin(name+'.'+l,name+' · '+l,xs[i],383,color[l],l==='GND'?'GND':''))
 part({name,kind:'ic',text:model,x:legs[1],z:230,legs,labels,order})
}
ic('IC1301','7805',[1533,1617,1705],['VI','GND','VO'],[1558,1614,1670],['VI','GND','VO'])
ic('IC1302','7905',[1955,2037,2121],['GND','VI','VO'],[1980,2035,2090],['GND','VI','VO'])
ic('IC1303','317',[2383,2471,2555],['VO','ADJ','VI'],[2410,2467,2524],['ADJ','VO','VI'])
ic('IC1304','337',[2893,2977,3061],['ADJ','VI','VO'],[2920,2977,3034],['ADJ','VI','VO'])
function bjt(name,model,x){
 pin(name+'.B',name+' · B',x-60,590,YEL);pin(name+'.E',name+' · E',x+50,704,YEL);pin(name+'.C',name+' · C',x+50,472,YEL)
 part({name,kind:'bjt',text:model,x,z:590})
}
bjt('Q1301','C1815',2012);bjt('Q1302','D468',2306)
stud('G13b','GND · khối 13, bên phải',2211,472,BLACK,'GND','GND')
function pot(name,text,xs,z,kx,kz,color,cap){
 xs.forEach((x,i)=>pin(name+'.'+(i+1),name+' · chân '+(i+1),x,z,color))
 part({name,kind:'pot',value:10000,text,x:kx,z:kz,xs,pz:z,cap})
}
pot('VR1301','10K',[2899,2980,3061],504,2982,712,YEL,'nut')
/* Khối 16 */
two('R1601','R',100,'100',[3160,161,3160,393],['1','2'],RED)
two('R1602','R',100000,'100K',[3243,161,3243,393],['1','2'],RED)
two('R1603','R',1000,'1K',[3326,161,3326,393],['1','2'],RED)
pot('VR1601','10K',[3160,3243,3326],499,3245,716,RED,'blue')

const byName=Object.fromEntries(parts.map(p=>[p.name,p]))
/* Nút điện. Dây và các chốt cùng tên nối thành một điểm. */
function nets(wires){
 const up={},root=k=>{while(up[k]!==undefined)k=up[k];return k},join=(a,b)=>{a=root(a);b=root(b);if(a!==b)up[a]=b}
 for(const p of Object.values(pins))if(p.net)join(p.id,'@'+p.net)
 for(const [a,b] of wires)join(a,b)
 return root
}
const T=.02,N=100,DT=T/N,VT=.02585
const soft=(x,w)=>x/w>40?x:x/w<-40?0:w*Math.log1p(Math.exp(x/w))
// LM317 theo hành vi: giữ 1,25 V giữa VO và ADJ khi VI cao hơn VO đủ mức dự trữ.
function reg(vi,va,vo){
 const room=4*soft(vi-vo-1.55,.05),want=Math.min(1.5,20*soft(1.25-(vo-va),.003)),on=1-Math.exp(-room/.001)
 return [want*room/(want+room+1e-12)+.0035*on,5e-5*on]
}
function solveLin(A,b,n){
 for(let c=0;c<n;c++){
  let p=c
  for(let r=c+1;r<n;r++)if(Math.abs(A[r*n+c])>Math.abs(A[p*n+c]))p=r
  if(p!==c){for(let k=c;k<n;k++){const t=A[c*n+k];A[c*n+k]=A[p*n+k];A[p*n+k]=t}const t=b[c];b[c]=b[p];b[p]=t}
  const d=A[c*n+c]||1e-15
  for(let r=c+1;r<n;r++){
   const f=A[r*n+c]/d;if(!f)continue
   for(let k=c;k<n;k++)A[r*n+k]-=f*A[c*n+k]
   b[r]-=f*b[c]
  }
 }
 for(let r=n-1;r>=0;r--){let s=b[r];for(let k=r+1;k<n;k++)s-=A[r*n+k]*b[k];b[r]=s/(A[r*n+r]||1e-15)}
 return b
}
const DIODE={is:7.03e-9,n:1.808,rs:.04},ZENER={is:1e-9,n:1.8,rs:2}
/* Gom các phần tử có dính tới dây đã nối. probe là hai chốt mà que đang chạm khi đo nguội. */
function circuit(st,extra=[]){
 const root=nets(st.wires),used=new Set(),index={},names=[]
 for(const [a,b] of st.wires){used.add(root(a));used.add(root(b))}
 for(const k of extra)used.add(root(k))
 const node=k=>{const r=root(k);if(r===root('@GND'))return -1;if(index[r]===undefined){index[r]=names.length;names.push(r)}return index[r]}
 const live=(...k)=>k.some(x=>used.has(root(x)))
 const R=[],C=[],D=[],W=[];let I=null
 for(const p of parts){
  if(p.a&&!live(p.a,p.b))continue
  if(p.kind==='R')R.push({n:p.name,a:node(p.a),b:node(p.b),r:p.value,w:p.w||.25})
  else if(p.kind==='C'||p.kind==='cer'){const plus=p.a.endsWith('+');C.push({n:p.name,a:node(plus?p.a:p.b),b:node(plus?p.b:p.a),c:p.value,polar:p.kind==='C'})}
  else if(p.kind==='D'||p.kind==='Z'){const an=p.a.endsWith('.A')?p.a:p.b,ca=an===p.a?p.b:p.a;D.push({n:p.name,a:node(an),b:node(ca),z:p.kind==='Z'?p.value:0,...(p.kind==='Z'?ZENER:DIODE)})}
  else if(p.kind==='bridge'&&live('D401.~1','D401.~2','D401.+','D401.−')){
   const [x,y,u,v]=['D401.~1','D401.~2','D401.+','D401.−'].map(node)
   for(const [a,b] of [[x,u],[y,u],[v,x],[v,y]])D.push({n:'D401',a,b,z:0,...DIODE})
  }else if(p.kind==='pot'&&live(...[1,2,3].map(i=>p.name+'.'+i))){
   const [a,w,b]=[1,2,3].map(i=>node(p.name+'.'+i)),x=p.name==='VR1301'||p.name==='VR1601'?st.vr:0
   // Núm hiện điện trở giữa chân 2 và chân 3.
   R.push({n:p.name,a,b:w,r:Math.max(.5,p.value-x),w:.25},{n:p.name,a:w,b,r:Math.max(.5,x),w:.25})
  }
 }
 if(st.plug&&live('IC1303.VI','IC1303.ADJ','IC1303.VO'))I=['IC1303.VI','IC1303.ADJ','IC1303.VO'].map(node)
 for(const [k,v] of [['12~',12],['6~',6],['15~',15],['18~',18],['24~',24]])if(used.has(root('@'+k)))W.push({n:k,a:node('@'+k),b:node('@0~'),rms:v,r:.6})
 if(used.has(root('@5V')))W.push({n:'+5V',a:node('@5V'),b:-1,dc:5,r:.1})
 return {root,node,names,index,R,C,D,W,I,n:names.length}
}
// Dòng qua diode có điện trở nối tiếp rs, giải nghiệm trong theo dòng rồi trả về dòng và độ dốc.
function junction(d,v){
 const nvt=d.n*VT
 if(v<=0){const e=Math.exp(v/nvt);return [d.is*(e-1),d.is*e/nvt+1e-10]}
 let u=Math.min(v,.75+Math.log1p(v)*.03)
 for(let k=0;k<30;k++){
  const e=Math.exp(u/nvt),f=u+d.rs*d.is*(e-1)-v,s=f/(1+d.rs*d.is*e/nvt)
  u-=s;if(Math.abs(s)<1e-10)break
 }
 const e=Math.exp(u/nvt),y=d.is*e/nvt
 return [d.is*(e-1),y/(1+d.rs*y)+1e-10]
}
function step(q,V,prev,src,dt,test){
 const n=q.n,A=new Float64Array(n*n),b=new Float64Array(n),at=(X,k)=>k<0?0:X[k]
 const g=(a,c,y)=>{if(a>=0)A[a*n+a]+=y;if(c>=0)A[c*n+c]+=y;if(a>=0&&c>=0){A[a*n+c]-=y;A[c*n+a]-=y}}
 const inj=(a,c,i)=>{if(a>=0)b[a]-=i;if(c>=0)b[c]+=i}
 let X=V
 for(let it=0;it<60;it++){
  A.fill(0);b.fill(0)
  for(let k=0;k<n;k++)A[k*n+k]=1e-9
  for(const r of q.R)g(r.a,r.b,1/r.r)
  for(const w of q.W){g(w.a,w.b,1/w.r);const e=src?w.dc??w.rms*Math.SQRT2*src():0;inj(w.a,w.b,-e/w.r)}
  if(dt)for(const c of q.C){const y=c.c/dt,v=at(prev,c.a)-at(prev,c.b);g(c.a,c.b,y);inj(c.a,c.b,-y*v)}
  if(test){g(test.a,test.b,1/test.r);inj(test.a,test.b,-test.v/test.r)}
  for(const d of q.D){
   const v=at(X,d.a)-at(X,d.b)
   let [i,y]=junction(d,v)
   if(d.z){const x=-v-d.z,z=soft(x,.02)*.2,dz=.2/(1+Math.exp(-Math.max(-300,Math.min(300,x/.02))));i-=z;y+=dz}
   g(d.a,d.b,y);inj(d.a,d.b,i-y*v)
  }
  if(q.I&&src){
   const [a,c,o]=q.I,v=[at(X,a),at(X,c),at(X,o)],f=reg(...v),h=1e-5
   const J=[0,1,2].map(j=>{const w=[...v];w[j]+=h;const e=reg(...w);return [(e[0]-f[0])/h,(e[1]-f[1])/h]})
   // Dòng f0 đi từ VI ra VO, dòng f1 rất nhỏ ra chân ADJ.
   const add=(from,to,m)=>{let c0=f[m];for(let j=0;j<3;j++){const y=J[j][m],k=[a,c,o][j];c0-=y*v[j];if(k>=0){if(from>=0)A[from*n+k]+=y;if(to>=0)A[to*n+k]-=y}}inj(from,to,c0)}
   add(a,o,0);add(a,c,1)
  }
  const Y=solveLin(A.slice(),b.slice(),n)
  let far=0
  for(let k=0;k<n;k++){const d=Y[k]-X[k];far=Math.max(far,Math.abs(d))}
  const lim=Math.min(it>6&&far>3?3/far:1,it>40?.25:it>18?.5:1)
  if(lim<1){const Z=new Float64Array(n);for(let k=0;k<n;k++)Z[k]=X[k]+(Y[k]-X[k])*lim;X=Z}else X=Y
  if(far<2e-5&&it>0)return X
 }
 q.bad=(q.bad||0)+1
 return X
}
function simulate(st,start){
 const q=circuit(st,st.tips||[]),at=(X,k)=>k<0?0:X[k]
 if(!q.n)return {q,names:[],end:[],wave:[],cycles:0,between:(a,b)=>q.root(a)===q.root(b)?[0]:null,watts:[],coil:[],caps:[],heat:0}
 let V=new Float64Array(q.n)
 if(start?.names?.join()===q.names.join())V=Float64Array.from(start.end)
 let wave=[],old=null,cyc=0,still=0
 for(;cyc<90;cyc++){
  wave=[]
  for(let k=1;k<=N;k++){const s=Math.sin(2*Math.PI*k/N);V=step(q,V,V,()=>s,DT);wave.push(V)}
  const m=V.map((_,j)=>wave.reduce((a,w)=>a+w[j],0)/N)
  if(old&&m.every((x,j)=>Math.abs(x-old[j])<4e-4)){if(++still>1)break}else still=0
  old=m
 }
 const num=k=>{const r=q.root(k);return r===q.root('@GND')?-1:q.index[r]}
 const between=(a,b)=>{const x=num(a),y=num(b);if(x===undefined||y===undefined)return a&&q.root(a)===q.root(b)?wave.map(()=>0):null;return wave.map(w=>at(w,x)-at(w,y))}
 const avg=f=>wave.reduce((s,w)=>s+f(w),0)/N
 const watts=q.R.map(r=>({n:r.n,p:avg(w=>(at(w,r.a)-at(w,r.b))**2/r.r),max:r.w}))
 const coil=q.W.map((s,i)=>({n:s.n,i:Math.sqrt(wave.reduce((t,w,k)=>{const e=s.dc??s.rms*Math.SQRT2*Math.sin(2*Math.PI*(k+1)/N);return t+((e-(at(w,s.a)-at(w,s.b)))/s.r)**2},0)/N)}))
 const caps=q.C.filter(c=>c.polar).map(c=>({n:c.n,v:Math.min(...wave.map(w=>at(w,c.a)-at(w,c.b)))}))
 const heat=q.I?avg(w=>{const v=q.I.map(k=>at(w,k)),f=reg(...v);return f[0]*(v[0]-v[2])}):0
 return {q,names:q.names,end:V,wave,cycles:cyc,between,watts,coil,caps,heat}
}
const read=w=>{if(!w)return null;const v=w.reduce((a,x)=>a+x,0)/w.length;return {v,ac:Math.sqrt(w.reduce((a,x)=>a+(x-v)**2,0)/w.length),pp:Math.max(...w)-Math.min(...w),min:Math.min(...w),max:Math.max(...w)}}
/* Đo nguội khi nguồn tắt: điện trở và tiếp giáp giữa hai que. */
function ohm(st,red,black){
 const run=(v,r)=>{
  const q=circuit(st,[red,black]),a=q.node(red),b=q.node(black)
  q.n=q.names.length
  if(a===b)return {v:0,i:v/r}
  let V=new Float64Array(q.n);for(let k=1;k<=8;k++)V=step(q,V,V,null,0,{a,b,v:v*k/8,r})
  const d=(a<0?0:V[a])-(b<0?0:V[b]);return {v:d,i:(v-d)/r}
 }
 const x=run(.4,1000),y=run(2.8,2100),r=x.i>1e-9?x.v/x.i:null
 return {r:r!=null&&r<4e7?Math.max(0,r):null,vf:y.v<2.5?y.v:null}
}
/* Chấm mạch theo Hình 12-12. Linh kiện cùng trị số được dùng thay nhau. */
const LOADS={R1308:'10 kΩ',R1306:'4,7 kΩ',R1305:'1 kΩ',R1601:'100 Ω'}
const SMALL=['C1301','C1302','C1303','C1304','C1305']
function check(st){
 const r=nets(st.wires),G=r('@GND'),eq=(a,b)=>r(a)===r(b),list=[],say=(ok,text,why)=>list.push({ok:!!ok,text,why:ok?'':why})
 const V=r('D401.+'),X=r('IC1303.VO'),J=r('IC1303.ADJ'),wired=k=>st.wires.some(w=>w.includes(k))
 const pair=(p,a,b)=>r(p.a)===a&&r(p.b)===b||r(p.a)===b&&r(p.b)===a
 const plus=p=>p.a.endsWith('+')?[r(p.a),r(p.b)]:[r(p.b),r(p.a)]
 const ac=[r('D401.~1'),r('D401.~2')],t12=r('@12~'),t0=r('@0~')
 const acOk=ac.includes(t12)&&ac.includes(t0)&&t12!==t0
 say(st.plug,'Cắm LM317 vào đế IC1303','Đế IC1303 đang trống.')
 say(acOk,'12~ và 0~ vào hai chân ~ của cầu D401',t12===t0?'12~ và 0~ đang bị chập vào nhau.':ac.includes(r('@6~'))?'Bạn đang lấy 6~. Mạch này cần 12~.':'Mỗi chân ~ nhận một dây, một từ 12~, một từ 0~.')
 say(r('D401.−')===G&&V!==G,'Cực − của cầu về GND',V===G?'Cực + của cầu đang chạm GND.':'Nối cực − của D401 với một chốt GND.')
 const big=['C401','C402'].map(k=>byName[k]),bigOk=big.some(p=>plus(p)[0]===V&&plus(p)[1]===r('D401.−'))
 say(bigOk&&V!==G,'Tụ lọc 1000 µF đúng cực',V===G?'Cực + của cầu đang chạm GND nên tụ bị nối tắt.':big.some(p=>plus(p)[1]===V&&wired(p.name+'.−'))?'Tụ đang ngược cực. Đảo hai dây ở tụ.':'Dùng C401 hoặc C402. Cực + về + của cầu, cực − về − của cầu.')
 const small=(hi)=>SMALL.map(k=>byName[k]).some(p=>plus(p)[0]===hi&&plus(p)[1]===G)
 say(V!==G&&small(V),'Tụ .1 ở ngõ vào','Tụ .1 nối từ VI xuống GND, cực + ở phía VI.')
 say(r('IC1303.VI')===V&&V!==G,'Cực + của cầu vào chân VI','Nối đường + sau tụ lọc vào VI của IC1303.')
 const r220=['R1301','R1302','R1309'].map(k=>byName[k]),up=r220.find(p=>X!==J&&pair(p,X,J))
 say(up,'R67 = 220 Ω từ VO tới ADJ',X===J?'VO và ADJ đang chập nhau.':'Dùng R1302. Một đầu ở VO, một đầu ở ADJ.')
 const vr=['VR1301','VR1601'].map(n=>[1,2,3].map(i=>r(n+'.'+i)))
 const varies=(a,b)=>a!==b&&vr.some(([p,w,q])=>[p,w,q].includes(a)&&[p,w,q].includes(b)&&(w===a||w===b)&&!(p===a&&q===a||p===b&&q===b))
 const down=r220.find(p=>p!==up&&[[r(p.a),r(p.b)],[r(p.b),r(p.a)]].some(([a,b])=>a!==b&&(a===J&&b!==G&&varies(b,G)||b===G&&a!==J&&varies(J,a))))
 say(down&&J!==G,'R68 = 220 Ω nối tiếp biến trở, từ ADJ về GND',J===G?'ADJ đang chạm GND.':r220.some(p=>p!==up&&pair(p,J,G))?'R68 đang xuống thẳng GND, chưa qua biến trở.':vr.some(([p,w,q])=>[p,q].includes(J)&&[p,q].includes(G)&&w!==J&&w!==G)?'Chân 2 của biến trở đang hở nên vặn núm không đổi điện trở.':'R1309 từ ADJ sang biến trở. Chân 2 nối chung với chân 1, chân 3 về GND.')
 say(X!==G&&small(X),'Tụ .1 ở ngõ ra','Tụ .1 nối từ VO xuống GND, cực + ở phía VO.')
 const load=['R1308','R1306','R1305','R1601','R301','R401','R402','R1603','R403','R404'].find(k=>X!==G&&pair(byName[k],X,G))
 say(load,'Điện trở tải từ VO về GND',X===G?'VO đang chạm GND.':'Giáo trình dùng tải 1 kΩ cho lượt chỉnh biến trở.')
 if([...['@12~','@6~','@0~','@15~','@18~','@24~']].some(k=>r(k)===G))list.push({ok:false,text:'Đầu xoay chiều tách khỏi GND',why:'Một chốt ~ đang chạm GND. Trong mạch cầu, 0~ không phải là mass, chạm vào sẽ chập một diode của cầu.'})
 if(X===V&&X!==G&&wired('IC1303.VO')&&wired('D401.+'))list.push({ok:false,text:'VI và VO tách nhau',why:'VI và VO đang chung một điểm nên IC bị bỏ qua.'})
 return {list,ok:list.every(x=>x.ok),load:load&&byName[load],bigOk,r}
}
/* Trình tự nối theo sơ đồ, từ nguồn tới tải. */
function guide(load='R1305'){
 return [
  ['AC12','D401.~1','12~ vào cầu. Chốt 12~ ở khối 3 của kit trong ảnh bị thiếu nên lấy ở khối 6. Kit của bạn còn chốt này ở khối 3 thì dùng ngay.'],
  ['AC0','D401.~2','0~ vào chân ~ còn lại. Hai dây này đổi chỗ cho nhau được.'],
  ['D401.−','G13','Cực − của cầu là mass của mạch.'],
  ['D401.+','C401.+','Đường + sau cầu tới tụ lọc 1000 µF.'],
  ['C401.−','D401.−','Cực − của tụ về cực − của cầu.'],
  ['C401.+','C1301.+','Đường + sang tụ .1 ở ngõ vào.'],
  ['C1301.−','G13','Đầu còn lại của tụ .1 về GND.'],
  ['C1301.+','IC1303.VI','Cấp nguồn cho chân VI của LM317.'],
  ['IC1303.VO','R1302.2','R1302 đóng vai R67, đầu thứ nhất ở VO.'],
  ['R1302.1','IC1303.ADJ','Đầu thứ hai của R67 ở ADJ.'],
  ['IC1303.ADJ','R1309.1','R1309 đóng vai R68, nối từ ADJ.'],
  ['R1309.2','VR1301.1','R68 nối tiếp sang biến trở.'],
  ['VR1301.1','VR1301.2','Nối chung chân 1 và con chạy 2.'],
  ['VR1301.3','G13b','Chân 3 của biến trở về GND.'],
  ['IC1303.VO','C1304.+','Tụ .1 ở ngõ ra, cực + ở VO.'],
  ['C1304.−','G13b','Đầu còn lại của tụ về GND.'],
  ['IC1303.VO',load+'.1','VO tới điện trở tải '+LOADS[load]+'.'],
  [load+'.2','G13b','Đầu còn lại của tải về GND.']
 ]
}
return {parts,pins,studs,byName,nets,simulate,read,ohm,check,guide,LOADS}
})()
if(typeof module!=='undefined')module.exports=KitMach

'use strict'
// Tính mạch theo thời gian cho dây đang nối trên kit: điện trở, tụ, diode, transistor, op-amp, IC ổn áp, IC555 và IC số.
const KitMach=(()=>{
const {parts,pins,byName}=typeof KitBoard==='undefined'?require('./board.js'):KitBoard
/* Nút điện. Dây và các chốt cùng tên nối thành một điểm. */
function nets(st){
 const up={},root=k=>{while(up[k]!==undefined)k=up[k];return k},join=(a,b)=>{a=root(a);b=root(b);if(a!==b)up[a]=b}
 for(const p of Object.values(pins))if(p.net)join(p.id,'@'+p.net)
 st.wires.forEach((w,i)=>{if(i!==st.open)join(w[0],w[1])})
 // Hai kẹp mass của máy hiện sóng nối chung bên trong máy.
 if(st.osc?.[1]&&st.osc[3])join(st.osc[1],st.osc[3])
 return root
}
const VT=.02585
const soft=(x,w)=>x/w>40?x:x/w<-40?0:w*Math.log1p(Math.exp(x/w))
// IC ổn áp theo hành vi: giữ điện áp ref giữa VO và chân chuẩn khi VI cao hơn VO đủ mức dự trữ.
const REG={317:{ref:1.25,line:5.6e-5,drop:1.55,iq:5e-5,pins:['VI','ADJ','VO']},7805:{ref:5,drop:1.7,iq:4e-3,pins:['VI','GND','VO']},7905:{ref:5,drop:1.7,iq:2e-3,neg:1,pins:['VI','GND','VO']},337:{ref:1.25,drop:1.55,iq:6e-5,neg:1,pins:['VI','ADJ','VO']}}
// line: áp chuẩn tăng theo áp rơi VI−VO, chọn để LM317 nén gợn khoảng 65 dB ở ngõ ra 10 V như bảng dữ liệu.
function reg(m,vi,va,vo){
 if(m.neg)[vi,va,vo]=[-vi,-va,-vo]
 const room=4*soft(vi-vo-m.drop,.05),want=Math.min(1.5,20*soft(m.ref*(1+(m.line||0)*Math.max(0,vi-vo))-(vo-va),.003)),on=1-Math.exp(-room/.001),live=1-Math.exp(-soft(vi-va-1,.1)/.5),s=m.neg?-1:1
 return [s*(want*room/(want+room+1e-12)+(m.ref<2?.0035*on:0)),s*m.iq*(m.ref<2?on:live)]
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
const DIODE={is:7.03e-9,n:1.808,rs:.04},ZENER={is:1e-9,n:1.8,rs:2},LED={is:2.5e-19,n:1.9,rs:4},IRED={is:1e-13,n:1.7,rs:3},NPN={is:2e-14}
const GATES={7400:(a,b)=>!(a&&b),7408:(a,b)=>a&&b,7432:(a,b)=>a||b}
const MAINS={'12~':12,'6~':6,'15~':15,'18~':18,'24~':24},RAILS={'5V':5,'+12V':12,'−12V':-12,'−5V':-5}
/* Gom các phần tử có dính tới dây đã nối. extra là các chốt mà que đang chạm. */
function circuit(st,extra=[],on=true){
 const root=nets(st),used=new Set(),index={},names=[],def=st.def||{}
 st.wires.forEach(([a,b])=>{used.add(root(a));used.add(root(b))})
 for(const k of extra)if(k)used.add(root(k))
 const node=k=>{const r=root(k);if(r===root('@GND'))return -1;if(index[r]===undefined){index[r]=names.length;names.push(r)}return index[r]}
 const live=(...k)=>k.some(x=>used.has(root(x)))
 const q={root,node,names,index,R:[],C:[],D:[],W:[],Q:[],I:[],O:[],G:[],S:[],N:[],coil:null}
 for(const p of parts){
  const P=k=>p.name+'.'+k,ends=p.a&&p.b
  if(ends&&!live(p.a,p.b))continue
  if(p.plug&&!st.plug[p.name])continue
  const an=ends?(p.a.endsWith('.A')?p.a:p.b):'',ca=ends?(an===p.a?p.b:p.a):''
  if(p.kind==='R')q.R.push({n:p.name,a:node(p.a),b:node(p.b),r:p.value,w:p.w||.25})
  else if(p.kind==='cds'){const l=def.ldr||[700,33000];q.R.push({n:p.name,a:node(p.a),b:node(p.b),r:l[st.dark?1:0],w:.1})}
  else if(p.kind==='C'||p.kind==='cer'){const plus=p.a.endsWith('+');q.C.push({n:p.name,a:node(plus?p.a:p.b),b:node(plus?p.b:p.a),c:p.value,polar:p.kind==='C'})}
  else if(p.kind==='D'||p.kind==='Z')q.D.push({n:p.name,a:node(an),b:node(ca),z:p.kind==='Z'?p.value:0,...(p.kind==='Z'?ZENER:DIODE)})
  else if(p.kind==='socket'||p.kind==='ir')q.D.push({n:p.name,a:node(an),b:node(ca),z:0,led:1,...(p.kind==='ir'?IRED:LED)})
  else if(p.kind==='led72'){const m=names.length;names.push('LED7~m');q.R.push({n:'R72',a:node(an),b:m,r:p.value,w:.25});q.D.push({n:'LED7',a:m,b:node(ca),z:0,led:1,...LED})}
  else if(p.kind==='ld'&&live(p.a)){const m=names.length;names.push(p.name+'~m');q.R.push({n:p.name,a:node(p.a),b:m,r:1000,w:.25});q.D.push({n:p.name,a:m,b:-1,z:0,led:1,...LED})}
  else if(p.kind==='bridge'&&live(...['~1','~2','+','−'].map(P))){
   const [x,y,u,v]=['~1','~2','+','−'].map(k=>node(P(k)))
   for(const [a,b,k] of [[x,u,1],[y,u,2],[v,x,3],[v,y,4]])q.D.push({n:p.name,a,b,z:0,...DIODE})
  }else if(p.kind==='pot'&&!p.vdc&&live(...[1,2,3].map(P))){
   const [a,w,b]=[1,2,3].map(i=>node(P(i))),x=st.knob[p.name]??p.value/2
   // Núm hiện điện trở giữa chân 2 và chân 3.
   q.R.push({n:p.name,a,b:w,r:Math.max(.5,p.value-x),w:.25},{n:p.name,a:w,b,r:Math.max(.5,x),w:.25})
  }else if(p.kind==='bjt'&&live(P('B'),P('C'),P('E')))q.Q.push({n:p.name,b:node(P('B')),c:node(P('C')),e:node(P('E')),f:def.beta||150,r:1,is:NPN.is,v:[0,0]})
  else if(p.kind==='ic'&&REG[p.text]&&live(...REG[p.text].pins.map(P)))q.I.push({n:p.name,m:REG[p.text],k:REG[p.text].pins.map(k=>node(P(k)))})
  else if(p.kind==='relay'&&live('RL.1','RL.2')){q.coil={a:node('RL.1'),b:node('RL.2')};q.R.push({n:'RELAY',...q.coil,r:320,w:1})}
  else if(p.kind==='btn'&&!p.virtual&&st.press===p.name&&live(P(1),P(2)))q.R.push({n:p.name,a:node(P(1)),b:node(P(2)),r:.1,w:9})
  else if(p.kind==='dip'&&on){
   if(p.model==='741'&&live(P('V+'),P('V−'),P('Vo')))q.O.push({n:p.name,p:node(P('V+')),m:node(P('V−')),o:node(P('Vo')),s:st.mem[p.name]||'hi'})
   else if(GATES[p.model])for(let i=0;i<4;i++){const k=['A','B','Y'].map(c=>P(c+i));if(live(...k))q.G.push({n:P('Y'+i),f:GATES[p.model],in:[node(k[0]),node(k[1])],o:node(k[2]),s:st.mem[P('Y'+i)]??false})}
   else if(p.model==='7414')for(let i=0;i<6;i++){const k=['A','Y'].map(c=>P(c+i));if(live(...k))q.G.push({n:P('Y'+i),f:a=>!a,in:[node(k[0])],o:node(k[1]),hyst:1,s:st.mem[P('Y'+i)]??false})}
   else if(p.model==='555'&&live(...['DIS','TRIG','THR','OUT','RST'].map(P)))q.S.push({n:p.name,...Object.fromEntries(['DIS','TRIG','THR','OUT','RST'].map(k=>[k,node(P(k))])),s:st.mem[p.name]??false})
   else if(p.model==='7490'&&live(...['CP0','CP1','R01','R02','R91','R92','Q0','Q1','Q2','Q3'].map(P)))q.N.push({n:p.name,in:['CP0','CP1','R01','R02','R91','R92'].map(k=>node(P(k))),out:[0,1,2,3].map(i=>node(P('Q'+i))),s:{a:0,b:0,ck:[0,0],...st.mem[p.name]}})
  }
 }
 const has=k=>used.has(root('@'+k)),src=(n,o)=>q.W.push({n,b:-1,...o})
 if(on){
  for(const k in MAINS)if(has(k))src(k,{a:node('@'+k),b:node('@0~'),rms:MAINS[k],r:.6})
  for(const k in RAILS)if(has(k))src(k,{a:node('@'+k),dc:RAILS[k],r:.1})
  if(has('VP'))src('+Vdc',{a:node('@VP'),dc:st.vdc,r:.1})
  if(has('VN'))src('−Vdc',{a:node('@VN'),dc:-st.vdc,r:.1})
  if(has('SW0'))src('SW0',{a:node('@SW0'),dc:st.sw[0]?5:0,r:5,sig:1})
  if(has('SW1'))src('SW1',{a:node('@SW1'),dc:st.sw[1]?5:0,r:5,sig:1})
  if(has('MONO'))src('MONO',{a:node('@MONO'),dc:st.pulse?5:0,r:20,sig:1})
  if((has('GEN')||has('GENG'))&&st.gen)src('Máy phát',{a:node('@GEN'),b:node('@GENG'),gen:st.gen,r:50,sig:1})
 }
 // Đồng hồ ở thang dòng gần như một đoạn dây: 1 Ω giữa hai que.
 if(st.amm&&st.tips[0]&&st.tips[1]&&on)q.R.push({n:'DMM',a:node(st.tips[0]),b:node(st.tips[1]),r:1,w:99})
 q.n=names.length
 return q
}
// Dòng qua diode có điện trở nối tiếp rs, giải nghiệm trong theo dòng rồi trả về dòng và độ dốc.
function junction(d,v){
 const nvt=d.n*VT
 if(v<=0){const e=Math.exp(v/nvt);return [d.is*(e-1),d.is*e/nvt+1e-10]}
 let u=Math.min(v,nvt*Math.log1p(v/(d.rs*d.is)))
 for(let k=0;k<40;k++){
  const e=Math.exp(u/nvt),f=u+d.rs*d.is*(e-1)-v,s=f/(1+d.rs*d.is*e/nvt)
  u-=s;if(Math.abs(s)<1e-10)break
 }
 const e=Math.exp(u/nvt),y=d.is*e/nvt
 return [d.is*(e-1),y/(1+d.rs*y)+1e-10]
}
// Giới hạn bước nhảy điện áp trên tiếp giáp transistor để phép lặp không vọt.
function limit(v,old,crit){
 if(v>crit&&Math.abs(v-old)>2*VT)return old>0?(1+(v-old)/VT>0?old+VT*Math.log(1+(v-old)/VT):crit):VT*Math.log(v/VT)
 return v
}
const at=(X,k)=>k<0?0:X[k]
// Mạch lật trạng thái đột ngột có thể làm phép lặp mắc kẹt. Khi đó thử lại từ điểm xuất phát khác.
function newton(q,V,prev,t,dt,test){
 q.stuck=0
 let X=iterate(q,V,prev,t,dt,test);if(!q.stuck||!q.Q.length)return X
 for(const v of [[0,0],[.6,-3],[-3,-3]]){q.stuck=0;for(const p of q.Q)p.v=[...v];const Y=iterate(q,new Float64Array(q.n),prev,t,dt,test);if(!q.stuck){q.bad--;return Y}q.bad--}
 return X
}
function iterate(q,V,prev,t,dt,test){
 const n=q.n,A=new Float64Array(n*n),b=new Float64Array(n)
 const g=(a,c,y)=>{if(a>=0)A[a*n+a]+=y;if(c>=0)A[c*n+c]+=y;if(a>=0&&c>=0){A[a*n+c]-=y;A[c*n+a]-=y}}
 const inj=(a,c,i)=>{if(a>=0)b[a]-=i;if(c>=0)b[c]+=i}
 const put=(r,c,y)=>{if(r>=0&&c>=0)A[r*n+c]+=y}
 const drive=(o,e,r)=>{g(o,-1,1/r);inj(o,-1,-e/r)}
 let X=V
 for(let it=0;it<160;it++){
  A.fill(0);b.fill(0);let rough=false
  for(let k=0;k<n;k++)A[k*n+k]=1e-9
  for(const r of q.R)g(r.a,r.b,1/r.r)
  for(const w of q.W){g(w.a,w.b,1/w.r);inj(w.a,w.b,-emf(w,t)/w.r)}
  if(dt)for(const c of q.C){const y=c.c/dt,v=at(prev,c.a)-at(prev,c.b);g(c.a,c.b,y);inj(c.a,c.b,-y*v)}
  if(test){g(test.a,test.b,1/test.r);inj(test.a,test.b,-test.v/test.r)}
  for(const d of q.D){
   const v=at(X,d.a)-at(X,d.b)
   let [i,y]=junction(d,v)
   if(d.z){const x=-v-d.z,z=soft(x,.02)*.2,dz=.2/(1+Math.exp(-Math.max(-300,Math.min(300,x/.02))));i-=z;y+=dz}
   g(d.a,d.b,y);inj(d.a,d.b,i-y*v)
  }
  for(const p of q.Q){
   const crit=VT*Math.log(VT/(Math.SQRT2*p.is)),r=[p.e,p.c].map((k,j)=>{const v=at(X,p.b)-at(X,k),w=limit(v,p.v[j],crit);if(Math.abs(v-w)>1e-4)rough=true;return w})
   p.v=r
   const [be,bc]=r,ef=Math.exp(be/VT),er=Math.exp(bc/VT),I=p.is*(ef-1),J=p.is*(er-1),gf=p.is*ef/VT+1e-12,gr=p.is*er/VT+1e-12
   const ic=I-J*(1+1/p.r),ib=I/p.f+J/p.r,cE=gf,cC=-gr*(1+1/p.r),bE=gf/p.f,bC=gr/p.r
   const ic0=ic-cE*be-cC*bc,ib0=ib-bE*be-bC*bc
   put(p.c,p.b,cE+cC);put(p.c,p.e,-cE);put(p.c,p.c,-cC);put(p.b,p.b,bE+bC);put(p.b,p.e,-bE);put(p.b,p.c,-bC)
   put(p.e,p.b,-(cE+cC+bE+bC));put(p.e,p.e,cE+bE);put(p.e,p.c,cC+bC)
   if(p.c>=0)b[p.c]-=ic0;if(p.b>=0)b[p.b]-=ib0;if(p.e>=0)b[p.e]+=ic0+ib0
  }
  for(const o of q.O){
   if(o.s==='lin'){const G=OP.gain/OP.r;g(o.o,-1,1/OP.r);put(o.o,o.p,-G);put(o.o,o.m,G);if(o.o>=0)b[o.o]+=G*OP.os}
   else drive(o.o,o.s==='hi'?OP.sat:-OP.sat,OP.r)
  }
  for(const e of q.G){for(const k of e.in)drive(k,1.6,20000);drive(e.o,e.s?3.5:.2,15)}
  for(const e of q.S){drive(e.OUT,e.s?5:.02,8);drive(e.RST,5,1e5);if(!e.s)g(e.DIS,-1,1/12)}
  for(const e of q.N){for(const k of e.in)drive(k,1.6,20000);const v=e.s.a|e.s.b<<1;e.out.forEach((k,i)=>drive(k,v>>i&1?3.5:.2,15))}
  for(const {m,k} of q.I){
   const v=k.map(x=>at(X,x)),f=reg(m,...v),h=1e-5
   const J=[0,1,2].map(j=>{const w=[...v];w[j]+=h;const e=reg(m,...w);return [(e[0]-f[0])/h,(e[1]-f[1])/h]})
   // Dòng f0 đi từ VI ra VO, dòng f1 nhỏ ra chân chuẩn.
   const add=(from,to,s)=>{let c0=f[s];for(let j=0;j<3;j++){const y=J[j][s];c0-=y*v[j];if(k[j]>=0){if(from>=0)A[from*n+k[j]]+=y;if(to>=0)A[to*n+k[j]]-=y}}inj(from,to,c0)}
   add(k[0],k[2],0);add(k[0],k[1],1)
  }
  const Y=solveLin(A.slice(),b.slice(),n)
  let far=0
  for(let k=0;k<n;k++){const d=Y[k]-X[k];far=Math.max(far,Math.abs(d))}
  // Càng lặp lâu, bước đi tối đa càng ngắn, nhờ vậy các đoạn gãy của IC ổn áp không làm nghiệm nhảy qua lại.
  const lim=Math.min(1,(it<(q.Q.length?50:7)?1e9:it<(q.Q.length?65:20)?3:it<80?.6:it<100?.12:it<130?.025:.005*Math.pow(.8,it-130))/Math.max(far,1e-12))
  if(lim<1){const Z=new Float64Array(n);for(let k=0;k<n;k++)Z[k]=X[k]+(Y[k]-X[k])*lim;X=Z}else X=Y
  if(far<2e-5&&it>0&&!rough)return X
 }
 q.stuck=1;q.bad=(q.bad||0)+1
 return X
}
const OP={gain:2e5,os:5e-4,sat:10,r:75}
const emf=(w,t)=>w.dc??(t==null?0:w.gen?(w.gen.dc||0)+w.gen.vp*Math.sin(2*Math.PI*w.gen.f*t):w.rms*Math.SQRT2*Math.sin(100*Math.PI*t))
/* Các IC có trạng thái: giải, kiểm tra mức ngõ vào rồi giải lại tới khi không đổi nữa. */
function step(q,V,prev,t,dt,test){
 let X=newton(q,V,prev,t,dt,test)
 if(test||!q.O.length&&!q.G.length&&!q.S.length&&!q.N.length)return X
 for(const o of q.O)o.tried={}
 for(let pass=0;pass<24;pass++){
  let change=false
  for(const o of q.O){
   const u=OP.gain*(at(X,o.p)-at(X,o.m)+OP.os),want=u>=OP.sat?'hi':u<=-OP.sat?'lo':'lin'
   if(want===o.s)continue
   o.tried[o.s]=1
   // Thử đầu bão hòa đối diện trước, nhờ vậy mạch có hồi tiếp dương giữ được hai mức.
   const next=(o.s==='hi'?['lo','lin']:o.s==='lo'?['hi','lin']:[want]).find(k=>!o.tried[k])
   if(next){o.s=next;change=true}else if(o.s!=='lin'){o.s='lin';change=true}
  }
  for(const e of q.G){const L=e.in.map((k,i)=>{const v=at(X,k);if(!e.hyst)return v>1.4;e.l??=v>1.2;return e.l=e.l?v>.8:v>1.6}),y=!!e.f(...L);if(y!==e.s){e.s=y;change=true}}
  for(const e of q.S){const s=at(X,e.RST)<.7?false:at(X,e.TRIG)<5/3?true:at(X,e.THR)>10/3?false:e.s;if(s!==e.s){e.s=s;change=true}}
  for(const e of q.N){
   const L=e.in.map(k=>at(X,k)>1.4),s=e.s;let {a,b}=s
   if(L[4]&&L[5]){a=1;b=4}else if(L[2]&&L[3])a=b=0
   else{if(s.ck[0]&&!L[0])a^=1;if(s.ck[1]&&!L[1])b=(b+1)%5}
   // Khi đang bị xóa, cạnh xuống của QA sang CP1 không được đếm.
   const ck=[+L[0],L[2]&&L[3]?0:+L[1]];if(a!==s.a||b!==s.b)change=true
   e.s={a,b,ck}
  }
  if(!change)break
  X=newton(q,X,prev,t,dt)
 }
 return X
}
const keepState=(q,st)=>{for(const o of [...q.O,...q.G,...q.S,...q.N])st.mem[o.n]=o.s}
function simulate(st,start){
 const q=circuit(st,[...st.tips,...st.osc||[]])
 if(!q.n)return {q,names:[],end:[],wave:[],T:.02,cycles:0,between:(a,b)=>a&&b&&q.root(a)===q.root(b)?[0]:null,watts:[],coil:[],caps:[],leds:{},heat:[]}
 let V=new Float64Array(q.n)
 const same=start?.names?.join()===q.names.join();if(same)V=Float64Array.from(start.end)
 const mains=q.W.some(w=>w.rms),gen=!mains&&q.W.find(w=>w.gen),free=!mains&&!gen&&(q.S.length||q.C.some(c=>c.c>0)&&q.Q.length>1)
 let wave=[],T=.02,cyc=0,mode='dc'
 if(mains||gen){
  mode='ac';if(gen)T=1/gen.gen.f
  const N=gen?400:100,DT=T/N;let old=null,still=0
  // Chỉ báo chưa hội tụ khi lỗi nằm trong chu kỳ cuối, là chu kỳ được đem ra đo.
  for(;cyc<(gen?12:90);cyc++){q.bad=0;
   wave=[]
   for(let k=1;k<=N;k++){V=step(q,V,V,k*DT,DT);wave.push(V)}
   const m=V.map((_,j)=>wave.reduce((a,w)=>a+w[j],0)/N)
   if(old&&m.every((x,j)=>Math.abs(x-old[j])<4e-4)){if(++still>1)break}else still=0
   old=m
  }
 }else{
  if(free){
   // Mạch tự dao động: chạy từ lúc đóng nguồn, tìm chu kỳ rồi lấy đúng một chu kỳ cuối.
   const R=q.R.filter(r=>r.n!=='DMM').map(r=>r.r).sort((a,b)=>a-b),guess=[st.def?.free].flat()[Array.isArray(st.def?.free)?st.ci||0:0]||1.4*(R.at(-1)||1e4)*Math.max(...q.C.map(c=>c.c),1e-9),dt=guess/400
   let U=new Float64Array(q.n);{const c=q.C[0];if(c&&q.Q.length){if(c.a>=0)U[c.a]=4.4;if(c.b>=0)U[c.b]=.6}}
   const run=[];for(let k=0;k<3600;k++){U=step(q,U,U,k*dt,dt);if(k>1200)run.push(U)}
   // Đúng lúc hai transistor đổi vai, điện áp nhảy tức thời nên vài bước lặp dừng khi còn lệch cỡ mV. Quá 2% số bước mới coi là có vấn đề.
   if(q.bad<72)q.bad=0
   let best=-1,span=.3
   for(let j=0;j<q.n;j++){let lo=1e9,hi=-1e9;for(const w of run){lo=Math.min(lo,w[j]);hi=Math.max(hi,w[j])}if(hi-lo>span){span=hi-lo;best=j;q.mid=(hi+lo)/2}}
   if(best>=0){
    const up=[];for(let k=1;k<run.length;k++)if(run[k][best]>=q.mid&&run[k-1][best]<q.mid)up.push(k)
    if(up.length>2){const [a,b]=up.slice(-2);wave=run.slice(a,b);T=(up.at(-1)-up[0])/(up.length-1)*dt;V=run[b];mode='free'}
   }
  }
  if(mode==='dc'){for(let k=0;k<4;k++)V=step(q,V,V,0,0);wave=[V]}
 }
 keepState(q,st)
 const N=wave.length,num=k=>{const r=q.root(k);return r===q.root('@GND')?-1:q.index[r]}
 const between=(a,b)=>{if(!a||!b)return null;const x=num(a),y=num(b);if(x===undefined||y===undefined)return q.root(a)===q.root(b)?wave.map(()=>0):null;return wave.map(w=>at(w,x)-at(w,y))}
 const avg=f=>wave.reduce((s,w)=>s+f(w),0)/N
 const watts=q.R.filter(r=>r.w<9).map(r=>({n:r.n,p:avg(w=>(at(w,r.a)-at(w,r.b))**2/r.r),max:r.w}))
 const coil=q.W.map(s=>({n:s.n,sig:s.sig,i:Math.sqrt(wave.reduce((t,w,k)=>t+((emf(s,mode==='ac'?(k+1)/N*T:0)-(at(w,s.a)-at(w,s.b)))/s.r)**2,0)/N)}))
 const caps=q.C.filter(c=>c.polar).map(c=>({n:c.n,v:mode==='dc'?at(V,c.a)-at(V,c.b):Math.min(...wave.map(w=>at(w,c.a)-at(w,c.b)))}))
 const leds={};for(const d of q.D)if(d.led)leds[d.n]=wave.map(w=>junction(d,at(w,d.a)-at(w,d.b))[0])
 const heat=q.I.map(({n,m,k})=>({n,p:Math.abs(avg(w=>{const v=k.map(x=>at(w,x));return reg(m,...v)[0]*(v[0]-v[2])}))}))
 const amp=q.R.find(r=>r.n==='DMM'),amps=amp?wave.map(w=>(at(w,amp.a)-at(w,amp.b))/amp.r):null
 const relay=q.coil?Math.abs(avg(w=>at(w,q.coil.a)-at(w,q.coil.b)))>8:false
 return {q,names:q.names,end:V,wave,T,mode,cycles:cyc,between,watts,coil,caps,leds,heat,amps,relay,count:Object.fromEntries(q.N.map(e=>[e.n,e.s.a|e.s.b<<1]))}
}
function read(w){
 if(!w)return null
 const v=w.reduce((a,x)=>a+x,0)/w.length,min=Math.min(...w),max=Math.max(...w);let up=0
 for(let i=0,s=w.at(-1)>v;i<w.length;i++){const h=(max-min)*.1;if(!s&&w[i]>v+h){s=true;up++}else if(s&&w[i]<v-h)s=false}
 return {v,ac:Math.sqrt(w.reduce((a,x)=>a+(x-v)**2,0)/w.length),pp:max-min,min,max,ups:Math.max(1,up)}
}
/* Đo nguội khi nguồn tắt: điện trở, tiếp giáp và tụ giữa hai que. */
function ohm(st,red,black){
 const run=(v,r)=>{
  const q=circuit(st,[red,black],false),a=q.node(red),b=q.node(black);q.n=q.names.length
  if(a===b)return {v:0,i:v/r}
  let V=new Float64Array(q.n);for(let k=1;k<=8;k++)V=step(q,V,V,null,0,{a,b,v:v*k/8,r})
  const d=at(V,a)-at(V,b);return {v:d,i:(v-d)/r}
 }
 const x=run(.4,1000),y=run(2.8,2100),r=x.i>1e-9?x.v/x.i:null,root=nets(st),A=root(red),B=root(black)
 const c=A===B?0:parts.filter(p=>['C','cer'].includes(p.kind)&&[[p.a,p.b],[p.b,p.a]].some(([m,n])=>root(m)===A&&root(n)===B)).reduce((s,p)=>s+p.value,0)
 return {r:r!=null&&r<4e7?Math.max(0,r):null,vf:y.v<2.5?y.v:null,c:c||null}
}
/* Chấm mạch LM317 theo Hình 12-12. Linh kiện cùng trị số được dùng thay nhau. */
const LOADS={R1308:'10 kΩ',R1306:'4,7 kΩ',R1305:'1 kΩ',R1601:'100 Ω'}
const SMALL=['C1301','C1302','C1303','C1304','C1305']
function check317(st){
 const r=nets(st),G=r('@GND'),eq=(a,b)=>r(a)===r(b),list=[],say=(ok,text,why)=>list.push({ok:!!ok,text,why:ok?'':why})
 const V=r('D401.+'),X=r('IC1303.VO'),J=r('IC1303.ADJ'),wired=k=>st.wires.some(w=>w.includes(k))
 const pair=(p,a,b)=>r(p.a)===a&&r(p.b)===b||r(p.a)===b&&r(p.b)===a
 const plus=p=>p.a.endsWith('+')?[r(p.a),r(p.b)]:[r(p.b),r(p.a)]
 const ac=[r('D401.~1'),r('D401.~2')],t12=r('@12~'),t0=r('@0~')
 const acOk=ac.includes(t12)&&ac.includes(t0)&&t12!==t0
 say(st.plug.IC1303,'Cắm LM317 vào đế IC1303','Đế IC1303 đang trống.')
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
 say(down&&J!==G,'R68 = 220 Ω nối tiếp biến trở, từ ADJ về GND',J===G?'ADJ đang chạm GND.':r220.some(p=>p!==up&&pair(p,J,G))?'R68 đang xuống thẳng GND, chưa qua biến trở.':vr.some(([p,w,q])=>[p,q].includes(J)&&[p,q].includes(G)&&w!==J&&w!==G)?'Chân 2 của biến trở đang hở nên vặn núm không đổi điện trở.':'R1309 từ ADJ sang chân 2 của biến trở. Chân 2 nối tắt với chân 1, chân 3 về GND.')
 say(X!==G&&small(X),'Tụ .1 ở ngõ ra','Tụ .1 nối từ VO xuống GND, cực + ở phía VO.')
 const load=['R1308','R1306','R1305','R1601','R301','R401','R402','R1603','R403','R404'].find(k=>X!==G&&pair(byName[k],X,G))
 say(load,'Điện trở tải từ VO về GND',X===G?'VO đang chạm GND.':'Giáo trình dùng tải 1 kΩ cho lượt chỉnh biến trở.')
 if([...['@12~','@6~','@0~','@15~','@18~','@24~']].some(k=>r(k)===G))list.push({ok:false,text:'Đầu xoay chiều tách khỏi GND',why:'Một chốt ~ đang chạm GND. Trong mạch cầu, 0~ không phải là mass, chạm vào sẽ chập một diode của cầu.'})
 if(X===V&&X!==G&&wired('IC1303.VO')&&wired('D401.+'))list.push({ok:false,text:'VI và VO tách nhau',why:'VI và VO đang chung một điểm nên IC bị bỏ qua.'})
 return {list,ok:list.every(x=>x.ok),load:load&&byName[load],bigOk,r}
}
/* Chấm chung: so các điểm nối của sơ đồ với dây đang nối. Linh kiện cùng loại, cùng trị số được thay nhau. */
function compare(steps,st,plug=[]){
 const root=nets(st),user={};st.wires.forEach(([a,b])=>{user[a]=user[b]=1})
 const own=k=>k.split('.')[0],gate=k=>/^IC10[1-4]\./.test(k)
 // Một đơn vị thay thế được: cả linh kiện, hoặc một cổng trong IC số.
 const unitOf=k=>pins[k].net?null:gate(k)?own(k)+'.'+k.slice(-1):own(k)
 const pinsOf=u=>/^IC10[1-4]\.\d$/.test(u)?Object.keys(pins).filter(k=>own(k)===u.split('.')[0]&&k.endsWith(u.slice(-1))):Object.keys(pins).filter(k=>own(k)===u)
 const roleOf=(u,k)=>k.slice(own(u).length+1).replace(/(?<=^[ABY])\d$/,'')
 const kindOf=u=>{const p=byName[own(u)];return p?[p.kind,p.model||'',p.text,p.kind==='pot'?p.value:p.value||''].join('|'):u}
 const up={},find=k=>{while(up[k]!==undefined)k=up[k];return k}
 for(const s of steps)for(const k of s.slice(0,2)){const n=pins[k].net;if(n&&find(k)!==find('@'+n))up[find(k)]=find('@'+n)}
 for(const [a,b] of steps){const x=find(a),y=find(b);if(x!==y)up[x]=y}
 const groups={};for(const s of steps)for(const k of s.slice(0,2))(groups[find(k)]??=new Set()).add(k)
 // Hai chốt trong cùng một chỗ của sơ đồ mà ở hai nhánh khác nhau thì không được dính nhau.
 const targets=Object.values(groups).map(s=>[...s]),units=[...new Set(targets.flat().map(unitOf).filter(Boolean))]
 const flips=u=>{const p=byName[own(u)];if(!p)return [{}];const swap=(a,b)=>({[a]:b,[b]:a})
  return [{},...(['R','cer','cds'].includes(p.kind)&&p.a?[swap(p.a.split('.')[1],p.b.split('.')[1])]:p.kind==='bridge'?[swap('~1','~2')]:gate(u+'.')||/^IC10[124]\.\d$/.test(u)?[swap('A','B')]:p.kind==='relay'?[swap('1','2')]:p.kind==='pot'?[swap('1','3')]:[])]}
 const map=Object.fromEntries(units.map(u=>[u,{to:u,flip:{}}]))
 const real=k=>{const u=unitOf(k);if(!u)return k;const m=map[u],role=roleOf(u,k),r=m.flip[role]||role;return pinsOf(m.to).find(x=>roleOf(m.to,x)===r)||k}
 const judge=()=>{
  let score=0,ok=true;const roots=[],bad=[]
  for(const t of targets){
   const count={};for(const k of t){const r=root(real(k));count[r]=(count[r]||0)+1}
   const [r,n]=Object.entries(count).sort((a,b)=>b[1]-a[1])[0];score+=n-1;roots.push(r)
   for(const k of t)if(root(real(k))!==r){ok=false;bad.push(k)}
  }
  const seen={};let shorted=[];roots.forEach((r,i)=>{if(seen[r]!==undefined){ok=false;score-=1;shorted.push([seen[r],i])}else seen[r]=i})
  return {score,ok,roots,bad,shorted}
 }
 let now=judge()
 if(!now.ok&&st.wires.length){
  const spare={};for(const p of parts)for(const u of GATES[p.model]?[0,1,2,3].map(i=>p.name+'.'+i):p.model==='7414'?[0,1,2,3,4,5].map(i=>p.name+'.'+i):[p.name])if(pinsOf(u).some(k=>user[k]))(spare[kindOf(u)]??=[]).push(u)
  for(let round=0;round<6&&!now.ok;round++){
   let moved=false
   for(const u of units){
    const taken=Object.fromEntries(units.map(x=>[map[x].to,x])),keepU=map[u]
    let best=now,choice=null
    for(const to of new Set([keepU.to,...(spare[kindOf(u)]||[])]))for(const flip of flips(u)){
     const other=taken[to]&&taken[to]!==u?taken[to]:null,keepO=other&&map[other]
     map[u]={to,flip};if(other)map[other]={to:keepU.to,flip:keepO.flip}
     const j=judge();if(j.score>best.score||j.ok&&!best.ok){best=j;choice=[to,flip,other]}
     map[u]=keepU;if(other)map[other]=keepO
    }
    if(choice){const [to,flip,other]=choice;if(other)map[other]={to:keepU.to,flip:map[other].flip};map[u]={to,flip};now=best;moved=true}
   }
   if(!moved)break
  }
 }
 const list=[],say=k=>pins[k].label.replace(/ · khối \d+(, .+)?$/,'')
 for(const p of plug)list.push({ok:!!st.plug[p],text:'Cắm '+(byName[p].kind==='socket'?'LED':byName[p].text)+' vào '+p,why:st.plug[p]?'':'Đế '+p+' đang trống. Bấm vào đế trên bo để cắm.'})
 const doneUnits=new Set()
 for(const u of [...units,'']){
  const mine=targets.flatMap((t,i)=>t.filter(k=>u?unitOf(k)===u:!unitOf(k)).map(k=>[k,i]));if(!mine.length||doneUnits.has(u))continue
  const miss=mine.find(([k])=>now.bad.includes(k)),hit=now.shorted.find(s=>u&&s.every(i=>mine.some(m=>m[1]===i))),p=byName[own(u)]
  const lone=mine.find(([k,i])=>targets[i].length>1&&!targets[i].some(x=>x!==k&&root(real(x))===root(real(k))))
  const wrong=miss||lone
  let why='';if(wrong){const mate=targets[wrong[1]].find(x=>x!==wrong[0]&&!now.bad.includes(x))||targets[wrong[1]].find(x=>x!==wrong[0]);why='Nối '+say(real(wrong[0]))+' với '+say(real(mate))+'.'}
  else if(hit)why='Hai đầu của '+(map[u]?.to||u)+' đang bị nối tắt.'
  const name=!u?'Các dây nguồn và mass':(p?.text&&p.kind!=='gen'?own(map[u].to)+' · '+(p.kind==='socket'?'LED':p.text):own(map[u].to)==='GEN'?'Máy phát sóng':own(map[u].to))+(gate(u+'.')||/\.\d$/.test(u)?' · cổng '+map[u].to.slice(-1):'')
  list.push({ok:!wrong&&!hit,text:name,why})
 }
 if(now.shorted.length&&list.every(x=>x.ok)){const [a,b]=now.shorted[0];list.push({ok:false,text:'Các điểm nối tách nhau',why:say(real(targets[a][0]))+' đang chạm với '+say(real(targets[b][0]))+'. Trên sơ đồ đây là hai điểm khác nhau.'})}
 return {list,ok:list.every(x=>x.ok)&&now.ok,real,root,score:now.score}
}
return {parts,pins,byName,nets,simulate,read,ohm,check317,compare,LOADS,OP}
})()
if(typeof module!=='undefined')module.exports=KitMach

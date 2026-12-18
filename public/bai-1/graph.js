'use strict';
function svg(w,h,body,label){return '<svg class="plot" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'">'+body+'</svg>'}
function line(x,y,X,Y,c='currentColor',width=2,dash=''){return '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'}
function dot(x,y,c,r=5){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
function textSVG(x,y,v,anchor='middle',c='currentColor',sz=15){return '<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+c+'" text-anchor="'+anchor+'">'+esc(v)+'</text>'}
const teal='#00846e',orange='#cc5c16',graphBlue='#356eca',grid='#e3eaf0'
const poly=(pts,col,w=3)=>'<polyline points="'+pts.map(([x,y])=>x+','+y).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
function drawScope(o,shape,dark=false){
 const {x,y,sv,st,V,T}=o
 const col=dark?'#dbf7fa':'#436071',wire=dark?'#66f1cc':teal
 let g='<rect width="580" height="364" rx="14" fill="'+(dark?'#102737':'#f7fafb')+'"/>'
 for(let i=0;i<=10;i++)g+=line(50+48*i,42,50+48*i,314,i===5?col:dark?'#325064':'#d2dee7',1)
 for(let j=0;j<=8;j++)g+=line(50,42+34*j,530,42+34*j,j===4?col:dark?'#325064':'#d2dee7',1)
 g+=divisions(290,178,48,34,10,8,col)
 g+=textSVG(50,27,'U (V)','start',col)+textSVG(543,191,'t','start',col)+textSVG(50,342,sv?'1 ô = '+fmt(sv*o.probe)+' V':'Volt / div','start',col)+textSVG(530,342,st?'1 ô = '+fmt(st*1e3)+' ms':'Time / div','end',col)
 if(T&&V&&x>=.25&&x<=10&&y<=8){
  let pts=[]
  if(shape==='square'){
   for(let n=-Math.ceil(10/x)-1;n<=Math.ceil(10/x);n++){
    const l=Math.max(50,290+n*x*24),r=Math.min(530,290+(n+1)*x*24)
    if(l<r)pts.push([l,178-(n%2===0?1:-1)*17*y],[r,178-(n%2===0?1:-1)*17*y])
   }
  }else for(let i=0;i<=1800;i++)pts.push([50+480*i/1800,178-17*y*Math.sin((i/180-5)*2*Math.PI/x)])
  g+=poly(pts,wire,2.65)+textSVG(290,26,fmt(V,3)+' Vpp    /    '+fmt(o.f,2)+' Hz','middle',wire,16)
 }else g+=textSVG(290,140,T&&V?'Chọn lại thang để sóng vừa lưới':'Chờ đủ kích thước và thang đo','middle',col,17)
 return svg(580,364,g,'Lưới 10 × 8 ô. Dạng sóng '+(shape==='square'?'vuông':'sin')+' dựng lại từ kích thước và thang đã nhập')
}
function potDiagram(a,b){
 const f=(a!=null&&b!=null&&a+b>0)?a/(a+b):.5,x=72+436*f
 return svg(580,144,line(32,86,548,86)+line(72,86,x,86,teal,22)+line(x,86,508,86,orange,22)+line(x,35,x,67)+'<path d="M'+(x-7)+' 63h14l-7 11z" fill="currentColor"/>'+dot(32,86,teal)+dot(548,86,orange)+dot(x,35,'currentColor')+textSVG(32,63,'1')+textSVG(548,63,'3')+textSVG(x,22,'2')+textSVG(72,130,'R₁₂ = '+ohmLabel(a),'start',teal,18)+textSVG(508,130,'R₂₃ = '+ohmLabel(b),'end',orange,18),'Hai đoạn điện trở theo tỉ lệ giá trị')
}
function potGraph(total,k,a,b,samples=null){
 let s=textSVG(52,22,'R (kΩ)','start')+textSVG(535,244,'Vị trí núm (%)','end')
 const max=Math.max(1,total??0,...(samples||[]).flatMap(r=>r.slice(1)).filter(x=>x!=null))
 const X=z=>60+4.74*z,Y=v=>203-158*v/max
 for(let i=0;i<=4;i++){
  let x=X(i*25),y=Y(i*max/4)
  s+=line(x,45,x,203,grid,1)+line(60,y,534,y,grid,1)+textSVG(x,223,i*25)+textSVG(51,y+5,fmt(i*max/4000,3),'end','#587283',13)
 }
 s+=line(60,45,60,203)+line(60,203,534,203)
 if(!samples&&total){
  s+=line(X(0),Y(0),X(100),Y(total),teal,3)+line(X(0),Y(total),X(100),Y(0),orange,3)+line(X(k),45,X(k),204,'#405969',1.5,'4 4')+dot(X(k),Y(a),teal,6)+dot(X(k),Y(b),orange,5)
 }else if(samples){
  for(let j=1;j<3;j++){
   const c=j===1?teal:orange
   const pts=samples.filter(row=>row[j]!=null).map(row=>[X(row[0]),Y(row[j])])
   if(pts.length>1)s+=poly(pts,c,2)
   for(const [x,y] of pts)s+=dot(x,y,c,5)
  }
 }
 return svg(580,252,s+textSVG(388,22,'● R₁₂','middle',teal,17)+textSVG(499,22,'● R₂₃','middle',orange,17),'Đồ thị R12 và R23 theo vị trí con chạy')
}
function errorsPlot(rows){
 if(!rows.length)return warn('Chưa có cặp giá trị đọc và đo để vẽ đồ thị sai số.')
 const max=Math.max(1,...rows.map(r=>r[1]))
 let s=textSVG(12,23,'Sai số tương đối (%)','start')
 rows.forEach(([label,n],j)=>{
 const y=51+j*29
 s+=textSVG(92,y+5,label.slice(0,10),'end')+line(108,y,470,y,grid,13)+line(108,y,108+362*n/max,y,graphBlue,13)+textSVG(483,y+5,pct(n),'start')
 })
 return svg(590,69+rows.length*29,s,'Sai số tuyệt đối theo phần trăm của mỗi điện trở')
}
function divider(d,p){
 const U=parseN(d[p+'U']),r=qty(d,p+'r'),s=qty(d,p+'s'),load=qty(d,p+'d','MΩ'),vom=qty(d,p+'a')
 const v=(m)=>U!=null&&r&&s&&m?U/(1+r/s+r/m):null
 const theory=v(Infinity)
 return {U,r,s,theory,load,vom,dmm:v(load),ana:v(vom)}
}
function divFig(z){
 let s=poly([[88,65],[88,39],[268,39],[268,63]],teal)+poly([[268,100],[268,169]],teal)+poly([[268,209],[268,236],[88,236],[88,163]],teal)+dot(88,116,'#e2f3ef',49)+textSVG(88,121,fmt(z.U)+' V')+textSVG(88,84,'+')+textSVG(88,155,'−')
 for(let i=0;i<2;i++){
 const y=59+109*i
 s+='<rect x="253" y="'+y+'" width="30" height="43" fill="#f7fbfa" stroke="'+teal+'" stroke-width="3"/>'+textSVG(228,y+27,(i?'R₂  ':'R₁  ')+ohmLabel(i?z.s:z.r),'end')
 }
 s+=dot(268,135,teal)+poly([[268,135],[473,135],[473,156]],orange)+poly([[473,216],[473,236],[268,236]],orange)+dot(473,186,'#fff2dc',31)+textSVG(473,192,'V','middle',orange,21)+textSVG(365,120,'U ra','middle',orange)+textSVG(376,262,'Mốc 0 V')
 return svg(560,280,s,'Cầu phân áp. Đồng hồ đo điện áp mắc song song với R2')
}
function divInputs(d,p){return '<div class="fields">'+ctrl(d,p+'U','Điện áp vào','V')+ctrl(d,p+'r','R₁','kΩ','R')+ctrl(d,p+'s','R₂','kΩ','R')+ctrl(d,p+'d','Trở vào DMM','MΩ','R')+ctrl(d,p+'a','Trở vào VOM','kΩ','R')+'</div>'}
// Minh họa theo trục thời gian chuẩn hóa. Độ trễ dương trên trục t làm giảm pha.
function phasePlot(t,a,direction){
 if(!t||a==null)return warn('Nhập số ô của một chu kỳ và khoảng lệch để so sánh hai kênh.')
 if(a>t)return warn('Khoảng lệch đang lớn hơn một chu kỳ. Hãy đo lại giữa hai điểm cùng chiều, gần nhau nhất.')
 const sign=direction==='Sớm hơn'?1:direction==='Trễ hơn'?-1:0
 if(!sign&&a!==0)return warn('CH2 đi qua mốc trước CH1 thì chọn Sớm hơn. Nếu đi qua sau, chọn Trễ hơn.')
 const delta=sign*a/t,phase=delta*360
 let g='<rect width="580" height="242" rx="10" fill="#f5f8fb"/>'
 for(let i=0;i<=8;i++)g+=line(42+62*i,46,42+62*i,198,i%4?grid:'#b9c6d3',1)
 for(let j=-2;j<=2;j++)g+=line(42,122+38*j,538,122+38*j,j?grid:'#a0b0c0',1)
 g+=divisions(290,122,62,38,8,4,'#718da0')
 for(let k=0;k<2;k++){
  const c=k?orange:teal,l=45+k*108
  g+=line(l,24,l+23,24,c,3,k?'6 3':'')+textSVG(l+31,29,k?'CH2':'CH1','start',c)
  const pts=Array.from({length:501},(_,j)=>[42+496*j/500,122-68*Math.sin(2*Math.PI*(2*j/500+k*delta))])
  const wave=poly(pts,c,2.8)
  g+=k?wave.replace('<polyline','<polyline stroke-dasharray="7 4"'):wave
 }
 g+=textSVG(538,29,'Δφ = '+(phase>0?'+':'')+fmt(phase,3)+'°','end')+textSVG(42,220,'0')+textSVG(290,220,'T')+textSVG(538,220,'2T')+textSVG(551,128,'t')
 return svg(580,242,g,'Hai sóng sin cùng tần số, pha CH2 so với CH1 bằng '+fmt(phase,3)+' độ')+'<p class="hint">Minh họa trong hai chu kỳ. Hai sóng được vẽ cùng biên độ để so sánh thời điểm qua 0 theo chiều đi lên. Dấu + là CH2 sớm, dấu − là CH2 trễ.</p>'
}
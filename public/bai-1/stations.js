'use strict';
const stationRows=[
 ['ap','Đo áp DC','bolt',0,0,'dc',0],['dong','Đo dòng DC','meter',0,0,'dc',0],
 ['cuon','Cuộn dây','repeat',0,0,'4',1],['bienap','Biến áp','repeat',0,0,'4',1],['relay','Relay','repeat',0,0,'4',1],
 ['diode','Diode','bolt',0,0,'5',2],['cau','Diode cầu','grid',0,0,'6',2],['led','LED','bolt',0,0,'7',2],['zener','Zener','bolt',0,0,'8',2],
 ['bjt','BJT','qr',0,0,'9',3],['jfet','JFET','qr',0,0,'9',3],['nguon','Khối nguồn','bolt',0,0,'10',4],['pha','Pha & X–Y','wave',0,0,'pha',5],['phat','Máy phát','wave',0,0,'osc',6]]
const stationTab=['Áp và dòng DC','Cuộn dây','Diode & LED','Transistor','Khối nguồn','Pha & X–Y','Máy phát']
const reportLab={1:'mau',2:'vr',3:'tu',4:'cuon',5:'diode',6:'cau',7:'led',8:'zener',9:'bjt',10:'nguon',pha:'pha',xy:'pha',dc:'ap',osc:'osc',cal:'osc',chia:'chia'}
const tutorials={
 ap:['Đo điện áp song song','Giữ cầu nối, chạm đỏ vào B, đen vào C để đo hai đầu R. Đổi màu hai que và đọc lại dấu.','V DC','v',['A','B','C']],
 dong:['Đo dòng nối tiếp','Tắt nguồn giả lập. Mở cầu nối A–B. Đặt đỏ ở A, đen ở B để dòng đi qua máy rồi qua R. Sau khi đo, tắt nguồn, nhấc que và trả dây đỏ về VΩ.','mA DC','ma',['A','B','C']],
 cuon:['Đọc vòng màu cuộn dây','Lấy hai chữ số đầu, nhân hệ số theo Hình 1-19. Đơn vị gốc là µH. Thử thông mạch bằng Ω, mỗi que một đầu.','Ω','v',['1','2']],
 bienap:['Phân biệt hai cuộn biến áp','Chỉ dùng biến áp rời đã cách ly hoàn toàn. Thử 1–2, 3–4 và 1–3. Hai cuộn riêng của mẫu không thông nhau. Không thử với điện lưới.','Ω','v',['1','2','3','4']],
 relay:['Tìm cuộn và tiếp điểm relay','Mẫu không cấp điện. Đo hai chân cuộn A1–A2. Thử COM với NC rồi với NO. Chân COM trên relay khác cổng COM trên DMM.','Ω','v',['A1','A2','COM','NC','NO']],
 diode:['Tìm anode và cathode','Vạch bạc chỉ K. Chạm đỏ vào A, đen vào K, ghi số. Đảo que và so sánh hai chiều.','Diode','v',['A','K']],
 cau:['Thử bốn nhánh của cầu diode','Đặt theo từng hàng trong bảng dưới. Mỗi nhánh cần hai lần đo. Hai chân ~ là hai chân riêng biệt. Không suy chân từ thứ tự trên mẫu.','Diode','v',['~1','~2','+','−']],
 led:['Thử LED','Mẫu đỏ có chân dài A, cạnh phẳng phía K. Thử đỏ A, đen K, sau đó đảo chiều. Có máy không đủ điện áp thử để LED sáng.','Diode','v',['A','K']],
 zener:['Đọc Zener 4V7','Vạch đen đánh dấu K. Dùng thang diode để thử tiếp giáp ở hai chiều. 4V7 là 4,7 V danh định, đọc từ vỏ.','Diode','v',['A','K']],
 bjt:['Tìm chân B qua sáu lần đo','Thử cả hai chiều của 1–2, 1–3 và 2–3. Tìm chân chung trong hai lần dẫn. Dùng DMM thang diode có que đỏ dương.','Diode','v',['1','2','3']],
 jfet:['Nhận biết cặp kênh JFET','Tìm cặp có điện trở hữu hạn gần nhau khi đảo que. Đó là cặp D–S của mẫu. Chân còn lại là G. Đối chiếu datasheet trước khi xác định thứ tự chân.','Ω','v',['1','2','3']],
 nguon:['Đo đầu ra trên kit','Chọn ngõ cần đo và đúng mốc ở cùng nhóm. Mắc DMM song song. Với DC, thử đảo que để hiểu dấu. Với AC, đọc giá trị hiệu dụng.','V DC','v',['OUT','GND']]}
const bridgePairs=[[0,2],[1,2],[3,0],[3,1]]
const sixPairs=[[0,1],[1,0],[0,2],[2,0],[1,2],[2,1]]
const jNames=['1 → 2','2 → 1','1 → 3','3 → 1','2 → 3','3 → 2']
const loads=[5,-5,12,-12,6,-6,3,6,9,12,18,24]
const meterNeed={'V DC':'vdc','V AC':'vac','mA DC':'adc','Ω':'ohm','Diode':'diode'}
function labMenu(k){
 const g=k==='osc'?6:stationRows.find(x=>x[0]===k)?.[6]
 const top=benches.filter(row=>row.length<6).map(([id,t,icon])=>id==='osc'?['osc','Máy phát & OSC',icon,g===6]:[id,t,icon,id===k])
 for(const [i,title] of stationTab.entries()){
 if(i===6)continue
 const r=stationRows.find(row=>row[6]===i)
 top.push([r[0],title,r[2],g===i])
 }
 if(typeof KitLab!=='undefined')top.unshift(['bo','Trên kit 3D','grid',k==='bo'])
 const group=stationRows.filter(row=>row[6]===g)
 if(g===6)group.unshift(benches.find(row=>row[0]==='osc'))
 return '<div class="tabrow labtabs">'+top.map(([id,t,ico,a])=>`<a class="${a?'active':''}" href="#lab/${id}">${ic(ico,18)}${t}</a>`).join('')+'</div>'+
 (group.length<2?'':'<div class="modes">'+group.map(([id,t])=>`<a href="#lab/${id}" class="${k===id?'on':''}">${t}</a>`).join('')+'</div>')
}
function stationSelect(id,title,choices,value){
 return `<label class="field"><span>${title}</span><select id="${id}">${opt(choices,value)}</select></label>`
}
function benchBand(){
 return `<div class="capopts">${stationSelect('bandA','Vòng 1',colorWords.slice(1,10).map((x,i)=>[i+1,x]),2)}${stationSelect('bandB','Vòng 2',colorWords.slice(0,10).map((x,i)=>[i,x]),7)}${stationSelect('bandC','Hệ số nhân',[[0,'Đen ×1'],[1,'Nâu ×10'],[2,'Đỏ ×100'],[3,'Cam ×1000'],[4,'Vàng ×10 000'],[-1,'Nhũ vàng ×0,1'],[-2,'Nhũ bạc ×0,01']],1)}${stationSelect('bandD','Dung sai',[[5,'Nhũ vàng ±5%'],[10,'Nhũ bạc ±10%']],5)}</div>`
}
function benchBoard(k,z){
 const semi=['diode','zener'].includes(k),meter=k==='ap'||k==='dong'
 const wire=(x,y,X,Y,w=6,c='#516c7e')=>line(x,y,X,Y,c,w)
 const t=(x,y,s,c='#19344c',sz=19)=>textSVG(x,y,s,'middle',c,sz)
 const rect=(x,y,w,h,f,r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
 const block=(x,y,w,h)=>rect(x+3,y+7,w,h,'#bacbd4',10)+rect(x,y,w,h,'url(#chip)',10)
 let s=`<defs><linearGradient id="chip" x2="0.28" y2="1"><stop stop-color="#586878"/><stop offset=".3" stop-color="#263649"/><stop offset=".8" stop-color="#101f2d"/><stop offset="1" stop-color="#334658"/></linearGradient><linearGradient id="tin" x2="0" y2="1"><stop stop-color="#758d9e"/><stop offset=".45" stop-color="#f1f6fa"/><stop offset="1" stop-color="#788c9c"/></linearGradient><linearGradient id="copper" x2="1" y2="0"><stop stop-color="#9e4921"/><stop offset=".4" stop-color="#ffbc74"/><stop offset="1" stop-color="#974721"/></linearGradient><radialGradient id="redglass" cx="35%" cy="20%" r=".85"><stop stop-color="#fff2e8"/><stop offset=".26" stop-color="#ff7675"/><stop offset="1" stop-color="#ad0a19"/></radialGradient><pattern id="dots5" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="#b3cbd9"/></pattern></defs>`
 s+=rect(0,0,660,388,'#eef4f7')+rect(0,0,660,388,'url(#dots5)')
 let xy=[]
 if(meter){
  xy=[[211,103],[443,103],[443,270]]
  s+=wire(128,103,211,103)+wire(128,103,128,170)+wire(128,210,128,270)+wire(128,270,443,270)+wire(443,103,443,270)
  s+=wire(94,170,162,170)+wire(110,210,146,210)+t(81,163,'+','#be343a',25)+t(81,221,'−')+t(216,199,fmt(z.u)+' V')+rect(421,151,44,76,'#d79a46',6)+rect(426,154,34,68,'#f9d998',5)+t(529,198,ohmLabel(z.res))
  if(!z.broken)s+=wire(211,103,443,103,7,'#007a66')
  s+=t(327,88,z.broken?'Khe hở':'Cầu nối',z.broken?'#bf4926':greenish())
 }else if(k==='nguon'){
  xy=[[235,215],[425,215]]
  s+=block(105,56,450,238)+rect(141,83,378,66,'#0c1b27')+t(330,124,z.ac?'NGUỒN XOAY CHIỀU':'NGUỒN MỘT CHIỀU','#d8ebf4',21)
  for(const [x,y]of xy)s+=dot(x,y,x<300?'#bf4642':'#687a8b',44)
 }else if(semi||k==='cuon'){
  xy=[[115,184],[545,184]]
  s+=wire(115,184,545,184,12,'url(#tin)')
  if(k==='cuon'){
   s+=rect(192,126,276,116,'#80bdb4',48)+rect(196,136,268,94,'#afe0d1',40)
   z.band.forEach((c,j)=>{s+=rect([234,280,326,402][j],126,24,116,c,2)})
   s+=t(330,89,'Đơn vị mã màu   •   µH')
  }else{
   if(k==='diode')s+=block(210,130,240,102)+rect(394,130,26,102,'url(#tin)',2)
   else s+=rect(217,134,226,98,'url(#copper)',33)+rect(391,134,23,98,'#28201d',3)
   s+=t(311,191,k==='diode'?'1N4007':'4V7','#ffffff',26)+t(407,85,'Vạch K')+wire(405,94,405,124,2)
  }
 }else if(k==='led'){
  xy=[[260,287],[400,256]]
  s+=wire(260,150,260,287,9,'#879cab')+wire(400,150,400,256,9,'#879cab')
  if(z.glow)s+='<circle cx="330" cy="115" r="109" fill="#ffb2a7" opacity=".53"/>'
  s+='<path d="M248 181V109a82 82 0 0 1 164 0v72Z" fill="url(#redglass)"/>'+rect(235,173,179,23,'#be2634',6)+t(506,120,'Cạnh phẳng')+wire(413,177,493,134,2)
  if(z.glow)s+=dot(329,108,'#ffdf94',33)
 }else if(k==='cau'||['bjt','jfet'].includes(k)){
  const four=k==='cau'
  xy=four?[[185,251],[378,251],[474,251],[282,251]]:[[225,245],[330,245],[435,245]]
  for(const [x,y]of xy)s+=wire(x,99,x,y,13,'#8499a6')
  s+=block(four?135:176,42,four?389:305,143)+t(330,102,four?'CẦU DIODE':k==='bjt'?'BJT   /   MẪU '+(z.pnp?'A':'B'):'JFET','#ecf4fa',26)
  xy.forEach(([x],i)=>{s+=t(x,161,z.names[i],'#ebf5fb')})
 }else{
  const relay=k==='relay'
  xy=relay?[[121,100],[121,245],[345,259],[476,98],[557,248]]:[[149,92],[149,263],[510,92],[510,263]]
  s+=block(188,61,relay?112:277,224)
  for(let w=0;w<(relay?1:2);w++){
   const x=w?404:245
   for(let i=0;i<14;i++)s+=rect(x-39,82+13*i,78,12,'url(#copper)',6)
   for(let j=0;j<2;j++){let [a,b]=xy[2*w+j];s+=wire(a,b,x,b,5,'#c87935')}
  }
  if(relay)s+=wire(345,259,476,98,7)+t(465,306,'Chưa cấp điện')
 }
 xy.forEach(([x,y],i)=>{
  s+=dot(x,y,'#96abb9',23)+dot(x,y,'#fff',20)+dot(x,y,'#294257',14)+dot(x,y,'#102431',8)
  const posY= y<126?y-34:y+65
  s+=rect(x-40,posY-21,80,29,'#fafeff',7)+t(x,posY,z.names[i],'#142e41',19)
 })
 function probe(i,col,dir){
  if(i<0)return ''
  const [x,y]=xy[i],side=x<330||x===330&&xy[dir?z.b:z.r]?.[0]>330?-1:1,px=side>0?642:18,py=332
  const a=Math.atan2(py-y,px-x),L=Math.min(140,Math.hypot(px-x,py-y)*.83)
  const X=x+Math.cos(a)*L,Y=y+Math.sin(a)*L
  return `<path d="M${px} 410Q${px} ${Y} ${X} ${Y}" stroke="${col}" fill="none" stroke-width="9"/><g transform="translate(${x} ${y}) rotate(${a*180/Math.PI})"><path d="M0,0 L24,-3 H54 V3 H24Z" fill="#8796a6" stroke="#4e5961"/>${rect(46,-7,24,14,col,4)}${rect(59,-12,L-55,24,col,8)}${rect(61,-18,9,36,col,4)}${wire(76,-6,L-9,-6,2,'#ffffff63')}</g><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${col}" stroke-width="4"/>`
 }
 s+=probe(z.b,'#243043',false)+probe(z.r,'#e0353d',true)
 xy.forEach(([x,y],i)=>s+=`<circle class="tipTarget" cx="${x}" cy="${y}" r="33" data-pin="${i}" aria-label="Chân ${z.names[i]}" role="button" tabindex="0"/>`)
 return `<svg class="deck" viewBox="0 0 660 388" aria-label="Chọn từng chân trên hình">${s}</svg>`
}
function greenish(){return '#007962'}


function stationLab(k){
 if(k==='pha')return phaseLab()
 if(k==='phat')return generatorLab()
 const [title,help,m,port,pins]=tutorials[k]
 const measuring=k==='ap'||k==='dong',power=measuring||k==='nguon'
 const z={names:pins,r:-1,b:-1,u:5,res:1000,pnp:true,broken:false,glow:false,ac:false}
 const db={lowV:'5',lowR:'1'}
 let focus='b',log={},on=false
 let controls=''
 if(measuring)controls='<div class="capopts">'+ctrl(db,'lowV','Nguồn DC · 1–12 V','V','V')+ctrl(db,'lowR','Điện trở · 1–100 kΩ','kΩ','R')+'</div><label class="safeCheck"><input id="openGap" type="checkbox">Mở cầu nối A–B</label>'
 if(k==='nguon')controls=stationSelect('supply','Chọn đầu ra trên kit',codeLists[10].map((x,i)=>[i,x]),0)+'<label class="field" id="trimmer" hidden>Núm nguồn chỉnh · mẫu 0–12 V<input id="vset" type="range" min="0" max="12" step=".1" value="6"></label>'
 if(k==='cuon')controls=benchBand()
 if(k==='bjt')controls=stationSelect('bjtSample','Bài tập',[['p','Mẫu A · số đo trang 19'],['n','Mẫu B · tự luyện']],'p')
 if(k==='jfet')controls=stationSelect('jSample','Mẫu giả định',[['n','Kênh N'],['p','Kênh P']],'n')
 if(['diode','led','zener','cuon'].includes(k))controls+=stationSelect('fault','Tình huống thử',[['ok','Mẫu bình thường'],['ol','Hở mạch'],...(k==='cuon'?[]:[['short','Chập hai chân']]),...(k==='led'?[['weak','DMM không đủ áp thử']]:[])],'ok')
 const btn=(id,l,c='')=>`<button id="${id}" class="btn ${c}">${l}</button>`
 const left=`<p class="benchGuide">${help}</p><div id="deckWrap"></div><div class="stationSwitch">${btn('blackTip','1. Que đen')+btn('redTip','2. Que đỏ')+btn('swapTips','Đảo que')+btn('liftTips','Nhấc que')}</div><p id="tipHint" class="hint"></p><div class="benchControls">${controls}</div>
 <div class="stationSwitch">${btn('remember','Ghi vào nháp thử','pale')+btn('newTry','Làm lại')}</div><div id="tryLog"></div>`
 const right=`${power?'<div class="stationSwitch">'+btn('powerBtn','Bật nguồn thử','primary')+btn('stopMeter','Kết thúc đo')+'</div>':'<label class="safeCheck"><input type="checkbox" id="isolated">Đã ngắt nguồn, kiểm tra hết điện và cách ly linh kiện</label>'}
 <div id="pinChoices" class="capopts"></div><div id="dmmHost"></div>`
 $('#work').innerHTML='<div class="bench">'+panel(title,left,'meter')+panel('Đặt que và đọc số',right,'meter')+'</div><div id="guideBox"></div>'+
 warn(power?'Mô phỏng nguồn thấp áp có giới hạn dòng. Chỉ dùng bộ thí nghiệm được giao. Tắt nguồn trước khi đổi dây hoặc chuyển chế độ. Tuyệt đối không mắc thang dòng song song nguồn.':'Điện áp thử và điện trở mẫu chỉ để luyện. Kiểm tra ký hiệu, sơ đồ chân và hướng dẫn đúng máy. Không đo Ω hoặc thử diode trên mạch còn điện.')
 const get=id=>$('#'+id),v=id=>get(id)?.value
 function release(){z.r=z.b=-1;focus='b'}
 function sockets(){
 const options=[[-1,'Đang nhấc'],...z.names.map((x,j)=>[j,x])]
 get('pinChoices').innerHTML=stationSelect('tipB','Que đen',options,z.b)+stationSelect('tipR','Que đỏ',options,z.r)
 get('tipB').onchange=e=>set('b',+e.target.value);get('tipR').onchange=e=>set('r',+e.target.value)
 }
 function set(who,id){
  if(on)return
  z[who]=id;focus=who==='b'?'r':'b';refresh()
 }
 // Những gì hai que đang chạm trên mẫu, chưa xét tới núm và lỗ cắm của đồng hồ.
 function contact(valid){
  const {b,r,u}=z,fwd=r===0&&b===1,key=[r,b].sort().join('')
  if(b<0||r<0||!power&&!get('isolated').checked)return null
  if(b===r)return {r:0,vf:0,v:0}
  if(measuring){
   if(!valid)return null
   if(k==='dong')return z.broken&&b+r===1?{i:(fwd?1:-1)*u/z.res}:null
   const node=[u,z.broken?0:u,0];return {v:node[r]-node[b]}
  }
  if(k==='nguon')return z.ac?{ac:Math.abs(u),f:50}:{v:fwd?u:-u}
  if(k==='cuon')return {r:v('fault')==='ol'?null:1.8}
  if(k==='relay')return {r:({'01':392,'23':.3})[key]??null}
  if(k==='bienap')return {r:({'01':36,'23':2.4})[key]??null}
  if(k==='jfet')return {r:b!==1&&r!==1?318:(v('jSample')==='n'?r:b)===1?4700:null}
  if(k==='bjt')return {vf:(z.pnp?{'02':.655,'12':.621}:{'10':.668,'12':.632})[''+r+b]??null}
  if(k==='cau'){const j=bridgePairs.findIndex(([a,c])=>r===a&&b===c);return {vf:j<0?r===3&&b===2?1.24:null:[.62,.612,.63,.623][j]}}
  const state=v('fault')
  return state==='short'?{vf:.002,r:.3}:{vf:!fwd||state!=='ok'?null:k==='diode'?.628:k==='led'?1.86:.697}
 }
 function read(){
  let msg='',value='',canStart=false
  const b=z.b,r=z.r,need=meterNeed[z.ac?'V AC':m]
  const forward=r===0&&b===1,rev=r===1&&b===0
  const valid=measuring&&z.u!=null&&z.res!=null&&z.u>=1&&z.u<=12&&z.res>=1000&&z.res<=100000
  MLDmm.mount(get('dmmHost'),{need,onchange:refresh}).feed(contact(valid),power?on:true)
  const wrong=MLDmm.problem(need),dmm=MLDmm.reading()
  const unit={vdc:'V',vac:'V',diode:'V',adc:'mA'}[need]||dmm.unit
  const got=dmm.ol?'OL':dmm.value==null?'':MLDmm.as(unit)+' '+unit
  if(!power&&!get('isolated').checked)msg='Xác nhận an toàn trước khi đo.'
  else if(wrong)msg=wrong
  else if(measuring&&!valid)msg='Chọn nguồn trong khoảng 1–12 V và R từ 1 đến 100 kΩ.'
  else if(k==='dong'&&!z.broken)msg='Tắt nguồn và mở cầu A–B để chèn máy nối tiếp.'
  else if(k==='ap'&&z.broken)msg='Đóng cầu A–B để mạch có dòng qua tải.'
  else if(b<0||r<0)msg='Chọn điểm chạm cho cả hai que trên hình hoặc trong danh sách.'
  else if(b===r)msg='Hai que đang trùng một chân. Tách hai điểm đo.'
  else if(k==='dong'&&!(forward||rev))msg='Chặn nối sai. Thang dòng chỉ được mắc vào khoảng hở A–B.'
  else if(k==='ap'&&!(b+r===3))msg='Đặt hai que vào hai đầu B và C của điện trở.'
  else if(power&&!on){canStart=true;msg='Đã nối đúng. Bật nguồn thử để xem số đo.'}
  else if(power){
   value=got
   msg=z.ac?'Điện áp hiệu dụng AC. Đổi que không đổi dấu.':(parseN(value.split(' ')[0],true)<0?'Dấu âm báo chiều đo ngược mốc dương.':'Đọc cả dấu và đơn vị.')+' Tắt nguồn trước khi đổi que.'
  }else if(k==='cuon'||k==='relay'||k==='bienap'){
   value=got;msg=value==='OL'?'Không thấy đường dẫn ở cặp này. Đối chiếu sơ đồ và tiếp xúc.':'Có đường dẫn. Giá trị Ω không cho biết độ tự cảm hay chập vòng.'
  }else if(k==='jfet'){
   value=got
   msg='Mẫu giả định thang Ω với đỏ dương và đủ áp thử. So sánh hai chiều, tra lại tài liệu linh kiện.'
  }else if(k==='bjt'){
   value=got;msg='Ghi thứ tự đỏ → đen. Thu thập đủ sáu chiều để tìm B.'
  }else if(k==='cau'){
   const j=bridgePairs.findIndex(([a,c])=>(r===a&&b===c)||(r===c&&b===a))
   if(j===-1)msg='Chọn hai chân của cùng một nhánh theo bảng bên dưới.'
   else{value=got;msg='Nhánh '+(j+1)+' · '+(value==='OL'?'chiều ngược':'chiều thuận')+'. Ghi lại rồi thử chiều còn lại.'}
  }else{
   const state=v('fault')
   z.glow=k==='led'&&forward&&state==='ok'
   value=got
   msg=state==='weak'?'DMM mẫu không đủ áp thử LED. OL không chứng minh LED đã hỏng.':state==='short'?'Gần 0 V. Thử chiều ngược và kiểm tra hai que không chạm nhau.':value==='OL'?'Chưa thấy dẫn ở chiều này. Đo thêm chiều ngược.':(k==='zener'?'Đây là sụt áp thuận, không phải Vz.':'Ghi lại sụt áp. Đảo que và so sánh.')
  }
  return {value,msg,canStart}
 }
 function recordTable(){
  const n=z.names,one=([r,b])=>[n[r]+' → '+n[b],log[r+'-'+b]||'—']
  const entries=Object.keys(log)
  if(k==='cau')return matrix([['Nhánh','Đỏ → đen','Thuận','Ngược'],...bridgePairs.map(([a,b],j)=>[j+1,...one([a,b]),one([b,a])[1]])],0)
  if(k==='bjt'||k==='jfet')return matrix([['Đỏ → đen','Nháp thử'],...sixPairs.map(one)],0)
  return entries.length?matrix([['Đỏ → đen','Nháp thử'],...entries.map(x=>one(x.split('-').map(Number)))],0):'<p class="hint">Nháp chỉ lưu trong lần thử này.</p>'
 }
 function summary(){
  if(k==='cuon'){
   const a=+v('bandA'),b=+v('bandB'),c=+v('bandC'),L=(10*a+b)*10**c
   return eq('Độ tự cảm · đọc theo Hình 1-19',chain('L','(10a + b) × 10<sup>c</sup> µH','(10 × '+a+' + '+b+') × 10<sup>'+c+'</sup> µH',fmt(L,5)+' µH ±'+v('bandD')+'%'))+eq('Đổi đơn vị',chain('L<sub>mH</sub>',frac('L<sub>µH</sub>','1000'),frac(fmt(L),'1000'),fmt(L/1000,7)+' mH'))+'<p class="hint">DMM kiểm tra mẫu dây riêng có điện trở minh họa 1,8 Ω khi thông. Thay màu không suy ra điện trở dây.</p>'
  }
  if(measuring)return dcResult(z.u,z.res)
  if(k==='cau')return '<p>1 và 2 đo đỏ ở ~1 hoặc ~2, đen ở +. Với 3 và 4, đỏ ở −, đen ở ~1 hoặc ~2. Đảo que cho từng cặp.</p>'+warn('Đã ghi '+Object.keys(log).length+'/8 chiều. Ghi kết luận từng nhánh vào một hàng của Bảng 1-6 sau khi thực đo.')
  if(k==='bjt')return warn(Object.keys(log).length<6?'Đã ghi '+Object.keys(log).length+'/6 chiều. Đỏ chung ở hai lần dẫn gợi ý NPN, đen chung gợi ý PNP.':z.pnp?'Mẫu trang 19 có que đen chung ở chân 3. B là chân 3, loại PNP. Hình minh họa 1 là E và 2 là C. Không áp dụng thứ tự này cho mọi vỏ.':'Mẫu B có que đỏ chung ở chân 2. B là chân 2, loại NPN. Tra datasheet để phân biệt C và E.')
  if(k==='jfet')return warn(Object.keys(log).length<6?'Tìm cặp D–S trước, sau đó kiểm tra G với từng chân còn lại.':'1 và 3 là cặp kênh, 2 là G. Mẫu kênh '+v('jSample').toUpperCase()+'. Điện trở phụ thuộc điểm làm việc và loại máy.')
  if(k==='nguon'&&(z.r<0||z.b<0||z.r===z.b))return warn('Chọn hai điểm đo khác nhau. Với DC, số hiển thị là điện thế tại que đỏ trừ điện thế tại que đen.')
  if(k==='nguon')return eq('Dự kiến khi bật nguồn · '+(z.ac?'điện áp hiệu dụng AC':'chênh lệch điện thế DC'),z.ac?'U<sub>rms</sub> = '+fmt(z.u)+' V ~':chain('U<sub>đỏ−đen</sub>','V<sub>đỏ</sub> − V<sub>đen</sub>',z.r===1?'0 − ('+fmt(z.u)+')':fmt(z.u)+' − 0',fmt((z.r===1?-1:1)*z.u)+' V'))+'<p class="hint">Nguồn mẫu lý tưởng. Với nguồn chỉnh, ghi riêng hai đầu hành trình.</p>'
  if(['led','diode','zener'].includes(k))return junctionAdvice(log['0-1'],log['1-0'],k==='led'?7:k==='zener'?8:5)
  return warn(k==='relay'?'Không cấp điện cho cuộn. COM–NC đóng, COM–NO hở ở relay thường trên hình.':'Hai cuộn độc lập có thể có điện trở khác nhau. DMM chỉ thử thông mạch, không xác nhận cách điện chịu áp.')
 }
 function refresh(){
  z.glow=false
  if(measuring){z.u=qty(db,'lowV','V','V');z.res=qty(db,'lowR');z.broken=get('openGap').checked}
  if(k==='nguon'){
   const idx=+v('supply'),variable=idx===4||idx===5
   get('trimmer').hidden=!variable;z.u=variable?(idx===4?1:-1)*Number(v('vset')):loads[idx];z.ac=idx>=6
   z.names=[variable?'OUT':codeLists[10][idx],z.ac?'0~':'GND']
  }
  if(k==='bjt')z.pnp=v('bjtSample')==='p'
  if(k==='cuon')z.band=[+v('bandA'),+v('bandB'),+v('bandC')<0?9-v('bandC'):+v('bandC'),v('bandD')==='5'?10:11].map(j=>palette[j])
  const out=read()
  get('deckWrap').innerHTML=benchBoard(k,z)
  get('tryLog').innerHTML=recordTable()
  get('guideBox').innerHTML=panel('Cách đọc kết quả',summary(),'graph')
  get('remember').disabled=!out.value
  get('trialTo1')?.remove()
  if(out.value){
   const dest=document.createElement('div');dest.id='trialTo1';get('tryLog').after(dest)
   const [val,unit]=out.value.split(' '),i=z.r,j=z.b,pair=[i,j].sort().join('')
   const item=(s,u)=>({[s]:val,[s+'U']:unit||u})
   if(measuring)offer1(dest,'dc',()=>({...item(k==='ap'?'dcV':'dcI','V'),dcU:String(z.u),dcUU:'V',dcR:String(z.res),dcRU:'Ω'}))
   else if(k==='nguon'){
    const row=+get('supply').value,variable=row===4||row===5
    if(!variable||+get('vset').value===0||+get('vset').value===12)offer1(dest,10,s=>item(s+'m'+(variable?((+get('vset').value===0)===(row===4)?'0':'1'):''),'V'),row)
    else dest.textContent='Chỉnh về hai đầu hành trình để ghi min hoặc max.'
   }else if(k==='relay'||k==='bienap'){
    const key=(k==='relay'?{'01':'rlCoil','23':'rlNC','24':'rlNO'}:{'01':'tr12','23':'tr34','02':'tr13'})[pair]
    if(key)offer1(dest,4,()=>item(key,'Ω'),0)
    else dest.textContent='Cặp này không có hàng tương ứng trong phiếu.'
   }else if(k==='jfet')offer1(dest,9,()=>item('jf'+(i+1)+(j+1),'Ω'),0)
   else if(k==='bjt')offer1(dest,9,s=>item(s+'d'+(i+1)+(j+1),'V'))
   else if(k==='cuon')offer1(dest,4,s=>item(s+'m','Ω'))
   else if(k==='cau'){
    const idx=bridgePairs.findIndex(([a,b])=>a===i&&b===j||a===j&&b===i)
    if(idx>=0)offer1(dest,6,s=>item(s+(bridgePairs[idx][0]===i?'f':'r'),'V'),idx)
   }else if(['led','diode','zener'].includes(k))offer1(dest,{led:7,diode:5,zener:8}[k],s=>item(s+(i===0?'f':'r'),'V'))
  }
  get('remember').onclick=()=>{log[z.r+'-'+z.b]=out.value;refresh()}
  for(const id of ['blackTip','redTip','swapTips','liftTips','tipR','tipB','newTry'])get(id).disabled=on
  get('tipR').value=z.r;get('tipB').value=z.b
  get('blackTip').classList.toggle('blackActive',focus==='b')
  get('redTip').classList.toggle('redActive',focus==='r')
  get('tipHint').textContent=on?'Tắt nguồn thử trước khi đổi cách nối.':'Chạm vào vòng tròn để đặt que '+(focus==='b'?'đen':'đỏ')+'. Hoặc chọn chân ở mục Đặt que và đọc số.'
  if(power){
   get('powerBtn').disabled=!on&&!out.canStart;get('powerBtn').textContent=on?'Tắt nguồn thử':'Bật nguồn thử'
   $$('.benchControls input,.benchControls select').forEach(el=>el.disabled=on&&el.id!=='vset')
  }
  MLDmm.guide(out.msg,power&&(on||out.canStart)?{label:get('powerBtn').textContent,run:()=>get('powerBtn').click()}:null)
 }
 function setPoint(e){const pin=e.target.closest('[data-pin]');if(pin)set(focus,+pin.dataset.pin)}
 get('deckWrap').onclick=setPoint
 get('deckWrap').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();setPoint(e)}}
 get('blackTip').onclick=()=>{focus='b';refresh()};get('redTip').onclick=()=>{focus='r';refresh()}
 get('swapTips').onclick=()=>{[z.r,z.b]=[z.b,z.r];refresh()}
 get('liftTips').onclick=()=>{release();refresh()}
 get('newTry').onclick=()=>stationLab(k)
 if(power){
  get('powerBtn').onclick=()=>{on=!on;refresh()}
  get('stopMeter').onclick=()=>{on=false;release();MLDmm.set({dial:0,sub:0,man:null,ref:null,hold:null,hz:0,red:'v'});refresh();MLDmm.guide('Đã tắt nguồn, nhấc que, vặn núm về OFF và trả dây đỏ về lỗ VΩ.')}
 }else get('isolated').onchange=()=>{if(!get('isolated').checked)release();refresh()}
 $$('.benchControls select,.benchControls input').forEach(el=>{
  el[el.tagName==='SELECT'||el.type==='checkbox'?'onchange':'oninput']=()=>{
   if(el.dataset.k)writeInput(el,db)
   log={};if(el.id!=='vset')release()
   if(k==='nguon'){refresh();sockets()}
   refresh()
  }
 })
 sockets();refresh()
}

benches.push(...stationRows)
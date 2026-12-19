'use strict';
unitSets.A={'µA':1e-6,mA:.001,A:1}
function dcResult(u,r,mv=null,mi=null,real=false){
 if(u==null||!r||u<1||u>12||r<1000||r>100000)return warn('Bài tập mẫu dùng nguồn 1–12 V và điện trở 1–100 kΩ. Nhập đủ hai trị số trong khoảng này.')
 const i=u/r,p=u*i
 return eq('Điện áp hai đầu điện trở · nguồn lý tưởng, dây dẫn lý tưởng',chain('Uᵣ','U<sub>nguồn</sub>',fmt(u)+' V'))+
 eq('Dòng qua tải · quy đổi điện trở về Ω',chain('I',frac('Uᵣ','R'),frac(fmt(u),fmt(r))+' A',fmt(i,9)+' A',fmt(i*1000,6)+' mA'))+
 eq('Công suất trên điện trở',chain('P','Uᵣ × I',fmt(u)+' × '+fmt(i,9)+' W',fmt(p*1000,6)+' mW'))+
 (real?deviation('Sai số áp · V','U',mv,u)+deviation('Sai số dòng · mA','I',mi==null?null:mi*1000,i*1000):'')
}
function dcInputs(){
 return warn('Bài tập bổ sung về tải thuần trở, không phải bảng của giảng viên. Chỉ nhập số khi đúng mạch và đúng chiều quy ước. Đo áp và đo dòng ở hai lần riêng.')+
 '<div class="fields">'+ctrl(rec,'dcU','Nguồn ghi trên mạch','V','V')+ctrl(rec,'dcR','Điện trở','kΩ','R')+ctrl(rec,'dcV','DMM · áp trên R (B so với C)','V','V','','text')+ctrl(rec,'dcI','DMM · dòng qua khe A–B','mA','A','','text')+'</div>'
}
function dcValues(){
 const u=qty(rec,'dcU','V','V'),r=qty(rec,'dcR'),mv=qty(rec,'dcV','V','V',true),mi=qty(rec,'dcI','mA','A',true)
 return dcResult(u,r,mv,mi,true)+((mv!=null&&mv<0)||(mi!=null&&mi<0)?warn('Có số âm. Kiểm tra thứ tự que đo và cực nguồn trước khi dùng sai số.'):'')
}
function xyPlot(a,b,obtuse){
 const ang=Math.asin(Math.min(1,b/a)),phi=obtuse?Math.PI-ang:ang
 const coords=Array.from({length:501},(_,j)=>[286+158*Math.sin(j*Math.PI/250),166-112*Math.sin(j*Math.PI/250+phi)])
 const y=112*b/a
 let g='<rect width="580" height="338" rx="15" fill="#102838"/>'
 for(let j=0;j<=12;j++)g+=line(46+j*40,26,46+j*40,306,j===6?'#94aaba':'#29465c',1)
 for(let j=0;j<=8;j++)g+=line(46,26+j*35,526,26+j*35,j===4?'#94aaba':'#29465c',1)
 g+=divisions(286,166,40,35,12,8)
 g+=poly(coords,'#72edcd',3)
 for(const [x,h,txt,c] of [[81,112,'A','#ffcb71'],[286,y,'B','#eef6ff']]){
  g+=line(x,166-h,x,166+h,c,2)
  for(const sign of [-1,1])g+=line(x-8,166+sign*h,x+8,166+sign*h,c,2)+dot(x,166+sign*h,c,4)
  g+=textSVG(x+14,159,txt,'start',c,18)
 }
 return svg(580,338,g+textSVG(286,18,'Y · CHB','middle','#e2eff2',14)+textSVG(530,170,'X · CHA','start','#e2eff2',12),'Minh họa chuẩn hóa theo tỉ số B/A, A là chiều cao toàn phần, B là khoảng cách hai giao điểm với trục dọc')
}
function xyResult(d,p='xy'){
 const a=parseN(d[p+'a']),b=parseN(d[p+'b']),tilt=d[p+'tilt']||'unknown'
 if(!a||b===null||b>a)return warn('Đo A và B theo cùng trục dọc, cùng thang. Cần A > 0 và 0 ≤ B ≤ A. Để trống nếu chưa đo.')
 const x=Math.asin(b/a)*180/Math.PI,valid=tilt==='up'||tilt==='down'||a===b
 const c=tilt==='down'
 return (valid?xyPlot(a,b,c):'')+eq('Tỉ số trên trục Y',chain('|sin φ|',frac('B','A'),frac(fmt(b),fmt(a)),fmt(b/a,6)))+
 eq('Góc chính · máy tính ở chế độ độ',chain('α','arcsin('+frac('B','A')+')','arcsin('+frac(fmt(b),fmt(a))+')',fmt(x,3)+'°'))+
 (valid?eq('Độ lớn góc lệch pha',c?chain('|φ|','180° − α','180° − '+fmt(x,3)+'°',fmt(180-x,3)+'°'):chain('|φ|','α',fmt(x,3)+'°')):warn('Có hai khả năng '+fmt(x,3)+'° hoặc '+fmt(180-x,3)+'°. Chọn hướng nghiêng của vệt khi hai kênh không bị đảo cực.'))+
 '<p class="hint">Hai sóng sin cùng tần số, tâm ở gốc. Hình minh họa chuẩn hóa, không biểu thị biên độ thật. Muốn biết kênh nào sớm hơn, chuyển về chế độ hai kênh theo thời gian.</p>'
}
function xyInputs(d,p='xy'){
 return '<div class="fields">'+ctrl(d,p+'a','A · chiều cao toàn vệt','ô')+ctrl(d,p+'b','B · khoảng trên trục Y khi X = 0','ô')+selectField(d,p+'tilt','Hướng vệt từ trái sang phải',[['unknown','Chưa xác định'],['up','Nghiêng lên'],['down','Nghiêng xuống']],'unknown')+'</div>'
}
function phaseLab(){
 const d={xya:'6',xyb:'3',xytilt:'up'}
 $('#work').innerHTML='<div class="bench">'+panel('Hai kênh theo thời gian','<div id="dualWave"></div><label class="field"><span id="phiLab"></span><input id="angPhase" type="range" value="30" min="-180" max="180"></label><p class="hint">Tín hiệu cùng tần số 1 kHz. Dấu + chỉ CH2 sớm. Thử đổi từ +30° sang −30° rồi xem vệt X–Y có đổi không.</p><div id="deltaShow"></div>','wave')+panel('Màn hình X–Y','<div id="ellipse"></div><div class="stationSwitch"><a href="#baocao/xy" class="btn pale">Nhập số X–Y</a><a class="btn" href="#baocao/pha">Nhập Δt / T</a></div>','graph')+'</div>'+warn('Chỉ dùng hai tín hiệu chung mốc được giảng viên cho phép. CHA vào X và CHB vào Y. Chỉnh hai kênh về GND để đặt tâm, sau đó chọn DC. Đọc A và B theo trục dọc như trang 24.')
 function change(){
  const phi=+$('#angPhase').value,m=Math.abs(phi),shift=phi>0?'Sớm hơn':'Trễ hơn'
  d.xyb=String(+(6*Math.abs(Math.sin(m*Math.PI/180))).toFixed(6));d.xytilt=m>90?'down':'up'
  $('#phiLab').textContent='CH2 so với CH1   '+(phi>0?'+':'')+phi+'°'
  $('#dualWave').innerHTML=phasePlot(360,m,shift)
  $('#deltaShow').innerHTML=eq('Độ lệch thời gian · T = 1 ms',chain('Δt',frac('|φ|','360°')+' × T',frac(m+'°','360°')+' × 1 ms',fmt(m/360,5)+' ms'))
  $('#ellipse').innerHTML=xyResult(d)
  offer1($('#ellipse'),'xy',()=>({...d,pt:'4',pg:fmt(m/90,7),ps:'0,25',psU:'ms',pl:shift}),null,'Ghi cả X–Y và Δt vào báo cáo')
 }
 $('#angPhase').oninput=change;change()
}
function parseMeter(v){
 if(v==null||String(v).trim()==='')return null
 if(/^ol$/i.test(String(v).trim()))return 'OL'
 const n=parseN(String(v).replace(/\s*V$/i,''))
 return n===null?'invalid':n
}
function junctionAdvice(f,r,n){
 const a=parseMeter(f),b=parseMeter(r)
 let advice=''
 if(a==='invalid'||b==='invalid')advice='Nhập số không âm hoặc OL. Chọn V hoặc mV đúng với màn hình.'
 else if(a===null||b===null)advice='Cần cả hai chiều. Nhập số hiển thị hoặc OL. Ô để trống là chưa đo.'
 else if(a==='OL'&&b==='OL')advice='Cả hai chiều đều OL. Kiểm tra tiếp xúc, cách ly linh kiện và đo lại.'+(n===7?' LED có thể cần áp thử lớn hơn khả năng DMM.':' Có thể hở mạch.')
 else if(a==='OL')advice='Chiều dự kiến thuận lại báo OL. Kiểm tra thứ tự que, dấu K và tên cột.'
 else if(b!=='OL')advice=a<.05&&b<.05?'Hai chiều gần 0 V. Kiểm tra chập chân hoặc hai đầu kim đang chạm nhau.':'Đo được số cả hai chiều. Kiểm tra nhánh song song, sơ đồ chân và tiếp xúc.'
 else if(a<.05)advice='Số đo thuận rất thấp. Kiểm tra dây và tiếp xúc trước khi đánh dấu.'
 else advice='Mẫu dẫn một chiều, ngược hiện OL. Đối chiếu đặc tính đúng loại và điều kiện đo.'
 if(n===8)advice+=' Ghi Vz đọc từ mã hoặc datasheet. Không lấy số thuận trên DMM làm Vz.'
 return warn(advice)
}
function meterInput(s,k){
 const raw=rec[s+k]?.trim()
 if(!raw||/^ol$/i.test(raw))return raw||null
 return qty(rec,s+k,'V','V')??'invalid'
}
function leadHint(n,i){
 if(n===6){
 const names=['~1','~2','+','−'],[a,b]=bridgePairs[i]
 return 'Nhánh '+(i+1)+' · thuận đỏ '+names[a]+', đen '+names[b]+'. Đảo que để đo ngược.'
 }
 return 'Thuận đỏ A, đen K. Ngược đỏ K, đen A.'
}
function trueTest(n,s,i){
 if(n===4){
 const x=reading(rec,s+'m','Ω','R')
 return warn(x==='OL'?'OL · Kiểm tra tiếp xúc và thang đo trước khi kết luận đứt dây.':x==='—'?'Nhập điện trở dây quấn khi đã cách ly. Giá trị trong bảng là độ tự cảm đọc từ thân.':'Dây quấn đo được '+esc(x)+'. Điện trở thấp chưa đủ chứng minh cuộn không bị chập vòng.')
 }
 if(n>=5&&n<=8)return '<p class="hint">'+leadHint(n,i)+'</p>'+junctionAdvice(meterInput(s,'f'),meterInput(s,'r'),n)
 if(n===9){
  const complete=sixPairs.map(([r,b])=>[r,b,meterInput(s,'d'+(r+1)+(b+1))])
  if(complete.some(x=>x[2]==='invalid'))return warn('Kiểm tra lại các lần đo. Chỉ nhập số không âm hoặc OL.')
  const count=complete.filter(x=>x[2]!=null).length
  if(count<6)return warn('Đã ghi '+count+'/6 chiều. Điền cả các lần hiện OL để tìm chân B.')
  const forward=complete.filter(x=>typeof x[2]==='number'&&x[2]>.05)
  if(forward.length===2&&complete.filter(x=>x[2]==='OL').length===4){
   const [a,b]=forward,sameR=a[0]===b[0]
   if(sameR||a[1]===b[1]){
    const type=sameR?'NPN':'PNP',base=1+a[sameR?0:1]
    return warn('Hai lần dẫn có que '+(sameR?'đỏ':'đen')+' chung tại chân '+base+'. Gợi ý B = '+base+', loại '+type+'. '+(rec[s+'type']&&rec[s+'type']!==type?'Loại đã chọn khác với dấu hiệu đo. ':'')+'Đối chiếu đúng datasheet và hướng nhìn trước khi xác nhận C, E.')
   }
  }
  return warn('Chưa thấy đúng hai lần dẫn có chung một que. Kiểm tra DMM, tiếp xúc và loại linh kiện.')
 }
 if(n===10){
  const flexible=[4,5].includes(i)
  const col=(key,side='')=>qty(rec,s+key+side,'V','V',true)
  if(flexible){
   const low=col('m',0),high=col('m',1)
   return (low!=null&&high!=null&&low>high?warn('Mức nhỏ nhất đang lớn hơn mức lớn nhất. Kiểm tra thứ tự và dấu.'): '')+[0,1].map(j=>{
    const nominal=col('n',j),m=col('m',j)
    if(m==null||nominal==null)return ''
    return nominal===0?eq('Độ lệch tuyệt đối ở mốc 0 V',chain('ΔU','|U<sub>đo</sub> − U₀|','|'+fmt(m)+' − 0|',fmt(Math.abs(m))+' V')):deviation('Sai số ở mức '+(j?'lớn nhất':'nhỏ nhất'),'U',m,nominal)
   }).join('')
  }
  const a=rec[s+'n']?.trim()?col('n'):loads[i],b=col('m')
  if(b==null||!a)return warn('Cần trị số danh định khác 0 và số đo điện áp.')
  if(i>=6&&(a<0||b<0))return warn('Số hiệu dụng AC phải không âm. Kiểm tra chế độ DMM.')
  return deviation('Sai lệch điện áp · V','U',b,a)+(a*b<0?warn('Khác dấu với điện áp ghi. Kiểm tra cực và mốc GND.'): '')
 }
 return ''
}
function practiceNotes(n){
 const entries=codeLists[n].map((v,i)=>{
 const s=prefix(n,i),name=pairTitle(n,i)
 if(n===4)return [name,reading(rec,s+'m','Ω','R')]
 if(n<9)return [name,reading(rec,s+'f','V','V'),reading(rec,s+'r','V','V')]
 return [name,...sixPairs.map(([a,b])=>reading(rec,s+'d'+(a+1)+(b+1),'V','V')),rec[s+'pin']||'—']
 }).filter(r=>r.slice(1).some(x=>x!=='—'))
 return entries.length?[[...(n===4?['Mã','Dây quấn']:n===9?['Mã',...jNames,'Chân']:['Mã','Thuận','Ngược'])],...entries]:[]
}

// Các phép thử bổ sung ở trang 14 và 20 thuộc cả bài, không gắn với riêng L1 hoặc T11.
const subTests={
 4:{name:'Biến áp và relay',items:[['tr12','Biến áp · 1–2'],['tr34','Biến áp · 3–4'],['tr13','Biến áp · 1–3'],['rlCoil','Relay · A1–A2'],['rlNC','Relay · COM–NC'],['rlNO','Relay · COM–NO']],
 intro:'Đã cách ly hoàn toàn, relay ở trạng thái không cấp điện. Số chân theo hình mô phỏng. Ghi cách đối chiếu với ký hiệu thực vào ô quan sát.'},
 9:{name:'JFET',items:sixPairs.map(([a,b],i)=>['jf'+(a+1)+(b+1),'Đỏ → đen · '+jNames[i]]),
 intro:'Trang 20 · Dùng thang Ω theo hướng dẫn của máy. Ghi cả sáu chiều. Gợi ý dành cho DMM có que đỏ dương khi đo Ω và đủ điện áp thử.'}
}
function subForm(n){
 const {name,items,intro}=subTests[n]
 return '<details class="inner"><summary>'+name+' · ghi sáu số đo bằng Ω</summary><p class="hint">'+intro+'</p><div class="fields">'+items.map(([k,l])=>ctrl(rec,k,l,'Ω','R','Số hoặc OL','text')).join('')+'</div></details>'
}
function subRows(n){
 const spec=subTests[n]
 if(!spec)return []
 const rows=spec.items.filter(([k])=>rec[k]?.trim()).map(([k,l])=>[l,reading(rec,k,'Ω','R')])
 return rows.length?[[spec.name,'DMM · Ω'],...rows]:[]
}
function subGuide(n){
 const rows=subRows(n)
 if(!rows.length)return ''
 if(rows.some(row=>row[1]==='—'))return warn('Có ô chưa hợp lệ. Ghi số không âm rồi chọn đơn vị hoặc nhập OL khi máy hiển thị OL.')
 const val=k=>/^ol$/i.test(rec[k]?.trim())?'OL':qty(rec,k,'Ω','R')
 if(n===4){
  const notes=[]
  if(val('tr13')!=null&&val('tr13')!=='OL')notes.push('Kiểm tra lại sơ đồ cuộn. Hai cuộn độc lập trong mẫu không thông nhau.')
  if(['tr12','tr34','rlCoil'].some(k=>val(k)==='OL'))notes.push('Có cuộn báo OL. Kiểm tra thang đo, tiếp xúc và đúng cặp chân trước khi kết luận.')
  if(val('rlNC')==='OL'||(val('rlNO')!=null&&val('rlNO')!=='OL'))notes.push('Tiếp điểm khác mẫu relay thường chưa cấp điện. Đối chiếu COM, NC và NO trên sơ đồ vỏ.')
  return warn(notes.join(' ')||'Đối chiếu từng cuộn với tài liệu của bộ thí nghiệm. Chỉ đo thông mạch chưa đủ để xác nhận cách điện hay chập vòng.')
 }
 if(rows.length<7)return warn('Đã ghi '+(rows.length-1)+'/6 chiều. Đảo que cho từng cặp chân JFET.')
 const v=(a,b)=>val('jf'+a+b)
 for(const g of [1,2,3]){
  const [a,b]=[1,2,3].filter(i=>i!==g)
  const u=v(a,b),w=v(b,a)
  if(!(u>0&&w>0))continue
  const ch=[a,b].every(t=>v(g,t)>0&&v(t,g)==='OL')?'N':[a,b].every(t=>v(t,g)>0&&v(g,t)==='OL')?'P':''
  if(!ch)continue
  return eq('Độ chênh khi đảo chiều · cặp '+a+'–'+b,chain('ΔR','|R<sub>'+a+b+'</sub> − R<sub>'+b+a+'</sub>|','|'+fmt(u)+' − '+fmt(w)+'|',fmt(Math.abs(u-w))+' Ω'))+
   warn('Nếu hai giá trị của cặp '+a+'–'+b+' coi như bằng nhau trong sai số đo thì đây là cặp D–S, G = '+g+'. Hai phép thử với G gợi ý kênh '+ch+'. Tra datasheet để xác nhận và phân biệt D với S.')
 }
 return warn('Không đủ căn cứ để xác định G. Đo lại từng cặp, kiểm tra cực tính que ở thang Ω và tra datasheet.')
}
function reportGaps(n,i){
 const s=prefix(n,i),gap=[]
 if(n===1){if(!qty(rec,s+'n'))gap.push('giá trị đọc');if(qty(rec,s+'m')==null)gap.push('DMM')}
 if(n===2&&reading(rec,s+'m')==='—')gap.push('R₁₃')
 if(n===3&&!(qty(rec,s+'n','µF','F')>0||capValue(s)>0))gap.push('điện dung')
 if(n===4&&!qty(rec,s+'n','mH','L'))gap.push('độ tự cảm')
 if(n===8&&!qty(rec,s+'z','V','V'))gap.push('Vz')
 if(n===9&&!['NPN','PNP'].includes(rec[s+'type']))gap.push('loại')
 if(n>=2&&n<=9&&!['good','bad'].includes(validVerdict(s,n)))gap.push('tình trạng')
 if(n===10){
  const voltage=k=>qty(rec,s+k,'V','V',true)
  if([4,5].includes(i)){
   if(['n0','n1','m0','m1'].some(k=>voltage(k)==null))gap.push('hai đầu hành trình')
   else if(voltage('n0')>voltage('n1')||voltage('m0')>voltage('m1'))gap.push('thứ tự nhỏ → lớn')
  }else{
   if(rec[s+'n']?.trim()&&(!voltage('n')||(i>=6&&voltage('n')<0)))gap.push('mức ghi')
   if(voltage('m')==null||(i>=6&&voltage('m')<0))gap.push('số đo')
  }
 }
 return gap
}
function auditTables(){
 let total=0,done=0
 const content=codeLists.slice(1).map((list,index)=>{
  const n=index+1,gaps=list.map((_,i)=>reportGaps(n,i)),idx=gaps.findIndex(r=>r.length),count=gaps.filter(r=>!r.length).length
  total+=list.length;done+=count
  return '<button class="reviewRow" data-review="'+n+'" data-first="'+Math.max(0,idx)+'"><span><b>1-'+n+' · '+titles[n]+'</b><small>'+(idx<0?'Đã điền đủ ô chính':esc(pairTitle(n,idx))+' · còn thiếu hoặc cần kiểm tra '+gaps[idx].join(', '))+'</small></span><strong>'+count+'/'+list.length+'</strong>'+ic('next',16)+'</button>'
 }).join('')
 return '<h3>Rà soát 10 bảng · '+done+'/'+total+'</h3><p class="hint">Đếm linh kiện và ngõ nguồn đã điền các ô chính. Chọn một hàng để đến ô còn thiếu đầu tiên. Nháp đo và nhận xét được kiểm tra riêng khi bạn xem lại.</p><div class="reviewGrid">'+content+'</div>'
}


// Bài tập trang 24. Tín hiệu nguồn cố định khi đổi thang quan sát.
function generatorLab(){
 const port=(id,name)=>'<button id="'+id+'" type="button" class="btn" aria-pressed="false">'+name+'</button>'
 const opts=(id,label,values,v,u)=>stationSelect(id,label,values.map(x=>[x,fmt(x)+' '+u]),v)
 const left='<div id="connections"></div><div class="stationSwitch">'+port('attachGround','1. Kẹp GND')+port('attachSignal','2. Đặt đầu dò')+port('enableOut','3. Bật OUT')+'</div><p id="genHelp" class="hint" aria-live="polite"></p><div class="capopts">'+
 stationSelect('genSource','Nguồn tín hiệu',[['sin','Máy phát sin'],['square','CAL của OSC']],'sin')+
 stationSelect('couple','CH1 · đầu vào',['GND','DC','AC'],'GND')+'</div><div id="genConfig" class="capopts">'+
 opts('genV','Biên độ đỉnh–đỉnh',[1,2,4,6,8,10],8,'Vpp')+opts('genF','Tần số',[100,250,500,1000,2000,5000],1000,'Hz')+'</div>'+
 '<p class="hint" id="genTarget"></p>'
 const right='<div id="genScreen"></div><div class="capopts">'+opts('vertScale','Volt / div',[.05,.1,.2,.5,1,2,5],2,'V')+opts('timeScale','Time / div',[.02,.05,.1,.2,.5,1,2,5],.2,'ms')+'</div><div id="genFeedback"></div><div class="stationSwitch"><button class="btn pale" id="fitGen">Chọn thang vừa lưới</button><a class="link" href="#lab/osc">Tập đếm ô →</a></div>'
 $('#work').innerHTML='<div class="bench">'+panel('Máy phát và dây đo',left,'bolt')+panel('Máy hiện sóng · CH1',right,'wave')+'</div><div id="genEq"></div>'+warn('Mẫu lý tưởng, đầu dò ×1, không có điện áp lệch DC. Hình chỉ dùng ngõ ra thấp áp và điểm chung được phép của bộ thí nghiệm. GND ở công tắc CH1 dùng để đặt đường 0. Kẹp mass là dây nối riêng. Xác nhận đúng mốc với giảng viên trước khi nối trên máy thật.')
 let earth=false,tip=false,out=false
 const el=id=>document.getElementById(id)
 const cal=()=>el('genSource').value==='square'
 function wireImage(c,active){
  let g='<rect width="580" height="208" rx="16" fill="#eff5f8"/>'
  const plug=(x,y,l,col)=>dot(x,y,'#9cabb9',17)+dot(x,y,'white',14)+dot(x,y,col,10)+dot(x,y,'#0a2237',5)+textSVG(x,l==='GND'?y-29:y+36,l,'middle','#233d54',14)
  g+='<rect x="18" y="17" width="223" height="170" rx="12" fill="#fff"/><rect x="389" y="17" width="172" height="170" rx="12" fill="#fff"/>'
  g+=textSVG(128,49,c?'OSC · CỔNG CAL':'MÁY PHÁT SIN','middle','#36536a',16)+textSVG(475,49,'ĐẦU DÒ ×1','middle','#36536a',16)
  g+=plug(73,113,'GND','#293845')+plug(185,113,c?'CAL':'OUT',active?'#05bc88':'#8394a8')+plug(475,113,'CH1','#00846e')
  const curve=(path,color,w)=>'<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>'
  g+=curve('M475 113 Q400 113 333 113','#344754',12)
  g+=curve('M332 113 C318 113 306 196 203 196 Q95 196 '+(earth?'73 113':'119 171'),'#1f3542',6)
  g+=curve('M333 113 L'+(tip?'185 113':'270 90'),'#c34636',7)
  if(earth)g+=dot(73,113,'#142837',11)+dot(73,113,'#8d9faa',5)
  if(tip)g+=dot(185,113,'#c34636',8)+dot(185,113,'#f8e7cd',4)
  return svg(580,208,g,'Kẹp mass '+(earth?'đã nối GND':'đang rời')+'. Đầu dò '+(tip?'đã nối':'đang rời'))
 }
 function update(){
  const c=cal(),V=c?2:+el('genV').value,f=c?1000:+el('genF').value,T=1/f,sv=+el('vertScale').value,st=+el('timeScale').value/1e3
  const x=T/st,y=V/sv,ready=earth&&tip&&(c||out),ref=el('couple').value==='GND'
  el('genConfig').hidden=c;el('enableOut').hidden=c
  el('enableOut').disabled=!earth||!tip
  el('attachGround').disabled=tip||out;el('attachSignal').disabled=!earth||out;el('genSource').disabled=out
  for(const [key,b,a,z] of [['attachGround',earth,'1. Kẹp GND','Tháo kẹp'],['attachSignal',tip,'2. Đặt đầu dò','Nhấc đầu dò'],['enableOut',out,'3. Bật OUT','Tắt OUT']]){
   const e=el(key);e.setAttribute('aria-pressed',String(b));e.classList.toggle('primary',b);e.textContent=b?z:a
  }
  $('#labReport').href=c?'#baocao/cal':'#baocao/osc'
  el('genTarget').textContent=c?'Tín hiệu CAL trên máy theo giáo trình là sóng vuông 2 Vpp, 1 kHz. Chọn GND để lấy tâm, sau đó chuyển sang AC.':'Hình 1-30 yêu cầu 4 sin(2000πt) V. Chọn 8 Vpp, 1 kHz, offset 0 V. Sau khi lấy đường 0 hãy chuyển CH1 sang DC.'
  el('connections').innerHTML=wireImage(c,ready)
  el('genHelp').textContent=!earth?'Kẹp dây mass của đầu dò vào GND của nguồn tín hiệu.':!tip?'Đặt mũi đầu dò vào '+(c?'vòng CAL.':'điểm tín hiệu OUT.') :!ready?'Đã nối hai dây. Bật ngõ ra của máy phát.':ref?'Đường sáng ở giữa là mốc 0 V. Chuyển CH1 sang '+(c?'AC.':'DC.'):'Đếm độ cao từ đáy tới đỉnh và khoảng ngang giữa hai đỉnh liên tiếp.'
  const o={x,y,sv,st,V,T,f,probe:1}
  let view=drawScope(o,c?'square':'sin',true)
  if(!ready||ref)view=drawScope({...o,T:null,V:null},'sin',true).replace('Chờ đủ kích thước và thang đo',ref?'GND  ·  Mốc 0 V':'Chưa có tín hiệu').replace('</svg>',(ref?line(50,178,530,178,'#69ecca',3):'')+'</svg>')
  el('genScreen').innerHTML=view
  const guide=[y>8?'Vệt vượt chiều cao. Tăng V/div.':y<1?'Vệt thấp. Giảm V/div.':'',x>10?'Chưa đủ một chu kỳ. Tăng Time/div.':x<.25?'Quá nhiều chu kỳ. Giảm Time/div.':'',!c&&(V!==8||f!==1000)?'Tín hiệu khác yêu cầu Hình 1-30.':''].filter(Boolean)
  el('genFeedback').innerHTML=ready&&!ref?warn(guide.join(' ')||'Vệt nằm trong lưới 10 × 8 ô. '+(c?'So với chuẩn CAL.':'Đúng thông số Hình 1-30.')):''
  el('genEq').innerHTML=ready&&!ref?panel('Số ô theo thang đang chọn',eq('Số ô dọc',chain('Nᵧ',frac('Vₚₚ','Sᵥ'),frac(fmt(V),fmt(sv)),fmt(y)+' ô'))+eq('Số ô ngang',chain('Nₓ',frac('1','f × Sₜ'),frac('1',fmt(f)+' × '+fmt(st,8)),fmt(x)+' ô'))+(x<=10&&x>=.25&&y<=8?scopeEq(o):''),'graph'):''
  if(ready&&!ref&&x<=10&&x>=.25&&y<=8)copyWave1(el('genEq'),o,c?'cal':'osc')
 }
 el('attachGround').onclick=()=>{earth=!earth;update()}
 el('attachSignal').onclick=()=>{tip=!tip;update()}
 el('enableOut').onclick=()=>{out=!out;update()}
 el('genSource').onchange=()=>{earth=tip=out=false;el('couple').value='GND';update()}
 el('fitGen').onclick=()=>{
  const choose=(id,target)=>{const e=el(id);e.value=[...e.options].map(o=>+o.value).find(v=>v>=target)??e.options[e.length-1].value}
  choose('vertScale',(cal()?2:+el('genV').value)/5);choose('timeScale',200/(cal()?1000:+el('genF').value));update()
 }
 for(const k of ['genV','genF','timeScale','vertScale','couple'])el(k).onchange=update
 update()
}
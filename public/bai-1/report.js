'use strict';
const titles=['','Điện trở','Biến trở','Tụ điện','Cuộn dây','Diode','Diode cầu','LED','Diode Zener','Transistor','Khối nguồn']
const pg=[0,10,11,13,14,15,16,16,17,20,20]
const pdfPage=p=>p-(p>=22?6:5)
const guides=[
 '',
 'Đọc vòng màu rồi đo Ω trên linh kiện đã cách ly. Rút dây nối ngoài, xác nhận hết điện. Đen cắm COM, đỏ cắm VΩ, mỗi que chạm một đầu.',
 'Đo 1–3 để ghi giá trị. Ở mỗi vị trí núm, giữ nguyên góc khi đổi que giữa 1–2 và 2–3. Xoay chậm để kiểm tra có mất tiếp xúc hay không trước khi chọn tình trạng.',
 'Đọc trị số trên thân hoặc tra mã. Ngắt mạch và nhờ giảng viên hướng dẫn xả an toàn, kiểm tra hết điện trước khi đo C. Chú ý cực tính tụ hóa. Mã 104 tương ứng 100 000 pF.',
 'Đọc độ tự cảm trên thân cuộn dây. Dùng DMM thang Ω kiểm tra thông mạch khi đã cách ly. Số Ω của dây quấn không phải độ tự cảm. Kiểm tra riêng cuộn biến áp và relay theo yêu cầu trang 14.',
 'Ngắt nguồn. Thang diode, đỏ vào A và đen vào K, sau đó đảo chiều. Diode silic tốt thường có sụt áp thuận, chiều ngược hiện OL. Kiểm tra lại tiếp xúc trước khi kết luận.',
 'Đã tách nguồn. Thử từng nhánh bằng thang diode rồi đảo que. Cả bốn nhánh đều cần đo hai chiều. Dùng đúng ký hiệu in trên vỏ.',
 'Dùng thang diode, đỏ vào A, đen vào K, thử cả hai chiều. Một số DMM không đủ điện áp để làm LED sáng. Trang 16 mô tả thang Ω thấp, ở đây minh họa thang diode của DMM hỗ trợ LED. Hai lần OL chưa đủ để kết luận hỏng.',
 'Ghi điện áp Zener định mức theo mã linh kiện. Thử tiếp giáp bằng thang diode khi đã tách nguồn. Sụt áp thuận trên máy không phải Vz.',
 'Tách linh kiện khỏi nguồn. Đo sáu chiều giữa ba chân bằng thang diode. Nếu que đỏ chung tại B cho hai lần dẫn thì thường là NPN, đen chung là PNP. Đối chiếu datasheet để xác nhận C và E.',
 'Chỉ đo các đầu điện áp thấp trên kit được giảng viên chỉ định. Que đen COM, đỏ VΩ. Đo song song, chọn DCV hoặc ACV đúng đầu ra. Dùng đúng mốc GND hoặc 0~ theo sơ đồ kit. Không cắm vào cổng dòng điện.'
]
const extras={dc:['Đo áp và dòng DC',7],chia:['Ảnh hưởng của VOM',22],cal:['Sóng chuẩn CAL',24],osc:['Hình 1-30 · Sóng sin',24],pha:['Độ lệch pha',23],xy:['Pha trên màn hình X–Y',24],note:['Nhận xét & vấn đáp',6]}
const order=['1','2','3','4','5','6','7','8','9','10',...Object.keys(extras)]
const statusList=[['','Chưa kết luận'],['good','Còn tốt'],['bad','Hư']]
const actualTitle=k=>titles[k]||extras[k]?.[0]
const tag=k=>titles[k]?'Bảng 1-'+k:k==='dc'?'Luyện thêm':k==='chia'?'Mục 11':k==='osc'?'Mục 14':k==='note'?'Tổng kết':'Mục 12'
const prefix=(n,i)=>'t'+n+'_'+i+'_'
const pairTitle=(n,j)=>rec[prefix(n,j)+'code']?.trim()||codeLists[n][j]
let reportID='1',pick=Array(11).fill(0),selected=1
function reportPage(id){
 const k=reportID=order.includes(id)?id:'1'
 selected=Number(k)||0
 $('#main').innerHTML=heading('Sổ thực hành','<button class="btn" data-act="copy">'+ic('copy')+'Sao chép</button><button class="btn primary" data-act="print">'+ic('print')+'In / PDF</button>')+
 '<div class="reports"><aside class="card directory"><h3>Mục lục báo cáo</h3>'+order.map(t=>'<a class="'+(k===t?'chosen':'')+'" href="#baocao/'+t+'"><span>'+(titles[t]?'1-'+t:ic(t==='note'?'book':'wave',16))+'</span>'+actualTitle(t)+'</a>').join('')+'</aside><section class="records">'+
 '<div class="card student">'+ctrl(rec,'name','Họ và tên','','','Sinh viên','text')+ctrl(rec,'student','MSSV','','','Mã số','text')+ctrl(rec,'group','Nhóm','','','Nhóm','text')+ctrl(rec,'date','Ngày đo','','','','date')+'</div>'+
 '<div class="mobile-select"><select id="selectPage" aria-label="Chuyển bảng">'+opt(order.map(v=>[v,tag(v)+' · '+actualTitle(v)]),k)+'</select></div><section id="entry"></section><section id="outcome"></section>'+
 '<div class="bottomNav">'+(order.indexOf(k)>0?'<a href="#baocao/'+order[order.indexOf(k)-1]+'">‹ Mục trước</a>':'<span></span>')+(order.indexOf(k)<order.length-1?'<a href="#baocao/'+order[order.indexOf(k)+1]+'">Mục tiếp ›</a>':'')+'</div></section></div>'
 drawEntry()
}
function notes(id,label,ph='Ghi quan sát của bạn…'){return '<label class="field"><span>'+label+'</span><textarea rows="2" data-k="'+id+'" maxlength="1600" placeholder="'+ph+'">'+esc(rec[id])+'</textarea></label>'}
function posFields(s){
 return '<div class="minigrid"><strong>Núm</strong><strong>R₁₂</strong><strong>R₂₃</strong>'+[0,25,50,75,100].map((v,j)=>'<span>'+v+'%</span>'+['a','b'].map((x,i)=>ctrl(rec,s+x+j,'<span class="sr">R'+(i?'23':'12')+' tại '+v+'%</span>','kΩ','R')).join('')).join('')+'</div>'
}
function testInfo(n,s){
 let html=''
 if(n==1){
 html='<div class="fields">'+ctrl(rec,s+'n','Đọc trên thân','kΩ','R')+ctrl(rec,s+'tol','Dung sai','%')+ctrl(rec,s+'m','DMM · Giá trị đo','kΩ','R')+'</div><button class="btn pale" data-act="color">'+ic('resistor')+'Đọc theo vòng màu</button>'
 }else if(n==2){
 html=ctrl(rec,s+'m','DMM · R₁₃ giữa hai biên','kΩ','R')+'<details class="inner" open><summary>Nháp đo từng cặp ở cùng vị trí núm</summary>'+posFields(s)+'</details>'
 }else if(n===3||n===4){
 const g=n===3?'F':'L',u=n===3?'µF':'mH'
 html='<div class="fields">'+ctrl(rec,s+'n',n===3?'Điện dung ghi trên thân':'Độ tự cảm ghi trên thân',u,g)+(n===3?ctrl(rec,s+'m','Đo bằng máy có thang C',u,g):ctrl(rec,s+'m','Điện trở dây quấn · DMM','Ω','R','Số hoặc OL','text'))+'</div>'
 if(n===3)html+='<div class="fields">'+ctrl(rec,s+'mark','Mã trên tụ (nếu có)','','','104, 104K, 102…','text')+selectField(rec,s+'style','Cách ghi',[['','Mã thông dụng · hỏi lại với 470'],['code','Mã ba số · ab × 10ᶜ'],['pf','Ghi trực tiếp theo pF']])+ctrl(rec,s+'tol','Dung sai đối xứng','%','','Theo ký hiệu hoặc tài liệu')+'</div><p class="hint">Chỉ cần điền ô điện dung trên thân hoặc mã tụ. Ô DMM dùng để tính và ghi nháp. Đừng dùng mức điện áp ghi trên vỏ làm giá trị điện dung.</p>'
 }else if(n<=8){
 if(n===8)html=ctrl(rec,s+'z','Vz theo ký hiệu','V','V')
 html+='<div class="fields">'+ctrl(rec,s+'f','DMM · Thuận','V','V','Số hoặc OL','text')+ctrl(rec,s+'r','DMM · Ngược','V','V','Số hoặc OL','text')+'</div>'
 }else if(n===9){
 html='<div class="fields">'+selectField(rec,s+'type','Loại transistor',['','NPN','PNP'])+ctrl(rec,s+'pin','Chân theo hướng nhìn','','','Ví dụ E–C–B','text')+'</div><details class="inner"><summary>Sáu lần đo BJT · que đỏ → que đen</summary><div class="fields">'+['12','21','13','31','23','32'].map(a=>ctrl(rec,s+'d'+a,a[0]+' → '+a[1],'V','V','Số hoặc OL','text')).join('')+'</div></details>'
 }else{
 const i=pick[n]
 html=i===4||i===5?'<div class="fields">'+['n','m'].map(x=>[0,1].map(y=>ctrl(rec,s+x+y,(x==='n'?'Giá trị ghi':'DMM')+(y?' · Lớn nhất':' · Nhỏ nhất'),'V','V','','text')).join('')).join('')+'</div>':'<div class="fields">'+ctrl(rec,s+'n','Giá trị ghi','V','V',codeLists[10][i],'text')+ctrl(rec,s+'m',i>=6?'DMM · ACV':'DMM · DCV','V','V','','text')+'</div>'
 }
 return html+(n>1&&n<10?selectField(rec,s+'ok','Quan sát · Tình trạng',statusList):'')
}
function drawEntry(){
 const n=selected,k=reportID,i=pick[n],s=prefix(n,i)
 const source=n?pg[n]:extras[k][1]
 const title='<div class="row"><h2>'+tag(k)+' · '+actualTitle(k)+'</h2><a class="link" target="_blank" rel="noopener" href="index.html#tai-lieu/'+pdfPage(source)+'">Trang '+source+' ↗</a></div>'
 let content=''
 if(n){
 const options=codeLists[n].map((v,j)=>[j,v+(pairTitle(n,j)!==v?' · '+pairTitle(n,j):'')])
 content='<p class="hint">'+guides[n]+'</p><div class="actions">'+src('Thực đo','real')+src([5,6,7,8,9].includes(n)?'DMM · Diode':n===10?(i>=6?'DMM · AC':'DMM · DC'):n===3?'Máy đo C':'DMM · Ω')+(reportLab[n]?'<a class="link" href="#lab/'+reportLab[n]+'">Mở mô phỏng →</a>':'')+'</div>'+
 '<div class="fields"><label class="field"><span>'+(n===6?'Diode thứ':'Cột giáo trình')+'</span><select id="slot">'+opt(options,i)+'</select></label>'+ctrl(rec,s+'code','Nhãn trên kit (nếu khác)','','',codeLists[n][i],'text')+'</div>'+testInfo(n,s)
 if(n>=5&&n<=8)content='<p class="benchLead">'+leadHint(n,i)+'</p>'+content
 if(n===9)content+='<p class="hint">Các cặp được viết theo thứ tự đỏ → đen. Chọn loại sau khi đối chiếu. <a class="link" href="#lab/jfet">Luyện JFET</a></p>'
 if(n===4)content+='<p class="hint">Ngoài cuộn dây, thử <a class="link" href="#lab/bienap">biến áp</a> và <a class="link" href="#lab/relay">relay</a>.</p>'
 content+='<div id="feedback"  aria-live="polite"></div>'
 if(n===9)content+='<details class="inner"><summary>Thứ tự chân bốn BJT</summary><div class="fields">'+['C1815','D468','A1015','B562'].map(x=>ctrl(rec,'pin'+x,x,'','','Hướng nhìn và thứ tự','text')).join('')+'</div></details>'+subForm(9)+notes('jfet','Kết quả JFET','Cặp D–S, chân G và loại kênh…')
 if(n===4)content+=subForm(4)+notes('relay','Quan sát cuộn biến áp và relay')
 if(i<codeLists[n].length-1)content+='<div class="row foot"><span class="hint">Tự điền khi nhập số</span><button class="btn" data-act="nextslot">Tiếp theo · '+codeLists[n][i+1]+ic('arrow',16)+'</button></div>'
 }else if(k==='dc'){
 content=dcInputs()
 }else if(k==='xy'){
 content=src('Máy hiện sóng · X–Y','real')+'<p class="hint">Với hai tín hiệu sin cùng tần số, đặt tâm trùng gốc. Đo cả A và B theo trục dọc. Chọn đúng hướng nghiêng quan sát được.</p>'+xyInputs(rec)
 }else if(k==='chia'){
 content=warn('Giáo trình trang 22 yêu cầu so sánh sai số. Mạch cầu phân áp dưới đây là ví dụ bổ sung. Chỉ áp dụng khi mạch được giao đúng cấu hình này.')+src('Giá trị linh kiện')+divInputs(rec,'dv')+src('Thực đo','real')+'<div class="fields">'+ctrl(rec,'dvm1','U ra · DMM','V','V')+ctrl(rec,'dvm2','U ra · VOM kim','V','V')+'</div>'
 }else if(k==='cal'||k==='osc'){
 content=(k==='osc'?'<p class="hint">Theo đề trang 24, v(t) = 4 sin(2000πt) V. Tạo tín hiệu sin tần số 1 kHz, 8 Vpp, không có thành phần DC. Kiểm tra tải và biên độ thực bằng máy hiện sóng.</p>':warn('Dùng đúng cặp CAL và GND của máy, đọc nhãn thông số máy thật. Đếm số ô theo hai trục.'))+src('Máy hiện sóng','real')+scopeForm(rec,k)+'<p class="hint">Dùng thang đã hiệu chỉnh. Nếu máy đã tính hệ số đầu dò, để ×1. Hình vẽ tái dựng dạng sóng chuẩn từ số ô và thang đo.</p>'
 }else if(k==='pha'){
 content=src('Máy hiện sóng','real')+'<p class="hint">Hai sóng cùng tần số. Đếm từ một điểm đến điểm tương ứng cùng chiều trên kênh kia, đo cả chu kỳ ở cùng thang ngang.</p><div class="fields">'+ctrl(rec,'pt','Một chu kỳ','ô')+ctrl(rec,'pg','Khoảng lệch','ô')+ctrl(rec,'ps','Time / div','ms','T')+selectField(rec,'pl','Kênh 2 so với kênh 1',['Chưa xác định','Sớm hơn','Trễ hơn'])+'</div>'
 }else content=auditTables()+qaBlock()+notes('general','Kết luận buổi thực hành','Em đã đo được… Khó khăn, cách xử lý và kết quả…')
 if(!n&&reportLab[k])content='<div class="stationSwitch"><a class="link" href="#lab/'+reportLab[k]+'">Mở mô phỏng →</a>'+(['osc','cal'].includes(k)?'<a class="link" href="#lab/phat">Nối máy phát →</a>':'')+(k==='dc'?'<a class="link" href="#lab/dong">Đo dòng →</a>':'')+'</div>'+content
 $('#entry').innerHTML='<article class="card panel">'+title+((rec['comment_'+k]||'').includes('Có số mô phỏng')?trialTag:'')+content+'</article>'
 $('#outcome').innerHTML='<div id="auto"></div>'+(k==='note'?'': '<article class="card panel">'+notes('comment_'+k,'Nhận xét của bạn')+'</article>')
 updateReport()
}
function validVerdict(s,n){
 const blocked=n===2&&(qty(rec,s+'m')==null||qty(rec,s+'m')===0)&&rec[s+'ok']==='good'
 return blocked?'':rec[s+'ok']
}
function rowsFor(n,start,end){
 if(n===6)return [['Diode thứ','Tình trạng tốt','Tình trạng hư'],...codeLists[6].map((c,j)=>[pairTitle(6,j),...['good','bad'].map(v=>rec[prefix(6,j)+'ok']===v?'X':'')])]
 const list=codeLists[n],nums=Array.from({length:(end||list.length)-start},(_,j)=>start+j)
 const line=(label,fn)=>[label,...nums.map(j=>fn(prefix(n,j),j))]
 const result=[line(n===10?(start?'Điện áp AC':'Điện áp DC'):n===6?'Diode thứ':n===3?'Tên tụ trên BTN':'Tên trên BTN',(_,j)=>pairTitle(n,j))]
 if(n===1)result.push(line('Giá trị đọc',s=>reading(rec,s+'n')),line('Giá trị đo',s=>reading(rec,s+'m')),line('Sai số',s=>pct(resCalc(rec,s).err)))
 if(n===2)result.push(line('Giá trị đo',s=>reading(rec,s+'m')))
 if(n===3)result.push(line('Giá trị',s=>qty(rec,s+'n','µF','F')==null&&capValue(s)!=null?fmt(capValue(s),8)+' µF':reading(rec,s+'n','µF','F')))
 if(n===4)result.push(line('Giá trị',s=>reading(rec,s+'n','mH','L')))
 if(n===8)result.push(line('Giá trị Vz',s=>reading(rec,s+'z','V','V')))
 if(n===9)result.push(line('Loại',s=>rec[s+'type']||'—'))
 if(n===10)for(const [x,label] of [['n','Giá trị ghi'],['m','Giá trị đo']])result.push(line(label,(s,j)=>{
 if(j===4||j===5)return [0,1].map(k=>reading(rec,s+x+k,'V','V',true)).join(' … ')
 if(x==='n'&&!rec[s+x])return list[j]
 return reading(rec,s+x,'V','V',true)
 }))
 if(n>1&&n<10)for(let [v,l]of statusList.slice(1))result.push(line(n===3?'Tụ '+l.toLowerCase():n===4?'Cuộn dây '+l.toLowerCase():n===5?'Diode '+l.toLowerCase():n===7?'LED '+l.toLowerCase():n===8?'Diode Zener '+l.toLowerCase():n===9?(v==='good'?'Tốt':'Hư'):l,s=>validVerdict(s,n)===v?'X':''))
 return result
}
function matrix(rows,n,start=0,print=false){
 return '<div class="scroll"><table><tbody>'+rows.map((r,j)=>'<tr>'+r.map((v,i)=>{
 const idx=start+i-1,tag=j&&i?'td':'th',active=n&&idx===pick[n]&&!print
 return '<'+tag+(active?' class="sel"':'')+'>'+(!print&&n&&i&&!j?'<button data-slot="'+idx+'" title="Nhập cột '+esc(codeLists[n][idx])+'">'+esc(v)+'</button>':esc(v))+'</'+tag+'>'
 }).join('')+'</tr>').join('')+'</tbody></table></div>'
}
function tables(n,print=false){
 if(n===6)return '<div class="scroll"><table><tbody>'+rowsFor(6).map((row,j)=>'<tr>'+row.map((value,i)=>j===0?'<th>'+esc(value)+'</th>':i?'<td>'+value+'</td>':'<th '+(pick[6]===j-1&&!print?'class="sel"':'')+'>'+(print?esc(value):'<button data-slot="'+(j-1)+'">'+esc(value)+'</button>')+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>'
 if(n===3)return [[0,13],[13,24],[24,30]].map(([a,b])=>matrix(rowsFor(n,a,b),n,a,print)).join('')
 const split=({9:8,10:6})[n]
 return (split?[[0,split],[split]]:[[0]]).map(([a,b])=>matrix(rowsFor(n,a,b),n,a,print)).join('')
}
function vrAnalysis(s){
 const r=qty(rec,s+'m'),ar=[0,25,50,75,100].map((v,i)=>[v,qty(rec,s+'a'+i),qty(rec,s+'b'+i)])
 let html=ar.filter(([v,a,b])=>a!==null&&b!==null).map(([v,a,b])=>eq(v+'% hành trình · đơn vị Ω',mlDo('R₁₂')+' + '+mlDo('R₂₃')+' = '+mlDo(fmt(a))+' + '+mlDo(fmt(b))+' = <b>'+fmt(a+b)+'</b>'+(r==null?'':' · Lệch '+fmt(Math.abs(a+b-r))+' Ω'))).join('')
 if(!html)html=warn('Nhập R₁₂ và R₂₃ ở cùng một vị trí để kiểm tra tổng. Giá trị ghi vào bảng lấy từ số đo R₁₃.')
 const has=ar.some(([v,a,b])=>a!==null||b!==null)
 return (has?potGraph(r,0,0,0,ar)+'<p class="hint">Chỉ nối các điểm đã nhập. Đường nối giữa hai điểm là nội suy.</p>':'')+html
}
function guideResult(n,s){
 if(n===1){
 const ar=codeLists[1].map((_,j)=>[pairTitle(1,j),resCalc(rec,prefix(1,j)).err]).filter(r=>r[1]!=null)
 return compareR(resCalc(rec,s))+errorsPlot(ar)
 }
 if(n===2)return (rec[s+'ok']==='good'&&!validVerdict(s,n)?warn('Kiểm tra R₁₃ trước khi đánh dấu tốt.'): '')+vrAnalysis(s)
 if(n===3)return capacitorAnalysis(s)
 return trueTest(n,s,pick[n])
}
function extraResult(k){
 if(k==='xy')return xyResult(rec)
 if(k==='dc')return dcValues()
 if(k==='chia'){
 const o=divider(rec,'dv'),m=qty(rec,'dvm1','V','V'),v=qty(rec,'dvm2','V','V')
 const q=errorPct(m,o.theory),r=errorPct(v,o.theory)
 return divFig(o)+divEq(o)+[m,v].map((n,i)=>deviation((i?'VOM':'DMM')+' · sai số thực tế','U',n,o.theory)).join('')+(q!=null&&r!=null?warn(q===r?'Hai sai số bằng nhau.':(q<r?'DMM':'VOM')+' có sai số nhỏ hơn trong lần đo này. Đồng hồ có trở vào lớn thường ít làm thay đổi điện áp cần đo hơn.'):'')
 }
 if(k==='pha'){
 const t=parseN(rec.pt),a=parseN(rec.pg),u=qty(rec,'ps','ms','T')
 return eq('Độ lệch thời gian','Δt = '+mlDo('N<sub>Δ</sub>')+' × Sₜ = '+mlDo(fmt(a))+' × '+fmt(u==null?null:u*1e3)+' = '+fmt(u&&a!=null?u*a*1000:null)+' ms')+eq('Độ lớn lệch pha','|φ| = '+frac(mlDo('Δt'),mlDo('T'))+' × 360° = '+frac(mlDo('N<sub>Δ</sub>'),mlDo('Nₜ'))+' × 360° = '+frac(mlDo(fmt(a)),mlDo(fmt(t)))+' × 360° = '+fmt(a!=null&&t?a/t*360:null)+'°')+phasePlot(t,a,rec.pl)
 }
 if(k==='note')return ''
 const o=scopeCalc(rec,k)
 return (k==='osc'?eq('Đề thầy · trang 24 · 4 sin(2000πt)',chain('f',frac('ω','2π'),frac('2000π','2π'),'1 kHz')+'<br>'+chain('T',frac('1','f'),frac('1','1000')+' s','1 ms')+'<br>'+chain('Vₚₚ','2Vₘ','2 × 4','8 V')):'')+drawScope(o,k==='osc'?'sin':'square')+scopeEq(o)+(k==='osc'&&o.V&&o.f?deviation('Sai số Vₚₚ · V','Vₚₚ',o.V,8)+deviation('Sai số tần số · Hz','f',o.f,1000):'')
}
function updateReport(){
 const n=selected,i=pick[n],s=prefix(n,i)
 const result=n?guideResult(n,s):extraResult(reportID)
 if(n){
 const invalid=$$('#entry input[inputmode=decimal]').filter(el=>el.value.trim()&&parseN(el.value)===null&&!(el.value.trim().toUpperCase()==='OL'&&el.dataset.k.endsWith('m')))
 for(const el of $$('#entry input[inputmode=decimal]'))el.setAttribute('aria-invalid',String(invalid.includes(el)))
 let msg=''
 if(n===1){
  const o=resCalc(rec,s)
  if(o.err!==null)msg='Sai số '+pct(o.err)+(o.tol!=null&&o.tol<=100?' · Khoảng '+ohmLabel(o.lo)+' đến '+ohmLabel(o.hi):'')
 }
 if(n===2){
  const val=reading(rec,s+'m')
  msg=val==='—'?'':'Ghi R₁₃ = '+val
 }
 if(n===3&&capValue(s)!=null&&qty(rec,s+'n','µF','F')!=null&&Math.abs(capValue(s)-qty(rec,s+'n','µF','F')*1e6)>1e-9)msg='Mã tụ và trị số khác nhau. Kiểm tra lại trước khi ghi.'
 const p=$('#feedback')
 p.textContent=invalid.length?'Kiểm tra lại số và đơn vị. Dùng dấu phẩy hoặc chấm thập phân.':msg
 p.hidden=!p.textContent
 p.className=invalid.length?'bad':''
 }
 
 $('#auto').innerHTML=(result?panel(n?'Tính toán · '+esc(pairTitle(n,i)):'Tính toán và đồ thị',result,'graph'):'')+(n?panel('Bảng 1-'+n+' · Kết quả thực hành','<p class="hint">'+(n===6?'Chọn số nhánh để sửa.':'Chọn tiêu đề cột để sửa.')+' Dấu — là ô chưa có số hợp lệ.</p>'+tables(n),'grid'):'')
 if(n>=4&&n<=9){
 const rows=practiceNotes(n)
 if(rows.length)$('#auto').insertAdjacentHTML('beforeend',panel('Nháp đo thực tế',matrix(rows,0),'list'))
 }
 if(subRows(n).length)$('#auto').insertAdjacentHTML('beforeend',panel(subTests[n].name+' · ghi riêng',matrix(subRows(n),0)+subGuide(n),'list'))
 if(n)$$('.scroll',$('#auto')).forEach(e=>{const c=$('th.sel',e);if(c&&n!==6)e.scrollLeft=Math.max(0,c.offsetLeft-e.clientWidth*.5)})
}
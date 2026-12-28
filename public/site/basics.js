// Kiến thức chuẩn bị. Các phép thử độc lập với phiếu số đo.
window.MLBasics = (() => {
 const F=frac
 const eq=(...lines)=>'<div class="ml-math">'+lines.map(l=>'<div>'+mlMathSymbols(l)+'</div>').join('')+'</div>'
 const field=(key,label,value)=>'<label>'+label+'<input inputmode="decimal" maxlength="12" data-try="'+key+'" value="'+String(value).replace('.',',')+'"></label>'
 const numText=(x,p=4)=>x!==0&&Math.abs(x)<10**(-p)?x.toExponential(3).replace('.',','):Number(x.toFixed(p)).toLocaleString('vi-VN',{maximumFractionDigits:p})
 const s=(x)=>x<0?'('+numText(x)+')':numText(x)
 function live(root,calc){
  const update=()=>{
   const v={}
   for(const el of root.querySelectorAll('[data-try]')){
    const t=el.value.trim().replace(',','.').replace('−','-')
    v[el.dataset.try]=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(t)?Number(t):NaN
   }
   root.querySelector('.ml-result').innerHTML=Object.values(v).every(Number.isFinite)&&calc(v)||'<p>Kiểm tra lại các ô. Dùng số thập phân, ví dụ 0,5.</p>'
  }
  root.querySelectorAll('[data-try]').forEach(el=>el.oninput=update)
  update()
 }
 const card=(title,body)=>'<section class="ml-study"><h2>'+title+'</h2>'+body+'</section>'
 const quiz=(q,a)=>'<details class="ml-quiz"><summary>'+q+'</summary><p>'+mlRadicals(a)+'</p></details>'
 const practice=(url,rep)=>'<div class="ml-practice"><a href="#'+url+'">Thử trên mô phỏng →</a><a href="#'+rep+'">Mở phiếu đo</a></div>'
 const trial=(fields,help='')=>card('Thử thay số','<p>'+help+' Ví dụ này không ghi vào báo cáo.</p><div class="ml-fields">'+fields+'</div><div class="ml-result" aria-live="polite"></div>')
 const wrap=(a,b)=>'<div class="ml-studygrid"><div>'+a+'</div><div>'+b+'</div></div>'
 const lessons=[
  ['kit','Đo một điện trở','1','Điện trở cản dòng điện. Số in hoặc mã màu là giá trị danh định. DMM cho giá trị đo. Đổi cả hai về Ω trước khi so sánh.','Tắt nguồn, tách ít nhất một chân khỏi mạch và bảo đảm tụ đã xả. Dây đen vào COM, đỏ vào VΩ. Chọn Ω, chạm hai que vào hai đầu R.', 'Vì sao điện trở đo trên bo có thể nhỏ hơn dự kiến?','Dòng thử có thể đi qua các nhánh song song. Tách một chân rồi đo lại.'],
  ['mau','Đọc vòng màu','1','Đặt vòng dung sai cách xa nhóm còn lại ở bên phải. Bốn vòng dùng hai chữ số, năm vòng dùng ba. Vòng kế tiếp là hệ số nhân, vòng cuối là dung sai.','Nâu – đen – đỏ – nhũ vàng cho '+mlMathSymbols('10 × 10² Ω = 1 kΩ ±5%')+'. Nâu – đen – đen – nâu – nâu cho '+mlMathSymbols('100 × 10¹ Ω = 1 kΩ ±1%')+'.','Mẫu 987 Ω có đạt cả hai không?','Sai lệch 1,3%. Đạt ±5%, vượt ±1% nếu bỏ qua độ không đảm bảo của đồng hồ.'],
  ['vr','Biến trở ba chân','2','Hai đầu cố định nối với hai đầu dải điện trở. Con chạy chia dải thành hai đoạn.','Ngắt và tách biến trở. Đo lần lượt ba cặp ở hai vị trí núm. Cặp gần như không đổi là hai đầu A và B. Chân còn lại là W.', 'Vì sao hai số đo đổi ngược chiều?', 'Khi W tiến gần B, đoạn WB ngắn lại, đoạn AW dài ra. Tổng xấp xỉ R_AB.'],
  ['tu','Đọc và đo tụ','3','Tụ tích điện. Mã ba chữ số thường dùng pF. Hai số đầu là phần trị, số cuối là số mũ của 10. Tụ hóa thường ghi trực tiếp µF và điện áp định mức.','Ngắt nguồn, xả theo hướng dẫn của phòng lab và xác nhận điện áp đã về 0 V. Tách tụ, chọn thang C nếu máy hỗ trợ. Với tụ hóa nhôm, kiểm tra dải dấu âm và nối đúng cực theo máy.', 'Mã 104 là bao nhiêu?', ''+mlMathSymbols('10 × 10⁴ pF = 100 nF = 0,1 µF')+'. Điện áp định mức là giới hạn làm việc, không phải điện dung.'],
  ['osc','Đọc máy hiện sóng','cal','Trục ngang là thời gian. Trục dọc là điện áp. So khớp hệ số đầu dò với máy. Với tín hiệu CAL, dùng đúng tần số và biên độ ghi trên máy.','Kẹp mass vào GND, móc mũi vào CAL. Chỉnh GND lấy mốc, chuyển DC, chỉnh trigger cho sóng đứng yên. Đếm từ đỉnh tới đáy và giữa hai cạnh lên liên tiếp.','Bốn vạch nhỏ chia một ô thế nào?','Năm khoảng bằng nhau, mỗi khoảng 0,2 ô. Chỉ nhân hệ số đầu dò một lần.'],
  ['chia','Cầu chia áp','chia','Hai điện trở nối tiếp có cùng dòng khi đầu ra hở tải. Đo trên R₂ cho một phần điện áp nguồn.','Nối R₁ từ đầu dương tới nút giữa, R₂ từ nút giữa về 0 V. Đặt que đỏ tại nút giữa, đen tại 0 V.','Vì sao VOM làm thay đổi kết quả?','Trở vào của máy mắc song song R₂, làm giảm điện trở tương đương nhánh dưới và giảm áp đọc được.'],
  ['ap','Đo điện áp DC','dc','Điện áp là hiệu điện thế giữa hai điểm. Đặt đồng hồ song song với linh kiện.','Dây đen COM, đỏ VΩ. Chọn V DC. Giữ cầu nối A–B, đo đỏ B và đen C trên tải.','Đổi hai que thì sao?','Giá trị đổi dấu, độ lớn gần như giữ nguyên.'],
  ['dong','Đo dòng DC','dc','Muốn đếm dòng đi qua tải, phải buộc dòng đi qua đồng hồ.','Tắt nguồn. Mở cầu A–B, kiểm tra cầu chì, dùng cổng và thang dòng phù hợp, bắt đầu từ thang cao. Nối đỏ A, đen B. Không mắc thang dòng ngang nguồn. Tắt nguồn trước khi tháo và trả dây đỏ về VΩ.','Tại sao phải tháo cầu A–B?','Cầu nối tạo đường đi tắt qua đồng hồ, nên máy không đo được dòng tải như mong muốn.'],
  ['cuon','Cuộn dây','4','Cuộn cảm chống lại sự thay đổi dòng điện. Thang Ω chỉ cho điện trở dây quấn.','Tách cuộn khỏi nguồn. Đo hai đầu bằng Ω, so sánh với cuộn cùng loại.','Đọc được 12 Ω có nghĩa là 12 H không?','Không. Muốn biết độ tự cảm cần phép đo L, chẳng hạn bằng máy LCR.'],
  ['bienap','Biến áp','4','Hai cuộn dây riêng có thể truyền năng lượng bằng từ trường mà không thông điện trực tiếp.','Khi đã ngắt, tách hoàn toàn và xác nhận hết điện, đo thông mạch để nhóm các chân cùng cuộn. Không cấp điện lưới để thử.','Có suy ra tỷ số vòng dây từ số Ω không?','Không. Điện trở còn phụ thuộc tiết diện và chiều dài dây.'],
  ['relay','Rơ-le','4','Cuộn hút điều khiển tiếp điểm cơ. COM là chân chung, NC thường đóng, NO thường mở.','Tách nguồn. Đo Ω trên cuộn hút. Dùng thông mạch kiểm tra COM–NC và COM–NO khi cuộn chưa hút.','Khi rơ-le hút thì cặp nào đóng?','Với tiếp điểm chuyển đổi, COM–NO đóng và COM–NC mở.'],
  ['diode','Diode','5','Dòng thuận quy ước đi từ A sang K. Vạch trên diode chỉnh lưu thường đánh dấu K.','Ngắt nguồn, tách linh kiện. Dùng chế độ diode, đỏ A, đen K. Đảo que và ghi cả hai kết quả.','OL ở cả hai chiều có kết luận ngay không?','Kiểm tra tiếp xúc và giới hạn áp thử trước khi kết luận đứt.'],
  ['cau','Cầu diode','6','Bốn diode tạo hai đường dẫn luân phiên, giữ cùng chiều dòng qua tải.','Tách cầu. Thang diode, kiểm tra từ từng chân ~ đến + và từ − đến từng chân ~. Đặt đỏ ở điểm đầu, đen ở điểm cuối và thử đảo lại.', 'Mỗi nửa chu kỳ có mấy diode nối tiếp?', 'Hai diode, nên sụt áp đường dẫn xấp xỉ 2V_F.'],
  ['led','LED','7','LED phát sáng khi phân cực thuận và có dòng đủ lớn. Điện trở nối tiếp giới hạn dòng.','Với LED rời chưa cắt chân, chân dài thường là A. Xác nhận bằng thang diode, đỏ A và đen K.','LED không sáng có chắc đã hỏng?','Có máy không tạo đủ điện áp thuận. Kiểm tra hướng và thông số máy.'],
  ['zener','Diode Zener','8','Zener có thể giữ áp gần ổn định khi phân cực ngược trong vùng làm việc.','Dùng thang diode để xác định chiều thuận khi đã tách nguồn. Xem đặc tuyến ngược ở Bài 2, có điện trở hạn dòng.','Tại sao máy không hiện 4,7 V?', 'Điện áp thử có thể thấp hơn điện áp đánh thủng. OL chiều ngược chưa đủ để kết luận.'],
  ['bjt','Transistor BJT','9','Xem hai tiếp giáp B–E và B–C như hai diode chung chân B để thử sơ bộ.','Tách transistor. Với DMM thang diode, nếu giữ đỏ ở chân chung và có hai phép đo thuận thì nghiêng về NPN. Giữ đen ở chân chung thì nghiêng về PNP.', 'Dùng riêng phép thử này để phân biệt C với E được không?', 'Không đáng tin cậy. Tra đúng mã và hướng nhìn của vỏ linh kiện.'],
  ['jfet','Transistor JFET','9','Điện áp G so với S điều khiển dòng trong kênh D–S. JFET khác BJT ở cách điều khiển.','Tra đúng sơ đồ chân. Với linh kiện rời, xác định tiếp giáp cổng bằng thang diode và đối chiếu datasheet.','Vì sao không áp quy tắc chân B cho G?', 'D–S là kênh dẫn. Không thể suy ra D và S từ cách thử hai tiếp giáp của BJT.'],
  ['nguon','Khối nguồn','10','Phân biệt cặp cọc AC ký hiệu ~ với nguồn DC có cực tính. Mốc 0 V là điểm so sánh.','Đọc nhãn và chọn V AC hoặc V DC trước khi đo. Với nguồn đôi, giữ đen tại 0 V và đo từng nhánh.','Đo từ +12 V tới −12 V được bao nhiêu?', 'Đỏ ở +12 V, đen ở −12 V cho 12 − (−12) = 24 V.'],
  ['pha','Độ lệch pha','pha','Độ lệch thời gian giữa hai sóng sin cùng tần số tương ứng một phần của chu kỳ.','Đo giữa hai điểm qua 0 cùng chiều. Trong X–Y, đặt tâm đúng gốc, đo tung độ tại X = 0 và biên độ Y.','X–Y có cho ngay dấu sớm trễ không?', 'Không. |sin φ| = |Y₀|/Yₘ. Dùng thêm dạng theo thời gian để xác định góc, sớm hay trễ.'],
  ['phat','Máy phát tín hiệu','osc','Chọn dạng sóng, tần số, biên độ và độ lệch DC. Vpp là độ chênh giữa hai cực trị.','Tắt đầu ra khi nối. Kiểm tra tải 50 Ω hoặc trở kháng cao, nối chung mốc theo hướng dẫn của lớp. Chọn sin, bật và kiểm tra trên CH1.','Sin 4 Vpp không có offset cho RMS bao nhiêu?', mlMathSymbols(F('4','2√2')+' ≈ 1,414 V')+'. Công thức này dành cho sin không lệch DC.']
 ]
 function first(root,key){
  const [k,title,report,text,how,q,a]=lessons.find(row=>row[0]===key)||lessons[0]
  const menu='<label class="ml-choice">Chọn nội dung<select id="ml-basic-topic">'+lessons.map(([v,t],i)=>'<option value="'+v+'" '+(v===k?'selected':'')+'>'+(i+1)+' · '+t+'</option>').join('')+'</select></label>'
  const n=numText
  const exercises={
   kit:[field('r','Danh định (Ω)',1000)+field('m','DMM (Ω)',987),({r,m})=>r>0&&m>=0&&eq('δ = '+F('|'+mlDo('R<sub>đo</sub>')+' − R<sub>danh định</sub>|','R<sub>danh định</sub>')+' × 100%','= '+F('|'+mlDo(n(m))+' − '+n(r)+'|',n(r))+' × 100% ≈ '+n(Math.abs(m-r)/r*100)+'%')],
   vr:[field('r','A–B (kΩ)',10)+field('m','A–W (kΩ)',3),({r,m})=>r>0&&m>=0&&m<=r&&eq('R<sub>WB</sub> ≈ '+mlDo('R<sub>AB</sub>')+' − '+mlDo('R<sub>AW</sub>'),'= '+mlDo(n(r))+' − '+mlDo(n(m))+' = '+n(r-m)+' kΩ')],
   tu:[field('c','Mã 3 chữ số, số mũ 0–6',104),({c})=>Number.isInteger(c)&&c>=100&&c<=999&&c%10<=6&&eq('C = AB × 10<sup>N</sup> pF','= '+Math.floor(c/10)+' × 10<sup>'+c%10+'</sup> pF','= '+n(Math.floor(c/10)*10**(c%10)/1000)+' nF')],
   chia:[field('v','Nguồn (V)',6)+field('a','R₁ (kΩ)',1)+field('b','R₂ (kΩ)',2),({v,a,b})=>a>0&&b>0&&eq('V<sub>o</sub> = V<sub>i</sub> × '+F('R₂','R₁ + R₂'),'= '+s(v)+' × '+F(n(b),n(a)+' + '+n(b))+' ≈ '+n(v*b/(a+b))+' V')],
   dong:[field('v','Áp trên tải (V)',6)+field('r','Tải (kΩ)',1),({v,r})=>r>0&&eq('I = '+F(mlDo('U'),'R')+' = '+F(mlDo(s(v))+' V',n(r)+' kΩ')+' ≈ '+n(v/r)+' mA')],
   ap:[field('a','Đỏ (V)',6)+field('b','Đen (V)',0),({a,b})=>eq('U = '+mlDo('V<sub>đỏ</sub>')+' − '+mlDo('V<sub>đen</sub>'),'= '+mlDo(s(a))+' − '+mlDo(s(b))+' = '+n(a-b)+' V')],
   osc:[field('x','Một chu kỳ (ô)',5)+field('t','ms/ô',0.2)+field('y','Đỉnh – đáy (ô)',4)+field('v','V/ô đã tính đầu dò',0.5),({x,t,y,v})=>Math.min(x,t,y,v)>0&&eq('T = '+mlDo('Nₓ')+' × t/ô = '+mlDo(n(x))+' × '+n(t)+' = '+n(x*t)+' ms','f = '+F(1,"T")+' = '+F(1,mlDo(n(x))+' × '+n(t)+' × 10⁻³')+' ≈ '+n(1000/(x*t))+' Hz','V<sub>pp</sub> = '+mlDo('Nᵧ')+' × V/ô = '+mlDo(n(y))+' × '+n(v)+' = '+n(y*v)+' V')],
   pha:[field('dt','Độ trễ (ms)',0.25)+field('t','Chu kỳ (ms)',1),({dt,t})=>t>0&&dt>=0&&dt<=t&&eq('|φ| = 360° × '+F(mlDo('Δt'),mlDo('T')),'= 360° × '+F(mlDo(n(dt)),mlDo(n(t)))+' ≈ '+n(360*dt/t)+'°')],
   led:[field('v','Nguồn (V)',5)+field('f','V thuận (V)',2)+field('i','Dòng (mA)',10),({v,f,i})=>v>f&&f>0&&i>0&&eq('R = '+F('V<sub>S</sub> − V<sub>F</sub>','I'),'= '+F(n(v)+' − '+n(f),n(i)+' × 10⁻³')+' ≈ '+n((v-f)*1000/i)+' Ω')],
   bienap:[field('n','Vòng sơ cấp',200)+field('m','Vòng thứ cấp',100)+field('u','Áp sơ cấp (V)',6),({n:r,m,u})=>Math.min(r,m,u)>0&&eq('U₂ ≈ U₁ × '+F('N₂','N₁'),'= '+n(u)+' × '+F(n(m),n(r))+' ≈ '+n(u*m/r)+' V')]
  }
  const ex=exercises[({mau:'kit',phat:'osc',nguon:'ap',zener:'led'})[k]||k]
  const reminder={cuon:'X<sub>L</sub> = 2πfL = 2π × 50 × 0,1 ≈ 31,4 Ω',relay:'I<sub>cuộn</sub> ≈ '+F('U','R')+' = '+F('6 V','300 Ω')+' = 20 mA',diode:'V<sub>D</sub> = V<sub>A</sub> − V<sub>K</sub> = 0,65 − 0 = 0,65 V.',cau:'V<sub>đỉnh ra</sub> ≈ √2 V<sub>i(rms)</sub> − 2V<sub>F</sub> ≈ 6√2 − 2 × 0,7 ≈ 7,09 V.',bjt:'V<sub>BE</sub> = V<sub>B</sub> − V<sub>E</sub> = 1,7 − 1 = 0,7 V.',jfet:'V<sub>GS</sub> = V<sub>G</sub> − V<sub>S</sub> = 0 − 2 = −2 V.'}
  root.innerHTML=heading('Lý thuyết thực hành')+menu+wrap(card(title,'<p>'+text+'</p><h3>Thao tác trên bàn</h3><p>'+how+'</p>'+quiz(q,a)+practice('lab/'+k,'baocao/'+report)),ex?trial(ex[0],k==='zener'?'Ví dụ nhánh thuận có điện trở nối tiếp.':k==='chia'?'Giả sử chưa mắc tải.':''):card('Ví dụ tính nhanh',eq(reminder[k])+(k==='relay'?'<p>Ở trạng thái xác lập với nguồn DC.</p>':k==='cuon'?'<p>Ví dụ với f = 50 Hz và L = 0,1 H.</p>':'')))
  root.querySelector('select').onchange=e=>location.hash='lt/'+e.target.value
  if(ex)live(root,ex[1])
 }
 function second(root,i,p){
  const z=i===2
  const text=['Khi A dương hơn K đủ lớn, dòng thuận tăng nhanh. Gối của đường cong phụ thuộc dòng thử. Điện áp ở gối không phải điện áp ngược cực đại.','LED biến một phần điện năng thành ánh sáng. D1 chặn bán kỳ ngược. Tại cùng mức dòng thử, LED đỏ thường có điện áp thuận cao hơn diode silic.','Đặt K về phía điện trở. Nhánh thuận giống diode silic. Ở nhánh ngược, lấy độ lớn điện áp tại dòng thử để đối chiếu với thông số Zener.'][i]
  const title='Hình 2-'+p.fig+' · '+p.name
  const fields=field('x','CH1 có dấu (V)',[-0.65,-2,-4.7][i])+field('y','CH2 có dấu (V)',[1,2,5][i])+field('r','R (kΩ)',1)
  root.innerHTML=wrap(card(title,'<div class="ml-diagram">'+diagram(p)+'</div><p>'+text+'</p><p>'+p.orient+'</p><details><summary>Thông số và giới hạn</summary>'+facts[i]+'</details>')+card('Từ dây đo đến đặc tuyến','<p>'+safeText+'</p>'+theory(i)+'<ol><li>Chọn X–Y. Đặt hai kênh về GND và đưa chấm về gốc.</li><li>Chuyển cả hai sang DC. Đọc X theo chiều ngang, Y theo chiều dọc. Kiểm tra chiều đảo và tỉ lệ đầu dò.</li><li>Ghi số ô từ gốc và thang đo trong báo cáo. Vẽ từng cặp điện áp và dòng, đánh dấu gối đường cong.</li></ol>'+practice('do/'+i,'so/'+i)),trial(fields,'Nhập điện áp đã quy đổi từ số ô × V/ô, đã tính hệ số đầu dò và chiều đảo.')+quiz('Vì sao không đọc trực tiếp trục Y là dòng?','Máy đo điện áp rơi trên R. Chia số vôn này cho điện trở tính bằng kΩ để ra mA, rồi xét chiều dòng.'))
  live(root,({x,y,r})=>r>0&&eq('V<sub>D</sub> = '+(z?'':'−')+mlDo('U<sub>CH1</sub>')+' = '+(z?'':'−')+mlDo(s(x))+' = '+numText(z?x:-x)+' V','I<sub>D</sub> = '+F((z?'−':'')+mlDo('U<sub>CH2</sub>'),'R')+' = '+F((z?'−':'')+mlDo(s(y)),numText(r))+' ≈ '+numText((z?-y:y)/r)+' mA')+'<p>Điện áp và dòng quy ước theo chiều A → K.'+(x*y>0?' <b>Hai đại lượng đang ngược dấu. Kiểm tra cực tính và chế độ đảo của từng kênh.</b>':'')+(z&&x<0?' Ở nhánh ngược, |V<sub>D</sub>| = '+numText(-x)+' V.':'')+'</p>')
 }
 function third(root,i,p,d){
  const init=params(d,p),a=rangeOK(d,p)?init:params(presets(p),p)
  const fields=field('v',p.ct?'Mỗi nửa (V rms)':'Đầu vào (V rms)',a.v)+field('f','Tần số (Hz)',a.f)+field('r','Tải (kΩ)',a.r/1000)+field('c','Tụ lọc (µF)',Number((a.c*1e6).toFixed(6)))+field('drop','Mỗi diode (V)',a.drop)
  const n=numText
  root.innerHTML=wrap(card(p.name+' · '+p.code,schematic(p)+'<p>'+teach(p)+'</p><p>Đọc V<sub>i</sub> hiệu dụng bằng thang AC. Đo DC trên tải để lấy giá trị trung bình. Muốn xem riêng độ gợn, quan sát thêm tín hiệu ghép AC. Không lấy đỉnh–đỉnh thay cho RMS.</p>'+(p.dual?'<p>Ví dụ tính nhánh dương so với điểm giữa. Nhánh âm có dấu ngược, tính riêng theo tải và tụ của nhánh đó.</p>':'')+practice('lap/'+i,'so/'+i))+card('Vì sao điện áp nhấp nhô?', '<p>Tụ nạp khi điện áp sau diode vượt điện áp trên tụ. Giữa hai đỉnh, tải lấy điện từ tụ. Với cùng tải và tần số, tụ càng lớn thì điện áp thường giảm càng ít.</p>'+quiz('Vì sao cầu có hai lần sụt áp?', 'Dòng đi qua một diode để tới tải và một diode nữa để về nguồn. Mạch có điểm giữa chỉ qua một diode trên mỗi nhánh.')+'<p><a href="#tk/'+i+'">Thử thiết kế nguồn 18 V, 3 A →</a></p>'),trial(fields,'Đặt C = 0 để bỏ tụ trong phép tính. Sơ đồ giữ cấu hình giáo trình.'))
  live(root,v=>{
   const x={...v,r:v.r*1000,c:v.c/1e6,m:p.m,n:p.paths}
   if(v.c<0||!good(x))return '<p>Kiểm tra lại áp vào, tần số, tải và tụ. Đỉnh vào phải lớn hơn tổng sụt áp diode.</p>'
   const t=theory(x),sim=simulate(x),k=x.m===1?'0,318':'0,636',rc=x.m+' × '+n(x.f)+' × '+x.r+' × '+mlFarad(x.c),top='(√2 × '+n(v.v)+' − '+x.n+' × '+n(x.drop)+')'
   const trace=values=>values.filter((_,j)=>j%5===0).map((y,j)=>(j? 'L':'M')+(10+j*1.25)+' '+(78-y/t.peak*64).toFixed(2)).join('')
   return '<svg class="ml-wave" role="img" aria-label="Một chu kỳ điện áp vào và ra" viewBox="0 0 320 156"><path d="M10 10V146M10 78H310" stroke="#89aab5"/><path d="'+trace(sim.vi)+'" fill="none" stroke="#ffc864" stroke-width="2" stroke-dasharray="5 3"/><path d="'+trace(sim.dc)+'" fill="none" stroke="#49ecbd" stroke-width="2.5"/></svg><p>Vàng đứt nét là áp vào, xanh liền là áp ra. Một chu kỳ nguồn, mốc 0 V ở giữa.</p>'+
    '<p>n = '+x.n+' diode trên đường dẫn, m = '+x.m+' đỉnh nạp mỗi chu kỳ. Đổi kΩ sang Ω và µF sang F.</p>'+
    eq('V<sub>p</sub> ≈ √2 V<sub>i</sub> − nV<sub>F</sub>','= √2 × '+n(v.v)+' − '+x.n+' × '+n(x.drop)+' ≈ '+n(t.top,3)+' V','f<sub>gợn</sub> = mf = '+x.m+' × '+n(x.f)+' = '+n(x.m*x.f)+' Hz')+
    (x.c?eq('V<sub>DC</sub> ≈ '+F('2mfRC','1 + 2mfRC')+' × V<sub>p</sub>','≈ '+F('2 × '+rc,'1 + 2 × '+rc)+' × '+top+' ≈ '+n(t.dc,3)+' V','r ≈ '+F('100%','2√3 mfRC'),'≈ '+F('100%','2√3 × '+rc),'≈ '+n(t.rip,3)+'%'):eq('V<sub>DC</sub> ≈ '+k+' × V<sub>p</sub>','= '+k+' × '+top+' ≈ '+n(t.dc,3)+' V','r ≈ '+n(t.rip)+'%'))+
    '<p>Công thức trên là gần đúng. Đồ thị mô phỏng sụt áp diode cố định và tụ xả qua tải. Trung bình trên đồ thị là '+n(sim.mean,3)+' V. Khi tụ lọc nhỏ, kết quả có thể khác nhiều.</p>'
  })
 }
 return {first,second,third}
})()

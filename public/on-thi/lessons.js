const scopeKeys=p=>({half:['ip','pp','T'],reg:['pp','T'],osc:['hi','lo','T','dt'],inv:['ip','op','T','dt'],non:['ip','op','T','dt']})[p.type]||[]
function plan(p,s){
 const dc=(k,red,black='G')=>[k,descriptions[k][0],black,red]
 const scope=(name,x,y)=>['scope',name,'G',x,'OSC','G',y]
 switch(p.type){
 case 'half':return [dc('dc','RL1'),scope('Vi và Vo','AC','RL1')]
 case 'reg':return [dc('vi','U3'),dc('vadj','U1'),dc('dc','U2'),scope('Sau cầu và Vo','U3','U2')]
 case 'nand':case 'nor':return [dc('va','A'),dc('vb','B'),dc('vo','RC2'),
  dc('ce1','Q1C','Q1E'),dc('ce2','Q2C','Q2E'),
  ['ic1','IC1 · dòng vào C của Q1','Q1C','RC2','mA'],
  ['ic2','IC2 · dòng vào C của Q2','Q2C',p.type==='nand'?'Q1E':'RC2','mA']]
 case 'light':return [dc('vp','U3'),dc('vn','U2'),dc('coil','KA1','KA2')]
 case 'osc':return [scope('Collector Q1 và Q2','Q1C','Q2C')]
 case 'cnt':return bits.map((k,i)=>dc(k,'U'+bitPins[i]))
 default:return [scope('Sin vào và ra','S','U6')]
 }
}
const explain={
 half:'Nửa chu kỳ dương, D dẫn khi Vi vượt áp trên C cộng sụt diode. Tụ nạp gần đỉnh, sau đó xả qua RL. Càng xả nhiều, gợn càng lớn.',
 reg:'Khi còn đủ áp dự trữ, LM317 giữ xấp xỉ 1,25 V từ OUT đến ADJ. Tăng phần điện trở từ ADJ về GND thì Vo tăng. Nếu đáy áp vào quá thấp, đỉnh dòng tải làm Vo hụt.',
 nand:'Hai khóa phải cùng dẫn mới kéo đầu ra xuống thấp. Chỉ hàng 11 cho Y = 0.',
 nor:'Chỉ cần một trong hai khóa dẫn là Y xuống thấp. Chỉ hàng 00 cho Y = 1.',
 light:'Khi tối, trở QT tăng làm V+ tăng. Nếu V+ vượt V− thì tầng so sánh kích T1 và relay đóng. Tiếp điểm NO cấp điện cho đèn.',
 osc:'Một transistor dẫn kéo collector xuống. Tụ nối chéo kéo base bên kia xuống. Khi tụ nạp qua RB tới ngưỡng dẫn, hai phía đổi vai. Hai LED chỉ thị trên kit luân phiên.',
 inv:'Hồi tiếp âm giữ chân 2 gần điện thế chân 3. Dòng qua Rin đi qua Rf nên điện áp ra đảo dấu.',
 non:'Chân 2 nhận một phần Vo qua cầu chia Rf và Rg. Khi hồi tiếp âm làm V− xấp xỉ V+, đầu ra cùng pha với đầu vào.',
 cnt:'QA đổi theo xung chân 14 và kích chân 1. Khi đồng thời có hai mức cao ở 2 và 3, bộ đếm bị xóa về 0. Chỉ xét trạng thái sau khi tín hiệu đã ổn định.'
}
const notes={
 half:'Cọc AC (mẫu 6~) qua A của 1N4007. Đầu có vạch K, cực + tụ và đầu 1 của tải cùng nút Vo. Nối chân − tụ và đầu 2 tải về 0~. Chỉ dùng nguồn AC thấp áp cách ly đã được xác nhận.',
 reg:'Hai đầu AC chỉ tới cầu B2. Lấy âm cầu làm GND, dương cầu tới +C và IN. LM317T theo Hình 12-12 có 1 ADJ, 2 OUT, 3 IN. Nối R1 từ OUT tới ADJ. Từ ADJ qua R2 rồi VR về GND. Nối 1 với con chạy 2 của VR.',
 nand:'Hai ngõ vào qua RA, RB tới B từng transistor. VCC qua RC đến C của Q1. E của Q1 nối C của Q2. E của Q2 về GND. Đo VCE từ C đến E. Ngắt nguồn, mở từng nhánh C để đo IC nối tiếp.',
 nor:'Mỗi công tắc có một trở vào B riêng. Chung hai E về GND, chung hai C ở dưới RC. Đó là Y. Đo VCE từ C đến E. Tắt nguồn và tách từng nhánh C để mắc DMM đo IC nối tiếp.',
 light:'Đề chưa chỉ vị trí A. Ở Hình 13-41 này quy ước VA tại nút R1–QT (chân 3) so với GND. Xác nhận với thầy trước khi ghi. Chân 3 đi tới QT và R1. Chân 2 đi tới nhánh VR, R3. Chân 8 cấp dương, 4 về GND. D2 mắc ngang cuộn, vạch K về dương. Dùng COM và NO cho nguồn đèn 12 V cách ly riêng. Xác nhận dải vào TL082, dòng cuộn và driver với thầy.',
 osc:'Mỗi collector có RC lên +5 V, mỗi base có RB lên +5 V. C1 nối từ C của Q1 sang B của Q2. C2 làm ngược lại. Nếu dùng tụ hóa, dấu + hướng collector. Dùng chỉ thị LED có đệm của kit. Hai E về GND.',
 inv:'LM741 mặc định cấp ±12 V tại 7 và 4. Chân 3 về 0 V. SIN qua Rin tới chân 2. Rf từ 6 về 2. Công tắc máy phát để sin, offset 0 V. COM máy phát về 0 V giữa hai nguồn.',
 non:'LM741 mặc định cấp ±12 V tại 7 và 4. SIN vào 3, Rg từ 2 về 0 V, Rf từ 6 về 2. Dùng sin offset 0 V. COM máy phát về điểm giữa nguồn đôi.',
 cnt:'Đặt số cuối MSSV trước khi nối. 74LS90 có VCC ở 5, mass ở 10. Nối QA chân 12 về 1, giữ 6 và 7 ở 0. Đưa xung vào 14. Chân 4, 13 để hở. AND·n là chân n của IC phụ, U·n là chân bộ đếm. Dùng trạng thái khởi tạo 0 của bộ thực hành. Đếm cạnh xuống sạch.'
}
const oralBank={
 'Điện trở':[['Điện trở dùng làm gì?','Hạn dòng, chia áp, phân cực. Với tải thuần trở, '+mlMathSymbols('I = '+frac('U','R'))+' và '+mlMathSymbols('P = UI = '+frac('U²','R'))+'. Ví dụ 5 V trên 1 kΩ cho 5 mA và 25 mW.'],['Đọc bốn và năm vòng thế nào?','Đặt vạch sai số về phải. Bốn vòng có hai chữ số, hệ số nhân, sai số. Năm vòng có ba chữ số. Xanh dương, đỏ, nâu, nhũ vàng là 620 Ω ±5%.'],['Đo Ω thế nào?','Tắt nguồn, kiểm tra tụ đã xả, tách ít nhất một đầu R khỏi nhánh song song. Đen COM, đỏ VΩ, chọn Ω rồi chạm hai đầu.']],
 'Linh kiện ổn áp':[['Ổn áp giữ đại lượng nào?','Giữ Vo gần cố định khi Vi hoặc tải thay đổi trong giới hạn. Đổi tải và đo lại Vo để kiểm chứng.'],['Chọn IC nào?','78xx cho áp dương cố định, 79xx cho áp âm. LM317 chỉnh mức dương bằng hai nhánh điện trở. Tra đúng sơ đồ chân, hãng và vỏ.'],['Tại sao không đạt áp đặt?','Xem đáy Vi sau lọc, dòng tải, công suất nhiệt và điện trở ở ADJ. Tăng VR chỉ có ích khi còn đủ áp dự trữ.']],
 'Tụ điện':[['Đọc mã 104 ra sao?',mlMathSymbols('10 × 10⁴ pF = 100 nF = 0,1 µF')+'. Chọn điện áp chịu đựng lớn hơn điện áp lớn nhất thực tế trên tụ.'],['Nhận cực và đo tụ?','Kiểm tra dấu cực trên thân. Tắt nguồn, xả theo quy trình phòng lab và kiểm tra điện áp còn lại. Tách tụ, dùng chức năng điện dung đúng cổng và cực theo máy.'],['Vì sao tăng C làm giảm gợn?','Cùng dòng tải và thời gian xả, '+mlMathSymbols('ΔV ≈ '+frac('I Δt','C'))+'. Với mạch đa hài, tăng C làm tụ nạp lâu hơn nên f giảm.']],
 'BJT':[['B, C, E là gì?','B điều khiển, C thu dòng, E phát. Xem sơ đồ chân đúng mã và chiều nhìn. Ở 2SC1815 của phụ lục, 1 E, 2 C, 3 B.'],['Ngắt và bão hòa khác nhau thế nào?','NPN ngắt khi không đủ dòng base. Trong bão hòa, cả BE và BC phân cực thuận, VCE nhỏ. Dòng collector bị giới hạn chủ yếu bởi tải.'],['Tại sao cần RB?','RB giới hạn dòng B. Từ điện áp vào trừ VBE và điện áp E, chia cho RB để ước tính IB. Dùng hệ số cưỡng bức phù hợp khi thiết kế khóa.']],
 'Op-amp':[['Hai đầu vào hoạt động thế nào?','Dấu của V+ trừ V− quyết định chiều thay đổi Vo. Op-amp có hệ số vòng hở rất lớn.'],['Khi nào có thể coi '+mlMathSymbols('V<sub>+</sub> ≈ V<sub>−</sub>')+'?','Khi có hồi tiếp âm và mạch đang khuếch đại tuyến tính. Không áp dụng khi bão hòa, mạch so sánh hoặc không hồi tiếp.'],['Đo hệ số có dấu thế nào?','Lấy Vpp ra chia Vpp vào để có độ lớn. Kiểm tra độ lệch thời gian giữa hai đỉnh. Lệch nửa chu kỳ ứng với đảo dấu, cùng pha ứng với dấu dương.']]
}
function theoryText(p=part){
 return '<p>'+p.goal+' '+p.req+'</p><h3>Vấn đáp 3 điểm · '+p.oral+'</h3>'+oralBank[p.oral].map(([q,a])=>'<details class="oral"><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'<p>Thử nói trước khi mở đáp án. Đây là câu luyện theo chủ đề thầy cho.</p><h3>Thực hành 7 điểm</h3>'+hint(p.points)+list(notes[p.type],measureHint(p),correction(p))
}
function correction(p){return ({
 half:'Nếu gợn lớn, thử tăng C hoặc RL và đo lại. Nếu ra gần 0, kiểm tra chiều D, tụ và cọc 0~. Đo gợn đỉnh–đỉnh rồi quy đổi khi gần tam giác.',
 reg:'Đặt VR thấp rồi tăng từ từ đến '+p.target+' V. Kiểm tra lại dưới tải. Khi thiếu dự trữ, xem gợn đầu vào và định mức nguồn, không tự tăng nguồn ngoài kit.',
 nand:'Nếu Y thấp cả khi có một đầu 0, kiểm tra xem hai BJT có bị mắc song song hoặc nhầm E và C không.',
 nor:'Nếu Y chỉ thấp ở 11, kiểm tra hai C và hai E đã nối chung từng cặp chưa.',
 light:'Giữ nguyên VR, thử che rồi chiếu sáng. Chỉnh V− nằm giữa hai V+ đã đo. Kiểm tra điện áp cuộn và quan sát tiếp điểm thật.',
 osc:'Chuyển từ lượt LED chậm sang 1 kHz khi đã tắt nguồn. Nếu f thấp, giảm đều hai R hoặc hai C. Đo lại hai cạnh cùng chiều.',
 inv:'Nếu bị xén đỉnh, hạ Vpp vào trước. Chọn đúng Rin và Rf để lấy tỉ số 7 rồi kiểm tra hai đỉnh lệch T/2.',
 non:'Nếu độ lợi thành 10, kiểm tra đã trừ 1 trước khi chọn tỉ số Rf/Rg chưa. Hai đỉnh phải thẳng hàng.',
 cnt:'Bỏ qua quá độ khi xóa. Nếu nhảy số, dùng xung đã chống dội. Nếu đếm sai chu kỳ, so sánh các bit xóa với biểu diễn nhị phân của X.'
 })[p.type]}
function measureHint(p){return ({
 half:'DMM V DC đo trên RL, đen vào 0~, đỏ ở RL·1. Khi thầy xác nhận mốc an toàn, hai kẹp mass cùng 0~, CH1 vào chân AC, CH2 vào Vo. Đọc DC trước, có thể ghép AC riêng CH2 để phóng to gợn.',
 reg:'Đen về âm cầu. Đỏ lần lượt chạm chân 3, 1 và 2. Nếu được phép dùng hiện sóng, hai mass cùng âm cầu, CH1 xem chân 3 và CH2 xem chân 2. Không kẹp thêm vào 0~.',
 light:'VA mẫu tại chân 3. Đen GND, đo lần lượt chân 3 và 2, sau đó đo DC trực tiếp giữa A1 và A2 bằng DMM. Ghi thêm đèn có sáng thật hay không.',
 osc:'Hai kẹp mass về GND. CH1 ở C của Q1, CH2 ở C của Q2. Dùng DUAL và DC, đồng bộ CH1. Đo T giữa hai cạnh lên của CH1, Δt giữa hai cạnh lên khác kênh.',
 cnt:'Dừng xung sau mỗi cạnh xuống. Đen GND, đỏ lần lượt ở QA, QB, QC, QD. Đọc số theo thứ tự QD QC QB QA. Làm đến khi quay lại 0.',
 })[p.type]||(isAmp(p)?'Hai kẹp mass về 0 V giữa nguồn đôi. Tuyệt đối không kẹp vào −12 V. CH1 xem SIN trước điện trở, CH2 chân 6. DUAL, DC, trigger CH1 cạnh lên. Đếm ô đỉnh–đỉnh từng kênh và khoảng cách hai đỉnh.':'Đo A, B và Vo tại RC·2 so với GND. Đo VCE từng transistor bằng que đen ở E, đỏ ở C. Với IC, ngắt nguồn và mở đúng dây nhánh C trước khi mắc DMM nối tiếp. Đo đủ 00, 01, 10, 11.')}
function banner(p,a,i){return p.fig+' · '+p.oral+' (3đ)'}
function summary(p,a,i){
 const w=compute(p,a,i)
 switch(p.type){
 case 'half':return 'Mô hình nạp xả · DC '+fmtU(w.dc)+' · gợn RMS '+fmtU(w.ac)+' · r ≈ '+fmt(100*w.rip,2)+' %.'
 case 'reg':return 'Vo đặt '+fmtU(w.goal)+' · Vo mẫu '+fmtU(w.dc)+' · đáy sau cầu '+fmtU(w.peak-w.ripple)+'.'
 case 'nand':case 'nor':return 'A = '+w.A+' · B = '+w.B+' → Y = '+w.Y+' ('+fmtU(w.vo)+') theo mô hình khóa bão hòa.'+(p.type==='nand'&&!w.B?' Nút giữa có thể thả nổi. VCE chỉ minh họa, hãy đo riêng từng transistor.':p.type==='nor'&&w.A&&w.B?' Mẫu chia dòng đều. Hai BJT thật có thể chia dòng lệch.':'')
 case 'light':return 'V+ '+fmtU(w.vp)+' · V− '+fmtU(w.vn)+' · đèn dự kiến '+(w.led?'sáng':'tắt')+'.'
 case 'osc':return 'T ≈ '+fmtU(w.T,'ms')+' · f ≈ '+fmtU(1/w.T,'Hz')+' · hai phía thay nhau dẫn.'
 case 'cnt':return 'Mod '+w.mod+' · sau '+i+' xung → '+w.count.toString(2).padStart(4,'0')+' = '+w.count
 default:return 'Av = '+fmt(w.gain)+' · Vo '+fmt(w.op)+' Vpp'+(w.clip?' · xén đỉnh, giảm biên độ vào.':'')
 }
}
function resetText(m){
 const a=resetLines(m),pin=k=>k+' ('+bitPins[bits.indexOf(k.toLowerCase())]+')'
 if(m===10)return 'Giữ cả 2 và 3 ở mức 0 khi đếm. Cho cả hai lên 1 rồi xuống 0 để xóa ban đầu.'
 if(a.length===3)return 'Dùng cổng AND 7408 đã cấp nguồn. Nối '+pin(a[0])+' và '+pin(a[1])+' vào chân 1 và 2 của AND. Đưa chân 3 AND tới chân 2 bộ đếm, '+pin(a[2])+' tới chân 3 bộ đếm. Cố định các đầu vào AND dư theo tài liệu IC.'
 return 'Nối '+pin(a[0])+' đến chân 2 và '+pin(a.at(-1))+' đến chân 3.'+(m===1?' Mod 1 luôn trở lại 0 ngay sau mỗi xung.':'')
}
function extraGuide(p,a,i){
 if(p.type==='cnt')return hint(resetText(a.digit+1))
 if(p.type==='reg'&&compute(p,a,i).peak-compute(p,a,i).ripple<p.target+a.drop)return hint('Đáy Vi chưa đủ dự trữ theo mô hình. Đối chiếu trước khi lắp.','warn')
 if(p.type==='half')return hint('Giá trị khởi đầu xấp xỉ theo gợn tam giác. Mô hình có thời gian dẫn hữu hạn nên độ gợn có thể khác. Xem cách tinh chỉnh trong phiếu.')
 return ''
}


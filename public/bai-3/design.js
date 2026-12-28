'use strict'
// Mô phỏng cầu có điện trở nguồn tương đương, xác lập theo thời gian.
// Rs là tham số giả định của toàn nguồn. Không suy ra từ công suất biến áp.
function designRun(rs,c,v){
 const f=50,N=4000,dt=1/N/f,t=[],r=6
 let u=18
 for(let i=0;i<30*N;i++){
  const peak=Math.abs(Math.sin(i*2*Math.PI/N))*v*Math.SQRT2-1.8
  const ip=Math.max(0,(peak-u)/rs),ic=ip-u/r
  u+=ic*dt/c
  if(i>=29*N)t.push([u,ip,ic])
 }
 const mean=t.reduce((a,b)=>a+b[0]/N,0),rms=(j,m=0)=>Math.sqrt(t.reduce((a,b)=>a+(b[j]-m)**2/N,0))
 return {mean,rip:rms(0,mean)/mean*100,ac:rms(0,mean),source:rms(1),ic:rms(2),imax:Math.max(...t.map(p=>p[1])),wave:x=>t[Math.floor(x*f%1*N)][0]-mean}
}
function designBody(print=false){
 const n=Number(rec.bank),rs=Number(rec.series)/1000,v=Number(rec.vsec),c=n*.01
 const sim=designRun(rs,c,v),min=1/(4*Math.sqrt(3)*50*6*.01),q=4*50*6*c,x='4 × 50 × 6 × '+n+' × 10 × 10⁻³',peak=18*(1+1/q)
 const schematic=svg(550,198,`<g fill="none" stroke="#223d58" stroke-width="2.6" stroke-linejoin="round">
 <path d="M52 71V41H86m54 0h32M86 33h54v16H86ZM52 127v30h120"/>
 <circle cx="52" cy="99" r="28"/><path d="M34 99q9-23 18 0t18 0"/>
 <rect x="172" y="22" width="105" height="154" fill="#e2f5ef" rx="10"/>
 <path d="M277 41H516M277 157H516M361 41v52m-23 0h46m-46 12h46m-23 0v52M459 41v29h-10v58h20V70h-10M459 128v29"/>
 </g><g fill="#1a475a" font-size="16" text-anchor="middle">
 <text x="114" y="23">Rs</text><text x="52" y="190">${fmt(v)} V~</text><text x="225" y="95">Cầu</text><text x="225" y="115">4 diode</text>
 <text x="187" y="47">~</text><text x="187" y="163">~</text><text x="260" y="47">+</text><text x="260" y="163">−</text><text x="337" y="82">+</text><text x="361" y="181">${n} × 10 mF</text>
 <text x="459" y="181">6 Ω</text><text x="516" y="100">Vo</text><text x="530" y="46">+</text><text x="530" y="162">−</text></g>`,'Thứ cấp, điện trở nối tiếp, cầu, bộ tụ và tải song song')
 const a='<div class="designPlot">'+schematic+'</div>'+eq('Tải danh định','R',frac('V','I'),frac('18','3'),'6 Ω')+eq('Công suất tải','P','V · I','18 × 3','54 W')+
 eq('Toàn kỳ · gợn RMS dưới 1%','C<sub>min</sub>',frac('1','4√3 f R · 0,01'),frac('1','4√3 × 50 × 6 × 0,01'),fmt(min*1e6,1)+' µF')+
 eq('Với dung sai −20%','C<sub>thấp</sub>','0,8 nC₀','0,8 × '+n+' × 10 000',fmt(c*.8*1e6,0)+' µF')+
 hint(c*.8>min?'C thấp nhất vẫn lớn hơn C tối thiểu theo xấp xỉ.':'Chưa đủ dự phòng dung sai. Hãy tăng số tụ.',c*.8>min?'':'warn')+
 eq('Đỉnh cần có trên tải','V<sub>o(p)</sub>',frac('1 + 4fRC','4fRC')+' V<sub>o(DC)</sub>',frac('1 + '+x,x)+' × 18',fmt(peak)+' V')+
 eq('Chưa kể sụt trên nguồn','V<sub>i(rms)</sub>',frac('V<sub>o(p)</sub> + 2V<sub>F</sub>','√2'),frac(fmt(peak)+' + 2 × 0,9','√2'),fmt((peak+1.8)/Math.SQRT2)+' V')
 const s='<p>Nguồn sin '+fmt(v)+' V RMS, 50 Hz. Giả định mỗi diode sụt 0,9 V. Điện trở nguồn tương đương '+fmt(rs,4)+' Ω, tụ danh định '+fmt(c*1e6,0)+' µF. Lấy chu kỳ cuối sau 30 chu kỳ.</p>'+
 '<div class="metrics"><p><small>DC trên tải</small><b>'+fmt(sim.mean)+' V</b></p><p><small>Gợn RMS / DC</small><b>'+fmt(sim.rip)+'%</b></p></div>'+
 '<div class="designPlot">'+graph(sim.wave,scales.find(y=>y*3>sim.ac*2)||2,2,0,'Thành phần gợn · 100 Hz',undefined,true)+'</div>'+
 eq('Dòng tải trung bình','I<sub>L</sub>',frac('V<sub>DC</sub>','R'),frac(fmt(sim.mean),'6'),fmt(sim.mean/6)+' A')+
 eq('Gợn mô phỏng','r',frac('V<sub>AC,rms</sub>','|V<sub>DC</sub>|')+' × 100%',frac(fmt(sim.ac,6),fmt(sim.mean,6))+' × 100%',fmt(sim.rip)+'%')+
 table([['Đại lượng','Mô phỏng'],['Dòng RMS thứ cấp',fmt(sim.source,3)+' A'],['Đỉnh dòng nạp và tải',fmt(sim.imax,3)+' A'],['RMS mỗi tụ nếu chia đều',fmt(sim.ic/n,3)+' A'],['Công suất tải',fmt((sim.mean**2+sim.ac**2)/6,2)+' W']])+
 hint('So với 18 V lệch '+fmt(sim.mean-18,4)+' V. '+(sim.rip<1?'Gợn danh định dưới 1%.':'Gợn chưa đạt.')+(sim.source>8?' Dòng thứ cấp vượt 8 A.':'')+(v!==15?' Thông số thứ cấp đang khác mẫu 15 V.':''),'warn')
 const link=(url,label)=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+' ↗</a>'
 return '<h2>III.3.2 · Nguồn chưa ổn áp 18 V / 3 A</h2>'+hint('Bài thiết kế trên phần mềm. Không dùng bộ thí nghiệm 6 V để thử tải 3 A. Mẫu này chưa kiểm chứng an toàn để thi công.','warn')+
 '<div class="two designGrid"><div><h3>a–b · Sơ đồ và tính chọn</h3>'+a+'</div><div><h3>d · Kết quả mô phỏng</h3>'+s+'</div></div>'+
 '<h3>c · Mã tham khảo cho phương án 15 V</h3><ul><li>'+link('https://www.hammfg.com/part/1182N15','Hammond 1182N15')+' · 120 VA, thứ cấp 15 V / 8 A. Rs là giả định để khảo sát, cần đo riêng.</li><li>'+link('https://www.vishay.com/docs/93575/vs-gbpc25.pdf','Vishay VS-GBPC2502A')+' · cầu 25 A / 200 V, cần kiểm tra tản nhiệt và dòng xung.</li><li>'+n+' × '+link('https://www.chemi-con.co.jp/en/products/print-condenser.php?part_number=ESMH350VSN103MA25S','Chemi-Con ESMH350VSN103MA25S')+' · 10 000 µF / 35 V, song song. Tra khả năng chịu dòng gợn ở 100 Hz và nhiệt độ làm việc.</li><li>'+link('https://www.digikey.com/en/products/detail/te-connectivity-passive-product/HSC2006R0J/5587145','TE HSC2006R0J')+' · tải thử 6 Ω / 200 W, cần tản nhiệt đúng điều kiện định mức.</li></ul>'+
 '<p>Trong mỗi bước nhỏ, dòng cầu là phần dương của (|vi| − 2VF − vo) / Rs. Tụ nhận phần dòng còn lại sau tải. Mô hình chưa tính xung khởi động, ESR, nhiệt, thay đổi nguồn theo tải hoặc bảo vệ quá dòng. Kết quả gần 18 V ở một điểm làm việc không bảo đảm 18 V khi tải hoặc nguồn đổi.</p>'
}
function design(){
 $('#work').innerHTML=box('Khảo sát nguồn DC '+btn('std','Thông số mẫu','text'),'<div class="form">'+select('vsec','Thứ cấp · V RMS',[14,15,16],rec.vsec)+select('bank','Số tụ 10 000 µF',[2,3,4,5,6,7,8,9],rec.bank)+select('series','Điện trở nguồn · mΩ',[40,72.5,100,150,200,350],rec.series)+'</div>')+'<article class="box mt" id="designOutput">'+designBody()+'</article>'
 $('#std').onclick=()=>{Object.assign(rec,{bank:'7',series:'72.5',vsec:'15'});save();design()}
 for(const id of ['vsec','bank','series'])$('#'+id).onchange=e=>{rec[id]=e.target.value;save();$('#designOutput').innerHTML=designBody()}
}

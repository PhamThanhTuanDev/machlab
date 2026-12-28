'use strict'
function logic(n,u=5){return n==null||n<-.1||n>u+.3?null:n<=.8?0:n>=2?1:null}
function decoded(r,i){
 const arr=bits.map(k=>logic(read(r,k,i)))
 return arr.includes(null)?null:arr.reduce((sum,b,j)=>sum+(b<<j),0)
}
function rippleOf(r,i){
 const rms=read(r,'ac',i),pp=read(r,'pp',i),dc=read(r,'dc',i)
 if(!(dc>0)||rms<0||pp<0||pp==null&&rms==null)return null
 return (rms??pp/(2*Math.sqrt(3)))/dc
}
function grid(p,r,blank=false){
 const t=p.type,ids=p.rows.map((_,i)=>i),empty=blank?'':'—',a=param(p,r.d),body=[['Lượt',...p.rows]]
 const add=(l,fn)=>body.push([l,...ids.map(fn)])
 const derived=(v,i,keys)=>v==null||!Number.isFinite(v)?empty:fmt(v,5)+(keys.some(k=>r.origin[mark(k,i)])?' *':'')
 for(const k of metrics(p,0))add(descriptions[k][0]+' ('+unitOf(k)+')',i=>display(r,[mark(k,i),'',unitOf(k)],blank))
 if(!valid(p,a))return body
 if(t==='half')add('r (%)',i=>{const q=rippleOf(r,i);return q==null?empty:derived(100*q,i,['ac','pp','dc'])})
 if(t==='reg')add('Sai lệch (%)',i=>{const x=read(r,'dc',i);return x==null?empty:derived(Math.abs(x-p.target)/p.target*100,i,['dc'])})
 if(t==='nand'||t==='nor'){
  add('Y dự kiến',i=>compute(p,a,i).Y)
  add('Y đã ghi',i=>derived(logic(read(r,'vo',i)),i,['vo']))
 }
 if(t==='light')add('Đèn dự kiến',i=>{const x=read(r,'vp',i),y=read(r,'vn',i);return x==null||y==null?empty:(x===y?'Ngưỡng':x>y?'Sáng':'Tắt')+(['vp','vn'].some(k=>r.origin[mark(k,i)])?' *':'')})
 if(t==='cnt'){
  add('QD QC QB QA mẫu',i=>compute(p,a,i).count.toString(2).padStart(4,'0'))
  add('Số đã đọc',i=>derived(decoded(r,i),i,bits))
 }
 if(isAmp(p))add('|Av| đo',i=>{const x=read(r,'ip',i),y=read(r,'op',i);return x>0&&y!=null&&y>=0?derived(y/x,i,['ip','op']):empty})
 if(metrics(p,0).includes('T'))add(t==='reg'?'f gợn (Hz)':'f (Hz)',i=>read(r,'T',i)>0?derived(1/read(r,'T',i),i,['T']):empty)
 if(metrics(p,0).includes('dt'))add('Lệch pha (°)',i=>read(r,'T',i)>0&&read(r,'dt',i)!=null?derived(360*read(r,'dt',i)/read(r,'T',i),i,['dt','T']):empty)
 return body
}
function equations(p,r,i,a,print){
 const t=p.type,n=fmt,m=k=>read(r,k,i),w=compute(p,a,i),has=(...ks)=>ks.every(k=>m(k)!=null)
 let out=''
 const e=(l,...terms)=>{out+=eq(l,...terms)},warn=s=>out+=hint(s,'warn')
 if(metrics(p,i).some(k=>r.origin[mark(k,i)]))out+=hint('Lượt có số mô phỏng *. Đổi bằng số lớp trước khi nộp.')
 if(t==='half'){
  const q=1/(2*Math.sqrt(3)*a.f*.2),peak=Math.SQRT2*a.ac-a.vd,k=2*a.f*a.r*a.c,x='2 × '+n(a.f)+' × '+n(a.r)+' × '+mlFarad(a.c)
  e('Chọn RC ban đầu · xấp xỉ tam giác','RC',frac('1','2√3 f r'),frac(1,'2√3 × '+n(a.f)+' × 0,20'),fmtU(q,'ms'))
  e('Giữ tụ, tìm tải','R',frac('1','2√3 f r C'),frac(1,'2√3 × '+n(a.f)+' × 0,20 × '+mlFarad(a.c)),fmtU(q/a.c,'Ω'))
  e('Đỉnh sau diode','Vₚ','√2 Vi(rms) − VD','√2 × '+n(a.ac)+' − '+n(a.vd),fmtU(peak))
  e('Điện áp trung bình xấp xỉ','V<sub>o(DC)</sub>',frac('2fRC','1 + 2fRC')+' · Vₚ',frac(x,'1 + '+x)+' × (√2 × '+n(a.ac)+' − '+n(a.vd)+')',fmtU(k*peak/(1+k)))
  e('Dự báo gần đúng theo gợn tam giác','r',frac('100%','2√3 f R C'),frac('100%','2√3 × '+n(a.f)+' × '+n(a.r)+' × '+mlFarad(a.c)),n(100/(2*Math.sqrt(3)*a.f*a.r*a.c))+' %')
  if(has('pp')&&m('pp')>=0)e('Nếu gợn gần tam giác','Vg(rms)',frac('<span class="ml-do">ΔVpp</span>','2√3'),frac(mlDo(n(m('pp'))),'2√3'),fmtU(m('pp')/(2*Math.sqrt(3))))
  const rip=rippleOf(r,i)
  if(rip!=null){
   if(m('ac')!=null)e('Dùng RMS thành phần AC','r',frac('<span class="ml-do">Vg(rms)</span>','<span class="ml-do">V<sub>o(DC)</sub></span>')+' × 100%',frac(mlDo(n(m('ac'),6)),mlDo(n(m('dc'))))+' × 100%',n(rip*100)+' %')
   else e('Ước tính từ gợn đỉnh–đỉnh','r',frac('<span class="ml-do">ΔVpp</span>','2√3 <span class="ml-do">V<sub>o(DC)</sub></span>')+' × 100%',frac(mlDo(n(m('pp'))),'2√3 × '+mlDo(n(m('dc'))))+' × 100%',n(rip*100)+' %')
   e('Chênh với mục tiêu','Δr','<span class="ml-do">r</span> − 20%',mlDo(n(rip*100))+'% − 20%',n(100*rip-20)+' điểm %')
   if(rip>0)e('Gợi ý thử lại khi giữ nguyên C','R<sub>mới</sub>',frac('R × <span class="ml-do">r</span>','0,20'),frac(n(a.r)+' × '+mlDo(n(rip,6)),'0,20'),fmtU(a.r*rip/.2,'Ω'))
  }else if(!print)out+=hint('Cần Vo DC dương và gợn pp hoặc RMS riêng phần AC. Để trống ô RMS nếu chỉ đếm ô trên màn hình.')
  if(m('dc')>0)e('Công suất do phần DC, còn thêm thành phần AC','Pdc',frac('<span class="ml-do">Vdc</span>²','RL'),frac(mlDo(n(m('dc')))+'²',n(a.r)),fmtU(m('dc')**2/a.r,'mW'))
 }else if(t==='reg'){
  e('Điện trở từ ADJ xuống GND','R<sub>dưới</sub>','R1 ('+frac('Vđặt','1,25')+' − 1)',n(a.r)+' × ('+frac(p.target,'1,25')+' − 1)',fmtU(a.r*(p.target/1.25-1),'Ω'))
  const req=a.r*(p.target/1.25-1)-a.rs
  e('Núm VR cần đặt','VR','R1 ('+frac('Vđặt','1,25')+' − 1) − R2',n(a.r)+' × ('+frac(p.target,'1,25')+' − 1) − '+n(a.rs),fmtU(req,'Ω'))
  if(req<0||req>2000)warn('Ra ngoài dải VR 0–2 kΩ. Kiểm tra lại R1, R2.')
  e('Bỏ qua dòng ADJ','Vₒ','1,25 (1 + '+frac('R2 + VR','R1')+')','1,25 × (1 + '+frac(n(a.rs)+' + '+n(a.vr),n(a.r))+')',fmtU(w.goal))
  if(w.ripple<w.peak)e('Gợn trên tụ lọc, xấp xỉ','ΔV','('+frac('Vₒ','RL')+' + '+frac('1,25','R1')+') × '+frac('1','2fC'),'('+frac(n(w.goal),n(a.rl))+' + '+frac('1,25',n(a.r))+') × '+frac(1,'2 × '+n(a.f)+' × '+mlFarad(a.cap)),fmtU(w.ripple))
  e('Ước lượng nguồn sau cầu','Vmin','√2 VAC − 2VD − ΔV','√2 × '+n(a.ac)+' − 2 × '+n(a.vd)+' − '+n(w.ripple),fmtU(w.peak-w.ripple))
  if(has('dc')){
   e('Dòng tải','I<sub>tải</sub>',frac('<span class="ml-do">Vo</span>','RL'),frac(mlDo(n(m('dc'))),n(a.rl)),fmtU(m('dc')/a.rl,'mA'))
   e('Sai lệch','ε',frac('|<span class="ml-do">Vo</span> − Vđặt|','Vđặt')+' × 100%',frac('|'+mlDo(n(m('dc')))+' − '+p.target+'|',p.target)+' × 100%',n(100*Math.abs(m('dc')-p.target)/p.target)+' %')
   if(has('vadj'))e('Kiểm tra chuẩn IC','Vref','<span class="ml-do">Vₒ</span> − <span class="ml-do">Vadj</span>',mlDo(n(m('dc')))+' − '+mlDo(n(m('vadj'))),fmtU(m('dc')-m('vadj')))
   if(has('vi')){
    e('Dự trữ điện áp trung bình','ΔV','<span class="ml-do">Vi</span> − <span class="ml-do">Vo</span>',mlDo(n(m('vi')))+' − '+mlDo(n(m('dc'))),fmtU(m('vi')-m('dc')))
    e('Ước lượng nhiệt IC','P','(<span class="ml-do">Vi</span> − <span class="ml-do">Vo</span>)('+frac('<span class="ml-do">Vo</span>','RL')+' + '+frac('1,25','R1')+')','('+mlDo(n(m('vi')))+' − '+mlDo(n(m('dc')))+') × ('+frac(mlDo(n(m('dc'))),n(a.rl))+' + '+frac('1,25',n(a.r))+')',fmtU((m('vi')-m('dc'))*(m('dc')/a.rl+1.25/a.r),'mW'))
   }
  }
 }else if(t==='nand'||t==='nor'){
  const N=t==='nand'?2:1,ic=(a.u-N*a.sat)/a.rc
  e('Dòng qua RC khi ngõ ra thấp','Irc',frac('VCC − n VCEsat','R<sub>C</sub>'),frac(n(a.u)+' − '+N+' × '+n(a.sat),n(a.rc)),fmtU(ic,'mA'))
  e('Thiết kế thử với β cưỡng bức 10','R<sub>B,max</sub>',frac('VH − VBE − VE',frac('Irc','10')),frac(n(a.u)+' − '+n(a.be)+' − '+n((N-1)*a.sat),frac(n(ic*1000)+' × 10⁻³','10')),fmtU((a.u-a.be-(N-1)*a.sat)*10/ic,'Ω'))
  if(w.ib<ic/10)warn('Dòng base có thể thiếu theo tiêu chí thiết kế. Kiểm tra RB trước khi coi khóa đã bão hòa.')
  if(has('vo'))e('Dòng qua RC từ số đo','Irc',frac('VCC − <span class="ml-do">Y</span>','R<sub>C</sub>'),frac(n(a.u)+' − '+mlDo(n(m('vo'))),n(a.rc)),fmtU((a.u-m('vo'))/a.rc,'mA'))
  if(t==='nand'){
   if(has('ce1','ce2'))e('Kiểm tra Vo từ hai transistor nối tiếp','Vo','<span class="ml-do">VCE1</span> + <span class="ml-do">VCE2</span>',mlDo(n(m('ce1')))+' + '+mlDo(n(m('ce2'))),fmtU(m('ce1')+m('ce2')))
   if(has('ic1','ic2'))e('Kiểm tra dòng tại nút E1 nối C2','IB1','<span class="ml-do">IC2</span> − <span class="ml-do">IC1</span>',mlDo(n(m('ic2')*1000))+' − '+mlDo(n(m('ic1')*1000)),fmtU(m('ic2')-m('ic1'),'mA'))
   if(!w.B)out+=hint('Khi Q2 tắt, nút giữa có thể thả nổi. VCE có thể đổi khi đặt que. Dùng số đo thực để đối chiếu.')
  }else{
   if(has('ce1','ce2'))e('C và E chung nên độ chênh lý tưởng bằng 0','ΔV','<span class="ml-do">VCE1</span> − <span class="ml-do">VCE2</span>',mlDo(n(m('ce1')))+' − '+mlDo(n(m('ce2'))),fmtU(m('ce1')-m('ce2')))
   if(has('ic1','ic2'))e('Hai nhánh song song','Irc','<span class="ml-do">IC1</span> + <span class="ml-do">IC2</span>',mlDo(n(m('ic1')*1000))+' + '+mlDo(n(m('ic2')*1000)),fmtU(m('ic1')+m('ic2'),'mA'))
   if(i===3)out+=hint('Mô hình đối xứng chia dòng đều. Cặp transistor thật có thể chia dòng lệch.')
  }
  if(has('vo','ic1')&&(t==='nand'||has('ic2'))){
   const current=t==='nand'?m('ic1'):m('ic1')+m('ic2'),rc=(a.u-m('vo'))/a.rc
   e('Đối chiếu dòng qua RC với dòng đo khi không gắn tải khác','ΔI',t==='nand'?'<span class="ml-do">IRC</span> − <span class="ml-do">IC1</span>':'<span class="ml-do">IRC</span> − (<span class="ml-do">IC1</span> + <span class="ml-do">IC2</span>)',mlDo(n(rc*1000))+' − '+(t==='nand'?mlDo(n(current*1000)):'('+mlDo(n(m('ic1')*1000))+' + '+mlDo(n(m('ic2')*1000))+')'),fmtU(rc-current,'mA'))
  }
  const A=logic(m('va')),B=logic(m('vb')),Y=logic(m('vo'))
  if(A!=null&&B!=null){
   const y=t==='nand'?1-A*B:+!(A||B)
   e('Từ mức vào đã ghi','Y',t==='nand'?'¬(A ∧ B)':'¬(A ∨ B)','¬('+mlDo(A)+(t==='nand'?' ∧ ':' ∨ ')+mlDo(B)+')',y)
   if(A!==w.A||B!==w.B)warn('Mức A hoặc B chưa khớp hàng đang chọn.')
   if(Y!=null)out+=hint(Y===y?'Đúng bảng chân trị.':'Y chưa đúng. Kiểm tra cọc, nguồn và trạng thái BJT.')
  }
  if(has('vo')&&Y==null)warn('Mức Y chưa rõ. Quy ước luyện tập dùng ≤0,8 V cho 0 và ≥2 V cho 1 với nguồn 5 V.')
 }else if(t==='light'){
  e('Nhánh cảm biến · quy ước điểm A','VA = V<sub>+</sub>',frac('U · <span class="ml-do">RQT</span>','R1 + <span class="ml-do">RQT</span>'),frac(n(a.u)+' × '+mlDo(n(w.qt)),n(a.r1)+' + '+mlDo(n(w.qt))),fmtU(w.vp))
  e('Ngưỡng đặt','V<sub>−</sub>',frac('U · R3','R2 + VR + R3'),frac(n(a.u)+' × '+n(a.r3),n(a.r2)+' + '+n(a.pot)+' + '+n(a.r3)),fmtU(w.vn))
  if(has('vp','vn'))e('So sánh tại hai đầu vào','ΔV','<span class="ml-do">VA</span> − <span class="ml-do">V<sub>−</sub></span>',mlDo(n(m('vp')))+' − '+mlDo(n(m('vn'))),fmtU(m('vp')-m('vn')))
  const l=read(r,'vp',0),h=read(r,'vp',1)
  if(l!=null&&h!=null)out+=hint('Giữ '+fmtU(l)+' < V− < '+fmtU(h)+'. '+(l>=h?'Đo lại sáng và tối.':'Xác nhận đèn thực sự đổi trạng thái và ghi vào nhận xét.'))
 }else if(t==='osc'){
  e('Mỗi nửa chu kỳ đối xứng','t<sub>1/2</sub>','ln 2 · RB · C','ln 2 × '+n(w.r)+' × '+mlFarad(w.c),fmtU(w.T/2,'ms'))
  e('Tần số dự báo','f',frac(1,'2 ln 2 RB C'),frac(1,'2 × ln 2 × '+n(w.r)+' × '+mlFarad(w.c)),fmtU(1/w.T,'Hz'))
  e('Thiết kế 1 kHz · giữ C nhanh','RB',frac(1,'2 ln 2 f C'),frac(1,'2 × ln 2 × 1000 × '+mlFarad(a.c)),fmtU(1/(2*Math.LN2*1000*a.c),'Ω'))
  if(i&&m('T')>0)e('Gợi ý chỉnh đều hai RB','R<sub>B,mới</sub>',frac('RB','1000 × <span class="ml-do">T<sub>đo</sub></span>'),frac(n(w.r),'1000 × '+mlDo(mlSecond(m('T')))),fmtU(w.r/m('T')/1000,'Ω'))
 }else if(isAmp(p)){
  const inv=t==='inv',sign=inv?'−':'1 + ',k=inv?7:8,design=inv?'7':'(9 − 1)'
  e('Thiết kế điện trở hồi tiếp','Rf',inv?'|Av| Rin':'(Av − 1) Rg',design+' × '+n(a.r),fmtU(k*a.r,'Ω'))
  e('Độ lợi dự báo','Av',sign+frac('Rf',inv?'Rin':'Rg'),sign+frac(n(a.rf),n(a.r)),n(w.gain))
  if(w.clip)warn('Mô hình bị xén đỉnh. Giảm Vi trước khi kiểm tra hệ số.')
  if(m('ip')>0&&m('op')!=null&&m('op')>=0){
   const gain=m('op')/m('ip')
   e('Tỉ số biên độ','|Av|',frac('<span class="ml-do">Vo(pp)</span>','<span class="ml-do">Vi(pp)</span>'),frac(mlDo(n(m('op'))),mlDo(n(m('ip')))),n(gain))
   if(m('T')>0&&m('dt')!=null){
    const x=Math.cos(2*Math.PI*m('dt')/m('T'))
    out+=hint(Math.abs(x)<.94?'Pha chưa gần 0° hoặc 180°. Chưa suy dấu độ lợi.':'Độ lợi có dấu từ số đo ≈ '+n(Math.sign(x)*gain)+'. Mục tiêu '+p.target+'.')
   }
  }
 }else{
  e('Chọn chu kỳ đếm','X','Chữ số cuối + 1',a.digit+' + 1',w.mod)
  e('Khoảng cách hai cạnh xuống','T',frac('1','f'),frac(1,n(a.f)),fmtU(1/a.f,'ms'))
  out+=hint(resetText(w.mod))
  e('Đã xóa về 0 trước khi đếm','N','Số xung mod X',i+' mod '+w.mod,w.count)
  const val=decoded(r,i)
  if(val!=null){
   e('Từ điện áp bốn bit','N','8<span class="ml-do">QD</span> + 4<span class="ml-do">QC</span> + 2<span class="ml-do">QB</span> + <span class="ml-do">QA</span>',[3,2,1,0].map(j=>(1<<j)+' × '+mlDo(logic(m(bits[j])))).join(' + '),val)
   out+=hint(val===w.count?'Khớp giá trị dự kiến.':'Kiểm tra chân reset và thứ tự QA–QD.')
  }
 }
 if(m('T')>0){
  e('Tần số từ thời gian ghi','f',frac(1,'<span class="ml-do">T</span>'),frac(1,mlDo(mlSecond(m('T')))),fmtU(1/m('T'),'Hz'))
  if(has('dt'))e('Độ lệch pha','|φ|',frac('<span class="ml-do">Δt</span>','<span class="ml-do">T</span>')+' × 360°',frac(mlDo(n(m('dt')*1000,6)),mlDo(n(m('T')*1000,6)))+' × 360°',n(360*m('dt')/m('T'))+'°')
 }else if(has('T'))warn('Chu kỳ phải lớn hơn 0.')
 return out
}
function answers(p,r){return '<p>'+explain[p.type]+'</p>'+hint(correction(p))}


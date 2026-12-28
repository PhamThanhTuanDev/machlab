'use strict';
// A whole term moves to the following line at an equals sign on narrow screens.
function chain(...terms){
 return terms.map((v,i)=>'<span class="term">'+(i?'= ':'')+(i===terms.length-1?'<b>'+v+'</b>':v)+'</span>').join(' ')
}
function deviation(label,x,m,n){
 const q=errorPct(m,n)
 return eq(label,chain('δ<sub>'+x+'</sub>',frac('|'+mlDo(x+'<sub>đo</sub>')+' − '+x+'₀|','|'+x+'₀|')+' × 100%',frac('|'+mlDo(fmt(m,9))+' − '+(n<0?'('+fmt(n,9)+')':fmt(n,9))+'|',fmt(n==null?null:Math.abs(n),9))+' × 100%',pct(q)))
}
function tolerancesEq(x,n,d,u){
 if(n==null||d==null||d>100)return ''
 return ['−','+'].map((sg,i)=>eq((i?'Cận trên':'Cận dưới')+' · dung sai ±'+fmt(d)+'%',chain(x+'<sub>'+(i?'max':'min')+'</sub>',x+'₀ (1 '+sg+' d)',fmt(n,9)+' (1 '+sg+' '+fmt(d/100,8)+')',fmt(n*(1+(i?1:-1)*d/100),10)+' '+u))).join('')
}
function unpackCap(s){
 const code=(rec[s+'mark']||'').trim().toUpperCase()
 const m=/^(\d\d)(\d)([JKM]?)$/.exec(code)
 if(!m)return {code}
 const direct=rec[s+'style']==='pf',unknown=!rec[s+'style']&&code.slice(0,3)==='470'
 const main=Number(m[1]),exp=Number(m[2]),tol=({J:5,K:10,M:20})[m[3]]
 const pf=direct?+code.slice(0,3):main*10**exp
 return {code,main,exp,pf:unknown?null:pf,tol,unknown,direct}
}
function capValue(s){const pf=unpackCap(s).pf;return pf==null?null:pf/1e6}
function codeForm(main,exp,pf){
 const value=fmt(pf)
 return eq('Mã ba chữ số · ab là hai chữ số đầu, c là chữ số cuối',chain('C','<span style="text-decoration:overline">ab</span> × 10<sup>c</sup> pF',main+' × 10<sup>'+exp+'</sup> pF',value+' pF'))+
 eq('Quy đổi đơn vị',chain('C<sub>nF</sub>',frac('C<sub>pF</sub>','1000'),frac(value,'1000'),fmt(pf/1000,9)+' nF'))+
 eq('Đổi sang microfarad',chain('C<sub>µF</sub>',frac('C<sub>nF</sub>','1000'),frac(fmt(pf/1000,9),'1000'),fmt(pf/1e6,10)+' µF'))
}
function capacitorAnalysis(s,printing=false){
 const u=unpackCap(s),n=qty(rec,s+'n','µF','F'),m=qty(rec,s+'m','µF','F')
 const c=n==null?capValue(s):n*1e6,measured=m==null?null:m*1e6
 const d=rec[s+'tol']?.trim()?parseN(rec[s+'tol']):u.tol
 let html=''
 if(u.unknown)html+=warn('Trang 12 ghi trực tiếp 470 pF. Mã ba chữ số 470 lại cho 47 pF. Hãy xác nhận quy ước ghi rồi chọn cách đọc trước khi dùng.')
 else if(u.code&&u.pf==null)html+=warn('Nhập 3 chữ số, có thể kèm J, K hoặc M. Với giá trị ghi trực tiếp theo µF, dùng ô điện dung trên thân.')
 else if(u.code)html+=u.direct?eq('Ghi trực tiếp',chain('C<sub>µF</sub>',frac('C<sub>pF</sub>','10⁶'),frac(fmt(u.pf),'10⁶'),fmt(capValue(s),9)+' µF')+'<span class="hint"> ('+fmt(u.pf)+' pF)</span>'):codeForm(u.main,u.exp,u.pf)
 if(n!=null&&u.pf!=null&&Math.abs(n*1e12-u.pf)>1e-6)html+=warn('Hai giá trị khác nhau. Bảng đang lấy điện dung nhập trực tiếp. Kiểm tra lại mã và đơn vị.')
 if(measured!=null&&c>0)html+=deviation('Sai lệch điện dung · cùng đơn vị µF','C',measured,c)
 if(c>0&&d!=null&&d<=100){
  html+=tolerancesEq('C',c,d,'µF')
  if(measured!=null)html+=warn((errorPct(measured,c)<=d+1e-8?'Trong':'Ngoài')+' khoảng dung sai về điện dung. Cần xét độ chính xác của máy và các phép thử khác trước khi đánh dấu tốt hoặc hư.')
 }
 if(d>100)html+=warn('Kiểm tra lại dung sai đối xứng từ 0 đến 100%.')
 if((rec[s+'m']||'').trim().toUpperCase()==='OL')html+=warn('OL · Nhấc que, kiểm tra tiếp xúc và giới hạn thang. Chưa đủ để kết luận tụ hư.')
 return html||(!printing?warn('Nhập trị số trên tụ hoặc mã tụ. Thêm số đo DMM để tính sai lệch. Ô Giá trị trong bảng dùng trị số đọc trên thân.'):'')
}
function compareR(o){
 const {n,m,tol,err}=o
 if(!n||m===null)return warn('Nhập giá trị đọc lớn hơn 0 và số đo DMM để tính sai số. Nếu máy báo OL, hãy thử lại thang đo và tiếp xúc.')
 return deviation('Sai số tương đối · cùng đơn vị Ω','R',m,n)+(tol===null?'':tol>100?warn('Kiểm tra dung sai từ 0 đến 100%.'):tolerancesEq('R',n,tol,'Ω')+'<p class="hint">'+(Math.abs(err-tol)<1e-7?'Ngay biên dung sai.':err<tol?'Nằm trong khoảng.':'Ngoài khoảng. Kiểm tra lại mã màu và cách đặt que.')+' Sát biên cần xét độ chính xác của máy.</p>')
}
function scopeEq(o){
 const {x,y,sv,st,probe,T,V,f}=o
 return eq('Điện áp đỉnh–đỉnh · ô dọc × V/ô × hệ số đầu dò',chain('Vₚₚ',mlDo('Nᵧ')+' × Sᵥ × k',mlDo(fmt(y))+' × '+fmt(sv)+' × '+probe,fmt(V)+' V'))+
 eq('Chu kỳ · ô ngang × ms/ô',chain('T',mlDo('Nₓ')+' × Sₜ',mlDo(fmt(x))+' × '+fmt(st==null?null:st*1000,9),fmt(T?T*1000:null,9)+' ms'))+
 eq('Tần số · đổi T sang giây',chain('f',frac('1',mlDo('T')),frac('1',T?mlDo(mlSecond(T)):'—'),fmt(f,3)+' Hz'))
}
function divEq(z){
 const {U,r,s,theory,load,vom,dmm,ana}=z
 return eq('Không tải · đổi R về Ω',chain('U₀','U<sub>in</sub> × '+frac('R₂','R₁ + R₂'),fmt(U)+' × '+frac(fmt(s),fmt(r)+' + '+fmt(s)),fmt(theory)+' V'))+
 [[load,dmm,'DMM'],[vom,ana,'VOM']].map(([m,v,label])=>eq('Mắc '+label+' song song R₂ · Rₘ là trở vào của máy',chain('U<sub>ra</sub>',frac('U<sub>in</sub>','1 + '+frac('R₁','R₂')+' + '+frac('R₁','Rₘ')),frac(fmt(U),'1 + '+frac(fmt(r),fmt(s))+' + '+frac(fmt(r),fmt(m))),fmt(v)+' V'))).join('')
}
function bandForm(v){return eq('D là số ghép từ các vòng đầu, k là hệ số nhân',chain('R','D × k',v.v+' × '+fmt(v.k)+' Ω',ohmLabel(v.n)+' ±'+fmt(v.t)+'%'))}


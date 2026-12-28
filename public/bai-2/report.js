'use strict'
const DB='machlab.bai2.1'
const emptyPoint=(type='p')=>({type,x:'',y:''})
const blank2=()=>({version:'machlab-bai-2',name:'',student:'',group:'',date:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),general:'',data:parts.map((p,j)=>({r:'1',rUnit:'kΩ',sx:'',sy:'',ux:'V',uy:'V',kx:'1',ky:'1',ix:false,iy:false,note:'',code:'',points:[emptyPoint('g'),...(j===2?[emptyPoint('z')]:[]),emptyPoint(),emptyPoint()]}))})
function validate(d){
 if(d?.version!=='machlab-bai-2'||!Array.isArray(d.data)||d.data.length!==3)throw Error()
 const out=blank2()
 function read(a,b){
  for(let k of Object.keys(a)){
   if(Array.isArray(a[k]))continue
   if(typeof a[k]!==typeof b?.[k]||typeof b[k]==='string'&&b[k].length>3000)throw Error()
   a[k]=b[k]
  }
 }
 read(out,d)
 out.data.forEach((v,i)=>{
  const q=d.data[i];read(v,q)
  if(!['Ω','kΩ'].includes(v.rUnit)||![v.kx,v.ky].every(k=>['1','10'].includes(k))||![v.ux,v.uy].every(k=>['V','mV'].includes(k)))throw Error()
  if(!Array.isArray(q.points)||q.points.length<1||q.points.length>80)throw Error()
  v.points=q.points.map((a,j)=>{let o=emptyPoint();read(o,a);if(o.type!==(j===0?'g':j===1&&i===2?'z':'p'))throw Error();return o})
 })
 return out
}
let rec=blank2(),blocked=false,focusRow=0
try{const cache=localStorage.getItem(DB);if(cache)rec=validate(JSON.parse(cache))}catch{blocked=true}
function save(){
 try{if(blocked)throw Error();localStorage.setItem(DB,JSON.stringify(rec));if($('#saved'))$('#saved').textContent='Đã lưu trên máy'}
 catch{if($('#saved'))$('#saved').textContent='Lưu JSON trước khi đóng';msg('Chưa thể lưu tự động. Hãy tải bản JSON trong Dữ liệu.')}
}
const section=()=>rec.data[id]
const pointName=t=>({g:'Gối thuận Vγ',z:'Gối ngược VZ',p:'Điểm'})[t]
const dsLink=(u,t)=>'<a href="https://www.vishay.com/docs/'+u+'" target="_blank" rel="noopener">'+t+' ↗</a>'
const facts=[
 '<b>1N4007 · '+dsLink('88503/1n4001.pdf','Vishay')+'</b><p>I<sub>F(AV)</sub> = 1 A là dòng chỉnh lưu trung bình tối đa theo điều kiện hãng. I<sub>FSM</sub> = 30 A cho xung không lặp nửa sin 8,3 ms, không dùng làm dòng đỉnh lặp. V<sub>RRM</sub> = 1.000 V là điện áp ngược đỉnh lặp cho phép. Hãng không cho V<sub>BR</sub> chính xác trong bảng này. Không thử đánh thủng trên bộ thí nghiệm.</p><p>V<sub>F</sub> tối đa 1,1 V tại 1 A. V<sub>γ</sub> là gối đọc từ đồ thị, thường ước lượng khoảng 0,6–0,7 V với diode silic. Dòng và nhiệt độ làm thay đổi giá trị.</p>',
 '<b>LED đỏ · ví dụ '+dsLink('83012/tlhg540.pdf','Vishay TLHR5400')+'</b><p>Phát sáng khi dẫn thuận. Giới hạn dòng bằng R và bảo vệ chiều ngược bằng D1. Mẫu này có V<sub>F</sub> điển hình 2 V, tối đa 3 V tại 20 mA. Dòng DC tối đa 30 mA khi nhiệt độ môi trường ≤ 65 °C, điện áp ngược tối đa 6 V. Xem thêm công suất, nhiệt độ và màu của đúng mã LED trên kit.</p>',
 '<b>Zener 4V7 · ví dụ '+dsLink('85604/bzx55.pdf','Vishay BZX55C4V7')+'</b><p>Dẫn thuận như diode silic. Ở nhánh ngược, dòng tăng nhanh khi tới vùng ổn áp. Mẫu này có V<sub>Z</sub> = 4,4–5,0 V tại I<sub>ZT</sub> = 5 mA, danh định 4,7 V. Công suất tối đa 500 mW ở nhiệt độ chân 25 °C, chiều dài chân 4 mm. Phải giảm theo nhiệt độ. Kiểm tra dòng thử, công suất, dung sai và mã thực tế.</p>'
]
function theory(i){
 return '<p>'+(i===2?'K ở VA, A ở 0~.':'A ở VA, K ở 0~.')+' CH1 đo điện thế tại 0~ trừ VA. CH2 đo sụt áp trên điện trở theo chiều từ R₁ sang R₂. Từ định luật Ohm, chia sụt áp này cho R để tìm dòng. Quy ước dòng dương từ A sang K.</p>'+
 eq('Điện áp diode','V<sub>D</sub>',(i===2?'':'−')+'U<sub>CH1</sub>')+eq('Dòng diode','I<sub>D</sub>',frac((i===2?'−':'')+'U<sub>CH2</sub>','R'))+'<p>'+(i===2?'Đọc cả gối thuận và gối ngược.':i===1?'Mũi CH2 ở sau D1.':'Mũi CH2 ở 6~.')+'</p>'
}
const input=(obj,k,l,group='',ph='')=>'<label>'+l+'<input '+(group?'data-meta':'data-lab')+'="'+k+'" maxlength="90" type="'+(k==='date'?'date':'text')+'" value="'+esc(obj[k])+'" placeholder="'+ph+'"></label>'
const note=(obj,k,l,group=false)=>'<label>'+l+'<textarea '+(group?'data-meta':'data-lab')+'="'+k+'" rows="3" maxlength="2200">'+esc(obj[k])+'</textarea></label>'
function field(o,k,unit,l,set){
 return '<label>'+l+'<span class="field"><input data-lab="'+k+'" maxlength="16" inputmode="decimal" value="'+esc(o[k])+'" placeholder="Chưa nhập"><select data-lab="'+unit+'" aria-label="Đơn vị '+l+'">'+opt(set,o[unit])+'</select></span></label>'
}
function readPt(i,d,p){
 const factor=k=>num(d['s'+k])*(d['u'+k]==='mV'?.001:1),r=res(d),sx=factor('x'),sy=factor('y')
 const x=num(p.x,true),y=num(p.y,true),ux=x!==null&&sx>0?x*sx*Number(d.kx)*(d.ix?-1:1):null,uy=y!==null&&sy>0?y*sy*Number(d.ky)*(d.iy?-1:1):null
 const vd=ux==null?null:sig(parts[i])*ux,amp=uy==null||!r?null:-sig(parts[i])*uy*1000/r
 const wrong=(p.type==='g'&&vd!==null&&vd<=0)||(p.type==='z'&&vd!==null&&vd>=0)
 const opposite=vd!=null&&amp!=null&&amp*vd<0
 const knee=wrong||vd===null||p.type==='p'?null:Math.abs(vd)
 return {x,y,ux,uy,vd,amp,r,sx,sy,wrong,knee,opposite,type:p.type}
}
function calculation(i,d,j){
 const row=d.points[j],q=readPt(i,d,row)
 const a=sig(parts[i])
 let s=''
 if((row.x.trim()&&q.x===null)||(row.y.trim()&&q.y===null))s+=hint('Số ô chưa hợp lệ. Nhập số có dấu, ví dụ −1,3.','warn')
 if(!q.r||!q.sx||!q.sy)s+=hint('Nhập R và hai thang dương. Máy đã bù đầu dò thì chọn ×1. Ô trống sẽ không được xem là số 0.')
 if(q.wrong||q.opposite)s+=hint('Dấu chưa khớp với chiều diode hoặc loại gối. Kiểm tra hướng đếm ô, công tắc đảo dấu và điểm kẹp.','warn')
 if(Math.abs(q.x)>5||Math.abs(q.y)>4)s+=hint('Điểm ngoài lưới 10 × 8 khi đặt tâm giữa. Kiểm tra cách đếm ô.','warn')
 for(const [k,l,v,vv] of [['x','1',q.x,q.ux],['y','2',q.y,q.uy]]){
  const m=d['i'+k]?'−':'',axis=k.toUpperCase(),scale=q['s'+k]
  s+=eq('CH'+l+' · '+axis+' sau khi khôi phục dấu, thang tính bằng V/ô','U<sub>CH'+l+'</sub>',m+mlDo('N<sub>'+axis+'</sub>')+' × S<sub>'+axis+'</sub> × k<sub>'+axis+'</sub>',m+'('+mlDo(fmt(v))+') × '+fmt(scale||null,7)+' × '+d['k'+k],fmt(vv,6)+' V')
 }
 s+=eq('Điện áp A so với K','V<sub>D</sub>',(a<0?'−':'')+mlDo('U<sub>CH1</sub>'),(a<0?'−':'')+'('+mlDo(fmt(q.ux,6))+')',fmt(q.vd,6)+' V')
 s+=eq('Dòng qua diode · R đổi sang kΩ','I<sub>D</sub>',frac((a>0?'−':'')+mlDo('U<sub>CH2</sub>'),'R'),frac((a>0?'−':'')+'('+mlDo(fmt(q.uy,6))+') V',fmt(q.r?q.r/1000:null,7)+' kΩ'),fmt(q.amp,6)+' mA')
 if(q.type!=='p'&&q.knee!=null)s+=eq('Ghi nhận từ gối đã chọn',q.type==='g'?'Vγ':'V<sub>Z</sub>','|'+mlDo('V<sub>D</sub>')+'|','|'+mlDo(fmt(q.vd,6))+'|',fmt(q.knee,6)+' V')
 if(q.amp!=null&&q.vd!==null)s+=eq('Công suất tại điểm đo','P<sub>D</sub>',mlDo('V<sub>D</sub>')+' × '+mlDo('I<sub>D</sub>'),'('+mlDo(fmt(q.vd))+') × ('+mlDo(fmt(q.amp))+')',fmt(q.vd*q.amp,6)+' mW')
 return s
}
function figure(i,d,iv=false){
 const pts=d.points.map(p=>readPt(i,d,p)).map(q=>[iv?q.vd:q.x,iv?q.amp:q.y,q.type]).filter(([x,y])=>x!==null&&y!==null)
 const step=(j,n)=>{let t=Math.max(.000001,...pts.map(p=>Math.abs(p[j])))/n;if(!pts.some(p=>p[j]))return 1
 const order=10**Math.floor(Math.log10(t));return [1,2,2.5,5,10].find(v=>v>=t/order)*order||10*order}
 const sx=iv?step(0,5):1,sy=iv?step(1,4):1
 const pos=([x,y])=>[322+x*48/sx,229-y*48/sy]
 const text=(x,y,t,a='middle',c='#456176',z=15)=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" fill="'+c+'" text-anchor="'+a+'">'+esc(t)+'</text>'
 let g='<rect width="644" height="471" fill="#f7fafc" rx="12"/>'
 for(let j=-5;j<=5;j++){
  let x=322+j*48
  g+='<path d="M'+x+' 37V421" stroke="'+(j?'#cbdbe3':'#54768b')+'"/>'+text(x,442,fmt(j*sx))
 }
 for(let j=-4;j<=4;j++){
  let y=229-j*48
  g+='<path d="M82 '+y+'H562" stroke="'+(j?'#cbdbe3':'#54768b')+'"/>'+text(72,y+5,fmt(j*sy),'end')
 }
 g+=divisions(322,229,48,48,10,8,'#587486')
 g+=text(82,24,iv?'Iᴅ (mA)':'CH2 · Y (ô)','start')+text(563,24,iv?'Vᴅ (V)':'CH1 · X (ô)','end')
 const valid=pts.filter(([x,y])=>Math.abs(x)<=5*sx+1e-9&&Math.abs(y)<=4*sy+1e-9)
 if(valid.length){
  const sorted=valid.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  g+='<polyline points="'+sorted.map(q=>pos(q).join(',')).join(' ')+'" fill="none" stroke="#00846e" stroke-linejoin="round" stroke-width="2.4"/>'
  for(const q of valid){
   const [x,y]=pos(q),isK=q[2]!=='p'
   g+='<circle cx="'+x+'" cy="'+y+'" r="'+(isK?6:4)+'" fill="'+(isK?'#d06615':'#00846e')+'" stroke="white" stroke-width="1.5"/>'
   if(isK)g+=text(x+(x>322?-11:11),y+(y<70?22:-10),q[2]==='z'?'Vz':'Vγ',x>322?'end':'start','#ae5115',17)
  }
 }else g+=text(322,154,iv?'Chờ số ô, thang đo và R':'Nhập số ô hoặc chọn điểm trên lưới','middle','#596e80',18)
 g+=text(322,464,valid.length+' điểm · '+(valid.length<pts.length?'có điểm ngoài lưới':valid.length>1?'nối điểm đo để tham khảo':'chưa đủ để nối đường'),'middle','#586f7d',13)
 return '<div class="plot">'+svg(644,471,g,iv?'Đặc tuyến dòng điện theo điện áp':'Vệt quan sát trên máy theo ô')+'</div>'
}
function compare(i,d){
 const rows=d.points.map(p=>readPt(i,d,p)),g=rows[0],z=rows.find(q=>q.type==='z')
 let s='<p><b>Vγ = '+fmt(g.knee,6)+' V'+(z?' &nbsp; · &nbsp; VZ = '+fmt(z.knee,6)+' V':'')+'</b></p>'
 if(g.knee==null||z&&z.knee==null)s+=hint('Hoàn thành số ô ngang của từng gối và kiểm tra dấu để ghi nhận.')
 if(i===0&&g.knee!=null){
  s+='<p>Gối thuận đọc được ở '+fmt(g.knee)+' V'+(g.amp==null?' (chưa có dòng tương ứng)':', dòng '+fmt(g.amp)+' mA')+'. Datasheet nêu V<sub>F</sub> tối đa 1,1 V tại 1 A. Hai điều kiện khác nhau nên không tính sai số phần trăm giữa hai giá trị. Mạch này không kiểm tra được dòng xung, dòng định mức hay đánh thủng ngược.</p>'
 }
 if(i===1&&g.knee!=null)s+='<p>LED bắt đầu dẫn rõ ở '+fmt(g.knee)+' V. So sánh V<sub>F</sub> theo đúng màu, mã và dòng. Vγ ở gối không đồng nhất với V<sub>F</sub> tại 20 mA.</p>'
 if(z&&z.knee!=null)s+=eq('Độ lệch của gối so với mốc 4V7 · chỉ tham khảo','δ',frac('|'+mlDo('V<sub>Z</sub>')+' − V₀|','V₀')+' × 100%',frac('|'+mlDo(fmt(z.knee,6))+' − 4,7|','4,7')+' × 100%',fmt(Math.abs(z.knee-4.7)/4.7*100,3)+'%')+'<p>Để đối chiếu giới hạn của hãng, cần đúng mã, dòng thử và nhiệt độ. Điểm gối do người đo chọn.</p>'
 if(rows.some(q=>q.opposite||q.wrong))s+=hint('Có điểm sai dấu. Kiểm tra lại trước khi chép.','warn')
 return s
}
function measureTable(i,d){
 return '<div class="scroll"><table><thead><tr><th>Điểm</th><th>X (ô)</th><th>Y (ô)</th><th>CH1 (V)</th><th>CH2 (V)</th><th>Vᴅ (V)</th><th>Iᴅ (mA)</th></tr></thead><tbody>'+d.points.map((p,j)=>{
 const q=readPt(i,d,p)
 return '<tr><th>'+pointName(p.type)+(p.type==='p'?' '+(j+1):'')+'</th>'+[q.x,q.y,q.ux,q.uy,q.vd,q.amp].map(x=>'<td>'+fmt(x,6)+'</td>').join('')+'</tr>'
 }).join('')+'</tbody></table></div>'
}

'use strict'
function report(){
 focusRow=0
 const d=section(),fig=part.fig+1
 function ch(k,name){
  return '<div class="channel">'+field(d,'s'+k,'u'+k,name+' · Volt/div',['V','mV'])+'<label>Hệ số đầu dò<select data-lab="k'+k+'">'+opt(pairOpts,d['k'+k])+'</select></label><label class="check"><input type="checkbox" data-lab="i'+k+'" '+(d['i'+k]?'checked':'')+'>Máy đã đảo '+k.toUpperCase()+'</label></div>'
 }
 $('#work').innerHTML='<div class="report">'+box('Phiếu thực hành <span class="counter" id="saved">'+(blocked?'Lưu JSON để giữ số':'Lưu trên máy')+'</span>','<div class="form student">'+input(rec,'name','Họ tên',1)+input(rec,'student','MSSV',1)+input(rec,'group','Nhóm',1)+input(rec,'date','Ngày đo',1)+'</div><div id="progress"></div>')+
 '<details class="box"><summary>Chuẩn bị · tra datasheet và đọc dấu</summary>'+theory(id)+facts[id]+'<p>Đối chiếu mã linh kiện của lớp trước khi dùng thông số ví dụ. Khi in, cả ba phần chuẩn bị sẽ có trong báo cáo.</p></details>'+
 '<div class="pair"><div>'+box('1. Ghi thông số đo',(d.note.includes('Có số mô phỏng')?trialTag:'')+'<div class="form">'+field(d,'r','rUnit','R · theo đề hoặc đã đo',['Ω','kΩ'])+input(d,'code','Mã trên linh kiện','','Ghi theo vỏ')+'</div><div class="form">'+ch('x','CH1 · X')+ch('y','CH2 · Y')+'</div>'+hint('R ban đầu theo đề 1 kΩ. Dùng cùng một thang cho mọi điểm của mỗi kênh trong hình này. Chỉ đánh dấu đảo khi trục thật sự đổi dấu.'))+
 box('2. Đếm ô từ gốc','<p class="muted">Gối là vùng đường cong bắt đầu đổi hướng rõ. Chọn hàng gối rồi nhập tọa độ hoặc bấm lên lưới X–Y. Sang trái và xuống dưới ghi số âm. Ghi thêm vài điểm trước và sau gối.</p><div id="entryRows"></div><div class="actions">'+btn('more','+ Thêm điểm','pale')+btn('erase','Xóa số ở hàng chọn','text')+'</div>')+'</div>'+
 '<div>'+box('Hình 2-'+fig+' · Vệt X–Y trên phiếu','<div id="xy"></div><div id="summaryReal"></div>')+box('3. Thay số tại điểm đã chọn','<div id="math"></div>')+'</div></div>'+
 box('4. Bảng kết quả · '+part.name,'<div id="finished"></div><div class="pair"><div><h3>Đặc tuyến I–V quy đổi</h3><div id="iv"></div></div><div><h3>Ghi nhận và so sánh</h3><div id="comments"></div>'+note(d,'note','Nhận xét của bạn về '+part.short)+'</div></div>')+
 box('Kết luận Bài 2',note(rec,'general','So sánh ba đặc tuyến và thông số 1N4007 với datasheet',true)+'<div class="actions foot">'+btn('copy','Sao chép bảng')+btn('csv','Xuất CSV')+btn('printAll','In toàn bộ / PDF','main')+'</div>')+'</div>'
 for(const el of all('[data-lab],[data-meta]')){
  el.addEventListener(el.tagName==='SELECT'||el.type==='checkbox'?'change':'input',()=>{
   const o=el.dataset.meta?rec:d,k=el.dataset.meta||el.dataset.lab
   if(['rUnit','ux','uy'].includes(k)){
    const key=k==='rUnit'?'r':'s'+k[1],f={kΩ:1000,'Ω':1,mV:.001,V:1},n=num(d[key])
    if(n!=null)d[key]=$('[data-lab="'+key+'"]').value=fmt(n*f[d[k]]/f[el.value],9)
   }
   o[k]=el.type==='checkbox'?el.checked:el.value
   save();if(o===d&&k!=='note'&&k!=='code')updateReal()
  })
 }
 $('#more').onclick=()=>{if(d.points.length>=80)return msg('Tối đa 80 điểm trên một hình.');focusRow=d.points.push(emptyPoint())-1;save();drawRows();$('[data-pt="'+focusRow+'x"]').focus()}
 $('#erase').onclick=()=>{d.points[focusRow]=emptyPoint(d.points[focusRow].type);save();drawRows()}
 $('#xy').onclick=e=>{
  const el=$('#xy svg'),m=el.getScreenCTM()
  if(!m)return
  const v=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())
  const X=(v.x-322)/48,Y=(229-v.y)/48
  if(Math.abs(X)>5.03||Math.abs(Y)>4.03)return
  const q=d.points[focusRow]
  if((q.x||q.y)&&!confirm('Thay số của hàng đang chọn bằng tọa độ vừa bấm?'))return
  q.x=fmt(X,1);q.y=fmt(Y,1);save();drawRows()
 }
 $('#print').onclick=$('#printAll').onclick=()=>{preparePrint();window.print()}
 $('#copy').onclick=async()=>{
  const text=part.name+' · Hình 2-'+fig+'\n'+$('#finished table').innerText+'\n'+$('#comments').innerText+'\n'+d.note
  try{await navigator.clipboard.writeText(text);msg('Đã sao chép bảng và nhận xét')}
  catch{const e=$('#popup');e.innerHTML='<p>Chọn và sao chép</p><textarea rows="9">'+esc(text)+'</textarea>'+btn('dismiss','Đóng');$('#dismiss').onclick=()=>e.close();e.showModal();$('#popup textarea').select()}
 }
 $('#csv').onclick=toCsv
 drawRows()
}
function drawRows(){
 const d=section()
 $('#entryRows').innerHTML='<div class="point labels"><span>Chọn hàng</span><span>X · ô ngang</span><span>Y · ô dọc</span></div>'+d.points.map((q,j)=>'<div class="point '+(j===focusRow?'picked':'')+'"><button data-row="'+j+'">'+(q.type==='p'?'Điểm '+(j+1):pointName(q.type))+'</button>'+['x','y'].map(k=>'<input data-pt="'+j+k+'" aria-label="Hàng '+(j+1)+' · '+k+'" type="text" placeholder="± ô" maxlength="16" value="'+esc(q[k])+'">').join('')+(q.type==='p'?'<button class="text" aria-label="Bỏ hàng '+(j+1)+'" data-remove="'+j+'">×</button>':'')+'</div>').join('')
 function choose(i){
  focusRow=i;all('#entryRows .point:not(.labels)').forEach((el,j)=>el.classList.toggle('picked',i===j));updateReal()
 }
 all('[data-row]').forEach(b=>b.onclick=()=>choose(+b.dataset.row))
 all('[data-remove]').forEach(b=>b.onclick=()=>{
  const j=+b.dataset.remove,q=d.points[j]
  if((q.x||q.y)&&!confirm('Bỏ điểm đo này?'))return
  d.points.splice(j,1);focusRow=Math.min(focusRow,d.points.length-1);save();drawRows()
 })
 all('[data-pt]').forEach(el=>{
  const j=Number(el.dataset.pt.slice(0,-1)),k=el.dataset.pt.slice(-1)
  el.onfocus=()=>choose(j)
  el.oninput=()=>{d.points[j][k]=el.value;save();updateReal()}
 })
 updateReal()
}
function updateReal(){
 const d=section(),q=d.points[focusRow]
 $('#xy').innerHTML=figure(id,d)
 $('#iv').innerHTML=figure(id,d,true)
 $('#math').innerHTML='<b>'+esc(q.type==='p'?'Điểm '+(focusRow+1):pointName(q.type))+'</b>'+calculation(id,d,focusRow)
 $('#summaryReal').innerHTML='<p class="muted">Lưới 10 × 8 ô của máy. Vẽ lại vệt này theo tỉ lệ trên giấy. Màu cam đánh dấu gối. Chỉ các điểm có đủ X, Y mới hiện lên.</p>'
 $('#finished').innerHTML=measureTable(id,d)
 $('#comments').innerHTML=compare(id,d)
 $('#progress').innerHTML=parts.map((p,i)=>{const a=rec.data[i],read=a.points.map(v=>readPt(i,a,v))
 const done=read.filter(v=>v.type!=='p'&&v.knee!==null).length
 return '<a href="#so/'+i+'">'+p.short+' · '+done+'/'+(i===2?2:1)+' gối · '+read.filter(v=>v.vd!==null&&v.amp!==null).length+' điểm đủ số</a>'}).join('')
}
function preparePrint(){
 let h='<h1>Bài 2 · Đặc tuyến của diode</h1><p>'+['Họ tên','MSSV','Nhóm','Ngày'].map((k,j)=>k+' &nbsp; '+esc(rec[['name','student','group','date'][j]]||'..................')).join(' &nbsp; ')+'</p><h2>I. Mục tiêu</h2><p>Đọc thông số giới hạn và đo đặc tuyến của diode chỉnh lưu, LED đỏ và Zener bằng dao động ký ở chế độ X–Y.</p><h2>II. Chuẩn bị</h2>'+facts.join('')+'<p>Các mã LED và Zener trên là ví dụ. Đối chiếu linh kiện thực. Dấu — là ô còn thiếu. Đặt X–Y, chỉnh gốc khi hai kênh ở GND rồi chuyển DC. Đồ thị chỉ nối các điểm đã ghi.</p>'
 parts.forEach((p,i)=>{
  const d=rec.data[i],info=['x','y'].map(k=>k.toUpperCase()+' &nbsp; '+esc(d['s'+k]||'—')+' '+d['u'+k]+'/ô × '+d['k'+k]+(d['i'+k]?' (đảo)':'')).join(' &nbsp; · &nbsp; ')
  h+='<section class="sheet"><h2>III.'+(i+1)+' &nbsp; '+p.name+'</h2><p>Mã thực tế &nbsp; '+esc(d.code||'—')+' &nbsp; R = '+esc(d.r||'—')+' '+d.rUnit+' &nbsp; '+info+'</p><div class="schem"><div>'+diagram(p)+'<small>Hình 2-'+p.fig+' · Mạch theo đề</small></div><div>'+theory(i)+'</div></div><div class="pair"><div><h3>Hình 2-'+(p.fig+1)+' · X–Y theo số ô</h3>'+figure(i,d)+'</div><div><h3>Đặc tuyến quy đổi</h3>'+figure(i,d,true)+'</div></div>'+measureTable(i,d)+compare(i,d)+
  d.points.map((q,j)=>q.type==='p'||!q.x&&!q.y?'':'<div class="calc"><h3>'+pointName(q.type)+'</h3>'+calculation(i,d,j)+'</div>').join('')+'<p class="notes">'+esc(d.note)+'</p></section>'
 })
 $('#paper').innerHTML=h+'<h2>IV. Báo cáo và đối chiếu 1N4007</h2>'+compare(0,rec.data[0])+'<p class="notes">'+esc(rec.general||'...............................................................................................')+'</p><p>Nguồn · Giao_trinh_tam.pdf, trang 25–27. Vishay 88503, 83012 và 85604.</p>'
}
function download2(data,name,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function toCsv(){
 const rows=[['Mạch','Mã thực','Điểm','R (Ω)','Trục X (V/ô)','Kx','Đảo X','Trục Y (V/ô)','Ky','Đảo Y','X (ô)','Y (ô)','CH1 (V)','CH2 (V)','VD (V)','ID (mA)','Gối (V)']]
 rec.data.forEach((d,i)=>{
  for(const v of d.points){
   const q=readPt(i,d,v)
   rows.push([parts[i].name,d.code,pointName(q.type),q.r,q.sx||null,+d.kx,d.ix?'Có':'Không',q.sy||null,+d.ky,d.iy?'Có':'Không',q.x,q.y,q.ux,q.uy,q.vd,q.amp,q.knee])
  }
  rows.push(['Nhận xét',d.note])
 })
 rows.push(['Kết luận',rec.general])
 const cell=v=>{let s=typeof v==='number'?fmt(v,8):String(v??'');return '"'+(typeof v==='string'&&/^\s*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'}
 download2('\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),'Bai-2-dac-tuyen.csv','text/csv;charset=utf-8')
}
function openData(){
 const dlg=$('#popup')
 dlg.innerHTML='<div class="spread"><h2>Dữ liệu Bài 2</h2>'+btn('close','Đóng','text')+'</div><p>Sổ lưu riêng trên trình duyệt này. Hãy tải JSON để mang kết quả sang máy khác. Mô phỏng và số đo thật lưu riêng.</p><div class="actions foot">'+btn('backup','Tải JSON','main')+btn('restoreData','Mở JSON')+btn('exportCSV','Xuất CSV')+'</div><input type="file" accept=".json" id="upload" hidden><p id="valid"></p>'
 $('#close').onclick=()=>dlg.close()
 $('#backup').onclick=()=>download2(JSON.stringify(rec,null,2),'MachLab-Bai-2.json','application/json')
 $('#exportCSV').onclick=toCsv
 $('#restoreData').onclick=()=>$('#upload').click()
 $('#upload').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f)return
   if(f.size>1000000)throw Error()
   const data=validate(JSON.parse(await f.text()))
   if(!confirm('Thay dữ liệu Bài 2 hiện tại bằng nội dung trong tệp đã chọn?'))return
   rec=data;blocked=false;save();dlg.close();route()
  }catch{$('#valid').textContent='Tệp không hợp lệ. Hãy chọn JSON xuất từ MạchLab Bài 2.'}
 }
 dlg.showModal()
}
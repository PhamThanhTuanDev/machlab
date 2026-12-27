'use strict';
const vrev={1:'5953a63a',2:'a447555f',3:'df044476',4:'59f2d853'}
const episodes=[
 ['Đồng hồ số và máy hiện sóng','Đo R301, đọc tín hiệu CAL','board0',437.76,[[0,'Nhận diện điện trở'],[3,'Chuẩn bị DE-241'],[8,'Đo R301 trên bộ thí nghiệm'],[10,'Đọc vòng màu và sai số'],[13,'Nối đầu dò Pintek'],[16,'Chỉnh máy hiện sóng'],[19,'Đọc và vẽ tín hiệu'],[22,'Lỗi hay gặp và tự kiểm tra']]],
 ['Điện trở 4 và 5 vòng màu','Đọc màu, đo và tính sai số','bands',429.40,[[0,'Đếm vòng và nhận diện'],[3,'Đọc 4 vòng'],[8,'Đo 100 kΩ bằng DE-241'],[14,'Đọc 5 vòng'],[18,'Đo 2,2 kΩ'],[20,'Lỗi hay gặp'],[22,'Ghi bảng và tự kiểm tra']]],
 ['Đo biến trở ba chân','Xác định con chạy, đo ba cặp','pot',436.32,[[0,'Đánh số ba chân'],[3,'Quan sát con chạy'],[5,'Chuẩn bị DE-241'],[9,'Đo 1–3'],[11,'Đo 1–2'],[15,'Đo 2–3'],[18,'Kiểm tra biến trở'],[22,'Điền Bảng 1-2 và tự kiểm tra']]],
 ['Tụ điện và Bảng 1-3','Đọc mã, xác định cực và đo điện dung','cap',435.60,[[0,'Nhận diện và tìm cực'],[5,'Đọc mã, vòng màu và dung sai'],[10,'An toàn trước khi đo'],[12,'Đo tụ gốm bằng DE-241'],[15,'Đo tụ hóa và tính sai lệch'],[18,'Xử lý OL'],[19,'Thử sơ bộ bằng đồng hồ kim'],[21,'Điền Bảng 1-3 và tự kiểm tra']]]
]
const faq=[
 ['Vì sao phải ngắt nguồn khi đo Ω?','DMM tự đưa dòng thử qua linh kiện. Nguồn ngoài làm sai số đo và có thể làm hỏng máy. Ngắt nguồn, xác nhận hết điện và cách ly linh kiện trước khi đo.'],
 ['Tại sao chạm hai điểm trên bo lại thấy gần 0 Ω?','Các chân trong cùng cụm 2 × 2 của R301 nối chung một điểm. Đặt que sang hai cụm ở hai đầu điện trở, kiểm tra xem còn dây ngoài mắc song song hay không.'],
 ['OL có nghĩa là linh kiện hỏng không?','OL có thể do hở que, tiếp xúc kém hoặc vượt thang. Nhấc que, xem màn hình còn chữ AUTO RANGE không, rồi kiểm tra dây và điểm đo. Khi đo diode, OL ở chiều ngược có thể hoàn toàn bình thường.'],
 ['Đặt kẹp đen của đầu dò ở đâu?','Trong bài CAL, kẹp vào GND tương ứng trên máy, đầu dò vào CAL. Với mạch khác, kiểm tra mốc nối đất của máy và sơ đồ với giảng viên trước. Không kẹp mass vào điểm tùy ý.'],
 ['Đọc 4 vòng màu và 5 vòng màu khác nhau thế nào?','Đưa vòng dung sai về cuối, thường có khoảng cách lớn hơn. Lấy hai chữ số với 4 vòng, ba chữ số với 5 vòng. Nhân theo vòng kế cuối rồi đọc dung sai ở vòng cuối.'],
 ['Sai số 1,3% và dung sai 5% khác nhau ở đâu?','Sai số ở đây là phần trăm lệch giữa số đo và giá trị danh định. Dung sai là khoảng được phép theo linh kiện. Cần xét thêm độ chính xác của DMM nếu sát giới hạn.'],
 ['Làm sao tìm con chạy của biến trở lạ?','Thử xoay khi đo từng cặp. Cặp có điện trở gần như không đổi và phù hợp giá trị ghi trên thân thường là hai biên. Chân còn lại nối con chạy.'],
 ['Bảng 1-2 ghi số của cặp nào?','Ghi R₁₃ đo giữa hai chân biên. Khi kiểm tra, R₁₂ + R₂₃ xấp xỉ R₁₃ ở cùng một góc. Thử cả hành trình trước khi kết luận tốt hoặc hư.'],
 ['Vì sao dùng hai loại đồng hồ lại có sai số khác nhau?','Vôn kế mắc song song làm thay đổi điện trở tương đương. Khi trở vào của đồng hồ rất lớn so với trở kháng nguồn tại điểm đo, ảnh hưởng giảm. So sánh sai số từng máy bằng số đo thực.'],
 ['Đặt máy phát cho Hình 1-30 như thế nào?','Theo trang 24, biên độ đỉnh là 4 V, điện áp đỉnh–đỉnh 8 V, tần số góc 2000π rad/s. Chia cho 2π được 1 kHz, tương đương chu kỳ 1 ms. Dùng sóng sin, offset 0 V và kiểm tra điện áp thực trên tải.'],
 ['Dấu trừ trên tụ nhôm chỉ chân nào?','Với tụ nhôm phân cực trong tập này, chân ở phía sọc có dấu trừ là chân âm. Không áp dụng quy tắc sọc này cho mọi loại tụ.'],
 ['Tụ ghi 104K thì đọc thế nào?',mlMathSymbols('10 × 10⁴ pF = 100 000 pF = 100 nF = 0,1 µF')+'. K chỉ dung sai ±10%.'],
 ['Đo qua hai dây hay cắm vào Cx?','Đồng hồ DER EE DE-241 ở lớp đo tụ qua hai dây: đen vào COM, đỏ vào VΩ, xoay về nấc tụ điện. Máy khác có ổ Cx thì cắm theo dấu trên ổ. Trước khi đo phải tách tụ khỏi mạch, xả qua điện trở và kiểm tra điện áp dư.'],
 ['Giá trị nào ghi vào Bảng 1-3?','Giá trị đọc trên thân tụ hoặc giải từ mã. Số đo DMM dùng để đối chiếu. Đánh một ô tình trạng sau khi đã kiểm tra đủ.'],
 ['Sao cuộn dây đo được Ω mà bảng ghi µH?','Ω là điện trở của dây quấn. µH là độ tự cảm, đọc từ mã hoặc máy đo L. Một số Ω thấp không loại trừ chập vòng.'],
 ['Vì sao không mắc ampe kế ngang hai cực nguồn?','Ở thang dòng, đường qua máy có điện trở nhỏ. Mắc song song có thể gây ngắn mạch. Tắt nguồn, ngắt đường dòng và chèn máy nối tiếp với tải.'],
 ['Cầu diode cần bao nhiêu lần thử?','Bốn nhánh, mỗi nhánh thử thuận và ngược. Tổng cộng tám số đọc, ghi kết luận theo bốn hàng.'],
 ['Tại sao LED không sáng khi thử diode?','Kiểm tra lại cực, tiếp xúc và điện áp thử tối đa của máy. Có máy không đủ áp để LED dẫn, đặc biệt với LED trắng hoặc xanh.'],
 ['Có lấy 0,7 V làm Vz của Zener 4V7 không?','4V7 là Vz danh định 4,7 V ở điều kiện thử quy định. Số khoảng 0,7 V trên thang diode thường là sụt áp thuận.'],
 ['Tìm B bằng DMM thế nào?','Đo sáu chiều. Nếu hai lần dẫn có cùng chân ở que đỏ, đó có thể là B của NPN. Que đen chung gợi ý B của PNP. Đối chiếu đúng linh kiện và chế độ diode.'],
 ['Tại sao xem elip vẫn cần chuyển về hai kênh?','Chiều cao B chia cho A cho trị tuyệt đối sin của góc. So thời điểm qua 0 cùng chiều trên hai kênh mới xác nhận được sớm và trễ.']
]
function qaBlock(start=0,end=faq.length){return '<div class="qa">'+faq.slice(start,end).map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>'}
let ep=0,route='hoc',playing=-1,held=-1,clickTime=0,tmp={}
function heading(t,actions=''){
 return '<div class="title"><div><div class="kicker"><span>Bài 1</span>Thí nghiệm Điện tử cơ bản</div><h1>'+t+'</h1></div><div class="actions">'+actions+'</div></div>'
}
function jump(i,j,t){return '<button class="link" data-jump="'+i+'-'+j+'">'+ic('play',15)+t+'</button>'}
function goVideo(j){
 const v=$('#vid')
 if(!v||!lessons[ep][j])return
 $('#poster').hidden=true;$('#stepNote').hidden=true;held=-1
 v.currentTime=lessons[ep][j][0]+.01
 v.play().catch(()=>{if(v!==$('#vid')||!v.paused||!$('#stepNote'))return;$('#stepNote').hidden=false;$('#stepNote').textContent='Nhấn phát ở khung video. Nếu video chưa tải, kiểm tra kết nối rồi thử lại.'})
 const group=$('#chap [data-step="'+j+'"]').closest('details')
 $$('#chap details').forEach(d=>d.open=d===group)
 videoTick()
}
function videoTick(){
 const v=$('#vid');if(!v)return
 const t=v.currentTime,ls=lessons[ep],j=Math.max(0,ls.findLastIndex(row=>row[0]<=t+.001))
 if(j!==playing){
  playing=j
  $$('#chap [data-step]').forEach(b=>b.classList.toggle('here',+b.dataset.step===j))
  $('#current').textContent=pad(j+1)+' / '+ls.length+'   '+ls[j][1]
  $('#back').disabled=!j;$('#forward').disabled=j===ls.length-1
 }
 if(!v.paused&&!v.seeking&&$('#pause').checked&&j<ls.length-1&&held!==j&&t>=ls[j+1][0]-.52){
  held=j;v.pause();$('#stepNote').hidden=false;$('#stepNote').textContent='Đến lượt bạn thử. '+ls[j][2]+' · '+ls[j][3]
 }
 if(t>0&&Math.abs(clickTime-t)>3){clickTime=t;prefs['e'+ep]=String(j);persist()}
}
function videoPage(i){
 ep=i>=0&&i<episodes.length?i:0
 const [title,desc,img,duration,groups]=episodes[ep],stem='Bai-1-'+pad(ep+1),sheet='Phieu-'+(ep?pad(ep+1):'Bai-1')
 const more=(window.MachLabVideos||[]).filter(v=>v.k==='1')
 const count=lessons[ep].length,cur=+prefs['e'+ep]||0
 playing=-1;held=-1;clickTime=0
 $('#main').innerHTML=heading('Làm quen thiết bị và linh kiện','<a class="btn primary" href="#lab/'+['kit','mau','vr','tu'][ep]+'">'+ic('lab',18)+'Thử mô phỏng '+ic('arrow',16)+'</a>')+
 '<div class="videos"><div class="leftcol"><section class="player card"><div class="screen"><video playsinline preload="metadata" controls id="vid" aria-label="'+title+'" src="'+stem+'.mp4'+(vrev[ep+1]?'?v='+vrev[ep+1]:'')+'"></video>'+
 '<button type="button" id="poster" data-step="0" aria-label="Phát '+title+'" style="background-image:linear-gradient(90deg,#071f2ff5 0%,#092535df 26%,#09243482 51%,#081f3220 88%), url(bai-1/media/'+img+'.webp)"><span class="onposter"><span class="vlabel">TẬP '+pad(ep+1)+'</span><strong>'+(['Đồng hồ số và<br>máy hiện sóng','Điện trở 4 và 5<br>vòng màu','Đo biến trở<br>ba chân','Đọc mã và<br>đo tụ điện'][ep])+'</strong><span class="playrow"><i>'+ic('play',22)+'</i>Phát bài giảng</span></span><span class="dur">'+time(Math.round(duration))+'</span></button></div>'+
 '<div class="transport"><div class="playing"><span class="dot"></span><strong id="current"></strong></div><div class="actions"><button class="tool" aria-label="Bước trước" title="Bước trước" id="back">'+ic('step')+'</button><button class="tool" id="again" title="Lặp lại bước" aria-label="Lặp lại bước">'+ic('repeat')+'</button><button class="tool" id="forward" title="Bước tiếp" aria-label="Bước tiếp">'+ic('step')+'</button><select id="rate" aria-label="Tốc độ">'+opt([['0.75','0,75×'],['1','1×'],['1.25','1,25×'],['1.5','1,5×']],prefs.speed||'1')+'</select></div></div><p class="callout" id="stepNote" hidden></p></section>'+
 '<section class="card detail"><div class="row"><h2>'+ic('list')+'Các bước thực hành</h2><label class="toggle"><input id="pause" type="checkbox" '+(prefs.hold==='yes'?'checked':'')+'>Dừng sau mỗi bước</label></div>'+
 (cur&&lessons[ep][cur]?'<button class="link resume" data-step="'+cur+'">Tiếp tục từ '+time(lessons[ep][cur][0])+' · '+lessons[ep][cur][1]+ic('arrow',16)+'</button>':'')+
 '<div id="chap">'+groups.map(([j,name],g)=>{
 const end=groups[g+1]?.[0]||count
 return '<details '+(!g?'open':'')+'><summary><span>'+pad(g+1)+'</span>'+name+'<small>'+time(lessons[ep][j][0])+'</small>'+ic('down',16)+'</summary>'+lessons[ep].slice(j,end).map(([t,word],z)=>'<button data-step="'+(j+z)+'"><span>'+ic('play',13)+word+'</span><time>'+time(t)+'</time></button>').join('')+'</details>'
 }).join('')+'</div></section>'+
 panel('Tự kiểm tra',qaBlock([0,4,6,10][ep],[4,6,8,14][ep]),'book')+'</div>'+
 '<aside class="sidecol"><section class="card playlist"><div class="row"><h2>Danh sách tập</h2><span class="count">' +(episodes.length+more.length)+' tập</span></div>'+
 episodes.map(([t,d,p,sec],j)=>'<a class="episode '+(ep===j?'active':'')+'" href="#hoc/'+(j+1)+'"><div class="thumb"><img src="bai-1/media/'+p+'.webp" alt=""><small>'+time(Math.round(sec))+'</small></div><div><small>TẬP '+pad(j+1)+'</small><strong>'+t+'</strong></div>'+(ep===j?ic('wave',20):ic('next',16))+'</a>').join('')+
 more.map(v=>'<a class="episode" href="index.html#video/'+v.n+'"><div class="thumb"><img src="site/video/'+pad(v.n)+'.webp" alt="" loading="lazy"><small>'+time(v.s)+'</small></div><div><small>TẬP '+pad(v.n)+'</small><strong>'+v.t+'</strong></div>'+ic('next',16)+'</a>').join('')+
 '</section><section class="card links"><h2>Phiếu bổ trợ tập '+pad(ep+1)+'</h2><div class="filelinks"><a href="'+sheet+'.pdf" target="_blank"><b>PDF</b>Phiếu in '+ic('export',16)+'</a><a href="'+sheet+'.docx" download><b>W</b>Phiếu Word '+ic('export',16)+'</a></div><a class="link" href="index.html#tai-lieu/'+[1,4,5,6][ep]+'" target="_blank">'+ic('book',17)+'Giáo trình của thầy '+ic('arrow',15)+'</a></section>'+
 '<section class="card links"><h2>Thực hành theo tập</h2>'+benches.filter(b=>b[3]===ep&&b[0]!=='chia').map(([k,t,icon])=>'<a class="shortcut" href="#lab/'+k+'">'+ic(icon)+t+ic('next',15)+'</a>').join('')+'<a class="shortcut" href="#baocao/'+([1,1,2,3][ep])+'">'+ic('file')+'Điền bảng 1-'+([1,1,2,3][ep])+ic('next',15)+'</a></section>'+
 '<a class="route" href="index.html#bai-hoc">'+ic('list',17)+'Lộ trình môn học '+ic('arrow',15)+'</a></aside></div>'
 const v=$('#vid')
 v.onseeked=()=>{if(held>=0&&v.currentTime<lessons[ep][held+1]?.[0]-1)held=-1;videoTick()}
 v.onplay=()=>{$('#poster').hidden=true;$('#stepNote').hidden=true}
 v.ontimeupdate=videoTick
 v.onended=()=>{prefs['e'+ep]='0';persist()}
 $('#rate').onchange=()=>{v.playbackRate=Number($('#rate').value);prefs.speed=$('#rate').value;persist()}
 v.onloadedmetadata=()=>{if(v===$('#vid')&&$('#rate'))v.playbackRate=Number($('#rate').value)}
 $('#pause').onchange=e=>{prefs.hold=e.target.checked?'yes':'no';persist()}
 $('#back').onclick=()=>goVideo(playing-1);$('#forward').onclick=()=>goVideo(playing+1);$('#again').onclick=()=>goVideo(playing)
 videoTick()
}
function openPopup(title,body){
 $('#inside').innerHTML='<div class="row"><h2>'+title+'</h2><button class="tool" aria-label="Đóng" data-act="close">'+ic('x')+'</button></div>'+body
 if(!$('#dialog').open)$('#dialog').showModal()
}
function fileDialog(){
 openPopup('Dữ liệu thực hành','<p class="hint">'+(canSave?'Số đo thật tự lưu trong trình duyệt trên máy này.':'Trình duyệt đang chặn lưu cục bộ.')+' Tải bản JSON sau mỗi buổi để khôi phục khi đổi máy hoặc đổi thư mục. Không có dữ liệu nào được gửi lên mạng.</p>'+
 '<button class="btn primary" data-act="save">'+ic('export')+'Tải bản lưu JSON</button><label class="btn">'+ic('import')+'Mở bản lưu<input type="file" id="jsonFile" accept=".json" hidden></label><button class="btn" data-act="csv">'+ic('grid')+'Xuất 10 bảng CSV</button><button class="btn" data-act="print">'+ic('print')+'In báo cáo / Lưu PDF</button><div class="sources"><h3>Đối chiếu giáo trình</h3><a class="link" target="_blank" href="index.html#tai-lieu">'+ic('book')+'Giáo trình tạm · Bài 1, trang 6–24</a><a class="link" href="index.html#on-thi">'+ic('file')+'10 đề ôn cuối kỳ</a><p class="hint">Phiếu bài tập, mô phỏng và lời giải có hỗ trợ của AI. Khi có khác biệt, ưu tiên tài liệu và hướng dẫn của giảng viên.</p></div><button class="btn" data-act="new">'+ic('plus')+'Bắt đầu buổi đo mới</button>')
 $('#jsonFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 if(f.size>2e6)throw Error()
 const body=JSON.parse(await f.text());if(body.version!=='machlab-1')throw Error()
 const item=safeKV(body.record)
 if(!confirm('Thay buổi đang mở bằng bản đã chọn? Hãy tải bản lưu hiện tại trước nếu cần giữ.')){e.target.value='';return}
 rec=item;persist();$('#dialog').close();show();toast('Đã mở bản lưu')
 }catch{$('#dialog').close();toast('Tệp không hợp lệ. Vui lòng chọn bản JSON của Bài 1.')}
 }
}
const quoteCSV=x=>{const a=String(x??'');return '"'+(/^[\s]*[=+@-]/.test(a)?"'":'')+a.replaceAll('"','""')+'"'}
function hasExtra(k){
 const names={dc:['dcU','dcR','dcV','dcI'],xy:['xya','xyb','xytilt'],pha:['pt','pg','ps','pl']}
 return rec['comment_'+k]||(names[k]?names[k].some(key=>rec[key]):Object.keys(rec).some(key=>key.startsWith(k==='chia'?'dv':k)&&rec[key]))
}
function asPlain(el){
  const clone=el.cloneNode(true);$$('sup',clone).forEach(f=>f.prepend('^'));$$('br',clone).forEach(f=>f.replaceWith('  '))
  $$('msqrt,msup,msub,msubsup,mfrac,mspace',clone).reverse().forEach(el=>{
   const [a,b,c]=Array.from(el.children,n=>n.textContent)
   const plain={msqrt:'√('+el.textContent+')',msup:a+'^'+b,msub:a+'_'+b,msubsup:a+'_'+b+'^'+c,mfrac:'('+a+') / ('+b+')',mspace:' '}
   el.replaceWith(plain[el.localName])
  })
  $$('.frac',clone).reverse().forEach(f=>f.replaceWith('('+f.children[0].textContent+') / ('+f.children[1].textContent+')'))
  $$('small',clone).forEach(f=>f.append('   '))
  return clone.textContent

}
function csvAll(){
 const rows=[]
 for(let n=1;n<=10;n++){
 const div={3:13,9:8,10:6}[n]
 rows.push(['Bảng 1-'+n,titles[n]],...rowsFor(n,0,div))
 if(n===3)rows.push(...rowsFor(3,13,24),...rowsFor(3,24,30))
 else if(div)rows.push(...rowsFor(n,div))
 if(n>=4&&n<=9){const notes=practiceNotes(n);if(notes.length)rows.push(['Nháp đo thực tế'],...notes)}
 if(subRows(n).length)rows.push(...subRows(n))
 if(n===4&&rec.relay)rows.push(['Quan sát',rec.relay])
 if(n===9){
  for(const code of ['C1815','D468','A1015','B562'])if(rec['pin'+code])rows.push([code,rec['pin'+code]])
  if(rec.jfet)rows.push(['Kết quả JFET',rec.jfet])
 }
 if(rec['comment_'+n])rows.push(['Nhận xét',rec['comment_'+n]])
 rows.push([])
 }
 for(const k of ['dc','chia','cal','osc','pha','xy']){
  if(!hasExtra(k))continue
  const root=document.createElement('div')
  root.innerHTML=extraResult(k)
  const formulas=$$('.equ',root).map(e=>asPlain(e))
  rows.push([actualTitle(k)],...formulas.map(v=>[v]))
  if(rec['comment_'+k])rows.push(['Nhận xét',rec['comment_'+k]])
 }
 if(rec.general)rows.push(['Kết luận',rec.general])
 return '\uFEFF'+rows.map(row=>row.map(quoteCSV).join(';')).join('\r\n')
}
function prepPrint(){
 let s='<header><h1>Bài 1. Thực hành điện tử cơ bản</h1><p>Họ tên &nbsp; '+esc(rec.name||'...............................')+' &nbsp; MSSV &nbsp; '+esc(rec.student||'...................')+' &nbsp; Nhóm &nbsp; '+esc(rec.group||'........')+' &nbsp; Ngày &nbsp; '+esc(rec.date)+'</p><p>Giáo trình thực hành, trang 6–24. Dấu — chỉ dữ liệu chưa có.</p></header>'
 for(let n=1;n<=10;n++){
 s+='<section class="paperpart"><h2>Bảng 1-'+n+' · '+titles[n]+'</h2>'+tables(n,true)
 if(n===1)s+=codeLists[1].map((v,i)=>{const o=resCalc(rec,prefix(1,i));return o.err==null?'':deviation(esc(pairTitle(n,i))+' · Ω','R',o.m,o.n)}).join('')
 if(n===2)s+=codeLists[2].map((v,i)=>{const key=prefix(2,i);return [0,25,50,75,100].map((p,j)=>{
 const a=qty(rec,key+'a'+j),b=qty(rec,key+'b'+j)
 return a==null||b==null?'':'<p>'+esc(pairTitle(n,i))+' · '+p+'% &nbsp; R₁₂ + R₂₃ = '+fmt(a)+' + '+fmt(b)+' = '+fmt(a+b)+' Ω</p>'
 }).join('')}).join('')
 if(n===1){
 const ar=codeLists[1].map((_,j)=>[pairTitle(1,j),resCalc(rec,prefix(1,j)).err]).filter(r=>r[1]!=null)
 if(ar.length)s+=errorsPlot(ar)
 }
 if(n===2)codeLists[2].forEach((_,i)=>{
  const key=prefix(2,i),ar=[0,25,50,75,100].map((v,j)=>[v,qty(rec,key+'a'+j),qty(rec,key+'b'+j)])
  if(ar.filter(r=>r[1]!=null||r[2]!=null).length>1)s+='<div class="graphpaper"><h3>'+esc(pairTitle(2,i))+' · Điện trở theo vị trí núm</h3>'+potGraph(qty(rec,key+'m'),0,0,0,ar)+'</div>'
 })
 if(n===3)s+=codeLists[3].map((v,i)=>{
 const key=prefix(3,i),analysis=capacitorAnalysis(key,true)
 if(!analysis&&!rec[key+'m'])return ''
 return '<div class="cap-print"><h3>'+esc(pairTitle(3,i))+' · Nháp DMM · '+esc(reading(rec,key+'m','µF','F'))+'</h3>'+analysis+'</div>'
 }).join('')
 if(n>=4&&n<=9){
 const logs=practiceNotes(n)
 if(logs.length)s+='<h3>Nháp đo thực tế</h3>'+matrix(logs,0,0,true)
 }
 if(n===10)s+=codeLists[n].map((label,j)=>{const k=prefix(n,j);return rec[k+'m']||rec[k+'m0']||rec[k+'m1']?'<h3>'+esc(label)+'</h3>'+trueTest(n,k,j):''}).join('')
 if(subRows(n).length)s+='<h3>'+subTests[n].name+'</h3>'+matrix(subRows(n),0,0,true)+subGuide(n)
 if(n===4)s+='<p>'+esc(rec.relay)+'</p>'
 if(n===9)s+='<p>'+['C1815','D468','A1015','B562'].map(x=>x+' &nbsp; '+esc(rec['pin'+x]||'—')).join(' &nbsp; ')+'</p><p>'+esc(rec.jfet)+'</p>'
 s+='<p>'+esc(rec['comment_'+n])+'</p></section>'
 }
 for(const k of ['dc','chia','cal','osc','pha','xy'])if(k==='osc'||hasExtra(k)){
 s+='<section class="paperpart part'+k+'"><h2>'+actualTitle(k)+'</h2>'+extraResult(k)+'<p>'+esc(rec['comment_'+k])+'</p></section>'
 }
 $('#paper').innerHTML=s+'<h2>Kết luận</h2><p>'+esc(rec.general||'........................................................................................')+'</p>'
}
async function handleAction(t){
 const act=t.dataset.act
 if(act==='close')$('#dialog').close()
 if(act==='save')download(JSON.stringify({version:'machlab-1',record:rec},null,1),'Bai-1-'+today()+'.json')
 if(act==='csv')download(csvAll(),'Bang-do-'+today()+'.csv','text/csv;charset=utf-8')
 if(act==='print'){$('#dialog').close();prepPrint();window.print()}
 if(act==='new'&&confirm('Bắt đầu buổi mới sẽ thay số liệu đang mở. Bạn đã lưu lại buổi này nếu cần và muốn tiếp tục?')){rec=blank();persist();$('#dialog').close();show()}
 if(act==='nextslot'){pick[selected]++;drawEntry();$('#entry').scrollIntoView({block:'start'})}
 if(act==='copy'){
 const rows=$$('#auto tr').map(tr=>$$('th,td',tr).map(td=>td.innerText).join('\t')).join('\n')
 const lines=$$('#auto .equ,#auto .callout,#auto .hint').map(asPlain).join('\n')
 const value=[tag(reportID)+' · '+actualTitle(reportID),rows,lines,reportID==='4'?rec.relay:reportID==='9'?rec.jfet:'',reportID==='note'?rec.general:rec['comment_'+reportID]].filter(Boolean).join('\n')
 try{await navigator.clipboard.writeText(value);toast('Đã sao chép mục hiện tại')}catch{openPopup('Chọn và sao chép nội dung','<textarea rows="10">'+esc(value)+'</textarea>');$('#inside textarea').select()}
 }
 if(act==='color'){tmp={};setBands(tmp,'b',4);colorDialog()}
 if(act==='usecolor'){
 const v=decodeBand(+tmp.bn,'b',tmp),s=prefix(1,pick[1])
 rec[s+'n']=String(v.n);rec[s+'nU']='Ω';rec[s+'tol']=fmt(v.t);persist();$('#dialog').close();drawEntry()
 }
}
function colorDialog(){
 openPopup('Đọc vòng màu trên linh kiện','<p class="hint">Chọn đúng màu từ trái qua phải, vòng dung sai đặt cuối.</p><div class="actions">'+[4,5].map(n=>'<button data-dialog-count="'+n+'" class="btn '+(+tmp.bn===n?'primary':'')+'">'+n+' vòng</button>').join('')+'</div><div id="colorFigure"></div>'+bandsUI(+tmp.bn,'b',tmp)+'<button class="btn primary" data-act="usecolor">Ghi giá trị đọc và dung sai</button>')
 colorPreview()
}
function colorPreview(){
 const a=decodeBand(+tmp.bn,'b',tmp);$('#colorFigure').innerHTML=displayBand(a)+bandForm(a)
}
// Nối dây và đo ngay trên kit 3D của lớp.
let leaveKit=null
function kitPage(sub){
 const n=KitBook[1][sub]?sub:'0'
 $('#main').innerHTML=heading('Nối dây và đo trên kit','')+labMenu('bo')+'<div class="modes">'+Object.entries(KitBook[1]).map(([k,d])=>'<a href="#lab/bo/'+k+'" class="'+(k===n?'on':'')+'">'+d.title+'</a>').join('')+'</div><section id="work"></section>'
 leaveKit=KitLab.render(1,n,kitHosts.first(n))
}
function show(){
 if(typeof releaseCap==='function')releaseCap()
 leaveKit?.();leaveKit=null
 let [p,id,sub]=location.hash.slice(1).split('/')
 route=['lab','baocao','lt'].includes(p)?p:'hoc'
 if(route==='hoc')ep=Number(id)>=1&&Number(id)<=episodes.length&&Number.isInteger(Number(id))?Number(id)-1:0
 if(route==='lab'||route==='lt')simID=benches.find(b=>b[0]===id)?.[0]||'kit'
 if(route==='hoc')simID=['kit','mau','vr','tu'][ep]
 if(route==='lab'||route==='lt'||route==='hoc'){
  reportID=stationRows.find(row=>row[0]===simID)?.[5]||({kit:'1',mau:'1',vr:'2',tu:'3',osc:'cal',chia:'chia'})[simID]||'1'
 }
 if(route==='baocao')reportID=order.includes(id)?id:'1'
 if(route==='baocao'&&reportLab[reportID]&&!(reportID==='1'&&simID==='kit')&&stationRows.find(row=>row[0]===simID)?.[5]!==reportID)simID=reportLab[reportID]
 $('#nav').innerHTML=[['hoc','video','Bài giảng'],['lab','lab','Mô phỏng'],['baocao','file','Báo cáo'],['lt','file','Lý thuyết']].map(([k,n,s])=>'<a href="#'+k+(k==='hoc'?'/'+(ep+1):(k==='lab'||k==='lt')?'/'+simID:'/'+reportID)+'" '+(route===k?'aria-current="page"':'')+'>'+ic(n,19)+s+'</a>').join('')
 const oldVideo=$('#vid')
 if(oldVideo){
  oldVideo.onseeked=oldVideo.onplay=oldVideo.ontimeupdate=oldVideo.onended=oldVideo.onloadedmetadata=null
  oldVideo.pause();oldVideo.removeAttribute('src');oldVideo.load()
 }
 if(route==='lab'&&id==='bo'&&typeof KitLab!=='undefined')kitPage(sub)
 else if(route==='lab')labPage(id)
 else if(route==='baocao')reportPage(id)
 else if(route==='lt')MLBasics.first($('#main'),simID)
 else videoPage(ep)
 window.scrollTo(0,0)
}
$('#files').innerHTML=ic('folder')+'Dữ liệu'
$('#files').onclick=fileDialog
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return
 const d=el.dataset
 if(d.review){pick[+d.review]=+d.first;location.hash='baocao/'+d.review}
 else if(d.jump){const [i,j]=d.jump.split('-').map(Number);history.pushState(null,'','#hoc/'+(i+1));show();goVideo(j)}
 else if(d.step!=null)goVideo(+d.step)
 else if(d.act)handleAction(el)
 else if(d.dialogCount){setBands(tmp,'b',+d.dialogCount);colorDialog()}
 else if(d.slot!=null){pick[selected]=+d.slot;drawEntry();$('#entry').scrollIntoView({block:'start'})}
 else if(route==='lab'&&simID!=='tu'&&!stationRows.some(row=>row[0]===simID))simClick(el)
})
function edit(e){
 const el=e.target
 if(el.tagName==='SELECT'&&e.type==='input'||el.tagName!=='SELECT'&&e.type==='change')return
 if(el.id==='selectPage'){location.hash='baocao/'+el.value;return}
 if(el.id==='slot'){pick[selected]=+el.value;drawEntry();return}
 if(!el.dataset.k)return
 if(el.closest('#inside')){writeInput(el,tmp);el.closest('.band').style.setProperty('--band',palette[el.value]);colorPreview()}
 else if(route==='lab'&&!stationRows.some(row=>row[0]===simID))simEdit(el)
 else if(route==='baocao'){writeInput(el,rec);updateReport()}
}
document.addEventListener('input',edit)
document.addEventListener('change',edit)
window.addEventListener('hashchange',show)
window.addEventListener('beforeprint',prepPrint)
persist();show()


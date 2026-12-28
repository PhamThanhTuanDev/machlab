(()=>{
'use strict'
const $=s=>document.querySelector(s), book=window.MachLabBook, current=document.body.dataset.course
const icons={
 search:'M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0M17 17l5 5',right:'M5 12h14m-6-6 6 6-6 6',left:'M19 12H5m6 6-6-6 6-6',
 save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.7L5 21V4a1 1 0 0 1 1-1Z',go:'M6 18 18 6M6 6h12v12',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 pdf:'M6 3h8l5 5v13H5V3zM14 3v6h5M9 13h6m-6 4h4',play:'M6 4v16l13-8z',down:'M6 9l6 6 6-6',close:'M5 5l14 14M19 5 5 19',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',menu:'M3 6h18M3 12h18M3 18h18',
 graph:'M3 3v18h18M6 14l5-6 4 4 6-8',check:'m4 12 5 5L20 6',book:'M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2Zm0 0v15',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 clock:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M12 7v5l3 2'}
const svg=(k,n=18)=>'<svg width="'+n+'" height="'+n+'" class="ml-ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const titles={
 '1':['Thiết bị và linh kiện','Làm quen đồng hồ số, đọc vòng màu và đo linh kiện trên bộ thực hành.','DMM VOM điện trở R301 tụ điện'],
 '2':['Đặc tuyến diode','Đặt đầu dò, chỉnh chế độ X–Y và vẽ đặc tuyến của diode, LED và Zener.','1n4007'],
 '3':['Mạch chỉnh lưu','So sánh sóng vào và ra của mạch bán kỳ, toàn kỳ và cầu diode.','lọc tụ độ gợn nguồn đôi'],
 '11':['Transistor ngắt dẫn','Dùng BJT làm khóa, khảo sát cổng logic và mạch đa hài.','transistor bão hòa'],
 '12':['Mạch ổn áp','Đổi tải, đo độ ổn định điện áp với Zener, 78xx, 79xx và LM317.','nguồn đối xứng'],
 '13':['Khuếch đại thuật toán','Đo điện áp lệch, khảo sát Schmitt và mạch đèn tự động.','opamp op-amp LM741 TL082'],
 IC:['IC số và bộ đếm','Thử các cổng logic, tạo xung bằng NE555 và đếm xung với 74LS90.','mod x số']}
const topics=Object.keys(titles),label=k=>k==='IC'?'Phụ lục IC':k==='thi'?'Giải đề thi':'Bài '+k
const desc=k=>k==='thi'?'Giải đề thi cuối kỳ':label(k)+' · '+titles[k][0],file=k=>k==='thi'?'ON-THI.html':'BAI-'+k+'.html'
const nth=n=>n>100?'Đề '+(n-100):'Tập '+String(n).padStart(2,'0')
const lab=(k,i)=>file(k)+(k==='1'?'#lab/'+(i??'kit'):'#lap/'+(i??0))
const learn=(k,i)=>file(k)+'#lt/'+(i??(k==='1'?'kit':0))
const rep=(k,i)=>file(k)+(k==='1'?'#baocao/'+(i??1):'#so/'+(i??0))
const course=k=>k==='1'?file(k)+'#hoc/1':lab(k)
const exams=book.thi.m.map((a,i)=>({i,title:a[1].split(' · ').slice(1).join(' · '),text:a[1],url:'ON-THI.html#lap/'+i}))
const oral=['Điện trở','Linh kiện ổn áp','Tụ điện','BJT','BJT','Điện trở','Tụ điện','Op-amp','Linh kiện ổn áp','Op-amp']
const index=[['bai-hoc','Bài học'],['video','Video'],['on-thi','Ôn thi'],['bao-cao','Báo cáo'],['tai-lieu','Tài liệu']]
const home=key=>(current?'index.html':'')+'#'+key
function read(k,f){try{return JSON.parse(localStorage.getItem('ml.hub.'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('ml.hub.'+k,JSON.stringify(v));return true}catch{return false}}
let marks=read('saved',[]);if(!Array.isArray(marks))marks=[]
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const films=window.MachLabVideos||[],rev=v=>v.v&&location.protocol!=='file:'?'?v='+v.v:''
const videos=book[1].v.map(([title,desc,img,t],i)=>({n:i+1,k:'1',title,desc,img:'bai-1/media/'+img+'.webp',dur:clock(t),url:'BAI-1.html#hoc/'+(i+1)}))
 .concat(films.map(v=>({n:v.n,k:v.k,title:v.t,desc:v.d,img:'site/video/'+String(v.n).padStart(2,'0')+'.webp'+rev(v),dur:clock(v.s),url:'index.html#video/'+v.n})))
const videosOf=k=>videos.filter(v=>v.k===k)
const taught=window.MachLabTeacher||[],channel='https://www.youtube.com/@lucbuixuan843'
const taughtOf=k=>k==='thi'?taught.filter(v=>v.x.length):taught.filter(v=>v.k===k)
const watch=v=>'https://www.youtube.com/watch?v='+v.id
/* YouTube cần biết trang gọi, nên khi mở từ tệp trên máy thì chỉ dẫn sang YouTube. */
const frame=(v,play)=>'<iframe src="https://www.youtube-nocookie.com/embed/'+v.id+'?rel=0'+(play?'&autoplay=1':'')+'" title="'+esc(v.t)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'
const thumb=v=>'<img src="https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg" alt="" loading="lazy"><span>'+svg('play',23)+'</span><small>'+clock(v.s)+'</small>'
const local=location.protocol==='file:'
const taughtCard=(v,inline)=>'<article class="ml-card ml-tv">'+(inline&&!local?'<button class="ml-film" data-tv="'+v.id+'" aria-label="Phát video của thầy: '+esc(v.t)+'">'+thumb(v)+'</button>':'<a class="ml-film" href="'+(local?watch(v)+'" target="_blank" rel="noopener':'index.html#video/thay-'+v.id)+'" aria-label="Xem video của thầy: '+esc(v.t)+'">'+thumb(v)+'</a>')+'<div class="ml-copy"><b>Video của thầy</b><span class="ml-name">'+esc(v.t)+'</span><p>'+esc(v.d)+'</p><a class="ml-yt" href="'+watch(v)+'" target="_blank" rel="noopener">Mở trên YouTube ↗</a></div></article>'
const taughtBox=(list,inline)=>'<div class="ml-tvs">'+list.map(v=>taughtCard(v,inline)).join('')+'</div>'
const fields=[['Bài 1 · Đo R301 và tín hiệu CAL','Phieu-Bai-1'],['Bài 1 · Vòng màu','Phieu-02'],['Bài 1 · Biến trở','Phieu-03'],['Bài 1 · Tụ điện','Phieu-04'],['Bài 2 · Đặc tuyến diode','Phieu-Bai-2'],['Bài 3 · Chỉnh lưu','Phieu-Bai-3'],['Bài 11 · Transistor','Phieu-Bai-11'],['Bài 12 · Ổn áp','Phieu-Bai-12'],['Bài 12 · Cách kẹp que DMM','Kep-que-Bai-12'],['Bài 13 · Op-amp','Phieu-Bai-13'],['Phụ lục IC số','Phieu-Bai-IC'],['Ôn thi · 10 phiếu thực hành','ON-THI']]
const catalog=topics.map(k=>[desc(k),course(k),'Bài học',titles[k].slice(1).join(' ')])
 .concat(exams.map(e=>[e.text,e.url,'Ôn cuối kỳ','vấn đáp '+oral[e.i]]),videos.map(e=>[e.title,e.url,'Video · '+nth(e.n),e.desc]),taught.map(v=>[v.t,'index.html#video/thay-'+v.id,'Video của thầy · '+label(v.k),v.d]))
for(const k of topics){
 for(const [id,title,code] of book[k].m){
  const title2=title+(code?' · '+code:'')+(k==='12'&&id>=2&&id<=7?(id>=6?' · Song song':' · Nối tiếp'):'')
  catalog.push([title2+' · Lý thuyết',learn(k,id),label(k)+' · Công thức'])
  catalog.push([title2,lab(k,id),label(k)+' · Thực hành'])
  if(k!=='1')catalog.push([title2,rep(k,id),label(k)+' · Báo cáo'])
 }
}
for(const [id,t] of book[1].r)catalog.push([t,rep('1',id),'Bài 1 · Báo cáo'])
for(const [t,f] of fields)catalog.push([t,f+'.pdf','Phiếu PDF'])
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim()
function header(key){
 $('#ml-top').innerHTML='<div class="ml-shell ml-head"><a class="ml-brand" href="'+home('bai-hoc')+'"><img width="36" height="36" src="bai-1/mark.svg" alt="">Mạch<b>Lab</b></a><div class="ml-links" id="ml-links" role="navigation" aria-label="Toàn website">'+index.map(([n,t])=>'<a '+(key===n?'aria-current="page"':'')+' href="'+home(n)+'">'+t+'</a>').join('')+'</div><button id="ml-menu" aria-expanded="false" aria-label="Mở danh mục" aria-controls="ml-links">'+svg('menu',20)+'</button><button id="ml-search" aria-label="Tìm kiếm">'+svg('search')+'<span>Tìm nhanh</span><kbd>Ctrl K</kbd></button><a href="'+home('da-luu')+'" title="Bài đã lưu" aria-label="Bài đã lưu" class="ml-saved '+(key==='da-luu'?'is-on':'')+'">'+svg('save',21)+(marks.length?'<i></i>':'')+'</a></div>'
 const menu=$('#ml-menu')
 menu.onclick=()=>{const show=menu.getAttribute('aria-expanded')!=='true'
  menu.setAttribute('aria-expanded',String(show))
  menu.setAttribute('aria-label',show?'Đóng danh mục':'Mở danh mục')
  $('#ml-links').classList.toggle('ml-expanded',show)
 }
 $('#ml-search').onclick=()=>find(false)
}
const dlg=$('#ml-find')
function find(jump){
 if(document.querySelector('dialog[open]'))return
 dlg.innerHTML='<div class="ml-query">'+svg('search',22)+'<input type="search" placeholder="Tìm bài, mạch, linh kiện hoặc đề thi…" aria-label="Tìm kiếm" autocomplete="off"><button aria-label="Đóng">'+svg('close')+'</button></div><div class="ml-results"></div>'
 const box=dlg.querySelector('input'),list=dlg.querySelector('.ml-results')
 function update(){
  const term=normalize(box.value),parts=term.split(' ')
  const results=term?catalog.filter(([n,,type,t])=>{const data=normalize([type,n,t].join(' '));return parts.every(a=>data.includes(a))}).sort((a,b)=>Number(normalize(b[0]).startsWith(term))-Number(normalize(a[0]).startsWith(term))):catalog.slice(0,17)
  list.innerHTML=results.map(([n,u,t],i)=>'<a href="'+u+'" '+(u.endsWith('.pdf')?'target="_blank" rel="noopener"':'')+'><span><small>'+(!term&&i===0?'Danh sách · ':'')+t+'</small>'+esc(n)+'</span>'+svg('right')+'</a>').join('')||'<p>Không có kết quả. Thử “diode”, “đề 3” hoặc “LM317”.</p>'
  list.scrollTop=0
 }
 box.oninput=update;update()
 dlg.onclick=e=>{if(e.target===dlg||e.target.closest('button,a'))dlg.close()}
 dlg.onkeydown=e=>{
  const rows=[box,...list.querySelectorAll('a')],i=rows.indexOf(e.target)
  if(e.key==='Enter'&&i===0){e.preventDefault();rows[1]?.click()}
  if(i>=0&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();rows[(i+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length].focus()}
 }
 dlg.showModal();box.focus()
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();find()}})
const marker=k=>'<button class="ml-mark '+(marks.includes(k)?'is-on':'')+'" data-ml-mark="'+k+'" aria-pressed="'+marks.includes(k)+'" aria-label="'+(marks.includes(k)?'Bỏ lưu ':'Lưu ')+label(k)+'" title="'+(marks.includes(k)?'Bỏ lưu':'Lưu bài')+'">'+svg('save',18)+'</button>'
let key='bai-hoc',pdf=''
function courseCard(k){
 const [name,d]=titles[k]
 return '<article class="ml-card ml-k'+k+'"><div class="ml-cover"><a href="'+course(k)+'" aria-label="'+desc(k)+'"><img alt="" src="site/'+k+'.webp"><span>'+label(k)+'</span></a>'+marker(k)+'</div><div class="ml-copy"><a class="ml-name" href="'+course(k)+'">'+name+'</a><p>'+d+'</p><div class="ml-card-links"><a href="'+learn(k)+'">'+svg('book',16)+'Lý thuyết</a><a href="'+lab(k)+'">'+svg('chip',16)+book[k].m.length+' mô phỏng</a><a href="'+rep(k)+'">'+svg('graph',16)+'Báo cáo</a>'+(videosOf(k).length?'<a href="#video/bai-'+k+'">'+svg('play',14)+videosOf(k).length+' video</a>':'')+'</div></div></article>'
}
function hero(){
 const last=read('last',null),valid=last&&typeof last.u==='string'&&/^(?:ON-THI|BAI-(?:1|2|3|11|12|13|IC))\.html#[\w/-]{1,45}$/.test(last.u)
 return '<section class="ml-hero"><div class="ml-start"><div class="ml-eyebrow"><i></i> PHÒNG THÍ NGHIỆM ẢO</div><h1>Thực hành điện tử cơ bản</h1><p>Lắp mạch 3D, tập đặt que đo và đọc dạng sóng. Nhập số đo của bạn để tính toán và điền báo cáo.</p><div class="ml-cta"><a class="ml-primary" href="'+(valid?last.u:course('1'))+'">'+(valid?'Học tiếp '+esc(last.n):'Bắt đầu Bài 1')+svg('right')+'</a><a href="#on-thi">'+svg('pdf')+'Ôn thi cuối kỳ</a></div></div><a class="ml-hero-pic" href="BAI-3.html#lap/0" aria-label="Mở mô phỏng 3D Bài 3"><img fetchpriority="high" alt="Bo mạch và màn hiện sóng hai kênh" src="site/hero.webp"></a></section>'
}
function heading(name,text){return '<div class="ml-pagehead"><h1>'+name+'</h1><p>'+text+'</p></div>'}
function paint(){
 const hash=location.hash.slice(1).split('/')
 key=[...index.map(a=>a[0]),'da-luu'].includes(hash[0])?hash[0]:'bai-hoc'
 header(key)
 document.title='MạchLab · '+(index.find(a=>a[0]===key)?.[1]||'Đã lưu')+' · Điện tử cơ bản'
 let html=''
 if(key==='bai-hoc'||key==='da-luu'){
  const ids=topics.filter(k=>key==='bai-hoc'||marks.includes(k))
  html=key==='bai-hoc'?hero()+'<div class="ml-section"><h2>Bài thực hành</h2><button class="ml-open">'+svg('menu')+'Chuyển nhanh'+svg('down',16)+'</button></div>':heading('Bài đã lưu','Những bài bạn đánh dấu trong trình duyệt này.')
  html+=ids.length?'<div class="ml-grid">'+ids.map(courseCard).join('')+'</div>':'<div class="ml-box"><p>Nhấn biểu tượng đánh dấu trên bài bạn muốn lưu để xem lại tại đây.</p><a href="#bai-hoc">Xem các bài thực hành →</a></div>'
  if(key==='bai-hoc')html+='<div class="ml-note">Các bài giữ số thứ tự trong giáo trình. Sau Bài 3, phần thực hành tiếp theo hiện có là Bài 11.</div>'
 }else if(key==='video'){
  const tv=taught.find(v=>'thay-'+v.id===hash[1])
  html=tv?taughtPage(tv):films.some(v=>String(v.n)===hash[1])?player(+hash[1]):videoList()
 }else if(key==='on-thi'){
  html=heading('Ôn thi cuối kỳ','10 đề thực hành. Mỗi đề gồm vấn đáp 3 điểm và thực hành 7 điểm. Các câu hỏi và phương án lắp là gợi ý để luyện.')+'<div class="ml-grid ml-two">'+exams.map(e=>'<article class="ml-row"><span>'+String(e.i+1).padStart(2,'0')+'</span><div><a class="ml-name" href="'+e.url+'">'+e.title+'</a><p>Vấn đáp · '+oral[e.i]+'</p><div class="ml-row-links">'+[['lt','Ôn đề'],['lap','Lắp 3D'],['kit','Nối dây kit'],['do','Tập đo'],['so','Báo cáo']].map(([t,n])=>'<a href="ON-THI.html#'+t+'/'+e.i+'">'+n+'</a>').join('')+(films.some(v=>v.n===101+e.i)?'<a href="#video/'+(101+e.i)+'">Video giải</a>':'')+'</div></article>').join('')+'</div>'
 }else if(key==='bao-cao'){
  html=heading('Báo cáo thực hành','Mở đúng bảng để nhập số thật, xem công thức và in kết quả. Dấu * chỉ số mô phỏng.')+'<div class="ml-box ml-private">'+svg('save',22)+'<span>Số đo chỉ lưu trong trình duyệt đang dùng. Trên máy chung, hãy dùng cửa sổ riêng tư và xuất JSON trong mục Dữ liệu trước khi đóng. Bạn có thể nhập lại bản lưu ở máy khác.</span></div><div class="ml-grid ml-two">'+[...topics,'thi'].map(k=>'<div class="ml-box"><h3>'+(k==='thi'?'Ôn thi cuối kỳ':desc(k))+'</h3><div class="ml-row-links">'+(k==='1'?book[k].r:book[k].m).map(([i,t,c])=>'<a href="'+(k==='thi'?'ON-THI.html#so/'+i:rep(k,i))+'">'+(k==='12'&&i>=2&&i<=7?(i>=6?'Song song · ':'Nối tiếp · '):'')+esc(t)+(c?' · '+c:'')+'</a>').join('')+'</div></div>').join('')+'</div>'
 }else html=resources(hash[1])
 const old=$('#ml-video');if(old){old.pause();old.removeAttribute('src');old.load()}
 $('#ml-main').innerHTML=html
 if($('#ml-video'))bindPlayer(+hash[1])
 if($('.ml-tvpage'))document.title=taught.find(v=>'thay-'+v.id===hash[1]).t+' · Video của thầy · MạchLab'
 if($('.ml-open'))$('.ml-open').onclick=()=>find(true)
 if($('#ml-pdf'))bindPdf(hash[1])
}
function videoList(){
 const sets=[...topics,'thi'].filter(k=>videosOf(k).length)
 return heading('Video hướng dẫn',videos.length+' tập, xếp theo bài trong giáo trình. Mỗi tập có mục lục, phụ đề và liên kết sang mô phỏng.'+(taught.length?' Kèm '+taught.length+' video trên <a class="ml-yt" href="'+channel+'" target="_blank" rel="noopener">kênh YouTube của thầy ↗</a>, đặt cuối mỗi bài.':''))+
 '<div class="ml-row-links ml-jump">'+sets.map(k=>'<a href="#video/bai-'+k+'">'+label(k)+' · '+videosOf(k).length+' tập</a>').join('')+'</div>'+
 sets.map(k=>'<section id="video-'+k+'" class="ml-set"><div class="ml-section"><h2>'+desc(k)+'</h2></div><div class="ml-grid">'+videosOf(k).map(v=>'<article class="ml-card"><a class="ml-film" href="'+v.url+'" aria-label="Xem '+nth(v.n)+'"><img src="'+v.img+'" alt="" loading="lazy"><span>'+svg('play',23)+'</span><small>'+v.dur+'</small></a><div class="ml-copy"><b>'+nth(v.n)+'</b><a class="ml-name" href="'+v.url+'">'+v.title+'</a><p>'+v.desc+'</p></div></article>').join('')+'</div>'+(k!=='thi'&&taughtOf(k).length?'<h3 class="ml-tvhead">Video của thầy · '+taughtOf(k).length+'</h3>'+taughtBox(taughtOf(k)):'')+'</section>').join('')
}
function taughtPage(v){
 const m=v.m.map(i=>{const a=book[v.k].m.find(b=>String(b[0])===String(i));return '<a href="'+lab(v.k,i)+'">'+svg('chip',16)+a[1]+(a[2]?' · '+a[2]:'')+'</a>'})
  .concat(v.x.map(i=>'<a href="'+exams[i].url+'">'+svg('chip',16)+exams[i].text+'</a>'))
 const eps=videos.filter(a=>v.e.includes(a.n)),all=taughtOf(v.k)
 return '<div class="ml-pagehead ml-tvpage"><p class="ml-crumb"><a href="#video/bai-'+v.k+'">'+desc(v.k)+'</a> · Video của thầy</p><h1>'+esc(v.t)+'</h1><p>'+esc(v.d)+'</p></div>'+
 '<div class="ml-watch"><div><div class="ml-player">'+(local?'<a class="ml-film" href="'+watch(v)+'" target="_blank" rel="noopener">'+thumb(v)+'</a>':frame(v))+'</div><div class="ml-turn"><a href="'+watch(v)+'" target="_blank" rel="noopener">Mở trên YouTube ↗</a><a href="'+channel+'" target="_blank" rel="noopener">Kênh của thầy ↗</a></div>'+
 (m.length?'<section class="ml-box"><h3>Thực hành theo video</h3><div class="ml-row-links">'+m.join('')+'</div></section>':'')+'</div>'+
 '<aside>'+(eps.length?'<section class="ml-box"><h3>Tập cùng nội dung trên MạchLab</h3><div class="ml-episodes">'+eps.map(a=>'<a href="'+a.url+'"><span>'+nth(a.n)+' · '+a.title+'</span><time>'+a.dur+'</time></a>').join('')+'</div></section>':'')+
 '<section class="ml-box"><h3>Video của thầy · '+label(v.k)+'</h3><div class="ml-episodes">'+all.map(a=>'<a href="#video/thay-'+a.id+'" '+(a===v?'aria-current="page"':'')+'><span>'+esc(a.t)+'</span><time>'+clock(a.s)+'</time></a>').join('')+'</div></section></aside></div>'
}
/* Trang bài học và đề thi: video của thầy đúng mạch đang mở, phát ngay tại chỗ. */
let shown=''
function lessonTaught(tab,id){
 let box=$('#ml-thay')
 if(!box){box=document.createElement('section');box.id='ml-thay';box.className='ml-shell';box.setAttribute('aria-label','Video của thầy');$('#ml-end').before(box)}
 const n=current==='thi'?+id||0:tab==='hoc'?+id||1:current==='1'?id||'kit':+id||0
 const list=current==='thi'?taught.filter(v=>v.x.includes(n)):tab==='hoc'?taught.filter(v=>v.e.includes(n)):taughtOf(current).filter(v=>v.m.map(String).includes(String(n)))
 const state=list.map(v=>v.id).join()||'-'
 if(state!==shown){
  shown=state
  const rest=taughtOf(current).length
  box.hidden=!list.length&&(!rest||current==='thi')
  box.innerHTML=list.length?'<h2>Video của thầy cho '+(current==='thi'?'đề':tab==='hoc'?'tập':'mạch')+' này</h2>'+taughtBox(list,true):'<p>Kênh của thầy không có video riêng cho phần này. <a class="ml-yt" href="index.html#video/bai-'+current+'">Xem '+rest+' video khác của thầy trong '+label(current)+' →</a></p>'
 }
 return list.length
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tv]'),v=b&&taught.find(a=>a.id===b.dataset.tv)
 if(!v)return
 for(const a of document.querySelectorAll('video'))a.pause()
 const box=document.createElement('div');box.className='ml-player';box.innerHTML=frame(v,true)
 b.closest('.ml-tv').classList.add('is-on');b.replaceWith(box);box.firstChild.focus()
})
function player(n){
 const v=films.find(a=>a.n===n),all=videosOf(v.k),at=videos.findIndex(a=>a.n===n),prev=videos[at-1],next=videos[at+1]
 const name=(list,i)=>{const a=list.find(b=>String(b[0])===String(i));return a[1]+(a[2]?' · '+a[2]:'')}
 const links=v.m.map(i=>'<a href="'+lab(v.k,i)+'">'+svg('chip',16)+name(book[v.k].m,i)+'</a>').concat(v.r.map(i=>'<a href="'+rep(v.k,i)+'">'+svg('graph',16)+'Báo cáo · '+name(v.k==='1'?book[1].r:book[v.k].m,i)+'</a>'))
 if(n===36||n===37){const e=exams[n===36?8:7];links.push('<a href="'+e.url+'">'+svg('chip',16)+e.text+'</a>')}
 return '<div class="ml-pagehead"><p class="ml-crumb"><a href="#video/bai-'+v.k+'">'+desc(v.k)+'</a> · '+nth(n)+'</p><h1>'+v.t+'</h1><p>'+v.d+'</p></div>'+
 '<div class="ml-watch"><div><div class="ml-player"><video id="ml-video" controls playsinline preload="metadata" poster="site/video/'+String(n).padStart(2,'0')+'.webp'+rev(v)+'" aria-label="'+v.t+'" src="'+v.f+'.mp4'+rev(v)+'">'+(location.protocol==='file:'?'':'<track kind="captions" label="Tiếng Việt" srclang="vi" src="'+v.f+'.vtt'+rev(v)+'">')+'</video></div>'+
 '<div class="ml-turn">'+(prev?'<a href="'+prev.url+'">'+svg('left',16)+nth(prev.n)+'</a>':'')+(next?'<a href="'+next.url+'">'+nth(next.n)+svg('right',16)+'</a>':'')+'</div>'+
 '<section class="ml-box"><h3>Thực hành theo tập</h3><div class="ml-row-links">'+links.join('')+'</div><p>Số đo trong video là số mô phỏng hoặc ví dụ. Khi vào lớp, hãy ghi số đo của chính bạn.'+(n===36||n===37?' Bản giáo trình hiện có thiếu các trang của mạch này, video dùng mạch chuẩn.':'')+'</p></section>'+(taught.some(a=>a.e.includes(n))?'<section class="ml-box"><h3>Video của thầy cùng nội dung</h3>'+taughtBox(taught.filter(a=>a.e.includes(n)),true)+'</section>':'')+'</div>'+
 '<aside><section class="ml-box ml-chapters"><h3>Mục lục · '+v.c.length+' phần</h3><div>'+v.c.map(([t,h],i)=>'<button data-at="'+i+'"><span>'+h+'</span><time>'+clock(t)+'</time></button>').join('')+'</div></section>'+
 '<section class="ml-box"><h3>'+label(v.k)+' · '+all.length+' tập</h3><div class="ml-episodes">'+all.map(a=>'<a href="'+a.url+'" '+(a.n===n?'aria-current="page"':'')+'><b>'+String(a.n>100?a.n-100:a.n).padStart(2,'0')+'</b><span>'+a.title+'</span><time>'+a.dur+'</time></a>').join('')+'</div></section></aside></div>'
}
function bindPlayer(n){
 const v=$('#ml-video'),c=films.find(a=>a.n===n).c,buttons=[...document.querySelectorAll('[data-at]')]
 let now=-1
 const tick=()=>{
  const i=Math.max(0,c.findLastIndex(a=>a[0]<=v.currentTime+.05))
  if(i===now)return
  now=i;buttons.forEach((b,j)=>j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
  const box=buttons[i].parentElement;box.scrollTop=buttons[i].offsetTop-box.offsetTop-60
 }
 v.ontimeupdate=tick;tick()
 buttons.forEach((b,i)=>b.onclick=()=>{v.currentTime=c[i][0]+.01;v.play().catch(()=>{})})
 document.title=nth(n)+' · '+films.find(a=>a.n===n).t+' · MạchLab'
}
function showSet(){
 const k=current?'':(location.hash.match(/^#video\/bai-(\w+)$/)||[])[1]
 if(k)document.getElementById('video-'+k)?.scrollIntoView()
}
function resources(num){
 const pn=pageNo(num)
 return heading('Tài liệu học tập','Phiếu trống để in trước buổi thực hành. Để in kèm số đo, mở mục Báo cáo.')+
 '<div class="ml-grid ml-two"><div class="ml-box"><h3>Phiếu thực hành</h3>'+fields.map(([t,f],i)=>'<div class="ml-file"><a href="'+f+'.pdf" target="_blank" rel="noopener">'+svg('pdf')+t+'</a>'+(i<4?'<a href="'+f+'.docx" download>Word</a>':'')+'<a href="'+f+'.pdf" target="_blank" rel="noopener">PDF ↗</a></div>').join('')+'</div><div><section class="ml-box"><h3>Đối chiếu giáo trình · trang PDF '+pn+'</h3><p>Chọn bản PDF của thầy trên thiết bị để xem đúng trang. Tệp chỉ mở trong trình duyệt của bạn.</p><input type="file" accept="application/pdf,.pdf" id="ml-pdf" aria-label="Chọn giáo trình PDF"><p id="ml-read"></p></section>'+
 '<section class="ml-box"><h3>Học theo từng bước</h3><ol><li>Chọn bài học và mạch cần luyện. Xoay bo 3D để tìm đúng chân và nối dây theo thứ tự.</li><li>Mở Tập đo, kiểm tra điểm kẹp và thang đo. Bấm Ghi kết quả vào báo cáo để tập điền bảng.</li><li>Trong phòng thực hành, nhập số đọc của bạn. Kiểm tra đơn vị và bỏ số mô phỏng trước khi in.</li></ol><p>Chỉ thực hành với nguồn thấp áp cách ly được giảng viên cho phép. Tắt nguồn trước khi đổi dây. Xác nhận điểm nối mass với giảng viên.</p><p>MạchLab là trang tự học. Sơ đồ mô phỏng và các phương án luyện đề cần được đối chiếu với bộ kit, giáo trình và hướng dẫn tại lớp.</p></section></div></div>'
}
function pageNo(x){return /^\d{1,3}$/.test(x)&&+x>0?+x:1}
function bindPdf(n){
 const show=()=>$('#ml-read').innerHTML=pdf?'<a href="'+pdf+'#page='+pageNo(n)+'" target="_blank" rel="noopener">Mở trang '+pageNo(n)+' ↗</a>':''
 show()
 $('#ml-pdf').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  if(pdf)URL.revokeObjectURL(pdf);pdf=''
  if(await f.slice(0,5).text()!=='%PDF-'){$('#ml-read').textContent='Vui lòng chọn một tệp PDF.';return}
  pdf=URL.createObjectURL(new Blob([f],{type:'application/pdf'}));show()
 }
}
function lessonNav(){
 const [tab,id]=location.hash.slice(1).split('/'),exam=current==='thi',idx=exam?(exams[+id]?.i||0):topics.indexOf(current)
 const item=j=>exam?exams[j]:topics[j]?{text:desc(topics[j]),url:course(topics[j])}:null
 const prev=item(idx-1)||(exam?{text:desc('IC'),url:course('IC')}:null)
 const next=item(idx+1)||(!exam?{text:'Ôn thi cuối kỳ',url:'index.html#on-thi'}:null)
 const title=item(idx).text
 const short=exam?'Đề '+(idx+1):label(current)
 const to=(v,back)=>v?'<a title="'+v.text+'" href="'+v.url+'">'+(back?svg('left',16):'')+'<span>'+v.text.split(' · ')[0]+'</span>'+(!back?svg('right',16):'')+'</a>':''
 const has=lessonTaught(tab,exam?idx:id)
 header(exam?'on-thi':tab==='hoc'?'video':['baocao','so'].includes(tab)?'bao-cao':'bai-hoc')
 $('#ml-step').innerHTML='<div class="ml-shell ml-stepbar"><button class="ml-open">'+svg('grid')+'<span>'+title+'</span>'+svg('down',16)+'</button><div>'+(exam?films.some(v=>v.n===101+idx)?'<a href="index.html#video/'+(101+idx)+'">'+svg('play',14)+'Video giải</a>':'':videosOf(current).length?'<a href="index.html#video/bai-'+current+'">'+svg('play',14)+'Video</a>':'')+(has?'<button class="ml-tvgo">'+svg('play',14)+'Video thầy</button>':'')+to(prev,true)+to(next,false)+'</div></div>'
 $('.ml-open').onclick=()=>find(true)
 if(has)$('.ml-tvgo').onclick=()=>$('#ml-thay').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 $('#ml-end').innerHTML='<div class="ml-shell ml-more"><a href="'+home(exam?'on-thi':'bai-hoc')+'">'+svg('grid')+'Tất cả '+(exam?'đề thi':'bài học')+'</a>'+(next?'<a href="'+next.url+'">'+next.text+svg('right')+'</a>':'')+'</div>'
 const u=(exam?'ON-THI.html':file(current))+(location.hash|| (current==='1'?'#hoc/1':'#lap/0'))
 if(/^[\w.-]+#[\w/-]{1,45}$/.test(u))save('last',{u,n:short})
 const vid=$('#vid')
 if(vid&&location.protocol!=='file:'&&!vid.querySelector('track')){
  const tag=document.createElement('track')
  tag.kind='captions';tag.label='Tiếng Việt';tag.srclang='vi';tag.src=vid.getAttribute('src').replace('.mp4','.vtt');vid.append(tag)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ml-mark]')
 if(!b)return
 const k=b.dataset.mlMark
 marks=marks.includes(k)?marks.filter(a=>a!==k):[...marks,k]
 save('saved',marks)
 if(key==='da-luu')paint()
 else{b.outerHTML=marker(k);header(key);$('[data-ml-mark="'+k+'"]')?.focus({preventScroll:true})}
})
function installScrollNav(){
 const up=document.createElement('button')
 up.id='ml-up'
 up.type='button'
 up.title='Lên đầu trang'
 up.setAttribute('aria-label','Lên đầu trang')
 up.innerHTML=svg('left',24)
 up.hidden=true
 document.body.append(up)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let queued=false
 function update(){
  queued=false
  const limit=Math.max(0,document.documentElement.scrollHeight-innerHeight)
  up.hidden=Math.min(scrollY,limit)<Math.min(260,innerHeight*.42)
 }
 function schedule(){
  if(!queued){queued=true;requestAnimationFrame(update)}
 }
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 window.addEventListener('pageshow',schedule)
 window.addEventListener('hashchange',schedule)
 up.onclick=()=>{
  $('.ml-brand')?.focus({preventScroll:true})
  window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})
 }
 schedule()
}
installScrollNav()
function mobileCourse(){
 const nav=$('#nav')
 if(!nav)return
 for(const a of nav.querySelectorAll('a')){
  if(a.classList.contains('active'))a.setAttribute('aria-current','page')
  const label=a.textContent.trim(),short=({'Lắp mạch 3D':'Lắp 3D','Máy hiện sóng':'Hiện sóng','Lý thuyết':'Lý thuyết'})[label]
  if(short&&short!==label&&!a.dataset.short){a.dataset.short=short;a.setAttribute('aria-label',label)}
 }
 for(const id of ['cases','tabs']){
  const parent=$('#'+id)
  if(!parent)continue
  $('#ml-pick-'+id)?.remove()
  const links=Array.from(parent.querySelectorAll('a'))
  parent.classList.toggle('ml-compact',links.length>3&&!parent.hidden)
  if(links.length<=3||parent.hidden)continue
  const box=document.createElement('label'),sel=document.createElement('select')
  box.className='ml-pick';box.id='ml-pick-'+id
  box.append(id==='cases'?'Mạch':current==='thi'?'Đề thi':'Nhóm',sel)
  for(const a of links){
   const selected=a.matches('.active,.selected,[aria-current]')
   const text=Array.from(a.childNodes,n=>n.textContent.trim()).filter(Boolean).join(' · ')
   sel.add(new Option(current==='thi'?'Đề '+text+' · '+exams[+text-1].title:text,a.getAttribute('href'),selected,selected))
  }
  sel.onchange=()=>{location.hash=sel.value}
  parent.before(box)
 }
}
function refresh(){
 if(current){lessonNav();mobileCourse()}
 else paint()
}
window.addEventListener('hashchange',()=>{refresh();if(!current){window.scrollTo(0,0);showSet()}})
window.addEventListener('pageshow',e=>{if(e.persisted){marks=read('saved',marks);if(!Array.isArray(marks))marks=[];refresh()}})
if(current){
 const push=history.replaceState.bind(history)
 history.replaceState=(...a)=>{push(...a);queueMicrotask(lessonNav)}
}
refresh()
showSet()
})()

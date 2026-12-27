'use strict'
// Trang nối dây tự do trên kit thật cho mạch LM317, Hình 12-12.
const KitLab=(()=>{
const K=KitMach,KEY='machlab.kit317.v1',HOME=[12,13]
const COLORS={auto:'Tự chọn',red:'Đỏ',black:'Đen',yellow:'Vàng',blue:'Xanh dương',green:'Xanh lá',white:'Trắng',orange:'Cam'}
const st={wires:[],plug:false,vr:0,load:'R1305',on:false,sel:'',pick:-1,tips:['',''],tool:'wire',color:'auto',follow:true,msg:'',bad:'',want:[]}
const past=[]
try{
 const o=JSON.parse(localStorage.getItem(KEY))
 if(o){
  st.wires=o.wires.filter(w=>K.pins[w[0]]&&K.pins[w[1]]&&w[0]!==w[1]&&COLORS[w[2]]).slice(0,80).map(w=>w.slice(0,3))
  st.plug=o.plug===true;st.vr=Math.min(10000,Math.max(0,+o.vr||0));if(K.LOADS[o.load])st.load=o.load
 }
}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({wires:st.wires,plug:st.plug,vr:st.vr,load:st.load}))}catch{}}
const snap=()=>{past.push(JSON.stringify([st.wires,st.plug,st.load]));if(past.length>60)past.shift()}
const short=k=>K.pins[k].label.replace(/ · khối \d+(, bên \S+)?/,'')
let view=null,sim=null,lastNeed=''
const fits=p=>HOME.includes(p.idx)
const steps=()=>{const r=K.nets(st.wires);return K.guide(st.load).map(([a,b,why])=>({a,b,why,done:r(a)===r(b)}))}
function paintColor(a,b){
 if(st.color!=='auto')return st.color
 const r=K.nets(st.wires),n=[r(a),r(b)],is=k=>n.includes(r(k))
 if(is('@GND'))return 'black'
 if(['@12~','@6~','@0~','@15~','@18~','@24~','D401.~1','D401.~2'].some(is))return 'yellow'
 if(is('D401.+')||is('IC1303.VI'))return 'red'
 if(is('D401.−'))return 'black'
 return is('IC1303.VO')?'orange':is('IC1303.ADJ')?'blue':'green'
}
function off(why=''){st.on=false;st.bad=why}
function add(a,b){
 if(a===b)return
 if(st.wires.some(w=>w.includes(a)&&w.includes(b)))return st.msg='Hai chốt này đã có dây nối với nhau.'
 for(const k of [a,b])if(st.wires.filter(w=>w.includes(k)).length>3)return st.msg='Chốt '+short(k)+' đã cắm kín 4 chân. Lấy một chốt khác cùng đường mạch.'
 snap();st.wires.push([a,b,paintColor(a,b)]);st.msg='Đã nối '+short(a)+' với '+short(b)+'.'
}
const live=()=>{if(!st.on)return false;st.msg='Tắt nguồn trước khi đổi dây hoặc linh kiện.';return true}
function click(h){
 st.msg=''
 if(!h){st.sel='';st.pick=-1;return refresh()}
 if(h.pin){
  st.pick=-1
  if(st.tool!=='wire'){const i=st.tool==='red'?0:1;st.tips[i]=h.pin;st.msg='Đã đặt '+(i?'que đen':'que đỏ')+' ở '+short(h.pin)+'.';if(!st.tips[1-i])st.tool=i?'red':'black'}
  else if(!live()){if(!st.sel)st.sel=h.pin;else{if(st.sel!==h.pin)add(st.sel,h.pin);st.sel=''}}
 }else if(h.chip)plug()
 else{st.sel='';st.pick=st.pick===h.wire?-1:h.wire}
 refresh()
}
function plug(){if(live())return;snap();st.plug=!st.plug;st.msg=st.plug?'Đã cắm LM317. Mặt in chữ hướng về phía người ngồi, chân 1, 2, 3 từ trái sang là ADJ, VO, VI.':'Đã rút LM317 ra khỏi đế.'}
function cut(i){if(live())return;snap();const [a,b]=st.wires.splice(i,1)[0];st.pick=-1;st.msg='Đã tháo dây '+short(a)+' và '+short(b)+'.'}
function sample(){
 if(live())return
 if(st.wires.length&&!confirm('Thay các dây đang có bằng bản nối mẫu?'))return
 snap();st.wires=[];st.plug=true
 for(const [a,b] of K.guide(st.load))st.wires.push([a,b,paintColor(a,b)])
 st.sel='';st.pick=-1;st.msg='Đã nối mẫu 18 dây theo Hình 12-12. Bật nguồn rồi đặt que đo.'
}
function setLoad(k){
 if(live())return
 snap();const old=st.load
 if(!st.wires.some(w=>w[0].startsWith(k+'.')||w[1].startsWith(k+'.')))st.wires=st.wires.map(([a,b,c])=>[...[a,b].map(p=>p.startsWith(old+'.')?k+p.slice(old.length):p),c])
 st.load=k;st.msg='Tải bây giờ là '+k+', '+K.LOADS[k]+'.'
}
/* Chạy mô phỏng và cắt nguồn khi có lỗi nguy hiểm. */
function run(){
 sim=null
 if(!st.on)return
 sim=K.simulate(st,run.last);run.last=sim
 const hot=sim.coil.find(c=>c.i>1.5),rev=sim.caps.find(c=>c.v<-1.5)
 if(hot)off('Nguồn '+hot.n+' phải cấp khoảng '+fmt(hot.i,1)+' A nên mô phỏng đã cắt điện. Mạch đang chập. '+(K.check(st).list.find(x=>!x.ok)?.why||'Dò lại các dây về GND.'))
 else if(rev)off('Tụ '+rev.n+' đang chịu áp ngược khoảng '+fmt(-rev.v,1)+' V nên mô phỏng đã cắt điện. Tụ hóa ngược cực có thể phồng hoặc nổ. Đảo hai dây ở tụ.')
 if(!st.on)sim=null
}
function meter(){
 const [r,b]=st.tips,ac=k=>/^@?(AC|SW)|^D401\.~/.test(k),need=!st.on?'ohm':r&&b&&ac(r)&&ac(b)?'vac':'vdc'
 let s=null
 if(r&&b){
  if(st.on){const w=sim&&K.read(sim.between(r,b));s=w?{v:w.v,ac:w.ac,f:w.ac>.02?ac(r)&&ac(b)?50:100:0}:{v:0,ac:0}}
  else{const o=K.ohm(st,r,b);s={};if(o.r!=null)s.r=o.r;if(o.vf!=null)s.vf=o.vf}
 }
 MLDmm.mount($('#kitDmm'),{need,onchange:meter}).feed(s||{},!!(r&&b))
 const p=!r||!b?'Chọn '+(!r?'Que đỏ':'Que đen')+' ở phía trên bo rồi bấm vào chốt cần đo, hoặc dùng các nút đo nhanh.':MLDmm.problem(!st.on&&['ohm','diode','beep'].includes(MLDmm.reading().func)?MLDmm.reading().func:need)
 MLDmm.guide(p||(st.on?'Que đỏ ở '+short(r)+', que đen ở '+short(b)+'. Đọc số, dấu và đơn vị trên màn.':'Nguồn đang tắt nên máy đo điện trở giữa hai chốt.'))
 lastNeed=need
}
function wave(){
 if(!sim?.wave.length)return ''
 const lines=[['IC1303.VI','#c5343a','VI'],['IC1303.VO','#b86400','VO']].map(([k,c,n])=>[sim.between(k,'G13'),c,n]).filter(a=>a[0]?.length>5)
 if(!lines.length)return ''
 const top=Math.max(5,...lines.flatMap(a=>a[0]))*1.12,y=v=>132-Math.max(-2,v)/top*116
 return '<svg class="kit-wave" viewBox="0 0 360 150" role="img" aria-label="Dạng sóng VI và VO trong một chu kỳ 20 ms"><path d="M34 132H350M34 12V132" stroke="#9aabb6" fill="none"/>'+[0,.5,1].map(t=>'<text x="30" y="'+(y(top/1.12*t)+4)+'" text-anchor="end">'+fmt(top/1.12*t,0)+'</text>').join('')+lines.map(([w,c,n])=>'<path fill="none" stroke="'+c+'" stroke-width="2.2" d="M'+w.map((v,i)=>(34+i/(w.length-1)*290).toFixed(1)+' '+y(v).toFixed(1)).join('L')+'"/><text x="329" y="'+(y(w.at(-1))+4)+'" fill="'+c+'" class="n">'+n+'</text>').join('')+'<text x="34" y="147">0</text><text x="324" y="147" text-anchor="end">20 ms</text></svg>'
}
function result(c){
 if(!st.on)return hint(st.bad||(c.ok?'Mạch đúng sơ đồ. Bật nguồn để xem số.':'Nguồn đang tắt. Bật nguồn để xem mạch hiện tại chạy thế nào, kể cả khi nối chưa đủ.'),st.bad?'warn':'')
 const v=(a,b)=>K.read(sim.between(a,b)),vi=v('IC1303.VI','G13'),vo=v('IC1303.VO','G13'),ref=v('IC1303.VO','IC1303.ADJ'),goal=1.25*(1+(220+st.vr)/220),n=x=>x?fmt(x.v,2)+' V':'chưa nối'
 const short=c.ok&&vo&&vo.v<goal*.97
 return '<dl class="kit-read"><div><dt>VI, sau tụ lọc</dt><dd>'+n(vi)+'</dd><small>'+(vi?'gợn '+fmt(vi.pp,2)+' V':'')+'</small></div><div><dt>VO, trên tải</dt><dd>'+n(vo)+'</dd><small>'+(vo?vo.pp<.005?'gợn rất nhỏ':'gợn '+fmt(vo.pp,2)+' V':'')+'</small></div><div><dt>VO tới ADJ</dt><dd>'+n(ref)+'</dd><small>chuẩn 1,25 V</small></div></dl>'+wave()+
 (c.ok?'<p class="kit-eq">Công thức: 1,25 × (1 + (220 + '+fmt(st.vr,0)+') / 220) = <b>'+fmt(goal,2)+' V</b></p>'+(short?hint('VO thấp hơn công thức vì VI không còn đủ cao. LM317 cần VI lớn hơn VO chừng 2 đến 3 V. Giảm biến trở để ổn áp trở lại.','warn'):''):'')+
 sim.watts.filter(w=>w.p>w.max*1.02).map(w=>hint(w.n+' đang tỏa '+fmt(w.p,2)+' W, vượt mức '+fmt(w.max,2)+' W giả định cho điện trở nhỏ. Trên kit thật nó sẽ nóng, chỉ bật nguồn ngắn.','warn')).join('')+
 '<p class="kit-small">Số mô phỏng. Khi vào lớp hãy ghi số đo trên máy của bạn.</p>'
}
const swatch=()=>Object.entries(COLORS).map(([k,v])=>[k,v])
function shell(){
 $('#work').innerHTML='<div class="kit-page"><div class="kit-left"><article class="boardbox box kit-board"><div class="kit-bar"><strong id="kitLamp"></strong><div class="kit-tools" role="group" aria-label="Thao tác khi bấm chốt">'+[['wire','Nối dây'],['red','Que đỏ'],['black','Que đen']].map(([k,l])=>'<button type="button" data-tool="'+k+'"><i class="dot-'+k+'"></i>'+l+'</button>').join('')+'</div>'+btn('kitPower','','main')+'</div>'+
 '<div class="kit-bar kit-views">'+[['all','Toàn bo'],['ac','Chốt 12~ và 0~'],['in','Khối 3, 4'],['reg','Khối 13'],['load','Hàng tải'],['top','Nhìn thẳng']].map(([k,l])=>'<button type="button" data-view="'+k+'">'+l+'</button>').join('')+'<button type="button" id="kitPan" aria-pressed="false">Kéo để dời bo</button><button type="button" id="kitOut" aria-label="Thu nhỏ">−</button><button type="button" id="kitIn" aria-label="Phóng to">+</button></div>'+
 '<div id="kit3d" tabindex="0" role="application" aria-label="Kit 3D. Kéo để xoay, bấm hai chốt để nối dây."><span class="kit-tag" hidden></span><span class="kit-tag" hidden></span><span class="kit-tag" hidden></span><span class="kit-tag" hidden></span></div>'+
 '<div class="kit-next" id="kitNext" aria-live="polite"></div></article>'+box('Đối chiếu Hình 12-12 <span class="counter" id="kitScore"></span>','<ul class="kit-check" id="kitCheck"></ul>','kit-match')+'<div class="kit-foot">'+box('Sơ đồ và vị trí trên kit',figure(part)+'<table class="kit-map"><tr><th>Trên sơ đồ</th><th>Trên kit</th></tr>'+[['Cầu diode B2','D401, khối 4'],['C601 1000 µF','C401 hoặc C402, khối 4'],['Tụ 104','C1301 và C1304, khối 13'],['LM317','Đế IC1303, khối 13'],['R67, R68 220 Ω','R1302, R1309'],['VR1 2 kΩ','VR1301, trên kit là 10 kΩ'],['Tải 10 k, 4,7 k, 1 k, 100 Ω','R1308, R1306, R1305, R1601']].map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</table>')+
 box('Khác biệt cần biết',list('Vị trí và nhãn dựng theo ảnh chụp kit ở lớp. Vài nhãn bị chốt che nên hãy đọc lại chữ in trên bo trước khi cắm.','Chốt 12~ ở khối 3 của kit trong ảnh chỉ còn lỗ hàn. Bài nối mẫu lấy 12~ ở khối 6.','Đế IC1303 trong ảnh đang trống nên phải cắm LM317 trước. Xem chữ in để không lắp ngược.','Biến trở trên kit là 10 kΩ. Quá khoảng 2 kΩ thì VO không tăng thêm vì đã chạm giới hạn của nguồn vào.','Các chốt GND trên bo được xem là nối chung. Chốt +Vdc và −Vdc không có nguồn trong mô phỏng này.'))+'</div></div>'+
 '<div class="kit-side"><article class="box" id="kitSim"></article><article class="box" id="kitSteps"></article></div>'+
 '<div class="kit-quick" id="kitQuick"></div><div id="kitDmm"></div>'+
 '</div>'+hint(warning,'warn')
}
function render(){
 shell()
 st.on=false;st.bad='';st.sel='';st.pick=-1;st.tool='wire';st.msg=''
 view=window.THREE&&kitScene($('#kit3d'),K,click)
 if(!view)$('#kit3d').innerHTML='<p class="kit-nogl">Trình duyệt chưa bật WebGL nên không vẽ được bo 3D. Bạn vẫn nối được bằng các nút gợi ý bên dưới.</p>'
 const act=(q,f)=>all(q).forEach(b=>b.onclick=()=>f(b))
 act('[data-tool]',b=>{st.tool=b.dataset.tool;st.sel='';st.msg=st.tool==='wire'?'':'Bấm một chốt để đặt '+b.textContent.toLowerCase()+'.';refresh()})
 act('[data-view]',b=>view?.view(b.dataset.view));act('#kitIn',()=>view?.zoom(.8));act('#kitOut',()=>view?.zoom(1.25))
 act('#kitPan',b=>{const p=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',p);view?.mode(p?'pan':'turn')})
 act('#kitPower',()=>{if(st.on)off();else{st.on=true;st.bad='';st.sel='';run.last=null}st.msg='';refresh()})
 refresh(true)
 if(view&&!st.follow)view.view('all')
 return ()=>{view?.destroy();view=null;st.on=false;sim=null}
}
let seen=''
function refresh(first){
 keep();run()
 const c=K.check(st),s=steps(),next=s.findIndex(x=>!x.done),q=s[next],done=c.ok
 st.want=st.on||done||st.tool!=='wire'?[]:!st.plug?[]:q?[q.a,q.b]:[]
 view?.update(st)
 $('#kitLamp').innerHTML='<i class="lamp '+(st.on?'on':'')+'"></i>'+(st.on?'Nguồn đang bật':'Nguồn đã tắt')
 $('#kitPower').textContent=st.on?'Tắt nguồn':'Bật nguồn'
 all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===st.tool))
 const w=st.wires[st.pick]
 const head=st.tool!=='wire'?'Đang cầm '+(st.tool==='red'?'que đỏ':'que đen')+'. Bấm chốt cần đo.':w?'Đang chọn dây '+short(w[0])+' → '+short(w[1]):st.sel?'Đang giữ một đầu dây ở '+short(st.sel)+'. Bấm chốt thứ hai.':done?'Mạch đã đúng Hình 12-12.':!st.plug?'Bắt đầu: cắm LM317 vào đế IC1303.':q?'Bước '+(next+1)+': nối '+short(q.a)+' → '+short(q.b):'Đủ dây theo trình tự nhưng còn điểm sai. Xem phần đối chiếu.'
 $('#kitNext').innerHTML='<div><b>'+head+'</b><p>'+(st.bad||st.msg||(w?'':st.tool!=='wire'?'Đo xong thì chọn lại Nối dây để nối tiếp.':done?'Đặt que đo và vặn biến trở để xem VO thay đổi.':st.plug&&q?q.why:'Đế đang trống như trong ảnh chụp kit.'))+'</p></div><div class="actions">'+
 (w?btn('kitCut','Tháo dây này','main'):'')+(!st.on&&!w&&!st.plug?btn('kitPlug','Cắm LM317','main'):'')+
 (!st.on&&!w&&st.plug&&q&&!done?[q.a,q.b].map(k=>'<button type="button" class="pale" data-pin-go="'+k+'">'+short(k)+'</button>').join(''):'')+
 btn('kitUndo','Hoàn tác')+btn('kitSample','Nối mẫu','pale')+btn('kitClear','Tháo hết')+
 '<label class="kit-color">Màu dây <select id="kitColor">'+opt(swatch(),st.color)+'</select></label></div>'
 $('#kitUndo').disabled=!past.length||st.on;$('#kitClear').disabled=st.on||!st.wires.length&&!st.plug;$('#kitSample').disabled=st.on
 const bind=(k,f)=>{const b=$(k);if(b)b.onclick=()=>{st.msg='';f();refresh()}}
 bind('#kitCut',()=>cut(st.pick));bind('#kitPlug',plug);bind('#kitSample',sample)
 bind('#kitUndo',()=>{const o=past.pop();if(o){[st.wires,st.plug,st.load]=JSON.parse(o);st.sel='';st.pick=-1;st.msg='Đã hoàn tác.'}})
 bind('#kitClear',()=>{snap();st.wires=[];st.plug=false;st.sel='';st.pick=-1;st.msg='Đã tháo hết dây. Bấm Hoàn tác nếu muốn lấy lại.'})
 all('[data-pin-go]').forEach(b=>b.onclick=()=>{const k=b.dataset.pinGo;click({pin:k});document.querySelector('[data-pin-go="'+(k===q.a?q.b:q.a)+'"]')?.focus({preventScroll:true})})
 $('#kitColor').onchange=e=>{st.color=e.target.value}
 // Khung thông số được dựng một lần để thanh trượt không mất tay khi đang kéo.
 if(first||!$('#kitVr')){
  $('#kitSim').innerHTML='<h2>Thông số và kết quả <span class="counter">Mô phỏng</span></h2><label class="kit-vr"><span>Biến trở VR1301, từ chân 2 đến chân 3 <b id="kitOhm"></b></span><input type="range" id="kitVr" min="0" max="10000" step="10"></label><div class="actions kit-set">'+[[0,'0 Ω'],[440,'440 Ω · VO 5 V'],[2000,'2 kΩ'],[10000,'10 kΩ']].map(([v,l])=>'<button type="button" data-vr="'+v+'">'+l+'</button>').join('')+'</div><div class="kit-load"><span>Điện trở tải</span><div role="group" aria-label="Chọn điện trở tải">'+Object.entries(K.LOADS).map(([k,l])=>'<button type="button" data-load="'+k+'">'+l+'<small>'+k+'</small></button>').join('')+'</div></div><div id="kitOut2"></div>'
  $('#kitVr').oninput=e=>{st.vr=+e.target.value;refresh()}
  all('[data-vr]').forEach(b=>b.onclick=()=>{st.vr=+b.dataset.vr;refresh()})
  all('[data-load]').forEach(b=>b.onclick=()=>{st.msg='';setLoad(b.dataset.load);refresh()})
 }
 $('#kitVr').value=st.vr;$('#kitOhm').textContent=st.vr<1000?fmt(st.vr,0)+' Ω':fmt(st.vr/1000,2)+' kΩ'
 all('[data-load]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.load===st.load);b.disabled=st.on})
 $('#kitOut2').innerHTML=result(c)
 const n=s.filter(x=>x.done).length
 $('#kitSteps').innerHTML='<h2>Nối theo thứ tự <span class="counter">'+n+'/'+s.length+'</span></h2><div class="track"><i style="width:'+n*100/s.length+'%"></i></div><ol class="steps">'+s.map((x,j)=>'<li class="'+(x.done?'done':j===next?'current':'')+'"><span>'+(x.done?ic('ok'):j+1)+'</span><div><b>'+short(x.a)+' → '+short(x.b)+'</b><small>'+x.why+'</small></div></li>').join('')+'</ol><label class="kit-follow"><input type="checkbox" id="kitFollow" '+(st.follow?'checked':'')+'> Tự đưa khung nhìn tới bước kế tiếp</label>'
 $('#kitFollow').onchange=e=>{st.follow=e.target.checked;seen='';refresh()}
 const cur=$('#kitSteps .current');if(cur){const ol=cur.parentElement;ol.scrollTop=Math.max(0,cur.offsetTop-ol.offsetTop-50)}
 $('#kitScore').textContent=c.list.filter(x=>x.ok).length+'/'+c.list.length
 $('#kitCheck').innerHTML=c.list.map(x=>'<li class="'+(x.ok?'ok':'')+'"><span>'+(x.ok?ic('ok'):'!')+'</span><div>'+x.text+(x.why?'<small>'+x.why+'</small>':'')+'</div></li>').join('')
 const quick=[['VI','IC1303.VI','G13'],['VO','IC1303.VO','G13b'],['VO tới ADJ','IC1303.VO','IC1303.ADJ'],['12~ tới 0~','AC12','AC0b']]
 $('#kitQuick').innerHTML='<b>Đo nhanh</b>'+quick.map(([l,a,b],i)=>'<button type="button" data-q="'+i+'" aria-pressed="'+(st.tips[0]===a&&st.tips[1]===b)+'">'+l+'</button>').join('')+(st.tips[0]||st.tips[1]?'<button type="button" id="kitLift">Nhấc que</button>':'')+'<span>'+(st.tips[0]||st.tips[1]?'Đỏ: '+(st.tips[0]?short(st.tips[0]):'chưa đặt')+' · Đen: '+(st.tips[1]?short(st.tips[1]):'chưa đặt'):'Hoặc chọn Que đỏ, Que đen rồi bấm chốt bất kỳ.')+'</span>'
 all('[data-q]').forEach(b=>b.onclick=()=>{st.tips=quick[b.dataset.q].slice(1);st.tool='wire';view?.near(st.tips);refresh()})
 if($('#kitLift'))$('#kitLift').onclick=()=>{st.tips=['',''];refresh()}
 meter()
 const goal=st.want.join()+st.plug
 if(st.follow&&view&&!st.sel&&goal!==seen&&!st.on&&st.tool==='wire'){if(st.want.length)view.near(st.want);else if(!st.plug)view.near(['IC1303.VO','IC1303.VI','R1302.1']);else if(first||done)view.view('all')}
 seen=goal
}
return {fits,home:p=>fits(p)?p.idx:HOME[0],render,st,get view(){return view},get sim(){return sim},refresh}
})()

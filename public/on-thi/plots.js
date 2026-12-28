'use strict'
function plots(p,r,a){
 const t=p.type,ids=p.rows.map((_,i)=>i)
 if(!scopeKeys(p).length){
  const keys=t==='cnt'?bits:t==='light'?['vp','vn']:['va','vb','vo']
  return chartLegend+'<div class="wave11">'+keys.map(k=>{
   const theory=ids.map(i=>compute(p,a,i)[k]),series=flag=>ids.map(i=>[i,Boolean(r.origin[mark(k,i)])===flag?read(r,k,i):null])
   return chart([[teal,ids.flatMap(i=>i?[[i,theory[i-1]],[i,theory[i]]]:[[0,theory[0]]]),false],[blue,series(false)],[amber,series(true)]],descriptions[k][0],t==='cnt'?'Xung':t==='light'?'0 sáng · 1 tối':'00, 01, 10, 11 → 0…3','V')
  }).join('')+'</div><small>Đồ thị trạng thái tĩnh theo lượt. Các đoạn bậc thang chỉ minh họa sự đổi mức.</small>'
 }
 let html=''
 for(const i of ids){
  const m=k=>read(r,k,i),entered=metrics(p,i).some(k=>m(k)!=null)
  if(!entered&&i!==labs[p.idx].i)continue
  const fixed=rowParams(p,r,i),v=compute(p,fixed,i),T=m('T')>0?m('T'):v.T
  const positive=(k,def)=>m(k)!=null&&m(k)>=0?m(k):def
  const omega=2*Math.PI/T
  let pair,comment=''
  if(t==='half'){
   const ip=positive('ip',v.ip),pp=positive('pp',m('ac')>=0&&m('ac')!==null?m('ac')*2*Math.sqrt(3):v.pp),dc=m('dc')??v.dc
   pair=[x=>ip/2*Math.sin(x*omega),x=>dc+(v.fn[1](x*v.T/T)-v.dc)*pp/(v.pp||1)]
   comment='Đường ra giữ biên dạng nạp xả RC. Khi không có ΔVpp, dùng gần đúng 2√3 lần gợn RMS nếu đã ghi.'
  }else if(t==='reg'){
   const vi=m('vi')??v.vi,vo=m('dc')??v.dc,pp=positive('pp',v.pp)
   const wave=x=>v.fn[0](x*v.T/T)-v.vi
   pair=[x=>vi+wave(x),x=>vo+pp*wave(x)/(v.ripple||1)]
   comment='Tụ xả gần thẳng rồi nạp lại nhanh, chu kỳ sau chỉnh lưu toàn kỳ. Khi Vi thiếu dự trữ, kiểm tra lại dạng thực.'
  }else if(t==='osc'){
   const hi=m('hi')??v.hi,lo=m('lo')??v.lo,dt=m('dt')??T/2
   const pulse=x=>{const u=((x/T%1)+1)%1;return u<.5?hi-(hi-lo)*Math.exp(-u*v.T/v.tau):lo}
   pair=[pulse,x=>pulse(x-dt)]
   comment='Cạnh xuống dựng đứng, cạnh lên bo tròn vì tụ nạp qua RC. Thời gian mức cao lấy 50%.'
  }else{
   const ip=positive('ip',v.ip),op=positive('op',Math.min(2*fixed.sat,ip*Math.abs(v.gain))),dt=m('dt')??(t==='inv'?T/2:0)
   pair=[x=>ip/2*Math.sin(omega*x),x=>m('op')!=null?op/2*Math.sin(omega*(x-dt)):Math.max(-fixed.sat,Math.min(fixed.sat,ip/2*Math.abs(v.gain)*Math.sin(omega*(x-dt))))]
   comment='Dựng lại sin theo Vpp, T và Δt. Khi có Vo(pp), đồ thị giả định chưa xén đỉnh.'
  }
  const make=j=>{
   const peak=Math.max(...Array.from({length:600},(_,k)=>Math.abs(pair[j](k*T/600))))
   const step=scales.find(v=>v*3.7>=peak)||peak/3
   return graph(pair[j],step,T*200,0,'CH'+(j+1)+' · '+labels(p)[j],teal,true)
  }
  const from=metrics(p,i).filter(k=>m(k)!=null).map(k=>descriptions[k][0]+(r.origin[mark(k,i)]?' *':''))
  html+='<h3>'+p.rows[i]+'</h3><div class="wave11">'+make(0)+make(1)+'</div><small>'+(entered?'Đã dùng '+from.join(', ')+'. Thông số trống dùng mẫu. ':'Chưa ghi số, đang xem mô hình. ')+mlRadicals(comment)+'</small>'
 }
 return html
}
// Bộ quy đổi số ô trên máy lớp. Chỉ ghi đại lượng người học chọn.
function ruler(p,r,s,update){
 const fields=scopeKeys(p)
 if(!fields.length)return ''
 const menu=fields.map(k=>[k,descriptions[k][0]])
 return '<details class="ruler"><summary>Nhập số ô trên máy hiện sóng</summary><p>Chọn đúng đại lượng. Một vạch nhỏ bằng 0,2 ô. Nhập khoảng cách đỉnh–đỉnh, hoặc khoảng ngang giữa hai mốc.</p>'+select('which','Cần tính',menu,fields[0])+'<div class="form"><label>Số ô<input type="text" id="count" inputmode="decimal" placeholder="Ví dụ 3,6"></label><label id="divlabel">Thang đo<select id="per"></select></label></div>'+select('factor','Đầu dò',probeOptions,1)+'<div id="convert"></div>'+btn('fill','Ghi số đọc vào ô','pale')+'</details>'
}
function initRuler(r,s){
 if(!$('#which'))return
 const time=()=>['dt','T'].includes($('#which').value)
 function result(){
  const count=num($('#count').value),u=time()?'ms':'V',mult=time()?1:+$('#factor').value,per=+$('#per').value
  const v=count===null||count===0&&$('#which').value==='T'?null:count*mult*per
  $('#fill').disabled=v===null
  $('#convert').innerHTML=v===null?hint('Nhập số ô hợp lệ.'):eq('Từ màn hình',time()?'t':'U',mlDo('N')+(time()?' × Time/div':' × V/div × k'),mlDo(fmt(count))+' × '+fmt(per)+(time()?'':' × '+mult),fmt(v,8)+' '+u)
  return {v,u}
 }
 function reset(){
  $('#divlabel').firstChild.textContent=time()?'ms / ô':'V / ô'
  $('#per').innerHTML=opt(time()?[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000]:scales,time()?s.time:$('#which').value==='ip'?s.scale:s.ch2)
  $('#factor').disabled=time();result()
 }
 $('#which').onchange=reset;reset()
 for(const id of ['per','count','factor'])$('#'+id).oninput=result
 $('#fill').onclick=()=>{
  const {v,u}=result(),k=mark($('#which').value,s.i)
  if(v==null||r.m[k]&&!confirm('Ô này đã có số. Thay bằng số vừa tính từ lưới?'))return
  const f=$('[data-entry="'+k+'"]'),unit=$('[data-entry="'+k+'U"]')
  unit.value=u;r.m[k+'U']=u;f.value=fmt(v,9);f.dispatchEvent(new Event('input'));f.focus()
 }
}


'use strict'
// Đưa số đo trên kit vào phiếu của từng bài. Mỗi bài có cách đặt tên ô riêng.
const kitFormat=(x,p=6)=>Number.isFinite(x)?String(Number(x.toFixed(p))).replace('.',','):''
const kitHosts={
 // Bài 11, 12, 13 và IC số: ô r<hàng>_<đại lượng>, thông số mạch nằm trong state.d.
 rows(o={}){
  const put=(fields,d,i)=>{
   const r=doc.items[id]
   // Đề thi giữ thông số riêng cho từng lượt nên phải sang đúng lượt trước khi ghi.
   if(o.exam&&state.i!==i)chooseRow(part,state,i)
   state.d={...r.d}
   for(const k in d||{})if(k in state.d){state.d[k]=kitFormat(d[k]);if(part.def?.[k]&&k+'U' in state.d)state.d[k+'U']=part.def[k][1]}
   if(o.exam&&!Object.keys(r.m).some(k=>k.startsWith('r'+i+'_')&&r.m[k])){
    // Lượt còn trống và thông số vẫn là mặc định thì đưa thẳng trị số trên kit vào, khỏi hỏi.
    const std=defaults(part),other=pairRows(part)?rowConfig(part,r,1-i):std,same=(x,k)=>val(x,k)===val(r.d,k)
    if(keys(part).every(k=>same(std,k)||same(other,k)||same(state.d,k)))r.d={...state.d}
   }
   return transfer(fields)
  }
  return {work:$('#work'),warn:typeof warning==='string'?hint(warning,'warn'):'',figure:()=>figure(part),report:()=>'#so/'+id,opt:k=>doc.items[id].d[k],figureTitle:o.exam?'Sơ đồ của đề':'',
   save(j){
    const r='r'+j.i+'_',f={[r+j.k]:j.value,[r+j.k+'U']:j.unit}
    for(const k in j.extra)if(j.extra[k])f[r+k]=j.extra[k]
    for(const k in j.more){f[r+k]=kitFormat(j.more[k][0]);f[r+k+'U']=j.more[k][1]}
    return put(f,j.d,j.i)
   },
   model:i=>typeof compute==='function'?compute(part,param(part,state.d),i):{},
   show:(k,v)=>fmt(v/units[unitOf(k)],3)+' '+unitOf(k),
   wave(j,list){
    const f={}
    for(const [k,,v,u] of list){
     if(o.bare){f[k]=kitFormat(v,8);if(u)f[k+'U']=u;continue}
     const q=unitOf(k),key='r'+j.i+'_'+k;f[key]=kitFormat(v*(units[u]||1)/units[q],9);f[key+'U']=q
    }
    return put(f,j.d,j.i)
   }}
 },
 second(){
  return {work:$('#work'),warn:hint(safeText,'warn'),figure:()=>diagram(part),report:()=>'#so/'+id,
   point(host,j){
    const dest=section(),g=j.scale,s={sx:fmt(g.scale),sy:fmt(g.ch2),ux:'V',uy:'V',kx:String(g.gain),ky:String(g.gain),ix:false,iy:g.inv,r:'1',rUnit:'kΩ'}
    host.innerHTML='';const x=j.x/(g.scale*g.gain),y=j.y*(g.inv?-1:1)/(g.ch2*g.gain)
    host.insertAdjacentHTML('beforeend','<p><b>X '+fmt(x,2)+' ô · Y '+fmt(y,2)+' ô</b></p>')
    const empty=dest.points.findIndex(t=>t.type==='p'&&!t.x&&!t.y),menu=document.createElement('select')
    const wrap=recordControl(host,()=>{
     const n=+menu.value;if(n>=80)return msg('Đã đủ 80 điểm.')
     const other=dest.points.some((q,i)=>i!==n&&(q.x||q.y)),props={...s}
     if(other&&Object.keys(props).some(k=>props[k]!==dest[k])){
      const old=k=>num(dest['s'+k])*(dest['u'+k]==='mV'?.001:1)*Number(dest['k'+k])
      if(!(old('x')>0&&old('y')>0)||res(dest)!==1000)return msg('Điện trở hoặc thang của phiếu khác mạch. Kiểm tra phiếu trước khi thêm điểm.')
      if(!confirm('Các điểm trước dùng thang hoặc chiều khác. Quy đổi điểm vừa đo về thang của phiếu?'))return
      for(const k in props)delete props[k]
     }
     const ax=Object.keys(props).length?props:dest,val=(v,k)=>fmt(v*(ax['i'+k]?-1:1)/(num(ax['s'+k])*(ax['u'+k]==='mV'?.001:1)*+ax['k'+k]),7),row=dest.points[n]||emptyPoint()
     if(!acceptTrial(row,{x:val(j.x,'x'),y:val(j.y,'y')}))return
     if(!dest.points[n])dest.points.push(row)
     Object.assign(dest,props);dest.note=trialNote(dest.note);save();return '#so/'+id
    },'Ghi điểm vào báo cáo')
    menu.setAttribute('aria-label','Hàng đích trên báo cáo')
    menu.innerHTML=opt([...dest.points.map((t,i)=>[i,t.type==='p'?'Điểm '+(i+1):pointName(t.type)]),[dest.points.length,'Thêm điểm']],empty<0?dest.points.length:empty)
    wrap.prepend(menu);wrap.querySelector('button').disabled=Math.abs(x)>5||Math.abs(y)>4
   }}
 },
 third(){
  const put=(data,k)=>{
   const d=rec.rows[id],std=presets(part)
   if(k&&d[k+'P']?.length){if(!confirm('Vệt này đã có điểm tự vẽ. Xóa các điểm đó để hiện vệt mới?'))return;data[k+'P']=[]}
   const other=Object.keys(std).some(k=>!k.endsWith('U')&&value(std,k)!==value(d,k))
   if(other&&!confirm('Thông số trong phiếu khác mạch trên kit. Đưa thông số về đúng mạch vừa đo và tính lại?'))return
   if(!acceptTrial(d,data))return
   if(other)Object.assign(d,std)
   d.note=trialNote(d.note);save();return '#so/'+id
  }
  return {work:$('#work'),warn:hint(caution(part),'warn')+hint(safe),figure:()=>schematic(),report:()=>'#so/'+id,
   save:j=>put({[j.k+'M']:j.value,[j.k+'MU']:'V'}),
   scope(host,j){
    // Kiểu ghép AC, DC của từng kênh quyết định vệt này thuộc ô nào của phiếu.
    const S=j.scale,mode=[S.a,S.b],names={vi:'Vi',dc:'Vo một chiều',ac:'Độ gợn Vo',dc2:'Vo₂ một chiều',ac2:'Độ gợn Vo₂'},out=[]
    ;[0,1].forEach(i=>{if(!j.waves[i])return;const w=KitMach.read(j.waves[i]),dual=part.dual,k=!dual&&i===0?mode[i]==='AC'?'vi':'':(mode[i]==='DC'?'dc':'ac')+(dual&&i?'2':'');if(k)out.push([k,w,i?S.ch2:S.scale])})
    if(!out.length){host.innerHTML=hint('Gạt CH1 sang AC để ghi Vi.');return}
    for(const [k,w,scale] of out){
     const raw=k.startsWith('dc')?w.v:w.pp,own=document.createElement('div');host.append(own)
     own.innerHTML='<p><b>'+names[k]+'</b> · '+(k.startsWith('dc')?'mức trung bình ':'từ đáy tới đỉnh ')+fmt(raw/(scale*S.gain),2)+' ô × '+fmt(scale)+' V × '+S.gain+' = <b>'+fmt(raw,3)+' V</b></p>'
     recordControl(own,()=>put({[k+'N']:fmt(raw/(scale*S.gain),8),[k+'S']:fmt(scale,6),[k+'SU']:'V',[k+'T']:fmt(S.time,5),[k+'TU']:'ms',[k+'K']:String(S.gain),[k+'R']:fmt(k.startsWith('dc')?w.v:w.ac,8),[k+'RU']:'V'},k),'Ghi '+names[k]+' vào báo cáo')
    }
   }}
 },
 first(sub){
  const D=KitBook[1][sub],n=j=>j.c.table||D.table
  let last='1'
  return {work:$('#work'),report:()=>'#baocao/'+last,
   // Chọn cột của phiếu sẽ nhận số, vì mã linh kiện trên phiếu do lớp giao.
   slot(c){const t=c.table||D.table;if(!t||c.row!=null)return '';return '<label class="kit-case"><span>Cột của Bảng 1-'+t+'</span><select id="kitSlot">'+codeLists[t].map((v,i)=>'<option value="'+i+'"'+(+pick[t]===i?' selected':'')+'>'+esc(pairTitle(t,i))+'</option>').join('')+'</select></label>'},
   save(j){
    const t=n(j)??'dc',V={v:j.value,u:j.value==='OL'?j.unit:j.unit},row=j.c.row??null,part=x=>({[x]:V.v,[x+'U']:V.u});let f
    if(t==='dc')f={...part(j.k),dcU:kitFormat(j.st.vdc),dcUU:'V',dcR:'1000',dcRU:'Ω'}
    else{
     const k=row??(+(document.getElementById('kitSlot')?.value??pick[t])||0),p=prefix(t,k)
     if(t===1){const r=j.c.nominal;f={[p+'n']:kitFormat(r/1000,9),[p+'nU']:'kΩ',[p+'tol']:'5',...part(p+'m')}}
     else if(t===2){const N=j.c.name.split(' ')[0],x=(1-j.st.knob[N]/j.c.nominal)*4,q=Math.round(x);if(j.k!=='m'&&Math.abs(x-q)>.03){alert('Đặt núm ở 0, 25, 50, 75 hoặc 100% hành trình để ghi đúng hàng.');return}f=part(p+(j.k==='m'?'m':(j.k==='12'?'a':'b')+q))}
     else if(t===3)f={[p+'n']:kitFormat(j.c.nominal*1e6,8),[p+'nU']:'µF',...part(p+'m')}
     else if(t===9)f=part(p+'d'+{BE:'31',BC:'32',EB:'13',CE:'21'}[j.k])
     else if(t===10){if(k===4||k===5){const v=j.st.vdc;if(v>.05&&v<11.95){alert('Chỉnh nguồn về 0 V hoặc 12 V để ghi min hoặc max.');return}f=part(p+'m'+(v<1?'0':'1'))}else f=part(p+'m')}
     else f=part(p+j.k)
     pick[t]=k
    }
    if(!acceptTrial(rec,f))return
    rec['comment_'+t]=trialNote(rec['comment_'+t]||'');persist();last=t;return '#baocao/'+t
   }}
 }
}

'use strict'
// Bốn vạch phụ chia mỗi ô thành năm phần bằng nhau.
function divisions(x,y,dx,dy,n=10,m=8,c='#8aa6b6'){
 let d=''
 for(let i=1;i<n*5;i++)if(i%5)d+='M'+(x+(i/5-n/2)*dx).toFixed(3)+' '+(y-4.5)+'v9'
 for(let j=1;j<m*5;j++)if(j%5)d+='M'+(x-4.5)+' '+(y+(j/5-m/2)*dy).toFixed(3)+'h9'
 return '<path class="minor-divisions" stroke="'+c+'" stroke-width="1.3" fill="none" d="'+d+'"/>'
}
function acceptTrial(data,values){
 const filled=Object.keys(values).some(k=>data[k]!=null&&data[k]!==''&&(String(values[k])!==String(data[k])||(Object.hasOwn(values,k+'U')&&values[k+'U']!==data[k+'U']))&&!k.endsWith('U')&&!k.endsWith('K')&&!k.endsWith('gain'))
 if(filled&&!confirm('Ô đích đã có dữ liệu. Thay bằng số mô phỏng vừa đo?'))return false
 Object.assign(data,values)
 return true
}
const trialTag='<span style="display:inline-block;border-radius:7px;background:#fff2d5;color:#774608;font:600 13px/1.5 system-ui;padding:5px 9px">Có số mô phỏng</span>'
function trialNote(str){
 const note='Có số mô phỏng từ phần tập đo. Đối chiếu và thay bằng số đo tại lớp trước khi nộp.'
 return str.includes(note)?str:note+(str?'\n'+str:'')
}
function recordControl(container,action,label='Ghi kết quả vào báo cáo'){
 const wrap=document.createElement('div')
 wrap.className='actions saveReading';wrap.style.cssText='margin:12px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center'
 const b=document.createElement('button')
 b.type='button';b.className='btn main primary';b.id='recordTrial';b.textContent=label
 const out=document.createElement('span')
 out.setAttribute('role','status');out.style.cssText='font:500 13px system-ui;color:inherit;overflow-wrap:anywhere'
 b.onclick=()=>{const href=action();if(href){out.innerHTML='Đã ghi số mô phỏng · <a style="color:inherit;text-decoration:underline" href="'+href+'">Xem báo cáo →</a>'}}
 wrap.append(b,out);container.append(wrap)
 return wrap
}
// Nút thay thế dùng chính trình xử lý trên bo để giữ quy tắc chọn cọc.
function touchPins(frame){
 const pins=[...frame.querySelectorAll('button[data-pin]:not(:disabled)')]
 let panel=frame.parentElement.querySelector('.ml-pins')
 if(!pins.length){panel?.remove();return}
 if(!panel){
  panel=document.createElement('details')
  panel.className='ml-pins'
  panel.innerHTML='<summary>Chọn cọc bằng nút lớn</summary><div></div>'
  frame.after(panel)
 }
 const container=panel.querySelector('div')
 container.replaceChildren(...pins.map(pin=>{
  const button=document.createElement('button')
  button.type='button'
  button.textContent=pin.textContent
  button.setAttribute('aria-pressed',String(pin.classList.contains('chosen')))
  if(pin.classList.contains('target')){
   button.classList.add('suggested')
   button.setAttribute('aria-label',pin.textContent+' · cọc gợi ý')
  }
  button.onclick=()=>{
   if(pin.isConnected&&!pin.disabled){
    pin.click()
    if(button.isConnected)touchPins(frame)
   }
  }
  return button
 }))
}

// In numeric radicals only the number belongs under the bar: 4√3 fRC → 4 · √(3) · fRC.
// Leave markup, including attribute values and existing MathML, intact.
function mlRadicals(html){
 return String(html).replace(/<[^>]+>|√(\d+(?:[.,]\d+)?)/gu,(raw,n)=>
  n===undefined ? raw : '<math class="ml-root" xmlns="http://www.w3.org/1998/Math/MathML"><msqrt><mn>'+n+'</mn></msqrt></math>')
}

// Số đo và số tính ra từ số đo được tô màu khác với số lý thuyết.
const mlDo=x=>'<span class="ml-do">'+x+'</span>'
const frac=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>'

// Shared renderer for authored equation fragments. Keep input fields, labels and
// user notes outside this function. Only the math vocabulary below is emitted.
const mlMathSymbols=(()=>{
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const text=(s,tag='mtext')=>'<'+tag+'>'+escape(s)+'</'+tag+'>'
 const row=s=>'<mrow>'+s+'</mrow>'
 const subDigits='₀₁₂₃₄₅₆₇₈₉ₐₑᵢₘₒₚᵣₛₜᵥₓᵧ',supDigits='⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'
 const decode=(s,alphabet,plain)=>Array.from(s,c=>plain[alphabet.indexOf(c)]??c).join('')
 const sub=s=>decode(s,subDigits,'0123456789aeimoprstvxy')
 const sup=s=>decode(s,supDigits,'0123456789−+')
 // Legacy symbols used in the lab and exam. RC alone means a time constant;
 // a collector resistance must be authored explicitly as R<sub>C</sub>.
 const indexed=/^(V(?:i|o|p|g|pp|dc|ref|adj|min|in|AC|BE|CC|C|CE|CEsat|D|E|H|A|Z|VR|OUT|OH|OL|IH|IL|γ|đặt|mốc)|I(?:B|C|RC|rc)|R(?:B|L|QT|f|g|in)|Pdc|Av|Q[ABCD]|fđo|NΔ)(\d*)$/
 function tokens(raw,items){
  // A whitespace-separated unit follows a value. In 2fRC and 2VBE the
  // letters denote variables. Decimal commas belong to the number.
  const parts=raw.match(/√\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?(?:e[+-]?\d+)?|[₀-₉ₐₑᵢₘₒₚᵣₛₜᵥₓᵧ]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+|Time\/div|[Vt]\/(?:ô|div)|(?:NΔ|Vγ|[a-zA-ZÀ-ÖØ-öø-ÿĀ-ſƠơƯưẠ-ỹµΩ]+(?:\d+)?)|\s+|./gu)||[]
  let gap=false
  for(let i=0;i<parts.length;i++){
   const w=parts[i],prev=items.at(-1)
   if(/^\s+$/.test(w)){gap=true;continue}
   const put=(html,kind='atom')=>{
    if(gap&&prev&&prev.kind!=='op'&&kind!=='op')items.push({html:'<mspace width="0.19em"/>',kind:'space'})
    items.push({html,kind})
   }
   const sign=w==='-'?'−':w
   if(w.startsWith('√')&&w.length>1)put('<msqrt>'+text(w.slice(1),'mn')+'</msqrt>')
   else if(/^\d/.test(w)){
    const [n,e]=w.split('e')
    put(text(n,'mn'),'num')
    if(e)items.push({html:'<mo>×</mo><msup><mn>10</mn>'+text(e.replace('-','−'),'mn')+'</msup>',kind:'num'})
   }else if(subDigits.includes(w[0])&&prev)prev.sub=sub(w)
   else if(supDigits.includes(w[0])&&prev)prev.sup=text(sup(w),'mn')
   else if(w===',')put('<mo separator="true">,</mo>','op')
   else if(/^[=≈≤≥<>+−×·±÷∧∨¬]$/u.test(sign))put(text(sign,'mo'),'op')
   else if(/^[()|]$/.test(w))put('<mo stretchy="true" lspace="0" rspace="0">'+w+'</mo>',w===')'?'close':'open')
   else if(/^(?:[nµμmkMG]?(?:Hz|Ω|A|V|W|F|H|s)|ô)$/.test(w)&&(prev?.kind==='num'||prev?.kind==='close'||prev?.sup||prev?.html==='<mtext>—</mtext>')&&gap)put(text(w),'unit')
   else if(/^[A-Za-zα-ω]$/.test(w))put(text(w,'mi'))
   else if(/^(?:mfRC|fRC|mf|RC|fL|fC|nC|nV|UI|AB)$/.test(w)){for(const c of w){put(text(c,'mi'));gap=false}}
   else if(indexed.test(w)||/^[RIV]\d+$/.test(w)){
    put(text(w[0],'mi'))
    let idx=w.slice(1).replace(/^rc$/,'RC').replace(/^CEsat$/,'CE,sat').replace(/^dc$/,'DC')
    if(['i','o','g'].includes(idx)&&parts[i+1]==='('&&/^(rms|pp|DC|p)$/.test(parts[i+2])&&parts[i+3]===')'){
     idx+='('+parts[i+2]+')';i+=3
    }
    if(parts[i+1]===','&&/^(sat|đo)$/.test(parts[i+2])){idx+=','+parts[i+2];i+=2}
    items.at(-1).sub=idx
   }else put(text(w))
   gap=false
  }
 }
 function render(list){
  return list.map(({html,sub,sup,real})=>{
   const tag=sub&&sup?'msubsup':sub?'msub':'msup'
   const out=sub||sup?'<'+tag+'>'+html+(sub?text(sub):'')+(sup||'')+'</'+tag+'>':html
   return real?'<mstyle class="ml-do">'+out+'</mstyle>':out
  }).join('')
 }
 // Rough width in characters, counting only the longer half of a fraction.
 const size=list=>list.reduce((n,a)=>n+(a.len??(a.html+(a.sub||'')+(a.sup||'')).replace(/<[^>]+>/g,'').length),0)
 function parse(el){
  const items=[]
  for(const node of el.childNodes){
   if(node.nodeType===3){tokens(node.data,items);continue}
   if(node.nodeType!==1)continue
   const last=items.at(-1)
   if(node.nodeName==='SUB'&&last)last.sub=[last.sub,sub(node.textContent)].filter(Boolean).join(',')
   else if(node.nodeName==='SUP'&&last)last.sup=row(render(parse(node)))
   else if(node.matches('.frac,.ml-fr')){
    const [a,b]=[...node.children].map(parse)
    items.push({html:'<mfrac>'+row(render(a))+row(render(b))+'</mfrac>',kind:'frac',len:Math.max(size(a),size(b))})
   }else if(node.matches('.ml-do')){
    if(last&&last.kind!=='op'&&/\s$/.test(node.previousSibling?.data||''))items.push({html:'<mspace width="0.19em"/>',kind:'space'})
    items.push(...parse(node).map(a=>({...a,real:true})))
   }else if(node.style?.textDecoration==='overline'){
    items.push({html:'<mover accent="true">'+text(node.textContent,'mi')+'<mo>¯</mo></mover>'})
   }else if(node.matches('.term,br,.hint')){
    const html=node.matches('br')?'<br>':node.matches('.hint')?'<span class="hint">'+escape(node.textContent)+'</span>':'<span class="term">'+pieces(parse(node))+'</span>'
    items.push({block:true,html})
   }else if(node.nodeName==='B')items.push({html:'<mstyle class="ml-answer">'+render(parse(node))+'</mstyle>'})
   else items.push(...parse(node))
  }
  return items
 }
 // Keep a relation with its right-hand side. A fraction, its scripts and
 // stretching delimiters remain one MathML expression at every viewport size.
 function pieces(items){
  let out='',line=[]
  function flush(){
   if(!line.length)return
   const content=render(line)
   // Dense numeric substitutions get narrower operator spacing, never a split
   // through a numerator. Keep short terms at the normal text size.
   const wide=(content.match(/<mo>[×·+−]|<mn>/g)||[]).length>=8 || content.replace(/<[^>]+>/g,'').length>21
   // A long product may wrap before × once a fraction or bracket has closed.
   const parts=[[]]
   let depth=0
   for(const a of line){
    const c=a.html.replace(/<[^>]+>/g,''),prev=parts.at(-1).at(-1)
    if(wide&&c==='×'&&!depth&&['frac','close'].includes(prev?.kind))parts.push([])
    parts.at(-1).push(a)
    if(c==='(')depth++
    else if(c===')')depth--
    else if(c==='|')depth+=depth%1?-.5:.5
   }
   const len=Math.max(...parts.map(size))
   out+=parts.map(part=>'<math class="ml-expr'+(wide?' ml-long" style="--len:'+len:'')+'" xmlns="http://www.w3.org/1998/Math/MathML" displaystyle="true">'+(wide?render(part).replace(/<mo>([×·+−])<\/mo>/g,'<mo lspace="0.12em" rspace="0.12em">$1</mo>'):render(part))+'</math>').join(' ')
   line=[]
  }
  for(const a of items){
   if(a.block){flush();out+=a.html;continue}
   if(a.kind==='op'&&/^<mo>[=≈≤≥]/.test(a.html)&&line.length){flush();out+=' '}
   line.push(a)
  }
  flush()
  return out
 }
 return fragment=>{
  const el=document.createElement('template')
  el.innerHTML=String(fragment)
  return pieces(parse(el.content))
 }
})()

// Trị số để thế vào công thức theo đơn vị gốc: 47 µF viết 47 × 10⁻⁶, 20 ms viết 20 × 10⁻³.
const mlTimes=(x,k)=>Number((x*10**k).toPrecision(7)).toLocaleString('vi-VN',{useGrouping:false,maximumFractionDigits:6})+' × 10⁻'+({3:'³',6:'⁶',9:'⁹',12:'¹²'})[k]
const mlFarad=x=>Number.isFinite(x)?mlTimes(x,x>=9.99e-8?6:x>=9.99e-11?9:12):'—'
const mlSecond=x=>!Number.isFinite(x)?'—':x>=1?String(Number(x.toPrecision(7))).replace('.',','):mlTimes(x,x>=9.99e-5?3:6)

function mlEquation(label,...terms){
 return '<div class="eq"><small>'+label+'</small><div>'+terms.map((x,i)=>
  '<span class="term">'+mlMathSymbols((i?'= ':'')+x)+'</span>').join(' ')+'</div></div>'
}

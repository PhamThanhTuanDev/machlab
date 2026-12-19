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

// Italicize symbols only. Keep numbers, units, descriptors, HTML and entity names intact.
function mlMathSymbols(fragment){
 const expr=mlRadicals(fragment)
 return expr.replace(/<sub\b[^>]*>.*?<\/sub>|<sup\b[^>]*>.*?<\/sup>|<[^>]+>|&(?:#\d+|#x[\da-f]+|\w+);|[\p{L}\p{M}]+/gu,(word,i)=>{
  if(!/^(?:[A-Za-zα-ω]|[mfRCVIUL]{2,5})$/u.test(word))return word
  if(/^(?:mV|mA|mF|V|A|F|H|W|s|m|S|C)$/.test(word)&&/[\d)−—%]\s*$/u.test(expr.slice(0,i)))return word
  return '<var>'+word+'</var>'
 })
}

'use strict'
// Sơ đồ để tập vẽ trên giấy. Nhãn giống nhau biểu diễn cùng một nút.
function drawing(p,a){
 const t=p.type
 let s=''
 function line(d){s+='<path d="M'+d+'" stroke="#1d5267" stroke-width="2.3" fill="none" stroke-linejoin="round"/>'}
 function label(x,y,v,size=16,clr='#17374c'){s+='<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Segoe UI, Arial" font-size="'+size+'" font-weight="600" fill="'+clr+'">'+esc(v)+'</text>'}
 function dot(x,y){s+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#087862"/>'}
 function block(x,y,w,h,name){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" stroke="#25536c" stroke-width="2" fill="#e9f5f3"/>';label(x+w/2,y+h/2+5,name)}
 function r(x,y,name,vert=false){
  if(vert){line(x+' '+y+' v16 h-7 v38 h14 v-38 h-7 m0 38 v16');label(x+32,y+40,name,15)}
  else {line(x+' '+y+' h16 v-7 h38 v14 h-38 v-7 m38 0 h16');label(x+35,y-15,name,15)}
 }
 function cap(x,y,name){line(x+' '+y+' v29 m-15 0 h30 m-30 10 h30 m-15 0 v31');label(x+37,y+39,name);label(x-13,y+23,'+')}
 function bjt(x,y,name){line(x+' '+y+' v15 l-22 12 v-12 v40 m0 -12 l22 12 v15 m0 -15 l-10 -1 m10 1 l-5 -9 m-17 -11 h-30');label(x+26,y+40,name)}
 const v=compute(p,a,0)
 if(t==='half'){
  line('55 56 H160 L160 40 L190 56 L160 72 M190 38 V74 M190 56 H490 M55 204 H440 M284 56 V96 M284 166 V204 M440 56 V96 M440 166 V204')
  cap(284,96,'C');r(440,96,'RL',true);label(49,40,fmt(a.ac)+'~');label(48,190,'0~');label(175,23,'D');label(146,85,'A');label(200,85,'K');label(493,40,'Vo');label(271,234,'Điểm chung · 0~')
  for(const x of [284,440]){dot(x,56);dot(x,204)}
 }else if(t==='reg'){
  block(56,38,66,107,'B2');label(80,58,'~');label(80,131,'~');label(109,61,'+');label(109,130,'−')
  line('15 55 H56 M15 126 H56 M122 55 H242 M122 126 V244 H504 M180 55 V126 M180 196 V244')
  label(26,40,fmt(a.ac)+'~');label(26,111,'0~');cap(180,126,'C')
  block(242,22,126,68,'317T');label(256,78,'3');label(350,78,'2');label(307,111,'1')
  line('368 55 H504 V122 M504 192 V244 M304 90 V150 H410 V126 M410 56 V55 M304 220 V244')
  r(410,56,'R1',true);r(304,150,'R2 + VR',true);r(504,122,'RL',true)
  dot(410,55);dot(304,150);dot(180,55);label(492,38,'Vo');label(120,264,'GND');label(298,282,'Ci, Co 104 từ IN, OUT về GND',14)
 }else if(t==='nand'||t==='nor'){
  const both=t==='nand';label(360,20,'+'+fmt(a.u)+' V');r(360,26,'RC',true);line('360 96 H504');label(504,84,'Y');dot(360,96)
  if(both){
   bjt(360,96,'Q1');bjt(360,180,'Q2')
   line('360 166 V180 M360 250 V269 H78 M90 131 H153 M223 131 H308 M90 215 H153 M223 215 H308')
   r(153,131,'RA');r(153,215,'RB');label(66,137,'A');label(66,221,'B')
  }else{
   line('215 96 H446 V126 M215 96 V126 M215 196 V269 H446 V196 M65 161 H85 M155 161 H163 M295 161 H310 M380 161 H394')
   bjt(215,126,'Q1');bjt(446,126,'Q2');r(85,161,'RA');r(310,161,'RB');label(52,167,'A');label(279,167,'B');dot(446,96)
  }
  label(285,291,'GND')
 }else if(isAmp(p)){
  const inv=t==='inv'
  line('278 88 V229 L408 158 Z M408 158 H497 M460 158 V48 H372 M302 48 H213 V125 H278 M134 125 H213 M39 125 H64 M45 190 H278')
  dot(460,158);dot(213,125);label(294,131,'−',22);label(294,196,'+',22)
  r(302,48,'Rf');r(64,125,inv?'Rin':'Rg')
  label(48,103,inv?'Vi':'GND');label(52,178,inv?'GND':'Vi');label(335,165,'741');label(491,143,'Vo');label(256,115,'2');label(258,180,'3');label(421,144,'6')
  label(281,262,'7 → +'+fmt(a.u)+' V      4 → −'+fmt(a.u)+' V      COM → 0 V')
 }else if(t==='osc'){
  line('54 36 H510 M100 36 V50 M460 36 V50 M100 120 V188 M460 120 V188 M100 258 V278 H460 V258 M48 223 H40 V141 H187 M257 141 H460 M408 223 H390 V177 H257 M187 177 H100 M335 36 V96 M335 166 V177 M160 36 V60 M160 130 V141')
  bjt(100,188,'Q1');bjt(460,188,'Q2');r(100,50,'RC1',true);r(460,50,'RC2',true);r(160,60,'RB1',true);r(335,96,'RB2',true)
  line('187 141 H217 M217 127 V155 M227 127 V155 M227 141 H257 M187 177 H217 M217 163 V191 M227 163 V191 M227 177 H257')
  label(225,119,'C2 +');label(214,212,'+ C1');label(285,22,'+'+fmt(a.u)+' V');label(280,298,'GND')
  for(const xy of [[160,141],[335,177],[100,177],[460,141]])dot(...xy)
 }else if(t==='light'){
  block(213,89,120,105,'TL082');line('36 30 H160 M59 30 V45 M59 115 H213 M59 115 V160 M59 230 V272 H160 V235 M160 165 H213 M160 30 V50 M160 120 V165 M333 140 H350 M420 140 H436')
  r(59,45,'R1',true);r(59,160,'QT',true);r(160,50,'R2+VR',true);r(160,165,'R3',true);r(350,140,'RB');label(229,119,'3+');label(229,170,'2−')
  label(61,20,'12 V');label(94,294,'0 V');block(436,117,102,46,'D1 → T1');label(435,201,'C → K.A2');label(434,226,'A1 → +12 V');label(434,251,'E → 0 V');label(310,326,'D2 ngược cuộn K · Đèn qua COM và NO',15)
 }else{
  block(165,42,221,188,'74LS90')
  line('58 98 H165 M275 42 V28 M275 230 V261 M386 76 H461 V25 H131 V144 H165')
  label(99,85,'CLK');label(181,104,'14');label(180,149,'1');label(201,213,'6,7 → 0');label(313,17,'5 → +'+fmt(a.u)+' V');label(276,280,'10 → 0 V')
  for(let j=0;j<4;j++){let y=76+37*j;line('386 '+y+' H490');label(367,y+6,bitPins[j]);label(511,y+6,bits[j].toUpperCase())}
  const bits0=resetLines(v.mod)
  dot(461,76);label(272,309,'R0 chân 2, 3 · '+(bits0.length===3?'(QA AND QB), QC':bits0[0]+', '+bits0.at(-1)),15)
 }
 return svg(562,t==='half'?250:t==='light'?345:324,s,'Sơ đồ '+p.name)
}
function figure(p){
 if(p.type==='light')return '<figure class="scheme principle"><a style="display:block;position:relative" href="bai-13/sensor.png" target="_blank" rel="noopener"><img style="width:100%" src="bai-13/sensor.png" alt="Sơ đồ đèn tự động và relay"><b style="position:absolute;left:11%;top:56%;color:#005c52;background:#dcfff1;border:1px solid #007866;padding:0 4px;line-height:1.15;font-size:12px">A</b></a><figcaption>Hình 13-41 · bấm để xem lớn. Điện trở 4,7 kΩ sau chân 1 được gọi là RB trên bo.</figcaption></figure>'
 const d=page==='lap'||page==='do'?labs[p.idx].d:doc.items[p.idx].d,a=param(p,d)
 return '<figure class="scheme principle">'+drawing(p,valid(p,a)?a:param(p,defaults(p)))+'<figcaption>'+p.fig+' · sơ đồ gợi ý</figcaption></figure>'
}

